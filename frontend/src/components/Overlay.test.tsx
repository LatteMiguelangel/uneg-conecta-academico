import { act, fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { Drawer, Modal } from './Overlay'

describe.each([
  ['Modal', Modal],
  ['Drawer', Drawer],
] as const)('%s', (_name, Overlay) => {
  it('is not exposed while closed', () => {
    render(
      <Overlay open={false} onClose={() => {}} title="Publicar calificaciones">
        Contenido
      </Overlay>,
    )
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('opens as a modal dialog named by its title', () => {
    render(
      <Overlay open onClose={() => {}} title="Publicar calificaciones">
        Contenido
      </Overlay>,
    )
    const dialog = screen.getByRole('dialog', { name: 'Publicar calificaciones' })
    expect(dialog).toHaveAttribute('open')
    expect(dialog).toHaveTextContent('Contenido')
  })

  it('renders the footer actions', () => {
    render(
      <Overlay open onClose={() => {}} title="Publicar calificaciones" footer={<button type="button">Confirmar</button>}>
        Contenido
      </Overlay>,
    )
    expect(screen.getByRole('button', { name: 'Confirmar' })).toBeInTheDocument()
  })

  it('asks to close from the close button', async () => {
    const onClose = vi.fn()
    render(
      <Overlay open onClose={onClose} title="Publicar calificaciones">
        Contenido
      </Overlay>,
    )
    await userEvent.click(screen.getByRole('button', { name: 'Cerrar' }))
    expect(onClose).toHaveBeenCalledOnce()
  })

  it('asks to close when the backdrop is pressed but not when the content is', async () => {
    const onClose = vi.fn()
    render(
      <Overlay open onClose={onClose} title="Publicar calificaciones">
        Contenido
      </Overlay>,
    )
    await userEvent.click(screen.getByText('Contenido'))
    expect(onClose).not.toHaveBeenCalled()
    await userEvent.click(screen.getByRole('dialog'))
    expect(onClose).toHaveBeenCalledOnce()
  })

  it('stays open when a press that started inside ends on the backdrop', () => {
    const onClose = vi.fn()
    render(
      <Overlay open onClose={onClose} title="Publicar calificaciones">
        Contenido
      </Overlay>,
    )
    const dialog = screen.getByRole('dialog')
    fireEvent.mouseDown(screen.getByText('Contenido'))
    fireEvent.mouseUp(dialog)
    fireEvent.click(dialog)
    expect(onClose).not.toHaveBeenCalled()
  })

  it('reopens when the browser closes it but the owner keeps it open', () => {
    const onClose = vi.fn()
    render(
      <Overlay open onClose={onClose} title="Publicar calificaciones">
        Contenido
      </Overlay>,
    )
    const dialog = screen.getByRole<HTMLDialogElement>('dialog')
    act(() => dialog.close())
    expect(onClose).toHaveBeenCalledOnce()
    expect(dialog.open).toBe(true)
  })

  it('asks to close when the browser dismisses the dialog', () => {
    const onClose = vi.fn()
    render(
      <Overlay open onClose={onClose} title="Publicar calificaciones">
        Contenido
      </Overlay>,
    )
    screen.getByRole('dialog').dispatchEvent(new Event('cancel', { cancelable: true }))
    expect(onClose).toHaveBeenCalledOnce()
  })

  it('closes the native dialog when open becomes false', () => {
    const { rerender } = render(
      <Overlay open onClose={() => {}} title="Publicar calificaciones">
        Contenido
      </Overlay>,
    )
    rerender(
      <Overlay open={false} onClose={() => {}} title="Publicar calificaciones">
        Contenido
      </Overlay>,
    )
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })
})
