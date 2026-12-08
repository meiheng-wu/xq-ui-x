# 更新日志

本项目全部显著变更记录于此文件。

> 本文件为唯一日志源。两个 `xq-ui:library` 标记之间是组件库（`uni_modules/xq-ui`）专属内容，提交时由 `pre-commit` 钩子自动同步到插件根目录 `uni_modules/xq-ui/changelog.md`；标记外的内容属于演示工程，不进入组件库日志。手动同步 `npm run changelog:sync`，校验 `npm run changelog:check`。

<!-- xq-ui:library-start -->

## Unreleased

### 🐛 修复

- **H5 暗黑模式导航栏与搜索框亮斑修复**：H5 端 `pages.json` 的 `@navBgColor` / `@navTxtStyle`（theme.json 引用）在编译期被框架以内联样式固化到 `.uni-page-head`（亮色白底黑字），切暗黑后不随主题，页面顶部出现白色导航条——theme/index.scss WEB 段新增 `:deep(.uni-page-head)` 覆盖（`--xq-bg-color-white` 背景 + `--xq-text-color` 前景，`!important` 压过非 important 内联样式，变量继承自 body 上的主题块）。示例工程首页 `demo-home` 搜索框的原生 `<input>` 未设背景（Web 端 UA 默认白底），暗色胶囊内形成白色亮斑——补 `background-color: transparent`。亮色回归验证：导航栏白底深字、搜索胶囊白底均与原表现一致

### 📝 文档

- 修复 `common/docs.ts` 数据结构损坏：`config-provider` 条目缺闭合 `},`，`swipe-action` / `swipe-action-group` / `loadmore` 等其后全部条目被整体吞进上一对象（TS2353 多余属性报错；运行时 `getDoc('swipe-action')` 等取不到数据，演示端 demo-api 与文档站对应 API 表不渲染）；`poster` 条目末尾多一层 `},` 一并补齐。115 个文档键恢复完整

## 0.1.1（2026-12-05）

### ✨ 新增

