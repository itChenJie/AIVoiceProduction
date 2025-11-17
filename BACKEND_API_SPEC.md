# AIVoiceProduction 后端开发文档（基于前端接口约定）

> 位置：`frontend/BACKEND_API_SPEC.md`
>
> 本文档根据 `frontend/api` 下的 TypeScript 接口定义整理，用于指导后端实现与前端一致的 HTTP API。

---

## 一、通用约定

- **基础网关前缀**：前端 Axios 已配置 `baseURL: '/api'`
  - 实际部署可通过 Nginx/网关将 `/api` 转发到后端服务，例如：
    - `https://your-domain.com/api` → TTS/主播/克隆服务
- **数据格式**：
  - 请求：JSON（除上传/表单场景）。
  - 响应：JSON。
- **错误处理**：
  - 成功：HTTP 200/201，`data` 字段为业务数据（当前前端未强约束是否包一层 data，但建议统一）。
  - 失败：HTTP 4xx/5xx，建议统一响应结构，例如：
    ```json
    {
      "code": "VALIDATION_ERROR",
      "message": "参数错误",
      "details": { "field": "xxx" }
    }
    ```
  - 前端当前仅做简单 `Promise.reject(error)`，后续可以根据 `code` 做细化处理。
- **时间格式**：接口中出现的 `createdAt`, `updatedAt` 均为 ISO8601 字符串，例如 `2025-01-01T09:30:00Z`。
- **环境变量开关（mock 控制，仅前端）**：
  - `VITE_USE_MOCK_TTS`: `'true'` 时前端走 mock，不调用后端 `/tts`。
  - `VITE_USE_MOCK_CLONE`: `'true'` 时前端走 mock，不调用后端 `/clone`。

---

## 二、模块：文本编辑与 TTS（/tts）

### 1. 类型约定（供后端参考）

```ts
// 情感枚举
export type TtsEmotion = 'Neutral' | 'Happy' | 'Sad' | 'Angry' | 'Excited'

// 文本分段
export interface TtsSegment {
  id: number
  title?: string
  text: string
  /** 该段落结束后的停顿时长（秒） */
  pauseAfter: number
}

// 全局语音参数
export interface TtsParams {
  /** 语速：0.5 – 2.0 */
  speed: number
  /** 语调：-10 – +10 */
  pitch: number
  /** 音量：0 – 100 */
  volume: number
  /** 情感标签 */
  emotion: TtsEmotion
}

// 基础请求体
export interface TtsRequestBase {
  /** 选择的主播/声音 ID（由后端主播管理模块提供） */
  voiceId: string
  /** 文本脚本分段信息 */
  segments: TtsSegment[]
  /** 全局语音参数 */
  params: TtsParams
}

// 预览请求
export interface TtsPreviewRequest extends TtsRequestBase {
  /** 预览类型：短片段试听 */
  mode: 'preview'
}

// 完整生成请求
export interface TtsGenerateRequest extends TtsRequestBase {
  /** 生成完整音频文件 */
  mode: 'full'
  /** 可选的工程/任务 ID，用于记录到配音工程管理模块 */
  projectId?: string
}
```

### 2. 接口：短片段试听预览

- **URL**：`POST /api/tts/preview`
- **用途**：根据文本脚本和参数生成短片段试听音频，供前端快速预览。
- **请求体**（`TtsPreviewRequest`）：

```json
{
  "voiceId": "voice-001",
  "segments": [
    {
      "id": 1,
      "title": "段落 1",
      "text": "这是第一句文案。",
      "pauseAfter": 0.6
    }
  ],
  "params": {
    "speed": 1.0,
    "pitch": 0,
    "volume": 80,
    "emotion": "Neutral"
  },
  "mode": "preview"
}
```

- **响应体**（`TtsPreviewResponse`）：

```json
{
  "previewUrl": "https://cdn.xxx.com/tts/previews/preview-123.mp3",
  "usedParams": {
    "speed": 1.0,
    "pitch": 0,
    "volume": 80,
    "emotion": "Neutral"
  }
}
```

- 字段说明：
  - `previewUrl`：前端将直接传给 `<audio>` 与 wavesurfer.js 用于播放和波形展示。
  - `usedParams`：后端实际使用的参数快照（可以对请求参数做裁剪/归一化后返回）。

### 3. 接口：生成完整音频文件

