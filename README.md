<!-- @format -->

# Xq UI X

基于 uni-app x **蒸汽模式** 的 TS 组件库，全部自研、零第三方依赖，支持多主题 / 暗黑模式 / 国际化。

- **112 个组件**（另有 `xq-table copy` / `xq-table-plus copy` 两个手动备份目录，不入库、永不修改）
- **1003 个单元测试**（59 个测试文件，`vitest run` 全量通过）
- **五端编译通过**：Android / iOS / 鸿蒙（蒸汽模式 · 字节码），Web / 微信小程序（VDOM）
- 组件库本体位于 `Xq UI X/uni_modules/xq-ui/`，符合 easycom 规范，可独立上架 DCloud 插件市场

## 特性

- **蒸汽模式优先**：按 App 端字节码渲染的严格限制编写（仅 class 选择器、文字必须在 `<text>`、显式 flex、无伪类 / 伪元素 / `gap`），VDOM 端（Web / 小程序）为限制的超集，自然兼容
- **多主题 + 暗黑模式**：SCSS 变量 + CSS 自定义属性双轨，主题只需给亮色主色族，暗色由库自动推导；`useTheme` 运行时切换并持久化
- **国际化**：内置 zh-CN / en-US 文案，基于 vue-i18n，五端编译通过
- **函数式 API**：`useToast` / `useModal` 全局函数式调用，页面挂载 `<xq-toast global />` / `<xq-modal global />` 承接实例，未挂载时自动回退官方 API
- **内置图标字体**：Material Symbols Rounded 裁剪为 116 个图标子集，随库打包免引入
- **配套工具**：防抖 / 节流 / 深拷贝 / 深合并 / 日期格式化等工具函数，`Request` 网络请求类，`$xq` 全局挂载

## 目录结构

```
Xq UI X/                             # 仓库根（HBuilderX 工程，uni-app x 蒸汽模式）
├── uni_modules/xq-ui/               # 组件库本体（可独立发布插件市场；含嵌套 .git 独立历史）
│   ├── components/                  # 112 个组件目录（xq-<name>/xq-<name>.uvue + types.ts）
│   ├── libs/                        # config / css / function / hooks / icon / request / store / util
│   ├── locale/                      # 内置文案（zh-CN / en-US）
│   ├── theme/                       # SCSS 主题变量与入口
│   ├── types/                       # 全局类型（XqTheme / XqOptions 等）
│   └── index.ts                     # 安装入口 xqUi
├── components/demo-*/               # 104 个演示组件（每个组件一个演示页四件套之一）
├── pages/                           # 53 个主包页面 + componentsA/B/C 三个分包（91 页）
├── common/docs.ts                   # 全量组件 API 文档记录（演示页 + 文档站共用的数据源）
├── tests/                           # vitest 单测（59 文件 / 1003 例）
├── docs/                            # 项目文档（PLAN / COMPONENTS / CHANGELOG 等）
├── docs-site/                       # VitePress 文档站（独立 npm 项目，见下方「文档站」）
└── README.md
```

## 文档

| 文件 | 说明 |
| --- | --- |
| [docs/PLAN.md](docs/PLAN.md) | 总体规划：定位约束、平台范围、工程结构、主题系统、组件清单、开发规范 |
| [docs/COMPONENTS.md](docs/COMPONENTS.md) | 组件使用文档：安装、全局配置、主题系统、组件 / Composable / 工具函数 API 与示例 |
| [docs/CHANGELOG-2026-11-28.md](docs/CHANGELOG-2026-11-28.md) | 改动记录：初始版本、三页签演示应用、主题系统落地 |
| [docs/CHANGELOG-2026-12-01.md](docs/CHANGELOG-2026-12-01.md) | 改动记录：日期选择、穿梭框、上传、表格声明列等 |
| [docs/CHANGELOG-2026-12-02.md](docs/CHANGELOG-2026-12-02.md) | 改动记录：tooltip、form / descriptions / pagination 全量增强等 |
| [docs/COMPONENTS-DEV-LOG.md](docs/COMPONENTS-DEV-LOG.md) | 组件二开记录：每轮增强 / 重写的提交溯源 |
| `Xq UI X/uni_modules/xq-ui/README.md` | 组件库自带说明（插件市场展示用），含逐组件 API 表 |

## 快速开始

环境要求：HBuilderX ≥ 5.25（项目为蒸汽模式，`manifest.json` 中 `"uni-app-x": { "vapor": true }`）。

### 运行示例应用

用 HBuilderX 打开 `Xq UI X/` 目录，运行到浏览器、真机或模拟器即可。示例应用为三页签结构：**组件**（92 个组件演示页，A/B/C 三分包）、**工具**（工具函数 / Composable 用法页）、**设置**（主题切换 / 语言切换 / 暗黑模式）。

Web 产物已编译到 `Xq UI X/unpackage/dist/build/web`，可用静态服务器预览：

```bash
cd "Xq UI X/unpackage/dist/build/web"
npx --yes serve -l 5173 .
```

### 命令行编译（不打开 IDE）

以下命令使用本机 HBuilderX CLI 路径（`D:\dev\HBuilderX\cli.exe`，按实际安装位置调整）：

```bash
# Web
"D:\dev\HBuilderX\cli.exe" publish web --project "Xq UI X"

# Android 资源包
"D:\dev\HBuilderX\cli.exe" publish app-android --type appResource --project "Xq UI X"
```

其余端：`publish app-ios --type appResource`、`publish app-harmony --type appResource`、`publish mp-weixin`。

### 单元测试

