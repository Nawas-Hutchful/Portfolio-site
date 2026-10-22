import { lazy } from 'react'
import { Route, Routes } from 'react-router'
import { Layout } from '../components/layout/Layout'
import { HomePage } from '../pages/HomePage'

// Case studies are split into their own chunk; the homepage loads without them.
const CaseStudyPage = lazy(() => import('../pages/CaseStudyPage'))
const NotFoundPage = lazy(() => import('../pages/NotFoundPage'))

export function AppRoutes() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<HomePage />} />
        <Route path="work/:slug" element={<CaseStudyPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  )
}