- **省市区数据包 + xq-picker 级联预设**：新增 `libs/region` 内置 34 省级 / 3000+ 区县三级数据（大陆为民政部省/市/区县标准编码；港澳台数据源仅中文名，code 以省份码补零占位 71xxxx / 81xxxx / 82xxxx），JSON 字符串 + 懒解析、随库零依赖分发（不 import 不进产物，解析一次后缓存）。配套函数：`buildRegionColumns(options)` 产 xq-picker cascade 列数据（`level` 三级省/市/区或两级省/市，`includeProvinces` / `excludeProvinces` 按名称过滤省份、黑名单优先）；`findRegionIndices(codes)` 按区划编码算 `defaultIndex` 回显（可传前缀，未命中回退 `[0,0,0]`）；`findRegionPath(codes)` / `findRegionPathByNames(names)` 按编码或名称取 `{ indices, names }` 完整路径；`regionDataVersion()` 数据版本。全部从包根导出并挂 $xq，类型 `XqRegionNode` / `XqRegionLevel` / `XqRegionOptions` / `XqRegionPath` / `XqPickerColumnOption` 包根可导入。数据更新走 `scripts/generate-region-data.mjs` 重新生成。同步：picker 演示页新增「省市区联动」示例（三级/两级切换 + 编码回显）、picker API 文档（`common/docs.ts` summary、`docs/COMPONENTS.md` 与插件 README 省市区章节）、新增 18 个单测（数据完整性 / 列构建 / 过滤 / 编码与名称路径）
- **`xq-popup` 抽屉形态补 EP 式 `title` / `size` 语义**（对齐 Element Plus Drawer 常用用法，不引入独立 Drawer 组件）：新增 `title` 属性与 `#title` 插槽——title 文本有值或提供插槽时渲染标题头（视觉对齐 `xq-modal` 标题：`--xq-font-size-lg` 加粗、`--xq-text-color` 主文字色），插槽内容取代文本且标题头容器照常渲染；`closeable` 的关闭图标随标题头移入标题行内（绝对定位居行内右上角），旧全局关闭图标退避到标题头下方，不再与标题重叠。新增 `size` 档位：`small` 25% / `normal` 50%（默认）/ `large` 75%，仅 `mode=left|right` 抽屉生效，`width` / `length` 显式传值时优先；不传尺寸参数的抽屉与既有默认行为一致（默认 50%），升级零破坏。新增类型 `XqPopupSize`；demo-popup 新增「EP 式抽屉」演示段（size 三档 / title 文本 / title 插槽），`common/docs.ts` API 数据与插件 README `xq-popup` 章节同步
- **新增 `xq-virtual-list` 虚拟长列表组件**：数据窗口化——只把可视区附近的条目交给渲染层，万级数据也只渲染可视区。App 端基于原生 `list-view`（回收复用）+ `sticky-section` / `sticky-header`（原生吸顶，向上滚动时当前组头吸附、后一组顶替前一组）；Web 与小程序端为 `scroll-view` + 自研窗口化占位的降级实现（Web 端 `list-view` 运行时自带缓存式虚拟化会与数据窗口化互相干扰，微信端 `list-view` 编译为 `scroll-view` 且 `sticky-header` 仅 Skyline 可用），分组吸顶用 `position: sticky`，两端接口一致。固定行高 `itemHeight` 精确定位、滚动不跳动，`buffer` 控制可视区外上下各多渲染的屏数，头尾占位撑出完整滚动高度。`groupKey` 按字段把相邻相同值归为一组，每组一个吸顶头，分组模式下滚动位置按「条目 + 组头」累加高度精确计算（非 App 端窗口起点落在组中间时占位扣除组头高，总高不双重计算）。插槽 `item`（`{ item, index }`，`index` 为全量下标）/ `header`（`{ group, index, count }`，不写时默认显示分组值）/ `empty` / `top` / `bottom`；事件 `scroll` / `scrolltolower` / `scrolltoupper` / `item-click`；实例方法 `scrollToIndex(index)`（先把窗口推进到目标再滚动容器，不依赖 scroll 事件回写）/ `scrollToTop()` / `refresh()`。`emptyText` 空态文案，`lowerThreshold` / `upperThreshold` / `showScrollbar` / `bounces` 透传滚动容器。类型 `XqVirtualListScroll` / `XqVirtualListItemScope` / `XqVirtualListHeaderScope` / `XqVirtualListItemClick` / `XqVirtualListExpose` 已包根导出
- **新增 `xq-loadmore` 加载更多组件**：列表底部状态条，三态切换——`loadmore` 加载更多（可点击）/ `loading` 加载中 / `nomore` 没有更多了，`loading` 态内置 ring 指示器。文案走内置 i18n（zh-CN / en-US，复用既有 `xqLoadmore` 语言包分组），`loadmoreText` / `loadingText` / `nomoreText` 非空时优先。`v-model:status` 受控（不传则内部自持，`defaultStatus` 指定起始态）；点击「加载更多」区域派发 `loadmore` 事件，`autoLoading`（默认开）自动切到 `loading`，业务在请求结束后回写状态即可。`fontSize` / `textColor` / `iconColor` / `iconSize` / `height` 精调，`default` 插槽完全自定义内容区。实例方法 `load()`（供 `scroll-view` 的 `@scrolltolower` 调用，由组件完成状态切换并派发事件）/ `setStatus(status)`。类型 `XqLoadmoreStatus` / `XqLoadmoreExpose` 已包根导出。同步登记组件清单（123 个目录口径）、插件 README 组件总览反馈组与 API 速查、`docs/COMPONENTS.md` 总览表与详写章节、`common/docs.ts` API 数据、演示页 `pages/componentsB/loadmore` 与 `demo-loadmore`（含触底自动加载 / 点击加载 / 自定义文案 / 样式定制 / 插槽五组示例）
- **新增 `xq-swipe-action` 滑动操作组件与 `xq-swipe-action-group` 组容器**：手指左滑单元格露出右侧操作区，松手按阈值（`threshold`，默认 0.3，操作区宽 × 比例）吸附展开 / 收起（`duration` 控制吸附动画时长，拖拽跟手阶段无动画）。操作区两种形态：`options` 配置文本按钮（`type` 五档主题色 primary / success / warning / danger / info，`style` 样式对象优先级更高，`buttonWidth` 定义单按钮宽度）；`#button` 插槽完全自定义操作区（可放按钮、图片等任意内容，宽度实测插槽内容）。`v-model:show` 受控（不传则内部自持）+ `open` / `close` 实例方法，事件 `click(index, buttonIndex)` / `open` / `close`，`index` 事件标识、`name` 组内唯一名（优先级 name > index > 挂载顺序）。`disabled` 禁用滑动、`auto-close=false` 点击按钮保持展开、`backgroundColor` 内容层底色。手势带横向意图判定（横 > 纵位移才接管），不干扰页面纵向滚动。组容器 `xq-swipe-action-group` 内多实例互斥展开（展开新项自动收起其它项），`ref.closeAll()` 一键全部收起。类型 `XqSwipeActionButton` / `XqSwipeActionButtonType` / `XqSwipeActionExpose` / `XqSwipeGroupProvide` 已包根导出
- **`xq-table-plus` 新增集成分页、头部工具栏插槽与列设置**：
  - 集成分页：`pagination` 属性（`true` 或对象，透传 `xq-pagination` 全部属性）在表格下方渲染分页器，`total` / `pageCount` 都未传时 `total` 缺省取 `data` 长度；`data-pageable` 开启客户端分页，组件按页切分 `data` 并把序号列自动续接为全局序号（关闭时 `data` 原样渲染，适配服务端分页）。事件 `update:currentPage` / `update:pageSize` / `size-change` / `current-change` 原样透传，`pagination-change(currentPage, pageSize)` 汇总触发
  - 头部插槽：`title` 属性在表格上方左侧显示标题；`#title` 插槽自定义标题区、`#toolbar` 插槽放刷新 / 导出等操作按钮
  - 列设置：设置图标悬浮在表头右上角（绝对定位锚定表格容器，表格横向滚动时位置不变；`show-column-setting` 默认开启，`column-setting-icon` 可换图标、`column-setting-disabled` 禁用），打开面板勾选控制列显示隐藏，确定后生效、至少保留一列；`v-model:visible-column-keys` 受控，事件 `column-visible-change(visibleColumns, hiddenKeys)`，实例方法 `showColumn(key)` / `hideColumn(key)` / `resetColumns()` / `getVisibleColumns()` / `getVisibleColumnKeys()`。无字段名的序号列 / 多选列不进入面板、始终显示；tree 模式同样生效。新增类型 `XqTablePaginationConfig`

