# 规划：xq-image 能力增强 + 独立图片预览组件 xq-image-preview

> 更新：2026-11-29
> 状态：**规划待确认**（未动代码）
> 参考：uni-app x 官方文档（image / previewImage / UniElement.animate / downloadFile / saveImageToPhotosAlbum）
> 需求来源：image 组件补图片预览、放大、缩小、旋转、下载、剪裁；预览**单独封装组件**，支持多图片、自定义指示点

## 0. 结论先行：是否可行

| 需求 | 可行性 | 说明 |
|---|---|---|
| 独立预览组件 `xq-image-preview` | ✅ 可行 | 全屏层 + 触摸手势，库内 `xq-root-portal` 已解决挂载问题 |
| 多图片切换 / 自定义指示点 | ✅ 可行 | 自绘指示点 + `indicator` 插槽 |
| 放大 / 缩小 | ✅ 可行 | 双指捏合（`touches` 距离）+ 工具栏按钮，`transform: scale()` |
| 旋转 | ✅ 可行 | 工具栏按钮 90° 步进，`transform: rotate()`；**不做双指旋转手势**（见 §4 取舍） |
| 拖动平移 | ✅ 可行 | 单指拖动，`transform: translate()`，与缩放/旋转合成一个矩阵 |
| 下载 / 保存 | ⚠️ 分端 | App 端 `downloadFile` + `saveImageToPhotosAlbum`（鸿蒙不支持该 API）；Web 端无文件系统，降级为浏览器下载/新开窗口 |
| **剪裁** | ❌ 跨端不可行 → 降级方案 | uni-app x **无跨端官方 cropImage**（仅微信 `wx.cropImage`；App 端只有付费 UTS 插件，无法作为开源库依赖）→ 见 §6 |
| 系统原生预览兜底 | ✅ 可行 | `uni.previewImage` 全端支持，作为默认/降级模式 |

**总判断：可行，建议做。** 剪裁降级为「区域裁剪交互 + 回调原图与裁剪区域」或直接交给 `uni.cropImage`/第三方，不阻塞主体。

## 1. 现状与差距

现有 `xq-image`（`uni_modules/xq-ui/components/xq-image/`）：

- 已有：`src / mode / width / height / radius / showLoading / retry / preview / previews`，内置 loading 与失败占位（失败可点击重试）。
- **预览直接调 `uni.previewImage`**，系统原生界面，无法自定义 UI、无旋转/下载，且 `current` 没传（多图永远从第一张开始）。
- 无 `fit` 语义映射、无懒加载、无 `placeholder / error / viewer` 插槽、无 `showPreview()` expose。

平台能力实测/查证结果（决定技术路线）：

| 能力 | 结论 | 出处 |
|---|---|---|
| 触摸事件 | `UniTouchEvent.touches[]` 含 `clientX/clientY/identifier`，可 `preventDefault` | uni-app x 事件文档 |
| 动画 | `UniElement.animate(keyframes, options)` 支持 `transform/opacity/backgroundColor`，蒸汽模式 Android/iOS 4.53+、鸿蒙 4.61+ | UniElement 文档 |
| 挂载 | `root-portal` App 三端支持，鸿蒙/小程序**不支持** → 库内 `xq-root-portal` 已做 fixed 兜底 | root-portal 文档 + 现有组件 |
| 原生预览 | `uni.previewImage` 全端；`indicator` 仅 App；Web 不支持 `loop`；App 的 `current` 仅支持索引 | previewImage 文档 |
| 保存相册 | `saveImageToPhotosAlbum` Android/iOS 支持，**鸿蒙 ×**，Web × | API 文档 |
| 下载 | `downloadFile` 全端；Web 端保存在 JS File 对象不入文件系统 | API 文档 |
| 图标 | 内置已有 `close / download / crop / fullscreen / refresh`；**缺** `zoom_in / zoom_out / rotate_left / rotate_right` | `libs/icon/codes.ts` |

## 2. 技术路线：三种预览模式

`xq-image` 新增 `previewMode`，三档可选，默认兼顾零成本与可定制：

| 模式 | 实现 | 适用 |
|---|---|---|
| `native` | `uni.previewImage`（修正为传 `current: index`） | 只要"能看大图"，零 UI 成本 |
| `custom`（**默认**） | 内部渲染 `<xq-image-preview>` | 需要旋转/下载/自定义 UI/指示点 |
| `none` | 不预览 | — |

