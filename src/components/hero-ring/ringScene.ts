import {
  ACESFilmicToneMapping,
  Color,
  DirectionalLight,
  Group,
  Mesh,
  MeshPhysicalMaterial,
  PerspectiveCamera,
  PMREMGenerator,
  PointLight,
  Scene,
  SRGBColorSpace,
  TorusGeometry,
  WebGLRenderer,
} from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { gsap } from '../motion/gsap'

/**
 * The hero's abstract 3D element: two interlocked metal rings.
 * Loaded on demand (this module pulls in three.js) and rendered only while
 * something changes — no continuous animation loop.
 */

export interface RingScene {
  /** Pointer position in -1..1 on both axes (0,0 = viewport centre). */
  setPointer(x: number, y: number): void
  /** Zoom-out entrance: starts close up and pulls back to the resting pose. */
  playEntrance(): void
  /** Jump to the resting state (reduced motion). */
  showFinal(): void
  /** 0 = hero at rest, 1 = hero scrolled away. The rings grow as this rises. */
  setScroll(progress: number): void
  resize(): void
  dispose(): void
}

// Resting pose, tuned to the reference: a tall oval seen slightly from the side.
const REST = { camZ: 6.2, rx: 0.12, ry: -0.62, rz: 0.04 }
const ENTRANCE = { camZ: 1.9, rz: 0.55 }
// Camera distance when the hero has fully scrolled away (closer = bigger rings).
const SCROLLED_CAM_Z = 2.3
// Keeps the rings inside narrow (portrait) canvases: the camera backs off as aspect drops.
const FIT_HALF_WIDTH = 1.3
// How far the rings turn towards the cursor (radians). Keep it gentle.
const TILT = { x: 0.16, y: 0.3, shift: 0.12 }

export function createRingScene(canvas: HTMLCanvasElement): RingScene {
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75))
  renderer.outputColorSpace = SRGBColorSpace
  renderer.toneMapping = ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.05
  renderer.setClearColor(0x000000, 0)

  const scene = new Scene()
  const pmrem = new PMREMGenerator(renderer)
  const env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture
  scene.environment = env

  const camera = new PerspectiveCamera(32, 1, 0.1, 50)
  camera.position.set(0, 0, REST.camZ)

  // Warm, slightly smoky metal — bright highlights on a dark body, like the reference.
  const material = new MeshPhysicalMaterial({
    color: new Color('#a8957b'),
    metalness: 1,
    roughness: 0.17,
    clearcoat: 0.8,
    clearcoatRoughness: 0.15,
    envMapIntensity: 0.85,
  })
  const geometry = new TorusGeometry(1.32, 0.085, 96, 360)

  const group = new Group()
  const ringA = new Mesh(geometry, material)
  const ringB = new Mesh(geometry, material)
  // The second ring sits just behind and turned a little further, so the pair reads as interlocked.
  ringB.rotation.set(0.05, 0.32, -0.02)
  ringB.position.set(0.1, 0, -0.08)
  ringB.scale.setScalar(0.985)
  group.add(ringA, ringB)
  scene.add(group)

  // Warm key from the upper left, cool rim from the right, a faint brand-lime kick from below.
  const key = new DirectionalLight('#ffdcae', 2.4)
  key.position.set(-3, 2.5, 3)
  const rim = new DirectionalLight('#d8e6ff', 1.4)
  rim.position.set(3.5, 0.5, -2)
  const accent = new PointLight('#b6e878', 6, 8, 2)
  accent.position.set(0.8, -2.2, 1.5)
  scene.add(key, rim, accent)

  // Everything visible is derived from this state, so tweens only need to call render().
  const state = { camZ: REST.camZ, rz: REST.rz, px: 0, py: 0, scroll: 0 }
  // Camera distance multiplier so the rings fit the canvas width on portrait screens.
  let fit = 1

  let frame = 0
  const render = () => {
    if (frame) return
    frame = requestAnimationFrame(() => {
      frame = 0
      camera.position.z = (state.camZ - (REST.camZ - SCROLLED_CAM_Z) * state.scroll) * fit
      group.rotation.set(REST.rx + state.py * TILT.x, REST.ry + state.px * TILT.y, state.rz)
      group.position.x = state.px * TILT.shift
      group.position.y = -state.py * TILT.shift * 0.6
      // Inner ring lags slightly behind the outer one for a sense of depth.
      ringB.rotation.y = 0.32 + state.px * 0.08
      renderer.render(scene, camera)
    })
  }

  const ease = { duration: 1.4, ease: 'power3.out', onUpdate: render }
  const toX = gsap.quickTo(state, 'px', ease)
  const toY = gsap.quickTo(state, 'py', ease)

  const resize = () => {
    const w = canvas.clientWidth
    const h = canvas.clientHeight
    if (!w || !h) return
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    const halfWidthAtRest = REST.camZ * Math.tan(((camera.fov / 2) * Math.PI) / 180) * camera.aspect
    fit = Math.max(1, FIT_HALF_WIDTH / halfWidthAtRest)
    camera.updateProjectionMatrix()
    render()
  }
  resize()

  let entrance: gsap.core.Tween | undefined

  return {
    setPointer(x, y) {
      toX(x)
      toY(y)
    },
    playEntrance() {
      state.camZ = ENTRANCE.camZ
      state.rz = ENTRANCE.rz
      entrance = gsap.to(state, {
        camZ: REST.camZ,
        rz: REST.rz,
        duration: 1.6,
        ease: 'expo.out',
        onUpdate: render,
      })
    },
    setScroll(progress) {
      state.scroll = progress
      render()
    },
    showFinal() {
      render()
    },
    resize,
    dispose() {
      cancelAnimationFrame(frame)
      entrance?.kill()
      gsap.killTweensOf(state)
      geometry.dispose()
      material.dispose()
      env.dispose()
      pmrem.dispose()
      renderer.dispose()
    },
  }
}
