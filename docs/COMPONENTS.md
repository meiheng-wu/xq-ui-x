# Xq UI X 组件使用文档

> 适用版本 `0.1.1`。**125 个组件目录全部完成**，每个组件的完整 API 表（属性/事件/插槽/expose）由示例工程 `Xq UI X/common/docs.ts` 维护并在组件文档页内联渲染（`<demo-api name="xxx" />`），演示代码见 `Xq UI X/components/demo-<组件名>/`，可直接运行。
> 规划与架构见 [docs/PLAN.md](PLAN.md)，改动记录见 [docs/CHANGELOG-2026-11-28.md](CHANGELOG-2026-11-28.md)。

## 目录

- [快速上手](#快速上手)
- [平台支持矩阵](#平台支持矩阵)
- [类型导入（全面拥抱 TS）](#类型导入全面拥抱-ts)
- [全局配置](#全局配置)
- [国际化（i18n）](#国际化i18n)
- [主题系统](#主题系统)
- [组件总览](#组件总览)
- [基础组件](#基础组件)：[xq-button](#xq-button-按钮) / [xq-button-group](#xq-button-group-按钮组) / [xq-icon](#xq-icon-图标) / [xq-tag](#xq-tag-标签) / [xq-divider](#xq-divider-分割线)
- [布局组件](#布局组件)：xq-cell / xq-cell-group
- [反馈组件](#反馈组件)：[xq-popup](#xq-popup-弹出层) / [xq-swipe-action](#xq-swipe-action-滑动操作--xq-swipe-action-group-滑动操作组) / [xq-loadmore](#xq-loadmore-加载更多) / [xq-auto-complete](#xq-auto-complete-自动完成)
- [数据展示与上传](#xq-virtual-list-虚拟长列表)：[xq-virtual-list](#xq-virtual-list-虚拟长列表) / [xq-poster](#xq-poster-分享海报) / [xq-idcard-upload](#xq-idcard-upload-身份证上传) / [xq-file-preview 系列](#xq-file-preview-多格式文件预览--xq-file-viewer-查看层--xq-md-inline-行内渲染)
- [Composable](#composable)：[useTheme](#usetheme) / [useToast](#usetoast) / [useModal](#usemodal)
- [工具函数](#工具函数)
- [注意事项与已知限制](#注意事项与已知限制)

---

## 组件总览

全部组件已随示例工程提供演示页与内联 API 表；下表按功能分组列出（去掉 `xq-` 前缀）：

| 分类 | 组件 |
|---|---|
| 基础 | badge / button / button-group / icon / tag / divider / text / link / image / lazy-load / avatar / avatar-group / avatar-cropper |
| 布局 | row / col / cell / cell-group / card / grid / gap / section / sticky / status-bar / safe-bottom |
| 导航 | navbar / tabbar / tabs / subsection / index-list / index-item / dropdown / dropdown-menu / dropdown-item / tooltip / pagination / back-top / fab / root-portal |
| 表单 | input / input-otp / auto-complete / textarea / search / number-box / switch / checkbox / checkbox-group / radio / radio-group / slider / picker / time-picker / time-select / select / tree-select / calendar / date-picker / date-picker-pane / keyboard / upload / idcard-upload / verification-code / color-picker / color-picker-panel / form / form-item / transfer / rate |
| 反馈 | toast / modal / popconfirm / action-sheet / swipe-action / swipe-action-group / popup / tour / tour-overlay / tour-step / mask / loading / loading-popup / loadmore / skeleton / progress / circle-progress / notice-bar / steps / step / time-line / time-line-item / empty / no-network / alert-tips / top-tips / transition / read-more / count-down / count-to / statistic |
| 数据展示 | table / table-column / table-plus / tree-table / tr / th / td / tree / waterfall / virtual-list / collapse / collapse-item / descriptions / descriptions-item / qrcode / poster / watermark / md-inline / file-preview / file-viewer |
| 特殊 | swiper / full-screen / config-provider / signature |

数据展示类组件（table / table-plus / tree / tr / th / td / waterfall / lazy-load / read-more / image 等）与容器子件（collapse-item / time-line-item / index-item / dropdown-item / cell-group / tour-step / \*-group）的 API 已并入各自演示页的 `<demo-api>` 表格。其中 `table` 为 xq-table 的组合式 / 声明式双模式表格（组合式：xq-tr / xq-th / xq-td 自由拼装；声明式：xq-table-column 声明列，支持多选 / 排序 / 筛选 / formatter），`table-plus` 为基于其二次封装的数据驱动表格（columns 配置式）；两者演示页与 API 文档相互独立（Table 页含 table / tableColumn / tr / th / td 条目，TablePlus 页为 tablePlus 条目）。`tree-table` 树形表格：data 内 children 表达层级，基于基础组合组件二次封装，支持展开 / 收起（含 defaultExpandAll、defaultExpandedRowKeys 与 toggleRowExpansion / expandAll / collapseAll 编程控制）、懒加载（lazy + load，`resolve([])` 自动变叶子）、级联多选（cascade，自绘三态复选框）、层内排序；`table-plus` 设置 `tree` 属性即开启同款树形模式（内部复用 xq-tree-table，树形属性 / 事件 / 实例方法同名同义），多出的能力仅在独立组件上提供。`tree` 树形控件：复选框级联 / 半选、checkStrictly、手风琴、默认展开与勾选、过滤、懒加载、自定义节点插槽，并提供 append / remove / insertBefore / insertAfter 等实例方法（拖拽归入暂不支持项）。

---

## 快速上手

### 1. 安装入口（`main.ts`）

```ts
import App from './App.uvue'
import { createSSRApp } from 'vue'
// 必须使用命名导入
import { xqUi } from '@/uni_modules/xq-ui'
import themes from './xq-ui.theme'

export function createApp() {
	const app = createSSRApp(App)
	app.use(xqUi, {
		// 主题：三种形态见「主题系统」
		theme: {
			themes, // XqTheme[]；不传则只用内置主题
			defaultTheme: 'xq',
			defaultDarkMode: 'auto', // 'auto' | 'light' | 'dark'
			isForce: false, // true 时每次启动都使用上面的默认值，忽略用户已保存的选择
		},
		// 国际化：见「国际化」
		locale: {
			defaultLocale: 'zh-CN',
		},
		config: {
			unit: 'px', // 'px' | 'rpx'，数字尺寸默认补的单位
		},
		debugMode: false,
	})
	return { app }
}
```

### 2. 引入主题并初始化（`App.uvue`）

```vue
<script setup lang="ts">
	import { initTheme } from '@/uni_modules/xq-ui'

	onLaunch(() => {
		initTheme()
	})
</script>

<style lang="scss">
	@import '@/uni_modules/xq-ui/theme/index.scss';
</style>
```

### 3. 使用组件

组件按 easycom 规范自动注册，模板直接使用，无需 import：

```vue
<template>
	<xq-button type="primary" @click="onTap">主要按钮</xq-button>
</template>
```

**环境要求**：HBuilderX ≥ 5.25；uni-app x 蒸汽模式（`"uni-app-x": { "vapor": true }`）；仅 TS / JS；目标平台见下方「平台支持矩阵」。

## 平台支持矩阵

全部 125 个组件按同一套约束编写，一次开发即可编译到下表全部平台。**每个组件页顶部的平台标签与下表一致。**

| 平台 | 渲染模式 | 编译 | 实测 | 暗黑模式跟随系统 | 备注 |
|---|---|---|---|---|---|
| App-Android | 蒸汽模式 · 字节码 | ✅ | ✅ 真机 | ✅ `uni.setAppTheme` + 媒体查询 | 需项目开启 darkmode |
| Web（H5） | VDOM | ✅ | ✅ 浏览器 | ✅ `prefers-color-scheme` + `onHostThemeChange` | — |
| 微信小程序 | VDOM | ✅ | 开发者工具 | ✅ `getSystemInfoSync().theme` | 需 `mp-weixin.darkmode: true` |

**小程序平台适配说明**

1. 支付宝等部分小程序**不支持** `uni.getAppBaseInfo`、`uni.onThemeChange`。组件库已针对这两点做了适配：小程序端统一用 `uni.getSystemInfoSync().theme` 读系统主题，监听 API 不存在时静默跳过（不报错）。
2. 要让 `theme` 字段有值，必须在 `manifest.json` 的对应小程序节点下声明 `"darkmode": true`，并提供 `theme.json`（与微信一致）。
3. 组件库内所有依赖 DOM 的逻辑都在运行时以 `typeof document !== 'undefined'` / `hasDom()` 守卫，无 DOM 的平台自动走非 DOM 分支。

**条件编译约定**：`#ifdef APP` 为 App 端；`#ifdef WEB` 为 Web；`#ifdef MP` 为小程序端。组件库不使用 `#ifdef MP-WEIXIN` 之类的单平台分支，保证新增平台零改动。

## 类型导入（全面拥抱 TS）

组件库的全部公共类型都从**统一出口**导出，支持外部 `import type`，零运行时副作用。类型清单与分类见源码 `uni_modules/xq-ui/types/index.ts`。

```ts
// 推荐：从包根导入
import type {
	// 安装选项
	XqOptions, XqTheme, XqThemeColor, XqThemeOptions, DarkMode,
	// 国际化
	XqLocale, XqLocaleSchema, XqLocaleKey, XqLocaleNamespace,
	// 组件 Props / 数据结构
	XqButtonType, XqPickerOption, XqTableColumn, XqFormRule, XqUploadFile,
	// 组件实例（模板 ref 的类型）
	XqFormInstance, XqTableBaseInstance, XqCalendarInstance, XqTooltipInstance,
	// Hooks 返回值
	XqUseToast, XqUseModal, XqNamespacedT,
	// 请求层
	RequestOptions, RequestConfig, RequestInterceptor,
} from '@/uni_modules/xq-ui'

// 也可以直接从 types 目录导入（路径更短时）
import type { XqButtonType } from '@/uni_modules/xq-ui/types'
```

### 模板 ref 的类型

有 `defineExpose` 的组件都提供对应的 `Xq*Instance` 接口：

```vue
<template>
	<xq-form ref="formRef">
		<xq-calendar ref="calendarRef" />
		<xq-tooltip ref="tooltipRef" content="提示" />
	</xq-form>
</template>

<script setup lang="ts">
	import { ref } from 'vue'
	import type { XqFormInstance, XqCalendarInstance, XqTooltipInstance } from '@/uni_modules/xq-ui'

	const formRef = ref<XqFormInstance | null>(null)
	const calendarRef = ref<XqCalendarInstance | null>(null)
	const tooltipRef = ref<XqTooltipInstance | null>(null)

	const submit = async () => {
		const valid = await formRef.value?.validate()
		if (valid !== true) return
		calendarRef.value?.open()
	}
</script>
```

### 类型分类速查

| 分类 | 代表类型 | 说明 |
|---|---|---|
| 安装 / 主题 | `XqOptions` `XqTheme` `XqThemeColor` `XqThemeOptions` `DarkMode` `RootPayload` | `app.use` 入参与运行时主题 API |
| 国际化 | `XqLocale` `XqLocaleSchema` `XqLocaleKey` `XqLocaleNamespace` `XqTReplacements` | 语言包结构与强类型键名 |
| 运行时配置 | `XqConfig` `XqSize` `XqZIndexConfig` `XqDebugMode` | `setConfig` / z-index |
| Hooks | `XqUseToast` `XqUseModal` `XqFormInjectResult` `XqCountDownOptions` `XqRouterConfig` | composable 返回值 |
| 请求 | `RequestOptions` `RequestConfig` `RequestInterceptor` `RequestMeta` `HttpPluginOptions` | `http` / `Request` |
| 组件 | `Xq*Props` `Xq*Instance` `Xq*Event` 及各组件数据结构 | 每个组件目录下的 `types.ts` |
| 工具数据结构 | `XqFileSource` `ResolvedFile` `XqFileErrorCode` `MdNode` `CsvResult` `XlsxResult` `XqColorParsed` | 工具函数的入参 / 返回 |

**几个有意设计的类型约束**

- `XqPickerOption.raw`、`XqUploadFile.response`、`XqFormValue` 为 `unknown`：组件只透传、不解析其结构，读取具体字段前请自行 `typeof` 收窄或断言，例如 `(item.response as { url: string }).url`。
- 语言包键名是**强类型**的：`useLocale('xqModal').t('confirmText')` 拼错键名会在编辑器直接报红（由 zh-CN 语言包自动推导）。

## 全局配置

`app.use(xqUi, options)` 支持的字段（类型 `XqOptions`）：

| 字段 | 类型 | 默认值 | 说明 |
|---|---|---|---|
| `config.unit` | `'px' \| 'rpx'` | `'px'` | 数字尺寸默认补的单位（`addUnit` 等使用） |
| `theme` | `XqTheme[] \| XqThemeOptions \| 扁平单主题` | 内置主题 | 见「主题系统 · 三种形态」 |
| `theme.defaultDarkMode` | `'auto' \| 'light' \| 'dark'` | `'auto'` | 首次启动（本地无保存值）使用的主题模式 |
| `theme.isForce` | `boolean` | `false` | `true` 时每次启动强制使用默认主题 / 模式，忽略用户已保存的选择 |
| `locale` | `string \| XqLocale[] \| XqLocaleOptions` | 内置 zh-CN / en-US | 见「国际化」 |
| `debugMode` | `boolean \| XqDebugLevel \| XqDebugLevel[]` | `false` | 打开组件库内部日志 |

运行时也可用 `getConfig()` / `setConfig(partial)` 读取与合并更新。

## 国际化（i18n）

组件库**内置一套独立的 i18n**（与业务方的 vue-i18n 互不干扰），内置 zh-CN / en-US 两套文案并严格对齐（键集合完全一致）。所有组件内置文字（按钮、占位、提示、校验消息、星期、错误码等）都走 i18n，切换语言即时生效。

### 三种接入形态

```ts
// ① 只要默认语言
app.use(xqUi, { locale: 'en-US' })

// ② 部分覆盖内置文案（同名分组浅合并，嵌套对象再合并一层）
app.use(xqUi, {
	locale: [
		{ name: 'zh-CN', xqModal: { confirmText: '好的', cancelText: '算了' } },
	],
})

// ③ 完整配置：覆盖 + 默认语言 + 是否强制
app.use(xqUi, {
	locale: {
		locales: [{ name: 'zh-CN', xqModal: { confirmText: '好的' } }],
		defaultLocale: 'zh-CN',
		isForce: false, // true 时每次启动都使用 defaultLocale
	},
})
```

### 运行时 API

```ts
import { useLocale, setLocale, initLocales, t } from '@/uni_modules/xq-ui'

// 任意位置（非 setup 内也可）
setLocale('en-US')            // 切换并持久化（key: 'xq-ui-locale'）
t('xqModal.confirmText')      // → 'OK'；键名强类型，拼错报红

// setup 内：带命名空间，key 自动加前缀
const { t, currentLocale, locales } = useLocale('xqModal')
t('confirmText')              // → 'OK'
t('limitToastText', [3])      // 位置插值：'Up to 3 options can be selected'
t('required', { label: '姓名' }) // 命名插值
```

### 新增一门语言

```ts
import type { XqLocale, XqLocaleSchema } from '@/uni_modules/xq-ui'

// Partial：只翻译关心的分组，其余回退到内置 zh-CN
const jaJP: XqLocale<Partial<XqLocaleSchema>> = {
	name: 'ja-JP',
	label: '日本語',
	xqModal: { title: 'ヒント', content: '内容', confirmText: 'OK', cancelText: 'キャンセル' },
}
app.use(xqUi, { locale: { locales: [jaJP], defaultLocale: 'ja-JP' } })
```

未翻译的分组会按 zh-CN 兜底显示。语言包结构（`XqLocaleSchema`）由 `locale/lang/zh-CN.ts` 推导，**en-US 必须与 zh-CN 键集合一致**，否则 `tsc` 会报错。

### 覆盖组件 props

绝大多数带文案的组件同时提供 props（如 `placeholder` / `confirmText`），**props 非空时优先于 i18n**；传空串即回退到当前语言的内置文案。这样既能逐处定制，又不需要为了改一句话而改语言包。

## 主题系统

### 原理

- 变量定义在 `theme/index.scss`（SCSS 源码：亮/暗 token 各放一个 map，mixin 展开为变量声明，保证亮暗两侧变量集一致）编译后的 `page` 选择器下（App 端不支持 `:root`），暗黑值写在 `@media (prefers-color-scheme: dark)` 里；所有变量都是拍平的具体色值（App 端变量值里不能再套 `var()`）。
- 组件内一律消费 `var(--xq-xxx, 回退值)`，回退值与亮色取值一致。

### 三种模式

| 模式 | App 端 | Web 端 |
|---|---|---|
| `auto` | `uni.setAppTheme` 联动系统 + 媒体查询 | `prefers-color-scheme` 媒体查询 + `uni.onHostThemeChange` |
| `light` / `dark` 强制 | `uni.setAppTheme` 强制 | 给 `body` 与 `uni-page-body` 追加 `xq-theme-light/dark` 类（`!important` 覆盖） |

用户手动切换后持久化到 `uni.setStorageSync('xq-ui-theme-mode')`，下次启动恢复。

### 使用变量

```vue
<style>
	.my-box {
		background-color: var(--xq-bg-color-white, #ffffff);
		color: var(--xq-text-color, #303133);
		border-radius: var(--xq-border-radius-base, 6px);
	}
</style>
```

**必须带回退值**——App 端要求 `var()` 第二参数兜底。

### 常用变量速查

| 分组 | 变量 |
|---|---|
| 类型色 | `--xq-color-primary / -success / -warning / -error / -info`，各带 `-dark`、`-disabled`、`-light` 派生；`--xq-color-danger`（错误语义别名，同 `-error`） |
| 文字 | `--xq-text-color`（标题）、`--xq-text-color-content`（正文）、`--xq-text-color-tips`（提示）、`--xq-text-color-light`（占位）、`--xq-text-color-inverse`（反色）；分层语义 `--xq-text-color-primary / -regular / -secondary / -placeholder / -disabled` |
| 背景 | `--xq-bg-color`（页面底）、`--xq-bg-color-white`（卡片）、`--xq-bg-color-gray-light`；填充 `--xq-fill-color-light` |
| 边框 / 分隔 | `--xq-border-color`、`--xq-border-color-light`（浅一档）、`--xq-border-color-dark`（深一档）、`--xq-divider-color`、`--xq-mask-color` |
| 字号 | `--xq-font-size-xs(10px) / -sm(12px) / -base(14px) / -md(15px) / -lg(16px) / -xl(18px)` |
| 圆角 | `--xq-border-radius-sm(4px) / -base(6px) / -lg(10px) / -round(999px)` |
| 间距 | `--xq-spacing-xs(4px) / -sm(8px) / -md(12px) / -lg(16px) / -xl(24px)` |
| 组件尺寸 | `--xq-button-height(-large/-small/-mini)`、`--xq-cell-padding` |
| 主题标记 | `--xq-theme-mode`（`light` / `dark`，可用于样式判断） |

### 覆盖变量

把同名变量写在 `page` 选择器下即可（在引入库主题之后）：

```css
/* App.uvue <style> 中，@import 之后 */
page {
	--xq-color-primary: #7c3aed;
	--xq-color-primary-light: #f1e9fe;
	--xq-color-primary-dark: #5b21b6;
	--xq-color-primary-disabled: #c4b0e8;
	/* 暗黑值要一并写在 prefers-color-scheme 媒体查询里 */
}
```

注意：换主色需同时覆盖 `-light` / `-dark` / `-disabled` 派生色，因为 App 端变量不能嵌套 `var()`，组件不会自动推导。

### 边界

原生导航栏、tabBar、`pages.json` 页面背景色不受 CSS 变量控制，需项目提供 `theme.json` 并用 `@变量` 引用。

---

## 基础组件

**通用属性**：所有组件都支持 `customClass`（追加类名）与 `customStyle`（追加内联样式）。**外间距请用 `customStyle`**（样式隔离下页面类名不保证穿透组件根节点）。

### xq-button 按钮

API：七种类型（`danger` 为 `error` 别名）、四种尺寸、三种形状，`plain / text / link / dashed` 形态，`color` 主色派生，`height / fontSize / textColor` 精调，内置图标，加载文案与节流。

```vue
<template>
	<!-- 类型：danger 为 error 别名 -->
	<xq-button>默认</xq-button>
	<xq-button type="primary">主要</xq-button>
	<xq-button type="danger">危险</xq-button>

	<!-- 形态：镂空 / 文字（bg 加浅底）/ 链接 / 虚线 -->
	<xq-button plain type="primary">镂空</xq-button>
	<xq-button text type="primary">文字按钮</xq-button>
	<xq-button text type="primary" bg>文字+浅底</xq-button>
	<xq-button link type="primary">链接按钮</xq-button>
	<xq-button plain type="primary" dashed>虚线镂空</xq-button>

	<!-- 自定义主色：普通态派生背景/边框，弱化态派生文字色 -->
	<xq-button color="#7c3aed">紫色</xq-button>
	<xq-button color="#7c3aed" plain>紫镂空</xq-button>

	<!-- 精调：高度 / 字号 / 文字色 / 加粗 / 圆角 -->
	<xq-button type="primary" height="56" font-size="18" bold>高56/字18</xq-button>
	<xq-button type="primary" border-radius="4">圆角4</xq-button>

	<!-- 内置图标：icon 传图标名，尺寸按按钮高度自动匹配 -->
	<xq-button type="primary" icon="home">首页</xq-button>
	<xq-button icon="search">搜索</xq-button>

	<!-- 文本属性与自动插空格 -->
	<xq-button type="primary" text-value="确定" auto-insert-space />

	<!-- 加载文案与节流 -->
	<xq-button type="primary" loading loading-text="提交中..." />
	<xq-button type="primary" :throttle-time="1000" @click="onTap">1秒节流</xq-button>
</template>

<script setup lang="ts">
	import { useToast } from '@/uni_modules/xq-ui'
	const { show } = useToast()
	const onTap = () => show('点击了按钮')
</script>
```

| Props | 类型 | 默认值 | 说明 |
|---|---|---|---|
| `type` | `'default' \| 'primary' \| 'success' \| 'warning' \| 'error' \| 'info' \| 'danger'` | `'default'` | 类型色，`danger` 为 `error` 别名 |
| `size` | `'large' \| 'normal' \| 'small' \| 'mini'` | `'normal'` | 尺寸（高度 48 / 40 / 32 / 24px） |
| `shape` | `'round' \| 'square' \| 'circle'` | `'round'` | 形状 |
| `plain` | `boolean` | `false` | 镂空 |
| `text` | `boolean` | `false` | 文字按钮：无边框，文字用类型色 |
| `bg` | `boolean` | `false` | 文字按钮浅色背景，仅 `text` 时生效 |
| `link` | `boolean` | `false` | 链接按钮：无背景无边框 |
| `dashed` | `boolean` | `false` | 虚线边框；App 端退化实线 |
| `hairline` | `boolean` | `true` | 细边框；`false` 时 2px |
| `borderRadius` | `string \| number` | `''` | 自定义圆角，优先于 shape |
| `color` | `string` | `''` | 自定义主色，派生背景/边框/文字 |
| `textColor` | `string` | `''` | 文字颜色，优先于类型派生 |
| `height` / `fontSize` | `string \| number` | `''` | 高度 / 字号，缺省按 size 档位 |
| `bold` | `boolean` | `false` | 文字加粗 |
| `textValue` | `string` | `''` | 按钮文本（与默认插槽等价，自动着色） |
| `icon` / `iconSize` / `iconColor` / `iconTop` | `string \| number` | `''` / `0` | 内置图标名与微调；尺寸缺省按按钮高度自动匹配 |
| `loading` / `loadingText` / `loadingSize` | `boolean / string / number` | `false / ''` | 加载态与文案；加载指示为 ring 转圈（border 圆环旋转动画） |
| `disabled` | `boolean` | `false` | 禁用，半透明 0.5 |
| `block` | `boolean` | `false` | 占满一行 |
| `autoInsertSpace` | `boolean` | `false` | 两个中文字符间自动插空格（仅 `textValue`） |
| `throttleTime` | `number` | `0` | 点击节流间隔（毫秒） |
| `debounceTime` | `number` | `0` | 防抖延迟（毫秒）：停止点击后达到间隔才触发 |
| `hoverClass` / `hoverStartTime` / `hoverStayTime` | `string / number` | `'' / 20 / 150` | 按压态类名与延时 |
| `nativeType` / `formType` | `'button' \| 'submit' \| 'reset'` | `'button'` | 表单语义（uni-app x 无原生 form button，参数保留） |
| `openType` | `string` | `''` | 小程序开放能力（参数保留；原生能力需外层承载，见下方注意） |
| `customClass` / `customStyle` | `string` | `''` | 追加到根节点 |

| Events | 回调参数 | 说明 |
|---|---|---|
| `click` | `event: UniPointerEvent` | 未禁用且非加载中时触发；受 `throttleTime` 节流 / `debounceTime` 防抖 |

| Slots | 说明 |
|---|---|
| `default` | 按钮文字（组件自动包带色 text） |
| `content` | 富内容：图标与文字混排，插槽内文字需自行着色 |
| `icon` | 左侧图标（放 `<xq-icon>` 或图片），替代 `icon` 属性 |

> **小程序开放能力说明**：uni-app x 组件以 `view` 为根节点，`open-type` / `form-type` 的原生能力（客服会话、获取手机号等）在微信/支付宝小程序端需用原生 `<button>` 承载后自行透传；本组件保留 `openType` 参数便于外层传递。

### xq-button-group 按钮组

包裹多个 `xq-button` 使其贴合为整体，子按钮建议用 `shape="square"`。

```vue
<template>
	<xq-button-group>
		<xq-button type="primary" shape="square">上一页</xq-button>
		<xq-button type="primary" shape="square">当前页</xq-button>
		<xq-button type="primary" shape="square">下一页</xq-button>
	</xq-button-group>
</template>
```

| Props | 类型 | 默认值 | 说明 |
|---|---|---|---|
| `customClass` / `customStyle` | `string` | `''` | 追加到根节点 |

### xq-icon 图标

两种渲染形态，由 `name` 自动判断：**字体图标**（`name` 传内置图标名，渲染为 `<text>`）、**SVG 图标**（`registerSvgIcons` 注册的名称，渲染为 Data URL `<image>`）与**图片图标**（`name` 含 `/` 或以 `data:` 开头，渲染为 `<image>`）。

内置 250 个图标，字体随组件库打包（Material Symbols Rounded 子集，Apache-2.0），无需自行引入；也可用 `unicode` 或默认插槽直传自定义字体的字符。图标名清单见 `uni_modules/xq-ui/libs/icon/codes.ts`（`iconNames`），演示页「图标列表」点击可复制名称。

支持外部扩展（运行时接入，注册后 `name` 直接使用）：

- `registerIcons`：逐个登记第三方 iconfont 码点，无需逐处传 `customPrefix`；
- `registerSvgIcons`：iconfont.cn「SVG 下载」产物接入，`color` / `type` / 暗黑模式可重写填充色；
- `registerIconFont`：iconfont.cn「Font class 下载」字体包整体接入，自动注入 `@font-face`。

```ts
import { registerIcons } from '@/uni_modules/xq-ui'

// 第三方 iconfont：fontFamily 传你的字体族名（需自行加载 @font-face）
registerIcons([
	{ name: 'level-high', unicode: '\ue943', fontFamily: 'my-iconfont' },
	{ name: 'level-low', unicode: '\ue944', fontFamily: 'my-iconfont' },
])
// 批量同族字体可把 fontFamily 提到 options；不传时回退内置图标字体
registerIcons([{ name: 'check-all', unicode: '\ue877' }])

// SVG 图标：完整 <svg> 源码或 <path/> 片段，非 Web 平台自动转 Data URL 交给 image 渲染
registerSvgIcons([
	{ name: 'svg-heart', svg: '<svg viewBox="0 0 1024 1024"><path d="..." /></svg>' },
], { customizableColors: ['currentColor', '#000'] }) // 可选：哪些填充色跟随文字颜色

// iconfont 字体包：src 字体地址 + codes 码点表（来自下载产物 iconfont.css）
const family = registerIconFont({
	src: '/static/iconfont.ttf',
	codes: { 'if-rocket': 'e651', 'if-sun': 'e712' },
})
```

颜色规则：SVG 填充为 `currentColor` / `#000` / `#000000` / `black`（或全文未声明填充）时跟随 `color` / `type` / 暗黑主题，其它固定色保留。平台说明：App 端无 DOM，`registerIconFont` 的 `@font-face` 需用 `getIconFontFaceCss()` 取样式写入 `App.uvue`（Web 与小程序自动注入）。解析优先级：SVG > 字体包 / 逐个登记码点 > 内置码点；后注册者覆盖同名图标；`getAllIconNames()` 返回含外部注册的动态清单，`resetIcons()` 清空逐个登记，`resetIconRegistry()` 清空全部外部注册（内置码点表不受影响）。

```vue
<template>
	<!-- 内置字体图标：name 直接传图标名 -->
	<xq-icon name="home" :size="24" color="primary" />
	<xq-icon name="star" :size="24" type="success" />
	<xq-icon name="heart" :size="24" color="#fa5151" bold />

	<!-- 垂直微调 -->
	<xq-icon name="bell" :size="24" type="warning" :top="4" />

	<!-- 图片图标 -->
	<xq-icon name="/static/logo.png" :size="20" />
	<xq-icon name="/static/logo.png" width="40px" height="20px" img-mode="aspectFill" />

	<!-- 自定义字体图标：unicode / 默认插槽 + customPrefix -->
	<xq-icon unicode="&#xe600;" custom-prefix="my-iconfont" :size="24" />
	<xq-icon custom-prefix="my-iconfont" :size="24">&#xe601;</xq-icon>
</template>
```

| Props | 类型 | 默认值 | 说明 |
|---|---|---|---|
| `name` | `string` | `''` | 图标名（内置码点表或外部注册名）或图片地址；含 `/` 或以 `data:` 开头时渲染为图片 |
| `unicode` | `string` | `''` | 字体图标 unicode 字符，优先于 `name` 的码点表查找 |
| `customPrefix` | `string` | `''` | 自定义字体图标库的字体族名，覆盖内置图标字体 |
| `fontFamily` | `string` | `''` | 字体族名（`customPrefix` 的别名，兼容旧用法） |
| `type` | `'default' \| 'primary' \| 'success' \| 'warning' \| 'error' \| 'info'` | `'default'` | 主题色，`color` 优先 |
| `color` | `string` | `''` | 颜色，可传主题色名（`primary` 等）或任意色值 |
| `size` | `string \| number` | `'inherit'` | 字号；`inherit` 跟随父级（App 端不支持 `font-size: inherit`，此时不写字号即继承） |
| `bold` | `boolean` | `false` | 加粗 |
| `top` | `string \| number` | `0` | 垂直微调（`position: relative; top`） |
| `width` / `height` | `string \| number` | `''` | 图片宽高，不传回退到 `size` |
| `imgMode` | 同 uni-app `image` 的 `mode` | `'widthFix'` | 图片裁剪模式 |
| `customClass` / `customStyle` | `string` | `''` | 追加到根节点 |

| Events | 回调参数 |
|---|---|
| `click` | `event: UniPointerEvent` |
| `touchstart` | `event: UniTouchEvent` |

| Slots | 说明 |
|---|---|
| `default` | 直传自定义字体图标的 unicode 字符，优先于 `name` |

| 工具方法（从 `@/uni_modules/xq-ui` 导入） | 签名 | 说明 |
|---|---|---|
| `registerIcons` | `(icons: XqIconItem[], options?: { fontFamily }) => void` | 逐个登记外部字体码点 `{ name, unicode, fontFamily? }` |
| `registerSvgIcons` | `(icons: XqSvgIcon[], options?: { customizableColors }) => void` | 批量注册 SVG 图标 `{ name, svg }`，`customizableColors` 指定跟随文字色的填充 |
| `registerIconFont` | `(options: XqIconFontOptions) => string` | 接入字体包 `{ src, codes, fontFamily?, format? }`，返回字体族名 |
| `resolveIcon` | `(name) => XqIconRecord \| null` | 按名解析渲染信息（`kind: builtin/font/svg`） |
| `getIconFonts` | `() => XqIconFontFace[]` | 已接入的全部字体包 |
| `getIconFontFaceCss` | `() => string` | 全部字体包的 `@font-face` 样式文本（App 端写入 `App.uvue`） |

### xq-badge 徽标

按钮、图标右上角的数字/圆点状态标记。API：无默认插槽时按独立徽标展示（不绝对定位，`position`/`offset`/`isCenter` 不生效）。

```vue
<template>
	<!-- 默认贴右上角，超过 max 显示 max+ -->
	<xq-badge :value="200" :max="99"><xq-icon name="shopping_cart" /></xq-badge>
	<!-- 小圆点 -->
	<xq-badge dot><xq-button>消息</xq-button></xq-badge>
	<!-- 指定贴左下角，中心与角点重合 -->
	<xq-badge value="new" position="bottom-left" is-center><xq-button>消息</xq-button></xq-badge>
	<!-- 独立徽标（无插槽内容时不绝对定位） -->
	<xq-badge value="99+" />
	<!-- 自定义徽标内容 -->
	<xq-badge><template #content><xq-icon name="star" size="10" /></template><xq-button>收藏</xq-button></xq-badge>
</template>
```

| Props | 类型 | 默认值 | 说明 |
|---|---|---|---|
| `value` | `string \| number` | `''` | 显示的数字或文字，超过 `max` 显示为 `max+` |
| `max` | `number` | `99` | 最大值，超出显示 `max+` |
| `dot` / `isDot` | `boolean` | `false` | 显示为小圆点（不显示内容），任一生效 |
| `show` | `boolean` | `true` | 是否显示 |
| `hidden` | `boolean` | `false` | 是否隐藏（优先于 `show`） |
| `showZero` | `boolean` | `true` | 值为 0 时是否显示 |
| `absolute` | `boolean` | `true` | 贴在内容角上；无默认插槽时自动按独立徽标展示 |
| `position` | `'top-right' \| 'top-left' \| 'bottom-right' \| 'bottom-left'` | `'top-right'` | 贴附的角 |
| `offset` | `number[]` | `[]` | 偏移 `[top, right]`（px）；未传项用内置基准（凸出角上一半） |
| `isCenter` | `boolean` | `false` | 徽标中心与所贴角点重合，生效时 `offset` 失效 |
| `type` | `'default' \| 'primary' \| 'success' \| 'warning' \| 'error' \| 'info'` | `'error'` | 颜色类型 |
| `size` | `'normal' \| 'small' \| 'mini'` | `'normal'` | 尺寸，`mini` 整体缩小（scale 0.8） |
| `fontSize` | `string \| number` | `''` | 自定义字号 |
| `bgColor` | `string` | `''` | 自定义背景色，优先于 `type` |
| `textColor` | `string` | `''` | 自定义文字颜色 |
| `badgeClass` / `badgeStyle` | `string` | `''` | 追加到徽标节点的类名 / 内联样式 |
| `customClass` / `customStyle` | `string` | `''` | 追加到根节点的类名 / 内联样式 |

| Slots | 说明 |
|---|---|
| `default` | 被标记的内容 |
| `content` | 自定义徽标内容，优先于 `value` 文本 |

> 徽标凸出角外的可见性需要**祖先链配合**：组件根节点已内置 `overflow: visible`，但 uni-app x 的 view 默认裁切溢出内容（Web 端来自框架基础样式 `uni-app uni-view { overflow: hidden }`）。若包裹徽标的容器贴得很紧（如 flex 行内直接包裹），请在包裹容器上显式加 `overflow: visible`，否则凸出部分会被裁掉；容器有内边距且凸出量落在 padding box 内时无需处理。

### xq-tag 标签

API：六种类型（`danger` 为 `error` 别名）、四档尺寸、四种形状，`light / dark / plain` 三种主题，自定义颜色与字号精调，可关闭、可禁用。

```vue
<template>
	<!-- 类型：danger 为 error 别名 -->
	<xq-tag text="标签" />
	<xq-tag text="成功" type="success" />
	<xq-tag text="危险" type="error" />

	<!-- 主题：light 浅色底 / dark 实底反白 / plain 白底描边；plain 属性等价 effect="plain" -->
	<xq-tag text="浅色" effect="light" />
	<xq-tag text="实底" effect="dark" type="success" />
	<xq-tag text="镂空" type="error" plain />

	<!-- 尺寸与形状：roundLeft / roundRight 单侧胶囊 -->
	<xq-tag text="小号" size="small" />
	<xq-tag text="直角" shape="square" />
	<xq-tag text="左圆角" shape="roundLeft" />

	<!-- 自定义颜色：color 作背景与描边（深色底配 text-color），border-color 单改描边 -->
	<xq-tag text="紫色底" color="#7c3aed" />
	<xq-tag text="主题色底" color="primary" text-color="#ffffff" />
	<xq-tag text="自定义边框" border-color="#fa3534" text-color="#fa3534" />

	<!-- 精调与状态 -->
	<xq-tag text="加粗" font-size="14" bold />
	<xq-tag text="可关闭" closeable @close="onClose" />
	<xq-tag text="禁用" disabled />
	<!-- 默认插槽替代 text -->
	<xq-tag>插槽文本</xq-tag>
</template>
```

| Props | 类型 | 默认值 | 说明 |
|---|---|---|---|
| `text` | `string \| number` | `''` | 标签文本（`default` 插槽可替代） |
| `type` | `'default' \| 'primary' \| 'success' \| 'warning' \| 'error' \| 'danger' \| 'info'` | `'primary'` | 类型色，`danger` 为 `error` 别名 |
| `size` | `'large' \| 'normal' \| 'small' \| 'mini'` | `'normal'` | 尺寸（高 32 / 24 / 20 / 16px） |
| `shape` | `'round' \| 'square' \| 'roundLeft' \| 'roundRight'` | `'round'` | 形状，单侧胶囊 |
| `effect` | `'light' \| 'dark' \| 'plain'` | `'light'` | 主题：浅色底 / 实底反白 / 白底描边 |
| `plain` | `boolean` | `false` | 镂空，等价 `effect="plain"`；显式 `effect` 优先 |
| `hairline` | `boolean` | `true` | 是否描边 |
| `closeable` | `boolean` | `false` | 显示关闭按钮 ✕ |
| `color` | `string` | `''` | 自定义主色作背景与描边，主题色名或色值；深色底配 `textColor` |
| `bgColor` | `string` | `''` | 自定义背景色，优先于 `color` |
| `borderColor` | `string` | `''` | 自定义边框色，`plain` 模式常用 |
| `textColor` | `string` | `''` | 文字与关闭图标颜色，优先于类型/效果派生 |
| `fontSize` | `string \| number` | `''` | 文字字号，缺省按 size 档位 |
| `bold` | `boolean` | `false` | 文字加粗 |
| `borderRadius` | `string \| number` | `''` | 自定义圆角，优先于 shape |
| `disabled` | `boolean` | `false` | 禁用：半透明置灰，不派发 `click` / `close` |
| `customClass` / `customStyle` | `string` | `''` | 追加到根节点 |

| Events | 说明 |
|---|---|
| `click` | 点击标签；`disabled` 时不触发 |
| `close` | 点击关闭按钮（`.stop` 阻断冒泡，不会触发 `click`）；`disabled` 时不触发 |

### xq-divider 分割线

```vue
<template>
	<xq-divider />
	<xq-divider text="标题文字" />
	<xq-divider text="居左" content-position="left" />
	<xq-divider text="居右" content-position="right" />
	<xq-divider dashed />
	<xq-divider text="自定义颜色" line-color="primary" text-color="#fa5151" />
</template>
```

| Props | 类型 | 默认值 | 说明 |
|---|---|---|---|
| `text` | `string` | `''` | 文本（`default` 插槽可替代） |
| `contentPosition` | `'left' \| 'center' \| 'right'` | `'center'` | 文本位置（两侧 flex 比例 1:9 / 5:5 / 9:1） |
| `dashed` | `boolean` | `false` | 虚线 |
| `lineColor` | `string` | `''` | 线色，主题色名或色值 |
| `textColor` | `string` | `''` | 文本色，主题色名或色值 |
| `textSize` | `string \| number` | `'inherit'` | 文本字号 |
| `customClass` / `customStyle` | `string` | `''` | 追加到根节点 |

默认上下 `margin: 16px 0`，可用 `custom-style="margin: 8px 0"` 调整。

### xq-image 图片

API：`fit` 五值（内部映射 uni `mode`，`mode` 原样保留，`fit` 优先），内置加载占位与失败重试，`placeholder` / `error` 插槽自定义。预览走**官方 `uni.previewImage`**（决策见项目记忆与 `docs/PLAN-image-preview.md`）：多图自动定位当前图（修复多图永远从第一张开始的问题），`indicator` / `loop` / 长按菜单仅 App 端生效。

```vue
<template>
	<!-- 基础 -->
	<xq-image src="/static/logo.png" :height="180" mode="aspectFit" />

	<!-- fit 填充模式（优先于 mode） -->
	<xq-image src="/static/logo.png" :height="100" fit="contain" />
	<xq-image src="/static/logo.png" :height="100" fit="cover" />

	<!-- 点击预览：单图 preview；多图传 preview-src-list -->
	<xq-image src="/static/a.png" :height="100" preview />
	<xq-image src="/static/a.png" :height="100" preview :preview-src-list="[a, b, c]" />

	<!-- 自定义占位与失败态 -->
	<xq-image src="/static/a.png" :height="120">
		<template #placeholder><text class="my-tip">加载中…</text></template>
	</xq-image>
	<xq-image src="/static/bad.png" :height="120">
		<template #error><text class="my-tip">出错了</text></template>
	</xq-image>
</template>

<script setup lang="ts">
	import { ref } from 'vue'
	interface XqImageInstance {
		showPreview: (index?: number) => void
		closePreview: () => void
	}
	const imgRef = ref<XqImageInstance | null>(null)
	// 手动打开预览
	// imgRef.value?.showPreview(1)
</script>
```

| Props | 类型 | 默认值 | 说明 |
|---|---|---|---|
| `src` | `string` | `''` | 图片地址 |
| `fit` | `'fill' \| 'contain' \| 'cover' \| 'none' \| 'scale-down'` 或原生 mode | `''` | 填充模式，优先于 `mode`；`scale-down` / `none` 以 contain 近似 |
| `mode` | `string` | `'aspectFill'` | uni 原生 image mode，`fit` 为空串时生效 |
| `width` / `height` | `string \| number` | `'100%' / 200` | 宽高，数字按 px，`height='auto'` 由内容撑开 |
| `radius` | `number` | `0` | 圆角 px |
| `showLoading` | `boolean` | `true` | 显示加载中动画 |
| `retry` | `boolean` | `true` | 失败后点击可重试 |
| `lazy` | `boolean` | `false` | 懒加载，透传原生 `lazy-load` |
| `showMenuByLongpress` | `boolean` | `false` | 长按显示识别菜单（透传原生，平台差异见官方文档） |
| `preview` | `boolean` | `false` | 点击全屏预览（官方 `uni.previewImage`） |
| `previewSrcList` | `string[]` | `[]` | 预览图片列表，优先于 `previews` |
| `previews` | `string[]` | `[]` | 预览图片列表（兼容），默认 `[src]` |
| `initialIndex` | `number` | `-1` | 初始预览索引；`-1` 时自动取 `src` 在列表中的位置 |
| `previewOptions` | `XqImagePreviewOptions` | `{}` | `indicator`（default 圆点/number 数字/none）、`loop`、`longPressActions`，均仅 App 端生效 |
| `customClass` | `string` | `''` | 追加到根节点 |

| Events | 说明 |
|---|---|
| `loading` | 开始加载 |
| `load` / `loaded` | 加载完成 |
| `error` | 加载失败 |
| `show` | 预览层打开 |
| `click` | 点击（`preview=false` 时） |

| Slots | 说明 |
|---|---|
| `placeholder` | 加载中自定义占位，替代默认 ring 动画 |
| `error` | 加载失败自定义内容，替代默认失败态 |

| Expose | 说明 |
|---|---|
| `showPreview(index?)` | 手动打开预览，`index` 缺省按 `src` 定位 |
| `closePreview()` | 关闭官方预览层（`uni.closePreviewImage`） |

> **预览说明**：预览层为系统原生界面，不支持自定义 UI（缩放/旋转/下载等自定义能力暂不做，规划留档 `docs/PLAN-image-preview.md`）；多图预览必须能定位到当前图——组件已自动传 `current` 索引。`indicator` / `loop` 仅 App 端生效，Web 端不支持 `loop`。

---

## 布局组件

### xq-cell 单元格 / xq-cell-group 单元格分组

```vue
<template>
	<!-- 基础：title / label / value -->
	<xq-cell title="单元格" />
	<xq-cell title="单元格" label="描述信息" />
	<xq-cell title="单元格" value="内容" />

	<!-- 可点击 + 箭头 -->
	<xq-cell title="可点击" is-link @click="onTap" />
	<xq-cell title="必填" required is-link />
	<xq-cell title="箭头向下" is-link arrow="down" />

	<!-- 图标 -->
	<xq-cell title="图片图标" icon="/static/logo.png" is-link />
	<xq-cell title="插槽图标" is-link>
		<template #icon><view class="my-dot" /></template>
	</xq-cell>

	<!-- 插槽 -->
	<xq-cell is-link>
		<template #title><text class="my-title">插槽标题</text></template>
		<template #value><text class="my-value">插槽内容</text></template>
	</xq-cell>

	<!-- 分组 -->
	<xq-cell-group title="分组标题">
		<xq-cell title="单元格" is-link />
		<xq-cell title="单元格" is-link :border="false" />
	</xq-cell-group>
</template>
```

xq-cell：

| Props | 类型 | 默认值 | 说明 |
|---|---|---|---|
| `title` / `label` / `value` | `string` | `''` | 标题 / 描述 / 右侧内容（同名插槽可替代） |
| `icon` | `string` | `''` | 左侧图片地址（`icon` 插槽可替代） |
| `isLink` | `boolean` | `false` | 显示右侧箭头并允许点击 |
| `arrow` | `'right' \| 'left' \| 'up' \| 'down'` | `'right'` | 箭头方向（边框方块旋转实现，不依赖图标字体） |
| `border` | `boolean` | `true` | 底部 1px 分隔线（左侧留白 16px） |
| `center` | `boolean` | `false` | 垂直居中（多行 label 场景） |
| `required` | `boolean` | `false` | 标题前红色必填星号 |
| `clickable` | `boolean` | `false` | 仅可点击（不显示箭头） |
| `customClass` / `customStyle` | `string` | `''` | 追加到根节点 |

| Events | 说明 |
|---|---|
| `click` | `clickable` 或 `isLink` 为真时才触发 |

| Slots | 说明 |
|---|---|
| `icon` / `title` / `label` / `value` | 替代对应属性，可放任意节点 |

xq-cell-group：

| Props | 类型 | 默认值 | 说明 |
|---|---|---|---|
| `title` | `string` | `''` | 分组标题（小字灰色） |
| `border` | `boolean` | `false` | 底部 8px 分隔条（页面底色） |

---

## 反馈组件

### xq-swipe-action 滑动操作 / xq-swipe-action-group 滑动操作组

左滑单元格露出右侧操作区（H5 桌面端支持按住鼠标拖动），松手按阈值吸附展开 / 收起。`options` 配置文本按钮（`type` 五档主题色，`style` 自定义样式对象优先）；`#button` 插槽完全自定义操作区（可放按钮、图片等任意内容，此时宽度由插槽内容决定）。`v-model:show` 受控，`ref.open() / close()` 编程控制；`xq-swipe-action-group` 容器内多实例互斥展开（展开新项自动收起其它项），`ref.closeAll()` 一键全收。横向意图判定（横 > 纵才接管）不干扰页面纵向滚动。

```vue
<template>
	<!-- 基础：options 按钮 + click 事件 -->
	<xq-swipe-action :options="[{ text: '删除', type: 'danger' }]" :index="item.id" @click="onAction">
		<view class="cell"><text>{{ item.title }}</text></view>
	</xq-swipe-action>

	<!-- 自定义操作区插槽：按钮 / 图片等任意内容 -->
	<xq-swipe-action :index="2">
		<view class="cell"><text>左滑我</text></view>
		<template #button>
			<view class="btn btn--star" @click="onStar"><xq-icon name="star" color="#fff" /></view>
			<view class="btn btn--del" @click="onDel"><xq-icon name="delete" color="#fff" /></view>
		</template>
	</xq-swipe-action>

	<!-- 受控 + 编程控制 -->
	<xq-swipe-action ref="swipeRef" v-model:show="show" :options="opts" :auto-close="false" />

	<!-- 组互斥：同时只保留一个展开 -->
	<xq-swipe-action-group ref="groupRef">
		<xq-swipe-action v-for="m in msgs" :key="m.id" :options="opts" :name="m.id">...</xq-swipe-action>
	</xq-swipe-action-group>
</template>
```

完整属性 / 事件 / 插槽 / expose 见组件文档页 `<demo-api name="swipe-action" />` 与 `common/docs.ts`。

### xq-loadmore 加载更多

列表底部状态条，三态切换：`loadmore` 加载更多（可点击）/ `loading` 加载中 / `nomore` 没有更多了。文案走内置 i18n（zh-CN / en-US），对应 `props` 非空时优先。`v-model:status` 受控（不传则内部自持）；点击「加载更多」区域派发 `loadmore` 事件，`autoLoading`（默认开）自动切到 `loading`，业务在请求结束后回写状态即可。

```vue
<template>
	<!-- 触底加载：scroll-view 触底时调 ref.load()，组件自行完成 loadmore → loading 并派发事件 -->
	<scroll-view scroll-y @scrolltolower="loadmoreRef?.load()">
		<view v-for="item in list" :key="item.id"><text>{{ item.title }}</text></view>
		<xq-loadmore ref="loadmoreRef" v-model:status="status" @loadmore="onLoadmore" />
	</scroll-view>

	<!-- 点击加载：auto-loading=false，业务自行控制状态 -->
	<xq-loadmore :auto-loading="false" status="loadmore" loadmore-text="点击加载更多" @loadmore="onTapLoad" />

	<!-- 固定状态 -->
	<xq-loadmore status="loading" loading-text="正在加载…" />
	<xq-loadmore status="nomore" nomore-text="已经到底啦" />

	<!-- 样式定制 -->
	<xq-loadmore status="loadmore" text-color="primary" font-size="16" />
	<xq-loadmore status="loading" icon-color="error" :icon-size="20" :height="40" />
</template>

<script setup lang="ts">
import { ref } from 'vue'
import type { XqLoadmoreStatus, XqLoadmoreExpose } from '@/uni_modules/xq-ui'

const status = ref<XqLoadmoreStatus>('loadmore')
const loadmoreRef = ref<XqLoadmoreExpose | null>(null)
const list = ref<{ id: number; title: string }[]>([])

const onLoadmore = async () => {
	const res = await fetchNextPage()
	if (!res.list.length) {
		status.value = 'nomore'
		return
	}
	list.value = list.value.concat(res.list)
	status.value = res.hasMore ? 'loadmore' : 'nomore'
}
</script>
```

| Props | 类型 | 默认值 | 说明 |
|---|---|---|---|
| `status` | `'loadmore' \| 'loading' \| 'nomore' \| null` | `null` | 当前状态（`v-model:status`）；不传（`null`）时组件内部自持 |
| `defaultStatus` | `'loadmore' \| 'loading' \| 'nomore'` | `'loadmore'` | 初始状态：未绑定 `v-model:status` 时的起始状态 |
| `loadmoreText` / `loadingText` / `nomoreText` | `string` | `''` | 各状态文案，非空时优先于内置 i18n |
| `autoLoading` | `boolean` | `true` | 点击「加载更多」后自动切到 `loading`；`false` 时不改状态只派发事件 |
| `fontSize` | `string \| number` | `14` | 文字字号，数字按 px |
| `textColor` | `string` | `''` | 文字颜色，主题色名或色值 |
| `iconColor` | `string` | `''` | 加载指示器颜色，主题色名或色值；留空跟随主题主色 |
| `iconSize` | `string \| number` | `16` | 加载指示器尺寸，数字按 px |
| `height` | `string \| number` | `50` | 上下内边距，数字按 px |
| `customClass` / `customStyle` | `string` | `''` | 追加到根节点 |

| Events | 回调参数 | 说明 |
|---|---|---|
| `update:status` | `(status: XqLoadmoreStatus) => void` | 状态变化（`v-model:status`） |
| `loadmore` | `() => void` | 点击「加载更多」区域（仅 `loadmore` 状态触发） |

| Slots | 说明 |
|---|---|
| `default` | 自定义内容区，替代状态文案 |

| Expose | 说明 |
|---|---|
| `load()` | 触发加载（等价点击「加载更多」，仅 `loadmore` 状态生效；适合在 `scroll-view` 的 `@scrolltolower` 里调用） |
| `setStatus(status)` | 设置状态并上报 `v-model:status` |

> 触底自动加载**不要**在父层先把 `status` 置为 `loading`——`loadmore` 事件只在 `loadmore` 状态触发，先改状态会让加载永远不触发。正确做法是调用 `ref.load()`，由组件完成状态切换并派发事件。

### xq-auto-complete 自动完成

输入框 + 搜索建议下拉。`fetch-suggestions` 传静态数组（`filter-locally` 按输入过滤 label）或按关键词取数的函数（同步 / Promise 均可），`debounce` 防抖取数并内置竞态守卫（慢的旧请求不会覆盖新结果）；点击建议项回填输入框并派发 `select`。聚焦展开面板，键盘搜索键确认后收起；无匹配时显示空态（可插槽自定义）。

```vue
<template>
	<!-- 静态数组 + 本地过滤 -->
	<xq-auto-complete v-model="text" :fetch-suggestions="list" :filter-locally="true" @select="onSelect" />

	<!-- 远程搜索 + 防抖 300ms -->
	<xq-auto-complete v-model="keyword" :fetch-suggestions="remoteSearch" :debounce="300" prefix-icon="search" />

	<!-- 自定义建议项 -->
	<xq-auto-complete v-model="text2" :fetch-suggestions="list" :filter-locally="true">
		<template #option="{ item }">
			<text>{{ item.label }}（{{ (item as any).desc }}）</text>
		</template>
	</xq-auto-complete>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import type { XqAutoCompleteOption, XqAutoCompleteSelectEvent } from '@/uni_modules/xq-ui'

const text = ref('')
const keyword = ref('')
const text2 = ref('')

const list: XqAutoCompleteOption[] = [
	{ label: 'Apple', value: 'apple' },
	{ label: 'Banana', value: 'banana' },
]

const remoteSearch = (kw: string): Promise<XqAutoCompleteOption[]> => fetchSuggestionsFromApi(kw)

const onSelect = (event: XqAutoCompleteSelectEvent) => {
	console.log(event.item, event.value)
}
</script>
```

| Props | 类型 | 默认值 | 说明 |
|---|---|---|---|
| `modelValue` | `string` | `''` | 输入框当前值（`v-model`） |
| `fetchSuggestions` | `XqAutoCompleteOption[] \| (keyword) => XqAutoCompleteOption[] \| Promise<...>` | `[]` | 建议来源：静态数组或按关键词取数的函数 |
| `debounce` | `number` | `0` | 防抖延迟（毫秒），0 不防抖 |
| `filterLocally` | `boolean` | `false` | 静态数组时按输入过滤 label；函数取数时不生效 |
| `placeholder` / `emptyText` / `fetchingText` | `string` | `''` | 文案定制，空串取内置 i18n |
| `clearable` | `boolean` | `true` | 有输入内容时显示清除按钮 |
| `prefixIcon` | `string` | `''` | 左侧前缀图标（内置图标名），空串不显示 |
| `disabled` | `boolean` | `false` | 禁用 |
| `maxlength` | `number` | `-1` | 最大长度，-1 不限制 |
| `placement` | `bottom \| top \| auto` | `'auto'` | 弹出方向，auto 按空间自动适配 |
| `maxHeight` | `number` | `320` | 面板最大高度（px） |
| `size` | `small \| normal \| large` | `'normal'` | 尺寸：32 / 40 / 44px |
| `border` | `default \| underline \| none` | `'default'` | 边框样式 |
| `cursorSpacing` / `adjustPosition` | — | `12` / `true` | 键盘相关，透传原生 input |
| `zIndex` | `number` | `1091` | 弹层 z-index |
| `customClass` / `customStyle` | `string` | `''` | 追加到根节点 |

| Events | 回调参数 | 说明 |
|---|---|---|
| `update:modelValue` / `input` | `(value: string) => void` | 输入变化 |
| `change` | `(value: string) => void` | 值确定变化（选中建议 / 键盘确认 / 失焦时值有变化） |
| `select` | `({ item, value }) => void` | 点击建议项；`value` 为 `item.value ?? item.label` |
| `focus` / `blur` / `confirm` | `(event) => void` | 原生焦点 / 键盘事件；focus 同时展开面板，confirm 收起 |
| `clear` | `() => void` | 点击清除按钮 |
| `open` / `close` | `() => void` | 面板展开 / 收起 |
| `fetchStart` / `fetchComplete` / `error` | `(keyword[, options]) => void` | 远程取数开始 / 完成 / 失败（仅函数取数） |

| Slots | 参数 | 说明 |
|---|---|---|
| `option` | `{ item }` | 自定义建议项内容 |
| `empty` | — | 自定义无匹配数据提示 |

| Expose | 说明 |
|---|---|
| `open()` / `close()` | 展开 / 收起建议面板 |
| `focus()` / `blur()` | 使输入框获得 / 失去焦点 |

> 输入时若面板未展开会立即展开并按新值取数，展开状态下每次输入重新取数（受 `debounce` 控制节奏）；form 内使用时继承 `size` / `disabled` 并在 `change` 时触发校验。

### xq-popup 弹出层

弹出层容器，只提供容器本身，内部内容由使用方自定义。五个弹出方向 + `inline` 内嵌、进场 / 退场过渡、遮罩定制、关闭图标、安全区适配、下拉关闭、关闭前拦截、受控关闭。同时保留本项目旧有的 `position` / `maskClosable` / `round` / `maxHeight` 兼容别名。

```vue
<template>
	<!-- 五个方向 + v-model:show；length 对 left/right 是宽度，对 top/bottom 是高度 -->
	<xq-button @click="show = true">底部弹出</xq-button>
	<xq-popup v-model:show="show" mode="bottom" length="50%" :border-radius="12" closeable @opened="onOpened" @closed="onClosed">
		<text class="title">弹窗内容</text>
		<xq-button block type="primary" @click="show = false">关闭弹窗</xq-button>
	</xq-popup>

	<!-- 居中定宽高 + 背景色 + 纵向偏移；zoom 只在 center 生效 -->
	<xq-popup v-model:show="centerShow" mode="center" width="70%" height="38%" bg-color="#eaf2ff" margin-top="-40" :z-index="2000">
		<text class="title">居中弹窗</text>
	</xq-popup>

	<!-- 遮罩：不显示 / 点击不关闭 / 自定义遮罩样式 -->
	<xq-popup v-model:show="a" mode="top" length="45%" :mask="false" />
	<xq-popup v-model:show="b" mode="top" length="45%" :mask-close-able="false" />
	<xq-popup v-model:show="c" mode="center" :mask-custom-style="{ 'background-color': 'rgba(24,144,255,.35)' }" />

	<!-- 关闭图标：名称 / 位置 / 颜色 / 大小 -->
	<xq-popup v-model:show="d" mode="bottom" closeable close-icon="close-circle" close-icon-position="top-right" close-icon-color="primary" :close-icon-size="22" />

	<!-- 下拉关闭：把手恒可下拉；内容区需 close-on-slide-down；自带 scroll-view 必须传 scroll-id 并在 @scroll 同步 -->
	<xq-popup ref="popupRef" v-model:show="e" mode="bottom" length="65%" show-drag-bar close-on-slide-down :slide-down-threshold="80" scroll-id="list">
		<scroll-view id="list" scroll-y @scroll="onScroll">...</scroll-view>
	</xq-popup>

	<!-- 关闭前拦截：返回 false（或 Promise<false>）取消本次关闭 -->
	<xq-popup v-model:show="f" :before-close="guard" closeable>...</xq-popup>

	<!-- 受控关闭：只派发 close，不回写 v-model，由父层自行关闭 -->
	<xq-popup v-model:show="g" :popup="false" @close="g = false">...</xq-popup>

	<!-- 内嵌面板：不进浮层，直接参与页面布局 -->
	<xq-popup mode="inline" width="100%" :border-radius="8">...</xq-popup>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import type { XqPopupBeforeClose } from '@/uni_modules/xq-ui/components/xq-popup/types'

const show = ref(false)
const popupRef = ref<UniElement | null>(null)

// 内容区滚动位置同步给组件，决定下拉手势归属
const onScroll = (event: UniScrollEvent) => {
	const inst = popupRef.value as unknown as { setScrollTop?: (top: number) => void } | null
	inst?.setScrollTop?.(event.detail.scrollTop)
}

// 第一次关闭被拦下，第二次才放行
let count = 0
const guard: XqPopupBeforeClose = () => {
	count += 1
	if (count === 1) return false
	count = 0
	return true
}
</script>
```

| Props | 类型 | 默认值 | 说明 |
|---|---|---|---|
| `show` | `boolean` | `false` | 是否显示（`v-model:show`） |
| `mode` | `'top' \| 'bottom' \| 'left' \| 'right' \| 'center' \| 'inline'` | `'bottom'` | 弹出方向；`inline` 不进浮层、直接作为普通内容嵌入页面流 |
| `position` | `'bottom' \| 'top' \| 'left' \| 'right' \| 'center'` | `'bottom'` | `mode` 的兼容别名；显式传值时优先。**@deprecated** |
| `mask` | `boolean` | `true` | 是否显示遮罩 |
| `maskCloseAble` | `boolean` | `true` | 点击遮罩是否关闭 |
| `maskClosable` | `boolean` | `true` | `maskCloseAble` 的兼容别名，任一为 `false` 即不关闭。**@deprecated** |
| `length` | `string \| number` | `'auto'` | 抽屉宽度（`left\|right`）或高度（`top\|bottom`）；数字按 px，支持 `auto` / 百分比 |
| `width` | `string` | `''` | 弹窗宽度；优先于 `length`（`center` 默认按内容宽度） |
| `height` | `string` | `''` | 弹窗高度；优先于 `length`（`center` 默认 `auto`） |
| `zoom` | `boolean` | `true` | 居中缩放动画，只在 `mode=center` 生效 |
| `safeAreaInsetBottom` | `boolean` | `true` | 底部安全区适配：`bottom\|left\|right` 且安全区高度 > 0 时加 `padding-bottom` |
| `safeAreaInsetTop` | `boolean` | `true` | 顶部安全区适配：`top\|left\|right` 时加 `padding-top` 避让状态栏（取 `statusBarHeight`） |
| `borderRadius` | `string \| number` | `0` | 圆角值，数字按 px；只加在朝向屏幕内侧的边；> 0 时加 `overflow:hidden` 裁角 |
| `round` | `boolean` | `true` | `borderRadius` 的兼容开关（`true` 取 12，`false` 取 0）；显式 `borderRadius` 优先。默认 `true` 用于兼容旧版视觉，新用法请用 `borderRadius` |
| `zIndex` | `string \| number` | `10075` | 弹窗层级；留空走全局 `zIndex.popup` |
| `closeable` | `boolean` | `false` | 是否显示关闭图标 |
| `closeIcon` | `string` | `'close'` | 关闭图标名称（`xq-icon` 内置名或图片地址） |
| `closeIconPosition` | `'top-left' \| 'top-right' \| 'bottom-left' \| 'bottom-right'` | `'top-right'` | 关闭图标位置 |
| `closeIconPos` | 同上 | `'top-right'` | `closeIconPosition` 的别名 |
| `closeIconColor` | `string` | `''` | 关闭图标颜色，主题色名或色值；留空取提示文字色 |
| `closeIconSize` | `string \| number` | `16` | 关闭图标大小，数字按 px |
| `marginTop` | `string \| number` | `0` | 中部弹出时的纵向偏移：正值下移、负值上移；仅 `center` 生效 |
| `bgColor` | `string` | `''` | 弹窗背景色；留空走 `--xq-bg-color-white` |
| `maskCustomStyle` | `Record<string, string>` | `{}` | 遮罩自定义样式（键用连字符） |
| `duration` | `string \| number` | `300` | 过渡时长（ms）；`0` 无过渡 |
| `showDragBar` | `boolean` | `false` | 顶部拖拽条把手（仅 `bottom`）；一经渲染恒可下拉关闭 |
| `closeOnSlideDown` | `boolean` | `false` | 内容区下拉关闭（仅 `bottom`）；不影响把手 |
| `slideDownThreshold` | `number` | `40` | 下拉关闭位移阈值（px），把手与内容区共用；只判位移不判速度 |
| `scrollId` | `string` | `''` | 内容区滚动容器 id；不传视为「已在顶部」，内容区下拉会被接管成关闭动作 |
| `beforeClose` | `() => boolean \| Promise<boolean> \| void` | — | 关闭前拦截，返回 `false` 取消；只拦截组件内部关闭路径 |
| `popup` | `boolean` | `true` | `true` 关闭由本组件回写 `v-model`；`false` 只派发 `close` |
| `maxHeight` | `string \| number` | `''` | 面板最大高度。**@deprecated**，请改用 `height` |
| `customClass` / `customStyle` | `string` | `''` | 追加到弹窗内容节点 |

| Events | 说明 |
|---|---|
| `update:show` | 显示状态变化 |
| `open` | 开始打开（起始态已绘制、终态写入前） |
| `opened` | 进场动画播完 |
| `close` | 开始收起（终态已写回起始值）；`popup=false` 时由父层据此回写 |
| `closed` | 退场动画播完、节点卸载 |
| `click-mask` | 点击遮罩（无论 `maskCloseAble` 是否为 `true` 都派发） |

| Slots | 说明 |
|---|---|
| `default` | 弹窗内容 |
| `drag` | 自定义顶部拖拽条（默认渲染横条把手） |

| Expose | 说明 |
|---|---|
| `setScrollTop(top)` | 在内容区 `scroll-view` 的 `@scroll` 里调用，同步滚动位置以决定下拉手势归属 |

**注意事项**

1. 内容区自带 `scroll-view` 时必须传 `scroll-id` 并在 `@scroll` 里调 `setScrollTop`，否则下拉手势会被接管、长列表滚不动；滚动容器还需有确定高度（父级受限 + `flex:1`）。
2. `before-close` 只拦截组件内部的关闭路径（关闭图标 / 遮罩 / 下拉）；父层直接回写 `v-model` 不经过拦截。
3. `popup=false` 时组件只派发 `close`、不回写 `v-model`，必须由父层回写 `false` 才会退场。
4. App 端弹层通过 `root-portal` 挂到窗口根节点，脱离页面 `scroll-view` 裁剪；内容层没有 `max-height` / `overflow` 兜底，超长内容需自行处理滚动。

### xq-action-sheet 操作菜单

基于 `xq-popup`（`mode="bottom"`）从底部弹出的操作菜单，用 `items` 数组描述选项，支持副标题 `subText`、`disabled` 禁用与逐项配色，顶部可加 `tips` 提示、底部可关掉取消按钮。点击选项派发 `select` / `click(index)` 后默认自动关闭，传 `asyncClose` 可改为由调用方自行关闭；`items` 为空时改用默认插槽承载自定义内容。

```vue
<template>
	<!-- 基础用法：items 配置选项，点击触发 click -->
	<xq-button @click="show = true">打开操作菜单</xq-button>
	<xq-action-sheet v-model:show="show" :items="items" @click="onItemClick" />

	<!-- 顶部提示 + 副标题 + 禁用与危险项 -->
	<xq-action-sheet
		v-model:show="rich"
		tips="选择操作方式"
		:items="[
			{ label: '拍照', subText: '拍摄一张新照片' },
			{ label: '从相册选择', subText: '从手机相册中选择' },
			{ label: '删除', color: 'error' },
			{ label: '已归档，不可操作', disabled: true },
		]"
		@click="onItemClick"
	/>

	<!-- 异步关闭：点击选项不自动收起，由调用方回写 show -->
	<xq-action-sheet v-model:show="asyncShow" :items="asyncItems" async-close @click="onAsyncClick" />

	<!-- 无取消按钮；取消键文字/颜色自定义 -->
	<xq-action-sheet v-model:show="plain" :items="items" :cancel-btn="false" />
	<xq-action-sheet v-model:show="titled" :items="items" cancel-text="关闭面板" cancel-color="error" />
</template>

<script setup lang="ts">
import { ref } from 'vue'
import type { XqActionSheetItem } from '@/uni_modules/xq-ui/components/xq-action-sheet/types'

const show = ref(false)
const items: XqActionSheetItem[] = [{ label: '拍照' }, { label: '从相册选择' }]

// asyncClose：等待二次确认或异步任务后再关闭
const asyncShow = ref(false)
const onAsyncClick = () => {
	setTimeout(() => {
		asyncShow.value = false
	}, 1000)
}
</script>
```

| Props | 类型 | 默认值 | 说明 |
|---|---|---|---|
| `show` | `boolean` | `false` | 是否显示（`v-model:show`） |
| `items` | `XqActionSheetItem[]` | `[]` | 菜单项数组：`label` / `value` / `subText` / `description` / `disabled` / `color` / `fontSize`；为空时渲染默认插槽 |
| `tips` | `string` | `''` | 顶部提示文字，为空不渲染 |
| `tipsColor` | `string` | `''` | 提示文字颜色，主题色名或色值 |
| `tipsFontSize` | `string \| number` | `13` | 提示文字大小，数字按 px |
| `cancelBtn` | `boolean` | `true` | 是否显示底部取消按钮（含上方灰色分隔条） |
| `cancelText` | `string` | `''` | 取消按钮文字，留空取内置文案（i18n） |
| `cancelColor` | `string` | `''` | 取消按钮文字颜色，主题色名或色值 |
| `color` | `string` | `''` | 菜单项文字颜色，留空取主题正文色；单项 `color` 优先 |
| `fontSize` | `string \| number` | `16` | 菜单项文字大小，数字按 px；单项 `fontSize` 优先 |
| `asyncClose` | `boolean` | `false` | 是否异步关闭：`true` 时点击选项只派发 `select` / `click`，由调用方回写 `show` 关闭 |
| `maskCloseAble` | `boolean` | `true` | 是否允许点击遮罩关闭 |
| `safeAreaInsetBottom` | `boolean` | `true` | 是否开启底部安全区适配 |
| `borderRadius` | `string \| number` | `0` | 弹层圆角，数字按 px（加在顶部两角） |
| `zIndex` | `string \| number` | `''` | 弹出层级，留空走全局 `popup` 层级 |
| `length` | `string \| number` | `'auto'` | 面板高度，数字按 px；默认 `auto` 由内容撑开 |
| `customClass` / `customStyle` | `string` / `Record<string, string> \| string` | `''` | 追加到弹层内容节点 |

| Events | 说明 |
|---|---|
| `update:show` | 显示状态变化 |
| `select` | 点击菜单项，携带 `(item, index)`；禁用项不触发 |
| `click` | 点击菜单项，携带 `index`；禁用项不触发 |
| `cancel` | 点击取消按钮，随后自动关闭 |
| `close` | 面板开始收起，携带来源 `'cancel' \| 'mask' \| 'slide-down' \| 'programmatic'`；点击选项关闭不派发（对齐参考实现） |

| Slots | 说明 |
|---|---|
| `default` | `items` 为空时的自定义菜单内容 |

| Expose | 说明 |
|---|---|
| `close()` | 关闭面板（等价于把 `show` 置 `false`） |

**注意事项**

1. `asyncClose` 只作用于「点击选项」：点选项后不自动收起，需自行回写 `v-model:show`；取消按钮、遮罩、下拉手势始终立即收起。
2. `disabled: true` 的选项点击被拦截，不派发 `select` / `click`，整项置灰（透明度 0.4）。
3. 副标题字段 `subText` 优先，旧字段 `description` 兼容可用。
4. 取消按钮点击派发 `cancel` + `close('cancel')` 并自动关闭，不带出选项下标。
5. 一轮收起只派发一次 `close`；父层直接把 `show` 置 `false` 时组件兜底补发 `close('programmatic')`。

---

## Composable

### useTheme

```ts
import { useTheme } from '@/uni_modules/xq-ui'

const { mode, appTheme, isDark, setThemeMode, toggleDark, isInDarkMode } = useTheme()

setThemeMode('dark')   // 切换并持久化
setThemeMode('auto')   // 恢复跟随系统
toggleDark()           // 亮暗互换（auto 时切到 dark）
```

| 成员 | 类型 | 说明 |
|---|---|---|
| `mode` | `Ref<'auto' \| 'light' \| 'dark'>` | 当前主题模式设置 |
| `appTheme` | `Ref<'light' \| 'dark'>` | 实际生效主题（`auto` 时按系统判定） |
| `isDark` | `ComputedRef<boolean>` | 是否暗黑态 |
| `setThemeMode(mode)` | 函数 | 切换并写入 storage |
| `toggleDark()` | 函数 | 亮暗互换 |
| `isInDarkMode()` | 函数 | 非响应式读取是否暗黑 |

初始化：`initTheme()` 只需在 `App.uvue` 的 `onLaunch` 调用一次。

### useToast

函数式 Toast。需要页面挂载 `<xq-toast global />` 实例承接（组件库配套的 `demo-page` 演示容器已内置）；未挂载实例时自动回退官方 `uni.showToast`。

```ts
import { useToast } from '@/uni_modules/xq-ui'

const { show, success, error, loading, close } = useToast()
show('提交成功')                                  // 简写，默认居中
show({ title: '顶部提示', position: 'top' })       // 完整参数
success('操作成功')                               // 对勾图标
error('操作失败')                                 // 叉图标
loading('加载中')                                 // 旋转图标，常驻需 close()
close()                                           // 手动关闭
```

| `XqToastPayload` | 类型 | 默认值 | 说明 |
|---|---|---|---|
| `title` | `string` | 必填 | 提示内容 |
| `type` | `'success' \| 'error' \| 'warning' \| 'info' \| 'loading' \| 'none'` | `'none'` | 图标类型（内置图标集渲染） |
| `duration` | `number` | `1500` | 显示时长（ms），`0` 表示常驻 |
| `position` | `'top' \| 'center' \| 'bottom'` | `'center'` | 位置 |
| `mask` | `boolean` | `false` | 显示半透明遮罩并阻止穿透点击，点击遮罩立即关闭 |
| `icon` | `string` | `''` | 自定义图片地址（仅 `type` 为 `none` 时生效） |
| `customClass` / `customStyle` | `string` | `''` | 追加到实例 |

### xq-toast 轻提示容器

`useToast` 的事件承接实例。**每个需要 toast 的页面挂载一次**（全局实例监听全局事件，页面内多个实例会重复显示）：

```vue
<template>
	<view>
		<!-- 页面内容 -->
		<xq-toast global />
	</view>
</template>
```

也支持页面级实例通过 ref 直接调用：

```ts
const toastRef = ref<XqToastExpose | null>(null)
toastRef.value?.show({ title: '成功', type: 'success', duration: 2000 })
toastRef.value?.show({ title: '常驻', duration: 0 }) // duration<=0 不自动关闭
toastRef.value?.hide() // 手动关闭，不触发 callback / 跳转
```

| Props | 类型 | 默认值 | 说明 |
|---|---|---|---|
| `global` | `boolean` | `false` | 监听全局事件；`false` 时监听页面事件（`useToast({ global: false })` 配对） |
| `zIndex` | `number` | `1000` | 层级 z-index（show(options) 传 `zIndex` 可覆盖） |
| `customClass` / `customStyle` | `string` | `''` | 追加到根节点 |
| `loading` | `boolean` | `false` | 常驻加载态：置 true 后每次 show 都是 loading 且不自动关闭 |

| ref 方法 | 签名 | 说明 |
|---|---|---|
| `show(options?)` | `(options?: string \| Partial<XqToastPayload>) => void` | 显示，合并组件 props 作为默认值 |
| `hide()` | `() => void` | 手动关闭，不触发 callback / url / back |
| `close()` | `() => void` | `hide()` 别名 |

### useModal

默认封装 `uni.showModal`，Promise 化。

```ts
import { useModal } from '@/uni_modules/xq-ui'

const { alert, confirm } = useModal()

await alert({ content: '提交成功' })                  // 只有确定，resolve 恒为 true
const ok = await confirm({ content: '确定删除吗？' })  // 确定 true / 取消 false
if (ok) {
	// 执行删除
}
await confirm({
	title: '警告',
	content: '内容',
	confirmText: '删除',
	cancelText: '再想想',
	confirmColor: '#fa5151',
})
```

| `XqModalOptions` | 类型 | 默认值 | 说明 |
|---|---|---|---|
| `content` | `string` | 必填 | 内容 |
| `title` | `string` | `'提示'` | 标题 |
| `showCancel` | — | — | 不直接暴露；`alert` 无取消键，`confirm` 有 |
| `confirmText` / `cancelText` | `string` | `'确定'` / `'取消'` | 按钮文字（官方限制最多 4 字） |
| `confirmColor` | `string` | 官方默认 | 确认按钮颜色 |

---

## 工具函数

全部从入口导出：`import { formatDate, debounce, ... } from '@/uni_modules/xq-ui'`。

| 函数 | 签名 | 说明 |
|---|---|---|
| `addUnit` | `(value: string \| number, unit = 'px') => string` | 数字补单位（`20` → `'20px'`；带单位的字符串原样返回） |
| `resolveThemeColor` | `(color: string) => string` | 主题色名（`primary` 等）→ `var(--xq-color-*, 回退值)`；其他值原样返回 |
| `createNamespace` | BEM 命名 | 生成组件块/元素/修饰符类名（库内部使用） |
| `debounce` | `(fn, delay = 300, immediate = false)` | 防抖：`delay` 内重复调用只执行最后一次 |
| `throttle` | `(fn, delay = 300): T & { cancel() }` | 节流：`delay` 内最多执行一次，返回带 `cancel()` 的包装 |
| `deepClone` | `<T>(value: T): T` | 深拷贝（对象、数组、嵌套结构） |
| `deepMerge` | `<T>(target: T, source): T` | 深合并，`source` 中的嵌套对象递归覆盖 `target` |
| `isEmpty` | `(value: unknown): boolean` | 空值判断：`null` / `undefined` / 空字符串 / 空数组 / 无字段的普通对象返回 `true`（`0`、`false` 返回 `false`） |
| `isPlainObject` | `(value: unknown): value is Record<string, unknown>` | 是否纯对象 |
| `formatDate` | `(date: Date \| number \| string, format = 'YYYY-MM-DD HH:mm:ss'): string` | 日期格式化；非法日期返回 `''`；支持 `YYYY MM DD HH mm ss` 占位符 |

### 省市区数据包（配合 xq-picker）

内置 34 省级 / 3000+ 区县三级数据（含港澳台），配合 `xq-picker` 的 cascade 模式直接产省市区联动选择；不需要时不引入则不进产物。

| 函数 | 签名 | 说明 |
|---|---|---|
| `buildRegionColumns` | `(options?: XqRegionOptions) => XqPickerColumnOption[][]` | 产 cascade 列数据：`level` 传 `3`（默认省/市/区）或 `2`（省/市）；`includeProvinces` / `excludeProvinces` 按名称过滤省份，黑名单优先 |
| `findRegionIndices` | `(codes: string[]) => number[]` | 按区划编码数组算 `defaultIndex`（可传前缀，如只传省码）；未命中回退 `[0, 0, 0]` |
| `findRegionPath` | `(codes: string[]) => XqRegionPath` | 按编码取 `{ indices, names }` 完整路径，供确认后反查名称 |
| `findRegionPathByNames` | `(names: string[]) => XqRegionPath` | 按名称数组取路径，供后端只回传名称时回显 |
| `regionDataVersion` | `() => string` | 内置数据版本 |

示例：

```ts
import { buildRegionColumns, findRegionIndices } from '@/uni_modules/xq-ui'

const columns = buildRegionColumns()                      // 三级省/市/区；level: 2 为两级
const indices = findRegionIndices(['44', '4403', '440305']) // 广东省/深圳市/南山区 → defaultIndex
```

```html
<xq-picker mode="cascade" :columns="columns" :default-index="indices" title="选择省市区" @confirm="onConfirm" />
```

说明：大陆省级为民政部省/市/区县三级编码（6 位区县码）；港澳台数据源仅中文名，`code` 以省份码补零占位（71xxxx / 81xxxx / 82xxxx），仅用于组件内定位与回显。区划调整后运行 `node scripts/generate-region-data.mjs` 重新生成数据包。

示例（取自 `demo-utils`）：

```ts
const fn = debounce(() => console.log('fired'), 500)
fn(); fn(); fn()          // 500ms 后只输出一次

const cloned = deepClone({ a: 1, list: [1, 2, { b: 'x' }] })
cloned.list[2].b = 'changed'   // 原 source.list[2].b 仍为 'x'

formatDate(new Date(), 'YYYY-MM-DD HH:mm:ss')   // '2026-11-28 10:30:00'
isEmpty('')                                     // true
```

### xq-virtual-list 虚拟长列表

数据窗口化虚拟列表：只把可视区附近的条目交给渲染层，万级数据也只渲染可视区。App 端原生 `list-view`（回收复用）+ `sticky-section` / `sticky-header` 原生吸顶；Web 与小程序端为 `scroll-view` + 自研窗口化占位降级实现（分组吸顶 `position: sticky`），三端接口一致。固定行高精确定位、滚动不跳动；`groupKey` 按字段把相邻相同值归组，每组一个吸顶头。

```vue
<template>
	<!-- 基础列表：固定行高 + item 插槽 -->
	<xq-virtual-list :items="list" :item-height="56" @item-click="onItemClick">
		<template #item="{ item, index }">
			<view class="row" @click="onItemClick({ item, index })">
				<text>{{ item.title }}</text>
			</view>
		</template>
	</xq-virtual-list>

	<!-- 分组吸顶：groupKey 相邻同值归组，header 插槽自定义吸顶头 -->
	<xq-virtual-list :items="contacts" :item-height="48" :header-height="32" group-key="letter">
		<template #header="{ group }">
			<view class="group-head"><text>{{ group }}</text></view>
		</template>
		<template #item="{ item }">
			<view class="row"><text>{{ item.name }}</text></view>
		</template>
	</xq-virtual-list>

	<!-- 底部加载更多：bottom 插槽放 xq-loadmore，触底事件接 ref.load() -->
	<xq-virtual-list ref="vlRef" :items="list" :item-height="56" :lower-threshold="80" @scrolltolower="loadmoreRef?.load()">
		<template #item="{ item }"><view class="row"><text>{{ item.title }}</text></view></template>
		<template #bottom>
			<xq-loadmore ref="loadmoreRef" v-model:status="status" />
		</template>
	</xq-virtual-list>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import type { XqVirtualListItemClick, XqVirtualListExpose } from '@/uni_modules/xq-ui'

const vlRef = ref<XqVirtualListExpose | null>(null)
const onItemClick = (payload: XqVirtualListItemClick) => console.log(payload.item, payload.index)

// 替换 / concat 追加 items 即自动更新窗口；行高或容器尺寸变化才需 vlRef.value?.refresh()
</script>
```

| Props | 类型 | 默认值 | 说明 |
|---|---|---|---|
| `items` | `any[]` | `[]` | 数据源 |
| `itemKey` | `string` | `''` | 条目唯一 key 字段名；留空或字段缺失时按内容下标 |
| `itemHeight` | `string \| number` | `48` | 单行高度，数字按 px；需与 `item` 插槽实际高度一致 |
| `height` | `string \| number` | `''` | 列表可视高度，数字按 px；留空撑满父容器（flex:1） |
| `buffer` | `string \| number` | `2` | 可视区外上下各多渲染的屏数 |
| `groupKey` | `string` | `''` | 分组吸顶：按该字段把相邻相同值归为一组 |
| `headerHeight` | `string \| number` | `32` | 分组吸顶头高度；需与 `header` 插槽实际高度一致 |
| `emptyText` | `string` | `'暂无数据'` | 空数据文案 |
| `lowerThreshold` / `upperThreshold` | `string \| number` | `50` | 触底 / 触顶距离，数字按 px |
| `showScrollbar` / `bounces` | `boolean` | `false` / `true` | 滚动条 / 回弹 |
| `customClass` / `customStyle` | `string` | `''` | 追加到根节点 |

| Events | 回调参数 | 说明 |
|---|---|---|
| `scroll` | `(payload: XqVirtualListScroll) => void` | 滚动中；payload 含 scrollTop / scrollLeft / scrollHeight / scrollWidth |
| `scrolltolower` / `scrolltoupper` | `() => void` | 触底 / 触顶 |
| `item-click` | `(payload: XqVirtualListItemClick) => void` | 点击条目内容区；payload 含 item 与全量下标 index |

| Slots | 参数 | 说明 |
|---|---|---|
| `item` | `{ item, index }` | 列表行内容（必写；index 为完整数据源下标） |
| `header` | `{ group, index, count }` | 分组吸顶头；不写默认显示分组值 |
| `empty` | — | 自定义空态 |
| `top` / `bottom` | — | 顶部 / 底部固定内容（不参与虚拟化），`bottom` 常放 `xq-loadmore` |

| Expose | 说明 |
|---|---|
| `scrollToIndex(index)` | 滚动到指定下标条目（先推进窗口再滚动，越界自动钳制） |
| `scrollToTop()` | 回到顶部 |
| `refresh()` | 重新测量可视高度并对齐滚动位置；行高 / 容器尺寸变化后调用 |

> 使用约束：`itemHeight`（分组时加 `headerHeight`）必须与插槽实际渲染高度一致；放在页面级 `scroll-view` 里必须显式传 `height`；行内容直接写在 `item` 插槽（不要再包一层自定义组件，App 端要求 `list-item` 是 `list-view` 直接子节点）；替换 `items` 即自动更新，无需手动刷新。

### xq-poster 分享海报

`xq-popup` 底部弹层承载，Canvas 合成标题（2 行）/ 描述（3 行）/ 封面图 / 价格（含划线价）/ 标签（最多 3 个）与二维码（复用 `xq-qrcode` 编码器），预览图即最终导出效果（750×1000 逻辑画布，按设备像素比放大导出保证清晰度）。保存策略：Web 触发浏览器下载，App / 小程序写入系统相册且内置相册授权三态处理（未询问拉起授权、已拒绝引导去设置后自动续存、系统弹窗取消按 cancel 上报）。省略图片 / 价格 / 标签时对应区块自动隐藏；免弹层场景可常闭组件仅调 `generate()` 拿合成结果。

```vue
<template>
	<!-- ref.open() 打开并自动合成 -->
	<xq-button type="primary" @click="posterRef?.open()">分享</xq-button>
	<xq-poster
		ref="posterRef"
		:visible="false"
		title="XQ UI X 跨端组件库"
		desc="基于 uni-app x 的高质量组件库，一套代码多端运行。"
		image-url="https://example.com/cover.png"
		price="129"
		original-price="199"
		:tags="['蒸汽模式', '多主题']"
		qrcode-value="https://xq-ui.dev"
		brand="XQ UI"
		@generated="onGenerated"
		@save="onSave"
	/>

	<!-- v-model:visible 受控 -->
	<xq-poster v-model:visible="visible" title="限时优惠" price="59.9" type="primary" />

	<!-- 静默合成（不弹层） -->
	<xq-poster ref="silentRef" :visible="false" title="静默合成" />
	<xq-button @click="silentGenerate">生成海报</xq-button>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import type { XqPosterExpose, XqPosterSaveReason } from '@/uni_modules/xq-ui'

const posterRef = ref<XqPosterExpose | null>(null)
const silentRef = ref<XqPosterExpose | null>(null)

const onGenerated = (url: string) => console.log('海报 dataURL 长度', url.length)
const onSave = (ok: boolean, reason: XqPosterSaveReason) => console.log(ok, reason)

const silentGenerate = async () => {
	const url = await silentRef.value?.generate()
}
</script>
```

| Props | 类型 | 默认值 | 说明 |
|---|---|---|---|
| `visible` | `boolean` | `false` | 显示分享弹层（`v-model:visible`） |
| `title` / `desc` | `string` | `''` | 主标题（2 行）/ 描述（3 行），超出省略 |
| `imageUrl` | `string` | `''` | 封面图（本地或网络）；空串不渲染封面区块 |
| `price` / `originalPrice` | `string` | `''` | 现价 / 划线价文案；空串不展示 |
| `tags` | `string[]` | `[]` | 标签列表，最多展示 3 个 |
| `qrcodeValue` / `qrcodeText` | `string` | `''` | 二维码内容 / 旁提示文案；空值不渲染二维码区 |
| `qrcodeLevel` | `'L' \| 'M' \| 'Q' \| 'H'` | `'M'` | 纠错级别 |
| `type` | `string` | `'default'` | 风格 default / primary / success / warning / error，决定价格与强调色 |
| `bgColor` | `string` | `''` | 海报背景色，主题色名或色值；空串默认纸白 |
| `brand` | `string` | `''` | 左上角品牌名 |
| `popupTitle` / `cancelText` / `saveText` | `string` | `''` | 弹层标题 / 按钮文案，空串回退内置 i18n |
| `zIndex` | `number \| string` | `10075` | 弹层层级 |
| `customClass` / `customStyle` | `string` | `''` | 追加到根节点 |

| Events | 回调参数 | 说明 |
|---|---|---|
| `update:visible` | `(value: boolean) => void` | 显示状态变化 |
| `close` | `() => void` | 弹层关闭 |
| `generated` | `(url: string) => void` | 合成完成，回传 base64 dataURL |
| `error` | `(message: string) => void` | 合成失败（封面图加载失败等） |
| `save` | `(ok: boolean, reason: XqPosterSaveReason) => void` | 保存结束；reason：saved / empty / denied / cancel / unsupported / error |

| Expose | 说明 |
|---|---|
| `open()` / `close()` | 打开（自动合成）/ 关闭弹层 |
| `generate()` | 重新合成海报，返回 `Promise<string>`（base64 dataURL，失败空串） |
| `save()` | 保存海报：Web 下载文件，App / 小程序写相册（内置授权三态） |

### xq-idcard-upload 身份证上传

内置人像面 / 国徽面两张取景框模板卡片（按身份证 1.58:1 比例、四角定位标记与正反面示意图），点击对应面拍照或从相册选图，`v-model` 拿到正反面文件对。`action` 为空时选图后仅本地预览；支持仅拍照、上传前 / 删除前拦截、自定义上传与 `submit` / `abort` / `clear` 外部方法。

```vue
<template>
	<!-- 基础：v-model 双向绑定正反面文件对 -->
	<xq-idcard-upload v-model="value" action="https://api.example.com/upload" @change="onChange" />

	<!-- 仅拍照 + 提示文案 -->
	<xq-idcard-upload v-model="value2" source="camera" tips="请确保身份证四角完整、文字清晰、无反光" />

	<!-- 拦截与自定义上传 -->
	<xq-idcard-upload
		v-model="value3"
		:max-size="1024 * 1024"
		:before-upload="beforeUpload"
		:http-request="mockUpload"
	/>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import type { XqIdcardModelValue, XqIdcardSide, XqIdcardFile } from '@/uni_modules/xq-ui'

const value = ref<XqIdcardModelValue>({})
const onChange = (payload: { side: XqIdcardSide; file: XqIdcardFile }) => console.log(payload.side, payload.file.status)

const beforeUpload = (side: XqIdcardSide, file: XqIdcardFile): boolean => {
	if (file.size !== undefined && file.size > 1024 * 1024) return false
	return true
}

const mockUpload = (side: XqIdcardSide, file: XqIdcardFile, options: { onSuccess: (res?: unknown) => void; onError: (msg: string) => void; onProgress: (p: number) => void }) => {
	options.onProgress(50)
	setTimeout(() => options.onSuccess({ id: 'mock' }), 500)
}
</script>
```

| Props | 类型 | 默认值 | 说明 |
|---|---|---|---|
| `v-model / modelValue` | `XqIdcardModelValue` | `{}` | 正反面文件对 `{ front, back }`；每面含 uid / name / status(ready\|uploading\|success\|fail) / url / size / response 等，外部传入 status 省略按已成功处理 |
| `action` | `string` | `''` | 上传地址；为空时选图后仅本地预览 |
| `autoUpload` | `boolean` | `true` | 选图后立即上传；`false` 配合 `ref.submit()` 手动上传 |
| `source` | `camera \| album \| both` | `'both'` | 图片来源 |
| `beforeUpload` | `(side, file) => boolean \| Promise<boolean> \| void` | `null` | 上传前钩子，返回 false / reject 阻止入列 |
| `beforeRemove` | `(side, file, value) => boolean \| Promise<boolean> \| void` | `null` | 删除前钩子 |
| `maxSize` | `number` | `0` | 单图最大体积（字节），0 不限制；超出触发 `oversize` |
| `httpRequest` | `(side, file, options) => void` | `null` | 覆盖默认上传；options 提供 onSuccess / onError / onProgress |
| `data` / `headers` / `name` | `Record / Record / string` | `{}` / `{}` / `'file'` | 上传表单附加数据 / 请求头 / 表单字段名 |
| `disabled` | `boolean` | `false` | 禁用（隐藏删除入口，点击卡片无效） |
| `uploadingText` / `failText` / `readyText` | `string` | 内置 | 上传中 / 失败 / 待上传文案 |
| `frontText` / `backText` | `string` | `'人像面'` / `'国徽面'` | 正反面名称 |
| `tips` | `string` | `''` | 底部提示文案，留空不显示 |
| `cardHeight` | `number` | `104` | 卡片高度（px），宽度按 1.58:1 自动计算 |
| `customClass` / `customStyle` | `string` | `''` | 追加到根节点 |

| Events | 回调参数 | 说明 |
|---|---|---|
| `update:modelValue` | `(value: XqIdcardModelValue) => void` | 文件对变化（含中间态） |
| `change` / `success` / `error` / `remove` | `(payload: { side, file, value }) => void` | 某一面状态改变 / 成功 / 失败 / 移除（remove 已中止对应任务） |
| `oversize` | `(payload: { side, file }) => void` | 超出 maxSize 未入列 |
| `progress` | `(payload: { side, file, percent }) => void` | 上传进度（0-100） |
| `preview` | `(side, file) => void` | 点击已上传图片（内置预览前触发） |

| Expose | 说明 |
|---|---|
| `choose(side)` | 手动唤起某一面选图 |
| `submit()` | 上传两面全部待上传（ready）图片 |
| `abort(side?)` | 取消上传；不传取消两面全部进行中任务 |
| `clear()` | 清空两面（并中止进行中的上传） |

### xq-file-preview 多格式文件预览 / xq-file-viewer 查看层 / xq-md-inline 行内渲染

`xq-file-preview`：图片 / PDF / Office / Markdown / 文本 / CSV / 未知格式降级，来源无关——同一套 API 支持 http(s) URL、本地临时路径、ArrayBuffer 二进制、base64 四种来源，组件内部归一化（App / 小程序落盘临时文件，Web 用 Blob URL），零第三方解析依赖；Markdown 为库内纯 TS 解析器，五端渲染一致。`xq-file-viewer` 为其全屏查看层（图片画廊 swiper + 缩放、PDF/Office、文本、CSV 表格、失败重试），通常由 preview 内部调用也可独立挂载。`xq-md-inline` 渲染 `parseMarkdown` / `parseInline` 产出的行内节点（图片 / 行内代码 / 链接 / 粗斜体嵌套），可独立用于自定义 Markdown 渲染。

```vue
<template>
	<!-- 文件列表：点击卡片进全屏查看器，类型按扩展名自动识别 -->
	<xq-file-preview :files="files" />

	<!-- 图片宫格画廊：mode=grid + 多图切换 -->
	<xq-file-preview :files="images" mode="grid" />

	<!-- 免列表单文件直开（mode=none 只用 ref） -->
	<xq-file-preview ref="fpRef" mode="none" />
	<xq-button @click="fpRef?.preview({ url: 'https://example.com/doc.pdf' })">预览 PDF</xq-button>

	<!-- 自定义卡片 -->
	<xq-file-preview :files="files">
		<template #item="{ item, index }">
			<view @click="fpRef?.open(index)"><text>{{ item.name }}</text></view>
		</template>
	</xq-file-preview>

	<!-- Markdown 行内渲染（独立使用） -->
	<xq-md-inline :nodes="inlineNodes" />
</template>

<script setup lang="ts">
import { ref } from 'vue'
import type { XqFileItem, XqFilePreviewExpose } from '@/uni_modules/xq-ui'
import { parseMarkdown } from '@/uni_modules/xq-ui'

const fpRef = ref<XqFilePreviewExpose | null>(null)
const files: (XqFileItem | string)[] = [
	'https://example.com/report.pdf',
	{ url: 'https://example.com/pic.png', name: 'pic.png' },
	{ data: arrayBuffer, name: 'binary.xlsx' },
	{ base64: dataUrl, name: 'snapshot.png' },
]
const inlineNodes = parseMarkdown('# 标题\n**粗体** 与 `代码`')
</script>
```

**xq-file-preview**

| Props | 类型 | 默认值 | 说明 |
|---|---|---|---|
| `files` | `(XqFileItem \| string)[]` | `[]` | 文件列表；字符串自动包装为 `{ url }`。`data` / `base64` 来源必须传 `name`（含扩展名，类型只按扩展名识别） |
| `mode` | `'list' \| 'grid' \| 'none'` | `'list'` | 卡片列表 / 图片宫格 / 不渲染列表仅 ref 可用 |
| `initialIndex` | `number` | `-1` | 初始自动打开的索引；-1 不自动打开 |
| `downloadable` | `boolean` | `true` | 失败 / 不支持态是否展示下载入口 |
| `wrap` | `boolean` | `true` | 文本类是否自动换行；false 横向滚动 |
| `zIndex` | `number` | `0` | 查看器层级；0 取全局配置（默认 10078） |

| Events | 回调参数 | 说明 |
|---|---|---|
| `open` | `({ file, index }) => void` | 打开查看器；单文件 preview() 时 index 为 -1 |
| `close` | `() => void` | 查看器关闭 |
| `error` | `({ file, stage, message }) => void` | resolve / download / parse / open 四阶段失败；界面同时展示重试 |
| `download` | `(file) => void` | 点击下载；Web 已自动触发浏览器下载 |

| Slots | 参数 | 说明 |
|---|---|---|
| `item` | `{ item, index }` | 完全接管卡片；`ref.open(index)` 打开 |
| `empty` | — | 空列表占位（仅 list 模式） |
| `viewer-top` | `{ current }` | 查看器顶栏右侧扩展区 |

| Expose | 说明 |
|---|---|
| `open(index?)` / `close()` | 打开列表第 index 个文件 / 关闭 |
| `preview(item)` | 免列表单文件直开；支持 `{ url }` / `{ data, name }` / `{ base64, name }` |
| `getFileTypes()` / `getCurrentIndex()` | 列表内扩展名清单 / 当前打开索引 |

**xq-file-viewer**（独立挂载）：`visible`（v-model:visible）、`file`、`gallery`（同列表图片集合，画廊切换）、`galleryIndex`、`downloadable`、`wrap`、`zIndex`；事件 `update:visible` / `close` / `error` / `download` / `galleryChange(index)`；expose `reload()`（失败重试）与 `getBranch()`（当前渲染分支 image / document / text / markdown / csv / sheet / fallback）；插槽 `viewer-top`。

**xq-md-inline**：`nodes`（`MdInline[]`，由 `parseMarkdown` / `parseInline` 产出）、`isBlock`（默认 true 块级容器）、`emphasis`（继承强调样式，递归下沉叶子）、`dark`（深色背景配色）；事件 `link(url)` / `image(url)`。

---

## 注意事项与已知限制

### 样式书写规范（App 端硬限制）

1. 只用 class 选择器；标签 / ID / 属性 / 伪类 / 关系选择器在 App 端编译报错或无效。
2. 文字必须放在 `<text>` 里，文字样式写在 `<text>` 上（App 端样式不继承）。
3. 容器显式写 `display: flex` 与 `flex-direction`（App 端默认纵向 flex，勿依赖默认值）。
4. 不用 `gap`（不生效，用 `margin` / `padding`）、不用伪元素、不用 `@keyframes`（动画用 `UniElement.animate`）。
5. CSS 变量一律带回退值；变量值里不能再套 `var()`。
6. 外间距用 `customStyle` 传入，不要依赖页面类名穿透。
7. 只用组合式 API（蒸汽模式不支持选项式与 mixin）。

### 已知限制

- 内置图标为单色 outline 风格（无 `-fill` 变体）；如需填充风格，可自行用 `customPrefix` 接入自定义字体。
- `xq-button` 纯图标按钮对图标字体行盒做 0.09em 垂直补偿（像素实测校准），更换图标字体后如出现偏移可调 `ICON_VERTICAL_OFFSET_EM`；加载态为 view + 单边 border 圆环旋转动画。
- 自定义主题色（设置页换色）为 **Web 专属**，App 端主题切换经 `xq-config-provider` 承载预设主题类名与运行时变量。
- `xq-toast` / `xq-modal` 均已实现（函数式 + `<xq-toast global />` / `<xq-modal global />` 承接实例，未挂载时回退官方 API）。
- 已完成 Web + Android 蒸汽模式编译验证（全部 113 个页面 0 CSS 警告）。
- `xq-virtual-list` 使用约束：
  - **固定行高**：`itemHeight`（分组时再加 `headerHeight`）必须与 `item` / `header` 插槽渲染出的实际高度一致，窗口定位与占位高度按它们计算；高度不一致会出现滚动跳动或露白。不定高的列表请用 `xq-waterfall` 或普通 `scroll-view`。
  - **必须给容器高度**：`height` 留空时组件靠 `flex: 1` 撑满父容器；放在页面级 `scroll-view` 里时父容器没有确定高度，必须显式传 `height`，否则可视高度测不到、列表塌缩。
  - **双实现跨端**：App 端原生 `list-view` + `sticky-section` / `sticky-header`；Web 与小程序端为 `scroll-view` + 自研窗口化占位降级实现（Web 端 `list-view` 运行时自带虚拟化会与数据窗口化互相干扰，微信端 `sticky-header` 仅 Skyline 可用），分组吸顶用 `position: sticky`，两端接口一致。
  - **行内容写在 `item` 插槽里**，不要把行再包成一层自定义组件：App 端（蒸汽模式）要求 `list-item` 是 `list-view` 的直接子节点，组件已把 `list-item` 写在自身模板内，插槽内容直接放 `view` / `text` 即可。
  - **替换 `items` 即自动更新窗口**（`concat` 追加同理），无需手动刷新；只有行高或容器尺寸变化（如屏幕旋转）才需要调 `refresh()`。`scrollToIndex` 会先把窗口推进到目标再滚动容器，跳到任意远处都不会看到空白。

### 组件扩展约定

新增组件放 `uni_modules/xq-ui/components/xq-<name>/`，含 `xq-<name>.uvue` + `types.ts`；props 用 `withDefaults(defineProps<Props>())`；事件用 `defineEmits<{ (e: 'xxx', ...) }>()`。新增演示页四件套：`components/demo-<name>/` 演示页（分区示例 + `<demo-api name="<name>" />`）+ `common/docs.ts` 文档记录 + `pages.json` 页面注册 + `components/demo-home/` 分组入口。

API 文档记录格式（`common/docs.ts`）：

```ts
'<name>': {
	summary: '一句话说明',
	props: [r('prop', 'type', 'default', '说明')],
	events: [r('event', '(payload) => void', '', '说明')],
	slots: [r('default', '', '', '说明')],
	expose: [r('method', '() => void', '', '说明')], // 可选
}
```

### 演示应用结构

```
Xq UI X/
├── common/            # docs.ts 组件 API 表 / utilDocs.ts 工具用法注册表 / navigate / useLang
├── components/        # demo-* 演示组件（demo-page / demo-section / demo-api 为基础容器）
├── pages/
│   ├── componentsA/B/C/   # 组件文档页（按字母分组路由）
│   ├── hooks/ library/    # useXxx / 工具函数用法页（demo-util-doc 渲染 + 在线运行用例）
│   ├── scenes/            # 实用场景：dashboard / todo / notes / favorites
│   └── example/ other/    # 模板示例 / 主题 / 语言 / 关于（7 个子页全部实现）
└── uni_modules/xq-ui/     # 组件库本体（独立 git 仓库）
```
