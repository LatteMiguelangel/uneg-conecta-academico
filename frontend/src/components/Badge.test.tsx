import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { BADGE_STATUSES, Badge } from './Badge'

describe('Badge', () => {
  it('defines exactly the nine status badges of the kit', () => {
    expect(BADGE_STATUSES).toEqual([
      'presente',
      'ausente',
      'justificado',
      'pendiente',
      'atendido',
      'calificada',
      'riesgo',
      'confirmado',
      'solo-lectura',
    ])
  })

  it.each([
    ['presente', 'Presente'],
    ['ausente', 'Ausente'],
    ['justificado', 'Justificado'],
    ['pendiente', 'Pendiente'],
    ['atendido', 'Atendido'],
    ['calificada', 'Calificada'],
    ['riesgo', 'Riesgo'],
    ['confirmado', 'Confirmado'],
    ['solo-lectura', 'Solo lectura'],
  ] as const)('renders the fixed label for %s', (status, label) => {
    render(<Badge status={status} />)
    expect(screen.getByText(label)).toHaveAttribute('data-status', status)
  })

  it('hides decorative marks from assistive technology', () => {
    const { container } = render(<Badge status="riesgo" />)
    expect(container.querySelector('svg')).toHaveAttribute('aria-hidden', 'true')
  })
})
