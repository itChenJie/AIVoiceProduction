<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import type { TtsGenerateRequest, TtsPreviewRequest } from '../../api/tts'
import { requestTtsGenerate, requestTtsPreview } from '../../api/tts'
import { useTtsPreviewStore } from '../stores/ttsPreview'

type Emotion = 'Neutral' | 'Happy' | 'Sad' | 'Angry' | 'Excited'

interface ScriptSegment {
  id: number
  title: string
  text: string
  pauseAfter: number // 秒
}

const segments = ref<ScriptSegment[]>([
  {
    id: 1,
    title: '片头文案',
    text: '欢迎使用 AI Voice Production，这是一个面向商业场景的智能配音系统。',
    pauseAfter: 0.6,
  },
])

const selectedId = ref<number>(1)
// TODO: 将来从主播库中选择具体的 voiceId，这里先用占位 ID
const selectedVoiceId = ref<string>('cn_female_warm_01')

const ttsPreviewStore = useTtsPreviewStore()

const params = reactive({
  speed: 1.0, // 0.5 - 2.0
  pitch: 0, // -10 - 10
  volume: 80, // 0 - 100
  pausePreset: 'medium' as 'short' | 'medium' | 'long' | 'custom',
  customPause: 0.6,
  emotion: 'Neutral' as Emotion,
})

const generating = ref(false)
const previewing = ref(false)
const previewUrl = ref<string | null>(null)

const currentSegment = computed(() =>
  segments.value.find((s) => s.id === selectedId.value) ?? segments.value[0],
)

function selectSegment(id: number) {
  selectedId.value = id
}

function addSegment() {
  const id = Date.now()
  segments.value.push({
    id,
    title: `段落 ${segments.value.length + 1}`,
    text: '',
    pauseAfter: 0.6,
  })
  selectedId.value = id
}

function removeSegment(id: number) {
  if (segments.value.length === 1) return
  const index = segments.value.findIndex((s) => s.id === id)
  if (index === -1) return
  segments.value.splice(index, 1)
  selectedId.value = segments.value[Math.max(0, index - 1)]?.id ?? segments.value[0].id
}

function updateCurrentText(text: string) {
  const seg = currentSegment.value
  if (!seg) return
  seg.text = text
}

function applyPausePreset() {
  const seg = currentSegment.value
  if (!seg) return
  switch (params.pausePreset) {
    case 'short':
      seg.pauseAfter = 0.3
      break
    case 'medium':
      seg.pauseAfter = 0.6
      break
    case 'long':
      seg.pauseAfter = 1.0
      break
    case 'custom':
      seg.pauseAfter = params.customPause
      break
  }
}

function setEmotion(emotion: Emotion | string) {
  params.emotion = emotion as Emotion
}

async function handleGeneratePreview() {
  if (!segments.value.length) return
  generating.value = true
  try {
    const payload: TtsPreviewRequest = {
      voiceId: selectedVoiceId.value,
      segments: segments.value.map((s) => ({
        id: s.id,
        title: s.title,
        text: s.text,
        pauseAfter: s.pauseAfter,
      })),
      params: {
        speed: params.speed,
        pitch: params.pitch,
        volume: params.volume,
        emotion: params.emotion,
      },
      mode: 'preview',
    }

    const res = await requestTtsPreview(payload)
    previewUrl.value = res.previewUrl
    previewing.value = true
    ttsPreviewStore.setPreview({
      previewUrl: res.previewUrl,
      params: res.usedParams,
      voiceId: selectedVoiceId.value,
    })
  } catch (e) {
    console.error('TTS preview failed', e)
  } finally {
    generating.value = false
  }
}

async function handleGenerateFinal() {
  if (!segments.value.length) return
  generating.value = true
  try {
    const payload: TtsGenerateRequest = {
      voiceId: selectedVoiceId.value,
      segments: segments.value.map((s) => ({
        id: s.id,
        title: s.title,
        text: s.text,
        pauseAfter: s.pauseAfter,
      })),
      params: {
        speed: params.speed,
        pitch: params.pitch,
        volume: params.volume,
        emotion: params.emotion,
      },
      mode: 'full',
    }

    await requestTtsGenerate(payload)
  } catch (e) {
    console.error('TTS generate failed', e)
  } finally {
    generating.value = false
  }
}
</script>

