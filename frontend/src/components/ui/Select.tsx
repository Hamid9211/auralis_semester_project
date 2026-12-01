import { useId, type ReactNode, type SelectHTMLAttributes } from 'react'
import { cn } from '../../lib/cn'
import { Field } from './Field'
import { CONTROL_CLASSES, controlStateClasses } from './fieldStyles'

export interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: ReactNode
  hint?: ReactNode
  /** Field error from useFieldErrors().errorFor(name). */
  error?: string
  wrapperClassName?: string
}

export function Select({ label, hint, error, id, className, wrapperClassName, children, ...props }: SelectProps) {
  const generatedId = useId()
  const selectId = id ?? generatedId
  return (
    <Field id={selectId} label={label} hint={hint} error={error} className={wrapperClassName}>
      <select
        id={selectId}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${selectId}-error` : undefined}
        className={cn(CONTROL_CLASSES, controlStateClasses(Boolean(error)), 'pr-8', className)}
        {...props}
      >
        {children}
      </select>
    </Field>
  )
}
