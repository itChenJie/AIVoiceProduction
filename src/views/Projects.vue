<script setup lang="ts">
import { computed, reactive } from 'vue'
import { useTtsPreviewStore } from '../stores/ttsPreview'

type TaskStatus = 'pending' | 'processing' | 'finished' | 'failed'

interface ProjectTask {
  id: string
  projectName: string
  scriptTitle: string
  voiceName: string
  status: TaskStatus
  createdAt: string
  updatedAt: string
  previewUrl?: string
  isPreview?: boolean
}

const ttsPreviewStore = useTtsPreviewStore()

const state = reactive({
  statusFilter: 'all' as 'all' | TaskStatus,
  tasks: [
    {
      id: 'task-001',
      projectName: '新品宣传视频',
      scriptTitle: '片头文案',
      voiceName: '小楠',
      status: 'finished',
      createdAt: '2025-01-01 10:00',
      updatedAt: '2025-01-01 10:02',
    },
    {
      id: 'task-002',
      projectName: '课程导学',
      scriptTitle: '章节一：课程介绍',
      voiceName: '博文',
      status: 'processing',
      createdAt: '2025-01-01 11:00',
      updatedAt: '2025-01-01 11:01',
    },
  ] as ProjectTask[],
})

const previewTask = computed<ProjectTask | null>(() => {
  if (!ttsPreviewStore.previewUrl) return null
  return {
    id: 'preview-latest',
    projectName: '最近一次 TTS 预览（未入库）',
    scriptTitle: '来自“文本编辑与 TTS”页面当前脚本',
    voiceName: ttsPreviewStore.voiceId || '未知',
    status: 'finished',
    createdAt: '预览，不计入任务表',
    updatedAt: '预览，不计入任务表',
    previewUrl: ttsPreviewStore.previewUrl,
    isPreview: true,
  }
})

const filteredTasks = computed(() => {
  const base = state.statusFilter === 'all'
    ? state.tasks
    : state.tasks.filter((t) => t.status === state.statusFilter)

  return previewTask.value ? [previewTask.value, ...base] : base
})

function statusLabel(status: TaskStatus) {
  switch (status) {
    case 'pending':
      return '排队中'
    case 'processing':
      return '生成中'
    case 'finished':
      return '已完成'
    case 'failed':
      return '失败'
  }
}
</script>

<template>
  <div class="p-6 space-y-4">
    <header class="space-y-2">
      <h1 class="text-2xl font-semibold">配音工程管理</h1>
      <p class="text-slate-400 text-sm">
        管理文本脚本记录、TTS 任务状态与生成的音频文件，支持批量生成与下载。
      </p>
    </header>

    <section class="rounded-xl border border-slate-800 bg-slate-900/60 p-4 flex flex-wrap gap-3 items-center text-sm">
      <div class="flex items-center gap-2">
        <label class="text-xs text-slate-400">任务状态</label>
        <select
          v-model="state.statusFilter"
          class="rounded-md border border-slate-700 bg-slate-950 px-2 py-1.5 text-xs text-slate-100 focus:outline-none focus:ring-1 focus:ring-sky-500">
          <option value="all">全部</option>
          <option value="pending">排队中</option>
          <option value="processing">生成中</option>
          <option value="finished">已完成</option>
          <option value="failed">失败</option>
        </select>
      </div>
      <p class="ml-auto text-[11px] text-slate-500">当前仅展示样例数据，后续会与后端任务表对接。</p>
    </section>

    <section class="rounded-xl border border-slate-800 bg-slate-900/60 overflow-hidden text-sm">
      <table class="min-w-full border-collapse">
        <thead class="bg-slate-900/80 border-b border-slate-800 text-xs text-slate-400">
          <tr>
            <th class="px-3 py-2 text-left font-medium">工程名称</th>
            <th class="px-3 py-2 text-left font-medium">脚本段落</th>
            <th class="px-3 py-2 text-left font-medium">主播</th>
            <th class="px-3 py-2 text-left font-medium">状态</th>
            <th class="px-3 py-2 text-left font-medium">创建时间</th>
            <th class="px-3 py-2 text-left font-medium">更新时间</th>
            <th class="px-3 py-2 text-right font-medium">操作</th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="task in filteredTasks"
            :key="task.id"
            class="border-b border-slate-800/80 hover:bg-slate-900">
            <td class="px-3 py-2 align-top">
              <div class="text-slate-100 text-xs">{{ task.projectName }}</div>
              <div class="text-[11px] text-slate-500">任务 ID：{{ task.id }}</div>
              <div v-if="task.previewUrl" class="text-[11px] text-slate-500 truncate">
                预览 URL：{{ task.previewUrl }}
              </div>
            </td>
            <td class="px-3 py-2 align-top text-xs text-slate-300">{{ task.scriptTitle }}</td>
            <td class="px-3 py-2 align-top text-xs text-slate-300">{{ task.voiceName }}</td>
            <td class="px-3 py-2 align-top text-xs">
              <span
                class="inline-flex items-center rounded-full px-2 py-0.5 text-[11px]"
                :class="{
                  'bg-amber-500/10 text-amber-200 border border-amber-500/40': task.status === 'pending',
                  'bg-sky-500/10 text-sky-200 border border-sky-500/40': task.status === 'processing',
                  'bg-emerald-500/10 text-emerald-200 border border-emerald-500/40': task.status === 'finished',
                  'bg-rose-500/10 text-rose-200 border border-rose-500/40': task.status === 'failed',
                }">
                {{ statusLabel(task.status) }}
              </span>
            </td>
            <td class="px-3 py-2 align-top text-[11px] text-slate-400">{{ task.createdAt }}</td>
            <td class="px-3 py-2 align-top text-[11px] text-slate-400">{{ task.updatedAt }}</td>
            <td class="px-3 py-2 align-top text-right">
              <button
                type="button"
                class="rounded-md border border-slate-700 bg-slate-900 px-2 py-1 text-[11px] text-slate-100 hover:bg-slate-800 mr-1">
                查看详情
              </button>
              <button
                type="button"
                class="rounded-md border border-slate-700 bg-slate-900 px-2 py-1 text-[11px] text-slate-100 hover:bg-slate-800">
                下载音频
              </button>
            </td>
          </tr>
        </tbody>
      </table>
    </section>
  </div>
</template>
