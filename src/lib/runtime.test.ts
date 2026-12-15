import { beforeEach, expect, it, vi } from 'vitest'
import { invoke, isTauri } from '@tauri-apps/api/core'
import { getRuntimeInfo } from './runtime'

vi.mock('@tauri-apps/api/core', () => ({ invoke: vi.fn(), isTauri: vi.fn() }))

beforeEach(() => vi.resetAllMocks())

it('does not request native capabilities in the browser preview', async () => {
  vi.mocked(isTauri).mockReturnValue(false)
  expect(await getRuntimeInfo()).toBeNull()
  expect(invoke).not.toHaveBeenCalled()
})

it('only reads runtime metadata when opening the desktop workspace', async () => {
  vi.mocked(isTauri).mockReturnValue(true)
  const info = { platform: 'windows', version: '0.1.0', audioCapture: false }
  vi.mocked(invoke).mockResolvedValue(info)
  expect(await getRuntimeInfo()).toEqual(info)
  expect(invoke).toHaveBeenCalledExactlyOnceWith('runtime_info')
})
