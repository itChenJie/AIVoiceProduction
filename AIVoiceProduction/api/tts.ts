import { http } from './http'
import { mockRequestTtsGenerate, mockRequestTtsPreview } from './mock/ttsMock'

// 与文档中的“文本编辑与 TTS 功能”对应的数据结构

export type TtsEmotion = 'Neutral' | 'Happy' | 'Sad' | 'Angry' | 'Excited'

export interface TtsSegment {
  id: number
  title?: string
  text: string
  /** 该段落结束后的停顿时长（秒） */
  pauseAfter: number
}

export interface TtsParams {
  /** 语速：0.5 – 2.0 */
  speed: number
  /** 语调：-10 – +10 */
  pitch: number
  /** 音量：0 – 100 */
  volume: number
  /** 情感标签 */
  emotion: TtsEmotion
}

export interface TtsRequestBase {
  /** 选择的主播/声音 ID（由后端主播管理模块提供） */
  voiceId: string
  /** 文本脚本分段信息 */
  segments: TtsSegment[]
  /** 全局语音参数 */
  params: TtsParams
}

export interface TtsPreviewRequest extends TtsRequestBase {
  /** 预览类型：短片段试听 */
  mode: 'preview'
}

export interface TtsGenerateRequest extends TtsRequestBase {
  /** 生成完整音频文件 */
  mode: 'full'
  /** 可选的工程/任务 ID，用于记录到配音工程管理模块 */
  projectId?: string
}

export interface TtsPreviewResponse {
  /** 预览音频的 URL（前端可直接用于 audio 播放或波形展示） */
  previewUrl: string
  /** 后端生成时实际使用的参数快照 */
  usedParams: TtsParams
}

export interface TtsGenerateResponse {
  /** 生成任务 ID，可用于后续查询任务状态或下载地址 */
  taskId: string
  /** 若为同步生成，可直接返回音频 URL；异步则可为空 */
  fileUrl?: string
  /** 当前任务状态，例如 pending / processing / finished / failed */
  status: 'pending' | 'processing' | 'finished' | 'failed'
}

// 通过环境变量控制是否使用 mock
const useMock = import.meta.env.VITE_USE_MOCK_TTS === 'true'

// 预留给文本编辑页调用的接口方法

export async function requestTtsPreview(
  payload: TtsPreviewRequest,
): Promise<TtsPreviewResponse> {
  if (useMock) {
    return mockRequestTtsPreview(payload)
  }
  const res = await http.post<TtsPreviewResponse>('/tts/preview', payload)
  return res.data
}

export async function requestTtsGenerate(
  payload: TtsGenerateRequest,
): Promise<TtsGenerateResponse> {
  if (useMock) {
    return mockRequestTtsGenerate(payload)
  }
  const res = await http.post<TtsGenerateResponse>('/tts/generate', payload)
  return res.data
}
