<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import WaveSurfer from 'wavesurfer.js'
import { useTtsPreviewStore } from '../stores/ttsPreview'

const ttsPreviewStore = useTtsPreviewStore()

const audioUrl = ref<string | null>(null)
const isPlaying = ref(false)
const hasPreview = computed(() => Boolean(ttsPreviewStore.previewUrl))

const waveContainer = ref<HTMLDivElement | null>(null)
let wavesurfer: WaveSurfer | null = null

onMounted(() => {
  if (waveContainer.value) {
    wavesurfer = WaveSurfer.create({
      container: waveContainer.value,
      waveColor: '#64748b',
      progressColor: '#0ea5e9',
      cursorColor: '#e5e7eb',
      height: 72,
      barWidth: 2,
      barGap: 1,
    })
  }

  if (ttsPreviewStore.previewUrl) {
    audioUrl.value = ttsPreviewStore.previewUrl
  }
})

watch(audioUrl, async (url) => {
  if (!wavesurfer || !url) return
  isPlaying.value = false
  await wavesurfer.load(url)
})

onBeforeUnmount(() => {
  if (wavesurfer) {
    wavesurfer.destroy()
    wavesurfer = null
  }
})

function handlePlayToggle() {
  if (!audioUrl.value || !wavesurfer) return
  if (isPlaying.value) {
    wavesurfer.pause()
  } else {
    wavesurfer.play()
  }
  isPlaying.value = !isPlaying.value
}

function handleLoadLatestPreview() {
  if (!ttsPreviewStore.previewUrl) return
  audioUrl.value = ttsPreviewStore.previewUrl
}
</script>

<template>
  <div class="p-6 space-y-4">
    <header class="space-y-2">
      <h1 class="text-2xl font-semibold">试听与波形</h1>
      <p class="text-slate-400 text-sm">
        播放生成的语音，后续将集成 wavesurfer.js 展示波形，可视化停顿与语气变化。
      </p>
    </header>

    <section class="grid gap-4 lg:grid-cols-[minmax(0,1.7fr)_minmax(0,1.3fr)]">
      <!-- 左侧：播放器与波形区域 -->
      <div class="space-y-3">
        <div class="rounded-xl border border-slate-800 bg-slate-900/60 p-4 space-y-3">
          <div class="flex items-center justify-between">
            <div>
              <h2 class="text-sm font-medium text-slate-100">当前试听音频</h2>
              <p class="text-xs text-slate-500 mt-0.5">
                这里展示最近一次在“文本编辑与 TTS”页面生成的试听音频。
              </p>
            </div>
            <button
              type="button"
              class="rounded-md border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs text-slate-100 hover:bg-slate-800"
              :disabled="!hasPreview"
              @click="handleLoadLatestPreview"
            >
              {{ hasPreview ? '加载最近一次 TTS 结果' : '暂无可用的 TTS 结果' }}
            </button>
          </div>

          <div class="flex items-center gap-3 text-sm text-slate-300">
            <button
              type="button"
              class="h-9 w-9 rounded-full bg-sky-500 text-slate-950 flex items-center justify-center text-xs font-semibold disabled:opacity-60"
              :disabled="!audioUrl"
              @click="handlePlayToggle"
            >
              <span v-if="isPlaying">■</span>
              <span v-else>▶</span>
            </button>
            <div class="flex-1 space-y-1">
              <div class="flex items-center justify-between text-[11px] text-slate-400">
                <span v-if="audioUrl">来自最近一次 TTS 预览</span>
                <span v-else>尚未加载音频，请先在文本编辑页生成试听。</span>
                <span>00:00 / 00:00</span>
              </div>
              <div class="h-1.5 rounded-full bg-slate-800 overflow-hidden">
                <div class="h-full w-1/3 bg-sky-500"></div>
              </div>
            </div>
          </div>
        </div>

        <div class="rounded-xl border border-dashed border-slate-800 bg-slate-950/60 p-4">
          <p class="text-xs text-slate-400 mb-2">波形展示</p>
          <div
            ref="waveContainer"
            class="h-24 rounded-lg bg-slate-900 flex items-center justify-center text-xs text-slate-600">
            <span v-if="!audioUrl">暂无音频，请先加载最近一次 TTS 结果。</span>
          </div>
        </div>
      </div>

      <!-- 右侧：参数回显与元数据 -->
      <aside class="space-y-3">
        <div class="rounded-xl border border-slate-800 bg-slate-900/60 p-4 text-sm">
          <h2 class="text-sm font-medium text-slate-100">语音参数回显</h2>
          <p class="text-xs text-slate-500 mt-1">
            下方展示最近一次 TTS 预览使用的语速、语调、音量与情感等参数快照（来自全局 store）。
          </p>
          <ul v-if="ttsPreviewStore.params" class="mt-3 space-y-1.5 text-xs text-slate-400">
            <li>主播 ID：{{ ttsPreviewStore.voiceId || '未知' }}</li>
            <li>语速：{{ ttsPreviewStore.params.speed.toFixed(2) }} ×</li>
            <li>语调：{{ ttsPreviewStore.params.pitch }}</li>
            <li>音量：{{ ttsPreviewStore.params.volume }} / 100</li>
            <li>情感：{{ ttsPreviewStore.params.emotion }}</li>
          </ul>
          <p v-else class="mt-3 text-[11px] text-slate-500">
            暂无参数信息，请先在“文本编辑与 TTS”页面生成一次试听。
          </p>
        </div>

        <div class="rounded-xl border border-slate-800 bg-slate-900/60 p-4 text-sm">
          <h2 class="text-sm font-medium text-slate-100">来源信息</h2>
          <p class="text-xs text-slate-500 mt-1">
            将来可以从配音工程记录中定位到该音频对应的脚本段落和任务记录。
          </p>
          <ul class="mt-3 space-y-1.5 text-xs text-slate-400">
            <li>工程：示例工程（占位）</li>
            <li>任务 ID：demo-task-id</li>
            <li>创建时间：2025-01-01 12:00:00</li>
          </ul>
        </div>
      </aside>
    </section>
  </div>
</template>
