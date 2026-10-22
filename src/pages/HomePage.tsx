import { portfolio } from '../data/portfolio'
import { Hero } from '../sections/Hero'
import { Philosophy } from '../sections/Philosophy'
import { SelectedWork } from '../sections/SelectedWork'
import { Process } from '../sections/Process'
import { About } from '../sections/About'
import { Contact } from '../sections/Contact'

export function HomePage() {
  return (
    <>
      {/* React 19 hoists these into <head> */}
      <title>{`${portfolio.name} — ${portfolio.title}`}</title>
      <Hero />
      <Philosophy />
      <SelectedWork />
      <Process />
      <About />
      <Contact />
    </>
  )
}
