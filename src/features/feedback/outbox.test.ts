import { describe, expect, it } from 'vitest'
import { isConfiguredEndpoint } from './endpoint'

describe('isConfiguredEndpoint', () => {
  it('rejects the placeholder and non-HTTPS values', () => {
    expect(isConfiguredEndpoint('<YOUR_WORKER_URL>')).toBe(false)
    expect(isConfiguredEndpoint('http://example.workers.dev')).toBe(false)
    expect(isConfiguredEndpoint('')).toBe(false)
  })

  it('accepts a deployed Worker URL', () => {
    expect(isConfiguredEndpoint('https://sidenote-feedback.example.workers.dev')).toBe(true)
  })
})
