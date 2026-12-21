import type { ButtonHTMLAttributes } from 'react'
import { Icon, type IconName } from './Icon'

export type ButtonVariant = 'primary' | 'secondary' | 'critical' | 'danger' | 'touch'
export type ButtonSize = 'md' | 'lg'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant
  size?: ButtonSize
  fullWidth?: boolean
  icon?: IconName
}

const base =
  'inline-flex cursor-pointer items-center justify-center font-semibold transition-colors disabled:cursor-not-allowed disabled:border-transparent disabled:bg-raised disabled:text-fg-disabled disabled:shadow-none'

const variants: Record<ButtonVariant, string> = {
  primary:
    'gap-2 rounded-control border border-primary-line bg-primary px-4.5 text-white shadow-primary enabled:hover:bg-primary-hover',
  secondary:
    'gap-2 rounded-control border border-line-control bg-secondary-bg px-4.5 text-secondary-fg enabled:hover:bg-raised',
  critical:
    'gap-2 rounded-control border border-critical-line bg-prusia px-4.5 text-white enabled:hover:brightness-125',
  danger:
    'gap-2 rounded-control border border-danger-solid bg-danger-solid px-4.5 text-white enabled:hover:brightness-110',
  touch:
    'h-14 gap-2.5 rounded-panel border border-transparent bg-francia px-4.5 text-base text-white enabled:hover:brightness-110',
}

const sizes: Record<ButtonSize, string> = {
  md: 'h-11',
  lg: 'h-12',
}

export function Button({
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  icon,
  type = 'button',
  className = '',
  children,
  ...props
}: ButtonProps) {
  const height = variant === 'touch' ? '' : sizes[size]
  return (
    <button
      type={type}
      data-variant={variant}
      className={`${base} ${variants[variant]} ${height} ${fullWidth ? 'w-full' : ''} ${className}`}
      {...props}
    >
      {icon && <Icon name={icon} />}
      {children}
    </button>
  )
}