<template>
  <div class="p-6 space-y-4">
    <header class="flex items-center justify-between">
      <div>
        <h1 class="text-2xl font-semibold">文本编辑与 TTS</h1>
        <p class="text-slate-400 text-sm mt-1">
          编辑配音脚本，设置语速、语调、音量、停顿和情感标签，然后生成试听或完整音频。
        </p>
      </div>
      <button
        type="button"
        class="inline-flex items-center gap-1 rounded-md border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-100 hover:bg-slate-700"
        @click="addSegment"
      >
        新增段落
      </button>
    </header>

    <div class="grid gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,1.4fr)]">
      <!-- 文本多段编辑 -->
      <section class="space-y-3">
        <div class="rounded-xl border border-slate-800 bg-slate-900/60">
          <div class="border-b border-slate-800 px-4 py-2.5 flex items-center justify-between">
            <span class="text-xs font-medium text-slate-400">文本段落</span>
            <span class="text-[11px] text-slate-500">共 {{ segments.length }} 段</span>
          </div>
          <div class="max-h-52 overflow-y-auto divide-y divide-slate-800">
            <button
              v-for="seg in segments"
              :key="seg.id"
              type="button"
              class="w-full px-4 py-2.5 text-left text-sm flex items-center justify-between hover:bg-slate-800/70"
              :class="seg.id === selectedId ? 'bg-slate-800' : ''"
              @click="selectSegment(seg.id)">
              <div class="flex flex-col">
                <span class="font-medium text-slate-100">{{ seg.title }}</span>
                <span class="text-xs text-slate-400 truncate">{{ seg.text || '（暂无文本）' }}</span>
              </div>
              <div class="flex items-center gap-2">
                <span class="text-[11px] text-slate-500">停顿 {{ seg.pauseAfter.toFixed(1) }}s</span>
                <button
                  type="button"
                  class="text-[11px] text-slate-500 hover:text-red-400"
                  @click.stop="removeSegment(seg.id)">
                  删除
                </button>
              </div>
            </button>
          </div>
        </div>

        <div class="rounded-xl border border-slate-800 bg-slate-900/60 p-4 space-y-2">
          <div class="flex items-center justify-between">
            <div>
              <h2 class="text-sm font-medium text-slate-100">当前段落内容</h2>
              <p class="text-xs text-slate-500 mt-0.5">支持长文本，适合长视频/课程脚本。</p>
            </div>
            <span class="text-[11px] text-slate-500">ID: {{ currentSegment.id }}</span>
          </div>
          <textarea
            class="mt-2 w-full min-h-[180px] resize-y rounded-md border border-slate-700 bg-slate-950/60 px-3 py-2 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-sky-500"
            :value="currentSegment.text"
            @input="updateCurrentText(($event.target as HTMLTextAreaElement).value)"
            placeholder="在这里输入将要配音的脚本文字，可分段编辑……" />
        </div>
      </section>

      <!-- 参数控制 & 生成按钮 -->
      <section class="space-y-3">
        <div class="rounded-xl border border-slate-800 bg-slate-900/60 p-4 space-y-4 text-sm">
          <h2 class="text-sm font-medium text-slate-100">语音参数</h2>

          <!-- 语速 -->
          <div>
            <div class="flex items-center justify-between mb-1.5">
              <label class="text-xs text-slate-300">语速</label>
              <span class="text-[11px] text-slate-500">{{ params.speed.toFixed(2) }} × (0.5 - 2.0)</span>
            </div>
            <input
              v-model.number="params.speed"
              type="range"
              min="0.5"
              max="2.0"
              step="0.05"
              class="w-full" />
          </div>

          <!-- 语调 -->
          <div>
            <div class="flex items-center justify-between mb-1.5">
              <label class="text-xs text-slate-300">语调</label>
              <span class="text-[11px] text-slate-500">{{ params.pitch }}（-10 ~ +10）</span>
            </div>
            <input
              v-model.number="params.pitch"
              type="range"
              min="-10"
              max="10"
              step="1"
              class="w-full" />
          </div>

          <!-- 音量 -->
          <div>
            <div class="flex items-center justify-between mb-1.5">
              <label class="text-xs text-slate-300">音量</label>
              <span class="text-[11px] text-slate-500">{{ params.volume }} / 100</span>
            </div>
            <input
              v-model.number="params.volume"
              type="range"
              min="0"
              max="100"
              step="1"
              class="w-full" />
          </div>

          <!-- 停顿 -->
          <div class="space-y-2">
            <div class="flex items-center justify-between">
              <label class="text-xs text-slate-300">当前段落结束停顿</label>
              <span class="text-[11px] text-slate-500">{{ currentSegment.pauseAfter.toFixed(1) }} s</span>
            </div>
            <div class="flex flex-wrap gap-1.5 text-[11px]">
              <button
                type="button"
                class="rounded-full border px-2.5 py-1"
                :class="params.pausePreset === 'short'
                  ? 'border-sky-500 bg-sky-500/10 text-sky-200'
                  : 'border-slate-700 text-slate-300 hover:border-slate-500'"
                @click="params.pausePreset = 'short'; applyPausePreset()">
                短停顿 0.3s
              </button>
              <button
                type="button"
                class="rounded-full border px-2.5 py-1"
                :class="params.pausePreset === 'medium'
                  ? 'border-sky-500 bg-sky-500/10 text-sky-200'
                  : 'border-slate-700 text-slate-300 hover:border-slate-500'"
                @click="params.pausePreset = 'medium'; applyPausePreset()">
                中停顿 0.6s
              </button>
              <button
                type="button"
                class="rounded-full border px-2.5 py-1"
                :class="params.pausePreset === 'long'
                  ? 'border-sky-500 bg-sky-500/10 text-sky-200'
                  : 'border-slate-700 text-slate-300 hover:border-slate-500'"
                @click="params.pausePreset = 'long'; applyPausePreset()">
                长停顿 1.0s
              </button>
            </div>
            <div class="flex items-center gap-2 text-[11px]">
              <label class="text-slate-400">自定义：</label>
              <input
                v-model.number="params.customPause"
                type="number"
                min="0"
                step="0.1"
                class="w-16 rounded-md border border-slate-700 bg-slate-950 px-2 py-1 text-xs text-slate-100 focus:outline-none focus:ring-1 focus:ring-sky-500" />
              <span class="text-slate-500">秒</span>
              <button
                type="button"
                class="ml-1 rounded-md border border-slate-700 px-2 py-1 text-[11px] text-slate-200 hover:border-sky-500 hover:text-sky-200"
                @click="params.pausePreset = 'custom'; applyPausePreset()">
                应用到当前段落
              </button>
            </div>
          </div>

          <!-- 情感标签 -->
          <div class="space-y-2">
            <label class="text-xs text-slate-300">情感标签</label>
            <div class="flex flex-wrap gap-1.5 text-[11px]">
              <button
                v-for="emotion in ['Neutral', 'Happy', 'Sad', 'Angry', 'Excited']"
                :key="emotion"
                type="button"
                class="rounded-full border px-2.5 py-1 capitalize"
                :class="params.emotion === emotion
                  ? 'border-amber-500 bg-amber-500/10 text-amber-200'
                  : 'border-slate-700 text-slate-300 hover:border-slate-500'"
                @click="setEmotion(emotion)">
                {{ emotion }}
              </button>
            </div>
          </div>
        </div>

        <div class="rounded-xl border border-slate-800 bg-slate-900/60 p-4 space-y-3 text-sm">
          <h2 class="text-sm font-medium text-slate-100">生成与试听</h2>
          <p class="text-xs text-slate-500">
            当前仅为前端交互占位，后续会对接后端 Java + Python TTS 服务，支持流式试听与音频导出。
          </p>

          <div class="flex flex-wrap gap-2 mt-2">
            <button
              type="button"
              class="inline-flex items-center gap-1 rounded-md bg-sky-500 px-3 py-1.5 text-xs font-medium text-slate-950 hover:bg-sky-400 disabled:opacity-60 disabled:hover:bg-sky-500"
              :disabled="generating"
              @click="handleGeneratePreview">
              {{ generating ? '正在生成试听…' : '生成短片段试听' }}
            </button>
            <button
              type="button"
              class="inline-flex items-center gap-1 rounded-md border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-100 hover:bg-slate-800 disabled:opacity-60"
              :disabled="generating"
              @click="handleGenerateFinal">
              {{ generating ? '正在生成音频…' : '生成完整语音文件' }}
            </button>
          </div>

          <div class="mt-3 rounded-lg border border-dashed border-slate-700 bg-slate-950/40 px-3 py-2 text-xs text-slate-400">
            <div class="flex items-center justify-between">
              <span>试听状态</span>
              <span v-if="previewing" class="text-[11px] text-emerald-300">
                已生成试听音频（{{ previewUrl ? 'mock' : '未知来源' }}）
              </span>
              <span v-else class="text-[11px] text-slate-500">尚未生成</span>
            </div>
            <p class="mt-1 text-[11px] text-slate-500">
              未来这里会集成播放器与波形组件，并支持展示当前使用的语音参数。
            </p>
          </div>
        </div>
      </section>
    </div>
  </div>
</template>
