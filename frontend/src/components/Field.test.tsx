import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { Input, Select, Textarea } from './Field'

describe('Input', () => {
  it('links the visible label to the control', () => {
    render(<Input label="Correo institucional" type="email" />)
    expect(screen.getByLabelText('Correo institucional')).toHaveAttribute('type', 'email')
  })

  it('reports typed values', async () => {
    const onChange = vi.fn()
    render(<Input label="Nombre de la sección" onChange={onChange} />)
    await userEvent.type(screen.getByLabelText('Nombre de la sección'), 'A')
    expect(onChange).toHaveBeenCalledOnce()
  })

  it('marks the control invalid and describes it with the error message', () => {
    render(<Input label="Ponderación (%)" defaultValue="120" error="El plan no puede superar 100 %." />)
    const input = screen.getByLabelText('Ponderación (%)')
    expect(input).toBeInvalid()
    expect(input).toHaveAccessibleDescription('El plan no puede superar 100 %.')
  })

  it('describes the control with the hint when there is no error', () => {
    render(<Input label="Lapso académico" hint="Se define al crear el lapso." />)
    const input = screen.getByLabelText('Lapso académico')
    expect(input).toBeValid()
    expect(input).toHaveAccessibleDescription('Se define al crear el lapso.')
  })

  it('shows the error instead of the hint', () => {
    render(<Input label="Ponderación (%)" hint="Entre 1 y 100." error="El plan no puede superar 100 %." />)
    expect(screen.queryByText('Entre 1 y 100.')).not.toBeInTheDocument()
  })

  it('keeps read-only values from being edited', async () => {
    render(<Input label="Lapso académico" defaultValue="2026-II" readOnly />)
    const input = screen.getByLabelText('Lapso académico')
    await userEvent.type(input, 'X')
    expect(input).toHaveValue('2026-II')
  })

  it('never mixes the locked and editable surfaces on one control', () => {
    const { rerender } = render(<Input label="Lapso académico" defaultValue="2026-II" readOnly />)
    expect(screen.getByLabelText('Lapso académico')).toHaveClass('bg-raised')
    expect(screen.getByLabelText('Lapso académico')).not.toHaveClass('bg-surface')
    rerender(<Input label="Lapso académico" defaultValue="2026-II" />)
    expect(screen.getByLabelText('Lapso académico')).toHaveClass('bg-surface')
    expect(screen.getByLabelText('Lapso académico')).not.toHaveClass('bg-raised')
  })

  it('keeps the description and invalid state set by the caller', () => {
    render(
      <>
        <Input label="Contraseña" type="password" aria-describedby="reglas" aria-invalid hint="Mínimo 8 caracteres." />
        <p id="reglas">Usa letras y números.</p>
      </>,
    )
    const input = screen.getByLabelText('Contraseña')
    expect(input).toBeInvalid()
    expect(input).toHaveAccessibleDescription('Usa letras y números. Mínimo 8 caracteres.')
  })

  it('keeps a hidden label available to assistive technology', () => {
    render(<Input label="Buscar estudiante" hideLabel type="search" />)
    expect(screen.getByRole('searchbox', { name: 'Buscar estudiante' })).toBeInTheDocument()
  })
})

describe('Select', () => {
  it('links the label and lets the user pick an option', async () => {
    const onChange = vi.fn()
    render(
      <Select label="Sección" onChange={onChange}>
        <option>Sección 01</option>
        <option>Sección 02</option>
      </Select>,
    )
    const select = screen.getByRole('combobox', { name: 'Sección' })
    await userEvent.selectOptions(select, 'Sección 02')
    expect(select).toHaveValue('Sección 02')
    expect(onChange).toHaveBeenCalledOnce()
  })

  it('marks the control invalid and describes it with the error message', () => {
    render(
      <Select label="Motivo de la inasistencia" error="Elige un motivo para justificar.">
        <option value="">Selecciona un motivo</option>
      </Select>,
    )
    const select = screen.getByRole('combobox', { name: 'Motivo de la inasistencia' })
    expect(select).toBeInvalid()
    expect(select).toHaveAccessibleDescription('Elige un motivo para justificar.')
  })

  it('keeps the description set by the caller', () => {
    render(
      <>
        <Select label="Sección" aria-describedby="ayuda">
          <option>Sección 01</option>
        </Select>
        <p id="ayuda">Solo ves tus secciones.</p>
      </>,
    )
    expect(screen.getByRole('combobox', { name: 'Sección' })).toHaveAccessibleDescription('Solo ves tus secciones.')
  })

  it('can be disabled', () => {
    render(
      <Select label="Rol" disabled>
        <option>Docente</option>
      </Select>,
    )
    expect(screen.getByRole('combobox', { name: 'Rol' })).toBeDisabled()
  })
})

describe('Textarea', () => {
  it('uses the locked surface when it is read-only', () => {
    render(<Textarea label="Observación" defaultValue="Reposo médico" readOnly />)
    expect(screen.getByLabelText('Observación')).toHaveClass('bg-raised')
    expect(screen.getByLabelText('Observación')).not.toHaveClass('bg-surface')
    expect(screen.getByLabelText('Observación')).not.toHaveClass('h-11')
  })


  it('links the label to a multi-line control', async () => {
    render(<Textarea label="Observación" />)
    const textarea = screen.getByLabelText('Observación')
    await userEvent.type(textarea, 'Reposo médico')
    expect(textarea.tagName).toBe('TEXTAREA')
    expect(textarea).toHaveValue('Reposo médico')
  })
})