- **新增 `xq-poster` 分享海报组件**：`xq-popup` 底部弹层承载，Canvas 合成主标题（最多 2 行）/ 描述（最多 3 行）/ 封面图 / 价格（含划线价）/ 标签（最多 3 个）与二维码（复用 xq-qrcode 纯 TS 编码器直接绘制到画布），预览图即最终导出效果（750×1000 逻辑画布，按设备像素比放大导出保证清晰度）。支持 `type`（default / primary / success / warning / error 五种风格决定价格与强调色）、`bgColor` 自定义海报背景（主题色名或色值）、`brand` 品牌名、`popupTitle` / `cancelText` / `saveText` 文案定制；省略图片 / 价格 / 标签时对应区块自动隐藏。保存策略：Web 端触发浏览器下载，App / 小程序端写入系统相册且内置相册授权三态处理（未询问拉起授权弹窗、已拒绝引导去设置页开启后自动续存、系统弹窗取消按 cancel 上报）。`v-model:visible` 受控 + `open` / `close` / `generate` / `save` 实例方法，事件 `generated`（回传 base64 dataURL）/ `error` / `save`（`ok` + `reason` 六态：saved / empty / denied / cancel / unsupported / error）；免弹层场景可常闭组件仅调 `generate()` 拿合成结果。内置文案走 i18n（zh-CN / en-US），类型 `XqPoster*` 已包根导出
- **新增 `xq-idcard-upload` 身份证上传组件**：内置人像面 / 国徽面两张取景框模板卡片（按身份证 1.58:1 比例、四角定位标记与正反面示意图），点击对应面拍照或从相册选图，`v-model` 绑定正反面文件对 `{ front, back }`。支持 `source`（camera 仅拍照 / album 仅相册 / both）、`action` / `httpRequest`（可拿到 `side` 区分正反面）上传、`autoUpload` 手动上传、`before-upload` / `before-remove` 拦截、`maxSize` 限制、上传状态遮罩（上传中进度 / 失败点击重试 / 待上传）、内置大图预览与 `disabled`；对外方法 `choose(side)` / `submit()` / `abort(side?)` / `clear()`，事件 `change` / `success` / `error` / `remove` / `oversize` / `progress` / `preview` 均携带 `side`。内置文案走 i18n（zh-CN / en-US），类型 `XqIdcard*` 已包根导出
- **内置图标集从 116 个扩充到 250 个**：重新从 Material Symbols Rounded（Apache License 2.0）可变字体实例化（FILL=0 / wght=400 / GRAD=0 / opsz=24）并子集裁剪 `static/font/xq-icons.ttf`（约 18KB），新增 134 个常用图标（表单选择 checkbox/radio 状态族、操作 copy/save/undo/redo/sync、导航 first-page/last-page/双箭头族、状态反馈 done/verified/bug-report、沟通 chat 族、媒体 skip/replay 族、电商金融 shopping-bag/payment/account-balance、地点出行 my-location/flight/restaurant、图表 analytics/query-stats、文件 folder-open/assignment、时间 today/timer、文本编辑 format-* 族、开发 code/terminal/api、用户权限 person-add/admin-panel-settings、安全 privacy-tip/password、通用 apps/auto-awesome/smart-toy 等分组）；原有 116 个图标名称与码点全部不变，升级零破坏
- **`registerIcons` 外部图标注册 API**：`libs/icon/codes.ts` 新增运行时注册表，支持把第三方 iconfont 字符或新增码点按名注册进组件库（`XqIconRegistration` / `XqRegisterIconsOptions` 类型），配套 `getIconFontFamily`（按名解析字体族）/ `getAllIconNames`（内置 + 注册动态清单）/ `resetIcons`（清空注册）与包根导出；`xq-icon` 改为按名称统一解析字体族，注册图标无需逐处传 `customPrefix` 即可按 `name` 渲染，注册项可覆盖同名内置图标
- **`registerSvgIcons` 外部 SVG 图标接入**：iconfont.cn「SVG 下载」产物（或任意 SVG 源码）运行时注册为具名图标（`XqSvgIcon` / `XqRegisterSvgIconsOptions` 类型）。非 Web 平台不支持内联 `<svg>`，库自动把 SVG 规范化（补 `xmlns` / `viewBox`、去固定宽高）后转 base64 Data URL 交给 `image` 渲染；填充为 currentColor / #000 / black 或未声明填充时替换为颜色占位符，使 `color` / `type` / 暗黑模式对 SVG 生效（`customizableColors` 可扩展判定），其它固定色保留。解析优先级 SVG > 字体图标；`xq-icon` / `xq-button` 图标与 `getSvgIconDataUrl` / `getSvgIconNames` / `isSvgIconCustomizable` 查询配套导出
- **`registerIconFont` iconfont 字体包整体接入**：iconfont.cn「Font class 下载」产物（ttf + 码点表）一次性接入（`XqIconFontOptions` / `XqIconFontFace` 类型）：字体文件放 `static` 目录，`codes` 支持 `e651` / `\ue651` / `&#xe651;` 三种码点写法，字体族名缺省自动生成（`xq-icon-font-N`）并自动注入 `@font-face`（Web 与小程序条件编译注入 DOM；App 端无 DOM，用 `getIconFontFaceCss()` 取样式写入 `App.uvue`），返回字体族名。配套 `getIconFonts` / `getIconFontFaceCss` 查询与 `resetIconRegistry` 清空；`xq-icon` 按 SVG > 字体包 > 内置码点优先级统一解析，后注册者覆盖同名图标。演示页新增「SVG 图标」「iconfont 字体包」演示段（接入 `static/iconfont.ttf` 样例）
- **`xq-md-inline` 正文字号 / 行高支持覆盖**：新增组件级覆盖变量 `--xq-md-inline-font-size`（默认 `14px`）与 `--xq-md-inline-line-height`（默认 `1.8`），写在容器上即可按区块放大正文，用于自定义 Markdown 渲染的标题层级（如 AI 对话回复）。默认值与原固定值一致，升级零视觉变化

