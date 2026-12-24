import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/space-grotesk'
import '@fontsource-variable/inter'
import '@fontsource-variable/jetbrains-mono'
import './styles/tokens.css'
import './styles/global.css'
import './styles/animations.css'
import { App } from './app/App'
import { BASE_URL } from './data/asset'

// Let the browser restore nothing; ScrollManager owns scroll position on navigation.
if ('scrollRestoration' in history) history.scrollRestoration = 'manual'

// The hero's 3D rings (three.js) open the home page and its copy waits for them, so
// start fetching them now rather than after the whole page has rendered.
if (location.pathname === BASE_URL) import('./components/hero-ring/ringScene').catch(() => {})

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
