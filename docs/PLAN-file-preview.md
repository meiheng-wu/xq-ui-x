# PRD v2：多格式文件预览组件 xq-file-preview

> 更新：2026-12-02（v2，按用户反馈修订：本地文件 / 二进制 / base64 / 移除在线预览）
> 状态：**规划待确认**（未动代码）
> 参考：uni-app x 官方文档（openDocument / downloadFile / previewImage / getFileSystemManager）、RFC 4180
> 需求来源：组件库新增多文件预览能力，覆盖 md / pdf / xlsx / png / svg / jpg 等常见格式
> 目标平台：App(Android/iOS)、Web(H5)、微信小程序、支付宝小程序、鸿蒙

## 0. 结论先行：是否可行

**可行。** v1 的「H5 微软 Office Online Viewer 在线预览」已按反馈移除（不切实际：外网依赖、内网文件不可用、文件内容外泄给第三方）。v2 核心变化：

1. **不依赖文件在公网**。支持四种来源：http(s) URL、本地路径（上传后的临时/沙盒路径）、二进制（ArrayBuffer）、base64（Data URL 或裸串）。二进制/base64 先归一化为本地临时文件再渲染；Web 端用 Blob URL。
2. **无第三方依赖**。预览能力全部来自：平台官方 API（previewImage / openDocument / FileSystemManager）、浏览器原生（Blob / createObjectURL）、库内纯 TS 解析器（markdown / csv / 类型识别）。Office/PDF 在 App/小程序走系统级 openDocument（微信小程序有内置查看器，App 端交系统应用如 WPS），不需要任何在线转换服务。
3. **官方能力矩阵**（已查证）：

| 能力 | Web | 微信小程序 | 支付宝 | Android | iOS | 鸿蒙 |
|---|---|---|---|---|---|---|
| `getFileSystemManager`（二进制落盘关键） | ✗ 不支持 | 4.41+ | 5.31+ | 3.9.0+ | 4.11+ | 4.61+ |
| `openDocument` | ✗ 不支持 | ✅（内置查看器） | 待实测 | ✅（交系统应用） | ✅（应用内打开） | 4.61+ |
| `previewImage` | ✅（`current` 仅索引） | ✅ | ✅ | ✅ | ✅ | ✅ |
| `downloadFile` | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| image 标签支持 `data:` 协议 | ✅ | ✗ 静默失败 | ✗ | ⚠️ 待实测 | ⚠️ 待实测 | ⚠️ 待实测 |

小程序 image **不支持 data: 协议**是硬约束：base64 图片在 App/小程序端必须走 `writeFile(encoding: 'base64')` 落盘 → 路径渲染。

## 1. 问题陈述

业务中要预览的文件不只有「服务端 URL」一种形态：用户刚上传还没提交的本地临时文件、接口直接返回的二进制流（`responseType: 'arraybuffer'`）、图片以 base64 存库后拼出的 Data URL——都普遍存在。当前 xq-ui 只有 `xq-image`（吃 URL）。使用者要么每种形态自己写一遍「下载 → 落盘 → openDocument / previewImage」的分端逻辑，要么接在线转换服务（内网文件不可用、内容外泄、停服风险）。需要一个**完全本地化、来源无关**的统一预览入口。

## 2. 目标

1. **来源无关**：URL / 本地路径 / ArrayBuffer / base64 四种输入等价可用，组件内部归一化，业务方不再写任何分端落盘代码。
2. **一个组件覆盖 8 类格式**：图片 / svg / pdf / office(6 种) / markdown / 文本类 / csv / 其他，统一 API。
3. **完全本地化**：预览不依赖公网、不依赖第三方在线服务、无 npm 第三方库；能力来源 = 平台官方 API + 浏览器原生 + 库内纯 TS 解析器。
4. **五端可用**：P0 格式在 App / H5 / 微信小程序达验收标准；鸿蒙、支付宝按矩阵给出明确降级。
5. **降级永远有出口**：任何「格式 × 端 × 来源」组合，要么看到内容，要么看到失败原因 + 重试/下载动作，不允许白屏。

## 3. 非目标（本期不做）

