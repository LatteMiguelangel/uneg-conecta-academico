import { Icon } from '../../components/Icon'
import { Controls } from './Controls'
import { Data } from './Data'
import { Foundations } from './Foundations'
import { Shells } from './Shells'
import { useTheme } from '../../theme/useTheme'

const sections = [
  { href: '#fundamentos', label: 'Fundamentos' },
  { href: '#controles', label: 'Controles' },
  { href: '#datos', label: 'Datos' },
  { href: '#shells', label: 'Shells' },
]

export function BrandPage() {
  const { theme, toggleTheme } = useTheme()
  const dark = theme === 'dark'

  return (
    <>
      <header className="sticky top-0 z-10 border-b border-line bg-surface">
        <div className="mx-auto flex max-w-360 flex-wrap items-center gap-x-6 gap-y-2 px-6 py-3 lg:px-14">
          <div className="flex flex-col">
            <h1 className="text-[0.9375rem] font-semibold tracking-[-0.01em]">Brand</h1>
            <p className="text-label text-fg-muted">UNEG Conecta Académico · 01_Kit_Base</p>
          </div>
          <nav aria-label="Secciones del kit" className="flex flex-1 flex-wrap gap-x-5 gap-y-1">
            {sections.map((section) => (
              <a key={section.href} href={section.href} className="text-fg-muted hover:text-fg">
                {section.label}
              </a>
            ))}
          </nav>
          <button
            type="button"
            onClick={toggleTheme}
            className="flex h-11 cursor-pointer items-center gap-2 rounded-control border border-line-control px-3.5 font-semibold hover:bg-raised"
          >
            <Icon name={dark ? 'sun' : 'moon'} />
            {dark ? 'Tema claro' : 'Tema oscuro'}
          </button>
        </div>
      </header>
      <main className="mx-auto flex max-w-360 flex-col gap-20 px-6 py-14 lg:px-14">
        <Foundations key={theme} />
        <Controls />
        <Data />
        <Shells />
      </main>
    </>
  )
}