### 📝 文档

- 插件 README / docs/COMPONENTS.md 图标章节同步 250 个口径与外部注册用法示例；文档站「工具」图标查询条目补 `registerIcons` 等新 API
- 插件 README / docs/COMPONENTS.md / 文档站「工具」图标查询条目补 `registerSvgIcons` / `registerIconFont` 外部 SVG 与字体包接入用法（含码点写法、颜色规则、App 端 `@font-face` 手动注入说明）；组件文档 `icon` 条目补工具方法表
- 新增 `xq-swipe-action` / `xq-swipe-action-group`：组件清单（121 个目录口径）、插件 README 组件总览反馈组、docs/COMPONENTS.md 总览表与反馈组件详写章节、`common/docs.ts` API 数据（文档站与 demo-api 共用）、演示页 `pages/componentsB/swipeAction` 与 `demo-swipe-action` 同步登记

### 🐛 修复

- **`xq-swipe-action` H5 桌面端鼠标拖拽支持**：内容层此前只绑定 touch 事件，桌面浏览器按住鼠标拖动无响应。手势逻辑重构为 touch / mouse 共享的统一状态机（起点 / 移动 / 松手吸附三个入口），Web 端（`#ifdef WEB`）补鼠标按下 → document 移动 / 抬起监听映射到同一状态机，横向意图判定、阈值吸附、跟手位移行为与触摸完全一致；拖拽发生过则捕获阶段吞掉内容层上紧随的 click，避免拖动误触单元格内按钮 / 链接
- **`xq-swipe-action-group` 模板 ref 缺失 `closeAll` 修复**：容器漏写 `defineExpose({ closeAll })`，`ref.value?.closeAll()` 报 not a function（组内互斥广播本身正常，仅 ref 暴露缺失）
- **`XQ_VERSION` / `debugLog` 包根导出缺失修复**：两者在 `libs/config/config.ts` 已定义（文档与 `config` 字段速查均有引用），但 `libs/index.ts` 未转发，`import { XQ_VERSION, debugLog } from '@/uni_modules/xq-ui'` 实际报错。包根补齐命名导出，并附带导出 `XqConfig` / `XqDarkMode` / `XqDebugLevel` / `XqDebugMode` 配置类型
- **暗黑模式 token 缺失修复**：32 个组件引用了 9 个主题未定义的 `--xq-*` 变量（`--xq-text-color-primary / -regular / -secondary / -placeholder / -disabled`、`--xq-border-color-light / -dark`、`--xq-color-danger`、`--xq-fill-color-light`），亮色下靠组件回退值侥幸正常，暗黑模式下回退值恒生效导致文字、边框、错误提示等颜色错误。主题亮/暗色 map 补齐这 9 个分层语义 token：亮色与组件回退值同源（亮色视觉零变化），暗色从现有暗色基线映射（`text-color-primary` → 主文字色、`-regular` → 正文色、`-secondary / -placeholder / -disabled` → 次级/占位/禁用梯度、`border-color-light` → 分隔线色、`border-color-dark` → 边框色、`color-danger` → 错误色、`fill-color-light` → 暗色表面色）。经 mixin 展开，默认亮/暗、预设主题、小程序运行期主题块、Web 强制块全作用域生效，且可被用户自定义主题覆盖