| 非目标 | 原因 |
|---|---|
| H5 在线 Office 转换预览（微软 Viewer / 第三方服务） | 用户已明确否决：内网文件不可用、内容外泄、服务可用性风险。H5 Office 文件直接走「Blob 下载引导」 |
| H5 端 PDF/Office 像素级渲染（pdf.js 等） | pdf.js 属第三方库且体积大（~300KB），违背零依赖原则；列为 P2 评估项，默认不做 |
| 视频/音频预览 | 用户明确暂不需要，分发器预留分支位 |
| 自研 Office/PDF 渲染引擎 | 无跨端官方解析 API；系统级 openDocument 已覆盖 App/微信/鸿蒙；H5 无系统级能力 → 下载引导 |
| 文档编辑/批注/签批、Excel 单元格交互 | 只读预览组件；属专业插件范畴 |
| 大文件（>16MB）优化 | FileSystemManager 官方建议单次 ≤16MB；超限直接给出明确失败文案 |

## 4. 来源支持矩阵（v2 核心）

| 来源 | 说明 | 归一化路径 |
|---|---|---|
| http(s) URL | 服务端文件地址 | 非文本类：`downloadFile` → 临时文件 → 按格式分支；文本类：拉取内容直渲染 |
| 本地路径 | 上传临时路径 / 沙盒路径（`file://`、`_doc/`、`wxfile://`、`http://usr/` 等） | 直接使用（校验存在性后进对应分支） |
| ArrayBuffer | 接口二进制响应（`responseType: 'arraybuffer'`） | App/小程序/鸿蒙：`writeFile(encoding: 'binary')` 落盘 → 按格式分支；Web：Blob → `URL.createObjectURL` |
| base64 | Data URL（`data:image/png;base64,...`）或裸 base64 串 | 解析出二进制与扩展名 → `writeFile(encoding: 'base64')` 落盘 → 按格式分支；Web：`atob` → Uint8Array → Blob |
| H5 特例 | FileSystemManager 不支持 | 全部走 Blob / fetch（`Blob.text()` 读文本、createObjectURL 渲染与下载） |

**类型识别约束**：类型只从扩展名解析（`name` 或 `url`），**不做内容魔数嗅探**（uni-app x 无跨端嗅探库，自研成本高收益低）。因此 `data`/`base64` 来源必须传 `name`（含正确扩展名），否则按 `unknown` 降级 + 开发期 console.warn。

## 5. 需要依赖第三方库吗？（回答：不需要）

| 需求 | 能力来源 | 性质 |
|---|---|---|
| 图片预览 | `uni.previewImage` / image 标签 | 平台官方 API |
| PDF/Office 打开（App/小程序/鸿蒙） | `uni.downloadFile` + `uni.openDocument` | 平台官方 API |
| 二进制/base64 落盘 | `uni.getFileSystemManager().writeFile` | 平台官方 API |
| Web 端二进制/base64 | Blob + `URL.createObjectURL`（`atob` 解码） | 浏览器原生 |
| Markdown/CSV 解析、类型识别、base64 解码 | 库内纯 TS（`libs/`） | 自研纯 TS（同 xq-qrcode 路线） |
| ~~H5 Office 在线预览~~ | ~~微软 Online Viewer~~ | **v2 移除** |

## 6. 用户故事

1. 作为**业务开发者**，我把接口返回的 arraybuffer 直接传给 `preview({ data: arraybuffer, name: '合同.pdf' })`，不落公网也能看。
2. 作为**业务开发者**，上传组件刚选完的本地临时路径（还没公网地址）传进来即可预览「待提交」文件。
3. 作为**业务开发者**，数据库里的 base64 图片串（Data URL 或裸串）直接传进来即可看图，不用自己写落盘逻辑。
4. 作为**移动端用户**，App 内点 PDF 附件直接看到文档（装了 WPS 用 WPS 打开），微信小程序内在内置查看器里直接看。
5. 作为**H5 用户**，点 txt/json/md 能在页面内看到排版后的内容；点 PDF/docx 得到明确的「当前平台不支持该格式在线预览」+ Blob 下载，而不是白屏或被送到第三方网站。
6. 作为**移动端用户**，点 .md 笔记看到完整排版（标题/列表/表格/代码块等），内联图片可放大。
7. 作为**业务开发者**，失败时收到 `error` 事件 `{ file, stage, message }`，界面有失败文案 + 重试/下载。
8. **边界**：空列表空态；超长文件名省略号；无扩展名/未知扩展名走降级链；>16MB 明确报错；不支持 `data:` 协议的端自动走落盘路径。

## 7. 需求

### 7.1 组件形态

两个组件（各自独立目录，easycom 约定；viewer 独立目录是历史教训——共享目录导致 H5 构建失败）：

- **`xq-file-preview`**（入口）：文件卡片列表（`list` / `grid` / `none` 三模式）+ 拉起查看器。
- **`xq-file-viewer`**（全屏查看器）：入口内部使用；也可受控单独挂载（`visible` + `current`）。

文件项（兼容 `XqUploadUserFile` 直接传入）：

