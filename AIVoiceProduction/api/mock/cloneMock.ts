import type {
  CloneStatus,
  CreateCloneTaskResponse,
  CloneTaskItem,
  ListCloneTasksResponse,
} from '../clone'

// 声音克隆的简单 mock 实现

export async function mockCreateCloneTask(): Promise<CreateCloneTaskResponse> {
  await new Promise((r) => setTimeout(r, 600))
  const now = new Date().toISOString()
  return {
    taskId: 'mock-clone-' + Date.now(),
    status: 'queued',
    displayName: 'Mock 自定义声音',
    sampleDuration: 60,
    createdAt: now,
  }
}

export async function mockFetchCloneTasks(): Promise<ListCloneTasksResponse> {
  await new Promise((r) => setTimeout(r, 400))
  const now = new Date().toISOString()
  const items: CloneTaskItem[] = [
    {
      taskId: 'clone-001',
      displayName: '自定义女声 A',
      status: 'training',
      sampleDuration: 90,
      createdAt: '2025-01-01T09:30:00Z',
      updatedAt: now,
      customVoiceId: undefined,
    },
    {
      taskId: 'clone-002',
      displayName: '品牌男声 B',
      status: 'finished',
      sampleDuration: 45,
      createdAt: '2025-01-01T08:10:00Z',
      updatedAt: '2025-01-01T08:25:00Z',
      customVoiceId: 'voice-custom-123',
    },
  ]
  return {
    items,
    total: items.length,
    page: 1,
    pageSize: items.length,
  }
}