- **URL**：`POST /api/tts/generate`
- **用途**：生成完整配音音频，可与配音工程管理模块联动。
- **请求体**（`TtsGenerateRequest`）：

```json
{
  "voiceId": "voice-001",
  "segments": [
    {
      "id": 1,
      "title": "段落 1",
      "text": "这是第一句文案。",
      "pauseAfter": 0.6
    },
    {
      "id": 2,
      "title": "段落 2",
      "text": "这是第二句文案。",
      "pauseAfter": 0.8
    }
  ],
  "params": {
    "speed": 1.1,
    "pitch": 2,
    "volume": 85,
    "emotion": "Excited"
  },
  "mode": "full",
  "projectId": "project-xyz"
}
```

- **响应体**（`TtsGenerateResponse`）：

```json
{
  "taskId": "tts-task-20250101-0001",
  "fileUrl": "https://cdn.xxx.com/tts/full/tts-task-20250101-0001.mp3",
  "status": "finished"  // pending / processing / finished / failed
}
```

- 字段说明与设计建议：
  - `taskId`：TTS 生成任务 ID，应写入任务表，用于后续查询与工程管理关联。
  - `fileUrl`：
    - 同步生成：可直接返回最终音频 URL，`status = "finished"`。
    - 异步生成：可为空，此时 `status = "pending"` 或 `"processing"`，需通过“任务查询接口”获取最新进度与下载地址。
  - 建议预留：`GET /api/tts/tasks/{taskId}` 用于查询任务状态和 `fileUrl`（目前前端未实现此接口，但工程管理页已有任务表结构，可后续扩展）。

---

## 三、模块：主播库 / 声音管理（/voices）

### 1. 类型约定

```ts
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
```

### 2. 接口：获取主播列表

- **URL**：`GET /api/voices`
- **查询参数**（`ListVoicesRequest`）：
  - `keyword?: string`：名称/标签模糊搜索。
  - `language?: 'zh-CN' | 'en-US' | 'ja-JP' | 'ko-KR' | 'yue-CN'`。

示例：

```http
GET /api/voices?keyword=女声&language=zh-CN
```

- **响应体**（`ListVoicesResponse`）：

```json
{
  "items": [
    {
      "id": "voice-001",
      "name": "活力女声 A",
      "avatarUrl": "https://cdn.xxx.com/avatars/voice-001.png",
      "modelKey": "model-tts-001",
      "personalityTags": ["活泼", "亲切"],
      "language": "zh-CN",
      "styleTags": ["广告配音", "电台"],
      "emotions": ["Neutral", "Happy", "Excited"]
    }
  ]
}
```

### 3. 接口：根据 ID 获取单个主播

- **URL**：`GET /api/voices/{id}`
- **路径参数**：
  - `id`: 主播 ID（可与 TTS 中的 `voiceId` 对应，也可通过 `modelKey` 间接映射）。

- **响应体**：

```json
{
  "id": "voice-001",
  "name": "活力女声 A",
  "avatarUrl": "https://cdn.xxx.com/avatars/voice-001.png",
  "modelKey": "model-tts-001",
  "personalityTags": ["活泼", "亲切"],
  "language": "zh-CN",
  "styleTags": ["广告配音", "电台"],
  "emotions": ["Neutral", "Happy", "Excited"]
}
```

---

## 四、模块：声音克隆 / 自定义声音（/clone）

### 1. 类型约定

```ts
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
```

### 2. 接口：创建克隆训练任务（上传音频）

- **URL**：`POST /api/clone/tasks`
- **用途**：上传样本音频，发起声音克隆训练任务。
- **请求体**：`multipart/form-data`
  - 字段：
    - `file`: 音频文件（二进制，前端通过 `<input type="file">` 选择）。
    - `displayName`: 显示名称，例如“品牌男声 B”。

前端调用示例：

```ts
const formData = new FormData()
formData.append('file', file)
formData.append('displayName', displayName)

POST /api/clone/tasks  body: formData
```

- **响应体**（`CreateCloneTaskResponse`）：

```json
{
  "taskId": "clone-20250101-0001",
  "status": "queued",
  "displayName": "品牌男声 B",
  "sampleDuration": 60,
  "createdAt": "2025-01-01T09:30:00Z"
}
```

