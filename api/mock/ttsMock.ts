import type { TtsGenerateRequest, TtsGenerateResponse, TtsPreviewRequest, TtsPreviewResponse } from '../tts'

// 简单的 mock：模拟网络延迟并返回固定结构数据

export async function mockRequestTtsPreview(
  payload: TtsPreviewRequest,
): Promise<TtsPreviewResponse> {
  console.debug('[mock] TTS preview request', payload)
  await new Promise((resolve) => setTimeout(resolve, 500))
  return {
    previewUrl: '/mock-audio/preview-demo.mp3',
    usedParams: payload.params,
  }
}

export async function mockRequestTtsGenerate(
  payload: TtsGenerateRequest,
): Promise<TtsGenerateResponse> {
  console.debug('[mock] TTS generate request', payload)
  await new Promise((resolve) => setTimeout(resolve, 800))
  return {
    taskId: 'mock-task-' + Date.now(),
    fileUrl: '/mock-audio/full-demo.mp3',
    status: 'finished',
  }
}