```ts
interface XqFileItem {
	url?: string // http(s) / 本地路径（file:// wxfile:// _doc/ http://usr/ 等）
	data?: ArrayBuffer // 二进制来源（url/data/base64 至少一项）
	base64?: string // Data URL 或裸 base64
	name?: string // 省略时从 url 解析；data/base64 来源必须传（含扩展名）
	size?: number
	type?: string // 显式扩展名，省略时从 name/url 解析
}
```

**归一化时序**：`preview()` 调用 → `resolveSource()`（下载/落盘/Blob，带 loading）→ 按格式分发到五类渲染分支。

**五类渲染分支**：

| 分支 | 成员 | 渲染依赖 |
|---|---|---|
| image | png/jpg/gif/webp/bmp/svg | 本地路径 / Blob URL / Data URL → image 标签或 previewImage |
| document | pdf + office 6 种 | 本地文件路径 → openDocument（H5 → 下载引导） |
| text | txt/json/log/代码文件 | 文本 string（URL 拉取 / 本地读出 / binary+base64 解码）→ 等宽排版 |
| markdown | md | 文本 string → 解析器 → 节点树原生渲染 |
| fallback | 未知格式 | 本地路径 → openDocument 尝试 / 下载引导 |

### 7.2 P0（必须，缺则不成立）

| # | 需求 | 验收标准 |
|---|---|---|
| 1 | 类型识别 | 扩展名解析覆盖 query 串、大写扩展名、多级扩展取末级；data/base64 来源未传 name → console.warn + 按 unknown 走 fallback |
| 2 | 文件卡片 | list：类型图标 + 文件名（超长省略）+ 大小（B/KB/MB 格式化）+ 箭头，点击进查看器；grid 宫格；`item` 插槽自定义 |
| 3 | 图片四来源 | URL/本地路径/Data URL 直渲染；小程序端 Data URL **自动落盘后渲染**（image 不支持 data: 协议）；App 端 Data URL 待实测，失败自动落盘重试；多图 previewImage 切换，`current` 传索引 |
| 4 | PDF（App/微信/支付宝/鸿蒙） | 任意来源 → 归一化到本地文件路径 → `openDocument`；微信小程序内置查看器直接渲染；下载/落盘/打开失败均展示原因 + 重试 |
| 5 | PDF（H5） | 明确告知「当前平台不支持 PDF 在线预览」+ 文件信息 + Blob 下载按钮（零依赖约束下的诚实降级，见 §7.4） |
| 6 | 文本类 | txt/json/log/代码：任意来源拉取/读取/解码文本，等宽排版，json 尝试格式化缩进；失败可重试 |
| 7 | Markdown 完整语法 | 基础（标题 h1-h4/段落/粗斜体/行内代码/删除线/嵌套列表/引用/代码块/链接/图片/分隔线）+ 完整（表格/任务列表/自动链接）；链接 H5 新窗口、App/小程序复制+toast；内联图片可放大；解析器纯 TS 五端一致 |
| 8 | 未知格式降级链 | App/鸿蒙：尝试 openDocument；小程序：明确文案 + 复制链接；H5：Blob 下载引导 |
| 9 | 加载与失败态 | 归一化期间中央 loading（复用 xq-loading）；失败文案区分：下载失败/落盘失败/格式不支持/超限(>16MB)；`error` 事件 `{ file, stage: 'resolve'\|'download'\|'parse'\|'open', message }` |
| 10 | 查看器交互 | 顶栏文件名 + 关闭；`zIndex` 默认 10080；暗黑模式深底 + `--xq-text-color-inverse` |
| 11 | 临时文件清理 | 查看器关闭后 unlink 清理本次落盘文件；清理失败静默 |
| 12 | 五端验证 | P0 × App/H5/微信实机/模拟器通过验收；鸿蒙/支付宝矩阵通过（降级不白屏） |

### 7.3 P1 / P2

**P1：**
1. Office 分发：App/微信/鸿蒙同 PDF 链路（openDocument）；H5 Office：Blob 下载引导 + 明确文案。
2. svg：`svgMode: 'render' | 'file'`，render 先试 image 渲染，失败转文件链路。
3. csv 表格渲染：RFC 4180 基础转义、首行表头样式、超宽横向滚动。
4. xq-upload 联动：file-list 直接传入；upload 的 `previewHook` 返回 false 时由本组件接管预览。
5. Office 五端样例验证（重点：Android 无 WPS 时的失败提示）。

**P2（预留）：** 视频/音频（分发器留分支位）；代码高亮（渲染节点留 lang 字段）；md 大纲（解析器保留标题层级）；H5 PDF 深度渲染评估（若接受引入 pdf.js）。

