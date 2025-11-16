<template>
  <div class="p-6">
    <h1 class="text-2xl font-semibold mb-2">AI Voice Production 仪表盘</h1>
    <p class="text-slate-400 mb-6">
      基于 index-tts 的在线智能配音系统前端。请选择左侧功能开始使用。
    </p>
    <div class="grid gap-4 md:grid-cols-3">
      <section class="rounded-xl border border-slate-800 bg-slate-900/60 p-4">
        <h2 class="text-lg font-medium mb-1">主播管理</h2>
        <p class="text-sm text-slate-400">管理预设主播、查看声音风格，为后续 TTS 选择合适人声。</p>
      </section>
      <section class="rounded-xl border border-slate-800 bg-slate-900/60 p-4">
        <h2 class="text-lg font-medium mb-1">文本编辑 & TTS</h2>
        <p class="text-sm text-slate-400">编辑配音脚本，调节语速、语调、音量和情感标签，生成语音。</p>
      </section>
      <section class="rounded-xl border border-slate-800 bg-slate-900/60 p-4">
        <h2 class="text-lg font-medium mb-1">声音克隆</h2>
        <p class="text-sm text-slate-400">上传样本音频，查看克隆训练状态，管理自定义声音。</p>
      </section>
    </div>
  </div>
</template>
