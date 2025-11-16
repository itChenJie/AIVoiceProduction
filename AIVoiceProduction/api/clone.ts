import type { AxiosResponse } from 'axios'
import { http } from './http'
import { mockCreateCloneTask, mockFetchCloneTasks } from './mock/cloneMock'

export type CloneStatus = 'queued' | 'training' | 'finished' | 'failed'

export interface CreateCloneTaskResponse {
  taskId: string
  status: CloneStatus
  displayName: string
  sampleDuration?: number
  createdAt: string
}

export interface CloneTaskItem {
  taskId: string
  displayName: string
  status: CloneStatus
  sampleDuration: number
  createdAt: string
  updatedAt: string
  customVoiceId?: string
}

export interface ListCloneTasksResponse {
  items: CloneTaskItem[]
  total: number
  page: number
  pageSize: number
}

const useMockClone = import.meta.env.VITE_USE_MOCK_CLONE === 'true'

export async function createCloneTask(
  formData: FormData,
): Promise<CreateCloneTaskResponse> {
  if (useMockClone) {
    return mockCreateCloneTask()
  }
  const res: AxiosResponse<CreateCloneTaskResponse> = await http.post(
    '/clone/tasks',
    formData,
    {
      headers: { 'Content-Type': 'multipart/form-data' },
    },
  )
  return res.data
}

export async function fetchCloneTasks(params?: {
  status?: CloneStatus
  page?: number
  pageSize?: number
}): Promise<ListCloneTasksResponse> {
  if (useMockClone) {
    return mockFetchCloneTasks()
  }
  const res: AxiosResponse<ListCloneTasksResponse> = await http.get(
    '/clone/tasks',
    { params },
  )
  return res.data
}
