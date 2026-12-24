import { BrowserRouter } from 'react-router'
import { LazyMotion } from 'motion/react'
import { AppRoutes } from './routes'
import { BASE_URL } from '../data/asset'

const loadMotionFeatures = () => import('./motion-features').then((mod) => mod.default)

export function App() {
  return (
    <LazyMotion features={loadMotionFeatures} strict>
      <BrowserRouter basename={BASE_URL.replace(/\/+$/, '') || '/'}>
        <AppRoutes />
      </BrowserRouter>
    </LazyMotion>
  )
}
