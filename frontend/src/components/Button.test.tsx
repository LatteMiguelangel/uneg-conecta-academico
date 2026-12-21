import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { Button } from './Button'

describe('Button', () => {
  it('renders a button that does not submit forms by default', () => {
    render(<Button>Guardar cambios</Button>)
    expect(screen.getByRole('button', { name: 'Guardar cambios' })).toHaveAttribute('type', 'button')
  })

  it('exposes its variant and defaults to primary', () => {
    const { rerender } = render(<Button>Guardar</Button>)
    expect(screen.getByRole('button')).toHaveAttribute('data-variant', 'primary')
    rerender(<Button variant="danger">Bloquear cuenta</Button>)
    expect(screen.getByRole('button')).toHaveAttribute('data-variant', 'danger')
  })

  it('calls onClick when pressed', async () => {
    const onClick = vi.fn()
    render(<Button onClick={onClick}>Iniciar asistencia</Button>)
    await userEvent.click(screen.getByRole('button'))
    expect(onClick).toHaveBeenCalledOnce()
  })

  it('does not call onClick when disabled', async () => {
    const onClick = vi.fn()
    render(
      <Button disabled onClick={onClick}>
        Confirmar plan
      </Button>,
    )
    await userEvent.click(screen.getByRole('button'))
    expect(screen.getByRole('button')).toBeDisabled()
    expect(onClick).not.toHaveBeenCalled()
  })

  it('renders a decorative icon without changing the accessible name', () => {
    render(<Button icon="play">Iniciar asistencia</Button>)
    const button = screen.getByRole('button', { name: 'Iniciar asistencia' })
    expect(button.querySelector('svg')).toHaveAttribute('aria-hidden', 'true')
  })

  it('allows submit buttons', () => {
    render(<Button type="submit">Enviar</Button>)
    expect(screen.getByRole('button')).toHaveAttribute('type', 'submit')
  })
})
