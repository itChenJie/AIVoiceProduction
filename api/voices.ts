import type { AxiosResponse } from 'axios'
import { http } from './http'

// 主播管理 / 主播库相关接口定义

export type VoiceLanguage = 'zh-CN' | 'en-US' | 'ja-JP' | 'ko-KR' | 'yue-CN'

export interface VoiceProfile {
  id: string
  name: string
  avatarUrl?: string
  /** 对应后端 TTS 声音模型 ID */
  modelKey: string
  /** 性格/人设标签，如：活泼、严肃、温柔 */
  personalityTags: string[]
  /** 语言与风格，如：zh-CN / 粤语 / 英文解说 */
  language: VoiceLanguage
  styleTags: string[]
  /** 支持的情感包，例如：Happy / Sad / Excited */
  emotions: string[]
}

export interface ListVoicesRequest {
  keyword?: string
  language?: VoiceLanguage
}

export interface ListVoicesResponse {
  items: VoiceProfile[]
}

export async function fetchVoices(
  params: ListVoicesRequest = {},
): Promise<AxiosResponse<ListVoicesResponse>> {
  return http.get<ListVoicesResponse>('/voices', { params })
}

export async function fetchVoiceById(
  id: string,
): Promise<AxiosResponse<VoiceProfile>> {
  return http.get<VoiceProfile>(`/voices/${id}`)
}
