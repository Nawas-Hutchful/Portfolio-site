import { BrowserRouter } from 'react-router'
import { LazyMotion } from 'motion/react'
import { AppRoutes } from './routes'

const loadMotionFeatures = () => import('./motion-features').then((mod) => mod.default)

export function App() {
  return (
    <LazyMotion features={loadMotionFeatures} strict>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </LazyMotion>
  )
}
