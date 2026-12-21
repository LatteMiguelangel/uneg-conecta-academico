import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { describe, expect, it } from 'vitest'
import App from './App'
import { ICON_NAMES } from './components/Icon'

function renderAt(path: string) {
  render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  )
}

describe('routing', () => {
  it('shows the brand page at /brand', () => {
    renderAt('/brand')
    expect(screen.getByRole('heading', { level: 1, name: 'Brand' })).toBeInTheDocument()
  })

  it.each(['/', '/ruta-que-no-existe'])('sends %s to the brand page', (path) => {
    renderAt(path)
    expect(screen.getByRole('heading', { level: 1, name: 'Brand' })).toBeInTheDocument()
  })
})

describe('brand page', () => {
  it('showcases buttons, fields and the nine badges', () => {
    renderAt('/brand')
    expect(screen.getByRole('button', { name: 'Guardar cambios' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Marcar asistencia' })).toBeInTheDocument()
    expect(screen.getByRole('textbox', { name: 'Correo institucional' })).toBeInTheDocument()
    expect(screen.getByRole('combobox', { name: 'Asignatura' })).toBeInTheDocument()
    expect(screen.getByRole('textbox', { name: 'Observación del docente' })).toBeInTheDocument()
    const badges = within(screen.getByRole('list', { name: 'Badges de estado' }))
    for (const label of [
      'Presente',
      'Ausente',
      'Justificado',
      'Pendiente',
      'Atendido',
      'Calificada',
      'Riesgo',
      'Confirmado',
      'Solo lectura',
    ]) {
      expect(badges.getByText(label)).toBeInTheDocument()
    }
  })

  it('showcases the tables with their empty state', () => {
    renderAt('/brand')
    expect(screen.getByRole('table', { name: 'Estudiantes de la sección 01' })).toBeInTheDocument()
    expect(screen.getByRole('table', { name: 'Plan de evaluación' })).toBeInTheDocument()
    expect(screen.getByText('Aún no hay estudiantes en esta sección')).toBeInTheDocument()
  })

  it('opens the modal and the drawer', async () => {
    renderAt('/brand')
    await userEvent.click(screen.getByRole('button', { name: 'Abrir modal' }))
    expect(screen.getByRole('dialog', { name: 'Publicar calificaciones' })).toBeInTheDocument()
    await userEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Cancelar' }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Abrir drawer' }))
    expect(screen.getByRole('dialog', { name: 'Justificar inasistencia' })).toBeInTheDocument()
  })

  it('showcases the desktop and mobile shells', () => {
    renderAt('/brand')
    expect(screen.getByRole('button', { name: 'Contraer menú' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Avisos, 2 sin leer' })).toBeInTheDocument()
  })

  it('lists every icon by name', () => {
    renderAt('/brand')
    const icons = within(screen.getByRole('list', { name: 'Iconos' }))
    expect(ICON_NAMES.length).toBeGreaterThan(0)
    for (const name of ICON_NAMES) {
      expect(icons.getByText(name)).toBeInTheDocument()
    }
  })

  it('switches between light and dark', async () => {
    renderAt('/brand')
    await userEvent.click(screen.getByRole('button', { name: 'Tema oscuro' }))
    expect(document.documentElement.dataset.theme).toBe('dark')
    await userEvent.click(screen.getByRole('button', { name: 'Tema claro' }))
    expect(document.documentElement.dataset.theme).toBe('light')
  })
})
