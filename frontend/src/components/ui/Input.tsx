import { useId, type InputHTMLAttributes, type ReactNode } from 'react'
import { cn } from '../../lib/cn'
import { Field } from './Field'
import { CONTROL_CLASSES, controlStateClasses } from './fieldStyles'

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: ReactNode
  hint?: ReactNode
  /** Field error from useFieldErrors().errorFor(name). */
  error?: string
  wrapperClassName?: string
}

export function Input({ label, hint, error, id, className, wrapperClassName, ...props }: InputProps) {
  const generatedId = useId()
  const inputId = id ?? generatedId
  return (
    <Field id={inputId} label={label} hint={hint} error={error} className={wrapperClassName}>
      <input
        id={inputId}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${inputId}-error` : undefined}
        className={cn(CONTROL_CLASSES, controlStateClasses(Boolean(error)), className)}
        {...props}
      />
    </Field>
  )
}