### 📝 文档

- 组件清单口径统一为 118 个目录；版本号统一为 0.1.1（修复 `XQ_VERSION` 与插件包元数据混用 0.1.0 / 0.2.0 的冲突）
- **平台支持口径与插件元数据对齐**：README / docs/COMPONENTS.md / 文档站「接入指南 · 平台支持」及演示应用「关于」页的平台宣称收敛到插件 `package.json` 实际声明范围（App-Android、Web、微信小程序）；移除 iOS / 鸿蒙 / 支付宝 / 百度 / 抖音 / QQ 的「编译通过」「package.json 已声明」等失实表述（`package.json` 中这些平台均为 `-` 或未声明）。README「环境/目标平台」、插件 README 版本说明与已知限制同步收敛；支付宝暗黑适配说明改为「部分小程序平台」通用表述（`getSystemInfoSync().theme` 适配本身保留，属运行时兼容能力，非平台支持承诺）
- **移除「全部自研 / 全自研」宣传话术**：两份插件 `package.json` description、两份插件 README、`changelog.md` 0.1.0 首段、仓库 README、演示应用语言包（zh-CN / en-US）「关于」页 featuresList 统一改为客观描述「零第三方依赖」；「零依赖自研」等库内技术注释（validator / xlsx / Pinia 持久化插件）为准确性描述，保留
- **更新日志头部中文化**：`CHANGELOG.md` 与插件 `changelog.md` 移除 Keep a Changelog 英文模板（`# Changelog` / "All notable changes…" / "The format is based on…"），改为中文标题「更新日志」与中文说明；同步脚本生成的插件日志头同步改为中文（插件市场「更新记录」页不再显示英文样板）