实现要点（自定义模式）：

1. **挂载**：预览层用 `xq-root-portal`（App 端 root-portal，其他端 fixed 全屏 + `z-index`），`zIndex` 可配，默认 `10080`（高于 toast 1000 / popup / modal）。
2. **变换模型**：状态只有 4 个量 `scale / rotate / translateX / translateY`，合成一条 `transform: translate(x, y) rotate(r) scale(s)` 内联样式。不用 transition 跟随手势，只在按钮缩放/旋转/翻页/开关层时用 `UniElement.animate` 做 200ms 缓动。
3. **手势**（`@touchstart/@touchmove/@touchend`，move 内 `preventDefault`）：
   - 单指：平移；`scale === 1` 且横向位移 > 60px 且纵向 < 30px → 松手翻页（上一张/下一张），`loop` 控制边界。
   - 双指：捏合缩放，`scale = 起始scale × (当前距离 / 起始距离)`，夹在 `[minScale, maxScale]`，以两指中点为缩放中心。
   - 双击：`scale === 1 → 2`（以点击点为中心），否则回 1。
   - 单击：切换工具栏/指示点显隐（或 `hideOnClick` 直接关闭，默认切换显隐）。
4. **翻页**：默认用 `translateX` 滑动动画（`animate`），不用 `swiper`（swiper 在 transform 父级下手势冲突，且 App 端蒸汽模式 swiper 支持有限）。
5. **加载态**：每张图 `@load` 前显示 `xq-loading`，`@error` 显示失败占位 + 重试（复用 `xq-image` 的占位样式 token）。
6. **暗黑/主题**：预览层背景固定 `rgba(0,0,0,0.9)`，文字与图标用 `--xq-text-color-inverse`；不随主题变亮（预览场景需要深底）。

## 3. API 设计

### 3.1 `xq-image`

新增/调整 props：

| Prop | 类型 | 默认 | 说明 |
|---|---|---|---|
| `fit` | `'fill' \| 'contain' \| 'cover' \| 'none' \| 'scaleDown' \| ...` | `'cover'` | 内部映射 uni `mode`（`fill→scaleToFill`、`contain→aspectFit`、`cover→aspectFill`、`scaleDown→aspectFit` 近似）；保留 `mode` 原样透传，两者同传时 `fit` 优先 |
| `lazy` | `boolean` | `false` | 懒加载，透传原生 `lazy-load` |
| `previewMode` | `'native' \| 'custom' \| 'none'` | `'custom'` | 见 §2；`preview` 布尔保留为兼容别名（`preview=false` → `none`） |
| `previewSrcList` | `string[]` | `[]` | 与 `previews` 等价，优先级 `previewSrcList > previews > [src]` |
| `initialIndex` | `number` | `0` | 初始索引；多图且未传时取 `src` 在列表中的位置 |
| `previewOptions` | `XqImagePreviewOptions` | `{}` | 透传给预览组件的全部配置（loop / minScale / maxScale / 工具栏按钮 / 指示点样式等） |
| `hideOnClickModal` | `boolean` | `false` | 点击遮罩关闭 |
| `alt` | `string` | `''` | 透传原生（Web 无障碍） |
| `showMenuByLongpress` | `boolean` | `false` | 透传原生 |

新增 slots：`placeholder`（加载占位）、`error`（失败占位，插槽存在时覆盖默认重试 UI）、`viewer`（完全自定义预览层）。

新增 events：`switch`（预览切换图）、`show`/`close`（预览层显隐）。

新增 expose：`showPreview(index?: number)`、`closePreview()`。

### 3.2 `xq-image-preview`（新组件，`components/xq-image-preview/`）

独立可用（不依赖 `xq-image`），也可被 `xq-upload` 点击预览复用。

Props：

