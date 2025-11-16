import { defineStore } from 'pinia'
import type { TtsParams } from '../../api/tts'

interface TtsPreviewState {
  previewUrl: string | null
  params: TtsParams | null
  voiceId: string | null
}

export const useTtsPreviewStore = defineStore('ttsPreview', {
  state: (): TtsPreviewState => ({
    previewUrl: null,
    params: null,
    voiceId: null,
  }),
  actions: {
    setPreview(payload: { previewUrl: string; params: TtsParams; voiceId: string }) {
      this.previewUrl = payload.previewUrl
      this.params = payload.params
      this.voiceId = payload.voiceId
    },
    clear() {
      this.previewUrl = null
      this.params = null
      this.voiceId = null
    },
  },
})
