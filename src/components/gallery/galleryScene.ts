import {
  ACESFilmicToneMapping,
  BackSide,
  BoxGeometry,
  CanvasTexture,
  CircleGeometry,
  Color,
  CylinderGeometry,
  DoubleSide,
  Fog,
  FrontSide,
  Group,
  HemisphereLight,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  Object3D,
  PCFSoftShadowMap,
  PerspectiveCamera,
  PlaneGeometry,
  Raycaster,
  RepeatWrapping,
  RingGeometry,
  Scene,
  SpotLight,
  SRGBColorSpace,
  Vector2,
  Vector3,
  WebGLRenderer,
} from 'three'
import { gsap } from '../motion/gsap'
import { HALL, INNER, OUTER, hallLayout, nearestStation } from './galleryLayout'
import type { Rect } from './transition'

/**
 * The work section's 3D hallway, modelled on the reference photo: a curved
 * corridor with a brushed-concrete wall on the left and a white wall on the
 * right, where each project hangs in a pale frame under its own spotlight.
 * Scrolling walks the camera along the corridor; opening a project turns the
 * camera to face the frame and pushes in until the artwork fills the view.
 *
 * Loaded on demand (this module pulls in three.js). It renders only while the
 * section is on screen.
 */

export interface GalleryItem {
  slug: string
  number: string
  title: string
  meta: string
  /** The cover, already drawn (see coverImage.ts). */
  image: HTMLCanvasElement
}

export interface GalleryScene {
  /** Scroll progress (0..1) at which each frame is the current one. */
  readonly stations: number[]
  /** Walking progress 0..1. The camera glides towards it. */
  setProgress(progress: number, immediate?: boolean): void
  /** Where the camera actually is (it lags the scroll a little). */
  walked(): number
  nearest(): number
  /** Pointer in normalised device coordinates (-1..1, y up), or null when it leaves. */
  setPointer(x: number | null, y?: number): void
  /** Index of the frame under a point (NDC), or -1. */
  pick(x: number, y: number): number
  setHover(index: number): void
  /** Walk to a frame while turning to face it, then push in until its artwork fills the view. */
  open(index: number): Promise<void>
  /** Jump straight to the pushed-in view of a frame (coming back from a case study). */
  showZoomed(index: number): void
  /** Pull back from the pushed-in view to walking in front of the frame. */
  close(index: number): Promise<void>
  /** Where a frame's artwork is on screen, in viewport pixels. */
  screenRect(index: number): Rect
  setActive(active: boolean): void
  resize(): void
  dispose(): void
}

interface Pose {
  pos: Vector3
  look: Vector3
}

interface Hung {
  group: Group
  art: Mesh
  spot: SpotLight
  base: Vector3
  inward: Vector3
  center: Vector3
  outward: Vector3
  artW: number
  artH: number
  fullW: number
  fullH: number
  lift: number
}

// Palette, taken from the reference photo.
const FOG = 0xdfe3e7
const PLASTER = 0xf1f0ed
const FRAME = 0xe6dfd2
const MAT = 0xf7f5f0
const WARM = 0xfff0dc

const FONT_DISPLAY = "'Space Grotesk Variable', 'Space Grotesk', system-ui, sans-serif"
const FONT_BODY = "'Inter Variable', 'Inter', system-ui, sans-serif"
const FONT_MONO = "'JetBrains Mono Variable', 'JetBrains Mono', ui-monospace, monospace"

const polar = (r: number, a: number, y: number, out = new Vector3()) => out.set(r * Math.sin(a), y, r * Math.cos(a))
const damp = (from: number, to: number, rate: number, dt: number) => from + (to - from) * (1 - Math.exp(-rate * dt))

/* ---------- Procedural surfaces ---------- */

function noiseCanvas(size: number, base: string, amount: number, draw?: (ctx: CanvasRenderingContext2D, size: number) => void) {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = size
  const ctx = canvas.getContext('2d')!
  ctx.fillStyle = base
  ctx.fillRect(0, 0, size, size)
  draw?.(ctx, size)
  const img = ctx.getImageData(0, 0, size, size)
  for (let i = 0; i < img.data.length; i += 4) {
    const n = (Math.random() - 0.5) * amount
    img.data[i] += n
    img.data[i + 1] += n
    img.data[i + 2] += n
  }
  ctx.putImageData(img, 0, 0)
  return canvas
}

function surface(canvas: HTMLCanvasElement, repeatX: number, repeatY: number, anisotropy: number) {
  const tex = new CanvasTexture(canvas)
  tex.colorSpace = SRGBColorSpace
  tex.wrapS = tex.wrapT = RepeatWrapping
  tex.repeat.set(repeatX, repeatY)
  tex.anisotropy = anisotropy
  return tex
}

