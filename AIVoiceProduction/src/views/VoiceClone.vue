<script setup lang="ts">
import { computed, onMounted, reactive } from 'vue'
import type { CloneStatus, CloneTaskItem } from '../../api/clone'
import { createCloneTask, fetchCloneTasks } from '../../api/clone'

const state = reactive({
  file: null as File | null,
  displayName: '',
  tasks: [] as CloneTaskItem[],
  loadingTasks: false,
  submitting: false,
})

const trainingCount = computed(() => state.tasks.filter((t) => t.status === 'training').length)

function statusLabel(status: CloneStatus) {
  switch (status) {
    case 'queued':
      return '排队中'
    case 'training':
      return '训练中'
    case 'finished':
      return '已完成'
    case 'failed':
      return '失败'
  }
}

function handleFileChange(event: Event) {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  if (!file) return
  state.file = file
  if (!state.displayName) {
    state.displayName = file.name.replace(/\.[^.]+$/, '')
  }
}

async function loadTasks() {
  state.loadingTasks = true
  try {
    const res = await fetchCloneTasks()
    state.tasks = res.items
  } catch (e) {
    console.error('fetch clone tasks failed', e)
  } finally {
    state.loadingTasks = false
  }
}

async function handleSubmit() {
  if (!state.file || !state.displayName) return
  const formData = new FormData()
  formData.append('file', state.file)
  formData.append('displayName', state.displayName)

  state.submitting = true
  try {
    await createCloneTask(formData)
    await loadTasks()
  } catch (e) {
    console.error('create clone task failed', e)
  } finally {
    state.submitting = false
  }
}

onMounted(() => {
  loadTasks()
})
</script>

<template>
  <div class="p-6 space-y-4">
    <header class="space-y-2">
      <h1 class="text-2xl font-semibold">声音克隆</h1>
      <p class="text-slate-400 text-sm">
        上传样本语音（30 秒 - 3 分钟），发起克隆训练，并查看训练任务状态与生成的自定义主播记录。
      </p>
    </header>

    <section class="grid gap-4 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1.6fr)]">
      <!-- 左侧：上传区域 -->
      <div class="rounded-xl border border-slate-800 bg-slate-900/60 p-4 space-y-3 text-sm">
        <h2 class="text-sm font-medium text-slate-100">上传样本语音</h2>
        <p class="text-xs text-slate-500">
          支持上传 30 秒 - 3 分钟的清晰语音，推荐单人说话、无背景音乐和噪音，后端会进行质量校验与训练。
        </p>

        <label
          class="mt-2 flex cursor-pointer flex-col items-center justify-center rounded-lg border border-dashed border-slate-700 bg-slate-950/60 px-4 py-8 text-xs text-slate-400 hover:border-sky-500 hover:text-sky-200">
          <span class="mb-1">点击选择音频文件或拖拽到此处</span>
          <span class="text-[11px] text-slate-500">支持格式：mp3 / wav，时长 30s - 180s</span>
          <input type="file" accept="audio/*" class="hidden" @change="handleFileChange" />
        </label>
        <div v-if="state.file" class="mt-2 rounded-md bg-slate-900/80 px-3 py-2 text-[11px] text-slate-300">
          已选择文件：{{ state.file.name }}
        </div>

        <div class="mt-2 flex items-center gap-2 text-[11px]">
          <span class="text-slate-400">自定义声音名称：</span>
          <input
            v-model="state.displayName"
            type="text"
            class="flex-1 rounded-md border border-slate-700 bg-slate-950 px-2 py-1 text-xs text-slate-100 focus:outline-none focus:ring-1 focus:ring-sky-500"
            placeholder="例如：品牌女声 A" />
        </div>

        <button
          type="button"
          class="mt-3 inline-flex items-center gap-1 rounded-md bg-sky-500 px-3 py-1.5 text-xs font-medium text-slate-950 hover:bg-sky-400 disabled:opacity-60"
          :disabled="!state.file || !state.displayName || state.submitting"
          @click="handleSubmit">
          {{ state.submitting ? '提交中…' : '提交训练任务（当前走 mock 或真实接口）' }}
        </button>
      </div>

      <!-- 右侧：训练任务列表 -->
      <div class="rounded-xl border border-slate-800 bg-slate-900/60 p-4 text-sm">
        <div class="flex items-center justify-between mb-3">
          <div>
            <h2 class="text-sm font-medium text-slate-100">训练任务</h2>
            <p class="text-xs text-slate-500 mt-0.5">展示当前与历史的声音克隆任务，状态包括排队、训练中、完成、失败。</p>
          </div>
          <span class="text-[11px] text-slate-500">训练中：{{ trainingCount }} 个</span>
        </div>

        <div class="space-y-2 max-h-72 overflow-y-auto">
          <div
            v-if="state.loadingTasks"
            class="rounded-lg border border-slate-800 bg-slate-950/60 px-3 py-2 text-[11px] text-slate-400">
            正在加载任务列表…
          </div>
          <div
            v-for="task in state.tasks"
            :key="task.taskId"
            class="flex items-center justify-between rounded-lg border border-slate-800 bg-slate-950/60 px-3 py-2 text-xs">
            <div>
              <div class="flex items-center gap-2">
                <span class="text-slate-100">{{ task.displayName }}</span>
                <span class="rounded-full bg-slate-800 px-2 py-0.5 text-[10px] text-slate-400">
                  样本时长：{{ task.sampleDuration }}s
                </span>
              </div>
              <p class="mt-0.5 text-[11px] text-slate-500">任务 ID：{{ task.taskId }} · 创建时间：{{ task.createdAt }}</p>
            </div>
            <span
              class="inline-flex items-center rounded-full px-2 py-0.5 text-[11px]"
              :class="{
                'bg-amber-500/10 text-amber-200 border border-amber-500/40': task.status === 'queued',
                'bg-sky-500/10 text-sky-200 border border-sky-500/40': task.status === 'training',
                'bg-emerald-500/10 text-emerald-200 border border-emerald-500/40': task.status === 'finished',
                'bg-rose-500/10 text-rose-200 border border-rose-500/40': task.status === 'failed',
              }">
              {{ statusLabel(task.status) }}
            </span>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>