### 🧹 清理

- 移除 `components/xq-table copy`、`components/xq-table-plus copy` 两个历史备份目录，组件目录校准为 118 个

### 🔗 相关链接

- 文档地址：[https://meiheng-wu.github.io/xq-ui-docs/#/guide/install](https://meiheng-wu.github.io/xq-ui-docs/#/guide/install)
- 插件市场：[https://ext.dcloud.net.cn/plugin?id=31235](https://ext.dcloud.net.cn/plugin?id=31235)
- 源码仓库：[https://github.com/meiheng-wu/xq-ui-x](https://github.com/meiheng-wu/xq-ui-x)

## 0.1.0（2026-12-04）

首个发布版本：基于 uni-app x 蒸汽模式（TS + UVUE）的组件库，零第三方依赖，支持多主题、暗黑模式与多语言。

### 🔗 相关链接

- 文档地址：[https://meiheng-wu.github.io/xq-ui-docs/#/guide/install](https://meiheng-wu.github.io/xq-ui-docs/#/guide/install)
- 插件市场：[https://ext.dcloud.net.cn/plugin?id=31235](https://ext.dcloud.net.cn/plugin?id=31235)
- 源码仓库：[https://github.com/meiheng-wu/xq-ui-x](https://github.com/meiheng-wu/xq-ui-x)

### ✨ 组件

118 个组件目录全部完成，按 7 个分类提供，每个组件均有独立演示页与内联 API 表（`<demo-api>`）：

- **基础（13）**：`xq-button`、`xq-button-group`、`xq-icon`、`xq-tag`、`xq-divider`、`xq-text`、`xq-link`、`xq-image`、`xq-lazy-load`、`xq-badge`、`xq-avatar`、`xq-avatar-group`、`xq-avatar-cropper`
- **布局（11）**：`xq-row`、`xq-col`、`xq-cell`、`xq-cell-group`、`xq-card`、`xq-grid`、`xq-gap`、`xq-section`、`xq-sticky`、`xq-status-bar`、`xq-safe-bottom`
- **导航（14）**：`xq-navbar`、`xq-tabbar`、`xq-tabs`、`xq-subsection`、`xq-index-list`、`xq-index-item`、`xq-dropdown` / `xq-dropdown-menu` / `xq-dropdown-item`、`xq-tooltip`、`xq-pagination`、`xq-back-top`、`xq-fab`、`xq-root-portal`
- **表单（30）**：`xq-input`、`xq-input-otp`、`xq-textarea`、`xq-search`、`xq-number-box`、`xq-switch`、`xq-checkbox` / `xq-checkbox-group`、`xq-radio` / `xq-radio-group`、`xq-slider`、`xq-picker`、`xq-time-picker`、`xq-time-select`、`xq-select`、`xq-tree-select`、`xq-calendar`、`xq-date-picker`、`xq-date-picker-pane`、`xq-keyboard`、`xq-upload`、`xq-verification-code`、`xq-color-picker`、`xq-color-picker-panel`、`xq-form` / `xq-form-item` / `xq-form-control` / `xq-form-render`、`xq-transfer`、`xq-rate`
- **反馈（28）**：`xq-toast`、`xq-modal`、`xq-popconfirm`、`xq-action-sheet`、`xq-popup`、`xq-tour` / `xq-tour-overlay` / `xq-tour-step`、`xq-mask`、`xq-loading`、`xq-loading-popup`、`xq-skeleton`、`xq-progress`、`xq-circle-progress`、`xq-notice-bar`、`xq-steps` / `xq-step`、`xq-time-line` / `xq-time-line-item`、`xq-empty`、`xq-no-network`、`xq-alert-tips`、`xq-top-tips`、`xq-transition`、`xq-read-more`、`xq-count-down`、`xq-count-to`、`xq-statistic`
- **数据展示（18）**：`xq-table` / `xq-table-column` / `xq-tr` / `xq-th` / `xq-td`、`xq-table-plus`、`xq-tree-table`、`xq-tree`、`xq-waterfall`、`xq-collapse` / `xq-collapse-item`、`xq-descriptions` / `xq-descriptions-item`、`xq-qrcode`、`xq-watermark`、`xq-md-inline`、`xq-file-preview` / `xq-file-viewer`
- **特殊（4）**：`xq-swiper`、`xq-full-screen`、`xq-config-provider`、`xq-signature`

亮点能力：

- **表格体系**：`xq-table` 组合式 / 声明式双模式（多选、排序、筛选、formatter）；`xq-table-plus` 数据驱动二次封装；`xq-tree-table` 层级数据、懒加载、级联多选、层内排序
- **日期体系**：`xq-date-picker` + `xq-date-picker-pane` 支持多选（dates / months / years）、范围（daterange / monthrange / yearrange）、双面板联动与 unlink-panels、cell-class-name 注入
- **表单体系**：`xq-form` / `xq-form-item` 声明式校验（validate / validateField 返回 Promise）、`xq-form-render` 配置驱动表单
- **头像裁剪**：`xq-avatar-cropper` 支持圆形导出、上一步回退与相册授权三态流程

### 🧩 Composable 与工具函数

- 3 个组合式函数：`useTheme`（主题查看 / 切换 / 暗黑三态 / 恢复默认）、`useToast`、`useModal`
- 10+ 个工具函数全部从入口导出：`addUnit`、`formatDate`、`debounce`、`throttle`、`deepClone`、`deepMerge` 等

### 🎨 样式与主题

- 主题变量集中在 `theme/index.scss`，亮色 / 暗色 token 各一个 SCSS map，经 `xq-theme-vars` mixin 展开为 `--xq-*` CSS 变量
- 多主题注册（`xqUi` 安装参数 `theme.themes`）+ 自定义主题色（Web 端）
- 暗黑模式三态：`auto` 跟随系统（App `uni.setAppTheme` / Web `prefers-color-scheme` / 小程序 `getSystemInfoSync().theme`）、`light`、`dark`，用户选择持久化

### 🌍 国际化

- 内置 zh-CN / en-US 语言包，`xqUi` 安装参数 `locale.defaultLocale` 一处配置，组件文案全量走语言包

### 🚀 工程与质量

- 全量 TypeScript + uni-app x 蒸汽模式，要求 HBuilderX ≥ 5.25
- 组件按 easycom 规范自动注册，入口命名导入 `import { xqUi } from '@/uni_modules/xq-ui'`

### ⚠️ 已知限制

- App 端暂不支持自定义主题色（规划后续版本）；蒸汽模式无 `rich-text` 动态 HTML，`xq-tooltip` 的 `raw-content` 未实现（可用 `#content` 插槽替代）
- App-iOS / App-Harmony / 支付宝小程序为编译通过，尚未真机实测；各端支持情况详见插件 `package.json` 的 `platforms` 声明

<!-- xq-ui:library-end -->

---

## 演示工程（不随组件库发布）

> 以下为仓库内演示工程 / 示例应用自身的变更，不属于 `uni_modules/xq-ui` 组件库，不会同步到插件根目录 `changelog.md`。

### Unreleased

#### 🧹 调整

- 演示首页隐藏 IdcardUpload 身份证上传入口：`common/components.config.ts` 移除清单条目（首页列表与搜索不再出现），`pages.json` 注销 `pages/componentsA/idcardUpload` 页面注册。组件库 `xq-idcard-upload` 组件与演示页文件保留，仅演示应用不展示，不影响组件库发布物

#### 📝 文档

- **文档链路补齐**（`docs/COMPONENTS.md` / 文档站 / 演示页三处）：
  - `docs/COMPONENTS.md` 补 4 个详写章节：`xq-virtual-list`（示例 + 全量 Props / Events / Slots / Expose 表 + 使用约束）、`xq-poster`、`xq-idcard-upload`、`xq-file-preview` / `xq-file-viewer` / `xq-md-inline` 三合一章节；目录索引同步
  - 修复 `demo-auto-complete` 的 `<demo-api name="auto-complete">` 键名不匹配（docs.ts 键为 `autoComplete`），API 表此前整表不渲染
  - `demo-avatar` / `demo-file-preview` / `demo-swipe-action` 演示页补齐合并子件 API 表：`avatarGroup` / `fileViewer` + `mdInline` / `swipe-action-group`（`common/docs.ts` 115 个文档键全部有演示页渲染承载）
  - 文档站 `demo-routes.ts` 补 `poster` 演示路由（此前手机壳占位）；重新生成 `examples.json`（106 组件 / 820 段用法代码）并同步 `vendor` 数据快照
  - 修复文档站 `tools.ts` 工具条目语法损坏（`icon-names` 条目起始行结构错乱致 TS1136 编译失败）与 `DocLayout` 组件 API 数据键匹配：路由键为 kebab-case（`auto-complete`）而 `docs.ts` 键为 camelCase（`autoComplete`）时精确匹配落空——补 kebab→camel 归一兜底（与 `getExamples` 同策略），`auto-complete` / `virtual-list` 文档页 API 表恢复正常渲染（115 个侧边栏键全部可解析）
  - README 组件总览表补 `idcard-upload` / `swipe-action`（+group）/ `tree-table` / `virtual-list`，演示页口径更新为 99 页

### 0.1.1（2026-12-05）

#### 🐛 修复

- **Pinia 持久化插件三缺陷修复**（内置 pinia 3.0.4 下 `$subscribe` 仅在 `$patch` 时回调）：
  - 落盘触发改深度 `watch(() => store.$state)`，直接赋值与嵌套属性变更均可靠落盘
  - 恢复路径改为解析后经 `store.$patch` 写回，只回填当前 store 仍声明的字段，旧版本遗留 key 不再塞进 state
  - `$clearPersisted` 先停止监听再删键，清除后不再被下一次变更写回
  - `collectState` 以 `$state` 的 key 为准采集，getter / action 不再混入快照
- 新增 `types/pinia.d.ts` 模块扩充：`defineStore` 第三参 `persist` 与 `$persist` / `$clearPersisted` 获得完整类型提示，配置写错编辑器直接报错

#### 📝 文档

- `docs/COMPONENTS.md` 常用变量速查表补齐 9 个分层语义 token
- **更新日志自动同步**：根目录 `CHANGELOG.md` 的组件库段落与 `uni_modules/xq-ui/changelog.md` 自动保持一致
  - 提交时自动同步：`pre-commit` 钩子在 `CHANGELOG.md` 进入暂存区时自动同步并把结果一并加入暂存区；`npm run hooks:install` 安装（`npm install` 经 `prepare` 自动执行）
  - 同步范围：仅两个 `xq-ui:library` 标记之间的组件库专属内容，演示工程内容不进组件库日志
  - 测试前置校验：`npm test` 先执行 `changelog:check`，两份日志不一致时直接失败

### 0.1.0（2026-12-04）

#### 🚀 工程与质量

- 演示工程三页签结构（组件 / 工具 / 设置），每个组件独立 `demo-` 示例组件与详情页
- Vitest 单测覆盖（1238 用例 / 72 文件），全量回归通过
- 单测直接复用 HBuilderX 内置 pinia（`uni-cli-shared/lib/dom2/pinia`），测的就是三端实际运行的实现；安装目录经 `HBX_HOME` 环境变量或常见路径探测，换机器无需改配置
