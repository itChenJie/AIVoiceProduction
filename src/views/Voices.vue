<script setup lang="ts">
import { computed, reactive } from 'vue'

interface VoiceProfile {
  id: string
  name: string
  avatarUrl?: string
  modelKey: string
  personalityTags: string[]
  language: string
  styleTags: string[]
  emotions: string[]
}

const state = reactive({
  keyword: '',
  language: 'all' as 'all' | 'zh-CN' | 'en-US' | 'ja-JP' | 'ko-KR' | 'yue-CN',
  // TODO: 将来通过接口获取
  voices: [
    {
      id: 'cn_female_warm_01',
      name: '小楠',
      avatarUrl: '',
      modelKey: 'index-tts-cn-female-1',
      personalityTags: ['温柔', '亲切'],
      language: 'zh-CN',
      styleTags: ['旁白', '讲解'],
      emotions: ['Neutral', 'Happy', 'Sad'],
    },
    {
      id: 'cn_male_serious_01',
      name: '博文',
      avatarUrl: '',
      modelKey: 'index-tts-cn-male-1',
      personalityTags: ['稳重', '严肃'],
      language: 'zh-CN',
      styleTags: ['新闻', '纪录片'],
      emotions: ['Neutral', 'Serious'],
    },
  ] as VoiceProfile[],
  playingId: '' as string | '',
})

const filteredVoices = computed(() => {
  return state.voices.filter((v) => {
    const matchKeyword = state.keyword
      ? v.name.includes(state.keyword) || v.personalityTags.join(',').includes(state.keyword)
      : true
    const matchLang = state.language === 'all' ? true : v.language === state.language
    return matchKeyword && matchLang
  })
})

function handlePlay(voice: VoiceProfile) {
  // 这里先不真正播放音频，仅切换当前“正在试听”的标记
  state.playingId = voice.id === state.playingId ? '' : voice.id
}
</script>

<template>
  <div class="p-6 space-y-4">
    <header class="space-y-2">
      <h1 class="text-2xl font-semibold">主播库 / 主播管理</h1>
      <p class="text-slate-400 text-sm">
        展示预设主播（名称、头像、声音模型、性格标签、语言风格），后续可扩展自定义主播和声音克隆结果。
      </p>
    </header>

    <section class="rounded-xl border border-slate-800 bg-slate-900/60 p-4 flex flex-wrap gap-3 items-center text-sm">
      <div class="flex items-center gap-2">
        <label class="text-xs text-slate-400">搜索</label>
        <input
          v-model="state.keyword"
          type="text"
          class="w-52 rounded-md border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:ring-1 focus:ring-sky-500"
          placeholder="按名称 / 标签搜索" />
      </div>
      <div class="flex items-center gap-2">
        <label class="text-xs text-slate-400">语言</label>
        <select
          v-model="state.language"
          class="rounded-md border border-slate-700 bg-slate-950 px-2 py-1.5 text-xs text-slate-100 focus:outline-none focus:ring-1 focus:ring-sky-500">
          <option value="all">全部</option>
          <option value="zh-CN">中文</option>
          <option value="yue-CN">粤语</option>
          <option value="en-US">英文</option>
          <option value="ja-JP">日文</option>
          <option value="ko-KR">韩文</option>
        </select>
      </div>
      <p class="ml-auto text-[11px] text-slate-500">共 {{ filteredVoices.length }} 个主播（当前为本地样例数据）</p>
    </section>

    <section class="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
      <article
        v-for="voice in filteredVoices"
        :key="voice.id"
        class="rounded-xl border border-slate-800 bg-slate-900/60 p-4 flex flex-col gap-3 text-sm">
        <div class="flex items-center gap-3">
          <div
            class="h-10 w-10 rounded-full bg-slate-700 flex items-center justify-center text-xs font-semibold text-slate-100">
            {{ voice.name.slice(0, 1) }}
          </div>
          <div>
            <div class="flex items-center gap-2">
              <h2 class="text-sm font-medium text-slate-100">{{ voice.name }}</h2>
              <span class="rounded-full border border-slate-700 px-2 py-0.5 text-[10px] text-slate-400">
                {{ voice.language }}
              </span>
            </div>
            <p class="text-[11px] text-slate-500 mt-0.5">模型：{{ voice.modelKey }}</p>
          </div>
        </div>

        <div class="flex flex-wrap gap-1.5 text-[11px]">
          <span
            v-for="tag in voice.personalityTags"
            :key="tag"
            class="rounded-full bg-amber-500/10 px-2 py-0.5 text-amber-200 border border-amber-500/40">
            {{ tag }}
          </span>
          <span
            v-for="tag in voice.styleTags"
            :key="tag"
            class="rounded-full bg-sky-500/10 px-2 py-0.5 text-sky-200 border border-sky-500/40">
            {{ tag }}
          </span>
        </div>

        <div class="flex items-center justify-between text-[11px] text-slate-500">
          <div class="flex flex-wrap gap-1.5">
            <span v-for="emotion in voice.emotions" :key="emotion" class="rounded-full bg-slate-800 px-1.5 py-0.5">
              {{ emotion }}
            </span>
          </div>
          <button
            type="button"
            class="inline-flex items-center gap-1 rounded-md border border-slate-700 bg-slate-900 px-2 py-1 text-[11px] text-slate-100 hover:bg-slate-800"
            @click="handlePlay(voice)">
            <span v-if="state.playingId === voice.id">停止试听</span>
            <span v-else>试听样例</span>
          </button>
        </div>
      </article>
    </section>
  </div>
</template>
