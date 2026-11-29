import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { cached, clearCached } from './ttlCache'

describe('cached', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    clearCached()
  })
  afterEach(() => vi.useRealTimers())

  it('loads once while the entry is fresh and again after it expires', async () => {
    const load = vi.fn(async () => 'value')
    await cached('a', 1000, load)
    await cached('a', 1000, load)
    expect(load).toHaveBeenCalledTimes(1)
    vi.advanceTimersByTime(1001)
    await cached('a', 1000, load)
    expect(load).toHaveBeenCalledTimes(2)
  })

  it('shares one load between concurrent callers', async () => {
    const load = vi.fn(async () => 'value')
    await Promise.all([cached('b', 1000, load), cached('b', 1000, load)])
    expect(load).toHaveBeenCalledTimes(1)
  })

  it('keeps separate keys apart and forgets a failed load', async () => {
    const failing = vi.fn(async () => {
      throw new Error('down')
    })
    await expect(cached('c', 1000, failing)).rejects.toThrow('down')
    const ok = vi.fn(async () => 'fine')
    await expect(cached('c', 1000, ok)).resolves.toBe('fine')
    await cached('d', 1000, ok)
    expect(ok).toHaveBeenCalledTimes(2)
  })
})
