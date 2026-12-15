import { invoke, isTauri } from '@tauri-apps/api/core'

export interface RuntimeInfo {
  version: string
  platform: string
  audioCapture: boolean
}

export function getRuntimeInfo() {
  return isTauri() ? invoke<RuntimeInfo>('runtime_info') : Promise.resolve(null)
}