### 7.4 H5 PDF/Office 的诚实边界

浏览器原生 PDF viewer 要求公网 URL（已被否决）；本地像素级渲染需 pdf.js（第三方库，违背零依赖）。**零依赖约束下 H5 端不做假预览**：文档类（pdf/office）在 H5 的行为 = 明确文案「当前平台不支持在线预览」+ 文件名/大小 + Blob 下载按钮。文本类、markdown、图片在 H5 完整可用；这是能力边界而非缺陷，写进组件文档。

### 7.5 API 草案

**xq-file-preview Props**

| Prop | 类型 | 默认 | 说明 |
|---|---|---|---|
| `files` | `XqFileItem[] \| string[]` | `[]` | 字符串自动包装为 `{ url }`；对象项支持 url/data/base64 |
| `mode` | `'list' \| 'grid' \| 'none'` | `'list'` | `none` 不渲染 UI 仅方法可用 |
| `initialIndex` | `number` | `-1` | -1 不自动打开 |
| `zIndex` | `number` | `10080` | 查看器层级 |
| `downloadable` | `boolean` | `true` | 失败/不支持态是否展示下载入口 |
| `svgMode` | `'render' \| 'file'` | `'render'` | svg 策略（P1） |
| `customClass` | `string` | `''` | 根节点类名 |

**Events**：`open({ file, index })` / `close()` / `error({ file, stage, message })` / `downloaded(file)`

**Slots**：`item`（自定义卡片）、`viewer-top`（查看器顶栏扩展）

**Expose**：`open(index?)`、`close()`、`preview(item: XqFileItem \| string)`（免列表单文件直开，支持 ArrayBuffer/base64）、`getFileTypes(): string[]`

### 7.6 技术要点（继承项目既有结论）

- **查看器挂载**：fixed 全屏（`xq-root-portal` 仅 App 三端可用，不作唯一路径）。
- **纯 TS 解析器**：`libs/` 下 `file-type.ts` / `markdown.ts` / `file-size.ts` / `csv.ts`(P1)；单测放 `tests/`（vitest 已有先例）。
- **小程序模板**：md 渲染用递归组件或逐级 v-if 展开；模板内不放裸花括号文本（mp-weixin 编译坑）。
- **文本读取分端**：Web fetch + `Blob.text()`；App/小程序 downloadFile / FileSystemManager 读临时文件。
- **落盘目录**：`uni.env.USER_DATA_PATH` 下带组件前缀临时子目录（避开 `DCloud-`/`uni-` 保留前缀），写入前 ensureDir，关闭时批量 unlink。

## 8. 成功度量

| 维度 | 指标 | 目标 |
|---|---|---|
| 覆盖 | P0 格式 × App/H5/微信验收通过率 | 100% |
| 覆盖 | 四来源 × 图片/PDF/文本/md 主组合验收 | 来源矩阵全覆盖 |
| 质量 | markdown/csv 解析器单测（vitest） | 核心用例全通过 |
| 降级 | 鸿蒙/支付宝降级态无白屏 | 100% |
| 诚实边界 | H5 文档类失败态可用（下载引导） | 无假预览、无白屏 |
| 文档 | demo 页 + docs.ts API 表 + COMPONENTS.md | 完成即达标 |

## 9. 开放问题（全部 M0 验证期解决，不阻塞开发启动）

| # | 问题 | 归属 |
|---|---|---|
| 1 | 支付宝 openDocument 可用性（官方矩阵未列支付宝列） | M0 实测 |
| 2 | App 端读临时文件文本的 API 细节（readFile 4.31+/4.61+ 支持 ArrayBuffer|String） | M0 实测 |
| 3 | App 端 image 标签对 Data URL 的支持（决定 App 图片是否也需落盘） | M0 实测 |
| 4 | svg 在 Android App 端 image 渲染效果 | M0 实测 |

## 10. 里程碑

| 阶段 | 内容 | 依赖 |
|---|---|---|
| M0 技术验证 | 开放问题 1-4 实测；file-type/markdown 解析器 + 单测；来源归一层（落盘/Blob）原型 | 无 |
| M1（P0 主体） | 卡片 + 查看器骨架 + 图片四来源 + PDF 链路 + 文本 + md，五端实现 | M0 |
| M2（P1） | Office 分发、svg/csv、xq-upload 联动、Office 五端样例 | M1 + 开放问题 #1 |
| M3（收尾） | demo 页、docs.ts API 表、COMPONENTS.md、CHANGELOG、五端回归 | M2 |
