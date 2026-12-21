import { Icon, type IconName } from './Icon'

export const BADGE_STATUSES = [
  'presente',
  'ausente',
  'justificado',
  'pendiente',
  'atendido',
  'calificada',
  'riesgo',
  'confirmado',
  'solo-lectura',
] as const

export type BadgeStatus = (typeof BADGE_STATUSES)[number]

interface BadgeStyle {
  label: string
  className: string
  mark?: 'dot' | IconName
}

const styles: Record<BadgeStatus, BadgeStyle> = {
  presente: { label: 'Presente', className: 'border-success-line bg-success-soft text-success', mark: 'dot' },
  ausente: { label: 'Ausente', className: 'border-danger-line bg-danger-soft text-danger', mark: 'dot' },
  justificado: { label: 'Justificado', className: 'border-info-line bg-info-soft text-info', mark: 'dot' },
  pendiente: { label: 'Pendiente', className: 'border-warning-line bg-warning-soft text-warning', mark: 'dot' },
  atendido: { label: 'Atendido', className: 'border-attended-line bg-attended-soft text-attended', mark: 'check' },
  calificada: { label: 'Calificada', className: 'border-transparent bg-graded text-white' },
  riesgo: { label: 'Riesgo', className: 'border-risk-line bg-risk-soft text-risk', mark: 'alert-triangle' },
  confirmado: { label: 'Confirmado', className: 'border-transparent bg-pervinca text-prusia' },
  'solo-lectura': { label: 'Solo lectura', className: 'border-line bg-raised text-fg-muted', mark: 'lock' },
}

export function Badge({ status }: { status: BadgeStatus }) {
  const { label, className, mark } = styles[status]
  return (
    <span
      data-status={status}
      className={`inline-flex h-6 items-center gap-1.5 rounded-full border px-2.5 text-label font-semibold whitespace-nowrap ${className}`}
    >
      {mark === 'dot' && <span aria-hidden="true" className="size-1.5 rounded-full bg-current" />}
      {mark && mark !== 'dot' && <Icon name={mark} size={13} />}
      {label}
    </span>
  )
}
