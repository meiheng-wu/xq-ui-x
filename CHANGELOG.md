# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

> 本文件为唯一日志源，运行 `npm run changelog:sync` 可自动同步到插件根目录 `uni_modules/xq-ui/changelog.md`；CI 可用 `npm run changelog:check` 校验一致性。

## 0.1.0（2026-12-04）

首个发布版本：基于 uni-app x 蒸汽模式（TS + UVUE）的全自研组件库，零第三方依赖，支持多主题、暗黑模式与多语言。

### ✨ 组件

115 个组件目录全部完成，按 7 个分类提供，每个组件均有独立演示页与内联 API 表（`<demo-api>`）：

- **基础（13）**：`xq-button`、`xq-button-group`、`xq-icon`、`xq-tag`、`xq-divider`、`xq-text`、`xq-link`、`xq-image`、`xq-lazy-load`、`xq-badge`、`xq-avatar`、`xq-avatar-group`、`xq-avatar-cropper`
- **布局（11）**：`xq-row`、`xq-col`、`xq-cell`、`xq-cell-group`、`xq-card`、`xq-grid`、`xq-gap`、`xq-section`、`xq-sticky`、`xq-status-bar`、`xq-safe-bottom`
- **导航（14）**：`xq-navbar`、`xq-tabbar`、`xq-tabs`、`xq-subsection`、`xq-index-list`、`xq-index-item`、`xq-dropdown` / `xq-dropdown-menu` / `xq-dropdown-item`、`xq-tooltip`、`xq-pagination`、`xq-back-top`、`xq-fab`、`xq-root-portal`
- **表单（28）**：`xq-input`、`xq-input-otp`、`xq-textarea`、`xq-search`、`xq-number-box`、`xq-switch`、`xq-checkbox` / `xq-checkbox-group`、`xq-radio` / `xq-radio-group`、`xq-slider`、`xq-picker`、`xq-time-picker`、`xq-time-select`、`xq-select`、`xq-tree-select`、`xq-calendar`、`xq-date-picker`、`xq-date-picker-pane`、`xq-keyboard`、`xq-upload`、`xq-verification-code`、`xq-color-picker`、`xq-color-picker-panel`、`xq-form` / `xq-form-item`、`xq-transfer`、`xq-rate`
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

- 全量 TypeScript + uni-app x 蒸汽模式，`"uni-app-x": { "vapor": true }`，要求 HBuilderX ≥ 5.25
- 组件按 easycom 规范自动注册，入口命名导入 `import { xqUi } from '@/uni_modules/xq-ui'`
- 演示工程三页签结构（组件 / 工具 / 设置），每个组件独立 `demo-` 示例组件与详情页
- Vitest 单测覆盖（323+ 用例），全量回归通过

### ⚠️ 已知限制

- App 端暂不支持自定义主题色（规划后续版本）；蒸汽模式无 `rich-text` 动态 HTML，`xq-tooltip` 的 `raw-content` 未实现（可用 `#content` 插槽替代）
- App-iOS / App-Harmony / 支付宝小程序为编译通过，尚未真机实测；详见 `docs/COMPONENTS.md` 平台支持矩阵
