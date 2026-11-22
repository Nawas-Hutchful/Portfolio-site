import { useState } from 'react'

function canUseWebGL() {
  try {
    const c = document.createElement('canvas')
    return Boolean(c.getContext('webgl2') || c.getContext('webgl'))
  } catch {
    return false
  }
}

/** True when the browser can draw WebGL. Checked once per component. */
export const useWebGL = () => useState(canUseWebGL)[0]
