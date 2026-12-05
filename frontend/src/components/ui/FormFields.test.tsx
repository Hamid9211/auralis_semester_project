import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Input } from './Input'
import { Select } from './Select'

describe('Input', () => {
  it('is labelled and valid when there is no error', () => {
    render(<Input label="Glucose (mg/dL)" name="value_mg_dl" />)

    const input = screen.getByLabelText('Glucose (mg/dL)')
    expect(input).toHaveAttribute('name', 'value_mg_dl')
    expect(input).not.toHaveAttribute('aria-invalid', 'true')
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('shows its field error under the input and marks it invalid', () => {
    render(<Input label="Glucose (mg/dL)" name="value_mg_dl" error="Input should be greater than or equal to 20" />)

    const input = screen.getByLabelText('Glucose (mg/dL)')
    const message = screen.getByRole('alert')
    expect(message).toHaveTextContent('Input should be greater than or equal to 20')
    expect(input).toHaveAttribute('aria-invalid', 'true')
    expect(input).toHaveAttribute('aria-describedby', message.id)
  })
})

describe('Select', () => {
  it('shows its field error and marks the select invalid', () => {
    render(
      <Select label="Context" name="context" error="Input should be 'fasting', 'before_meal', 'after_meal' or 'bedtime'">
        <option value="fasting">Fasting</option>
      </Select>,
    )

    const select = screen.getByLabelText('Context')
    expect(select).toHaveAttribute('aria-invalid', 'true')
    expect(screen.getByRole('alert')).toHaveTextContent("Input should be 'fasting'")
  })
})