/** The left wall: vertically brushed, board-marked concrete. */
const concreteCanvas = () =>
  noiseCanvas(512, '#8e9193', 26, (ctx, size) => {
    for (let i = 0; i < 2600; i++) {
      const light = Math.random() > 0.5
      ctx.strokeStyle = light ? `rgba(255,255,255,${0.03 + Math.random() * 0.06})` : `rgba(20,24,28,${0.03 + Math.random() * 0.07})`
      ctx.lineWidth = 1 + Math.random() * 2
      const x = Math.random() * size
      const y = Math.random() * size
      ctx.beginPath()
      ctx.moveTo(x, y)
      ctx.lineTo(x + (Math.random() - 0.5) * 3, y + 30 + Math.random() * 180)
      ctx.stroke()
    }
  })

/** The floor: pale grey with a fine speckle, like a terrazzo or sealed screed. */
const floorCanvas = () =>
  noiseCanvas(512, '#b9bcbe', 14, (ctx, size) => {
    for (let i = 0; i < 5000; i++) {
      ctx.fillStyle = Math.random() > 0.5 ? 'rgba(255,255,255,0.35)' : 'rgba(60,64,68,0.25)'
      ctx.fillRect(Math.random() * size, Math.random() * size, 1.5, 1.5)
    }
  })

/** A small wall label: number, title, category and year. */
function labelCanvas(item: GalleryItem) {
  const canvas = document.createElement('canvas')
  canvas.width = 720
  canvas.height = 400
  const ctx = canvas.getContext('2d')!
  ctx.fillStyle = '#f6f5f1'
  ctx.fillRect(0, 0, 720, 400)
  ctx.fillStyle = '#8a8d88'
  ctx.font = `500 30px ${FONT_MONO}`
  ctx.fillText(item.number, 48, 80)
  ctx.fillStyle = '#242723'
  let size = 64
  ctx.font = `600 ${size}px ${FONT_DISPLAY}`
  while (ctx.measureText(item.title).width > 624 && size > 34) {
    size -= 2
    ctx.font = `600 ${size}px ${FONT_DISPLAY}`
  }
  ctx.fillText(item.title, 48, 190)
  ctx.fillStyle = '#62645d'
  ctx.font = `400 32px ${FONT_BODY}`
  ctx.fillText(item.meta, 48, 252)
  ctx.fillStyle = '#44701a'
  ctx.font = `500 28px ${FONT_BODY}`
  ctx.fillText('View case study  →', 48, 340)
  return canvas
}

/* ---------- Scene ---------- */