- 字段说明：
  - `status`：任务初始状态，一般为 `"queued"` 或 `"training"`。
  - `sampleDuration`：样本音频总时长（秒），可由后端解析后填充。

### 3. 接口：查询克隆任务列表

- **URL**：`GET /api/clone/tasks`
- **查询参数**（可选）：

```ts
{
  status?: CloneStatus
  page?: number
  pageSize?: number
}
```

示例：

```http
GET /api/clone/tasks?status=training&page=1&pageSize=20
```

- **响应体**（`ListCloneTasksResponse`）：

```json
{
  "items": [
    {
      "taskId": "clone-001",
      "displayName": "自定义女声 A",
      "status": "training",
      "sampleDuration": 90,
      "createdAt": "2025-01-01T09:30:00Z",
      "updatedAt": "2025-01-01T10:00:00Z",
      "customVoiceId": null
    },
    {
      "taskId": "clone-002",
      "displayName": "品牌男声 B",
      "status": "finished",
      "sampleDuration": 45,
      "createdAt": "2025-01-01T08:10:00Z",
      "updatedAt": "2025-01-01T08:25:00Z",
      "customVoiceId": "voice-custom-123"
    }
  ],
  "total": 2,
  "page": 1,
  "pageSize": 20
}
```

- 字段说明与设计建议：
  - `customVoiceId`：
    - 当 `status = "finished"` 且模型训练成功时，建议生成一个可用于 TTS 的自定义声音 ID，将其返回并写入自定义声音库。
    - 可以与 `/api/voices` 模块打通，将自定义声音也作为一种特殊 voice 进行管理。
  - 状态流转建议：`queued → training → finished/failed`。
  - 任务状态更新机制：可通过任务调度/队列系统在后台异步更新。

---

## 五、Mock 设计与真实后端对接建议

### 1. 当前前端行为

- 当 `VITE_USE_MOCK_TTS === 'true'` 时：
  - `/tts/preview` 与 `/tts/generate` 不调用后端，而是使用 `api/mock/ttsMock.ts` 中的本地模拟数据。
- 当 `VITE_USE_MOCK_CLONE === 'true'` 时：
  - `/clone/tasks` 相关调用使用 `api/mock/cloneMock.ts` 中的数据。

### 2. 测试与生产环境建议

- **测试环境**：
  - 部署真实后端接口。
  - 前端 `.env` 设置：
    - `VITE_USE_MOCK_TTS=false`
    - `VITE_USE_MOCK_CLONE=false`
- **开发过程**：
  - 当后端尚未提供接口时，前端可设置 `VITE_USE_MOCK_TTS=true` 或 `VITE_USE_MOCK_CLONE=true`，继续独立开发 UI 和交互。

---

## 六、后续可扩展点（供后端参考）

### 1. TTS 任务查询与管理

建议补充以下接口，以配合“配音工程管理”页：

- `GET /api/tts/tasks/{taskId}`
  - 查询单个 TTS 任务的详细状态和 `fileUrl`、耗时、失败原因等。
- `GET /api/tts/projects/{projectId}/tasks`
  - 查询某个工程下的所有 TTS 任务列表。
- `POST /api/tts/tasks/{taskId}/cancel`
  - 取消尚在队列或执行中的任务。

### 2. 配音工程管理模块

前端 `Projects.vue` 已有任务表 UI，目前临时使用 mock/Pinia 中的预览数据。后端可以设计：

- `GET /api/projects`
  - 返回工程列表，每个工程包含脚本名称、已生成音频数量、状态等。
- `GET /api/projects/{id}`
  - 返回单个工程详情，包括 TTS 任务列表、关联文件、导出状态等。
- 与 `/api/tts/generate` 的 `projectId` 字段建立关联，使 TTS 生成任务自动记录到对应工程下。

---

## 七、参考：前端 HTTP 封装

前端统一通过 `api/http.ts` 调用后端接口：

```ts
import axios from 'axios'

export const http = axios.create({
  baseURL: '/api',
  timeout: 15000,
})

http.interceptors.response.use(
  (response) => response,
  (error) => {
    // 这里可以根据后台约定统一处理错误，例如弹出通知、记录日志等
    return Promise.reject(error)
  },
)
```

后端在实现接口时，只要保证 URL、方法（GET/POST）、请求体/查询参数和响应结构与本文档一致，即可与现有前端无缝对接。