| Prop | 类型 | 默认 | 说明 |
|---|---|---|---|
| `urls` | `string[]` | `[]` | 图片列表（命名对齐 uni `previewImage`） |
| `modelValue` / `show` | `boolean` | `false` | `v-model` 控制显隐 |
| `initialIndex` | `number` | `0` | 初始索引，越界自动夹取 |
| `loop` | `boolean` | `true` | 循环翻页 |
| `minScale` / `maxScale` / `zoomRate` | `number` | `0.2 / 7 / 1.2` | 通用预览参数 |
| `hideOnClick` | `boolean` | `false` | 点击遮罩关闭 |
| ~~`closeOnPressBack`~~ | — | — | **不提供**。返回键拦截只能由页面 `onBackPress` 完成（页面级生命周期，蒸汽模式 iOS/微信/支付宝不支持），文档给接入示例 |
| `showToolbar` | `boolean` | `true` | 底部工具栏 |
| `toolbar` | `string[]` | 全部 | 要显示的按钮：`zoomIn / zoomOut / rotateLeft / rotateRight / reset / download / crop` |
| `indicator` | `'dot' \| 'number' \| 'none'` | `'number'` | 指示点样式（自定义指示点即 `indicator` 插槽） |
| `zIndex` | `number` | `10080` | 层级 |
| `customClass` / `customStyle` | `string` | `''` | 根节点 |

Events：`close`、`switch(index)`、`rotate(deg)`、`zoom(scale)`、`change(index)`、`download(url)`、`crop({ url, rect })`。

Slots：

| 插槽 | 作用域 | 说明 |
|---|---|---|
| `indicator` | `{ index, total }` | **自定义指示点**（替换内置 dot/number） |
| `toolbar` | `{ activeIndex, setActiveItem, zoomIn, zoomOut, rotateLeft, rotateRight, reset, download, crop }` | 自定义整条工具栏 |
| `cover` | `{ index }` | 图片上方的覆盖层 |
| `loading` / `error` | `{ index, url }` | 单图加载中/失败占位 |

Expose：`open(urls?, index?)`、`close()`、`setActiveItem(i)`、`zoomIn() / zoomOut() / rotateLeft() / rotateRight() / reset()`。

### 3.3 函数式调用（可选，P1）

`useImagePreview().open({ urls, initialIndex, ... })` —— 与库内 `useToast` 模式一致：页面挂载 `<xq-image-preview global />` 承接，未挂载时回退 `uni.previewImage`。

## 4. 关键取舍

| 决策 | 选择 | 理由 |
|---|---|---|
| 自定义层用 swiper 还是自绘 | **自绘 translateX** | swiper 与 transform 父级手势冲突；蒸汽模式 swiper 能力有限 |
| 翻页触发 | 横向滑动阈值 + 松手判定 | 避免与平移手势冲突（`scale>1` 时平移优先，不翻页） |
| 双指旋转 | **不做** | 触摸点角度抖动大、与捏合耦合，需要额外的矩阵归一化；按钮 90° 步进足够 |
| `scale` 与 `rotate` 顺序 | `translate → rotate → scale` | 保证旋转后平移方向直觉（屏幕坐标系）；换图时重置 |
| 缩放中心 | 以双指中点/双击点为锚 | 实现简单且体验接近原生；需要把锚点位移换算到 translate |
| 预览层是否随主题 | 固定深底 | 预览看图场景深底是惯例 |
| 多实例 | 允许，`global` 实例唯一 | 同 toast 模式 |
| 原生 `previewImage` | 保留为 `native` 模式 + 函数式回退 | 零成本、长按菜单等系统特性齐全 |

## 5. 分期计划

| 阶段 | 内容 | 产出 | 预估 |
|---|---|---|---|
| **P0** | `xq-image-preview` 核心：挂载、单图缩放/平移/旋转/双击、开关层动画、指示点（dot/number）、多图翻页+`loop`、工具栏（zoom/rotate/reset/close）、`switch/rotate/zoom/close` 事件、expose | 新组件 + `types.ts` | 1 天 |
| **P1** | 下载（分端）、`toolbar/indicator/cover/loading/error` 插槽、函数式 `useImagePreview`、`xq-image` 接入（`previewMode/previewSrcList/initialIndex/previewOptions` + `showPreview/closePreview` + `placeholder/error/viewer` 插槽 + `switch/show/close` 事件） | `xq-image` 升级 + composable | 1 天 |
| **P2** | `xq-image` 补 `fit/lazy/alt/hideOnClickModal`；`xq-upload` 点击预览接入；图标补 `zoomIn/zoomOut/rotateLeft/rotateRight` | 周边 | 0.5 天 |
| **P3（可选）** | 剪裁降级方案（§6） | — | 视决策 |