export function createGalleryScene(canvas: HTMLCanvasElement, items: GalleryItem[]): GalleryScene {
  const rich = !window.matchMedia?.('(pointer: coarse)').matches
  const renderer = new WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, rich ? 1.75 : 1.5))
  renderer.outputColorSpace = SRGBColorSpace
  renderer.toneMapping = ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.02
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = PCFSoftShadowMap
  const anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy())

  const scene = new Scene()
  scene.background = new Color(FOG)
  scene.fog = new Fog(FOG, 12, 48)

  const camera = new PerspectiveCamera(50, 1, 0.05, 80)
  const layout = hallLayout(items.length)
  const disposables: { dispose(): void }[] = []
  const keep = <T extends { dispose(): void }>(d: T) => {
    disposables.push(d)
    return d
  }

  /* Hall shell */
  const wallStart = layout.start - 0.4
  const wallEnd = layout.end + HALL.lookAhead + 0.55
  const arc = wallEnd - wallStart

  const plaster = keep(new MeshStandardMaterial({ color: PLASTER, roughness: 0.92, side: BackSide }))
  const outerWall = new Mesh(keep(new CylinderGeometry(OUTER, OUTER, HALL.height, 200, 1, true, wallStart, arc)), plaster)
  outerWall.position.y = HALL.height / 2
  outerWall.receiveShadow = true

  const concreteTex = keep(surface(concreteCanvas(), (INNER * arc) / 2.4, 1.2, anisotropy))
  const concrete = keep(new MeshStandardMaterial({ map: concreteTex, bumpMap: concreteTex, bumpScale: 0.6, roughness: 0.96, side: FrontSide }))
  const innerWall = new Mesh(keep(new CylinderGeometry(INNER, INNER, HALL.height, 200, 1, true, wallStart, arc)), concrete)
  innerWall.position.y = HALL.height / 2
  innerWall.receiveShadow = true

  // RingGeometry lies in XY; turned flat it maps angle φ to our angle a = π/2 − φ.
  const flatRing = (inner: number, outer: number) => {
    const g = new RingGeometry(inner, outer, 200, 1, Math.PI / 2 - wallEnd, arc)
    g.rotateX(Math.PI / 2)
    return keep(g)
  }
  const floorTex = keep(surface(floorCanvas(), 36, 36, anisotropy))
  const floor = new Mesh(flatRing(INNER, OUTER), keep(new MeshStandardMaterial({ map: floorTex, roughness: 0.82, side: DoubleSide })))
  floor.receiveShadow = true
  // Lights only point down, so the ceiling carries a little glow of its own, as bounced light would give it.
  const ceiling = new Mesh(
    flatRing(INNER, OUTER),
    keep(new MeshStandardMaterial({ color: 0xf4f4f2, emissive: 0xb9bec4, roughness: 1, side: DoubleSide })),
  )
  ceiling.position.y = HALL.height
  // The light slot where the white wall meets the ceiling.
  const slot = new Mesh(flatRing(OUTER - 0.09, OUTER - 0.01), keep(new MeshBasicMaterial({ color: 0xffffff, side: DoubleSide })))
  slot.position.y = HALL.height - 0.004

  // The end of the hall: a white wall with a bright doorway, like the photo.
  const endWall = new Mesh(keep(new PlaneGeometry(OUTER - INNER + 0.2, HALL.height)), keep(new MeshStandardMaterial({ color: PLASTER, roughness: 0.95 })))
  polar(HALL.radius, wallEnd, HALL.height / 2, endWall.position)
  endWall.rotation.y = wallEnd - Math.PI / 2
  const doorway = new Mesh(keep(new PlaneGeometry(1.25, 2.5)), keep(new MeshBasicMaterial({ color: 0xfbfcfd })))
  polar(HALL.radius - 0.55, wallEnd - 0.004, 1.25, doorway.position)
  doorway.rotation.y = endWall.rotation.y
  const startWall = new Mesh(keep(new PlaneGeometry(OUTER - INNER + 0.2, HALL.height)), plaster)
  polar(HALL.radius, wallStart, HALL.height / 2, startWall.position)
  startWall.rotation.y = wallStart + Math.PI / 2

  scene.add(outerWall, innerWall, floor, ceiling, slot, endWall, doorway, startWall)
  scene.add(new HemisphereLight(0xdde7f2, 0xa8a49d, 2.7))

  const downlightGeo = keep(new CircleGeometry(0.055, 24))
  downlightGeo.rotateX(Math.PI / 2)
  const downlightMat = keep(new MeshBasicMaterial({ color: 0xffffff }))
  const addSpot = (a: number, intensity: number, aimY: number, shadow: boolean) => {
    const spot = new SpotLight(WARM, intensity, 0, 0.44, 0.85, 2)
    polar(OUTER - 1.2, a, HALL.height - 0.06, spot.position)
    const aim = new Object3D()
    polar(OUTER, a, aimY, aim.position)
    spot.target = aim
    if (shadow) {
      spot.castShadow = true
      spot.shadow.mapSize.set(rich ? 1024 : 512, rich ? 1024 : 512)
      spot.shadow.bias = -0.0004
      spot.shadow.normalBias = 0.02
      spot.shadow.camera.near = 0.3
      spot.shadow.camera.far = 6
    }
    const disc = new Mesh(downlightGeo, downlightMat)
    disc.position.copy(spot.position).setY(HALL.height - 0.003)
    scene.add(spot, aim, disc)
    return spot
  }

  // Softer wall-wash lights between the frames give the scalloped light of the photo.
  if (rich) {
    for (let i = -1; i < items.length; i++) addSpot(layout.frames[0] + (i + 0.5) * HALL.spacing, 9, 1.2, false)
  }

  /* Frames */
  const hung: Hung[] = items.map((item, i) => {
    const a = layout.frames[i]
    const aspect = item.image.width / item.image.height
    const artW = Math.min(2.05, 1.42 * aspect)
    const artH = artW / aspect
    const mat = 0.07
    const border = 0.055
    const depth = 0.05
    const fullW = artW + 2 * (mat + border)
    const fullH = artH + 2 * (mat + border)

    const group = new Group()
    const base = polar(OUTER - 0.015, a, HALL.hang)
    group.position.copy(base)
    group.rotation.y = a + Math.PI

    const frame = new Mesh(keep(new BoxGeometry(fullW, fullH, depth)), keep(new MeshStandardMaterial({ color: FRAME, roughness: 0.55 })))
    frame.position.z = depth / 2
    frame.castShadow = true
    frame.userData.index = i
    const passe = new Mesh(keep(new PlaneGeometry(artW + 2 * mat, artH + 2 * mat)), keep(new MeshStandardMaterial({ color: MAT, roughness: 0.9 })))
    passe.position.z = depth + 0.001
    const artTex = keep(new CanvasTexture(item.image))
    artTex.colorSpace = SRGBColorSpace
    artTex.anisotropy = anisotropy
    const art = new Mesh(keep(new PlaneGeometry(artW, artH)), keep(new MeshStandardMaterial({ map: artTex, roughness: 0.5 })))
    art.position.z = depth + 0.002
    art.userData.index = i

    const labelTex = keep(new CanvasTexture(labelCanvas(item)))
    labelTex.colorSpace = SRGBColorSpace
    labelTex.anisotropy = anisotropy
    const label = new Mesh(keep(new PlaneGeometry(0.36, 0.2)), keep(new MeshStandardMaterial({ map: labelTex, roughness: 0.8 })))
    label.position.set(fullW / 2 + 0.34, -0.22, 0.004)
    label.userData.index = i

    group.add(frame, passe, art, label)
    scene.add(group)

    const spot = addSpot(a, 26, HALL.hang - 0.1, true)
    const outward = new Vector3(Math.sin(a), 0, Math.cos(a))
    const center = polar(OUTER - 0.015 - depth - 0.002, a, HALL.hang)
    return { group, art, spot, base, inward: outward.clone().negate(), center, outward, artW, artH, fullW, fullH, lift: 0 }
  })
  const pickables = hung.flatMap((h) => h.group.children)

  /* Camera */
  const look = new Vector3()
  const pointer = new Vector2()
  const pointerTarget = new Vector2()
  let mode: 'walk' | 'fly' = 'walk'
  let target = 0
  let walk = 0
  let hover = -1
  let portrait = false

  function walkPose(p: number, out: Pose) {
    const a = layout.start + (layout.end - layout.start) * p
    polar(HALL.radius - 0.35, a, HALL.eye, out.pos)
    polar(HALL.radius + (portrait ? 0.95 : 0.4), a + HALL.lookAhead, HALL.eye - 0.12, out.look)
    // A gentle look towards the pointer, like turning your head.
    out.look.x += Math.sin(a) * pointer.x * 0.45
    out.look.z += Math.cos(a) * pointer.x * 0.45
    out.look.y += pointer.y * 0.22
    return out
  }

  /** Stand square to a frame so it takes up `fill` of the view. */
  function facePose(i: number, fill: number, artOnly: boolean): Pose {
    const h = hung[i]
    const w = artOnly ? h.artW : h.fullW
    const ht = artOnly ? h.artH : h.fullH
    const t = Math.tan((camera.fov * Math.PI) / 360)
    const d = Math.min(Math.max(ht / (fill * 2 * t), w / (fill * 2 * t * camera.aspect), 0.5), 2 * HALL.halfWidth - 0.2)
    return { pos: h.center.clone().addScaledVector(h.outward, -d), look: h.center.clone() }
  }

  const pose: Pose = { pos: new Vector3(), look: new Vector3() }
  function placeCamera() {
    camera.position.copy(pose.pos)
    look.copy(pose.look)
    camera.lookAt(look)
    camera.updateMatrixWorld()
  }
  walkPose(0, pose)
  placeCamera()

  let flight: ReturnType<typeof gsap.to> | null = null
  function fly(to: Pose, duration: number, ease: string) {
    mode = 'fly'
    flight?.kill()
    const fromPos = camera.position.clone()
    const fromLook = look.clone()
    const p = { t: 0 }
    return new Promise<void>((resolve) => {
      flight = gsap.to(p, {
        t: 1,
        duration,
        ease,
        onUpdate: () => {
          pose.pos.lerpVectors(fromPos, to.pos, p.t)
          pose.look.lerpVectors(fromLook, to.look, p.t)
        },
        onComplete: () => {
          flight = null
          resolve()
        },
      })
    })
  }

  /* Loop */
  let raf = 0
  let last = 0
  let active = false
  function frame(now: number) {
    raf = requestAnimationFrame(frame)
    const dt = Math.min(0.05, (now - (last || now)) / 1000)
    last = now
    pointer.x = damp(pointer.x, pointerTarget.x, 3.5, dt)
    pointer.y = damp(pointer.y, pointerTarget.y, 3.5, dt)
    if (mode === 'walk') {
      walk = damp(walk, target, 4.2, dt)
      walkPose(walk, pose)
    }
    placeCamera()
    hung.forEach((h, i) => {
      h.lift = damp(h.lift, i === hover && mode === 'walk' ? 1 : 0, 9, dt)
      h.group.position.copy(h.base).addScaledVector(h.inward, h.lift * 0.035)
      h.spot.intensity = 26 * (1 + h.lift * 0.4)
    })
    renderer.render(scene, camera)
  }

  const raycaster = new Raycaster()
  const ndc = new Vector2()
  const corner = new Vector3()

  function resize() {
    const w = canvas.clientWidth || 1
    const h = canvas.clientHeight || 1
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    portrait = camera.aspect < 0.85
    camera.fov = portrait ? 66 : camera.aspect < 1.3 ? 58 : 50
    camera.updateProjectionMatrix()
    if (!active) renderer.render(scene, camera)
  }
  resize()

  return {
    stations: layout.stations,
    setProgress(progress, immediate = false) {
      target = Math.min(1, Math.max(0, progress))
      if (immediate) walk = target
    },
    walked: () => walk,
    nearest: () => nearestStation(layout.stations, walk),
    setPointer(x, y = 0) {
      if (x === null) pointerTarget.set(0, 0)
      else pointerTarget.set(x, y)
    },
    pick(x, y) {
      if (mode !== 'walk') return -1
      raycaster.setFromCamera(ndc.set(x, y), camera)
      const hit = raycaster.intersectObjects(pickables, false)[0]
      return hit ? (hit.object.userData.index as number) : -1
    },
    setHover(index) {
      hover = index
    },
    async open(index) {
      hover = -1
      flight?.kill()
      mode = 'fly'
      const from = walk
      const station = layout.stations[index]
      const face = facePose(index, 0.62, false)
      const along: Pose = { pos: new Vector3(), look: new Vector3() }
      const p = { t: 0 }
      // One move: walk along the hall to the frame while turning to face it.
      // Following the hall (not a straight line) keeps the camera clear of the walls.
      await new Promise<void>((resolve) => {
        flight = gsap.to(p, {
          t: 1,
          duration: 0.6 + Math.min(0.35, Math.abs(station - from) * 1.5),
          ease: 'power2.inOut',
          onUpdate: () => {
            walkPose(from + (station - from) * Math.min(1, p.t * 1.3), along)
            const s = Math.min(1, Math.max(0, (p.t - 0.1) / 0.9))
            const turn = s * s * (3 - 2 * s)
            pose.pos.lerpVectors(along.pos, face.pos, turn)
            pose.look.lerpVectors(along.look, face.look, turn)
          },
          onComplete: () => {
            flight = null
            walk = target = station
            resolve()
          },
        })
      })
      await fly(facePose(index, 0.94, true), 0.42, 'power2.in')
    },
    showZoomed(index) {
      flight?.kill()
      mode = 'fly'
      const p = facePose(index, 0.94, true)
      pose.pos.copy(p.pos)
      pose.look.copy(p.look)
      placeCamera()
      renderer.render(scene, camera)
    },
    async close(index) {
      await fly(facePose(index, 0.62, false), 0.45, 'power2.out')
      walk = target
      await fly(walkPose(walk, { pos: new Vector3(), look: new Vector3() }), 0.75, 'power2.inOut')
      mode = 'walk'
    },
    screenRect(index) {
      const h = hung[index]
      const box = canvas.getBoundingClientRect()
      let minX = Infinity
      let minY = Infinity
      let maxX = -Infinity
      let maxY = -Infinity
      h.group.updateMatrixWorld()
      for (const [sx, sy] of [
        [-1, -1],
        [1, -1],
        [1, 1],
        [-1, 1],
      ]) {
        corner.set((sx * h.artW) / 2, (sy * h.artH) / 2, 0).applyMatrix4(h.art.matrixWorld).project(camera)
        const px = box.left + ((corner.x + 1) / 2) * box.width
        const py = box.top + ((1 - corner.y) / 2) * box.height
        minX = Math.min(minX, px)
        maxX = Math.max(maxX, px)
        minY = Math.min(minY, py)
        maxY = Math.max(maxY, py)
      }
      return { x: minX, y: minY, width: maxX - minX, height: maxY - minY }
    },
    setActive(on) {
      if (on === active) return
      active = on
      if (on) {
        last = 0
        raf = requestAnimationFrame(frame)
      } else cancelAnimationFrame(raf)
    },
    resize,
    dispose() {
      cancelAnimationFrame(raf)
      flight?.kill()
      scene.traverse((o) => {
        if (o instanceof SpotLight) o.shadow.map?.dispose()
      })
      disposables.forEach((d) => d.dispose())
      renderer.dispose()
    },
  }
}
