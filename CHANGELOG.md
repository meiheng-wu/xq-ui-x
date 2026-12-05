# 更新日志

本项目全部显著变更记录于此文件。

> 本文件为唯一日志源。两个 `xq-ui:library` 标记之间是组件库（`uni_modules/xq-ui`）专属内容，提交时由 `pre-commit` 钩子自动同步到插件根目录 `uni_modules/xq-ui/changelog.md`；标记外的内容属于演示工程，不进入组件库日志。手动同步 `npm run changelog:sync`，校验 `npm run changelog:check`。

<!-- xq-ui:library-start -->

## 0.1.1（2026-12-05）

### 🐛 修复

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
