import { Suspense } from 'react'
import { Outlet } from 'react-router'
import { Navigation } from './Navigation'
import { Footer } from './Footer'
import { ScrollManager } from './ScrollManager'
import { GalleryTransition } from '../gallery/GalleryTransition'

export function Layout() {
  return (
    <>
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <ScrollManager />
      <Navigation />
      <main id="main" tabIndex={-1} style={{ outline: 'none' }}>
        <Suspense fallback={<div className="theme-dark" style={{ minHeight: '100vh' }} aria-busy="true" />}>
          <Outlet />
        </Suspense>
      </main>
      <Footer />
      <GalleryTransition />
    </>
  )
}
