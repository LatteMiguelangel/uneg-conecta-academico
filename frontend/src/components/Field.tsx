import { type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes, useId } from 'react'
import { Icon, type IconName } from './Icon'

interface FieldProps {
  label: string
  hideLabel?: boolean
  hint?: string
  error?: string
  'aria-describedby'?: string
  'aria-invalid'?: boolean | 'true' | 'false' | 'grammar' | 'spelling'
}

interface ControlProps {
  id: string
  'aria-invalid': FieldProps['aria-invalid']
  'aria-describedby': string | undefined
}

function FieldShell({
  label,
  hideLabel,
  hint,
  error,
  'aria-describedby': describedBy,
  'aria-invalid': ariaInvalid,
  id,
  className,
  children,
}: ShellProps & { children: (control: ControlProps) => ReactNode }) {
  const generatedId = useId()
  const controlId = id ?? generatedId
  const messageId = `${controlId}-message`
  const hasMessage = Boolean(error || hint)

  return (
    <div className={`flex flex-col gap-1.5 ${className ?? ''}`}>
      <label htmlFor={controlId} className={hideLabel ? 'sr-only' : 'text-caption font-medium'}>
        {label}
      </label>
      {children({
        id: controlId,
        'aria-invalid': error ? true : ariaInvalid,
        'aria-describedby': [describedBy, hasMessage && messageId].filter(Boolean).join(' ') || undefined,
      })}
      {error ? (
        <span id={messageId} className="flex items-center gap-1.5 text-label text-danger">
          <Icon name="alert-circle" size={14} />
          {error}
        </span>
      ) : (
        hint && (
          <span id={messageId} className="text-label text-fg-muted">
            {hint}
          </span>
        )
      )}
    </div>
  )
}

const control =
  'w-full min-w-0 rounded-control border px-3.5 outline-none focus-visible:border-focus focus-visible:shadow-focus'
const editable = 'border-line-control bg-surface text-fg'
const invalid = 'border-danger bg-surface text-fg'
const locked = 'border-line bg-raised text-fg-muted'
const adornment = 'pointer-events-none absolute top-3 text-fg-muted'

type ShellProps = FieldProps & { id?: string; className?: string }

function splitField<T extends ShellProps>({
  label,
  hideLabel,
  hint,
  error,
  'aria-describedby': describedBy,
  'aria-invalid': ariaInvalid,
  id,
  className,
  ...control
}: T): [ShellProps, Omit<T, keyof ShellProps>] {
  return [
    { label, hideLabel, hint, error, 'aria-describedby': describedBy, 'aria-invalid': ariaInvalid, id, className },
    control,
  ]
}

function tone(error: string | undefined, isLocked: boolean | undefined) {
  if (isLocked) return locked
  return error ? invalid : editable
}

interface InputProps extends FieldProps, InputHTMLAttributes<HTMLInputElement> {
  leadingIcon?: IconName
}

export function Input({ leadingIcon, ...all }: InputProps) {
  const [field, props] = splitField(all)
  const isLocked = props.readOnly || props.disabled
  return (
    <FieldShell {...field}>
      {(controlProps) => (
        <div className="relative flex">
          {leadingIcon && <Icon name={leadingIcon} className={`${adornment} left-3.5`} />}
          <input
            {...props}
            {...controlProps}
            className={`${control} h-11 ${tone(field.error, isLocked)} ${leadingIcon ? 'pl-11' : ''} ${isLocked ? 'pr-11' : ''}`}
          />
          {isLocked && <Icon name="lock" className={`${adornment} right-3.5`} />}
        </div>
      )}
    </FieldShell>
  )
}

interface SelectProps extends FieldProps, SelectHTMLAttributes<HTMLSelectElement> {}

export function Select({ children, ...all }: SelectProps) {
  const [field, props] = splitField(all)
  return (
    <FieldShell {...field}>
      {(controlProps) => (
        <div className="relative flex">
          <select
            {...props}
            {...controlProps}
            className={`${control} h-11 appearance-none pr-11 disabled:opacity-100 ${tone(field.error, props.disabled)}`}
          >
            {children}
          </select>
          <Icon name={props.disabled ? 'lock' : 'chevron-down'} className={`${adornment} right-3.5`} />
        </div>
      )}
    </FieldShell>
  )
}

interface TextareaProps extends FieldProps, TextareaHTMLAttributes<HTMLTextAreaElement> {}

export function Textarea({ rows = 3, ...all }: TextareaProps) {
  const [field, props] = splitField(all)
  const isLocked = props.readOnly || props.disabled
  return (
    <FieldShell {...field}>
      {(controlProps) => (
        <textarea
          {...props}
          {...controlProps}
          rows={rows}
          className={`${control} resize-none py-3 ${tone(field.error, isLocked)}`}
        />
      )}
    </FieldShell>
  )
}
