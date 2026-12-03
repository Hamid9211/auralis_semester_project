import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { PortionStepper } from './MealsPage'

afterEach(() => {
  vi.unstubAllGlobals()
  vi.useRealTimers()
})

describe('PortionStepper', () => {
  it('shows the portion and steps it up and down by 0.5', async () => {
    const onChange = vi.fn()
    const user = userEvent.setup()
    render(<PortionStepper label="Rice" value={1} onChange={onChange} />)

    expect(screen.getByRole('status', { name: 'Portion of Rice' })).toHaveTextContent('1 ×')
    await user.click(screen.getByRole('button', { name: 'More Rice' }))
    expect(onChange).toHaveBeenLastCalledWith(1.5)
    await user.click(screen.getByRole('button', { name: 'Less Rice' }))
    expect(onChange).toHaveBeenLastCalledWith(0.5)
  })

  it('cannot go below 0.5', () => {
    render(<PortionStepper label="Rice" value={0.5} onChange={vi.fn()} />)

    expect(screen.getByRole('button', { name: 'Less Rice' })).toBeDisabled()
    expect(screen.getByRole('button', { name: 'More Rice' })).toBeEnabled()
  })

  it('cannot go above 3', () => {
    render(<PortionStepper label="Rice" value={3} onChange={vi.fn()} />)

    expect(screen.getByRole('button', { name: 'More Rice' })).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Less Rice' })).toBeEnabled()
  })
})
