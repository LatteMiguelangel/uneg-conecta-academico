import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { DesktopShell, MobileShell, type NavGroup, type NavItem } from './Shell'

const groups: NavGroup[] = [
  { label: 'Resumen', items: [{ label: 'Panel', href: '/panel', icon: 'panel', current: true }] },
  {
    label: 'Docencia',
    items: [
      { label: 'Asistencia', href: '/asistencia', icon: 'attendance' },
      { label: 'Evaluaciones', href: '/evaluaciones', icon: 'evaluations', badge: 2 },
    ],
  },
]

const user = { initials: 'CR', name: 'Carmen Rondón', role: 'Docente · Informática' }

describe('DesktopShell', () => {
  it('renders the main navigation with every link', () => {
    render(
      <DesktopShell groups={groups} user={user}>
        Contenido
      </DesktopShell>,
    )
    const nav = screen.getByRole('navigation', { name: 'Principal' })
    expect(within(nav).getAllByRole('link')).toHaveLength(3)
    expect(within(nav).getByRole('link', { name: /Asistencia/ })).toHaveAttribute('href', '/asistencia')
  })

  it('marks only the current page', () => {
    render(
      <DesktopShell groups={groups} user={user}>
        Contenido
      </DesktopShell>,
    )
    expect(screen.getByRole('link', { name: /Panel/ })).toHaveAttribute('aria-current', 'page')
    expect(screen.getByRole('link', { name: /Asistencia/ })).not.toHaveAttribute('aria-current')
  })

  it('shows the group labels, the pending count and the signed-in user', () => {
    render(
      <DesktopShell groups={groups} user={user}>
        Contenido
      </DesktopShell>,
    )
    expect(screen.getByText('Docencia')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Evaluaciones/ })).toHaveTextContent('2')
    expect(screen.getByText('Carmen Rondón')).toBeInTheDocument()
  })

  it('renders the page content inside the main landmark', () => {
    render(
      <DesktopShell groups={groups} user={user}>
        Contenido
      </DesktopShell>,
    )
    expect(screen.getByRole('main')).toHaveTextContent('Contenido')
  })

  it('accepts several links that share a placeholder destination', () => {
    const errors = vi.spyOn(console, 'error').mockImplementation(() => {})
    render(
      <DesktopShell
        groups={[
          {
            label: 'Comunicación',
            items: [
              { label: 'Avisos', href: '#', icon: 'bell' },
              { label: 'Observaciones', href: '#', icon: 'message' },
            ],
          },
        ]}
        user={user}
      >
        Contenido
      </DesktopShell>,
    )
    expect(screen.getAllByRole('link')).toHaveLength(2)
    expect(errors).not.toHaveBeenCalled()
    errors.mockRestore()
  })

  it('collapses and expands the menu while keeping links named', async () => {
    render(
      <DesktopShell groups={groups} user={user}>
        Contenido
      </DesktopShell>,
    )
    const toggle = screen.getByRole('button', { name: 'Contraer menú' })
    expect(toggle).toHaveAttribute('aria-expanded', 'true')
    await userEvent.click(toggle)
    expect(screen.getByRole('button', { name: 'Expandir menú' })).toHaveAttribute('aria-expanded', 'false')
    expect(screen.getByRole('link', { name: /Asistencia/ })).toBeInTheDocument()
  })
})

const items: NavItem[] = [
  { label: 'Inicio', href: '/', icon: 'home', current: true },
  { label: 'Asistencia', href: '/asistencia', icon: 'attendance' },
  { label: 'Notas', href: '/notas', icon: 'grades' },
  { label: 'Avisos', href: '/avisos', icon: 'bell' },
  { label: 'Perfil', href: '/perfil', icon: 'user' },
]

describe('MobileShell', () => {
  it('shows the screen title and subtitle', () => {
    render(
      <MobileShell title="Inicio" subtitle="Lapso 2026-II · Semana 9 de 16" items={items} userInitials="DM">
        Contenido
      </MobileShell>,
    )
    expect(screen.getByRole('heading', { name: 'Inicio' })).toBeInTheDocument()
    expect(screen.getByText('Lapso 2026-II · Semana 9 de 16')).toBeInTheDocument()
  })

  it('renders the bottom navigation and marks the current page', () => {
    render(
      <MobileShell title="Inicio" items={items} userInitials="DM">
        Contenido
      </MobileShell>,
    )
    const nav = screen.getByRole('navigation', { name: 'Principal' })
    expect(within(nav).getAllByRole('link')).toHaveLength(5)
    expect(within(nav).getByRole('link', { name: 'Inicio' })).toHaveAttribute('aria-current', 'page')
    expect(within(nav).getByRole('link', { name: 'Notas' })).not.toHaveAttribute('aria-current')
  })

  it('announces unread notices and reports presses on the bell', async () => {
    const onNotificationsClick = vi.fn()
    render(
      <MobileShell
        title="Inicio"
        items={items}
        userInitials="DM"
        unreadCount={2}
        onNotificationsClick={onNotificationsClick}
      >
        Contenido
      </MobileShell>,
    )
    await userEvent.click(screen.getByRole('button', { name: 'Avisos, 2 sin leer' }))
    expect(onNotificationsClick).toHaveBeenCalledOnce()
  })

  it('names the bell plainly when everything is read', () => {
    render(
      <MobileShell title="Inicio" items={items} userInitials="DM">
        Contenido
      </MobileShell>,
    )
    expect(screen.getByRole('button', { name: 'Avisos' })).toBeInTheDocument()
  })

  it('accepts several links that share a placeholder destination', () => {
    const errors = vi.spyOn(console, 'error').mockImplementation(() => {})
    render(
      <MobileShell
        title="Inicio"
        items={[
          { label: 'Notas', href: '#', icon: 'grades' },
          { label: 'Avisos', href: '#', icon: 'bell' },
        ]}
        userInitials="DM"
      >
        Contenido
      </MobileShell>,
    )
    expect(screen.getAllByRole('link')).toHaveLength(2)
    expect(errors).not.toHaveBeenCalled()
    errors.mockRestore()
  })

  it('renders the page content inside the main landmark', () => {
    render(
      <MobileShell title="Inicio" items={items} userInitials="DM">
        Contenido
      </MobileShell>,
    )
    expect(screen.getByRole('main')).toHaveTextContent('Contenido')
  })
})
