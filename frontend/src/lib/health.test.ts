import { describe, expect, it } from 'vitest'
import { ApiError } from './apiError'
import { classifyHealth, describeHealth, healthStateFromError, type HealthState } from './health'

describe('classifyHealth', () => {
  it('is online when the API and the database both answer ok', () => {
    expect(classifyHealth({ status: 'ok', database: 'ok' })).toBe('online')
  })

  it.each([
    ['the database is not ok', { status: 'ok', database: 'error' }],
    ['the status is not ok', { status: 'starting', database: 'ok' }],
    ['the body is empty', undefined],
    ['the body is not an object', 'ok'],
  ])('is degraded when %s', (_label, body) => {
    expect(classifyHealth(body)).toBe('degraded')
  })
})

describe('healthStateFromError', () => {
  it('is offline when the server cannot be reached', () => {
    expect(healthStateFromError(new ApiError(0, 'network_error', 'Cannot reach the server.'))).toBe('offline')
  })

  it('is degraded when the server answers with an error status', () => {
    expect(healthStateFromError(new ApiError(500, 'internal_error', 'An unexpected error occurred.'))).toBe('degraded')
  })

  it('is offline for unknown errors', () => {
    expect(healthStateFromError(new Error('boom'))).toBe('offline')
  })
})

describe('describeHealth', () => {
  const states: HealthState[] = ['checking', 'online', 'degraded', 'offline']

  it('gives every state a label and a dot colour', () => {
    expect(describeHealth('checking').label).toBe('Checking API…')
    expect(describeHealth('online').label).toBe('API online')
    expect(describeHealth('degraded').label).toBe('API problem')
    expect(describeHealth('offline').label).toBe('API offline')

    expect(describeHealth('online').dotClass).toContain('emerald')
    expect(describeHealth('degraded').dotClass).toContain('amber')
    expect(describeHealth('offline').dotClass).toContain('red')
    expect(describeHealth('checking').dotClass).toContain('slate')
  })

  it('uses a different colour for each state', () => {
    const colours = new Set(states.map((state) => describeHealth(state).dotClass))
    expect(colours.size).toBe(states.length)
  })
})