验证门禁：每个阶段结束跑五端编译（命令见 PLAN.md §9），Web 端 CDP 实测手势与样式，Android 真机验证手势与动画（当前无真机，需用户配合）。

## 6. 剪裁：为什么跨端不可行，以及降级方案

**事实**：uni-app x 官方 API 中没有 `cropImage`；微信小程序有 `wx.cropImage`；App 端只有插件市场的付费 UTS 插件，不能作为开源库的依赖。

**可选方案**：

| 方案 | 做法 | 端 | 评价 |
|---|---|---|---|
| A. 区域回调（推荐） | 预览层内进入裁剪模式：显示可拖动/缩放的裁剪框，点确认后 `emit('crop', { url, rect: {x,y,w,h} 原图像素坐标 })`，由业务方自行裁剪（上传到服务端 / canvas / 原生插件） | 全端 | 组件不碰像素，最通用；裁剪框手势与预览手势可复用 |
| B. canvas 自绘裁剪 | 用 `canvas` 把区域画出来导出临时文件 | Web/Android/iOS（鸿蒙 canvas 支持待验证） | 真正"出图"，但大图内存与鸿蒙风险高 |
| C. 微信 `wx.cropImage` | 条件编译 `#ifdef MP-WEIXIN` 调原生 | 仅微信 | 只做增强，不做主路径 |
| D. UTS 插件 | 依赖第三方付费插件 | App | 不做（开源库不能绑定付费依赖） |

**建议**：P3 做方案 A（纯前端裁剪框 + 回调），并在微信端叠加 C 作为"一键出图"增强；方案 B 视鸿蒙验证结果再定。若你只需要头像场景裁剪，可另立独立的 `xq-cropper` 组件，不复用预览层。

## 7. 风险与待确认

| # | 风险 / 问题 | 影响 | 建议 |
|---|---|---|---|
| 1 | 蒸汽模式 `touchmove` 高频触发 + 每帧改响应式 `transform`，大图可能掉帧 | 手感 | 手势期间直接改非响应式变量 + `UniElement.style` 直写，松手/动画再同步回响应式；真机压测 |
| 2 | `onBackPress` 是**页面**生命周期，组件内无法拦截；蒸汽模式下 iOS/微信/支付宝不支持 | Android 实体返回键会直接退出页面而不是关预览 | 组件不承诺 `closeOnPressBack`；文档提供页面侧 `onBackPress(() => previewOpen.value ? (close(), true) : false)` 的接入示例（Android/iOS 可用，iOS 侧滑返回本就不触发该钩子） |
| 3 | 鸿蒙 `saveImageToPhotosAlbum` 不支持 | 鸿蒙无"保存到相册" | 鸿蒙降级为仅下载到缓存目录 + toast 提示路径 |
| 4 | Web 端 `downloadFile` 不入文件系统 | Web "下载"语义不同 | Web 用 `<a download>` / `window.open`（`#ifdef WEB`） |
| 5 | iOS 相册权限首次弹窗 | 首次保存失败 | 走官方 API 自带权限申请；失败回调透出 `errCode` |
| 6 | 根节点为 `view` 且默认裁切，预览层内大图缩放溢出 | 边缘被裁 | 预览层根节点显式 `overflow: hidden`（本来就要裁），图片容器 `overflow: visible` |
| 7 | `xq-root-portal` 在小程序端是 fixed 兜底，若祖先有 `transform` 会失效 | 小程序嵌套场景 | 文档注明；必要时小程序端降级 `native` 模式 |
| 8 | 无真机 | App 手感/动画未验证 | 需要 Android 设备 |

待你确认的决策点：

1. **默认 `previewMode`**：建议 `custom`（突出组件价值）；若担心稳定性可先默认 `native`，P0 验证后切换。
2. **剪裁**：接受方案 A（裁剪框 + 回调，不出图）吗？还是需要真正出图（则需评估 canvas 方案或独立 cropper）？
3. **命名**：组件名 `xq-image-preview`、props（`previewSrcList` / `initialIndex` / `hideOnClickModal`），函数式 `useImagePreview` —— 是否 OK？
4. **是否要 `xq-upload` 一并接入预览**（P2）？