```bash
cd "Xq UI X"
npm install
npx vitest run          # 全量：1003/1003（59 文件）
npx vitest              # watch 模式
```

## 组件库接入

完整步骤与全量 API 见 [docs/COMPONENTS.md](docs/COMPONENTS.md)，此处为最小接入：

```ts
// main.ts
import App from './App.uvue'
import { createSSRApp } from 'vue'
// 必须使用命名导入
import { xqUi } from '@/uni_modules/xq-ui'

export function createApp() {
	const app = createSSRApp(App)
	app.use(xqUi, {
		config: {
			unit: 'px', // 数字尺寸默认补的单位
			theme: {
				defaultMode: 'auto', // auto | light | dark
				force: false, // true 时每次启动都使用 defaultMode
			},
		},
	})
	return { app }
}
```

```vue
<!-- App.uvue -->
<script setup>
	import { initTheme } from '@/uni_modules/xq-ui'

	onLaunch(() => {
		initTheme()
	})
</script>

<style lang="scss">
	@import '@/uni_modules/xq-ui/theme/index.scss';
</style>
```

组件按 easycom 规范自动注册，模板中直接使用：

```vue
<template>
	<xq-button type="primary">主要按钮</xq-button>
</template>
```

## 组件总览

按功能分组（去 `xq-` 前缀），完整 API 表见演示页内联 `<demo-api>` 或 [docs/COMPONENTS.md](docs/COMPONENTS.md)：

| 分类 | 组件 |
| --- | --- |
| 基础 | badge / button / button-group / icon / tag / divider / text / link / image / lazy-load / avatar / avatar-group / avatar-cropper |
| 布局 | row / col / cell / cell-group / card / grid / gap |
| 导航 | navbar / tabbar / tabs / subsection / index-list / index-item / dropdown / dropdown-menu / dropdown-item / tooltip / pagination / back-top / fab |
| 表单 | input / textarea / search / number-box / switch / checkbox / checkbox-group / radio / radio-group / slider / picker / calendar / date-picker / date-picker-pane / time-picker / time-select / keyboard / upload / verification-code / form / form-item / transfer / tree-select / select |
| 反馈 | toast / modal / action-sheet / popup / popconfirm / tour / tour-overlay / tour-step / mask / loading / loading-popup / skeleton / progress / circle-progress / notice-bar / steps / step / time-line / time-line-item / empty / no-network / alert-tips / top-tips / transition / read-more / count-down / count-to |
| 数据展示 | table / table-column / table-plus / tr / th / td / tree / waterfall / collapse / collapse-item / descriptions / descriptions-item / section / statistic / qrcode / watermark |
| 特殊 | swiper / sticky / full-screen / root-portal / status-bar / safe-bottom / config-provider |

所有组件支持 `customStyle`（根节点内联样式）与 `customClass`（根节点类名）；外间距请用 `customStyle` 传入。

## 文档站（docs-site）

VitePress 文档站，组件 API 表格直接读取 `common/docs.ts`（单一数据源，改组件 + 改 `docs.ts` 一次 push，线上文档实时更新）。

```bash
cd docs-site
npm install

npm run docs:dev      # 本地开发（自动生成组件页 + 热更新）
npm run docs:build    # 构建 → docs/.vitepress/dist（纯静态）
npm run docs:preview  # 本地预览构建产物
```

**GitHub Pages 自动部署**：已配置 `.github/workflows/deploy-docs.yml`，push 到 main/master 且改动涉及 `docs-site/**` 或 `common/docs.ts` 时自动构建发布到 GitHub Pages（需在仓库 Settings → Pages → Build and deployment → Source 选择 **GitHub Actions**）。站点地址：`https://<用户名>.github.io/<仓库名>/`。

> 部署到 GitHub Pages（子路径）需在 `docs-site/docs/.vitepress/config.mts` 设置 `base: '/<仓库名>/'`；部署到自定义域名或 EdgeOne Pages 用默认 `base: '/'`。

## 平台支持

| 端 | 编译器模式 | 状态 |
| --- | --- | --- |
| Android | 蒸汽模式 · 字节码 | ✅ 编译通过 + 真机验证 |
| iOS | 蒸汽模式 · 字节码 | ✅ 编译通过（未真机） |
| 鸿蒙 | 蒸汽模式 · 字节码 | ✅ 编译通过（未真机） |
| Web | VDOM | ✅ 编译通过 + 浏览器实测 |
| 微信小程序 | VDOM | ✅ 编译通过（开发者工具待联调） |

条件编译约定：`#ifdef APP` 为蒸汽模式三端，`#ifdef WEB || MP` 为 VDOM 端；依赖 DOM 的逻辑只在 `#ifdef WEB` 内。

## 开发规范要点

蒸汽模式 App 端样式硬限制（完整规范见 [docs/PLAN.md](docs/PLAN.md) 第 7 节）：

1. 只用 class 选择器；标签 / ID / 属性 / 伪类 / 关系选择器在 App 端无效
2. 文字必须放在 `<text>` 里，文字样式写在 `<text>` 上（App 端样式不继承）
3. 容器显式写 `display: flex` 与 `flex-direction`，不用 `gap`、伪元素、`@keyframes`
4. CSS 变量一律带回退值，变量值里不能再套 `var()`
5. 只用组合式 API（蒸汽模式不支持选项式与 mixin）

新增组件四件套：`uni_modules/xq-ui/components/xq-<name>/`（`.uvue` + `types.ts`）+ `components/demo-<name>/` 演示页 + `common/docs.ts` 文档记录 + `pages.json` 页面注册。
