import { describe, expect, it } from 'vitest'
import { render, screen, within, fireEvent, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { AppRoutes } from '../app/routes'
import { projects } from '../data/projects'
import { portfolio } from '../data/portfolio'

const renderAt = (path: string) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <AppRoutes />
    </MemoryRouter>,
  )

describe('home page', () => {
  it('renders one h1 and every section', () => {
    renderAt('/')
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1)
    for (const id of ['approach', 'work', 'process', 'about', 'contact']) {
      expect(document.getElementById(id)).toBeInTheDocument()
    }
  })

  it('links every project to its case study', () => {
    renderAt('/')
    for (const p of projects) {
      expect(screen.getByRole('link', { name: p.title })).toHaveAttribute('href', `/work/${p.slug}`)
    }
  })

  it('filters projects by platform', () => {
    renderAt('/')
    const group = screen.getByRole('group', { name: /filter projects/i })
    const web = within(group).getByRole('button', { name: 'Web' })
    fireEvent.click(web)
    expect(web).toHaveAttribute('aria-pressed', 'true')
    return waitFor(() => {
      const mobile = projects.filter((p) => p.category === 'Mobile')
      mobile.forEach((p) => expect(screen.queryByRole('link', { name: p.title })).not.toBeInTheDocument())
    })
  })

  it('has a working email link', () => {
    renderAt('/')
    const links = screen.getAllByRole('link', { name: new RegExp(portfolio.email) })
    expect(links[0]).toHaveAttribute('href', `mailto:${portfolio.email}`)
  })

  it('opens and closes the mobile menu with Escape, returning focus', async () => {
    renderAt('/')
    const toggle = screen.getByRole('button', { name: 'Open menu' })
    toggle.focus()
    fireEvent.click(toggle)
    expect(await screen.findByRole('dialog', { name: 'Menu' })).toBeInTheDocument()
    fireEvent.keyDown(document, { key: 'Escape' })
    await waitFor(() => expect(screen.queryByRole('dialog', { name: 'Menu' })).not.toBeInTheDocument())
    expect(toggle).toHaveFocus()
  })
})

describe('case study page', () => {
  it('renders the shared template for a project', async () => {
    const p = projects[0]
    renderAt(`/work/${p.slug}`)
    expect(await screen.findByRole('heading', { level: 1, name: p.title })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: /overview/i })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: /what i learned/i })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /back to all work/i })).toHaveAttribute('href', '/#work')
  })

  it('shows a not-found page for unknown slugs', async () => {
    renderAt('/work/does-not-exist')
    expect(await screen.findByRole('heading', { name: /doesn’t exist/i })).toBeInTheDocument()
  })
})
