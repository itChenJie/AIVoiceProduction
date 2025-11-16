<template>
  <div class="min-h-screen bg-slate-950 text-slate-50 flex">
    <aside class="w-64 border-r border-slate-800 bg-slate-950/80 backdrop-blur flex flex-col">
      <div class="px-4 py-4 border-b border-slate-800">
        <h1 class="text-lg font-semibold">AI Voice Production</h1>
        <p class="text-xs text-slate-400 mt-1">在线智能配音系统</p>
      </div>
      <nav class="flex-1 px-2 py-4 space-y-1 text-sm">
        <RouterLink
          to="/"
          class="block rounded-md px-3 py-2 text-slate-200 hover:bg-slate-800/80"
          active-class="bg-slate-800 text-slate-50"
          exact
        >
          仪表盘
        </RouterLink>
        <RouterLink
          to="/voices"
          class="block rounded-md px-3 py-2 text-slate-200 hover:bg-slate-800/80"
          active-class="bg-slate-800 text-slate-50"
        >
          主播库 / 主播管理
        </RouterLink>
        <RouterLink
          to="/editor"
          class="block rounded-md px-3 py-2 text-slate-200 hover:bg-slate-800/80"
          active-class="bg-slate-800 text-slate-50"
        >
          文本编辑与 TTS
        </RouterLink>
        <RouterLink
          to="/preview"
          class="block rounded-md px-3 py-2 text-slate-200 hover:bg-slate-800/80"
          active-class="bg-slate-800 text-slate-50"
        >
          试听与波形
        </RouterLink>
        <RouterLink
          to="/projects"
          class="block rounded-md px-3 py-2 text-slate-200 hover:bg-slate-800/80"
          active-class="bg-slate-800 text-slate-50"
        >
          配音工程管理
        </RouterLink>
        <RouterLink
          to="/clone"
          class="block rounded-md px-3 py-2 text-slate-200 hover:bg-slate-800/80"
          active-class="bg-slate-800 text-slate-50"
        >
          声音克隆
        </RouterLink>
      </nav>
      <div class="px-4 py-3 border-t border-slate-800 text-xs text-slate-500">
        index-tts · 商业配音场景演示
      </div>
    </aside>

    <main class="flex-1 overflow-y-auto bg-slate-900/40">
      <RouterView />
    </main>
  </div>
</template>
