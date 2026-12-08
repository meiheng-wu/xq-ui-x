# Xq UI X

基于 uni-app x **蒸汽模式** 的 TS 组件库，零第三方依赖，支持亮色 / 暗色主题与多语言（内置 zh-CN / en-US 语言包）。

> 当前版本 `0.1.1`：**125 个组件目录**全部完成；Web + 微信小程序（VDOM）编译通过，App-Android（蒸汽模式字节码）以 0.1.1 发版体检结果为准（新增组件待随下次体检验证）。

## 相关链接

- 📖 文档地址：[https://meiheng-wu.github.io/xq-ui-docs/#/guide/install](https://meiheng-wu.github.io/xq-ui-docs/#/guide/install)
- 🛒 插件市场：[https://ext.dcloud.net.cn/plugin?id=31235](https://ext.dcloud.net.cn/plugin?id=31235)
- 💾 源码仓库：[https://github.com/meiheng-wu/xq-ui-x](https://github.com/meiheng-wu/xq-ui-x)
- 📑 更新日志：[`changelog.md`](./changelog.md)（随插件分发，各版本变更见此文件）

## 环境

- HBuilderX ≥ 5.25
- uni-app x 项目，蒸汽模式（`manifest.json` 中 `"uni-app-x": { "vapor": true }`）
- 仅支持 TS / JS，不支持 VDOM 模式与 UTS 强类型约束
- 目标平台：Android（蒸汽模式）；Web（H5）、微信小程序（VDOM）

## 安装

1. 从 DCloud 插件市场导入本插件到项目的 `uni_modules/xq-ui` 目录（开源前可手动拷贝该目录）。
2. 在 `main.ts` 中安装：

```ts
import App from './App.uvue'
import { createSSRApp } from 'vue'
// 必须使用命名导入
import { xqUi } from '@/uni_modules/xq-ui'

export function createApp() {
	const app = createSSRApp(App)
	app.use(xqUi, {
		debugMode: false,
		config: {
			unit: 'px', // 数字尺寸默认补的单位
		},
		theme: {
			// 不传 themes 时使用内置默认主题
			defaultDarkMode: 'auto', // auto | light | dark
			isForce: false, // true 时每次启动都强制使用默认配置（忽略本地已保存）
		},
		locale: {
			defaultLocale: 'zh-CN', // 内置 zh-CN / en-US，也可传入自定义语言包
		},
	})
	return { app }
}
```

3. 在 `App.uvue` 中引入主题变量并初始化主题：

```vue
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

4. 组件按 easycom 规范自动注册，模板里直接使用：

```vue
<template>
	<xq-button type="primary">主要按钮</xq-button>
</template>
```

## 安装配置

`app.use(xqUi, options)` 的完整选项见 `XqOptions` 类型（`import type { XqOptions } from '@/uni_modules/xq-ui'`）。

| 字段 | 类型 | 默认值 | 说明 |
|---|---|---|---|
| `debugMode` | `boolean` | `false` | 调试日志开关（开启后输出 `[xq-ui]` 前缀日志） |
| `config.unit` | `'px' \| 'rpx'` | `'px'` | 数字尺寸默认补的单位 |
| `theme.themes` | `XqTheme[]` | 内置默认主题 | 自定义主题列表 |
| `theme.defaultTheme` | `string` | 首个主题 | 默认主题名 |
| `theme.defaultDarkMode` | `'auto' \| 'light' \| 'dark'` | `'auto'` | 首次启动使用的暗黑模式，`auto` 跟随系统 |
| `theme.isForce` | `boolean` | `false` | 是否每次启动都强制使用默认配置（忽略本地已保存值） |
| `theme.globalCss` | `GlobalCssOption` | `-` | 全局注入的 CSS 变量 |
| `locale` | `string \| XqLocale[] \| { locales?, defaultLocale?, isForce? }` | `zh-CN` | 语言配置：内置 zh-CN / en-US，支持自定义语言包 |
| `locale.defaultLocale` | `string` | `'zh-CN'` | 默认语言名（需存在于内置或自定义 locales 中） |

## 类型导入

全部公共类型（含每个组件的 Props 与 expose 实例类型）从库根统一导入：

```ts
import type {
	XqButtonProps,
	XqButtonInstance,
	XqTheme,
	XqLocale,
	XqOptions,
} from '@/uni_modules/xq-ui'
```

## 国际化

内置 zh-CN / en-US 两套语言包，安装时通过 `locale.defaultLocale` 指定默认语言；组件文案（如上传、倒计时、校验提示）随语言自动切换。页面内可用 `useLocale()` 获取 `t()` 翻译函数与 `setLocale()` 切换语言（持久化到本地存储）。语言包键名由 `XqLocaleKey` 强类型约束，zh-CN / en-US 键结构严格对齐。

## Composable

### useTheme

```ts
import { useTheme } from '@/uni_modules/xq-ui'

const { themes, currentTheme, isDark, setTheme, setDarkMode, toggleDarkMode } = useTheme()
```

| 成员 | 类型 | 说明 |
|---|---|---|
| `themes` | `Ref<XqTheme[]>` | 已注册主题列表 |
| `currentTheme` | `Ref<XqTheme \| null>` | 当前主题（含 name/label/color） |
| `isDark` | `ComputedRef<boolean>` | 当前是否处于暗黑态 |
| `setTheme(name)` | `(name: string) => void` | 切换主题并持久化 |
| `setDarkMode(mode)` | `(mode: 'auto' \| 'light' \| 'dark') => void` | 设置暗黑模式并持久化 |
| `toggleDarkMode()` | `() => void` | 在亮色与暗色之间切换（auto 视系统） |

### useToast

```ts
const { show, success, error, warning, info, loading, close } = useToast()
show('提交成功')
show({ title: '顶部提示', position: 'top' })
```

需要页面挂载 `<xq-toast global />` 实例承接（demo-page 容器已内置）；未挂载实例时自动回退官方 `uni.showToast`。`loading` 常驻需手动 `close()`。

### useModal

```ts
const { show, confirm, close, clearLoading, confirmAsync, alertAsync } = useModal()
show({ content: '提示内容' })
const ok = await confirmAsync({ content: '确定删除吗？' })
if (ok) {
	// 确定
}
```

需要页面挂载 `<xq-modal global />` 实例承接；未挂载实例时回退官方 `uni.showModal`。`asyncClose: true` 时确认按钮进入 loading，需手动 `clearLoading()` 收尾。

## 组件

通用属性：所有组件都支持 `customStyle`（根节点内联样式）与 `customClass`（根节点类名）。外间距请用 `customStyle`。

### 组件总览（125 个目录）

每个组件的完整 API 表（属性 / 事件 / 插槽 / expose）见示例工程 `common/docs.ts`，演示代码见 `components/demo-<name>/`。

| 分类 | 组件 |
|---|---|
| 基础 | button / button-group / icon / tag / badge / divider / text / link / image / lazy-load / avatar / avatar-group / avatar-cropper |
| 布局 | row / col / cell / cell-group / card / grid / gap / section / sticky / status-bar / safe-bottom |
| 导航 | navbar / tabbar / tabs / subsection / index-list / index-item / dropdown / dropdown-item / dropdown-menu / tooltip / popconfirm / pagination / back-top / fab / root-portal |
| 表单 | input / input-otp / auto-complete / textarea / search / number-box / switch / checkbox / checkbox-group / radio / radio-group / slider / rate / picker / time-picker / time-select / select / tree-select / calendar / date-picker / date-picker-pane / keyboard / upload / idcard-upload / verification-code / color-picker / color-picker-panel / form / form-item / form-control / form-render / transfer |
| 反馈 | toast / modal / action-sheet / swipe-action / swipe-action-group / popup / tour / tour-overlay / tour-step / mask / loading / loading-popup / loadmore / skeleton / progress / circle-progress / notice-bar / steps / step / time-line / time-line-item / empty / no-network / alert-tips / top-tips / transition / read-more / count-down / count-to / statistic |
| 数据 | table / table-column / table-plus / tree-table / td / th / tr / descriptions / descriptions-item / tree / qrcode / poster / watermark / md-inline / file-preview / file-viewer / virtual-list |
| 特殊 | swiper / waterfall / collapse / collapse-item / full-screen / config-provider / signature |

> 注：`layout（栅格）` 为示例工程的页面级演示（`pages/layout/index`，基于 xq-row / xq-col），不是组件目录。全部组件的完整文档见示例工程文档站与 `common/docs.ts`。

### xq-button 按钮

API 设计。`type`/`plain`/`hairline`/`loading` 等为基础语义；`text`/`bg`/`link`/`dashed`/`color`/`autoInsertSpace`/`nativeType` 为扩展形态。

| Props | 类型 | 默认值 | 说明 |
|---|---|---|---|
| `type` | `'default' \| 'primary' \| 'success' \| 'warning' \| 'error' \| 'info' \| 'danger'` | `'default'` | 按钮类型，`danger` 为 `error` 别名 |
| `size` | `'large' \| 'normal' \| 'small' \| 'mini'` | `'normal'` | 按钮尺寸 |
| `shape` | `'round' \| 'square' \| 'circle'` | `'round'` | 按钮形状 |
| `plain` | `boolean` | `false` | 镂空（透明背景 + 类型色文字） |
| `text` | `boolean` | `false` | 文字按钮：无边框背景，文字用类型色 |
| `bg` | `boolean` | `false` | 文字按钮是否显示浅色背景（仅 `text` 为 `true` 时生效） |
| `link` | `boolean` | `false` | 链接按钮：无背景无边框 |
| `dashed` | `boolean` | `false` | 虚线边框（App-Android / 鸿蒙退化实线） |
| `hairline` | `boolean` | `true` | 细边框；`false` 时边框加粗为 2px |
| `borderRadius` | `string \| number` | `''` | 自定义圆角，优先级高于 `shape` 预设 |
| `color` | `string` | `''` | 自定义主色，普通态派生背景/边框，text/link/plain 态派生文字色 |
| `textColor` | `string` | `''` | 文字颜色，不传跟随 `type`/`plain`/`text` 派生 |
| `height` | `string \| number` | `''` | 按钮高度，不传按 `size` 档位 |
| `fontSize` | `string \| number` | `''` | 文字大小，不传按 `size` 档位 |
| `bold` | `boolean` | `false` | 文字加粗 |
| `textValue` | `string` | `''` | 按钮文本（纯文字场景与默认插槽等价） |
| `icon` | `string` | `''` | 图标名称（内置图标集，见 xq-icon），loading 时自动隐藏 |
| `iconSize` | `string \| number` | `''` | 图标大小，不传按按钮尺寸自动匹配 |
| `iconColor` | `string` | `''` | 图标颜色，不传跟随文字色 |
| `iconTop` | `string \| number` | `0` | 图标垂直偏移，正数向上 |
| `loading` | `boolean` | `false` | 加载中，不响应点击 |
| `loadingText` | `string` | `''` | 加载中显示的文案，不传沿用按钮文本 |
| `loadingSize` | `string \| number` | `''` | 加载图标大小，不传按按钮尺寸自动匹配 |
| `disabled` | `boolean` | `false` | 禁用 |
| `block` | `boolean` | `false` | 块级，占满一行 |
| `autoInsertSpace` | `boolean` | `false` | 两个中文字符间自动插空格（仅对 `textValue` 生效） |
| `throttleTime` | `number` | `0` | 点击节流间隔（毫秒），0 为不节流 |
| `debounceTime` | `number` | `0` | 防抖延迟（毫秒）：停止点击后达到间隔才触发，0 为不防抖 |
| `hoverClass` | `string` | `''` | 按压态类名，不传用内置按压反馈 |
| `hoverStartTime` | `number` | `20` | 按住后多久出现按压态（毫秒） |
| `hoverStayTime` | `number` | `150` | 手指松开后按压态保留时间（毫秒） |
| `nativeType` | `'button' \| 'submit' \| 'reset'` | `'button'` | 原生 type 语义（参数保留） |
| `formType` | `'submit' \| 'reset'` | `-` | 与 `nativeType` 同义 |
| `openType` | `string` | `''` | 微信/支付宝小程序开放能力（仅参数保留，见下方注意事项） |

| Events | 说明 | 回调参数 |
|---|---|---|
| `click` | 点击按钮时触发（loading / disabled 下不触发） | `event: UniPointerEvent` |

| Slots | 说明 |
|---|---|
| `default` | 按钮文字（纯文本） |
| `content` | 富内容（图文混排等复杂结构） |
| `icon` | 左侧图标（优先级低于 `icon` 属性） |

> **小程序开放能力说明**：uni-app x 中组件根节点为 `view`，微信/支付宝小程序的 `open-type`（分享、授权、客服等）必须由原生 `<button>` 承载，组件内无法直接透传。需要开放能力时请用外层 `<button open-type="...">` 包裹或自行封装。`openType` 属性仅作参数保留，便于业务层条件编译分发。

### xq-button-group 按钮组

| Props | 类型 | 默认值 | 说明 |
|---|---|---|---|
| `size` | `'large' \| 'normal' \| 'small' \| 'mini'` | `'normal'` | 统一子按钮尺寸 |
| `type` | 同 xq-button `type` | `'default'` | 统一子按钮类型 |
| `disabled` | `boolean` | `false` | 统一禁用子按钮 |

子按钮通过 `inject` 接收组上下文，相邻按钮自动贴合（非 App 端用相邻选择器实现）。

```html
<xq-button-group>
	<xq-button>上一页</xq-button>
	<xq-button>下一页</xq-button>
</xq-button-group>
```

### xq-badge 徽标

按钮、图标右上角的数字/圆点状态标记。API：无默认插槽时按独立徽标展示（不绝对定位）。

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
| `size` | `'normal' \| 'small' \| 'mini'` | `'normal'` | 尺寸，`mini` 整体缩小 |
| `fontSize` | `string \| number` | `''` | 自定义字号 |
| `bgColor` | `string` | `''` | 自定义背景色，优先于 `type` |
| `textColor` | `string` | `''` | 自定义文字颜色 |
| `badgeClass` / `badgeStyle` | `string` | `''` | 追加到徽标节点的类名 / 内联样式 |
| `customClass` / `customStyle` | `string` | `''` | 追加到根节点的类名 / 内联样式 |

Slots：`default`（被标记的内容）、`content`（自定义徽标内容）。

```html
<!-- 默认贴右上角 -->
<xq-badge :value="6"><xq-icon name="shopping_cart" /></xq-badge>
<!-- 左下角 + 中心与角点重合 -->
<xq-badge value="new" position="bottom-left" is-center><xq-button>消息</xq-button></xq-badge>
```

> 徽标凸出角外的可见性需要**祖先链配合**：组件根节点已内置 `overflow: visible`，但 uni-app x 的 view 默认裁切溢出内容（Web 端来自框架基础样式 `uni-app uni-view { overflow: hidden }`）。若包裹徽标的容器贴得很紧（如 flex 行内直接包裹），请在包裹容器上显式加 `overflow: visible`，否则凸出部分会被裁掉；容器有内边距且凸出量落在 padding box 内时无需处理。

### xq-icon 图标

`name` 传内置图标名渲染字体图标（共 250 个，字体随库打包，无需额外引入），传图片地址渲染图片；也可用 `unicode` / 默认插槽注入自定义字体字符，或通过 `registerIcons` / `registerSvgIcons` / `registerIconFont` 接入外部图标（码点、SVG 源码、iconfont 字体包）后按名使用。

| Props | 类型 | 默认值 | 说明 |
|---|---|---|---|
| `name` | `string` | `''` | 内置图标名、外部注册图标名，或图片地址（含 `/` 或以 `data:` 开头时渲染为图片） |
| `unicode` | `string` | `''` | 字体图标的 unicode 字符，优先于 `name` 的码点表查找 |
| `customPrefix` | `string` | `''` | 自定义字体图标库的字体族名，覆盖内置字体 |
| `fontFamily` | `string` | `''` | 字体族名（`customPrefix` 别名，兼容旧用法） |
| `type` | `'default' \| 'primary' \| 'success' \| 'warning' \| 'error' \| 'info'` | `'default'` | 主题色类型 |
| `color` | `string` | `''` | 自定义颜色，可传主题色名或色值，优先于 `type` |
| `size` | `string \| number` | `'inherit'` | 字号，`inherit` 表示跟随父级 |
| `bold` | `boolean` | `false` | 加粗 |
| `top` | `string \| number` | `0` | 垂直微调 |
| `width` / `height` | `string \| number` | `''` | 图片宽高，不传时回退到 `size` |
| `imgMode` | `string` | `'widthFix'` | 图片裁剪模式 |

Events：`click`、`touchstart`。Slots：`default`（自定义字体图标的 unicode 字符）。

图标名清单：`import { iconNames, iconCodes, getIconCode } from '@/uni_modules/xq-ui'`；含外部注册的动态清单用 `getAllIconNames()`。

外部图标注册（运行时把第三方 iconfont 字符或新增码点注册进组件库，注册后 `xq-icon` 按 name 直接渲染，无需逐处传 `customPrefix`）：

```ts
import { registerIcons } from '@/uni_modules/xq-ui'

// 第三方 iconfont：fontFamily 传你的字体族名（需自行加载 @font-face）
registerIcons([
	{ name: 'level-high', unicode: '\ue943', fontFamily: 'my-iconfont' },
	{ name: 'level-low', unicode: '\ue944', fontFamily: 'my-iconfont' },
])
// 批量同族字体可把 fontFamily 提到 options
registerIcons([{ name: 'vip', unicode: '\ue60a' }], { fontFamily: 'my-iconfont' })
// 不传 fontFamily 时回退内置图标字体（可给内置字形起业务别名）
registerIcons([{ name: 'check-all', unicode: '\ue877' }])
```

注册项可覆盖同名内置图标；`resetIcons()` 清空逐个登记（内置码点表不受影响）。

#### registerSvgIcons：外部 SVG 图标

iconfont.cn「SVG 下载」产物（或任意 SVG 源码）运行时接入。非 Web 平台不支持内联 `<svg>`，库会把 SVG 转成 Data URL 交给 `image` 渲染，并重写填充色使 `color` / `type` / 暗黑模式生效：

```ts
import { registerSvgIcons } from '@/uni_modules/xq-ui'

registerSvgIcons([
	// 完整 <svg> 源码或仅 <path/> 片段均可；缺 xmlns/viewBox 自动补全
	{ name: 'svg-heart', svg: '<svg viewBox="0 0 1024 1024"><path d="..." /></svg>' },
	{ name: 'svg-star', svg: '<path d="..."/>' },
], { customizableColors: ['currentColor', '#000'] }) // 可选：哪些填充色视为「跟随文字颜色」
```

颜色规则：填充为 `currentColor` / `#000` / `#000000` / `black`（或全文未声明填充）时跟随 `color` / `type` / 暗黑主题；其它固定色保留原样。已注册的 SVG 用 `getSvgIconDataUrl(name, color)` 可单独取 Data URL。

#### registerIconFont：iconfont 字体包整体接入

iconfont.cn「Font class 下载」产物（`iconfont.ttf` + `iconfont.css` 码点表）一次性接入，自动注入 `@font-face`（字体族名由库统一管理），返回字体族名：

```ts
import { registerIconFont } from '@/uni_modules/xq-ui'

const family = registerIconFont({
	src: '/static/iconfont.ttf', // 字体文件放 static 目录（或网络地址）
	codes: { 'if-rocket': 'e651', 'if-sun': 'e712' }, // 来自下载产物 iconfont.css，支持 e651 / \ue651 / &#xe651; 三种写法
	// fontFamily: 'my-iconfont', // 可选：不传自动生成 xq-icon-font-N
	// format: 'truetype', // 可选：按扩展名自动推断
})
```

平台说明：Web 与小程序端自动注入样式；App 端无 DOM，需把 `getIconFontFaceCss()` 返回的样式写入 `App.uvue` 的全局 style。`getIconFonts()` 可查询已接入的全部字体包。

解析优先级：SVG > 字体包 / 逐个登记码点 > 内置码点；后注册者覆盖同名图标。`resetIconRegistry()` 清空全部外部注册（SVG、字体包、@font-face）。

> 图标字体由 [Material Symbols Rounded](https://fonts.google.com/icons)（Apache License 2.0）实例化并裁剪为 250 个图标子集，字体文件位于 `static/font/xq-icons.ttf`，`@font-face` 注册见 `theme/index.scss`。

### xq-tag 标签

API：六种类型（`danger` 为 `error` 别名）、四档尺寸、四种形状，`effect` 三主题，自定义颜色与禁用。

| Props | 类型 | 默认值 | 说明 |
|---|---|---|---|
| `text` | `string \| number` | `''` | 标签文本（default 插槽可替代） |
| `type` | `'default' \| 'primary' \| 'success' \| 'warning' \| 'error' \| 'danger' \| 'info'` | `'primary'` | 类型色，`danger` 为 `error` 别名 |
| `size` | `'large' \| 'normal' \| 'small' \| 'mini'` | `'normal'` | 尺寸（高 32 / 24 / 20 / 16px） |
| `shape` | `'round' \| 'square' \| 'roundLeft' \| 'roundRight'` | `'round'` | 形状，roundLeft / roundRight 单侧胶囊 |
| `effect` | `'light' \| 'dark' \| 'plain'` | `'light'` | 主题：浅色底 / 实底反白 / 白底描边 |
| `plain` | `boolean` | `false` | 镂空，等价 `effect="plain"`；显式 effect 优先 |
| `hairline` | `boolean` | `true` | 是否描边 |
| `closeable` | `boolean` | `false` | 显示关闭按钮 |
| `color` | `string` | `''` | 自定义主色作背景与描边，深色底配 `textColor` |
| `bgColor` / `borderColor` / `textColor` | `string` | `''` | 自定义背景 / 边框 / 文字色，bgColor 优先于 color |
| `fontSize` | `string \| number` | `''` | 文字字号 |
| `bold` | `boolean` | `false` | 文字加粗 |
| `borderRadius` | `string \| number` | `''` | 自定义圆角，优先于 shape |
| `disabled` | `boolean` | `false` | 禁用：置灰且不派发 click / close |
| `customClass` / `customStyle` | `string` | `''` | 追加到根节点 |

Events：`click`、`close`（disabled 时不派发；close 带 `.stop`）。Slots：`default`。

### xq-divider 分割线

| Props | 类型 | 默认值 | 说明 |
|---|---|---|---|
| `text` | `string` | `''` | 分割线文本 |
| `contentPosition` | `'left' \| 'center' \| 'right'` | `'center'` | 文本位置 |
| `dashed` | `boolean` | `false` | 虚线 |
| `lineColor` / `textColor` | `string` | `''` | 颜色，可传主题色名或色值 |
| `textSize` | `string \| number` | `'inherit'` | 文本字号 |

Slots：`default`。

### xq-cell 单元格 / xq-cell-group 单元格分组

| xq-cell Props | 类型 | 默认值 | 说明 |
|---|---|---|---|
| `title` / `label` / `value` | `string` | `''` | 标题、描述、右侧内容 |
| `icon` | `string` | `''` | 左侧图标图片地址 |
| `isLink` | `boolean` | `false` | 显示箭头并响应点击 |
| `arrow` | `'right' \| 'left' \| 'up' \| 'down'` | `'right'` | 箭头方向 |
| `border` | `boolean` | `true` | 下边框 |
| `center` | `boolean` | `false` | 垂直居中 |
| `required` | `boolean` | `false` | 必填星号 |
| `clickable` | `boolean` | `false` | 可点击 |

Events：`click`。Slots：`icon`、`title`、`label`、`value`。

`xq-cell-group` Props：`title`（分组标题）、`border`（底部分隔条）。

### xq-input 输入框

单行输入框。多行文本请用独立的 [`xq-textarea`](#xq-textarea-文本域)，不通过 `type="textarea"` 切换。

| Props | 类型 | 默认值 | 说明 |
|---|---|---|---|
| `modelValue` | `string` | `''` | 输入内容（v-model） |
| `type` | `'text' \| 'number' \| 'digit' \| 'tel' \| 'idcard' \| 'email' \| 'url' \| 'nickname' \| 'search' \| 'none'` | `'text'` | 键盘类型 |
| `password` | `boolean` | `false` | 密码框（固定密文） |
| `showPassword` | `boolean` | `false` | 密码框并显示明文 / 密文切换图标 |
| `placeholder` | `string` | `''` | 占位文字 |
| `placeholderClass` / `placeholderStyle` | `string` | `'xq-input__placeholder'` / `''` | 占位样式 |
| `disabled` | `boolean` | `false` | 禁用：灰底、文字变淡 |
| `readonly` | `boolean` | `false` | 只读：不可编辑但保持正常外观（原生无 readonly，用 disabled 降级实现） |
| `maxlength` | `number` | `-1` | 最大长度，`-1` 不限制 |
| `focus` | `boolean` | `false` | 自动聚焦 |
| `confirmType` | `'send' \| 'search' \| 'next' \| 'go' \| 'done'` | `'done'` | 键盘右下角按钮文字 |
| `confirmHold` / `adjustPosition` / `holdKeyboard` | `boolean` | `false` / `true` / `false` | 透传原生键盘行为 |
| `cursorSpacing` / `cursorColor` | `number` / `string` | `0` / `''` | 光标与键盘距离 / 光标颜色 |
| `clearable` | `boolean` | `false` | 显示清空按钮，有值且可编辑时出现 |
| `clearIcon` | `string` | `'close-circle'` | 自定义清除图标：内置图标名或图片地址 |
| `showWordLimit` | `boolean` | `false` | 显示字数统计，需同时设 `maxlength > 0` |
| `wordLimitPosition` | `'inside' \| 'outside'` | `'inside'` | 字数统计位置 |
| `formatter` / `parser` | `((value: string) => string) \| null` | `null` | 格式化展示值 / 还原真实值；仅 `type` 为 `text` 生效，v-model 始终是真实值 |
| `prefix` / `suffix` | `string` | `''` | 左 / 右侧文字 |
| `prefixIcon` / `suffixIcon` | `string` | `''` | 左 / 右侧图标 |
| `size` | `'small' \| 'normal' \| 'large'` | `'normal'` | 尺寸（高 32 / 40 / 48px） |
| `border` | `'surround' \| 'bottom' \| 'none'` | `'surround'` | 边框样式 |
| `align` | `'left' \| 'center' \| 'right'` | `'left'` | 文字对齐 |
| `height` | `string \| number` | `''` | 输入框高度，不传按 `size` |
| `iconColor` | `string` | `''` | 图标与前后缀文字颜色 |
| `inputStyle` | `string` | `''` | 输入框内联样式 |
| `inputId` | `string` | `''` | 输入框 id |
| `customClass` / `customStyle` | `string` | `''` | 追加到根节点 |

Events：`update:modelValue`、`input`（parser 之后的值）、`change`（失焦 / 回车且值变化时）、`focus`、`blur`、`confirm`、`clear`、`keyboardheightchange`。

Slots：`prefix`、`suffix`（替代 `prefix` / `suffixIcon`）、`prepend`、`append`（复合型输入框，边框外贴合）、`clearIcon`、`passwordIcon`（作用域 `{ visible }`）。

Expose：`focus()`、`blur()`、`clear()`、`isFocused`。

```html
<xq-input v-model="keyword" prefix-icon="search" clearable placeholder="搜索" />
<!-- 密码显隐 -->
<xq-input v-model="pwd" show-password placeholder="请输入密码" />
<!-- 复合型 -->
<xq-input v-model="url" placeholder="请输入网址">
  <template #prepend><text>Https://</text></template>
  <template #append><text>.com</text></template>
</xq-input>
<!-- 千分位：v-model 拿到真实值 -->
<xq-input v-model="amount" :formatter="thousands" :parser="unThousands" />
```

> `readonly` 是降级实现：uni-app x 的原生 `input` 没有 `readonly`，组件用 `disabled` 阻止编辑，但不加灰底与文字淡化，视觉上与可编辑状态一致。

### xq-textarea 文本域

多行文本输入，是独立于 `xq-input` 的单独组件。

| Props | 类型 | 默认值 | 说明 |
|---|---|---|---|
| `modelValue` | `string` | `''` | 输入内容（v-model） |
| `placeholder` | `string` | `''` | 占位文字 |
| `placeholderClass` / `placeholderStyle` | `string` | `'xq-textarea__placeholder'` / `''` | 占位样式 |
| `height` | `string \| number` | `80` | 固定高度；`autoHeight` / `autosize` 生效时失效 |
| `autosize` | `boolean \| { minRows?: number; maxRows?: number }` | `false` | 自适应高度：`true` 随内容增高；对象在行数上下限间自适应，超出 `maxRows` 内部滚动。优先于 `autoHeight` |
| `autoHeight` | `boolean` | `false` | 随内容自动增高，等价 `autosize=true` |
| `maxlength` | `number` | `-1` | 最大长度，`-1` 不限制 |
| `count` | `boolean` | `false` | 右下角显示字数统计 |
| `showWordLimit` | `boolean` | `false` | 显示字数统计，与 `count` 任一为真即显示 |
| `wordLimitPosition` | `'inside' \| 'outside'` | `'outside'` | 字数统计位置：`outside` 输入框下方另起一行（默认）；`inside` 悬浮在输入框内右下角（不占位、不挡输入） |
| `clearable` | `boolean` | `false` | 显示清空按钮：位于输入框右上角、滚动条左侧 |
| `clearIcon` | `string` | `'close-circle'` | 自定义清除图标 |
| `disabled` | `boolean` | `false` | 禁用：灰底、文字变淡 |
| `readonly` | `boolean` | `false` | 只读：不可编辑但保持正常外观（降级实现同 `xq-input`） |
| `focus` | `boolean` | `false` | 自动聚焦 |
| `confirmType` | `'return' \| 'send' \| 'search' \| 'next' \| 'go' \| 'done'` | `'return'` | 键盘右下角按钮文字（Android 系统限制仅换行） |
| `confirmHold` / `adjustPosition` / `holdKeyboard` | `boolean` | `false` / `true` / `false` | 透传原生键盘行为 |
| `cursorSpacing` / `cursorColor` | `number` / `string` | `0` / `''` | 光标与键盘距离 / 光标颜色 |
| `showConfirmBar` | `boolean` | `true` | 是否显示键盘上方「完成」按钮栏（iOS） |
| `disableDefaultPadding` | `boolean` | `false` | 去掉 iOS 默认内边距 |
| `border` | `'surround' \| 'bottom' \| 'none'` | `'surround'` | 边框样式 |
| `iconColor` | `string` | `''` | 清除图标颜色 |
| `inputId` | `string` | `''` | 输入框 id |
| `customClass` / `customStyle` | `string` | `''` | 追加到根节点 |

Events：`update:modelValue`、`input`、`change`（失焦 / 回车且值变化时）、`focus`、`blur`、`confirm`、`linechange`、`clear`、`keyboardheightchange`。

Slots：`clearIcon`。Expose：`focus()`、`blur()`、`clear()`、`isFocused`。

```html
<xq-textarea v-model="remark" :maxlength="200" show-word-limit placeholder="请输入备注" />
<!-- 2 ~ 4 行自适应 -->
<xq-textarea v-model="bio" :autosize="{ minRows: 2, maxRows: 4 }" clearable />
```

> `maxRows` 的实现方式：设置 `maxRows` 时会关闭原生 `auto-height`，改由 `@linechange` 上报的内容高度驱动一个受控高度，
> 夹在 `minRows × 21px` 与 `maxRows × 21px` 之间。这是因为原生 `auto-height` 在 Web 端会把内部 `textarea` 的 `overflow-y`
> 强制为 `hidden`，配合 `max-height` 只会裁切内容而不会滚动。
>
> 行高按 14px 字号 × 1.5 估算（每行 21px）。若通过 `customStyle` 改了字号，请改用 `height` 固定高度。

### xq-rate 评分

星级评分，

| Props | 类型 | 默认值 | 说明 |
|---|---|---|---|
| `modelValue` | `number` | `0` | 当前分值（v-model）；传负数表示不使用双向绑定，回退到 `current` |
| `current` | `number` | `0` | 未使用 v-model 时的初始分值 |
| `max` / `count` | `number \| string` | `0` / `5` | 星星总数，`max` 大于 0 时优先 |
| `size` | `'small' \| 'normal' \| 'large' \| number` | `'normal'` | 星星尺寸：预设 14 / 18 / 24px，或传具体数值 |
| `gutter` | `number \| string` | `5` | 星星之间的间距 |
| `disabled` | `boolean` | `false` | 只读展示，不响应点击，未选中色可单独配置 |
| `allowHalf` | `boolean` | `false` | 允许半选 |
| `lowThreshold` / `highThreshold` | `number` | `2` / `4` | 分段界限值：`<= low` 取第一段，`>= high` 取第三段，其余第二段 |
| `colors` | `string[]` | `null` | 分段选中色：长度 3 按阈值分段；长度等于星数时逐颗取色；其它长度取首项 |
| `activeColor` / `voidColor` | `string` | `''` | 选中色（默认主题 warning）/ 未选中色（默认 `#c6d1de`） |
| `inactiveColor` / `disabledVoidColor` | `string` | `''` | `voidColor` 的别名 / 禁用时的未选中色 |
| `icons` | `string[]` | `null` | 分段选中图标，分段规则同 `colors` |
| `activeIcon` / `voidIcon` | `string` | `''` | 选中 / 未选中图标名（默认 `star`），也支持图片地址 |
| `inactiveIcon` / `disabledVoidIcon` | `string` | `''` | `voidIcon` 的别名 / 禁用时的未选中图标 |
| `customPrefix` | `string` | `''` | 自定义图标字体的字体族名 |
| `showText` | `boolean` | `false` | 显示辅助文字 |
| `texts` | `string[]` | `[]` | 辅助文字数组，下标对应分值 |
| `showScore` | `boolean` | `false` | 显示当前分值 |
| `scoreTemplate` | `string` | `'{value}'` | 分值模板，`{value}` 替换为当前分值 |
| `textColor` | `string` | `''` | 辅助文字颜色 |
| `clearable` | `boolean` | `false` | 再次点击相同分值清零 |
| `minCount` | `number \| string` | `0` | 最少选中的星数，低于该值不生效 |
| `customClass` / `customStyle` | `string` | `''` | 追加到根节点 |

Events：`update:modelValue`、`change`（点击或触摸松手后触发，参数为当前分值）。

Expose：`setCurrentValue(value)`（仅改组件内分值，不派发事件）、`resetCurrentValue()`。

```html
<xq-rate v-model="score" show-score />
<!-- 半选 + 辅助文字 -->
<xq-rate v-model="score" allow-half show-text :texts="['极差', '失望', '一般', '满意', '惊喜']" />
<!-- 分段颜色：低 / 中 / 高 -->
<xq-rate v-model="score" :colors="['#909399', '#ff9f1a', '#18b668']" />
<!-- 换成心形图标 -->
<xq-rate v-model="score" void-icon="heart" />
```

> 评分支持点击与触摸拖动两种交互：拖动过程中只更新分值，松手后才派发一次 `change`。
>
> 内置图标字体只有一个描边 `star`，没有实心星。选中与未选中靠颜色区分；需要实心星时，用 `customPrefix` 指定自定义图标字体并传入对应图标名，或给 `voidIcon` / `activeIcon` 传图片地址。
>
> 半颗星通过「底层未选中图标 + 覆盖层裁剪填充」实现，不依赖额外的实心图标资源。

### xq-input-otp 一次性密码输入框

内部由一个隐藏的原生 `input` 承接输入（键盘、删除、粘贴全部走原生行为），格子只是值与光标的展示层。

| Props | 类型 | 默认值 | 说明 |
|---|---|---|---|
| `modelValue` | `string \| number` | `''` | 当前值（v-model），组件输出字符串 |
| `length` | `number` | `6` | 输入位数 |
| `validator` | `(value: string) => boolean` | `null` | 单字符校验，返回 false 的字符不进入值 |
| `inputmode` | `'text' \| 'numeric' \| 'decimal' \| 'tel'` | `'numeric'` | 键盘类型，映射 uni input 的 `type`（numeric → number、decimal → digit） |
| `type` | `'outlined' \| 'filled' \| 'underlined'` | `'outlined'` | 外观类型 |
| `size` | `'large' \| 'default' \| 'small'` | `'default'` | 尺寸，格子 44 / 36 / 32px |
| `mask` | `boolean` | `false` | 密码模式，显示为圆点 |
| `disabled` | `boolean` | `false` | 禁用：置灰且不可交互 |
| `readonly` | `boolean` | `false` | 只读：保持外观不可输入（降级实现同 `xq-input`） |
| `separator` | `string` | `''` | 相邻格子之间的分隔符，空串不渲染 |
| `customClass` / `customStyle` | `string` | `''` | 追加到根节点 |

Events：`update:modelValue`、`change`（失焦且值变化时触发）、`finish`（填满时触发）、`focus`、`blur`。

Expose：`focus()`、`blur()`、`isFocused`。

```html
<xq-input-otp v-model="code" @finish="submit" />
<!-- 4 位纯字母，全键盘 -->
<xq-input-otp v-model="code" :length="4" :validator="onlyLetter" inputmode="text" />
<!-- 填充外观 + 密码模式 + 分隔符 -->
<xq-input-otp v-model="code" type="filled" mask separator="-" />
```

> `separator` 在 uni-app x 下降级为字符串 prop；`validate-event` / `id` / `aria-label` 未纳入。
> 聚焦方式：点击格子区域，或通过 ref 调用 `focus()`。

## 组件 API 速查（自动生成）

> 本节由 `scripts/gen-readme-components.mjs` 从 `common/docs.ts` 自动生成，
> 与文档站共用单一数据源；手工维护请改 `common/docs.ts` 后重跑该脚本。

### xq-color-picker 颜色选择器

颜色选择器：点击色块弹出颜色面板，支持饱和度/明度面板、色相与透明度滑块、预定义颜色、清空与多格式（hex / rgb / hsl / hsv 及带 alpha 变体）输出。

| Props | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `modelValue` | `string` | `''` | 当前颜色（v-model），支持 hex / rgba / hsl / hsv 等格式字符串，空串表示未选 |
| `disabled` | `boolean` | `false` | 禁用 |
| `clearable` | `boolean` | `true` | 有值时显示清空按钮 |
| `size` | `small \| normal \| large` | `normal` | 触发色块尺寸 |
| `showAlpha` | `boolean` | `false` | 是否支持透明度选择（面板显示 alpha 滑块） |
| `colorFormat` | `hex \| hexa \| rgb \| rgba \| hsl \| hsla \| hsv \| hsva` | `''` | 写入 v-model 的颜色格式；留空按绑定值原始形态回写 |
| `predefine` | `string[]` | `[]` | 预定义颜色，点击后立即应用并提交 |
| `popperClass` | `string` | `''` | 下拉面板追加的类名 |
| `popperStyle` | `string` | `''` | 下拉面板自定义样式 |
| `zIndex` | `number` | `1091` | 弹层 z-index |
| `customClass / customStyle` | `string` | `''` | 追加到根节点 |

| Events | 回调参数 | 说明 |
| --- | --- | --- |
| `update:modelValue` | `(value: string) => void` | 颜色变化（拖动结束 / 点选预定义色 / 清空） |
| `change` | `(value: string) => void` | 绑定值变化后的最新值 |
| `active-change` | `(value: string) => void` | 面板中当前显示颜色变化（拖动过程中实时触发） |
| `open / close` | `() => void` | 面板打开 / 关闭 |
| `clear` | `() => void` | 点击清空按钮 |

| Expose | 签名 | 说明 |
| --- | --- | --- |
| `show()` | `() => void` | 手动打开颜色面板 |
| `hide()` | `() => void` | 手动关闭颜色面板 |

### xq-color-picker-panel 颜色面板

颜色面板（ColorPicker 的核心组件）：饱和度/明度选区 + 色相滑块 + 可选透明度滑块 + 预定义颜色，可内联嵌入页面直接使用。

| Props | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `modelValue` | `string` | `''` | 当前颜色（v-model），支持 hex / rgba / hsl / hsv 等格式字符串 |
| `showAlpha` | `boolean` | `false` | 是否显示透明度滑块 |
| `colorFormat` | `hex \| hexa \| rgb \| rgba \| hsl \| hsla \| hsv \| hsva` | `''` | 写入 v-model 的颜色格式；留空按绑定值原始形态回写 |
| `predefine` | `string[]` | `[]` | 预定义颜色，点击后立即应用并提交 |
| `disabled` | `boolean` | `false` | 禁用 |
| `border` | `boolean` | `true` | 面板是否带边框与背景（嵌入弹层时传 false） |
| `customClass / customStyle` | `string` | `''` | 追加到根节点 |

| Events | 回调参数 | 说明 |
| --- | --- | --- |
| `update:modelValue` | `(value: string) => void` | 颜色提交（拖动结束 / 点选预定义色） |
| `change` | `(value: string) => void` | 绑定值变化后的最新值 |
| `active-change` | `(value: string) => void` | 当前显示颜色变化（拖动过程中实时触发） |

### xq-color color

一套统一的调色板：每个色族给出「主色 / 深 / 禁用 / 淡」四档，全部以 CSS 变量发布，组件内部统一引用，切换主题或暗黑模式时自动跟随。

| Props | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `--xq-color-primary` | `color` | `#4080ff` | 主题色，主按钮、选中态、链接 |
| `--xq-color-primary-dark` | `color` | `#2d63cc` | 主题色（深），按下态、强调文字 |
| `--xq-color-primary-disabled` | `color` | `#a0c4ff` | 主题色（禁用），不可用按钮 |
| `--xq-color-primary-light` | `color` | `#eaf2ff` | 主题色（淡），浅色背景、标签底 |
| `--xq-color-error` | `color` | `#fa5151` | 错误色，删除、危险操作 |
| `--xq-color-error-dark` | `color` | `#c84141` | 错误色（深） |
| `--xq-color-error-disabled` | `color` | `#fba8a8` | 错误色（禁用） |
| `--xq-color-error-light` | `color` | `#feecec` | 错误色（淡），错误提示底 |
| `--xq-color-warning` | `color` | `#ff9f1a` | 警告色，需要注意的操作 |
| `--xq-color-warning-dark` | `color` | `#cc7f15` | 警告色（深） |
| `--xq-color-warning-disabled` | `color` | `#ffcf8d` | 警告色（禁用） |
| `--xq-color-warning-light` | `color` | `#fff4e5` | 警告色（淡），警告提示底 |
| `--xq-color-info` | `color` | `#909399` | 信息色，辅助说明、次要图标 |
| `--xq-color-info-dark` | `color` | `#73767a` | 信息色（深） |
| `--xq-color-info-disabled` | `color` | `#c8c9cc` | 信息色（禁用） |
| `--xq-color-info-light` | `color` | `#f4f4f5` | 信息色（淡），中性背景 |
| `--xq-color-success` | `color` | `#18b668` | 成功色，完成、通过 |
| `--xq-color-success-dark` | `color` | `#129252` | 成功色（深） |
| `--xq-color-success-disabled` | `color` | `#8fd9b4` | 成功色（禁用） |
| `--xq-color-success-light` | `color` | `#e6f8ee` | 成功色（淡），成功提示底 |

### xq-number-box 步进器

步进器 / 数字输入框：点击加减按钮或手动输入数值。支持步长、严格步进、精度、整数模式、长按连续加减、controls 开关与颜色定制。

| Props | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `modelValue` | `number` | `1` | 当前数值（v-model） |
| `min` | `number` | `1` | 最小值 |
| `max` | `number` | `99999` | 最大值 |
| `step` | `number` | `1` | 每次增减的步长；<=0 按 1 处理 |
| `stepStrictly` | `boolean` | `false` | 严格步进：值只能为 step 的倍数 |
| `precision` | `number` | `-1` | 数值精度（小数位）；-1 取 step 小数位；不能小于 step 的小数位数 |
| `integer` | `boolean` | `false` | 只允许整数：键盘为数字键，输入过程实时拦截小数点与负号 |
| `disabled` | `boolean` | `false` | 整体禁用（按钮与输入框） |
| `disabledInput` | `boolean` | `false` | 只禁止输入框手动输入，按钮仍可用 |
| `controls` | `boolean` | `true` | 是否显示加减按钮 |
| `longPress` | `boolean` | `true` | 长按连续加减；依赖触摸事件，桌面浏览器不生效，每次点击加减一步 |
| `pressTime` | `number` | `250` | 长按连续加减的触发间隔（ms） |
| `size` | `normal \| small` | `normal` | 尺寸 |
| `valueWidth` | `number` | `44` | 中间数值区宽度（px） |
| `placeholder` | `string` | `''` | 输入框占位文字 |
| `align` | `left \| center \| right` | `center` | 输入文字对齐方式 |
| `bgColor` | `string` | `''` | 按钮与输入框背景颜色 |
| `color` | `string` | `''` | 文字颜色 |
| `valueOnClear` | `number` | `-1` | 清空输入失焦后恢复的值；小于 min 时恢复为修改前的值 |
| `cursorSpacing` | `number` | `100` | 光标与键盘的距离 |
| `customClass / customStyle` | `string` | `''` | 追加到根节点 |

| Events | 回调参数 | 说明 |
| --- | --- | --- |
| `update:modelValue` | `(value: number) => void` | 数值变化 |
| `change` | `(value: number) => void` | 按钮加减或输入提交后的值 |
| `blur` | `(value: number) => void` | 输入框失焦（回传整理后的值） |
| `focus` | `() => void` | 输入框获得焦点 |
| `minus` | `() => void` | 点击减少按钮 |
| `plus` | `() => void` | 点击增加按钮 |
| `overlimit` | `(type: 'minus' \| 'plus') => void` | 到达边界仍继续点击（该次不更新） |

### xq-empty 空状态

空状态占位：15 种预设场景图标（mode），支持自定义图片（image / src 双命名）、颜色与尺寸自定义、描述信息、show 显隐与 marginTop 间距，bottom / default 插槽放操作按钮。

| Props | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `show` | `boolean` | `true` | 是否显示组件；false 时整个组件不渲染 |
| `mode` | `XqEmptyMode \| ''` | `'data'` | 预设场景：car / page / search / address / wifi / order / coupon / favor / permission / history / news / message / list / data；network 为 xq 兼容（wifi 图标 + 红色）；空串纯文字模式 |
| `image` | `string` | `''` | 自定义图片地址（含 / 或 base64），优先于 mode |
| `src` | `string` | `''` | 自定义图片地址，优先于 image |
| `text` | `string` | `''` | 主文案；留空回落到 mode 对应内置多语言文案 |
| `description` | `string` | `''` | 描述信息，展示在主文案下方 |
| `color` | `string` | `''` | 主文案颜色，可传主题色名（primary 等）或任意色值 |
| `type` | `default \| primary \| success \| warning \| error \| info` | `'default'` | 文字 / 图标主题色类型，color / iconColor 未传时生效 |
| `iconColor` | `string` | `''` | 图标颜色，可传主题色名或任意色值 |
| `iconSize` | `string \| number` | `60` | 图标大小，数字按全局单位补 px |
| `imgWidth` | `string \| number` | `''` | 图片宽度；默认取 imageSize |
| `imgHeight` | `string \| number` | `''` | 图片高度；默认 auto 按图片比例 |
| `imageSize` | `string \| number` | `''` | 图片尺寸（宽度），imgWidth 未传时生效 |
| `fontSize` | `string \| number` | `14` | 文字大小，数字按全局单位补 px |
| `marginTop` | `string \| number` | `0` | 组件距离上一个元素的距离，数字按全局单位补 px |
| `customClass` | `string` | `''` | 追加到根节点的类名 |
| `customStyle` | `string` | `''` | 追加到根节点的内联样式 |

| Slots | 参数 | 说明 |
| --- | --- | --- |
| `image` | `—` | 替换图标 / 图片区域 |
| `description` | `—` | 替换描述区域 |
| `bottom` | `—` | 底部内容，优先于 default |
| `default` | `—` | 底部内容，bottom 未传时生效 |

### xq-popup 弹出层

弹出层容器，只提供容器本身，内部内容由使用方自定义。支持 top / bottom / left / right / center 五个弹出方向，mode=inline 时直接嵌入页面流（无遮罩、无定位、无手势）。通过 v-model:show 控制显隐，带进场 / 退场过渡，可配置遮罩、圆角、背景色、关闭图标、安全区适配、过渡时长与居中缩放，并支持下拉关闭、关闭前拦截（before-close）与受控关闭（popup=false）。抽屉形态（left/right）提供 EP 式 title 标题头与 size 尺寸档位语义。保留 position / maskClosable / round / maxHeight 兼容别名。

| Props | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `show` | `boolean` | `false` | 是否显示（v-model:show） |
| `mode` | `top \| bottom \| left \| right \| center \| inline` | `bottom` | 弹出方向；inline 不进浮层、直接作为普通内容嵌入页面流 |
| `position` | `bottom \| top \| left \| right \| center` | `bottom` | mode 的兼容别名（不含 inline）；显式传值时优先于 mode。@deprecated 请改用 `mode` |
| `mask` | `boolean` | `true` | 是否显示遮罩 |
| `maskCloseAble` | `boolean` | `true` | 点击遮罩是否关闭 |
| `maskClosable` | `boolean` | `true` | maskCloseAble 的兼容别名，任一为 false 即不关闭。@deprecated |
| `length` | `string \| number` | `auto` | 抽屉宽度（mode=left\|right）或高度（mode=top\|bottom）；数字按 px，支持 auto / 百分比 |
| `width` | `string` | `''` | 弹窗宽度；设置后优先于 length（center 默认按内容宽度） |
| `height` | `string` | `''` | 弹窗高度；设置后优先于 length（center 默认 auto，由内容撑开） |
| `size` | `'' \| 'small' \| 'normal' \| 'large'` | `normal` | EP 式抽屉尺寸档位：small 25% / normal 50% / large 75%，仅 mode=left\|right 生效；width / length 显式传值时优先 |
| `title` | `string` | `''` | 标题文本；留空且无 title 插槽时不渲染标题头。渲染时 closeable 的关闭图标移入标题行内（不再绝对定位压在内容上） |
| `zoom` | `boolean` | `true` | 是否开启缩放动画，只在 mode=center 时有效 |
| `safeAreaInsetBottom` | `boolean` | `true` | 底部安全区适配：mode=bottom\|left\|right 且安全区高度 > 0 时加 padding-bottom |
| `safeAreaInsetTop` | `boolean` | `true` | 顶部安全区适配：mode=top\|left\|right 时加 padding-top 避让状态栏（取 statusBarHeight） |
| `borderRadius` | `string \| number` | `0` | 圆角值，数字按 px；只加在朝向屏幕内侧的边；大于 0 时加 overflow:hidden 裁角 |
| `round` | `boolean` | `true` | borderRadius 的兼容开关：true 取 12，false 取 0；显式 borderRadius 优先。默认 true 是为兼容旧版视觉，新用法请用 `border-radius`（默认 0） |
| `zIndex` | `string \| number` | `10075` | 弹窗层级；留空走全局 zIndex.popup |
| `closeable` | `boolean` | `false` | 是否显示关闭图标 |
| `closeIcon` | `string` | `close` | 关闭图标名称（xq-icon 内置图标名或图片地址） |
| `closeIconPosition` | `top-left \| top-right \| bottom-left \| bottom-right` | `top-right` | 关闭图标位置 |
| `closeIconPos` | `top-left \| top-right \| bottom-left \| bottom-right` | `top-right` | closeIconPosition 的别名 |
| `closeIconColor` | `string` | `''` | 关闭图标颜色，可传主题色名或色值；留空取提示文字色 |
| `closeIconSize` | `string \| number` | `16` | 关闭图标大小，数字按 px |
| `marginTop` | `string \| number` | `0` | 中部弹出时的纵向偏移：正值下移、负值上移；支持 px / 百分比，仅 center 生效 |
| `bgColor` | `string` | `''` | 弹窗背景色；留空走主题变量 --xq-bg-color-white |
| `maskCustomStyle` | `Record<string, string>` | `{}` | 遮罩自定义样式（键统一连字符，如 { "background-color": "rgba(0,0,0,.6)" }） |
| `duration` | `string \| number` | `300` | 过渡时长，单位 ms；0 无过渡 |
| `showDragBar` | `boolean` | `false` | 是否显示顶部拖拽条把手（仅 mode=bottom），同时作为下拉关闭手势的把手；一经渲染恒可下拉关闭 |
| `closeOnSlideDown` | `boolean` | `false` | 是否开启「内容区」下拉关闭（仅 mode=bottom）；不影响把手 |
| `slideDownThreshold` | `number` | `40` | 触发下拉关闭的纵向位移阈值，单位 px（把手与内容区共用） |
| `scrollId` | `string` | `''` | 内容区滚动容器 id；不传视为「已在顶部」，内容区下拉手势会被接管成关闭动作 |
| `beforeClose` | `() => boolean \| Promise<boolean> \| void` | `—` | 关闭前拦截：返回 false 或 Promise<false> 取消本次关闭；只拦截组件内部关闭路径（关闭图标 / 遮罩 / 下拉） |
| `popup` | `boolean` | `true` | true 时关闭由本组件回写 v-model；false 时只派发 close，由父层自行回写（嵌套消费方契约） |
| `maxHeight` | `string \| number` | `''` | 面板最大高度，数字按 px。@deprecated 请改用 `height` |
| `customClass` | `string` | `''` | 追加到弹窗内容节点 |
| `customStyle` | `string` | `''` | 追加到弹窗内容节点 |

| Events | 回调参数 | 说明 |
| --- | --- | --- |
| `update:show` | `(value: boolean) => void` | 显示状态变化（popup=true 时内部关闭会回写 false） |
| `open` | `() => void` | 开始打开（起始态已绘制、终态写入前） |
| `opened` | `() => void` | 打开动画结束 |
| `close` | `() => void` | 开始收起（终态已写回起始值） |
| `closed` | `() => void` | 收起动画结束、节点卸载 |
| `click-mask` | `() => void` | 点击遮罩（无论 maskCloseAble 是否为 true 都派发） |

| Slots | 参数 | 说明 |
| --- | --- | --- |
| `default` | `—` | 弹窗内容 |
| `title` | `—` | 自定义标题头内容；渲染时取代 title 文本（标题头容器仍渲染，closeable 关闭图标依旧在行内右上角） |
| `drag` | `—` | 自定义顶部拖拽条（默认渲染横条把手；仅 show-drag-bar=true 时渲染） |

### xq-form 表单

表单容器 + 表单项：model + prop 路径取值、form 级 / item 级规则合并、blur / change 自动校验、Promise 返回、重置为初始值。校验规则对齐 async-validator（零依赖自研，蒸汽模式可用）。

| Props | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `xq-form model` | `Record<string, any>` | `{}` | 表单数据对象；form-item 按 prop 从这里取值 |
| `xq-form rules` | `Record<string, XqFormItemRule \| XqFormItemRule[]>` | `{}` | 表单级校验规则，key 为 form-item 的 prop |
| `xq-form inline` | `boolean` | `false` | 行内表单模式 |
| `xq-form labelPosition` | `'left' \| 'right' \| 'top'` | `'right'` | 标签位置；left / right 需配合 labelWidth |
| `xq-form labelWidth` | `string \| number` | `''` | 标签宽度，数字按 px；支持 'auto' |
| `xq-form labelSuffix` | `string` | `''` | 标签后缀 |
| `xq-form hideRequiredAsterisk` | `boolean` | `false` | 隐藏必填星号 |
| `xq-form requireAsteriskPosition` | `'left' \| 'right'` | `'left'` | 星号位置 |
| `xq-form showMessage` | `boolean` | `true` | 是否显示校验错误信息 |
| `xq-form inlineMessage` | `boolean` | `false` | 以行内形式展示校验信息 |
| `xq-form statusIcon` | `boolean` | `false` | 在控件旁显示校验结果反馈图标 |
| `xq-form validateOnRuleChange` | `boolean` | `true` | rules 变化后立即校验一次 |
| `xq-form size` | `'' \| 'small' \| 'normal' \| 'large'` | `''` | 表单内所有组件的尺寸，控件自身设置优先 |
| `xq-form disabled` | `boolean` | `false` | 禁用表单内所有组件，控件自身设置优先 |
| `xq-form scrollToError` | `boolean` | `false` | 校验失败时滚动到第一个错误项 |
| `xq-form scrollIntoViewOptions` | `boolean \| Record<string, any>` | `true` | 滚动配置，false 表示不滚动 |
| `xq-form customClass / customStyle` | `string` | `''` | 通用扩展位 |
| `xq-form-item prop` | `string \| string[]` | `''` | model 的键名，支持路径 a.b.0 或 ['a','b','0']；使用 validate / resetFields 时必填 |
| `xq-form-item label` | `string` | `''` | 标签文本 |
| `xq-form-item labelPosition` | `'left' \| 'right' \| 'top' \| ''` | `''` | 单独设置标签位置，空则继承 form |
| `xq-form-item labelWidth` | `string \| number` | `''` | 单独设置标签宽度，支持 'auto'，空则继承 form |
| `xq-form-item required` | `boolean` | `—` | 必填；不设则按规则自动推导 |
| `xq-form-item rules` | `XqFormItemRule \| XqFormItemRule[]` | `[]` | 表单项规则，与 form.rules[prop] 合并（item 在前） |
| `xq-form-item error` | `string` | `''` | 设置后状态变为 error 并显示该信息 |
| `xq-form-item showMessage` | `boolean` | `true` | 是否显示校验错误信息 |
| `xq-form-item inlineMessage` | `boolean` | `false` | 行内显示校验信息 |
| `xq-form-item size` | `'' \| 'small' \| 'normal' \| 'large'` | `''` | 表单项下组件的默认尺寸 |
| `xq-form-item for` | `string` | `''` | 点击标签时让指定 id 的控件聚焦（Web） |
| `xq-form-item validateStatus` | `'' \| 'error' \| 'success' \| 'validating'` | `''` | 手动设置校验状态 |
| `xq-form-item validateEvent` | `boolean` | `true` | 是否随输入事件（blur / change）触发校验 |
| `xq-form-item customClass / customStyle` | `string` | `''` | 通用扩展位 |
| `rule.required` | `boolean` | `false` | 必填 |
| `rule.type` | `string \| number \| integer \| float \| boolean \| array \| object \| date \| url \| email \| hex \| method` | `'string'` | 校验类型 |
| `rule.len / rule.min / rule.max` | `number` | `—` | 长度（string / array）或数值范围；数组需配 type: array |
| `rule.pattern` | `string` | `''` | 正则字符串（内部 new RegExp） |
| `rule.enum` | `(string \| number)[]` | `—` | 值必须在列表内 |
| `rule.whitespace` | `boolean` | `false` | string 类型纯空白视为非法 |
| `rule.message` | `string` | `—` | 错误提示，支持 {label} {min} {max} {len} 占位；不传走内置 i18n |
| `rule.validator` | `(rule, value, callback) => void` | `—` | 自定义校验：出错 callback(new Error(msg)) 或 callback(msg)，通过 callback()；支持异步 |
| `rule.trigger` | `'blur' \| 'change' \| (string[])` | `—` | 触发方式；不传则两种都触发 |
| `rule.first` | `boolean` | `true` | 该规则出错后是否停止后续规则 |

| Events | 回调参数 | 说明 |
| --- | --- | --- |
| `validate` | `(prop: string, isValid: boolean, message: string) => void` | 任一表单项被校验后触发 |
| `xq-form default` | `—` | 多个 xq-form-item |
| `xq-form-item default` | `—` | 表单控件（xq-input / xq-select / xq-radio-group 等，库内表单控件自动接入校验） |
| `xq-form-item label` | `—` | 自定义标签内容 |
| `xq-form-item error` | `{ error: string }` | 自定义错误信息内容 |

| Slots | 参数 | 说明 |
| --- | --- | --- |
| `xq-form default` | `—` | 多个 xq-form-item |
| `xq-form-item default` | `—` | 表单控件（xq-input / xq-select / xq-radio-group 等，库内表单控件自动接入校验） |
| `xq-form-item label` | `—` | 自定义标签内容 |
| `xq-form-item error` | `{ error: string }` | 自定义错误信息内容 |

| Expose | 签名 | 说明 |
| --- | --- | --- |
| `xq-form validate` | `(callback?: (isValid, invalidFields) => void) => Promise<boolean>` | 校验整个表单；invalidFields 为 { prop, message }[] |
| `xq-form validateField` | `(props: string \| string[], callback?) => Promise<boolean>` | 校验指定字段 |
| `xq-form resetFields` | `() => void` | 重置所有字段为初始值并移除校验结果 |
| `xq-form clearValidate` | `(props?: string \| string[]) => void` | 清除校验结果；不传则清全部 |
| `xq-form scrollToField` | `(prop: string) => void` | 滚动到指定字段 |
| `xq-form fields` | `XqFormFieldContext[]` | 所有字段上下文 |
| `xq-form getField` | `(prop: string) => XqFormFieldContext \| null` | 获取字段上下文 |
| `xq-form setInitialValues` | `(values: Record<string, any>) => void` | 设置字段初始值，resetFields 时写回 |
| `xq-form-item validate` | `(trigger?: string, callback?) => Promise<boolean>` | 校验该项；trigger 传 blur / change，空则全量 |
| `xq-form-item resetField` | `() => void` | 重置该项为初始值并移除校验结果 |
| `xq-form-item clearValidate` | `() => void` | 移除该项校验结果 |
| `xq-form-item setInitialValue` | `(value: any) => void` | 设置该项初始值 |
| `xq-form-item validateState` | `'' \| 'error' \| 'success' \| 'validating'` | 当前校验状态 |
| `xq-form-item validateMessage` | `string` | 当前校验消息 |
| `xq-form-item size` | `string` | 表单项尺寸 |

### xq-form-render 配置表单

配置驱动表单：传 schema 数组渲染整张表单。底层复用 xq-form / xq-form-item，校验链路与手写表单完全一致。type 为封闭枚举，枚举外的值渲染红字诊断占位。

| Props | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `schema` | `XqFormSchemaItem[]` | `[]` | 字段配置数组，顺序即渲染顺序 |
| `model` | `Record<string, any>` | `{}` | 表单数据对象（就地变更，与 xq-form 语义一致） |
| `rules` | `XqFormRules` | `{}` | 表单级校验规则，key 为字段路径；与字段的 rules 合并（字段在前） |
| `inline` | `boolean` | `false` | 行内表单模式 |
| `labelPosition` | `'left' \| 'right' \| 'top'` | `'right'` | 标签位置 |
| `labelWidth` | `string \| number` | `''` | 标签宽度，数字按 px；支持 auto |
| `labelSuffix` | `string` | `''` | 标签后缀 |
| `hideRequiredAsterisk` | `boolean` | `false` | 隐藏必填星号 |
| `requireAsteriskPosition` | `'left' \| 'right'` | `'left'` | 星号位置 |
| `showMessage` | `boolean` | `true` | 是否显示校验错误信息 |
| `inlineMessage` | `boolean` | `false` | 行内展示校验信息 |
| `statusIcon` | `boolean` | `false` | 控件旁显示校验反馈图标 |
| `size` | `'' \| 'small' \| 'normal' \| 'large'` | `''` | 表单内组件尺寸 |
| `disabled` | `boolean` | `false` | 禁用表单内所有控件 |
| `scrollToError` | `boolean` | `false` | 校验失败时滚动到第一个错误项 |
| `scrollIntoViewOptions` | `boolean \| Record<string, any>` | `true` | 滚动配置，false 表示不滚动 |
| `customClass / customStyle` | `string` | `''` | 通用扩展位 |
| `item.prop` | `string` | `必填` | 字段路径，支持 a.b.0 |
| `item.type` | `XqFormSchemaType` | `必填` | 控件类型：input / textarea / search / otp / number / slider / rate / switch / radio / checkbox / select / treeSelect / date / time / calendar / picker / upload / slot |
| `item.label` | `string` | `''` | 标签文本 |
| `item.labelPosition` | `'left' \| 'right' \| 'top' \| ''` | `''` | 单独设置标签位置，空则继承表单级 |
| `item.labelWidth` | `string \| number` | `''` | 单独设置标签宽度，空则继承表单级 |
| `item.required` | `boolean` | `false` | 必填（语法糖：生成一条 required 规则；upload / checkbox 自动按 array 校验） |
| `item.requiredMessage` | `string` | `内置文案` | 必填时的错误文案 |
| `item.rules` | `XqFormItemRule \| XqFormItemRule[]` | `[]` | 字段自己的校验规则 |
| `item.placeholder` | `string` | `''` | 占位文字 |
| `item.disabled` | `boolean` | `false` | 是否禁用 |
| `item.visible` | `boolean` | `true` | 是否显示；false 时不渲染该项 |
| `item.clearable` | `boolean` | `false` | 是否可清空（input / select / treeSelect / date / time） |
| `item.options` | `{ value, label, disabled? }[]` | `[]` | 选项：select / radio / checkbox / picker（单列）共用 |
| `item.direction` | `'horizontal' \| 'vertical'` | `radio 横 / checkbox 竖` | radio / checkbox 排列方向 |
| `item.multiple` | `boolean` | `false` | 多选：select / treeSelect |
| `item.data` | `XqTreeNodeData[]` | `[]` | treeSelect 的树形数据 |
| `item.nodeKey / labelKey / childrenKey` | `string` | `'id' / 'label' / 'children'` | treeSelect 的字段名映射 |
| `item.checkStrictly` | `boolean` | `false` | treeSelect 父子勾选互不关联 |
| `item.min / max / step` | `number` | `按控件` | 数值范围与步长：number / slider |
| `item.count` | `number \| string` | `5` | rate 的星数 |
| `item.allowHalf` | `boolean` | `false` | rate 允许半选 |
| `item.maxlength` | `number` | `-1` | 最大长度：input / textarea |
| `item.autoHeight / showCount` | `boolean` | `false` | textarea 自动增高 / 字数统计 |
| `item.password` | `boolean` | `false` | input 密码框 |
| `item.length` | `number` | `6` | otp 位数 |
| `item.actionText` | `string` | `''` | search 右侧按钮文字 |
| `item.dateType` | `XqDatePickerPaneType` | `'date'` | date 的选择类型（daterange 等） |
| `item.format` | `string` | `''` | date 的展示格式 |
| `item.isRange` | `boolean` | `false` | time 范围选择 |
| `item.columns` | `XqPickerOption[][]` | `[]` | picker 各列选项（cascade 需树形 children） |
| `item.pickerMode` | `'selector' \| 'multiSelector' \| 'cascade'` | `'selector'` | picker 模式 |
| `item.fieldNames` | `XqPickerFieldNames` | `默认 text / value / children` | picker 字段名映射 |
| `item.title` | `string` | `''` | picker 弹层标题 |
| `item.defaultIndex` | `number[]` | `[]` | picker 默认选中的下标；有值时自动按值定位，无需传 |
| `item.action` | `string` | `''` | upload 上传地址；空时仅本地预览 |
| `item.accept` | `string` | `''` | upload 接受的文件类型 |
| `item.maxSize` | `number` | `0` | upload 单文件最大体积（字节），0 不限制 |
| `item.limit` | `number` | `0` | upload 最大数量，0 不限制 |
| `item.autoUpload` | `boolean` | `true` | upload 选取后是否立即上传 |
| `item.uploadName` | `string` | `'file'` | upload 文件对应表单字段名 |
| `item.listType` | `'text' \| 'picture-card'` | `'text'` | upload 列表样式 |
| `item.uploadData / uploadHeaders` | `Record<string, string>` | `{}` | upload 附带的表单数据 / 请求头 |

| Events | 回调参数 | 说明 |
| --- | --- | --- |
| `change` | `(payload: { prop, value, item }) => void` | 任一字段值变化（含 picker 确认、upload 文件列表变化、#control 插槽内调用 setValue） |
| `validate` | `(prop: string, isValid: boolean, message: string) => void` | 任一字段被校验后触发 |

| Slots | 参数 | 说明 |
| --- | --- | --- |
| `control` | `{ item, value, setValue }` | type 为 slot 的字段：控件区交给插槽；改值调用 setValue(v) 即回写并触发校验 |
| `default` | `—` | 混写手写 xq-form-item：与 schema 字段共用同一个校验注册表 |

| Expose | 签名 | 说明 |
| --- | --- | --- |
| `validate` | `(callback?) => Promise<boolean>` | 校验整个表单 |
| `validateField` | `(props: string \| string[], callback?) => Promise<boolean>` | 校验指定字段 |
| `resetFields` | `() => void` | 重置所有字段为初始值并移除校验结果 |
| `clearValidate` | `(props?: string \| string[]) => void` | 清除校验结果 |
| `scrollToField` | `(prop: string) => void` | 滚动到指定字段 |
| `fields` | `XqFormRenderField[]` | 归一化后的字段列表（只读） |
| `getValue` | `(prop: string) => any` | 按路径取字段值 |
| `setValue` | `(prop: string, value: any) => void` | 按路径写字段值并触发 change |

### xq-avatar 头像

头像展示，API：图片（src + fit 裁剪）、文字头像（字号随尺寸缩放）、图标兜底（icon）、形状、尺寸、主题色背景与红点。

| Props | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `src` | `string` | `''` | 头像图片地址 |
| `text` | `string` | `''` | 无图片时显示的文字，最多取前两位 |
| `icon` | `string` | `'user'` | 无 src / text / 插槽时的兜底图标（xq-icon 图标名）；传空串禁用 |
| `size` | `mini \| small \| normal \| large \| number` | `normal` | 尺寸，数字按全局单位补全 |
| `shape` | `circle \| square` | `circle` | 形状 |
| `fit` | `scaleToFill \| aspectFit \| aspectFill \| widthFix \| heightFix \| ...` | `aspectFill` | 图片适应方式，同 uni image 的 mode |
| `bgColor` | `string` | `''` | 背景色，支持主题色名（primary 等）与任意色值 |
| `color` | `string` | `''` | 文字/图标颜色；文字头像设置了 bgColor 且未传时默认白色 |
| `dot` | `boolean` | `false` | 右上角红点 |

| Events | 回调参数 | 说明 |
| --- | --- | --- |
| `click` | `(event: UniPointerEvent) => void` | 点击头像 |
| `error` | `(event: UniImageErrorEvent) => void` | 图片加载失败（组件内部已回退为文字 / 图标） |

### xq-avatar-group 头像组

头像组：组内头像重叠排列，可按 max 折叠超出部分为 +N 徽标。

| Props | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `max` | `number` | `0` | 最多展示的头像数量，超出折叠为 +N；0 不限制 |
| `moreBgColor` | `string` | `''` | 折叠徽标背景色，支持主题色名与任意色值 |
| `moreColor` | `string` | `''` | 折叠徽标文字颜色 |

### xq-text 文本

文本展示，主题色 type、mode 格式化（price 价格 / phone 手机号 / name 姓名 / date 日期 / link 链接）、format 加密与日期格式、前后图标、加粗、块状、行数省略、装饰线与行高外边距。

| Props | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `text` | `string \| number` | `''` | 显示的值；price/phone/name/date 模式下为原始值 |
| `type` | `primary \| success \| warning \| error \| info` | `''` | 主题色类型，非空时忽略 color |
| `show` | `boolean` | `true` | 是否显示 |
| `mode` | `text \| price \| phone \| name \| date \| link` | `text` | 文本处理模式 |
| `format` | `string` | `''` | date 模式为时间格式（默认 yyyy-mm-dd）；phone/name 模式传 encrypt 星号加密 |
| `href` | `string` | `''` | 链接地址（mode=link 展示用，text 为空时显示 href） |
| `call` | `boolean` | `false` | 点击时拨打电话（mode=phone 且号码合法时生效） |
| `prefixIcon` | `string` | `''` | 前置图标（xq-icon 图标名） |
| `suffixIcon` | `string` | `''` | 后置图标（xq-icon 图标名） |
| `iconSize` | `string \| number` | `''` | 图标大小，缺省随文字字号 |
| `iconAlign` | `top \| center \| bottom` | `center` | 图标与文字的垂直对齐方式 |
| `size` | `xs \| sm \| base \| md \| lg \| xl \| xxl \| number` | `base` | 字号 |
| `color` | `string` | `''` | 文字颜色，支持主题色名；type 非空时被忽略 |
| `bold` | `boolean` | `false` | 是否加粗 |
| `block` | `boolean` | `false` | 是否块状，独占一行 |
| `lines` | `number` | `0` | 最大行数，超出省略；0 不限制 |
| `decoration` | `none \| underline \| line-through` | `none` | 文字装饰 |
| `margin` | `string \| number` | `''` | 外边距，数字按全局单位补全 |
| `lineHeight` | `string \| number` | `''` | 行高，数字按全局单位补全 |
| `align` | `left \| center \| right` | `left` | 对齐方式（block 时生效） |
| `wordWrap` | `normal \| break-word` | `normal` | 换行方式 |
| `selectable` | `boolean` | `false` | 是否可选中复制 |

### xq-link 链接

文字链接：颜色类型、下划线、图标插槽，支持 before-open 拦截钩子（返回 false 阻止、true 放行，类似表单校验）与 default-click 复制链接的默认行为。

| Props | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `text` | `string` | `''` | 链接文字（默认插槽的回退） |
| `href` | `string` | `''` | 要跳转的链接，需带 http(s):// 协议头 |
| `type` | `primary \| success \| warning \| error \| info \| default` | `primary` | 颜色类型 |
| `color` | `string` | `''` | 自定义文字颜色，覆盖 type |
| `fontSize` | `string \| number` | `''` | 字体大小（px） |
| `underline` | `boolean` | `false` | 是否显示下划线 |
| `lineColor` | `string` | `''` | 下划线颜色，优先于 color |
| `icon` | `string` | `''` | 左侧图标（内置图标名或图片地址，内部走 xq-icon） |
| `iconSize` | `string \| number` | `15` | 左侧图标大小（px） |
| `defaultClick` | `boolean` | `false` | 点击时执行默认行为（复制 href 并提示） |
| `mpTips` | `string` | `''` | 复制后的提示语，默认取内置文案 xqLink.mpTips |
| `disabled` | `boolean` | `false` | 禁用，点击不触发 |
| `beforeOpen` | `(href: string) => boolean \| Promise<boolean> \| void` | `null` | 点击拦截钩子：return false 阻止，true/void 放行，Promise 按结果判断 |
| `customClass / customStyle` | `string` | `''` | 追加到根节点的类名 / 内联样式 |

| Events | 回调参数 | 说明 |
| --- | --- | --- |
| `click` | `(href: string) => void` | 通过 before-open 后触发，回传 href |
| `copy-success` | `(res) => void` | 复制 href 成功 |
| `copy-fail` | `(err) => void` | 复制 href 失败 |

| Slots | 参数 | 说明 |
| --- | --- | --- |
| `default` | `—` | 自定义默认内容 |
| `icon` | `—` | 自定义图标组件 |

### xq-layout layout

12 栅格布局：xq-row 控制排列，xq-col 控制占比，宽度用百分比自适应。

| Props | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `gutter` | `number` | `0` | 栅格间隔（xq-row），左右各为此值的一半 |
| `justify` | `start \| center \| end \| between \| around` | `start` | 水平排列方式（xq-row） |
| `align` | `top \| middle \| bottom \| stretch` | `stretch` | 垂直对齐方式（xq-row） |
| `wrap` | `boolean` | `true` | 是否允许换行（xq-row） |
| `span` | `1 ~ 12` | `12` | 占用栅格数，换算为百分比宽度（xq-col） |
| `offset` | `number` | `0` | 左侧偏移栅格数（xq-col） |
| `textAlign` | `left \| center \| right` | `left` | 文字水平对齐方式（xq-col） |

| Events | 回调参数 | 说明 |
| --- | --- | --- |
| `click` | `() => void` | xq-row 被点击 |
| `click` | `() => void` | xq-col 被点击，阻止冒泡到 xq-row |

| Slots | 参数 | 说明 |
| --- | --- | --- |
| `default` | `—` | xq-row 默认插槽，放置子级 xq-col |
| `default` | `—` | xq-col 默认插槽，列内容 |

### xq-switch 开关

开关选择器，支持尺寸、自定义颜色、禁用与加载态。

| Props | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `modelValue` | `boolean` | `false` | 是否开启（v-model） |
| `size` | `normal \| small` | `normal` | 尺寸 |
| `activeColor` | `string` | `''` | 开启时的背景色，默认取主题色 |
| `inactiveColor` | `string` | `''` | 关闭时的背景色 |
| `disabled` | `boolean` | `false` | 禁用 |
| `loading` | `boolean` | `false` | 加载中，阻止点击 |

| Events | 回调参数 | 说明 |
| --- | --- | --- |
| `update:modelValue` | `(value: boolean) => void` | 开关状态变化 |
| `change` | `(value: boolean) => void` | 状态变化后的最新值 |

| Expose | 签名 | 说明 |
| --- | --- | --- |
| `toggle()` | `() => void` | 切换开关（等价于点击，受 disabled / loading 限制） |

### xq-radio 单选框

单项单选框：可独立 v-model，也可放进 radio-group 用选中值匹配；支持尺寸、形状、选中色、边框与文字精调。

| Props | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `modelValue` | `string \| number \| boolean` | `''` | 独立使用时的绑定值（v-model），等于 value / name 即选中 |
| `value` | `string \| number` | `''` | 单选框的值，优先于 name；布尔值请直接使用 name |
| `name` | `string \| number \| boolean` | `''` | 组内标识，未传 value 时生效 |
| `label` | `string` | `''` | 右侧文字，也可用默认插槽 |
| `disabled` | `boolean` | `false` | 禁用 |
| `border` | `boolean` | `false` | 带边框 |
| `size` | `small \| default \| large \| number` | `default` | 尺寸，数值按 px；圆框取 0.6 倍、文字取 0.8 倍 |
| `shape` | `circle \| square` | `circle` | 圆框形状 |
| `activeColor` | `string` | `''` | 选中颜色，默认主题色；组内优先于 group |
| `iconSize` | `string \| number` | `''` | 圆框尺寸（px），优先于 size 推导 |
| `labelSize` | `string \| number` | `''` | 文字字号（px），优先于 size 推导 |
| `labelColor` | `string` | `''` | 文字颜色 |
| `labelDisabled` | `boolean` | `false` | 禁止点击文字切换，仅点圆框生效 |
| `width` | `string \| number` | `''` | 每项宽度 |
| `customClass / customStyle` | `string` | `''` | 追加到根节点 |

| Events | 回调参数 | 说明 |
| --- | --- | --- |
| `update:modelValue` | `(value: string \| number \| boolean) => void` | 独立使用时绑定值变化 |
| `change` | `(value: string \| number \| boolean) => void` | 选中值变化（已选中项重复点击不触发） |

| Slots | 参数 | 说明 |
| --- | --- | --- |
| `default` | `—` | 替代 label 文字 |

| Expose | 签名 | 说明 |
| --- | --- | --- |
| `toggle()` | `() => void` | 选中（等价于点击；已选中时无动作） |

### xq-radio-group 单选框组

单选框组：包裹多个 xq-radio，v-model 绑定选中值，统一下发尺寸、形状、颜色与宽度。

| Props | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `modelValue` | `string \| number \| boolean` | `''` | 当前选中的值（v-model） |
| `disabled` | `boolean` | `false` | 整组禁用 |
| `direction` | `horizontal \| vertical` | `horizontal` | 排列方向 |
| `shape` | `circle \| square \| ""` | `''` | 形状，下发给子项；空串由子项决定 |
| `size` | `small \| default \| large \| number \| ""` | `''` | 尺寸，下发给子项；空串由子项决定 |
| `activeColor` | `string` | `''` | 选中颜色，子项可覆盖 |
| `iconSize` | `string \| number` | `''` | 圆框尺寸（px），子项可覆盖 |
| `labelSize` | `string \| number` | `''` | 文字字号（px），子项可覆盖 |
| `labelDisabled` | `boolean` | `false` | 禁止点击文字切换，子项可覆盖 |
| `width` | `string \| number` | `''` | 每项宽度，子项可覆盖 |
| `wrap` | `boolean` | `false` | 横向排列时换行 |
| `customClass / customStyle` | `string` | `''` | 追加到根节点 |

| Events | 回调参数 | 说明 |
| --- | --- | --- |
| `update:modelValue` | `(value: string \| number \| boolean) => void` | 选中值变化 |
| `change` | `(value: string \| number \| boolean) => void` | 选中值变化 |

| Slots | 参数 | 说明 |
| --- | --- | --- |
| `default` | `—` | 放置多个 xq-radio |

### xq-checkbox 复选框

单项复选框：可独立 v-model，也可放进 checkbox-group 用数组管理；支持自定义值、尺寸、形状、选中色、边框与半选态。

| Props | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `modelValue` | `boolean \| string \| number` | `false` | 独立使用时的绑定值（v-model），取值为 trueValue / falseValue |
| `trueValue` | `boolean \| string \| number` | `true` | 独立使用时选中对应的值 |
| `falseValue` | `boolean \| string \| number` | `false` | 独立使用时未选中对应的值 |
| `checked` | `boolean` | `false` | 非受控初始选中态（未绑定 v-model 时生效） |
| `value` | `string \| number` | `''` | 组内选中值，优先于 name；布尔值请直接使用 name |
| `name` | `string \| number \| boolean` | `''` | 组内标识，未传 value 时生效 |
| `label` | `string` | `''` | 右侧文字，也可用默认插槽 |
| `indeterminate` | `boolean` | `false` | 半选态（仅样式，不影响取值） |
| `border` | `boolean` | `false` | 带边框 |
| `disabled` | `boolean` | `false` | 禁用 |
| `size` | `small \| default \| large \| number` | `default` | 尺寸，数值按 px；勾选框取 0.6 倍、文字取 0.8 倍 |
| `shape` | `square \| circle` | `square` | 勾选框形状 |
| `activeColor` | `string` | `''` | 选中颜色，默认主题色；组内优先于 group |
| `iconSize` | `string \| number` | `''` | 勾选框尺寸（px），优先于 size 推导 |
| `labelSize` | `string \| number` | `''` | 文字字号（px），优先于 size 推导 |
| `labelColor` | `string` | `''` | 文字颜色 |
| `labelDisabled` | `boolean` | `false` | 禁止点击文字切换，仅点勾选框生效 |
| `width` | `string \| number` | `''` | 每项宽度 |
| `customClass / customStyle` | `string` | `''` | 追加到根节点 |

| Events | 回调参数 | 说明 |
| --- | --- | --- |
| `update:modelValue` | `(value: boolean \| string \| number) => void` | 独立使用时绑定值变化 |
| `change` | `(checked: boolean, name: string \| number \| boolean) => void` | 选中状态变化（被 group 的 min / max 拦截时不触发） |

| Slots | 参数 | 说明 |
| --- | --- | --- |
| `default` | `—` | 替代 label 文字 |

| Expose | 签名 | 说明 |
| --- | --- | --- |
| `toggle()` | `() => void` | 切换选中（等价于点击；在 group 内时走 group 的 min/max 裁决） |

### xq-checkbox-group 复选框组

复选框组：包裹多个 xq-checkbox，用数组 v-model 管理选中集合，统一下发尺寸、形状、颜色与宽度，并限制可选数量。

| Props | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `modelValue` | `(string \| number \| boolean)[]` | `[]` | 选中值集合（v-model） |
| `disabled` | `boolean` | `false` | 整组禁用 |
| `min` | `number` | `0` | 最少可选数量，0 不限制 |
| `max` | `number` | `0` | 最多可选数量，0 不限制 |
| `direction` | `horizontal \| vertical` | `vertical` | 排列方向 |
| `shape` | `square \| circle \| ""` | `''` | 形状，下发给子项；空串由子项决定 |
| `size` | `small \| default \| large \| number \| ""` | `''` | 尺寸，下发给子项；空串由子项决定 |
| `activeColor` | `string` | `''` | 选中颜色，子项可覆盖 |
| `iconSize` | `string \| number` | `''` | 勾选框尺寸（px），子项可覆盖 |
| `labelSize` | `string \| number` | `''` | 文字字号（px），子项可覆盖 |
| `labelDisabled` | `boolean` | `false` | 禁止点击文字切换，子项可覆盖 |
| `width` | `string \| number` | `''` | 每项宽度，子项可覆盖 |
| `wrap` | `boolean` | `false` | 横向排列时换行 |
| `tip` | `boolean` | `true` | 超出 min / max 时 toast 提示 |
| `customClass / customStyle` | `string` | `''` | 追加到根节点 |

| Events | 回调参数 | 说明 |
| --- | --- | --- |
| `update:modelValue` | `(value: (string \| number \| boolean)[]) => void` | 选中集合变化 |
| `change` | `(value: (string \| number \| boolean)[]) => void` | 选中集合变化（被 min / max 拦截时不触发） |

| Slots | 参数 | 说明 |
| --- | --- | --- |
| `default` | `—` | 放置多个 xq-checkbox |

### xq-search 搜索框

搜索框：输入框 + 放大镜 + 清除控件 + 可选右侧操作按钮，v-model 双向绑定。回车触发 search，右侧按钮触发 custom，聚焦且有内容时显示清除控件；支持 animation 展开、对齐方式、尺寸/形状/背景与全套颜色精调。

| Props | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `modelValue` | `string` | `''` | 搜索关键词（v-model） |
| `shape` | `square \| round` | `'square'` | 形状：square 小圆角 4px，round 胶囊 |
| `size` | `small \| normal \| large` | `'normal'` | 尺寸：32 / 40 / 48px |
| `bg` | `white \| gray \| transparent` | `'gray'` | 背景样式 |
| `bgColor` | `string` | `''` | 搜索框背景颜色，配置后覆盖 bg 档位背景 |
| `borderColor` | `string` | `''` | 边框颜色，配置了颜色才会有边框 |
| `placeholder` | `string` | `''` | 占位文字，为空使用内置文案 |
| `placeholderClass` | `string` | `'xq-search__placeholder'` | 占位文字类名 |
| `placeholderColor` | `string` | `''` | placeholder 的颜色 |
| `clearabled` | `boolean` | `true` | 聚焦且有内容时显示清除控件 |
| `hideIcon` | `boolean` | `false` | 隐藏左侧放大镜图标 |
| `searchIconColor` | `string` | `''` | 搜索图标颜色，留空同输入框字体颜色 |
| `color` | `string` | `''` | 输入框字体颜色 |
| `showAction` | `boolean` | `true` | 是否显示右侧控件 |
| `actionText` | `string` | `''` | 右侧控件文字，为空使用内置文案 |
| `actionStyle` | `Record<string, string>` | `{}` | 右侧控件样式（键统一连字符） |
| `inputAlign` | `left \| center \| right` | `'left'` | 输入框内容水平对齐方式 |
| `inputStyle` | `Record<string, string>` | `{}` | 自定义输入框样式（键统一连字符） |
| `disabled` | `boolean` | `false` | 禁用输入；此时点击整个组件触发 click |
| `animation` | `boolean` | `false` | 聚焦时展开右侧控件、失焦时收起（需 show-action） |
| `height` | `string \| number` | `0` | 输入框高度（px），0 走 size 档位 |
| `margin` | `string` | `'0'` | 组件与其他元素的间距，带单位字符串 |
| `maxlength` | `number` | `-1` | 最大长度，-1 不限制 |
| `focus` | `boolean` | `false` | 自动聚焦 |
| `adjustPosition` | `boolean` | `true` | 弹出键盘时是否自动调节高度 |

| Events | 回调参数 | 说明 |
| --- | --- | --- |
| `update:modelValue` | `(value: string) => void` | 输入变化 |
| `input` | `(value: string) => void` | 输入框内容变化 |
| `change` | `(value: string) => void` | 输入框内容变化（与 input 等价） |
| `search` | `(value: string) => void` | 用户确定搜索（键盘搜索键） |
| `custom` | `(value: string) => void` | 用户点击右侧控件 |
| `clear` | `() => void` | 点击清除按钮 |
| `focus` | `(event: UniInputEvent) => void` | 获得焦点 |
| `blur` | `(event: UniInputEvent) => void` | 失去焦点 |
| `click` | `() => void` | 点击搜索框（仅 disabled=true 时） |

### xq-auto-complete 自动完成

自动完成：输入框 + 搜索建议下拉。fetch-suggestions 传静态数组（可配 filter-locally 按输入过滤 label）或按关键词取数的函数（同步 / Promise 均可），debounce 防抖取数并内置竞态守卫（慢的旧请求不会覆盖新结果）。点击建议项回填输入框并派发 select；支持前缀图标、清除控件、禁用项置灰、自定义建议项与空态插槽、三种边框形态与三档尺寸；弹出方向按空间自动适配，浮层定位与 xq-select 同一套两段式方案。

| Props | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `modelValue` | `string` | `''` | 输入框当前值（v-model） |
| `fetchSuggestions` | `XqAutoCompleteOption[] \| (keyword) => XqAutoCompleteOption[] \| Promise<XqAutoCompleteOption[]>` | `[]` | 建议来源：静态数组或按关键词取数的函数 |
| `debounce` | `number` | `0` | 防抖延迟（毫秒）：停止输入达到间隔才执行取数，0 不防抖 |
| `filterLocally` | `boolean` | `false` | 静态数组时是否按输入过滤 label；函数取数时该属性不生效 |
| `placeholder` | `string` | `''` | 占位文字，为空使用内置文案 |
| `emptyText` | `string` | `''` | 无匹配数据时的文字，为空使用内置文案 |
| `fetchingText` | `string` | `''` | 远程取数中面板顶部提示文字，为空使用内置文案 |
| `clearable` | `boolean` | `true` | 是否显示清除按钮（有输入内容时） |
| `prefixIcon` | `string` | `''` | 左侧前缀图标：内置图标名，空串不显示 |
| `disabled` | `boolean` | `false` | 禁用 |
| `maxlength` | `number` | `-1` | 最大长度，-1 不限制 |
| `placement` | `bottom \| top \| auto` | `'auto'` | 弹出方向：auto 按空间自动适配 |
| `maxHeight` | `number` | `320` | 面板最大高度（px） |
| `size` | `small \| normal \| large` | `'normal'` | 尺寸：32 / 40 / 44px |
| `border` | `default \| underline \| none` | `'default'` | 边框样式 |
| `cursorSpacing` | `number` | `12` | 光标与键盘的距离 |
| `adjustPosition` | `boolean` | `true` | 键盘弹起时是否自动上推页面 |
| `zIndex` | `number` | `1091` | 弹层 z-index |
| `customClass / customStyle` | `string` | `''` | 追加到根节点 |

| Events | 回调参数 | 说明 |
| --- | --- | --- |
| `update:modelValue` | `(value: string) => void` | 输入变化 |
| `input` | `(value: string) => void` | 输入框内容变化 |
| `change` | `(value: string) => void` | 值确定变化（选中建议 / 键盘确认 / 失焦时值有变化） |
| `select` | `(event: { item: XqAutoCompleteOption, value: string \| number }) => void` | 点击建议项；value 为 item.value ?? item.label |
| `focus` | `(event: UniInputFocusEvent) => void` | 获得焦点（同时展开建议面板） |
| `blur` | `(event: UniInputBlurEvent) => void` | 失去焦点 |
| `confirm` | `(event: UniInputConfirmEvent) => void` | 键盘搜索键确认（同时收起面板） |
| `clear` | `() => void` | 点击清除按钮 |
| `open` | `() => void` | 建议面板展开 |
| `close` | `() => void` | 建议面板收起 |
| `fetchStart` | `(keyword: string) => void` | 远程取数开始（仅函数取数） |
| `fetchComplete` | `(keyword: string, options: XqAutoCompleteOption[]) => void` | 远程取数完成（仅函数取数） |
| `error` | `(keyword: string) => void` | 远程取数失败（列表置空，仅函数取数） |

| Slots | 参数 | 说明 |
| --- | --- | --- |
| `option` | `{ item: XqAutoCompleteOption }` | 自定义建议项内容 |
| `empty` | `—` | 自定义无匹配数据提示 |

| Expose | 签名 | 说明 |
| --- | --- | --- |
| `close()` | `() => void` | 收起建议面板 |
| `open()` | `() => void` | 展开建议面板（disabled 时无效） |
| `focus()` | `() => void` | 使输入框获得焦点 |
| `blur()` | `() => void` | 使输入框失去焦点 |

### xq-slider 滑块

滑块选择器：拖动或点击轨道选择数值，支持步长、间断点、marks 标记、range 双滑块、数值/边界值展示与自定义滑块插槽。

| Props | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `modelValue` | `number \| number[]` | `0` | 当前数值（v-model）；range 时为 [最小值, 最大值] 数组 |
| `min` | `number` | `0` | 最小值 |
| `max` | `number` | `100` | 最大值 |
| `step` | `number` | `1` | 步长，取值按步长取整；<=0 按 1 处理 |
| `range` | `boolean` | `false` | 范围选择（双滑块），绑定值为数组 |
| `disabled` | `boolean` | `false` | 禁用，滑块灰化且不可拖动 |
| `showValue` | `boolean` | `false` | 显示当前数值 |
| `valuePosition` | `right \| top \| bottom` | `right` | 当前数值显示位置 |
| `showEdgeValue` | `boolean` | `false` | 显示两端边界值（min / max） |
| `edgeValuePosition` | `top \| bottom` | `top` | 边界值显示位置 |
| `showStops` | `boolean` | `false` | 显示步长间断点（步数超过 30 不渲染） |
| `marks` | `Map<number, string \| { label: string, style?: string }>` | `null` | 标记：key 为数值（须在 [min, max] 内），显示标记点与下方文本 |
| `size` | `normal \| small` | `normal` | 尺寸 |
| `blockSize` | `number` | `0` | 滑块按钮直径（px），0 时按 size 推导（20 / 16） |
| `trackHeight` | `number` | `0` | 轨道高度（px），0 时按 size 推导（4 / 3） |
| `activeColor` | `string` | `''` | 已激活轨道颜色，默认取主题色 |
| `inactiveColor` | `string` | `''` | 轨道背景颜色，默认取边框色 |
| `blockColor` | `string` | `''` | 滑块按钮颜色，默认白色 |
| `customClass / customStyle` | `string` | `''` | 追加到根节点 |

| Events | 回调参数 | 说明 |
| --- | --- | --- |
| `update:modelValue` | `(value: number \| number[]) => void` | 数值变化 |
| `changing` | `(value: number \| number[]) => void` | 拖动过程中的实时值 |
| `change` | `(value: number \| number[]) => void` | 拖动结束（松手）或点击轨道后的值 |
| `start` | `() => void` | 开始拖动 / 点击轨道 |
| `end` | `(value: number \| number[]) => void` | 拖动结束 |

| Slots | 参数 | 说明 |
| --- | --- | --- |
| `default` | `—` | 自定义滑块按钮内容（默认渲染描边圆形按钮，range 时两个滑块均生效） |

### xq-signature 签名板

手写签名板：基于 canvas 2d，支持手写、撤销、清空、导出 base64 图片，每一笔按落笔时的颜色与粗细留存。可叠加田字格 / 米字格 / 九宫格与描红文字，既可当签名引导线，也可当练字帖。

| Props | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `width` | `number \| string` | `'100%'` | 组件宽度，数字按 px，字符串原样（支持 %） |
| `height` | `number \| string` | `200` | 画布区域高度，数字按 px |
| `exportFormat` | `png \| jpeg` | `'png'` | 导出格式 |
| `quality` | `number` | `0.8` | jpeg 导出质量 0-1，仅 jpeg 生效，越界值自动钳制 |
| `disabled` | `boolean` | `false` | 禁用书写，按钮与导出不受影响 |
| `showTips` | `boolean` | `true` | 是否显示提示层 |
| `tips` | `string` | `''` | 提示文案，空串回退内置文案 |
| `tipsSize` | `number \| string` | `24` | 提示字号，数字按 px |
| `tipsColor` | `string` | `'rgba(144, 147, 153, 0.45)'` | 提示文字颜色，建议传 rgba |
| `lineColor` | `string` | `''` | 笔迹颜色，默认取主题主文字色（暗黑模式为浅色） |
| `lineWidth` | `number` | `3` | 笔迹宽度（px） |
| `bgColor` | `string` | `''` | 签名区容器底色，仅屏幕显示、不参与导出 |
| `exportBgColor` | `string` | `''` | 导出图填充底色，空串为透明；jpeg 务必设置 |
| `exportGrid` | `boolean` | `true` | 导出是否保留格线；false 时只导出底色与笔迹 |
| `gridType` | `tian \| mi \| nine` | `''` | 格线类型：田字格 / 米字格 / 九宫格，空串关闭格线 |
| `gridSize` | `number` | `56` | 格子边长（px），自动钳制 24-120 |
| `gridColor` | `string` | `'rgba(239, 68, 68, 0.6)'` | 网格线颜色，默认参考线红 |
| `guideText` | `string` | `''` | 描红文字，逐字写入格子，仅屏幕提示、不写入导出图 |
| `guideColor` | `string` | `'rgba(239, 68, 68, 0.35)'` | 描红文字颜色，默认半透明红 |
| `gridAlign` | `center \| top` | `'center'` | 格线垂直对齐：center 居中，top 顶对齐 |
| `showClear` | `boolean` | `true` | 是否显示清空按钮 |
| `showRevoke` | `boolean` | `false` | 是否显示撤销按钮 |
| `showConfirm` | `boolean` | `true` | 是否显示确定按钮 |
| `clearText` | `string` | `''` | 清空按钮文案，空串回退内置文案 |
| `revokeText` | `string` | `''` | 撤销按钮文案，空串回退内置文案 |
| `confirmText` | `string` | `''` | 确定按钮文案，空串回退内置文案 |
| `customClass / customStyle` | `string` | `''` | 追加到根节点 |

| Events | 回调参数 | 说明 |
| --- | --- | --- |
| `start` | `() => void` | 落笔时触发 |
| `signing` | `() => void` | 书写过程中持续触发 |
| `end` | `() => void` | 抬笔或触摸取消时触发 |
| `submit` | `(image: string) => void` | 点击确定时触发，回传 base64 dataURL；未落笔为空串 |

| Slots | 参数 | 说明 |
| --- | --- | --- |
| `tips` | `—` | 自定义提示层内容，覆盖在画布上方且不拦截书写事件 |

| Expose | 签名 | 说明 |
| --- | --- | --- |
| `clear` | `() => void` | 清空画布与撤销历史 |
| `revoke` | `() => void` | 撤销上一笔 |
| `done` | `() => string` | 导出 base64 dataURL，未落笔返回空串 |
| `resize` | `() => void` | 组件由隐藏变为显示且布局变化后，按新尺寸重建画布 |
| `isEmpty` | `() => boolean` | 是否没有任何笔迹 |

### xq-avatar-cropper 图片剪裁

图片剪裁：全屏裁剪层，底部 image 层 + 遮罩 canvas 挖孔 + 隐藏导出 canvas。支持圆形 / 方形裁剪框、单指拖拽、双指捏合缩放（Web 端鼠标拖拽与滚轮缩放），九宫格参考线。交互为「确定 → 迭代裁剪 → 完成」：确定把当前取景固化为新图（结果入历史栈，可继续再裁），上一步回退栈顶，完成结束整个流程回传 base64，保存仅在确定后出现。

| Props | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `visible` | `boolean` | `false` | 是否显示裁剪层（v-model:visible） |
| `src` | `string` | `''` | 裁剪图片地址；打开弹层时为空且 autoChoose=true 会自动拉起选图；外部传图不拉起选图 |
| `autoChoose` | `boolean` | `true` | 打开弹层且未传 src 时是否自动拉起系统选图 |
| `shape` | `circle \| square` | `'circle'` | 裁剪框形状 |
| `cropSize` | `number \| string` | `'70%'` | 裁剪框边长：数字按 px，字符串支持百分比（相对屏幕短边）与 px；过大自动钳制 |
| `exportFormat` | `png \| jpeg` | `'png'` | 导出格式 |
| `quality` | `number` | `0.9` | jpeg 导出质量 0-1，仅 jpeg 生效，越界值自动钳制 |
| `exportSize` | `number` | `300` | 导出图片边长（px） |
| `exportBgColor` | `string` | `''` | 导出图填充底色，空串为透明；jpeg 务必设置 |
| `maskColor` | `string` | `'rgba(0, 0, 0, 0.55)'` | 遮罩颜色，建议传 rgba |
| `borderColor` | `string` | `''` | 裁剪框边框颜色，空串为白色 |
| `showGrid` | `boolean` | `true` | 是否显示九宫格参考线 |
| `showSave` | `boolean` | `true` | 是否显示保存按钮（仅确定裁剪后出现：Web 下载 / App / 小程序写入相册） |
| `title` | `string` | `''` | 标题文案，空串回退内置文案 |
| `cancelText` | `string` | `''` | 取消按钮文案，空串回退内置文案 |
| `okText` | `string` | `''` | 确定按钮（固化当前取景，可继续裁剪）文案，空串回退内置文案 |
| `backText` | `string` | `''` | 上一步按钮（回退上次确定）文案，空串回退内置文案 |
| `confirmText` | `string` | `''` | 完成按钮（结束流程）文案，空串回退内置文案 |
| `saveText` | `string` | `''` | 保存按钮文案，空串回退内置文案 |
| `rechooseText` | `string` | `''` | 重选按钮文案，空串回退内置文案 |
| `zIndex` | `number \| string` | `10075` | 层级 |
| `customClass / customStyle` | `string` | `''` | 追加到根节点 |

| Events | 回调参数 | 说明 |
| --- | --- | --- |
| `update:visible` | `(value: boolean) => void` | 显示状态变化 |
| `choose` | `(path: string) => void` | 选图成功，回传临时文件路径 |
| `cancel` | `() => void` | 点击取消或选图取消且无可用图片时触发 |
| `confirm` | `(image: string) => void` | 点击完成（整个裁剪流程结束）时触发，回传最终结果 base64 dataURL |
| `save` | `(ok: boolean, reason: XqAvatarCropperSaveReason) => void` | 保存完成时触发；Web 为下载，App / 小程序为写入相册。reason：saved 已保存 / empty 未裁剪 / denied 拒绝相册授权且未开启 / cancel 取消授权弹窗 / unsupported 不支持 / error 其它失败。小程序端已内置授权三态处理：未询问过时由接口拉起授权弹窗，已拒绝则引导去微信设置页开启，返回后自动续存 |

| Expose | 签名 | 说明 |
| --- | --- | --- |
| `choose` | `() => void` | 打开系统相册 / 相机选图 |
| `reset` | `() => void` | 重置为初始缩放与居中位置 |
| `crop` | `() => string` | 按当前裁剪框导出 base64 dataURL，未加载图片返回空串 |
| `save` | `() => Promise<boolean>` | 保存当前结果：Web 下载文件，App / 小程序写入相册；返回是否成功 |

### xq-select 选择器

下拉选择器：触发框 + 浮层面板。placement 支持下方 / 上方 / 空间不足自动翻转；多选支持标签换行、折叠 +N 与数量限制（达上限未选项置灰、limitExceed 事件 + toast 提示）；filterable 在面板顶部显示搜索框按 label 过滤；option / selected / empty 插槽全面自定义。API。

| Props | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `modelValue` | `string \| number \| (string \| number)[]` | `''` | 当前值（v-model）；multiple 时为数组 |
| `options` | `{ value, label, disabled? }[]` | `[]` | 选项列表，value / label 支持字符串与数字 |
| `multiple` | `boolean` | `false` | 多选，绑定值为数组，点选不关闭面板 |
| `disabled` | `boolean` | `false` | 整体禁用 |
| `clearable` | `boolean` | `false` | 有选中值时显示清空按钮 |
| `filterable` | `boolean` | `false` | 可搜索：面板顶部显示搜索框，按 label 过滤 |
| `filterPlaceholder` | `string` | `''` | 搜索框占位文字，空串取内置文案 |
| `placeholder` | `string` | `'请选择'` | 占位文字 |
| `emptyText` | `string` | `'暂无数据'` | 无数据 / 过滤无结果时的文字 |
| `placement` | `bottom \| top \| auto` | `bottom` | 弹出方向；auto 按面板估算高度与两侧空间自动翻转 |
| `maxHeight` | `number` | `320` | 面板最大高度（px），实际取可用空间与该值的较小者 |
| `size` | `small \| normal \| large` | `normal` | 尺寸：32 / 40 / 44px |
| `mode` | `default \| underline \| none` | `default` | 边框样式 |
| `align` | `left \| center \| right` | `left` | 选中文字对齐 |
| `wrap` | `boolean` | `false` | 多选换行展示全部标签 |
| `collapseTags` | `boolean` | `false` | 多选折叠标签，超出显示 +N |
| `maxCollapseTags` | `number` | `1` | 折叠时展示的标签数量 |
| `multipleLimit` | `number` | `0` | 最多可选数量，0 不限制；达上限后未选中项置灰 |
| `limitToast` | `string \| null` | `''` | 达上限 toast 文案，空串取内置文案，null 关闭提示（事件仍派发） |
| `hideSuffix` | `boolean` | `false` | 隐藏右侧箭头 |
| `zIndex` | `number` | `1091` | 弹层 z-index |
| `customClass / customStyle` | `string` | `''` | 追加到根节点 |

| Events | 回调参数 | 说明 |
| --- | --- | --- |
| `update:modelValue` | `(value: string \| number \| (string \| number)[]) => void` | 选中值变化 |
| `change` | `(value, items: XqSelectOption[]) => void` | 选中值变化，回传选中项数组 |
| `open` | `() => void` | 面板展开 |
| `close` | `() => void` | 面板收起 |
| `clear` | `() => void` | 点击清空按钮 |
| `removeTag` | `(value: string \| number) => void` | 多选删除单个标签 |
| `limitExceed` | `(limit: number) => void` | 多选已达上限仍点选未选中项时触发，参数为上限值 |

| Slots | 参数 | 说明 |
| --- | --- | --- |
| `selected` | `{ selectedItems: XqSelectOption[] }` | 自定义触发区选中内容 |
| `option` | `{ item: XqSelectOption, selected: boolean }` | 自定义选项行内容 |
| `empty` | `—` | 自定义空数据展示 |

### xq-tree-select 树选择

树形选择器：触发框 + 浮层树面板。多选支持级联勾选（父节点全选 / 半选带动子节点，禁用叶子不参与级联）与 checkStrictly 父子互不关联两种模式；showFooter 确认模式下点选只写草稿、确认后才回写 v-model；filterable 搜索命中节点保留子树并自动展开祖先链；multipleLimit 限制数量（达上限置灰 + limitExceed + toast）；placement 自动翻转、accordion 手风琴、node / header / footer / empty 插槽全面自定义。

| Props | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `data` | `XqTreeNodeData[]` | `[]` | 树形选项数据，节点字段通过 nodeKey / labelKey / childrenKey 映射 |
| `modelValue` | `string \| number \| (string \| number)[] \| null` | `null` | 当前值（v-model）；单选为节点 key，清空为 null；multiple 时为 key 数组（级联模式为叶子 key 数组） |
| `nodeKey` | `string` | `'id'` | 节点唯一标识字段名 |
| `labelKey` | `string` | `'label'` | 节点显示文本字段名 |
| `childrenKey` | `string` | `'children'` | 子节点数组字段名 |
| `multiple` | `boolean` | `false` | 多选，绑定值为数组，点选不关闭面板 |
| `showCheckbox` | `boolean` | `true` | 多选时节点前显示 checkbox |
| `checkStrictly` | `boolean` | `false` | true-父子勾选互不关联，任意层级可独立选中；false-级联联动，父选中带动全部可勾选子节点（禁用子节点不参与级联） |
| `leafOnly` | `boolean` | `false` | 单选是否只能选中叶子节点；true 时父节点点击仅切换展开、不选中 |
| `multipleLimit` | `number` | `0` | 最多可选叶子数量（checkStrictly 时为任意节点数量），0 不限制；达上限后未选中项置灰。级联点父级放不下时按剩余名额尽量勾选（父级变半选）并提示未选数量 |
| `limitToast` | `string \| null` | `''` | 达上限整体被拦时的 toast 文案，空串取内置文案，null 关闭提示（事件仍派发；部分勾选的提示文案内置不可自定义） |
| `disabled` | `boolean` | `false` | 整体禁用；节点可单独 disabled |
| `clearable` | `boolean` | `false` | 有选中值时显示清空按钮 |
| `filterable` | `boolean` | `false` | 可搜索：面板顶部显示搜索框，命中节点保留子树，祖先链自动展开 |
| `filterPlaceholder` | `string` | `''` | 搜索框占位文字，空串取内置文案 |
| `filterMethod` | `(keyword, node) => boolean` | `null` | 自定义过滤函数，返回 true 表示命中；不传按 label 包含关键字过滤 |
| `placeholder` | `string` | `'请选择'` | 占位文字 |
| `emptyText` | `string` | `''` | 无数据 / 过滤无结果时的文字，空串取内置文案 |
| `defaultExpandedKeys` | `(string \| number)[]` | `[]` | 默认展开的节点 key 数组 |
| `accordion` | `boolean` | `false` | 手风琴模式：同级节点互斥展开 |
| `indent` | `number` | `16` | 展开缩进距离（px），按层级叠加 |
| `placement` | `bottom \| top \| auto` | `bottom` | 弹出方向；auto 按面板估算高度与两侧空间自动翻转 |
| `maxHeight` | `number` | `320` | 面板最大高度（px），实际取可用空间与该值的较小者 |
| `size` | `small \| normal \| large` | `normal` | 尺寸：32 / 40 / 44px |
| `mode` | `default \| underline \| none` | `default` | 边框样式 |
| `align` | `left \| center \| right` | `left` | 选中文字对齐 |
| `wrap` | `boolean` | `false` | 多选换行展示全部标签；未开启时单行展示全部标签，超出触发框宽度部分裁切 |
| `collapseTags` | `boolean` | `false` | 多选折叠标签：只展示 maxCollapseTags 个，其余以 +N 计数 |
| `maxCollapseTags` | `number` | `1` | 折叠时展示的标签数量 |
| `showFooter` | `boolean` | `false` | 面板底部显示确认 / 取消按钮；开启后多选点选只写草稿，确认才回写 v-model |
| `confirmText / cancelText` | `string` | `''` | 确认 / 取消按钮文字，空串取内置文案 |
| `confirmType` | `XqButtonType` | `'primary'` | 确认按钮类型 |
| `buttonSize` | `XqButtonSize` | `'small'` | 底部按钮尺寸 |
| `hideSuffix` | `boolean` | `false` | 隐藏右侧箭头 |
| `zIndex` | `number` | `1091` | 弹层 z-index |
| `customClass / customStyle` | `string` | `''` | 追加到根节点 |

| Events | 回调参数 | 说明 |
| --- | --- | --- |
| `update:modelValue` | `(value: string \| number \| (string \| number)[] \| null) => void` | 选中值变化 |
| `change` | `(value, nodes: XqTreeNodeData[]) => void` | 选中值变化，回传选中节点原始数据数组 |
| `open / close` | `() => void` | 面板展开 / 收起 |
| `clear` | `() => void` | 点击清空按钮 |
| `node-click` | `(node: XqTreeNodeData) => void` | 节点被点击（禁用节点不触发后续行为） |
| `node-expand / node-collapse` | `(node: XqTreeNodeData) => void` | 节点展开 / 收起 |
| `check` | `(checkedKeys: (string \| number)[], nodes: XqTreeNodeData[]) => void` | 多选勾选集合变化，回传勾选 key 与节点数组 |
| `removeTag` | `(value: string \| number) => void` | 多选删除单个标签 |
| `limitExceed` | `(limit: number) => void` | 多选已达上限仍点选未选中项时触发，参数为上限值 |

| Slots | 参数 | 说明 |
| --- | --- | --- |
| `selected` | `{ selectedLabels: string[], selectedNodes: XqTreeNodeData[] }` | 自定义触发区选中内容 |
| `node` | `{ node: XqTreeNodeData, level: number, expanded: boolean, checked: boolean }` | 自定义节点行内容（缩进 / 箭头 / checkbox 仍由组件渲染） |
| `header` | `—` | 面板顶部自定义内容（搜索框之前） |
| `footer` | `{ confirm: () => void, cancel: () => void }` | 自定义底部按钮区，需自行调用 confirm / cancel |
| `empty` | `—` | 自定义空数据展示 |

| Expose | 签名 | 说明 |
| --- | --- | --- |
| `open` | `() => void` | 打开面板 |
| `close` | `() => void` | 关闭面板 |
| `checkedKeys` | `() => (string \| number)[]` | 当前勾选的 key 数组 |
| `clear` | `() => void` | 清空选中 |

### xq-tree 树形控件

树形控件：data + node-key 驱动，支持展开 / 收起、复选框父子级联（半选态）、checkStrictly 父子独立、手风琴、默认展开 / 默认勾选、高亮当前节点、关键字过滤（命中节点保留祖先链并自动展开）、lazy + load 懒加载、disabled 节点禁用，以及 append / remove / insertBefore / insertAfter 等实例方法增删节点；default 插槽回传 node 与 data 自定义行内容，任何一层的字段名都可通过 props 映射。差异说明：uvue 无渲染函数，render-content 用 default 插槽替代；拖拽（draggable / allow-drag / allow-drop / node-drag-* 事件）与 render-after-expand 暂不支持，节点复选框禁用节点不参与父节点全选判定。

| Props | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `data` | `XqTreeData[]` | `[]` | 展示数据，嵌套结构由 props.children 指定 |
| `nodeKey` | `string` | `'id'` | 节点唯一标识字段名，整棵树内应唯一；未配置时按层级路径自动生成 key |
| `props` | `XqTreePropsConfig` | `{}` | 字段映射：{ label, children, disabled, isLeaf, class }，均为字符串字段名 |
| `emptyText` | `string` | `''` | 内容为空时的文本，空串取内置文案「暂无数据」 |
| `defaultExpandAll` | `boolean` | `false` | 是否默认展开全部节点 |
| `defaultExpandedKeys` | `(string \| number)[]` | `[]` | 默认展开的节点 key 数组 |
| `expandOnClickNode` | `boolean` | `true` | 点击节点时是否展开 / 收起；false 时只有点箭头才展开 |
| `checkOnClickNode` | `boolean` | `false` | 点击节点时是否切换勾选（showCheckbox 为 true 时生效，此时点击不再触发展开） |
| `checkOnClickLeaf` | `boolean` | `true` | 点击叶子节点时是否切换勾选 |
| `autoExpandParent` | `boolean` | `true` | setCurrentKey 等操作时是否自动展开父级链 |
| `accordion` | `boolean` | `false` | 手风琴模式：同级节点每次只展开一个 |
| `indent` | `number` | `18` | 相邻级节点间的水平缩进（px） |
| `icon` | `string` | `''` | 展开箭头图标名（xq-icon）；空串用内置 CSS 实心三角（收起朝右 ▸，展开旋转 90° 朝下 ▾） |
| `showCheckbox` | `boolean` | `false` | 节点是否显示复选框 |
| `checkStrictly` | `boolean` | `false` | 父子勾选是否互不关联；false 时级联联动并显示半选 |
| `defaultCheckedKeys` | `(string \| number)[]` | `[]` | 默认勾选的节点 key 数组（级联模式下包含父节点 key 会勾选整棵子树） |
| `highlightCurrent` | `boolean` | `false` | 是否高亮当前节点 |
| `currentKey` | `string \| number \| null` | `null` | 当前节点 key，支持 v-model:current-key |
| `lazy` | `boolean` | `false` | 是否懒加载子节点，需配合 load 使用 |
| `load` | `(node, resolve) => void` | `null` | 懒加载方法：展开未加载节点时调用，resolve(子节点数组) 完成加载，空数组表示无子节点 |
| `filterNodeMethod` | `(value, data, node) => boolean` | `null` | 节点过滤方法，返回 false 隐藏该节点；不传按 label 包含关键字过滤 |
| `customClass / customStyle` | `string` | `''` | 追加到根节点 |

| Events | 回调参数 | 说明 |
| --- | --- | --- |
| `node-click` | `(data: XqTreeData, node: XqTreeNode) => void` | 节点被点击（禁用节点不触发） |
| `node-expand` | `(data: XqTreeData, node: XqTreeNode) => void` | 节点展开 |
| `node-collapse` | `(data: XqTreeData, node: XqTreeNode) => void` | 节点收起 |
| `check-change` | `(data, checked: boolean, indeterminate: boolean) => void` | 点击复选框后触发，回传节点数据与勾选 / 半选状态 |
| `check` | `(data, info: XqTreeCheckInfo) => void` | 勾选变化，info 含 checkedKeys / checkedNodes / halfCheckedKeys / halfCheckedNodes |
| `current-change` | `(data: XqTreeData, node: XqTreeNode) => void` | 当前节点变化：highlightCurrent 为 true 时点击节点，或调用 setCurrentKey / setCurrentNode |
| `update:currentKey` | `(key: string \| number \| null) => void` | 当前节点 key 变化，配合 v-model:current-key |

| Slots | 参数 | 说明 |
| --- | --- | --- |
| `default` | `{ node: XqTreeNode, data: XqTreeData }` | 自定义节点行内容（缩进 / 箭头 / 复选框仍由组件渲染） |
| `empty` | `—` | 自定义空数据展示 |

| Expose | 签名 | 说明 |
| --- | --- | --- |
| `filter` | `(value: string) => void` | 按关键字过滤节点，空串恢复全部 |
| `getCheckedKeys` | `(leafOnly?: boolean) => (string \| number)[]` | 当前勾选的 key 数组；leafOnly 仅返回叶子 |
| `getCheckedNodes` | `(leafOnly?: boolean, includeHalfChecked?: boolean) => XqTreeData[]` | 当前勾选的节点数据数组 |
| `getHalfCheckedKeys` | `() => (string \| number)[]` | 半选节点的 key 数组 |
| `getHalfCheckedNodes` | `() => XqTreeData[]` | 半选节点的数据数组 |
| `setCheckedKeys` | `(keys, leafOnly?: boolean) => void` | 按 key 设置勾选（不派发事件） |
| `setCheckedNodes` | `(nodes, leafOnly?: boolean) => void` | 按节点数据设置勾选 |
| `setChecked` | `(dataOrKey, checked: boolean, deep?: boolean) => void` | 设置单个节点勾选，deep 为 false 时不联动子树 |
| `getNode` | `(dataOrKey) => XqTreeNode \| null` | 按数据或 key 取节点对象 |
| `getCurrentKey` | `() => string \| number \| null` | 当前节点 key |
| `getCurrentNode` | `() => XqTreeNode \| null` | 当前节点对象 |
| `setCurrentKey` | `(key, shouldAutoExpandParent?: boolean) => void` | 按 key 设置当前节点，null 取消 |
| `setCurrentNode` | `(node, shouldAutoExpandParent?: boolean) => void` | 按节点数据设置当前节点 |
| `remove` | `(dataOrKey) => void` | 删除节点及其子树 |
| `append` | `(data, parentNode?) => void` | 追加子节点；parentNode 为空时追加到根层级 |
| `insertBefore` | `(data, refNode) => void` | 在参考节点前插入节点 |
| `insertAfter` | `(data, refNode) => void` | 在参考节点后插入节点 |
| `updateKeyChildren` | `(key, data) => void` | 替换指定节点的子节点数据 |

### xq-transfer 穿梭框

穿梭框：左右双面板，每行前置复选框，勾选后经中间按钮迁移，v-model 绑定右侧 key 集合。头部勾选框支持全选 / 半选（按过滤结果计算）；filterable 在两个面板顶部显示搜索框；行禁用项不可勾选迁移；面板默认 flex 自适应父容器宽度（小屏不溢出），width 传正数固定宽度；label 超长时单行省略（后期计划：hover / 长按弹出完整内容）；left-option / right-option / left-empty / right-empty 插槽自定义。

| Props | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `data` | `{ key, label, disabled? }[]` | `[]` | 全量候选数据，按 modelValue 是否包含 key 划分左右面板 |
| `modelValue` | `(string \| number)[]` | `[]` | 右侧列表的 key 集合（v-model），顺序即右侧展示顺序 |
| `filterable` | `boolean` | `false` | 可搜索：两个面板顶部显示搜索框，按 label 过滤 |
| `filterPlaceholder` | `string` | `''` | 搜索框占位文字，空串取内置文案 |
| `emptyText` | `string` | `''` | 无数据 / 过滤无结果时的文字，空串取内置文案 |
| `leftTitle` | `string` | `''` | 左面板标题，空串取内置文案「列表 1」 |
| `rightTitle` | `string` | `''` | 右面板标题，空串取内置文案「列表 2」 |
| `listHeight` | `number` | `240` | 左右面板内列表高度（px） |
| `width` | `number` | `0` | 面板宽度：0 表示 flex:1 自适应父容器（默认，小屏友好），正数为固定 px 宽度 |
| `disabled` | `boolean` | `false` | 禁用整个穿梭框（行禁用项另由 data 的 disabled 控制） |
| `customClass / customStyle` | `string` | `''` | 追加到根节点 |

| Events | 回调参数 | 说明 |
| --- | --- | --- |
| `update:modelValue` | `(value: (string \| number)[]) => void` | 右侧 key 集合变化 |
| `change` | `(value, direction: 'left' \| 'right', movedItems: XqTransferItem[]) => void` | 迁移完成：新值、方向与本次迁移的数据项 |
| `left-check` | `(keys: (string \| number)[], items: XqTransferItem[]) => void` | 左侧勾选项变化 |
| `right-check` | `(keys: (string \| number)[], items: XqTransferItem[]) => void` | 右侧勾选项变化 |

| Slots | 参数 | 说明 |
| --- | --- | --- |
| `left-option` | `{ item: XqTransferItem }` | 自定义左面板选项行内容 |
| `right-option` | `{ item: XqTransferItem }` | 自定义右面板选项行内容 |
| `left-empty` | `—` | 自定义左面板空数据 |
| `right-empty` | `—` | 自定义右面板空数据 |

| Expose | 签名 | 说明 |
| --- | --- | --- |
| `clearQuery` | `(side?: 'left' \| 'right' \| 'both') => void` | 清空搜索词，缺省 both |
| `clearChecked` | `() => void` | 清空两侧勾选 |

### xq-tour 引导

漫游式引导：按 steps 逐条指向页面目标，遮罩在目标处挖空（四块拼接，不依赖 clip / 滤镜）并自动定位气泡；目标不在视口内时自动滚动到视口，所选方位空间不足时翻转到反向。遮罩打开期间锁定页面滚动（防穿透），mask=false 时为非模态、页面照常滚。steps 数据驱动与 xq-tour-step 子组件两种用法二选一；气泡正文支持插槽自定义，指示器可替换。

| Props | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `modelValue` | `boolean` | `false` | 是否打开引导（v-model） |
| `current` | `number` | `0` | 当前步骤索引（v-model:current，0 起） |
| `steps` | `XqTourStep[]` | `[]` | 数据驱动的步骤列表；非空时以数据模式渲染（此时忽略 xq-tour-step 子组件） |
| `type` | `'default' \| 'primary'` | `'default'` | 气泡主题：白底 / 主色底（主色底文字自动转白） |
| `placement` | `XqTourPlacement` | `'bottom'` | 默认方位：top / bottom / left / right 各三种对齐（-start / -end），center 居中 |
| `mask` | `boolean \| XqTourMask` | `true` | 遮罩：false 关闭遮罩（非模态，页面照常滚动）；对象可配 color / style / clickable（点击遮罩关闭）。有遮罩时引导期间锁定页面滚动 |
| `gap` | `number` | `6` | 遮罩挖空区域相对目标的留白（px），同时计入气泡与目标的距离 |
| `offset` | `number` | `8` | 气泡相对目标的额外间距（px），实际距离为 gap + offset |
| `showArrow` | `boolean` | `true` | 是否显示箭头（居中时自动隐藏） |
| `showClose` | `boolean` | `true` | 是否显示右上角关闭按钮 |
| `closeIcon` | `string` | `'close'` | 关闭图标（xq-icon 的 name） |
| `showPrev` | `boolean` | `true` | 是否显示「上一步」按钮（第一步自动置灰） |
| `width` | `number` | `280` | 气泡宽度（px），超出窗口宽度时自动收敛 |
| `zIndex` | `number` | `0` | 层级；0 走全局 zIndex.popup |
| `targetAreaClickable` | `boolean` | `true` | 目标区域是否可点击：true 时挖空处点击穿透到页面；false 时在挖空处补一层透明挡板拦截点击（滚动锁定不受影响） |
| `scrollIntoView` | `boolean` | `true` | 目标不在视口内时自动滚动到视口中部后重新测量 |
| `prevButtonProps` | `XqTourButtonProps` | `{}` | 「上一步」按钮配置：text / type / plain / disabled |
| `nextButtonProps` | `XqTourButtonProps` | `{}` | 「下一步」「完成」按钮配置：text / type / plain / disabled |
| `customClass / customStyle` | `string` | `''` | 追加到气泡的类名 / 根节点的内联样式 |

| Events | 回调参数 | 说明 |
| --- | --- | --- |
| `update:modelValue` | `(value: boolean) => void` | 打开状态变化（关闭按钮 / 完成 / 遮罩点击） |
| `update:current` | `(current: number) => void` | 当前步骤变化 |
| `open` | `() => void` | 引导打开 |
| `change` | `(current: number) => void` | 步骤切换 |
| `close` | `(current: number) => void` | 关闭（含完成时关闭），回传关闭时所在步骤 |
| `finish` | `() => void` | 走完最后一步（在 close 之前派发） |

| Slots | 参数 | 说明 |
| --- | --- | --- |
| `step` | `—` | 数据模式：自定义气泡正文（不传则用 step.description） |
| `indicators` | `{ current: number; total: number }` | 数据模式：自定义指示器（默认「1 / 3」） |

| Expose | 签名 | 说明 |
| --- | --- | --- |
| `open` | `() => void` | 打开引导；已打开时重新测量 |
| `close` | `() => void` | 关闭引导（派发 close） |
| `next` | `() => void` | 下一步（末步为完成） |
| `prev` | `() => void` | 上一步 |
| `refresh` | `() => void` | 布局 / 滚动变化后重新测量目标与气泡尺寸 |

### xq-tour-step 引导步骤

引导步骤：配置型子组件，自身不渲染节点，激活时由内部 overlay 渲染遮罩与气泡。默认插槽为气泡正文、header 插槽替换标题区；未指定的视觉配置统一继承 xq-tour。

| Props | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `target` | `string \| XqTourRect` | `''` | 目标选择器（如 #save-btn）或显式矩形；留空时气泡居中 |
| `title` | `string` | `''` | 标题 |
| `description` | `string` | `''` | 描述（默认插槽有内容时忽略） |
| `placement` | `XqTourPlacement` | `undefined` | 气泡方位，留空继承 xq-tour |
| `type` | `'default' \| 'primary'` | `undefined` | 气泡主题，留空继承 xq-tour |
| `mask` | `XqTourMask` | `undefined` | 遮罩配置，留空继承 xq-tour（单独关闭遮罩请用 xq-tour 的 mask） |
| `contentStyle` | `string` | `''` | 气泡内容区追加样式 |
| `prevButtonProps` | `XqTourButtonProps` | `{}` | 「上一步」按钮配置 |
| `nextButtonProps` | `XqTourButtonProps` | `{}` | 「下一步」「完成」按钮配置 |

| Slots | 参数 | 说明 |
| --- | --- | --- |
| `default` | `—` | 气泡正文 |
| `header` | `—` | 替换标题区 |

### xq-time-select 时间点选

时间选择器：start / end / step 生成固定时间点下拉面板，v-model 绑定 HH:mm 格式字符串。min-time / max-time 禁用范围外时间点（两个组件联动可实现固定时间范围）；filterable 面板顶部搜索框过滤；format 支持 HH:mm / HH:mm:ss；option / selected / empty 插槽自定义。

| Props | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `modelValue` | `string` | `''` | 当前值（v-model），HH:mm 格式时间字符串 |
| `start` | `string` | `'09:00'` | 开始时间（HH:mm） |
| `end` | `string` | `'18:00'` | 结束时间（HH:mm） |
| `step` | `string` | `'00:30'` | 间隔时间（HH:mm），如 00:15 表示每 15 分钟一个选项 |
| `minTime` | `string` | `''` | 最早时间点，早于该时间的选项禁用（配合另一组件的绑定值做范围联动） |
| `maxTime` | `string` | `''` | 最晚时间点，晚于该时间的选项禁用 |
| `disabled` | `boolean` | `false` | 整体禁用 |
| `clearable` | `boolean` | `false` | 有选中值时显示清空按钮 |
| `filterable` | `boolean` | `false` | 可搜索：面板顶部显示搜索框，按时间文本过滤 |
| `filterPlaceholder` | `string` | `''` | 搜索框占位文字，空串取内置文案 |
| `placeholder` | `string` | `'请选择时间'` | 占位文字 |
| `emptyText` | `string` | `'暂无数据'` | 无数据 / 过滤无结果时的文字 |
| `format` | `string` | `'HH:mm'` | 时间格式：HH:mm 或 HH:mm:ss |
| `placement` | `bottom \| top \| auto` | `bottom` | 弹出方向；auto 按面板估算高度与两侧空间自动翻转 |
| `maxHeight` | `number` | `320` | 面板最大高度（px），实际取可用空间与该值的较小者 |
| `size` | `small \| normal \| large` | `normal` | 尺寸：32 / 40 / 44px |
| `mode` | `default \| underline \| none` | `default` | 边框样式 |
| `align` | `left \| center \| right` | `left` | 选中文字对齐 |
| `hideSuffix` | `boolean` | `false` | 隐藏右侧时钟图标 |
| `zIndex` | `number` | `1091` | 弹层 z-index |
| `customClass / customStyle` | `string` | `''` | 追加到根节点 |

| Events | 回调参数 | 说明 |
| --- | --- | --- |
| `update:modelValue` | `(value: string) => void` | 选中值变化 |
| `change` | `(value: string) => void` | 用户确认选定的时间点时触发 |
| `open` | `() => void` | 面板展开 |
| `close` | `() => void` | 面板收起 |
| `clear` | `() => void` | 点击清空按钮 |

| Slots | 参数 | 说明 |
| --- | --- | --- |
| `selected` | `{ value: string }` | 自定义触发区选中内容 |
| `option` | `{ item: XqTimeSelectOption, selected: boolean }` | 自定义选项行内容 |
| `empty` | `—` | 自定义空数据展示 |

### xq-time-picker 时间选择

时间选择器：触发框 + 滚轮面板，v-model 绑定 HH:mm:ss 字符串；format 决定滚轮列（HH:mm 两列 / HH:mm:ss 三列）；is-range 范围选择（面板顶部开始 / 结束分段切换，绑定 [开始, 结束] 数组；编辑开始端时晚于结束的时间置灰、编辑结束端时早于开始的时间置灰，落点自动弹回最近可用值，兜底保证开始 ≤ 结束）；min-time / max-time 与 disabled-hours / disabled-minutes / disabled-seconds 置灰禁用并自动弹回最近可用值；defaultValue 定位默认时间；clearable / disabled / readonly / 三种尺寸与边框样式；inline 内嵌模式直接嵌入页面流。

| Props | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `modelValue` | `string \| string[]` | `''` | 当前值（v-model）：HH:mm:ss 字符串；is-range 时为 [开始, 结束] 数组，元素可为空串 |
| `isRange` | `boolean` | `false` | 范围选择，绑定数组 |
| `inline` | `boolean` | `false` | 内嵌模式：滚轮直接嵌入页面流，不渲染触发框与浮层 |
| `format` | `string` | `'HH:mm:ss'` | 时间格式，决定滚轮列：HH-时，mm-分，ss-秒，如 HH:mm 为时分两列 |
| `minTime` | `string` | `''` | 最早时间（HH:mm / HH:mm:ss），早于该值的时间禁用 |
| `maxTime` | `string` | `''` | 最晚时间（HH:mm / HH:mm:ss），晚于该值的时间禁用 |
| `disabledHours` | `number[]` | `[]` | 禁用的时列表（0-23） |
| `disabledMinutes` | `number[]` | `[]` | 禁用的分列表（0-59） |
| `disabledSeconds` | `number[]` | `[]` | 禁用的秒列表（0-59） |
| `defaultValue` | `string` | `''` | 打开面板 / inline 挂载时无值的默认定位时间 |
| `disabled` | `boolean` | `false` | 整体禁用 |
| `readonly` | `boolean` | `false` | 只读：保留回显但不可打开面板 |
| `clearable` | `boolean` | `false` | 有选中值时显示清空按钮 |
| `placeholder` | `string` | `''` | 占位文字（单值），空串取内置文案「选择时间」 |
| `startPlaceholder` | `string` | `''` | 范围开始占位文字，空串取内置文案 |
| `endPlaceholder` | `string` | `''` | 范围结束占位文字，空串取内置文案 |
| `separator` | `string` | `''` | 范围分隔符文本，separator 插槽优先；留空不显示分隔符 |
| `title` | `string` | `''` | 面板顶部标题；范围模式默认显示开始 / 结束分段，设置后覆盖分段 |
| `confirmText` | `string` | `''` | 确认按钮文字，为空取内置文案 |
| `cancelText` | `string` | `''` | 取消按钮文字，为空取内置文案 |
| `placement` | `bottom \| top \| auto` | `bottom` | 弹出方向；auto 按面板高度与两侧空间自动翻转 |
| `size` | `small \| normal \| large` | `normal` | 尺寸：32 / 40 / 44px |
| `mode` | `default \| underline \| none` | `default` | 边框样式 |
| `align` | `left \| center \| right` | `left` | 选中文字对齐 |
| `itemHeight` | `number` | `40` | 滚轮每行高度（px），面板高度 = 工具栏 + 5 行 |
| `zIndex` | `number` | `1091` | 弹层 z-index |
| `customClass / customStyle` | `string` | `''` | 追加到根节点 |

| Events | 回调参数 | 说明 |
| --- | --- | --- |
| `update:modelValue` | `(value: string \| string[]) => void` | 确认 / 清空后回写绑定值 |
| `confirm` | `(value: string \| string[]) => void` | 点击确认（inline 模式同样触发） |
| `change` | `(value: string \| string[]) => void` | 确认或清空引起值变化时触发 |
| `open` | `() => void` | 面板展开 |
| `close` | `() => void` | 面板收起（确认 / 取消 / 遮罩点击均触发） |
| `cancel` | `() => void` | 点击取消 |
| `clear` | `() => void` | 点击清空按钮 |

| Slots | 参数 | 说明 |
| --- | --- | --- |
| `separator` | `—` | 范围模式分隔符自定义内容 |

| Expose | 签名 | 说明 |
| --- | --- | --- |
| `open` | `() => void` | 打开面板（readonly / disabled 下无效） |
| `close` | `() => void` | 收起面板 |

### xq-picker 选择器

底部弹出的选择器，用布尔 v-model 控制弹出与收起，columns 数据全部由外部传入。支持 selector（单列）、multiSelector（多列独立）、cascade（树形 children 级联）三种模式，confirm / change 回传含 selectedIndex、selectedValues、selectedOptions 的事件对象。每行文字对齐 itemAlign 默认居中，各分区可自定义样式。

| Props | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `inline` | `boolean` | `false` | 直接嵌入页面流展示（不弹层），v-model 不生效 |
| `modelValue` | `boolean` | `false` | v-model 控制弹出与收起 |
| `fieldNames` | `{ text?, value?, children? }` | `{}` | 字段映射：键为标准名，值为数据源实际字段名，如 { text: 'label', value: 'id', children: 'child' }；不传走默认字段名 |
| `mode` | `selector \| multiSelector \| cascade` | `'selector'` | 模式：单列 / 多列独立 / 级联联动 |
| `defaultIndex` | `number[]` | `[]` | 默认选中的下标，长度需与列数匹配，否则按 0 起算 |
| `title` | `string` | `''` | 顶部标题，title 插槽可完全自定义 |
| `cancelText` | `string` | `''` | 取消按钮文字，为空使用内置文案 |
| `confirmText` | `string` | `''` | 确认按钮文字，为空使用内置文案 |
| `cancelColor` | `string` | `''` | 取消按钮颜色 |
| `confirmColor` | `string` | `''` | 确认按钮颜色 |
| `titleColor` | `string` | `''` | 标题颜色 |
| `itemAlign` | `left \| center \| right` | `'center'` | 每行（选项）文字水平对齐方式，默认居中 |
| `itemColor` | `string` | `''` | 选项文字颜色，留空走主题 |
| `itemFontSize` | `string \| number` | `0` | 选项文字大小，数字按 px，0 跟随默认字号 |
| `itemHeight` | `number` | `40` | 每行（选项）高度（px） |
| `visibleCount` | `number` | `5` | 可见行数，滚轮区高度 = itemHeight × visibleCount |
| `emptyText` | `string` | `''` | 列表为空时的提示，为空使用内置文案 |
| `maskCloseAble` | `boolean` | `true` | 是否允许点击遮罩关闭 |
| `safeAreaInsetBottom` | `boolean` | `true` | 是否开启底部安全区适配 |
| `zIndex` | `string \| number` | `''` | 弹出层 z-index，留空回退全局 popup 层级 |
| `customClass` | `string` | `''` | 追加到面板根节点的类名 |
| `customStyle` | `string` | `''` | 追加到面板根节点的内联样式 |
| `toolbarCustomClass` | `string` | `''` | 追加到工具栏的类名 |
| `toolbarCustomStyle` | `string` | `''` | 追加到工具栏的内联样式 |
| `viewCustomStyle` | `string` | `''` | 滚轮区自定义样式 |
| `itemCustomStyle` | `string` | `''` | 每行文字自定义样式，优先级最高 |
| `indicatorCustomStyle` | `string` | `''` | 指示器（选中框）自定义样式 |

| Events | 回调参数 | 说明 |
| --- | --- | --- |
| `update:modelValue` | `(value: boolean) => void` | v-model 回写 |
| `confirm` | `(result: XqPickerConfirm) => void` | 点击确认，result 含 selectedIndex / selectedValues / selectedOptions（每项必有 text / value，value 缺省回退 text，原始对象挂 raw） |
| `cancel` | `() => void` | 点击取消 / 遮罩关闭 |

| Slots | 参数 | 说明 |
| --- | --- | --- |
| `title` | `—` | 自定义顶部标题（默认渲染 title 文本） |
| `open()` | `() => void` | 打开选择器 |
| `close()` | `() => void` | 关闭选择器 |

| Expose | 签名 | 说明 |
| --- | --- | --- |
| `open()` | `() => void` | 打开选择器 |
| `close()` | `() => void` | 关闭选择器 |

#### 省市区数据包（配合 xq-picker cascade）



内置 34 省级 / 3000+ 区县三级数据（含港澳台），随库零依赖分发，不 import 不进产物。



| 函数 | 签名 | 说明 |

| --- | --- | --- |

| `buildRegionColumns` | `(options?: XqRegionOptions) => XqPickerColumnOption[][]` | 产 cascade 列数据：`level` 传 `3`（默认省/市/区）或 `2`（省/市）；`includeProvinces` / `excludeProvinces` 按名称过滤省份，黑名单优先 |

| `findRegionIndices` | `(codes: string[]) => number[]` | 按区划编码数组算 `defaultIndex`（可传前缀）；未命中回退 `[0, 0, 0]` |

| `findRegionPath` | `(codes: string[]) => XqRegionPath` | 按编码取 `{ indices, names }` 完整路径 |

| `findRegionPathByNames` | `(names: string[]) => XqRegionPath` | 按名称数组取路径，后端只回传名称时回显 |

| `regionDataVersion` | `() => string` | 内置数据版本 |



```ts

import { buildRegionColumns, findRegionIndices } from '@/uni_modules/xq-ui'



const columns = buildRegionColumns()                        // 三级省/市/区；{ level: 2 } 为省/市

const indices = findRegionIndices(['44', '4403', '440305']) // 广东省/深圳市/南山区 → defaultIndex

```



```html

<xq-picker mode="cascade" :columns="columns" :default-index="indices" title="选择省市区" @confirm="onConfirm" />

```



大陆省级为民政部省/市/区县三级编码；港澳台数据源仅中文名，`code` 以省份码补零占位（71xxxx / 81xxxx / 82xxxx），仅用于定位与回显。区划调整后运行 `node scripts/generate-region-data.mjs` 重新生成。


### xq-upload 上传

上传组件，v-model:file-list 文件对象列表（uid / name / status / url / response），picture-card 图片卡片与 text 文件行两种 list-type，支持 before-upload / before-remove 拦截钩子、limit 数量限制、http-request 自定义上传、abort / submit / clearFiles 外部方法；不传 action 时仅本地预览。

| Props | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `v-model:file-list / fileList` | `XqUploadUserFile[]` | `[]` | 文件列表，元素含 uid / name / status(ready\|uploading\|success\|fail) / url / size / response / error / percentage；外部传入时 uid 可省略（自动生成）、status 省略按已上传成功处理 |
| `action` | `string` | `''` | 服务端上传地址，为空时选择文件仅本地预览（直接标成功） |
| `autoUpload` | `boolean` | `true` | 选取文件后是否立即上传；false 时停在待上传，配合 ref.submit() 手动上传 |
| `beforeUpload` | `(file) => boolean \| Promise<boolean> \| void` | `null` | 上传前钩子：返回 false 或 reject 的 Promise 阻止该文件入列 |
| `beforeRemove` | `(file, fileList) => boolean \| Promise<boolean> \| void` | `null` | 删除前钩子：返回 false 或 reject 的 Promise 阻止删除 |
| `limit` | `number` | `0` | 允许上传文件最大数量，0 不限制；超出触发 exceed 事件 / onExceed |
| `maxSize` | `number` | `0` | 单文件最大体积（字节），0 不限制；超出文件入列标失败并触发 oversize |
| `disabled` | `boolean` | `false` | 禁用（隐藏添加入口与删除按钮） |
| `listType` | `text \| picture-card` | `'picture-card'` | 文件列表样式：picture-card 图片卡片（走选图）；text 文件行（accept 含 image 仍走选图，否则系统文件选择） |
| `multiple` | `boolean` | `false` | 是否多选（仅系统文件选择场景生效） |
| `accept` | `string` | `''` | 接受的文件类型：picture-card 固定选图；text 模式含 image 走选图，否则 uni.chooseFile |
| `data` | `Record<string, string>` | `{}` | 上传附带的额外表单数据（对应 uni.uploadFile 的 formData） |
| `headers` | `Record<string, string>` | `{}` | 上传请求头 |
| `name` | `string` | `'file'` | 文件对应表单字段名 |
| `httpRequest` | `(file, options) => void` | `null` | 覆盖默认上传行为；options 提供 onSuccess(response) / onError(message) / onProgress(percent) |
| `onPreview` | `(file, fileList) => boolean \| void` | `null` | 点击文件的钩子：返回 false 阻止内置图片预览 |
| `onRemove / onSuccess / onError / onChange / onProgress / onExceed` | `Function` | `null` | 与同名事件等价的钩子写法（返回值均无需处理） |
| `uploadingText` | `string` | `'上传中'` | 上传中提示文案（可带百分比） |
| `failText` | `string` | `'失败'` | 失败提示文案 |
| `readyText` | `string` | `'待上传'` | 待上传提示文案 |
| `addText` | `string` | `''` | picture-card 添加卡片文案（加号下方） |
| `triggerText` | `string` | `'点击上传'` | text 模式触发按钮文案 |
| `card-size` | `number` | `96` | picture-card 卡片边长（px），宽=高，默认 96 正方形；多卡片按容器宽度自动折行 |
| `customClass / customStyle` | `string` | `''` | 追加到根节点 |

| Events | 回调参数 | 说明 |
| --- | --- | --- |
| `update:file-list` | `(fileList: XqUploadFile[]) => void` | 文件列表变化（v-model:file-list 回写，含中间态） |
| `change` | `(payload: { file, fileList }) => void` | 文件状态改变：添加 / 上传开始 / 成功 / 失败 / 移除后触发 |
| `success` | `(payload: { file, fileList }) => void` | 单个文件上传成功 |
| `error` | `(payload: { file, fileList }) => void` | 单个文件上传失败 |
| `remove` | `(payload: { file, fileList }) => void` | 文件移除（已中止对应上传任务） |
| `preview` | `(file: XqUploadFile) => void` | 点击文件列表中的文件（内置预览前触发） |
| `exceed` | `(files: XqUploadFile[]) => void` | 选择的文件超出 limit（多选一次带多个时也只触发一次） |
| `oversize` | `(file: XqUploadFile) => void` | 文件超出 maxSize，已入列并标为失败 |
| `progress` | `(payload: { file, percent }) => void` | 上传进度变化（0-100） |

| Slots | 参数 | 说明 |
| --- | --- | --- |
| `trigger` | `—` | 自定义触发内容：picture-card 替换添加卡片内容，text 替换触发按钮 |
| `tip` | `—` | 提示说明文字：picture-card 显示在添加卡片内，text 显示在触发按钮右侧 |

| Expose | 签名 | 说明 |
| --- | --- | --- |
| `abort` | `(file?: XqUploadFile) => void` | 取消上传：不传参数取消全部进行中任务并标失败；传文件只取消该文件 |
| `submit` | `() => void` | 手动上传所有待上传（ready）状态的文件 |
| `clearFiles` | `() => void` | 清空文件列表（并中止进行中的上传） |
| `handleStart` | `(raw: { path, size, name? }) => void` | 手动添加一个原始文件，走完整 limit / maxSize / beforeUpload 流程 |
| `handleRemove` | `(file: XqUploadFile) => void` | 手动移除文件（不经过 beforeRemove） |

### xq-idcard-upload 身份证上传

身份证上传组件：内置人像面 / 国徽面两张取景框模板卡片，点击对应面拍照或从相册选图，v-model 拿到正反面文件对；支持仅拍照、上传前 / 删除前拦截、自定义上传与 submit / abort / clear 外部方法，不传 action 时仅本地预览。

| Props | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `v-model / modelValue` | `XqIdcardModelValue` | `{}` | 正反面文件对 { front, back }，每面含 uid / name / status(ready\|uploading\|success\|fail) / url / size / response / error / percentage；外部传入时 uid 可省略（自动生成）、status 省略按已上传成功处理 |
| `action` | `string` | `''` | 服务端上传地址，为空时选图后仅本地预览（直接标成功） |
| `autoUpload` | `boolean` | `true` | 选图后是否立即上传；false 时停在待上传，配合 ref.submit() 手动上传 |
| `beforeUpload` | `(side, file) => boolean \| Promise<boolean> \| void` | `null` | 上传前钩子：返回 false 或 reject 的 Promise 阻止该面入列（保持原状），side 为 front / back |
| `beforeRemove` | `(side, file, value) => boolean \| Promise<boolean> \| void` | `null` | 删除前钩子：返回 false 或 reject 的 Promise 阻止删除 |
| `maxSize` | `number` | `0` | 单图最大体积（字节），0 不限制；超出不入列并触发 oversize |
| `disabled` | `boolean` | `false` | 禁用（隐藏删除入口，点击卡片无效） |
| `source` | `camera \| album \| both` | `'both'` | 图片来源：camera 仅拍照 / album 仅相册 / both 两者都可选 |
| `data` | `Record<string, string>` | `{}` | 上传附带的额外表单数据（对应 uni.uploadFile 的 formData） |
| `headers` | `Record<string, string>` | `{}` | 上传请求头 |
| `name` | `string` | `'file'` | 文件对应表单字段名 |
| `httpRequest` | `(side, file, options) => void` | `null` | 覆盖默认上传行为；可拿到 side 区分正反面，options 提供 onSuccess(response) / onError(message) / onProgress(percent) |
| `onPreview` | `(side, file, value) => boolean \| void` | `null` | 点击已有图片时的钩子：返回 false 阻止内置预览 |
| `onRemove / onSuccess / onError / onChange / onProgress / onOversize` | `Function` | `null` | 与同名事件等价的钩子写法（返回值均无需处理） |
| `uploadingText` | `string` | `'上传中'` | 上传中提示文案（自动带百分比） |
| `failText` | `string` | `'上传失败，点击重试'` | 失败提示文案 |
| `readyText` | `string` | `'待上传'` | 待上传提示文案 |
| `frontText` | `string` | `'人像面'` | 人像面（正面）名称 |
| `backText` | `string` | `'国徽面'` | 国徽面（反面）名称 |
| `tips` | `string` | `''` | 底部提示文案，留空不显示 |
| `cardHeight` | `number` | `104` | 卡片高度（px），宽度按身份证比例 1.58:1 自动计算 |
| `customClass / customStyle` | `string` | `''` | 追加到根节点 |

| Events | 回调参数 | 说明 |
| --- | --- | --- |
| `update:modelValue` | `(value: XqIdcardModelValue) => void` | 正反面文件对变化（v-model 回写，含中间态；未上传的面不含该键） |
| `change` | `(payload: { side, file, value }) => void` | 某一面的状态改变：添加 / 上传开始 / 成功 / 失败后触发 |
| `success` | `(payload: { side, file, value }) => void` | 某一面上传成功 |
| `error` | `(payload: { side, file, value }) => void` | 某一面上传失败 |
| `remove` | `(payload: { side, file, value }) => void` | 某一面的图片被移除（已中止对应上传任务） |
| `oversize` | `(payload: { side, file }) => void` | 选图超出 maxSize，未入列 |
| `progress` | `(payload: { side, file, percent }) => void` | 某一面的上传进度变化（0-100） |
| `preview` | `(side, file) => void` | 点击已上传成功的图片（内置预览前触发） |

| Expose | 签名 | 说明 |
| --- | --- | --- |
| `choose` | `(side: XqIdcardSide) => void` | 手动唤起某一面的选图（等价于点击空卡片） |
| `submit` | `() => void` | 手动上传两面所有待上传（ready）状态的图片 |
| `abort` | `(side?: XqIdcardSide) => void` | 取消上传：不传参数取消两面全部进行中任务并标失败；传 side 只取消对应面 |
| `clear` | `() => void` | 清空两面（并中止进行中的上传） |

### xq-calendar 日历

日历选择器，底部弹出月视图，支持翻月、今天标记、可选范围限制与跨月补位。

| Props | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `modelValue` | `string` | `''` | 选中日期，格式 YYYY-MM-DD（v-model），空为未选择 |
| `placeholder` | `string` | `'请选择日期'` | 未选择时的占位文字 |
| `title` | `string` | `'选择日期'` | 弹层标题 |
| `cancelText` | `string` | `'取消'` | 取消按钮文字 |
| `confirmText` | `string` | `'确认'` | 确认按钮文字 |
| `weekLabels` | `string[]` | `['一','二','三','四','五','六','日']` | 星期表头，从周一开始 |
| `minDate` | `string` | `''` | 可选最小日期，YYYY-MM-DD |
| `maxDate` | `string` | `''` | 可选最大日期，YYYY-MM-DD |
| `disabled` | `boolean` | `false` | 禁用 |

| Events | 回调参数 | 说明 |
| --- | --- | --- |
| `update:modelValue` | `(value: string) => void` | 确认后更新选中日期 |
| `change` | `(value: string) => void` | 确认后触发 |
| `confirm` | `(result: { date: string }) => void` | 点击确认 |
| `cancel` | `() => void` | 点击取消 |
| `open` | `() => void` | 弹层打开 |
| `close` | `() => void` | 弹层关闭 |

| Expose | 签名 | 说明 |
| --- | --- | --- |
| `open()` | `() => void` | 打开日历弹层（disabled 时无效） |
| `close()` | `() => void` | 关闭弹层（等价于取消，触发 cancel 事件） |

### xq-date-picker-pane 日期面板

嵌入式日期选择器面板，直接渲染在页面流中。九种 type：单选 date / month / year，多选 dates / months / years（数组值、连续勾选），范围 daterange / monthrange / yearrange（双面板 + 区间高亮，起止自动交换）。范围默认左右面板联动翻页（unlink-panels 解除），single-panel 强制单面板；点头部年 / 月标签下钻视图（仅单选）；shortcuts 快捷列、disabledDate 函数 + minDate / maxDate 最早最晚限制；showConfirm 确定按钮，clearable 清除，cellClassName 自定义单元格类名。

| Props | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `modelValue` | `string \| string[]` | `''` | 选中值（v-model）。单选 string：date 为 YYYY-MM-DD，month 取当月 1 日，year 取当年 1 月 1 日；多选 / 范围 string[]，范围恰好 2 项且 start <= end |
| `type` | `'date' \| 'month' \| 'year' \| 'dates' \| 'months' \| 'years' \| 'daterange' \| 'monthrange' \| 'yearrange'` | `'date'` | 面板类型：单选 / 多选 / 范围 |
| `defaultValue` | `string` | `''` | 初始定位日期 YYYY-MM-DD，为空定位到今天或选中值 |
| `disabled` | `boolean` | `false` | 禁用整个面板 |
| `border` | `boolean` | `true` | 是否显示外边框（嵌入卡片等已有容器时可关闭） |
| `clearable` | `boolean` | `true` | 有选中值时是否显示底部清除按钮 |
| `showConfirm` | `boolean` | `false` | 是否显示底部确定按钮（多选 / 范围建议开启） |
| `showFooter` | `boolean` | `true` | 是否显示底部操作条（清除 / 确定） |
| `minDate` | `string` | `''` | 可选最早日期，YYYY-MM-DD，早于该值置灰禁点 |
| `maxDate` | `string` | `''` | 可选最晚日期，YYYY-MM-DD，晚于该值置灰禁点 |
| `disabledDate` | `(date: string) => boolean \| null` | `null` | 自定义禁用函数，入参 YYYY-MM-DD，返回 true 禁用 |
| `unlinkPanels` | `boolean` | `false` | 范围类型：取消左右面板联动，各自独立翻页 |
| `singlePanel` | `boolean` | `false` | 范围类型：只显示一个面板，顺序点选起止 |
| `cellClassName` | `(ctx) => string \| null` | `null` | 自定义单元格类名；日视图 ctx 含 date/day/weekday/isCurrentMonth/isToday/isSelected/isDisabled，月视图含 year/month/date/isSelected/isDisabled，年视图含 year/date/isSelected/isDisabled |
| `shortcuts` | `XqDatePickerShortcut[]` | `[]` | 快捷选项 [{ label, value }]，value 为 YYYY-MM-DD |
| `weekLabels` | `string[]` | `['一','二','三','四','五','六','日']` | 星期表头，从周一开始 |
| `customClass` | `string` | `''` | 追加到根节点的类名 |
| `customStyle` | `string` | `''` | 追加到根节点的内联样式 |

| Events | 回调参数 | 说明 |
| --- | --- | --- |
| `update:modelValue` | `(value: string \| string[]) => void` | 选中即回写，形态随 type：单选 string，多选 / 范围 string[] |
| `change` | `(value: string \| string[]) => void` | 选中变化 |
| `panel-change` | `(result: { year: number, month: number, mode: string }) => void` | 翻年 / 翻月 / 翻十年 / 切换视图层级时触发，mode 为 date \| month \| year |
| `calendar-change` | `(result: { rangeStart: string, rangeEnd: string, selecting: boolean }) => void` | 范围类型：点起点（selecting=true）与完成两端（selecting=false）时触发 |
| `clear` | `() => void` | 点击清除 |
| `confirm` | `(value: string \| string[]) => void` | 点击确定（showConfirm 时） |

| Slots | 参数 | 说明 |
| --- | --- | --- |
| `cell` | `{ cell: XqDatePickerPaneCell }` | 自定义日期单元格内容（含 isStart / isEnd / isInRange 范围标记） |
| `prev-month` | `—` | 自定义上一页箭头（上个月 / 上一年 / 上十年通用，左右面板共用） |
| `next-month` | `—` | 自定义下一页箭头 |

### xq-date-picker 日期选择

日期选择器：字段框 + 底部弹层封装 xq-date-picker-pane，type 与面板一致的九种类型（date/month/year 单选、dates/months/years 多选、daterange/monthrange/yearrange 范围）。单选默认选完即回填并收起；多选默认连续勾选不关闭（hideOnPick 可改）；范围选完两端即回填收起；showConfirm 切换为确定模式。format 控制展示格式；范围类型三段展示 startPlaceholder / rangeSeparator / endPlaceholder，多选逗号拼接回显；unlink-panels / single-panel / cellClassName / disabledDate / minDate / maxDate 均透传面板。

| Props | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `modelValue` | `string \| string[]` | `''` | 选中值（v-model）：单选 string（YYYY-MM-DD），多选 / 范围 string[] |
| `type` | `'date' \| 'month' \| 'year' \| 'dates' \| 'months' \| 'years' \| 'daterange' \| 'monthrange' \| 'yearrange'` | `'date'` | 选择类型：单选 / 多选 / 范围 |
| `format` | `string` | `'YYYY-MM-DD'` | 展示格式，支持 YYYY MM DD（补零）与 M D（不补零）占位符 |
| `placeholder` | `string` | `'请选择日期'` | 未选择时的占位文字（非范围类型） |
| `startPlaceholder` | `string` | `'开始日期'` | 范围类型：开始占位文字 |
| `endPlaceholder` | `string` | `'结束日期'` | 范围类型：结束占位文字 |
| `rangeSeparator` | `string` | `'-'` | 范围类型：起止分隔符 |
| `multiSeparator` | `string` | `', '` | 多选类型：回显拼接分隔符 |
| `title` | `string` | `'选择日期'` | 弹层标题 |
| `cancelText` | `string` | `'取消'` | 取消按钮文字 |
| `confirmText` | `string` | `'确定'` | 确定按钮文字（showConfirm 时） |
| `showConfirm` | `boolean` | `false` | true 为确定模式：选完不关闭，点右上角确定才回填 |
| `hideFooter` | `boolean` | `false` | 隐藏面板底部操作条 |
| `disabled` | `boolean` | `false` | 禁用 |
| `readonly` | `boolean` | `false` | 只读：不弹面板且不可清除 |
| `clearable` | `boolean` | `true` | 有值时显示清除按钮 |
| `hideOnPick` | `boolean \| undefined` | `多选 false，其余 true` | 选中后收起弹层；多选默认连续勾选不关闭 |
| `minDate` | `string` | `''` | 可选最早日期，YYYY-MM-DD |
| `maxDate` | `string` | `''` | 可选最晚日期，YYYY-MM-DD |
| `disabledDate` | `(date: string) => boolean \| null` | `null` | 自定义禁用函数，入参 YYYY-MM-DD，返回 true 禁用 |
| `unlinkPanels` | `boolean` | `false` | 范围类型：取消左右面板联动 |
| `singlePanel` | `boolean` | `false` | 范围类型：单面板顺序选择 |
| `cellClassName` | `(ctx) => string \| null` | `null` | 自定义单元格类名，透传面板 |
| `shortcuts` | `XqDatePickerShortcut[]` | `[]` | 快捷选项 [{ label, value }]，value 为 YYYY-MM-DD |
| `weekLabels` | `string[]` | `['一','二','三','四','五','六','日']` | 星期表头，从周一开始 |
| `customClass` | `string` | `''` | 追加到根节点的类名 |
| `customStyle` | `string` | `''` | 追加到根节点的内联样式 |

| Events | 回调参数 | 说明 |
| --- | --- | --- |
| `update:modelValue` | `(value: string \| string[]) => void` | 选中 / 确定后更新 |
| `change` | `(value: string \| string[]) => void` | 选中 / 确定后触发 |
| `confirm` | `(result: { value: string \| string[] }) => void` | 点击确定（showConfirm 时） |
| `calendar-change` | `(result: { rangeStart: string, rangeEnd: string, selecting: boolean }) => void` | 范围类型选择过程事件，透传面板 |
| `cancel` | `() => void` | 点击取消 |
| `clear` | `() => void` | 点击清除按钮 |
| `open` | `() => void` | 弹层打开 |
| `close` | `() => void` | 弹层关闭 |

### xq-keyboard 虚拟键盘

自定义键盘面板，内嵌 popup 底部弹出，支持数字 / 身份证 / 车牌三种模式、乱序、顶部工具条与长按退格连续删除。

| Props | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `show` | `boolean` | `false` | 是否显示（v-model:show） |
| `mode` | `number \| card \| car` | `'number'` | 键盘类型：数字 / 身份证 / 车牌号 |
| `dotEnabled` | `boolean` | `true` | 是否显示"."按键，仅 number 模式有效，关闭时 0 占两格 |
| `tooltip` | `boolean` | `true` | 是否显示顶部工具条 |
| `showTips` | `boolean` | `true` | 是否显示工具条中间的提示文字 |
| `tips` | `string` | `''` | 提示文字，为空时按 mode 显示默认文案 |
| `cancelBtn` | `boolean` | `true` | 是否显示工具条左侧取消按钮 |
| `confirmBtn` | `boolean` | `true` | 是否显示工具条右侧完成按钮 |
| `cancelText` | `string` | `''` | 取消按钮文字，为空使用内置文案 |
| `confirmText` | `string` | `''` | 完成按钮文字，为空使用内置文案 |
| `random` | `boolean` | `false` | 打乱键盘按键顺序，每次打开随机 |
| `mask` | `boolean` | `true` | 是否显示遮罩 |
| `maskClosable` | `boolean` | `true` | 点击遮罩是否收起键盘 |
| `safeAreaInsetBottom` | `boolean` | `true` | 是否开启底部安全区适配 |
| `zIndex` | `number` | `999` | 弹出层 z-index |

| Events | 回调参数 | 说明 |
| --- | --- | --- |
| `update:show` | `(value: boolean) => void` | 显示状态变化 |
| `change` | `(value: string) => void` | 按键被点击（不含退格），参数为键值 |
| `backspace` | `() => void` | 退格键被点击，长按连续触发 |
| `confirm` | `() => void` | 点击完成，随后自动收起 |
| `cancel` | `() => void` | 点击取消，随后自动收起 |
| `close` | `() => void` | 点击遮罩收起时触发 |

| Expose | 签名 | 说明 |
| --- | --- | --- |
| `close()` | `() => void` | 关闭键盘（写入 update:show=false，不触发 cancel 事件） |

### xq-verification-code 验证码输入

验证码输入，分格展示 + 隐藏 input 接键盘，内置发送倒计时。

| Props | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `modelValue` | `string` | `''` | 当前输入的验证码（v-model） |
| `length` | `number` | `4` | 验证码位数 |
| `mask` | `boolean` | `false` | 掩码显示（•） |
| `mode` | `box \| line` | `box` | 格子样式：边框盒 / 下划线 |
| `disabled` | `boolean` | `false` | 禁用发送按钮 |
| `sendText` | `string` | `'获取验证码'` | 发送按钮初始文字 |
| `countdown` | `number` | `60` | 重发倒计时秒数 |
| `resendText` | `string` | `'重新发送'` | 倒计时文案后缀 |
| `autoFocus` | `boolean` | `false` | 自动聚焦拉起键盘 |

| Events | 回调参数 | 说明 |
| --- | --- | --- |
| `update:modelValue` | `(value: string) => void` | 输入变化 |
| `change` | `(value: string) => void` | 输入变化 |
| `complete` | `(value: string) => void` | 输满 length 位时触发 |
| `send` | `() => void` | 点击发送，随后开始倒计时 |

### xq-loading 加载动画

加载动画，ring / bars / dots 三种图形，可带文案，支持横竖排。

| Props | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `type` | `ring \| bars \| dots` | `ring` | 图标类型：圆环 / 柱条 / 圆点 |
| `color` | `string` | `''` | 颜色，主题色名或任意色值，默认主题色 |
| `size` | `string \| number` | `24` | 尺寸，数字按 px |
| `text` | `string` | `''` | 加载文案，为空不显示 |
| `vertical` | `boolean` | `false` | 文案排列到图标下方 |

### xq-loading-popup 加载弹窗

加载弹层，居中弹窗 + 遮罩，内嵌 loading 图标与提示文字，不可点遮罩关闭。

| Props | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `show` | `boolean` | `false` | 是否显示（v-model:show） |
| `type` | `ring \| bars \| dots` | `ring` | 图标类型 |
| `color` | `string` | `''` | 图标颜色，主题色名或色值 |
| `size` | `number` | `36` | 图标尺寸（px） |
| `text` | `string` | `''` | 提示文字，为空不显示 |
| `textPosition` | `bottom \| right` | `bottom` | 文字位置 |
| `mask` | `boolean` | `true` | 是否显示遮罩 |
| `width` | `number` | `140` | 弹窗宽度（px） |

### xq-action-sheet 动作面板

操作菜单，基于 popup 从底部弹出，list 数组描述选项，支持副标题、禁用、逐项配色与顶部提示，可关掉取消按钮或改为异步关闭。

| Props | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `show` | `boolean` | `false` | 是否显示（v-model:show） |
| `items` | `XqActionSheetItem[]` | `[]` | 菜单项数组：label / value / subText / description / disabled / color / fontSize |
| `tips` | `string` | `''` | 顶部提示文字，为空不渲染 |
| `tipsColor` | `string` | `''` | 提示文字颜色，主题色名或色值 |
| `tipsFontSize` | `string \| number` | `13` | 提示文字大小，数字按 px |
| `cancelBtn` | `boolean` | `true` | 是否显示底部取消按钮（含上方分隔条） |
| `cancelText` | `string` | `''` | 取消按钮文字，留空取内置文案 |
| `cancelColor` | `string` | `''` | 取消按钮文字颜色，主题色名或色值 |
| `color` | `string` | `''` | 菜单项文字颜色，留空取主题正文色 |
| `fontSize` | `string \| number` | `16` | 菜单项文字大小，数字按 px |
| `asyncClose` | `boolean` | `false` | 是否异步关闭：true 时点击选项只派发事件，由调用方回写 show |
| `maskCloseAble` | `boolean` | `true` | 是否允许点击遮罩关闭 |
| `safeAreaInsetBottom` | `boolean` | `true` | 是否开启底部安全区适配 |
| `borderRadius` | `string \| number` | `0` | 弹层圆角，数字按 px |
| `zIndex` | `string \| number` | `''` | 弹出层级，留空走全局 popup 层级 |
| `length` | `string \| number` | `'auto'` | 面板高度，数字按 px；默认 auto 由内容撑开 |
| `customClass` | `string` | `''` | 追加到弹层内容节点的类名 |
| `customStyle` | `Record<string, string> \| string` | `''` | 追加到弹层内容节点的内联样式 |

| Events | 回调参数 | 说明 |
| --- | --- | --- |
| `update:show` | `(value: boolean) => void` | 显示状态变化 |
| `select` | `(item: XqActionSheetItem, index: number) => void` | 点击菜单项（禁用项不触发） |
| `click` | `(index: number) => void` | 点击菜单项时触发，携带 index（禁用项不触发） |
| `cancel` | `() => void` | 点击取消按钮，随后自动关闭 |
| `close` | `(source: 'select' \| 'cancel' \| 'mask' \| 'slide-down' \| 'programmatic') => void` | 面板开始收起；source 标记关闭来源（点击选项不派发） |

| Slots | 参数 | 说明 |
| --- | --- | --- |
| `default` | `—` | items 为空时的自定义菜单内容 |

| Expose | 签名 | 说明 |
| --- | --- | --- |
| `close` | `() => void` | 关闭面板（等价于把 show 置 false） |

### xq-top-tips 顶部提示

页面顶部滑入的轻提示，通过组件实例的 show({ title, type, duration }) 弹出，到时自动收起。默认自动避让状态栏与自绘导航栏，也可用 navbarHeight 显式指定；支持五种主题。

| Props | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `customStyle` | `string \| JsonObject` | `''` | 自定义根节点样式 |
| `customClass` | `string` | `''` | 自定义根节点样式类 |
| `navbarHeight` | `number \| string` | `0` | 顶部避让总高度(包含状态栏高度在内)，单位 PX；0 时自动取「状态栏 + 平台默认导航栏高度」 |
| `zIndex` | `number \| string` | `''` | z-index 值；留空走全局 zIndex.topTips |

| Events | 回调参数 | 说明 |
| --- | --- | --- |
| `show` | `() => void` | 提示弹出 |
| `close` | `() => void` | 提示收起（到时自动收起或调用 hide()） |

| Expose | 签名 | 说明 |
| --- | --- | --- |
| `show` | `(options: { title: string; type?: XqTopTipsType; duration?: number }) => void` | 弹出提示；未传 type / duration 沿用上一次的值（首次 primary / 2000ms），重复调用重新计时 |
| `hide` | `() => void` | 立即收起提示 |

### xq-mask 遮罩层

全屏遮罩层：节点常驻，opacity + visibility 双通道淡入淡出；内容层可缩放（0.8 ↔ 1，遮罩不缩放）；四档透明度；maskClosable=false 时点击遮罩不派发 click 也不关闭；显示期间阻止下层滚动。

| Props | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `show` | `boolean` | `false` | 是否显示（v-model:show），关闭只播过渡，状态由页面维护 |
| `opacity` | `default \| light \| dark \| transparent \| number` | `'default'` | 档位名；或直接传 0-1 数字生成对应透明度黑遮罩 |
| `bgColor` | `string` | `''` | 自定义遮罩颜色，主题色名或任意色值，优先于 opacity 档位/数字 |
| `maskClosable` | `boolean` | `true` | 点击遮罩是否关闭；false 时连 click 事件都不派发 |
| `zIndex` | `number \| string` | `980` | 层级 |
| `zoom` | `boolean` | `true` | 内容层是否缩放：打开 0.8→1，关闭 1→0.8，遮罩背景不缩放 |
| `duration` | `number \| string` | `300` | 淡入淡出与缩放过渡时长（ms），0 无过渡 |

| Events | 回调参数 | 说明 |
| --- | --- | --- |
| `update:show` | `(value: boolean) => void` | 点击遮罩关闭时同步为 false |
| `click` | `() => void` | 点击遮罩（maskClosable=false 时不派发） |
| `close` | `() => void` | 遮罩关闭 |

| Slots | 参数 | 说明 |
| --- | --- | --- |
| `default` | `—` | 遮罩内容，撑满整个遮罩层；内容区加 @click.stop 可避免触发遮罩 click |

### xq-alert-tips 警告提示

警告提示条：title + description 双行布局（同时传入标题加粗）、四种主题 + show-icon、受控 closeable（只派发 close 由外部控制 show）、click 事件、样式覆盖（color/bgColor/borderColor/titleStyle/descStyle/iconStyle）；保留 xq 扩展 effect 三外观与 center 居中。

| Props | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `title` | `string` | `''` | 提示文字（标题） |
| `description` | `string` | `''` | 辅助性文字（描述），非空时标题加粗 |
| `type` | `primary \| success \| warning \| error \| info` | `'warning'` | 类型，决定配色与默认图标 |
| `effect` | `light \| plain \| dark` | `'light'` | 外观：淡底 / 描边 / 实底（xq 扩展） |
| `closeable` | `boolean` | `false` | 显示关闭按钮，点击只派发 close 事件（受控，不自行隐藏） |
| `closeText` | `string` | `''` | 关闭按钮自定义文本，非空时替换关闭图标 |
| `showIcon` | `boolean` | `false` | 显示类型图标 |
| `center` | `boolean` | `false` | 居中排版（xq 扩展） |
| `show` | `boolean` | `true` | 是否显示（受控） |
| `color` | `string` | `''` | 文字颜色覆盖（标题 / 描述 / 默认图标色，不改背景与边框） |
| `bgColor` | `string` | `''` | 背景颜色覆盖 |
| `borderColor` | `string` | `''` | 边框颜色覆盖 |
| `icon` | `string` | `''` | 左侧图标名（iconCodes 键）或字符，覆盖主题默认图标 |
| `iconSize` | `number` | `16` | 图标大小（px） |
| `iconStyle` | `JsonObject` | `{}` | 图标样式对象（显式 color 优先于 type 推导色） |
| `titleStyle` | `JsonObject` | `{}` | 标题样式对象 |
| `descStyle` | `JsonObject` | `{}` | 描述文字样式对象 |
| `customClass` | `string` | `''` | 追加到根节点的类名 |
| `customStyle` | `string` | `''` | 追加到根节点的内联样式 |

| Events | 回调参数 | 说明 |
| --- | --- | --- |
| `click` | `() => void` | 点击提示内容（标题 / 描述区域）时触发；关闭按钮与图标不冒泡 |
| `close` | `() => void` | 点击关闭按钮；组件不自行隐藏，需外部把 show 置 false |

### xq-transition 动画

过渡动画容器，包住内容后由 show 控制淡入淡出 / 滑动 / 缩放等进出场动画。

| Props | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `show` | `boolean` | `false` | 是否显示（驱动进出场动画） |
| `name` | `fade \| fade-up \| fade-down \| fade-left \| fade-right \| slide-up \| slide-down \| slide-left \| slide-right \| zoom` | `fade` | 动画类型 |
| `duration` | `number` | `300` | 动画时长毫秒数 |

| Events | 回调参数 | 说明 |
| --- | --- | --- |
| `beforeEnter` | `() => void` | 入场动画前 |
| `enter` | `() => void` | 入场动画开始 |
| `afterEnter` | `() => void` | 入场动画结束 |
| `beforeLeave` | `() => void` | 出场动画前 |
| `leave` | `() => void` | 出场动画开始 |
| `afterLeave` | `() => void` | 出场动画结束，内容卸载 |

| Slots | 参数 | 说明 |
| --- | --- | --- |
| `default` | `—` | 需要动画的内容 |

### xq-no-network 无网络提示

无网络提示，纯 view 绘制断网图形，带副文案与重试按钮。

| Props | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `text` | `string` | `'网络连接已断开'` | 主文案 |
| `description` | `string` | `'请检查网络设置后重试'` | 副文案，为空不显示 |
| `retryText` | `string` | `'重新连接'` | 重试按钮文字，为空不显示 |
| `size` | `small \| normal \| large` | `normal` | 尺寸 |

| Events | 回调参数 | 说明 |
| --- | --- | --- |
| `retry` | `() => void` | 点击重试按钮 |

| Slots | 参数 | 说明 |
| --- | --- | --- |
| `default` | `—` | 追加到底部的自定义内容 |

### xq-navbar 导航栏

顶部导航栏：自动叠加状态栏高度与占位，返回键（图标/文字/自定义逻辑）+ 标题（宽度/颜色/字号/加粗/超长省略）+ 左中右插槽，支持纯色/渐变/背景图、固定吸顶、沉浸式与底边框；左右两侧自然宽度（单个或多个图标均自适应），两侧不等宽时中间内容自动补偿、始终相对整条导航栏居中，也可 centerAlign=left 左对齐；小程序自动避让右侧胶囊。

| Props | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `height` | `string \| number` | `不传` | 导航栏本体高度（不含状态栏，内部自动叠加），数字按 px；显式传入全端生效，不传时小程序端固定 iOS 44 / Android 48，其它端 44 |
| `backIconColor` | `string` | `''` | 返回图标颜色，主题色名或色值 |
| `backIconName` | `string` | `'arrow-left'` | 返回图标名称，xq-icon 内置图标名 |
| `backIconSize` | `string \| number` | `16` | 返回图标大小，数字按 px |
| `backText` | `string` | `''` | 返回图标右侧的辅助文字，如「返回」 |
| `backTextColor` | `string` | `''` | 辅助文字颜色，主题色名或色值 |
| `title` | `string` | `''` | 标题文字 |
| `titleWidth` | `string \| number` | `250` | 标题区域最大宽度，数字按 px，超出省略号 |
| `titleColor` | `string` | `''` | 标题颜色，主题色名或色值 |
| `titleSize` | `string \| number` | `16` | 标题字号，数字按 px |
| `isBack` | `boolean` | `true` | 是否显示左侧返回图标和辅助文字 |
| `zIndex` | `string \| number` | `''` | 固定吸顶时的 z-index，留空取全局 navbar 层级 |
| `background` | `XqNavbarBackground` | `{}` | 背景设置：backgroundColor 纯色 / backgroundImage 渐变 / background 背景图（App 与小程序含状态栏区域） |
| `isFixed` | `boolean` | `true` | 是否固定在顶部 |
| `borderBottom` | `boolean` | `true` | 是否显示底部边框 |
| `immersive` | `boolean` | `false` | 沉浸式：仅在 fixed 下生效，去掉占位塌陷进页面 |
| `titleBold` | `boolean` | `false` | 标题是否加粗 |
| `customBack` | `() => void` | `—` | 自定义返回逻辑：传入后点击返回只执行该函数，不再返回上一页 |
| `bgColor` | `string` | `''` | (xq 扩展) 背景色快捷方式，主题色名或色值，优先级低于 background |
| `placeholder` | `auto \| none` | `auto` | (xq 扩展) auto 时在文档流占位等高 |
| `centerAlign` | `center \| left` | `center` | (xq 扩展) 中间内容水平对齐：center 相对整条导航栏居中（自动补偿两侧宽度差），left 紧贴左侧内容排列，两者均填满剩余空间 |
| `customClass` | `string` | `''` | (xq 扩展) 追加到根节点的类名 |
| `customStyle` | `string` | `''` | (xq 扩展) 追加到根节点的内联样式 |
| `back` | `boolean` | `—` | (xq 兼容) isBack 的旧写法别名，isBack 优先 |
| `fixed` | `boolean` | `—` | (xq 兼容) isFixed 的旧写法别名，isFixed 优先 |

| Events | 回调参数 | 说明 |
| --- | --- | --- |
| `back` | `() => void` | 点击返回按钮时触发；无 customBack 且存在上一页时随后自动返回 |

| Slots | 参数 | 说明 |
| --- | --- | --- |
| `left` | `—` | 左侧区域，自然宽度：一个或多个图标 / 文字按内容自适应，不挤压中间 |
| `center` | `—` | 替代整个中间区域（优先于 title），容器横排居中（centerAlign=left 时左对齐） |
| `default` | `—` | 中间区域内容，优先级低于 center |
| `right` | `—` | 右侧区域，自然宽度：一个或多个图标 / 文字按内容自适应，不挤压中间；中间有内容时该节点始终渲染以提供右缘 |

| Expose | 签名 | 说明 |
| --- | --- | --- |
| `measure` | `() => Promise<void>` | 手动重测左右两侧宽度并重算中间区域对齐补偿（左右插槽内容动态变化后调用） |

### xq-tabs 标签页

标签页切换条，默认滚动模式（激活项自动居中、滑块动画跟随），isScroll=false 均分布局；line 下划线 / card 卡片 / button 按钮组三种形态，支持角标、圆点与禁用。

| Props | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `modelValue` | `number` | `0` | 当前选中索引（v-model） |
| `items` | `XqTabsItem[]` | `[]` | 标签列表：label / value / disabled / badge / hidden |
| `isScroll` | `boolean` | `true` | 是否可左右拖动；false 时标签均分宽度 |
| `type` | `line \| card \| button` | `line` | 形态 |
| `height` | `string \| number` | `40` | 导航栏高度（px） |
| `fontSize` | `string \| number` | `15` | 字体大小（px） |
| `duration` | `string \| number` | `0.5` | 滑块过渡动画时长（秒） |
| `activeColor` | `string` | `''` | 选中项主题颜色，主题色名或色值 |
| `inactiveColor` | `string` | `''` | 未选中项颜色，主题色名或色值 |
| `barWidth` | `string \| number` | `20` | 底部滑块宽度（px） |
| `barHeight` | `string \| number` | `3` | 底部滑块高度（px） |
| `gutter` | `string \| number` | `20` | 单个 tab 左右内边距之和（px，滚动模式生效） |
| `bgColor` | `string` | `''` | 导航栏背景颜色 |
| `bold` | `boolean` | `true` | 活动 tab 字体是否加粗 |
| `activeItemStyle` | `Record<string, string>` | `{}` | 当前活动 tab item 的自定义样式 |
| `showBar` | `boolean` | `true` | 是否显示底部滑块 |
| `barStyle` | `Record<string, string>` | `{}` | 底部滑块的自定义样式 |
| `itemWidth` | `string \| number` | `'auto'` | 标签宽度，数字按 px 解析 |
| `isDot` | `boolean` | `false` | 徽标是否显示为圆点 |
| `offset` | `number[]` | `[]` | 徽标位置偏移 [top, right]（px） |
| `equal` | `boolean` | `true` | (xq 扩展) 标签平均分布 |
| `customClass` | `string` | `''` | (xq 扩展) 追加到根节点的类名 |
| `customStyle` | `string` | `''` | (xq 扩展) 追加到根节点的内联样式 |

| Events | 回调参数 | 说明 |
| --- | --- | --- |
| `update:modelValue` | `(index: number) => void` | 选中变化 |
| `change` | `(index: number, item: XqTabsItem) => void` | 点击标签时触发（点击已激活项不触发），携带项 |

### xq-steps 步骤条

步骤条（xq-steps + xq-step）：dot / number 两种模式，横竖两个方向，active 推导 wait / process / finish 状态，finish-status=success 显示绿勾、error 红叉，支持 simple 简洁风格、space 定宽、align-center 居中、title/description/icon 插槽与 list 自动渲染。

| Props | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `modelValue / active` | `number` | `0` | 当前激活步骤索引（0 起，v-model 双向绑定） |
| `list` | `XqStepsListItem[]` | `[]` | 数轴数据（name/desc/icon/status），不写子组件时自动渲染 |
| `mode` | `'dot' \| 'number'` | `'dot'` | 模式：圆点 / 数字序号 |
| `type` | `string` | `'primary'` | 主题类型，activeColor 未设置时作为激活色 |
| `direction` | `'horizontal' \| 'vertical'` | `'horizontal'` | 方向 |
| `space` | `string \| number` | `''` | 步骤间距：数字按 px，百分比字符串按比例；空串自适应均分 |
| `alignCenter` | `boolean` | `false` | 标题与描述是否居中 |
| `simple` | `boolean` | `false` | 简洁风格（align-center / description / direction / space 失效） |
| `processStatus` | `XqStepsStatus` | `'process'` | 进行中步骤的状态 |
| `finishStatus` | `XqStepsStatus` | `'finish'` | 已完成步骤的状态（如 success） |
| `activeColor` | `string` | `''` | 激活颜色，主题色名或色值 |
| `inactiveColor` | `string` | `''` | 未激活颜色，主题色名或色值 |
| `icon` | `string` | `'check'` | number 模式已完成步骤的图标名（xq-icon） |
| `items / descriptions` | `string[]` | `[]` | (xq 兼容旧 API) 标题 / 描述列表，list 优先 |
| `customClass` | `string` | `''` | (xq 扩展) 追加到根节点的类名 |
| `customStyle` | `string` | `''` | (xq 扩展) 追加到根节点的内联样式 |
| `title（xq-step）` | `string` | `''` | 步骤标题（子组件） |
| `description（xq-step）` | `string` | `''` | 步骤描述文案（子组件） |
| `icon（xq-step）` | `string` | `''` | 自定义图标，优先于数字 / 勾叉（子组件） |
| `status（xq-step）` | `XqStepsStatus` | `''` | 单步状态覆盖，不随 active 推导（子组件） |

| Events | 回调参数 | 说明 |
| --- | --- | --- |
| `update:modelValue` | `(index: number) => void` | 激活步骤变化（v-model） |
| `change` | `(index: number) => void` | 点击步骤时触发（点击当前步不触发） |

| Slots | 参数 | 说明 |
| --- | --- | --- |
| `default（xq-steps）` | `—` | 放置 xq-step 子组件；不传时按 list 自动渲染 |
| `icon（xq-step）` | `—` | 自定义节点内容，替换数字 / 勾叉 |
| `title（xq-step）` | `—` | 自定义标题 |
| `description（xq-step）` | `—` | 自定义描述 |

### xq-subsection 分段器

分段器：在多个选项中做单选。mode=button 时浅色底上放滑块，切换时滑块在选项间平移；mode=subsection 时选项间边框分隔，选中项实心填充主色。

| Props | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `list` | `XqSubsectionItem[]` | `[]` | 分段项数组，每项 { name, disabled?, width? }，兼容纯字符串数组 |
| `modelValue` | `number \| string` | `0` | 当前选中项下标（v-model，从 0 开始） |
| `activeColor` | `string` | `''` | 选中主色：button 模式为选中文字色，subsection 模式为选中底色与未选中文字色，主题色名或色值 |
| `inactiveColor` | `string` | `''` | 未选中文字颜色（仅 button 模式） |
| `mode` | `button \| subsection` | `'button'` | 外观模式：button 滑块按钮式 \| subsection 边框分段式 |
| `fontSize` | `number \| string` | `14` | 文字大小，单位 px |
| `height` | `number \| string` | `35` | 组件高度，单位 px |
| `animation` | `boolean` | `true` | 滑块移动是否带过渡动画 |
| `bold` | `boolean` | `true` | 选中项文字是否加粗 |
| `bgColor` | `string` | `''` | button 模式的容器背景色，留空取主题分割线色 |
| `buttonColor` | `string` | `''` | button 模式的滑动块背景色，留空取主题白色 |
| `vibrateShort` | `boolean` | `false` | 切换时是否触发轻微振动（首次切换不震动） |
| `disabled` | `boolean` | `false` | 是否禁用整个分段器 |
| `activeItemStyle` | `Record<string, string>` | `{}` | 选中项的自定义样式对象 |
| `customClass / customStyle` | `string` | `''` | 追加到根节点 |

| Events | 回调参数 | 说明 |
| --- | --- | --- |
| `update:modelValue` | `(index: number) => void` | 选中变化（v-model） |
| `change` | `(index: number) => void` | 选中项变化时触发，携带 index；点击当前项不触发 |

### xq-sticky 吸顶

吸顶容器，内容滚到距顶部 offsetTop 时 fixed 吸附，回滚即复位。吸顶期间外层占位锁住原内容高度，下方内容不会上跳；判定基于外层占位节点，不会出现吸顶后自测自抖。

| Props | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `scrollTop` | `number \| string` | `-1` | 外部滚动距离（页面 onPageScroll 或 scroll-view @scroll 传入）；不传或负数时退化为内部轮询 |
| `offsetTop` | `number \| string` | `0` | 吸顶时距导航栏底部的距离（px），可为负值 |
| `enable` | `boolean` | `true` | 是否开启吸顶 |
| `bgColor` | `string` | `''` | 吸顶时的背景色，主题色名或色值，空值回退主题白色 |
| `zIndex` | `number \| string` | `''` | 吸顶时的层级，空值回退 970（低于导航栏常量的 980） |
| `disabled` | `boolean` | `false` | 禁用吸顶（旧写法，等价于 enable=false） |
| `customClass / customStyle` | `string` | `''` | 追加到根节点 |

| Events | 回调参数 | 说明 |
| --- | --- | --- |
| `fixed` | `() => void` | 开始吸顶时触发 |
| `unfixed` | `() => void` | 取消吸顶时触发 |
| `stick` | `(value: boolean) => void` | 吸顶状态变化（兼容旧版） |

| Slots | 参数 | 说明 |
| --- | --- | --- |
| `default` | `—` | 吸顶内容 |

| Expose | 签名 | 说明 |
| --- | --- | --- |
| `measure` | `() => Promise<void>` | 重新测量占位节点位置与尺寸，上方内容增删后调用 |
| `observe` | `() => Promise<void>` | measure 的旧名，行为一致 |
| `touchScroll` | `(scrollTop: number) => void` | 旧版页面转发写法；推荐改用 scrollTop 属性 |

### xq-back-top 回到顶部

回到顶部按钮：滚动距离超过 top（默认 200px）后以 opacity 过渡渐显，点击按 duration 平滑回顶（页面走 uni.pageScrollTo，App 端可用 parentId 指定 scroll-view 容器）；支持 square / circle 两档形状、自定义图标与提示文字。

| Props | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `scrollTop` | `number \| string` | `0` | 当前滚动距离（页面 onPageScroll 或 scroll-view @scroll 同步传入） |
| `top` | `number \| string` | `200` | 滚动超过该距离显示按钮，单位 px |
| `bottom` | `number \| string` | `100` | 按钮距底部距离，单位 px |
| `right` | `number \| string` | `20` | 按钮距右侧距离，单位 px |
| `shape` | `square \| circle` | `square` | 形状：square 小圆角（4px，默认）/ circle 正圆 |
| `icon` | `string` | `'arrow-upward'` | 图标：内置图标名 / 图片地址 / 字体图标字符（arrow-upward 自动映射 arrow-up） |
| `tips` | `string` | `''` | 按钮下方提示文字，为空只显示图标 |
| `duration` | `number \| string` | `100` | 回顶滚动时长（ms），0 关闭内置回顶 |
| `parentId` | `string` | `''` | App 端 scroll-view 容器 id，传入时容器内回顶；缺省走 uni.pageScrollTo |
| `zIndex` | `number \| string` | `9` | 显示时的层级 |
| `iconStyle` | `Record<string, string \| number>` | `{}` | 图标样式对象，可覆盖 color / fontSize / fontFamily |
| `customStyle` | `Record<string, string \| number> \| string` | `''` | 追加到根节点的内联样式（最后合并） |
| `customClass` | `string` | `''` | 追加到根节点的类名 |
| `bgColor` | `string` | `''` | (xq 扩展) 背景色，主题色名或色值 |
| `color` | `string` | `''` | (xq 扩展) 图标与提示文字颜色，主题色名或色值；iconStyle.color 优先 |

| Events | 回调参数 | 说明 |
| --- | --- | --- |
| `click` | `() => void` | 点击按钮（未达显示阈值时不派发） |
| `back` | `() => void` | (xq 扩展) 回顶动作后派发，容器滚动场景可在此驱动外层 scroll-view 回顶 |

| Slots | 参数 | 说明 |
| --- | --- | --- |
| `default` | `—` | 自定义按钮内容，替换默认图标与提示文字 |

### xq-section 内容区块

内容分组标题，竖条 + 标题 + 副标题 + 更多入口，下接 default 插槽内容。

| Props | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `title` | `string` | `''` | 标题文字 |
| `subtitle` | `string` | `''` | 副标题，标题右侧 |
| `moreText` | `string` | `''` | 右侧更多文字，为空不显示 |
| `showBar` | `boolean` | `true` | 标题左侧竖条 |
| `color` | `string` | `''` | 竖条与标题颜色，主题色名或色值 |
| `align` | `left \| center` | `left` | 标题对齐 |

| Events | 回调参数 | 说明 |
| --- | --- | --- |
| `clickMore` | `() => void` | 点击更多 |
| `clickTitle` | `() => void` | 点击标题区域 |

| Slots | 参数 | 说明 |
| --- | --- | --- |
| `default` | `—` | 分组内容 |

### xq-dropdown 下拉菜单

下拉菜单：xq-dropdown 容器 + xq-dropdown-menu 菜单 + xq-dropdown-item 菜单项。支持按钮 / 按钮组触发、六种弹出位置（空间不足自动翻转）、点击或长按触发、按 command 派发指令、点击项自动收起与暗色主题。移动端无鼠标悬停，trigger=hover 与 click 行为一致，contextmenu 映射为长按。

| Props | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `type` | `'primary' \| 'success' \| 'warning' \| 'danger' \| 'info' \| ''` | `''` | 菜单按钮类型，填充色取主题色板；留空为描边按钮（容器） |
| `size` | `'large' \| 'default' \| 'small'` | `'default'` | 菜单尺寸，同时作用于触发按钮（容器） |
| `button` | `boolean` | `false` | 触发元素渲染为单个按钮，文字右带展开箭头（容器） |
| `splitButton` | `boolean` | `false` | 触发元素渲染为按钮组：左侧触发 click，右侧展开菜单（容器） |
| `disabled` | `boolean` | `false` | 禁用容器（按钮与菜单项均不响应）（容器） |
| `trigger` | `'hover' \| 'click' \| 'contextmenu'` | `'hover'` | 触发行为；移动端 hover 与 click 一致，contextmenu 映射为长按（容器） |
| `showTimeout / hideTimeout` | `number` | `150` | 鼠标悬停延时，hover 与 click 同行为时仅保留配置（容器） |
| `hideOnClick` | `boolean` | `true` | 点击菜单项后是否收起菜单（容器） |
| `maxHeight` | `string \| number` | `''` | 菜单最大高度，数字按 px；留空按可用空间铺满，超出内部滚动（容器） |
| `effect` | `'light' \| 'dark'` | `'light'` | 菜单主题，dark 为深色浮层（容器） |
| `showArrow` | `boolean` | `true` | 菜单是否显示指向触发元素的小箭头（容器） |
| `popperClass` | `string` | `''` | 自定义浮层类名（容器） |
| `zIndex` | `number` | `1080` | 浮层层级，遮罩固定为 zIndex - 1（容器，扩展属性） |
| `command` | `string \| number \| object` | `''` | 派发到 command 回调的指令参数（菜单项） |
| `disabled` | `boolean` | `false` | 是否禁用该菜单项（菜单项） |
| `divided` | `boolean` | `false` | 是否显示顶部 1px 分隔线（菜单项） |
| `icon` | `string` | `''` | 左侧图标名称，见 xq-icon（菜单项） |
| `customClass / customStyle` | `string` | `''` | 追加到根节点（容器 / 菜单 / 菜单项） |

| Events | 回调参数 | 说明 |
| --- | --- | --- |
| `click` | `() => void` | splitButton 为 true 时点击左侧功能按钮（容器） |
| `command` | `(command: string \| number \| object) => void` | 点击菜单项时触发，参数为该菜单项的 command（容器） |
| `visible-change` | `(visible: boolean) => void` | 菜单出现 / 消失时触发，展开为 true（容器） |

| Slots | 参数 | 说明 |
| --- | --- | --- |
| `default` | `—` | 触发元素（容器） |
| `dropdown` | `—` | 菜单内容，通常放 xq-dropdown-menu（容器） |
| `default（菜单项）` | `—` | 菜单项文字内容 |
| `icon（菜单项）` | `—` | 自定义菜单项图标，覆盖 icon 属性 |

| Expose | 签名 | 说明 |
| --- | --- | --- |
| `handleOpen` | `() => void` | 手动展开菜单（容器 ref） |
| `handleClose` | `() => void` | 手动收起菜单（容器 ref） |

### xq-tooltip 文字提示

文字提示：悬停 / 长按触发的小气泡。支持 12 个弹出位置（方位稳定、不翻转到对侧，空间不足时收窄或贴边）、dark / light 主题、显示与隐藏延时、自动关闭、长按 / 右键 / 按下触发、受控显隐与自定义内容。点按切换默认关闭，需显式 trigger="click"。

| Props | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `content` | `string` | `''` | 显示的内容，可被 #content 插槽覆盖 |
| `effect` | `'dark' \| 'light'` | `'dark'` | 气泡主题 |
| `trigger` | `'hover' \| 'click' \| 'focus' \| 'contextmenu'` | `'hover'` | 触发方式。Web：hover 悬停 / click 点按 / focus 按下松手 / contextmenu 右键或按住 350ms。移动端（App / 小程序）：hover 与 contextmenu 都是长按 350ms 显示、松手收起；focus 按下显示、松手收起；click 点按切换（默认关闭，必须显式传入） |
| `disabled` | `boolean` | `false` | 是否禁用提示；显示中变为禁用会立即收起 |
| `visible` | `boolean \| null` | `null` | 受控显隐（配合 v-model:visible）；传 true / false 后内部触发只派发 update:visible |
| `offset` | `number` | `12` | 气泡与触发元素的间距 |
| `showAfter` | `number` | `0` | 显示延迟（毫秒） |
| `hideAfter` | `number` | `200` | 隐藏延迟（毫秒），0 表示立即隐藏 |
| `autoClose` | `number` | `0` | 自动关闭延时（毫秒），0 表示不自动关闭 |
| `enterable` | `boolean` | `true` | 鼠标是否可进入到气泡中（Web 端 hover 触发时，移入气泡不收起） |
| `showArrow` | `boolean` | `true` | 是否显示指向触发元素的箭头 |
| `arrowOffset` | `number` | `5` | 箭头距气泡边缘的最小距离 |
| `zIndex` | `number` | `1090` | 气泡层级，遮罩固定为 zIndex - 1 |
| `popperClass` | `string` | `''` | 自定义气泡浮层类名 |
| `popperStyle` | `string` | `''` | 自定义气泡浮层内联样式 |
| `mask` | `boolean \| null` | `null` | 是否显示透明遮罩承接外部点击；留空时 click / contextmenu 触发自动显示 |
| `customClass / customStyle` | `string` | `''` | 追加到根节点 |

| Events | 回调参数 | 说明 |
| --- | --- | --- |
| `before-show` | `(reason: string) => void` | 显示之前触发，reason 为触发原因：hover / click / focus / contextmenu / manual |
| `show` | `(reason: string) => void` | 显示时触发 |
| `before-hide` | `(reason: string) => void` | 隐藏之前触发，reason 另含 auto-close / outside / disabled / visible-prop |
| `hide` | `(reason: string) => void` | 隐藏后触发 |
| `update:visible` | `(visible: boolean) => void` | 受控模式下请求改变显隐时触发，配合 v-model:visible |

| Slots | 参数 | 说明 |
| --- | --- | --- |
| `default` | `—` | 触发元素，建议单个根节点 |
| `content` | `—` | 自定义气泡内容，覆盖 content 属性 |

| Expose | 签名 | 说明 |
| --- | --- | --- |
| `onOpen` | `(reason?) => void` | 请求显示（受控模式下只派发 update:visible） |
| `onClose` | `(reason?) => void` | 请求隐藏，走 hide-after 延时 |
| `hide` | `() => void` | 立即隐藏，不走延时也不受受控约束 |
| `updatePopper` | `() => void` | 重新测量并定位 |

### xq-popconfirm 气泡确认框

气泡确认框：点击元素弹出的确认气泡。基于 xq-tooltip 定位（12 个方位、方位稳定不翻转），title 提示文字，底部确认 / 取消按钮点击后收起气泡并派发事件；支持自定义按钮文字与类型、图标、弹层宽度与 #actions 自定义操作区。基于 xq-tooltip 的 click 触发与透明遮罩实现，点击空白处收起。

| Props | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `title` | `string` | `''` | 确认提示文字 |
| `effect` | `'light' \| 'dark'` | `'light'` | 气泡主题 |
| `confirmButtonText` | `string` | `''` | 确认按钮文字，留空用内置文案（确定 / Yes） |
| `cancelButtonText` | `string` | `''` | 取消按钮文字，留空用内置文案（取消 / No） |
| `confirmButtonType` | `'default' \| 'primary' \| 'success' \| 'warning' \| 'danger' \| 'info' \| 'text' \| 'link'` | `'primary'` | 确认按钮类型 |
| `cancelButtonType` | `'default' \| 'primary' \| 'success' \| 'warning' \| 'danger' \| 'info' \| 'text' \| 'link'` | `'text'` | 取消按钮类型 |
| `icon` | `string` | `'help'` | 自定义图标名称，见 xq-icon 码点表 |
| `iconColor` | `string` | `'#f90'` | 图标颜色 |
| `hideIcon` | `boolean` | `false` | 是否隐藏图标 |
| `width` | `string \| number` | `150` | 弹层宽度（px），最小 150 |
| `disabled` | `boolean` | `false` | 是否禁用 |
| `offset` | `number` | `12` | 气泡与触发元素的间距 |
| `hideAfter` | `number` | `200` | 隐藏延迟（毫秒） |
| `showArrow` | `boolean` | `true` | 是否显示指向触发元素的箭头 |
| `zIndex` | `number` | `1090` | 气泡层级，遮罩固定为 zIndex - 1 |
| `popperClass` | `string` | `''` | 自定义气泡浮层类名 |
| `popperStyle` | `string` | `''` | 自定义气泡浮层内联样式 |
| `mask` | `boolean \| null` | `null` | 是否显示透明遮罩承接外部点击；留空默认显示（点击空白处收起） |
| `customClass / customStyle` | `string` | `''` | 追加到根节点 |

| Events | 回调参数 | 说明 |
| --- | --- | --- |
| `confirm` | `() => void` | 点击确认按钮时触发，气泡收起 |
| `cancel` | `() => void` | 点击取消按钮时触发，气泡收起 |

| Slots | 参数 | 说明 |
| --- | --- | --- |
| `default` | `—` | 触发元素，建议单个根节点 |
| `actions` | `—` | 自定义底部操作区，替换默认按钮；通过 ref 调 confirm() / cancel() 收起气泡并派发事件 |

| Expose | 签名 | 说明 |
| --- | --- | --- |
| `popperRef` | `ComponentInternalInstance` | 内部 xq-tooltip 组件实例 |
| `hide` | `() => void` | 立即隐藏气泡 |
| `confirm` | `() => void` | 确认并收起气泡（派发 confirm 事件），供 #actions 自定义操作区调用 |
| `cancel` | `() => void` | 取消并收起气泡（派发 cancel 事件），供 #actions 自定义操作区调用 |

### xq-index-list 索引列表

索引列表：xq-index-list 容器（scroll-view + 右侧索引条）+ xq-index-item 分组项，点击索引字符定位分组。

| Props | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `indexList` | `string[]` | `[]` | 索引条字符，默认按分组注册顺序自动生成（容器） |
| `height` | `string \| number` | `''` | 列表高度，数字按 px；不传占满父容器（容器） |
| `index` | `string` | `''` | 分组索引字符（分组项） |
| `color` | `string` | `''` | 分组标题颜色，主题色名或色值（分组项） |

| Slots | 参数 | 说明 |
| --- | --- | --- |
| `default` | `—` | 容器内放 xq-index-item；分组项内放列表内容 |

### xq-fab 悬浮按钮

悬浮操作按钮：主按钮可单独使用，传 actions 后点击展开子按钮组，选择后自动收起。

| Props | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `actions` | `XqFabAction[]` | `[]` | 子按钮列表 icon/text/color，为空仅主按钮 |
| `triggerIcon` | `string` | `'+'` | 主按钮图标，展开后显示关闭符 |
| `triggerText` | `string` | `''` | 主按钮文字 |
| `bgColor` | `string` | `''` | 主按钮背景色，主题色名或色值 |
| `color` | `string` | `''` | 主按钮图标/文字颜色 |
| `direction` | `'up' \| 'down'` | `'up'` | 子按钮展开方向 |
| `right` | `number` | `20` | 距右侧距离（px） |
| `bottom` | `number` | `80` | 距底部距离（px） |

| Events | 回调参数 | 说明 |
| --- | --- | --- |
| `trigger` | `() => void` | 无子按钮时点击主按钮 |
| `select` | `(action, index) => void` | 选择子按钮 |
| `update:expanded` | `(value: boolean) => void` | 展开状态变化 |

| Expose | 签名 | 说明 |
| --- | --- | --- |
| `open` | `() => void` | 展开子按钮组 |
| `close` | `() => void` | 收起子按钮组 |

### xq-full-screen 全屏引导

全屏引导（压窗屏）：挂载后自动弹出的升级提示弹窗，覆盖导航栏与底部 tabbar；取消与确认均返回上一页，适合版本更新后以独立页面挂载展示。

| Props | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `show` | `boolean` | `false` | 是否显示弹窗（仅初始化时读取，重新显示请重新挂载，如配合 v-if） |
| `title` | `string` | `''` | 弹窗标题；留空取内置 i18n 文案 |
| `content` | `string` | `''` | 升级内容文本；为空时只显示标题 |
| `zIndex` | `number` | `1100` | 层级 |

### xq-root-portal 根节点渲染

根节点传送：把内容挂到页面/窗口根节点，脱离祖先 overflow 裁剪，适合悬浮提示、全局角标。

| Props | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `enable` | `boolean` | `true` | 是否启用传送 |
| `target` | `'page' \| 'root'` | `'page'` | 挂载位置（root 仅 APP 端生效） |

| Slots | 参数 | 说明 |
| --- | --- | --- |
| `default` | `—` | 传送内容 |

### xq-tabbar 标签栏

底部标签栏：图标/图片 + 文字 + 徽标/红点，v-model 绑定选中索引；支持凸起按钮（midButton）、pagePath 跳转原生 tabBar 页与 beforeSwitch 拦截。

| Props | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `show` | `boolean` | `true` | 是否显示 |
| `fixed` | `boolean` | `true` | 固定在底部；false 时内联渲染，适合示例/局部预览 |
| `modelValue` | `number` | `0` | 当前选中索引（v-model） |
| `bgColor` | `string` | `''` | 背景颜色，主题色名或色值 |
| `height` | `string \| number` | `'50px'` | 标签栏高度 |
| `iconSize` | `string \| number` | `20` | 图标大小 |
| `midButtonSize` | `string \| number` | `50` | 凸起按钮图标大小 |
| `activeColor` | `string` | `''` | 激活颜色，主题色名或色值 |
| `inactiveColor` | `string` | `''` | 未激活颜色，主题色名或色值 |
| `midButton` | `boolean` | `false` | 显示中间凸起按钮（配合项 midButton: true） |
| `list` | `XqTabBarItem[]` | `[]` | 标签项列表 text/icon/iconPath/pagePath/count/isDot/midButton 等 |
| `beforeSwitch` | `(index) => boolean \| Promise<boolean>` | `-` | 切换前回调，返回 false 阻止切换 |
| `borderTop` | `boolean` | `true` | 顶部边框 |
| `hideTabBar` | `boolean` | `false` | 挂载时调用 uni.hideTabBar 隐藏原生 tabBar（非 tabBar 页面会报 fail） |
| `zIndex` | `string \| number` | `''` | 层级，空串用内置 tabbar 层级 |
| `gap` | `string \| number` | `'3px'` | 图标与文字间距（App 端不生效） |
| `textSize` | `string \| number` | `10` | 文字大小 |

| Events | 回调参数 | 说明 |
| --- | --- | --- |
| `update:modelValue` | `(value: number) => void` | 选中变化（配置 pagePath 的项不触发） |
| `change` | `(index: number) => void` | 点击标签时触发 |

### xq-collapse 折叠面板

折叠面板：xq-collapse 容器 + xq-collapse-item 面板项。v-model 绑定展开项集合，手风琴模式只展开一个；面板内容高度测量 + transition 展开动画（高度获取失败时降级 auto）；支持 title / title-all / icon 插槽、自定义展开图标与位置（expand-icon-position）、before-change 阻止切换、arrow=false 时 activeStyle 标记激活项，以及 itemStyle / headStyle / bodyStyle / arrowColor / hoverClass 容器级样式下发；支持嵌套折叠。

| Props | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `modelValue` | `string \| number \| (string \| number)[] \| null` | `null` | 当前展开面板集合（容器，v-model）；手风琴模式可传单个 name |
| `accordion` | `boolean` | `false` | 手风琴模式，同时只展开一个（容器，默认 false） |
| `arrow` | `boolean` | `true` | 是否显示展开图标（容器） |
| `expand-icon-position` | `'left' \| 'right'` | `'right'` | 展开图标位置（容器） |
| `before-change` | `() => boolean \| Promise<boolean>` | `null` | 切换前置钩子，返回 false 或 Promise.reject 阻止切换（容器） |
| `border` | `boolean` | `true` | 是否显示外边框（容器） |
| `head-style` | `Record<string, string>` | `{}` | 头部样式对象，容器统一下发 |
| `body-style` | `Record<string, string>` | `{}` | 内容区样式对象，容器统一下发 |
| `item-style` | `Record<string, string>` | `{}` | 面板整体样式对象，容器统一下发 |
| `arrow-color` | `string` | `''` | 箭头颜色，主题色名或色值；空串取内置提示色（容器） |
| `hover-class` | `string` | `'xq-collapse-item__head--hover'` | 标题按压态样式类，none 表示无效果（容器） |
| `title` | `string` | `''` | 面板标题（面板项） |
| `name` | `string \| number` | `''` | 面板标识；优先级 name > index > 挂载顺序编号（面板项） |
| `align` | `'left' \| 'center' \| 'right'` | `'left'` | 标题对齐方式（面板项） |
| `disabled` | `boolean` | `false` | 面板禁用，不可展开 / 收起（面板项） |
| `open` | `boolean` | `false` | 初始是否展开，仅挂载时生效；手风琴模式下只有第一个 open 生效（面板项） |
| `active-style` | `Record<string, string>` | `{}` | 展开且不显示箭头时叠加到标题的样式（面板项） |
| `icon` | `string` | `''` | 自定义展开图标名（xq-icon 内置名），展开时旋转 180°；空串取默认 V 形尖角 chevron（expand-more）（面板项） |
| `index` | `string \| number` | `''` | 事件回调标识，标识哪个面板被点击（面板项） |
| `customClass / customStyle` | `string` | `''` | 追加到根节点（两者均支持） |

| Events | 回调参数 | 说明 |
| --- | --- | --- |
| `update:modelValue` | `(value: (string \| number)[]) => void` | 展开项集合变化（容器） |
| `change` | `(value: (string \| number)[]) => void` | 展开项集合变化（容器） |
| `change（面板项）` | `({ index, name, show }) => void` | 某个面板被打开或收起时触发；show 为切换后的状态 |

| Slots | 参数 | 说明 |
| --- | --- | --- |
| `default（容器）` | `—` | 放置 xq-collapse-item 面板项 |
| `default（面板项）` | `—` | 面板内容 |
| `title（面板项）` | `—` | 自定义标题文字，箭头仍显示 |
| `title-all（面板项）` | `—` | 自定义整个头部内容（含箭头） |
| `icon（面板项）` | `—` | 自定义展开图标内容，替换内置箭头 |

| Expose | 签名 | 说明 |
| --- | --- | --- |
| `toggle(name)` | `(name: string \| number) => Promise<void>` | 切换面板展开 / 收起（手风琴模式下替换为该面板）；受 beforeChange 钩子约束 |
| `open(name)` | `(name: string \| number) => Promise<void>` | 打开指定面板；已打开则不操作 |
| `close(name)` | `(name: string \| number) => Promise<void>` | 关闭指定面板；未打开则不操作 |

### xq-descriptions 描述列表

描述列表：列表形式展示多个字段。容器控制 border / column / direction / size / title / extra / label-width，子项声明 label / span / rowspan / width / min-width / align 等；span 超出当行剩余列时截断，最后一项自动补满整行剩余格。子项独立使用（无容器）时降级为单列全宽。

| Props | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `border` | `boolean` | `false` | 是否带有边框（容器） |
| `column` | `number` | `3` | 一行 Descriptions Item 的数量（容器） |
| `direction` | `'horizontal' \| 'vertical'` | `'horizontal'` | 排列的方向（容器） |
| `size` | `'large' \| 'normal' \| 'small'` | `'normal'` | 列表的尺寸，控制单元格内边距与文字档位（容器） |
| `title` | `string` | `''` | 标题文本，显示在左上方（容器） |
| `extra` | `string` | `''` | 操作区文本，显示在右上方（容器） |
| `labelWidth` | `string \| number` | `''` | 每一列的标签宽度；无 border 时包含标签与内容（容器） |
| `label` | `string` | `''` | 标签文本（子项） |
| `span` | `number \| string` | `1` | 占据的列数，超出当行剩余列时截断（子项） |
| `rowspan` | `number \| string` | `1` | 单元格应该跨越的行数（子项） |
| `width` | `string \| number` | `''` | 列的宽度，不同行相同列的宽度按最大值设定；无 border 时包含标签与内容（子项） |
| `minWidth` | `string \| number` | `''` | 列的最小宽度，剩余宽度按比例分配给设置了 min-width 的列（子项） |
| `labelWidth（子项）` | `string \| number` | `''` | 列标签宽，比容器的 label-width 优先级高（子项） |
| `align` | `'left' \| 'center' \| 'right'` | `'left'` | 列的内容对齐方式；无 border 时对标签和内容均生效（子项） |
| `labelAlign` | `'left' \| 'center' \| 'right' \| ''` | `''` | 列的标签对齐方式；不设置时使用内容对齐（子项） |
| `className` | `string` | `''` | 列的内容自定义类名（子项） |
| `labelClassName` | `string` | `''` | 列的标签自定义类名（子项） |
| `name` | `string \| number` | `''` | 唯一标识，不传自动生成；v-if 切换场景建议显式传入（子项） |
| `customClass / customStyle` | `string` | `''` | 追加到根节点（容器） |

| Slots | 参数 | 说明 |
| --- | --- | --- |
| `default（容器）` | `—` | 放置 xq-descriptions-item |
| `title（容器）` | `—` | 自定义标题，显示在左上方 |
| `extra（容器）` | `—` | 自定义操作区，显示在右上方 |
| `default（子项）` | `—` | 自定义内容 |
| `label（子项）` | `—` | 自定义标签 |

### xq-progress 进度条

进度条：percentage 控制进度，type 支持线形 / 环形 / 仪表盘形；支持状态色与状态图标、文字内显、条纹与条纹流动、不确定进度、自定义颜色（主题色名 / 函数 / 色标数组）、自定义文字以及默认插槽。

| Props | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `percentage` | `number` | `0` | 进度百分比 0-100，越界自动钳制 |
| `type` | `'line' \| 'circle' \| 'dashboard'` | `'line'` | 形态：线形 / 环形 / 仪表盘形 |
| `strokeWidth` | `number` | `6` | 线形高度或环形线宽（px） |
| `textInside` | `boolean` | `false` | 百分比文字内置在进度条内，仅线形可用 |
| `status` | `'' \| 'success' \| 'exception' \| 'warning'` | `''` | 状态：覆盖颜色并用状态图标替代文字 |
| `indeterminate` | `boolean` | `false` | 不确定进度条（填充条来回滑动），仅线形可用 |
| `duration` | `number` | `3` | 动画周期（秒）：不确定进度与条纹流动 |
| `color` | `string \| function \| Array` | `''` | 填充色：主题色名 / 色值 / 函数(百分比) / 色标数组；函数可返回渐变 |
| `width` | `number` | `126` | 环形与仪表盘直径（px） |
| `showText` | `boolean` | `true` | 是否显示百分比文字，有插槽时以插槽内容替代 |
| `strokeLinecap` | `'round' \| 'butt' \| 'square'` | `'round'` | 环形与仪表盘两端形状，round 用同色圆点补圆头 |
| `format` | `function \| null` | `null` | 自定义文字内容，入参为百分比 |
| `striped` | `boolean` | `false` | 显示斜向条纹，App 端降级为纯色 |
| `stripedFlow` | `boolean` | `false` | 条纹流动，App 端降级为纯色 |
| `shape` | `'round' \| 'square'` | `'round'` | 线形端部形状：round 胶囊 / square 3px 小圆角 |
| `trackColor` | `string` | `''` | 轨道颜色，主题色名或色值 |
| `inactiveColor` | `string` | `''` | 轨道颜色别名，优先于 trackColor |
| `activeColor` | `string` | `''` | 填充色单色别名，color 为空时生效 |
| `bgColor` | `string` | `''` | 组件背景色 |

| Slots | 参数 | 说明 |
| --- | --- | --- |
| `default` | `{ percentage }` | 自定义文字 / 圆心内容，可拿到当前百分比 |

### xq-skeleton 骨架屏

骨架屏：loading=true 时按 title/rows/avatar 渲染灰色占位块，loading=false 原位替换为插槽内容；支持按行自定义宽高、头像形状与扫光动画（App 端降级为呼吸动画）。

| Props | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `loading` | `boolean` | `true` | 是否显示骨架占位图，false 显示插槽内容 |
| `animate` | `boolean` | `true` | 是否开启动画效果 |
| `rows` | `string \| number` | `0` | 段落占位图行数 |
| `rowsWidth` | `string \| number \| string[]` | `'100%'` | 段落宽度，数组按行设置，数组不足时最后一行 70%、其余 100% |
| `rowsHeight` | `string \| number \| string[]` | `18` | 段落高度，数组按行设置，越界统一 18px |
| `title` | `boolean` | `true` | 是否展示标题占位图 |
| `titleWidth` | `string \| number` | `'50%'` | 标题占位图宽度 |
| `titleHeight` | `string \| number` | `18` | 标题占位图高度 |
| `avatar` | `boolean` | `false` | 是否展示头像占位图 |
| `avatarSize` | `string \| number` | `32` | 头像占位图大小 |
| `avatarShape` | `'circle' \| 'square'` | `'circle'` | 头像占位图形状，square 为 4px 小圆角 |

| Slots | 参数 | 说明 |
| --- | --- | --- |
| `default` | `—` | loading=false 时展示的真实内容 |

### xq-count-down 倒计时

倒计时：time 传剩余毫秒数，支持盒子/纯文字样式、时分秒或分秒制式，可手动暂停恢复。

| Props | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `time` | `number` | `0` | 剩余毫秒数 |
| `autoplay` | `boolean` | `true` | 自动开始 |
| `mode` | `'hms' \| 'ms' \| 'dhms'` | `'hms'` | 时间制式 |
| `box` | `boolean` | `true` | 数字用盒子包裹 |

| Events | 回调参数 | 说明 |
| --- | --- | --- |
| `finish` | `() => void` | 倒计时结束 |
| `change` | `(remaining: number) => void` | 每秒剩余变化 |

| Expose | 签名 | 说明 |
| --- | --- | --- |
| `start` | `() => void` | 开始倒计时 |
| `stop` | `() => void` | 暂停 |
| `reset` | `(time: number) => void` | 重置剩余时间 |

### xq-count-to 数字滚动

数字滚动：value 变化时缓动滚动到目标值，支持千分位、小数位与前后缀。

| Props | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `value` | `number` | `0` | 目标数值 |
| `duration` | `number` | `1500` | 动画时长（ms） |
| `decimals` | `number` | `0` | 小数位数 |
| `thousands` | `boolean` | `false` | 千分位分隔 |
| `prefix` | `string` | `''` | 前缀符号 |
| `suffix` | `string` | `''` | 后缀单位 |
| `color` | `string` | `''` | 文字颜色，主题色名或色值 |
| `fontSize` | `string \| number` | `'inherit'` | 字号，数字按 px |
| `bold` | `boolean` | `false` | 加粗 |

| Events | 回调参数 | 说明 |
| --- | --- | --- |
| `finish` | `() => void` | 滚动到目标值 |

| Expose | 签名 | 说明 |
| --- | --- | --- |
| `start()` | `() => void` | 从当前值重新滚动到目标值 |
| `pause()` | `() => void` | 暂停在当前值 |
| `reset()` | `() => void` | 立即跳到目标值（不播动画） |
| `resume()` | `() => void` | 暂停后从当前值继续滚到目标值 |

### xq-statistic 数值统计

统计数值：标题 + 数值 + 前后缀三段式；precision 截断小数（不四舍五入）、group-separator 千分位分组、formatter 自定义格式化；title / prefix / suffix 均可用插槽替换，value-style 单独定制数值区样式。

| Props | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `value` | `number` | `0` | 数值内容，非 number / NaN 时原样展示 |
| `precision` | `number` | `0` | 小数精度，超出部分截断（不四舍五入） |
| `decimalSeparator` | `string` | `'.'` | 小数点符号 |
| `groupSeparator` | `string` | `','` | 千分位分隔符，传空串取消分组 |
| `formatter` | `(value: number) => string \| number` | `null` | 自定义格式化，返回值优先于精度与分隔符 |
| `title` | `string` | `''` | 数值标题 |
| `prefix` | `string` | `''` | 数值前缀 |
| `suffix` | `string` | `''` | 数值后缀 |
| `valueStyle` | `string \| Record<string, string>` | `''` | 数值区样式，只作用于数值文本 |
| `customClass / customStyle` | `string \| Record<string, string>` | `''` | 追加到根节点 |

| Slots | 参数 | 说明 |
| --- | --- | --- |
| `title` | `—` | 替换标题内容（放图标、提示等） |
| `prefix` | `—` | 数值区之前的内容，替换 prefix 属性 |
| `suffix` | `—` | 数值区之后的内容，替换 suffix 属性 |

| Expose | 签名 | 说明 |
| --- | --- | --- |
| `displayValue` | `ComputedRef<string>` | 当前展示的字符串数值 |

### xq-notice-bar 通知栏

通告栏：滚动展示通知公告。水平默认衔接滚动（拼接文本无缝循环），垂直与水平步进用 swiper 逐条切换；step 智能步进逐条展示，未超宽定时切换，超宽左对齐停留后跑马灯、滚完垂直过渡切下一条；支持主题、自定义颜色、左右图标、播放/暂停控制。

| Props | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `list` | `string[]` | `[]` | 滚动内容数组 |
| `type` | `'primary' \| 'success' \| 'error' \| 'info' \| 'warning' \| 'none'` | `'warning'` | 显示主题，none 无背景 |
| `mode` | `'horizontal' \| 'vertical' \| 'step'` | `'horizontal'` | 滚动模式：水平衔接 / 垂直步进 / 智能步进 |
| `isCircular` | `boolean` | `true` | 水平方向是否衔接滚动，false 时步进轮播 |
| `volumeIcon` | `boolean` | `true` | 显示左侧音量图标 |
| `volumeSize` | `number \| string` | `17` | 音量图标大小（px） |
| `moreIcon` | `boolean` | `false` | 显示右侧箭头（触发 getMore） |
| `closeIcon` | `boolean` | `false` | 显示右侧关闭图标（触发 close） |
| `autoplay` | `boolean` | `true` | 是否自动播放 |
| `playState` | `'play' \| 'paused'` | `'play'` | 播放状态 |
| `color` | `string` | `''` | 文字与图标颜色，主题色名或色值 |
| `bgColor` | `string` | `''` | 背景颜色，优先于主题背景 |
| `fontSize` | `number \| string` | `14` | 字体大小（px） |
| `speed` | `number \| string` | `80` | 滚动速度（px/秒），衔接模式与 step 跑马灯共用 |
| `duration` | `number \| string` | `2000` | 步进轮播周期（ms），仅 swiper 模式生效 |
| `stepDuration` | `number \| string` | `3000` | step 模式：未超宽时每条停留时长（ms） |
| `marqueeDelay` | `number \| string` | `3000` | step 模式：超宽文本开始跑马灯前的停留时长（ms），默认 3 秒 |
| `switchDuration` | `number \| string` | `300` | step 模式：垂直切换过渡动画时长（ms） |
| `disableTouch` | `boolean` | `true` | 禁止手动滑动切换，仅 swiper 模式生效 |
| `borderRadius` | `number \| string` | `0` | 圆角 |
| `padding` | `string \| number` | `'9px 12px'` | 内边距 |
| `show` | `boolean` | `true` | 是否显示 |
| `noListHidden` | `boolean` | `true` | list 为空时是否隐藏 |

| Events | 回调参数 | 说明 |
| --- | --- | --- |
| `click` | `(index: number) => void` | 点击通告文字；衔接模式恒为 0，步进/智能步进模式为真实下标 |
| `close` | `() => void` | 点击右侧关闭图标 |
| `getMore` | `() => void` | 点击右侧箭头 |
| `end` | `() => void` | swiper 模式或 step 模式播完一轮（回到第一条）时触发 |

| Expose | 签名 | 说明 |
| --- | --- | --- |
| `pause()` | `() => void` | 暂停滚动（记忆剩余时长） |
| `resume()` | `() => void` | 从暂停处恢复滚动 |
| `close()` | `() => void` | 手动关闭（触发 close 事件） |

### xq-circle-progress 环形进度条

圆环进度：环形快捷组件，内部复用 xq-progress 的环形绘制；支持主题色、尺寸线宽、底色与圆心插槽。

| Props | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `percent` | `number` | `0` | 圆环百分比 0-100，与 percentage 同传时本属性优先 |
| `percentage` | `number` | `0` | 圆环百分比旧名，兼容保留 |
| `type` | `string` | `''` | 主题色：primary / success / warning / error / info，设置后覆盖 activeColor |
| `activeColor` | `string` | `''` | 圆环激活部分颜色，主题色名或色值 |
| `color` | `string` | `''` | 激活色旧名，activeColor 为空时生效 |
| `inactiveColor` | `string` | `''` | 圆环底色，主题色名或色值 |
| `trackColor` | `string` | `''` | 圆环底色旧名，inactiveColor 为空时生效 |
| `width` | `number` | `100` | 整个圆环的直径（px） |
| `size` | `number` | `0` | 直径旧名（size 旧 API），大于 0 时优先于 width |
| `borderWidth` | `number` | `7` | 圆环线宽（px） |
| `strokeWidth` | `number` | `0` | 线宽旧名，大于 0 时优先于 borderWidth |
| `bgColor` | `string` | `''` | 组件背景色，默认透明 |
| `showText` | `boolean` | `true` | 无插槽时是否在圆心显示百分比 |

| Slots | 参数 | 说明 |
| --- | --- | --- |
| `default` | `{ percentage }` | 圆心内容，传入后不再渲染默认百分比 |

### xq-qrcode 二维码

二维码：纯 TS 编码（字节模式 UTF-8，版本 1-40 自动选择），view 网格渲染、全端可用。支持纠错级别 L/M/Q/H、主题色与自定义前景背景色、模块数静区与中央插槽（放 logo）；generated 返回版本 / 模块数 / 掩码等元信息，内容超长触发 error。

| Props | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `value` | `string` | `''` | 二维码内容（UTF-8），空串不渲染矩阵 |
| `size` | `number` | `200` | 二维码边长（px），正方形 |
| `level` | `'L' \| 'M' \| 'Q' \| 'H'` | `'M'` | 纠错级别：约 7% / 15% / 25% / 30% 可修正；级别越高抗遮挡越强、容量越小，非法值按 M 处理 |
| `fgColor` | `string` | `'#000000'` | 深色模块颜色，主题色名或色值 |
| `bgColor` | `string` | `'#ffffff'` | 背景色，主题色名或色值；传空串为透明背景 |
| `margin` | `number` | `4` | 静区（四周留白）宽度，单位为模块数，规范建议 4 |
| `customClass / customStyle` | `string` | `''` | 追加到根节点 |

| Events | 回调参数 | 说明 |
| --- | --- | --- |
| `generated` | `(payload: { moduleCount, version, level, maskPattern }) => void` | 生成成功，返回矩阵尺寸 / 版本（1-40）/ 纠错级别 / 掩码编号 |
| `error` | `(message: string) => void` | 生成失败（内容超出该级别容量等），保留上一次矩阵 |

| Slots | 参数 | 说明 |
| --- | --- | --- |
| `default` | `—` | 叠加在二维码中央的内容，常用于 logo；建议搭配 level=Q/H 使用 |

| Expose | 签名 | 说明 |
| --- | --- | --- |
| `refresh` | `() => void` | 重新生成（value 不变时一般无需调用） |

### xq-poster poster

分享海报：xq-popup 底部弹层承载，Canvas 合成标题 / 描述 / 封面图 / 价格（含划线价）/ 标签（最多 3 个）与二维码（复用 xq-qrcode 编码器），预览即最终导出效果；Web 保存为下载文件，App / 小程序写入相册（内置相册授权三态处理）。支持五种主题风格、自定义背景色，以及免弹层的 generate() 静默合成。

| Props | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `visible` | `boolean` | `false` | 是否显示分享弹层（v-model:visible 双向绑定） |
| `title` | `string` | `''` | 主标题，最多 2 行，超出省略 |
| `desc` | `string` | `''` | 描述文案，最多 3 行，超出省略 |
| `imageUrl` | `string` | `''` | 封面图地址（本地路径或网络 URL）；空串不渲染封面区块 |
| `price` | `string` | `''` | 现价文案（货币符号自行拼入，如 ¥129）；空串不展示价格行 |
| `originalPrice` | `string` | `''` | 原价（划线价），空串不展示 |
| `tags` | `string[]` | `[]` | 标签列表，最多展示 3 个 |
| `qrcodeValue` | `string` | `''` | 二维码内容（链接 / 文本）；空串不渲染二维码区 |
| `qrcodeLevel` | `'L' \| 'M' \| 'Q' \| 'H'` | `'M'` | 二维码纠错级别 |
| `qrcodeText` | `string` | `''` | 二维码旁提示文案（如「扫码了解详情」） |
| `type` | `string` | `'default'` | 风格：default / primary / success / warning / error，决定价格与强调色 |
| `bgColor` | `string` | `''` | 海报背景色，主题色名或色值；空串用默认纸白 |
| `brand` | `string` | `''` | 左上角品牌名 |
| `popupTitle` | `string` | `''` | 弹层标题，空串回退内置文案（跟随语言包） |
| `cancelText / saveText` | `string` | `''` | 底部按钮文案，空串回退内置文案 |
| `zIndex` | `number \| string` | `10075` | 弹层层级 |
| `customClass / customStyle` | `string` | `''` | 追加到根节点 |

| Events | 回调参数 | 说明 |
| --- | --- | --- |
| `update:visible` | `(value: boolean) => void` | 显示状态变化（v-model:visible） |
| `close` | `() => void` | 弹层关闭 |
| `generated` | `(url: string) => void` | 海报合成完成，回传 base64 dataURL（与 ref.generate() 结果一致） |
| `error` | `(message: string) => void` | 合成失败（封面图加载失败等） |
| `save` | `(ok: boolean, reason: XqPosterSaveReason) => void` | 保存结束；reason：saved / empty / denied（拒绝相册授权且未开启）/ cancel / unsupported / error |

| Expose | 签名 | 说明 |
| --- | --- | --- |
| `open` | `() => void` | 打开分享弹层并自动合成海报 |
| `close` | `() => void` | 关闭弹层 |
| `generate` | `() => Promise<string>` | 重新合成海报，返回 base64 dataURL；失败返回空串 |
| `save` | `() => Promise<boolean>` | 保存海报：Web 下载文件，App / 小程序写入相册（内置授权三态处理） |

### xq-file-preview 文件预览

多格式文件预览：图片 / PDF / Office / Markdown / 文本 / CSV / 未知格式降级。来源无关——同一套 API 支持 http(s) URL、本地临时路径、ArrayBuffer 二进制、base64（Data URL 或裸串）四种来源，组件内部归一化（App / 小程序 / 鸿蒙落盘为临时文件，Web 用 Blob URL）。不依赖公网地址、不依赖任何在线转换服务与第三方解析库。Markdown 为库内纯 TS 解析器（标题 / 粗斜体 / 列表 / 任务列表 / 引用 / 代码块 / 表格 / 链接 / 图片），五端渲染一致。

| Props | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `files` | `(XqFileItem \| string)[]` | `[]` | 文件列表；纯字符串自动包装为 { url }。对象项 url / data / base64 至少一项，data / base64 来源必须传 name（含扩展名，类型只按扩展名识别） |
| `mode` | `'list' \| 'grid' \| 'none'` | `'list'` | list 卡片列表 / grid 宫格（图片显示缩略图）/ none 不渲染列表，仅 ref 方法可用 |
| `initialIndex` | `number` | `-1` | 初始自动打开的索引；-1 不自动打开 |
| `downloadable` | `boolean` | `true` | 失败 / 不支持态是否展示「下载文件」入口 |
| `wrap` | `boolean` | `true` | 文本类是否自动换行；false 时横向滚动（适合代码） |
| `zIndex` | `number` | `0` | 查看器层级；0 取全局 z-index 配置（fileViewer，默认 10078） |
| `customClass` | `string` | `''` | 追加到根节点的类名 |

| Events | 回调参数 | 说明 |
| --- | --- | --- |
| `open` | `(payload: { file: XqFileItem, index: number }) => void` | 打开查看器；index 为列表索引，单文件 preview() 时为 -1 |
| `close` | `() => void` | 查看器关闭 |
| `error` | `(payload: { file: XqFileItem, stage: resolve \| download \| parse \| open, message: string }) => void` | 归一化 / 下载 / 解析 / 打开失败；界面同时展示失败原因与重试 |
| `download` | `(file: XqFileItem) => void` | 点击「下载文件」；Web 端组件已自动触发浏览器下载，其他端交由业务处理 |

| Slots | 参数 | 说明 |
| --- | --- | --- |
| `item` | `{ item: XqFileItem, index: number }` | 完全接管卡片；调用 ref.open(index) 打开 |
| `empty` | `—` | 空列表占位（仅 list 模式） |
| `viewer-top` | `{ current: XqFileItem }` | 查看器顶栏右侧扩展区（可放自定义操作按钮） |

| Expose | 签名 | 说明 |
| --- | --- | --- |
| `open` | `(index?: number) => void` | 打开列表中第 index 个文件，默认 0 |
| `close` | `() => void` | 关闭查看器 |
| `preview` | `(item: XqFileItem \| string) => void` | 免列表单文件直开；item 支持 { url } / { data: ArrayBuffer, name } / { base64, name } |
| `getFileTypes` | `() => string[]` | 列表内全部扩展名（去重、小写） |
| `getCurrentIndex` | `() => number` | 当前打开的文件索引；单文件 preview 时为 -1 |

### xq-file-viewer 文件查看器

文件查看器（xq-file-preview 的查看层）：全屏浮层内按文件类型分支渲染——图片画廊（swiper 多图切换 + 张数 + 圆点指示器 + 缩放）、PDF / Office（Web 用 iframe，App / 小程序落盘后 openDocument）、文本 / 代码（自动换行或横向滚动）、Markdown（库内解析器渲染）、CSV（表格），以及失败重试 / 下载兜底。通常由 xq-file-preview 内部调用，也可独立挂载，业务侧用 v-model:visible 控制。

| Props | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `visible` | `boolean` | `false` | 是否显示（v-model:visible 双向绑定） |
| `file` | `XqFileItem \| null` | `null` | 待预览的文件项；url / data / base64 三来源至少一项 |
| `gallery` | `XqFileItem[]` | `[]` | 图片画廊：当前文件为图片时，同列表内全部图片项（左右滑切换）；空数组表示单图 |
| `galleryIndex` | `number` | `-1` | 当前文件在画廊中的下标 |
| `downloadable` | `boolean` | `true` | 失败 / 不支持态是否展示下载入口 |
| `wrap` | `boolean` | `true` | 文本是否自动换行（关闭则横向滚动，适合代码） |
| `zIndex` | `number` | `0` | 层级；0 取全局 z-index 配置（fileViewer，默认 10078） |
| `customClass` | `string` | `''` | 追加到根节点的类名 |

| Events | 回调参数 | 说明 |
| --- | --- | --- |
| `update:visible` | `(value: boolean) => void` | 显示状态变化（v-model:visible） |
| `close` | `() => void` | 查看器关闭 |
| `error` | `(payload: XqFileErrorPayload) => void` | 加载 / 解析失败；payload 含 file、stage（resolve / download / parse / open）、message，界面同时展示重试与下载 |
| `download` | `(file: XqFileItem) => void` | 点击下载；Web 端组件已自动触发浏览器下载，其他端交由业务处理 |
| `galleryChange` | `(index: number) => void` | 画廊切换到第 index 张图片（宿主据此更新 galleryIndex） |

| Slots | 参数 | 说明 |
| --- | --- | --- |
| `viewer-top` | `—` | 顶栏右侧扩展区（xq-file-preview 透传的业务操作按钮区） |

| Expose | 签名 | 说明 |
| --- | --- | --- |
| `reload` | `() => void` | 重新加载当前文件（失败重试） |
| `getBranch` | `() => XqFileViewerBranch` | 当前渲染分支：image / document / text / markdown / csv / sheet / fallback |

### xq-md-inline Markdown 行内渲染

Markdown 行内节点渲染器（xq-md-inline）：渲染 parseMarkdown / parseInline 产出的 MdInline 节点数组，支持图片、行内代码、链接与粗体 / 斜体 / 删除线嵌套（递归展开，强调样式下沉到叶子文本）。是 xq-file-preview Markdown 分支的内部零件，也可独立用于自定义 Markdown 渲染。

| Props | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `nodes` | `MdInline[]` | `[]` | 行内节点列表（由 parseMarkdown / parseInline 产出） |
| `isBlock` | `boolean` | `true` | 是否作为块级容器渲染（独占一行） |
| `emphasis` | `string` | `''` | 继承的强调样式（bold / italic / strike / link，空格分隔），递归下沉到叶子文本 |
| `dark` | `boolean` | `false` | 深色背景场景（如全屏查看器）：文字 / 代码 / 链接改为深底配色 |

| Events | 回调参数 | 说明 |
| --- | --- | --- |
| `link` | `(url: string) => void` | 点击链接 |
| `image` | `(url: string) => void` | 点击图片 |

### xq-swiper 轮播图

轮播：基于原生 swiper 封装。list 支持图片对象与纯文本字符串；指示器形态（rect/dot/round/none）与数字胶囊（showNumber）两个独立属性任意组合，数字可单独出现，numberPos 独立定位、numberStyle 自定义样式、number 插槽完全接管；七个方位 + 外部渲染 + 插槽自定义；effect3d 立体效果、card 卡片模式、垂直方向、固定式左右箭头（可配图标/插槽）、固定/跟随标题；ref 暴露 setActiveItem/prev/next。

| Props | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `modelValue` | `number` | `0` | 当前激活项索引（v-model） |
| `list` | `XqSwiperItem[] \| string[]` | `[]` | 轮播数据：图片对象（图片字段名由 name 指定）或纯文本字符串 |
| `items` | `XqSwiperItem[] \| string[]` | `[]` | 兼容旧 API：与 list 二选一，同时传入时 list 优先 |
| `title` | `boolean` | `false` | 是否显示标题：取对象 title 字段，底部叠加半透明黑底白字 |
| `titleFixed` | `boolean` | `true` | 标题是否固定在容器底部：true 不随图片滑动，false 跟随每张图片 |
| `titleStyle` | `XqSwiperStyleObject` | `{}` | 标题自定义样式对象 |
| `borderRadius` | `string \| number` | `4` | 圆角，数字按全局单位补全 |
| `interval` | `string \| number` | `3000` | 自动切换时间间隔（ms） |
| `mode` | `'rect' \| 'dot' \| 'round' \| 'none'` | `'round'` | 指示器形态；none 不渲染点。数字由 showNumber 独立控制 |
| `showNumber` | `boolean` | `false` | 是否显示数字胶囊（1/3），独立于 mode：任意形态下可开启，mode=none 时数字可单独出现 |
| `numberPos` | `bottomLeft \| bottomCenter \| bottomRight \| topLeft \| topCenter \| topRight \| out` | `''` | 数字胶囊位置：不传跟随指示器同行；传入后独立渲染在指定方位（与 indicatorPos 分离布局，如 topRight） |
| `numberStyle` | `XqSwiperStyleObject` | `{}` | 数字胶囊样式对象：完全接管默认样式（背景/边框），color/fontSize 等文字样式自动下发到内层文字；不传按方位给默认（底部半透明黑底，顶部/外部透明底） |
| `height` | `string \| number` | `125` | 轮播高度，数字按全局单位补全 |
| `indicatorPos` | `bottomLeft \| bottomCenter \| bottomRight \| topLeft \| topCenter \| topRight \| out` | `'bottomCenter'` | 指示器位置；out 渲染在容器外部 |
| `indicatorColor` | `string` | `''` | 指示器激活色，主题色名或色值 |
| `indicatorInactiveColor` | `string` | `''` | 指示器非激活色，主题色名或色值；不传用半透明白（深色图片上可自定义避免发灰） |
| `effect3d` | `boolean` | `false` | 是否开启 3D 效果：露出前后项并纵向压缩非激活项 |
| `effect3dPreviousMargin` | `string \| number` | `25` | 3D 模式前后项边距（px），露出两侧的宽度 |
| `autoplay` | `boolean` | `true` | 是否自动播放 |
| `duration` | `string \| number` | `500` | 切换动画时长（ms） |
| `circular` | `boolean` | `true` | 是否循环播放 |
| `imgMode` | `string` | `'aspectFill'` | 图片裁剪模式（对齐 uni-app image mode） |
| `name` | `string` | `'image'` | 轮播项对象的图片字段名 |
| `bgColor` | `string` | `''` | 轮播背景色，主题色名或色值 |
| `direction` | `'horizontal' \| 'vertical'` | `'horizontal'` | 轮播方向 |
| `arrow` | `'always' \| 'never'` | `'never'` | 切换箭头显示时机（固定在容器两侧不随图片滑动，非循环态边缘箭头弱化） |
| `prevIcon` | `string` | `''` | 左箭头图标名（内置图标集，见 xq-icon）；不传用内置 > 形 chevron 图形 |
| `nextIcon` | `string` | `''` | 右箭头图标名（内置图标集，见 xq-icon）；不传用内置 > 形 chevron 图形 |
| `type` | `'' \| 'card'` | `''` | 轮播类型：card 卡片模式，非激活项缩小居中 |
| `cardScale` | `number` | `0.83` | card 模式二级卡缩放比例（0.1-1） |
| `trigger` | `'click' \| 'hover'` | `'click'` | 指示器触发方式（触屏端仅 click 生效） |
| `customClass / customStyle` | `string` | `''` | 追加到根节点 |

| Events | 回调参数 | 说明 |
| --- | --- | --- |
| `update:modelValue` | `(value: number) => void` | 索引变化（v-model；用户滑动后回写） |
| `change` | `(current: number) => void` | 轮播切换时触发，参数为当前激活项索引 |
| `click` | `(index: number) => void` | 点击轮播项时触发 |

| Slots | 参数 | 说明 |
| --- | --- | --- |
| `default` | `—` | 作用域插槽 { item, index }，自定义面板内容 |
| `indicator` | `—` | 作用域插槽 { current, count }，完全自定义指示器（缩略图、进度条等） |
| `number` | `—` | 作用域插槽 { current, count }，完全自定义数字胶囊内容（分段进度、高亮当前页等）；传入后默认胶囊外壳不再渲染，避免双层重影 |
| `prev / next` | `—` | 自定义左 / 右箭头内容 |

| Expose | 签名 | 说明 |
| --- | --- | --- |
| `activeIndex` | `number` | 当前激活索引（只读） |
| `goTo / setActiveItem` | `(index: number) => void` | 手动切换；负数/超界按 circular 取模或夹取 |
| `prev / next` | `() => void` | 切换至上一张 / 下一张 |

### xq-card 卡片

卡片：头部（缩略图 + 标题 + 副标题）/ 主体 / 底部三段结构，支持整体圆角、外围阴影与边框、full 贴边模式；头部与底部可整块替换，点击按区域分别派发事件。

| Props | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `title` | `string` | `''` | 头部左边的标题，超长按 200px 限宽省略 |
| `titleColor` | `string` | `''` | 标题颜色，主题色名或色值，默认正文色 |
| `titleSize` | `string \| number` | `'15'` | 标题字号，数字按 px |
| `subTitle` | `string` | `''` | 头部右边的副标题 |
| `subTitleColor` | `string` | `''` | 副标题颜色，主题色名或色值，默认提示色 |
| `subTitleSize` | `string \| number` | `'13'` | 副标题字号，数字按 px |
| `thumb` | `string` | `''` | 标题左侧缩略图地址，仅在 title 非空时显示 |
| `thumbWidth` | `string \| number` | `'30'` | 缩略图边长（正方形），数字按 px |
| `thumbCircle` | `boolean` | `false` | 缩略图是否圆形（否则 6px 圆角） |
| `padding` | `string \| number \| boolean` | `'15'` | 头部 / 主体 / 底部内边距，数字按 px，false 等价 0 |
| `border` | `boolean` | `false` | 是否显示卡片外部边框 |
| `borderRadius` | `string \| number` | `'8'` | 卡片整体圆角，数字按 px，0 为直角 |
| `margin` | `string` | `'15px'` | 卡片外边距，需带单位，如 15px、10px 15px |
| `full` | `boolean` | `false` | 与屏幕两侧不留空隙：外边距归零、宽度占满父级，margin 不生效 |
| `boxShadow` | `string` | `'none'` | 卡片外围阴影，CSS box-shadow 字符串 |
| `showHead` | `boolean` | `true` | 是否显示头部；无 title / sub-title / head 插槽时不渲染 |
| `showFoot` | `boolean` | `true` | 是否显示底部；无 foot 插槽时不渲染 |
| `headBorderBottom` | `boolean` | `true` | 头部是否显示下边框 |
| `footBorderTop` | `boolean` | `true` | 底部是否显示上边框 |
| `headStyle` | `Record<string, any>` | `{}` | 头部自定义样式对象，与内边距合并 |
| `bodyStyle` | `Record<string, any>` | `{}` | 主体自定义样式对象，与内边距合并 |
| `footStyle` | `Record<string, any>` | `{}` | 底部自定义样式对象，与内边距合并 |
| `index` | `string \| number \| Record<string, any>` | `''` | 卡片标识，点击事件原样回传，列表场景用于区分 |
| `customClass / customStyle` | `string` | `''` | 追加到根节点的类名 / 内联样式 |

| Events | 回调参数 | 说明 |
| --- | --- | --- |
| `click` | `(index: CardIndex) => void` | 点击卡片任意位置 |
| `head-click` | `(index: CardIndex) => void` | 点击头部（同时冒泡触发 click） |
| `body-click` | `(index: CardIndex) => void` | 点击主体（同时冒泡触发 click） |
| `foot-click` | `(index: CardIndex) => void` | 点击底部（同时冒泡触发 click） |

| Slots | 参数 | 说明 |
| --- | --- | --- |
| `default` | `—` | 卡片主体内容 |
| `body` | `—` | 附加到主体区域的内容，渲染在默认插槽之后 |
| `head` | `—` | 自定义头部，传入后整体替换 title / sub-title / thumb 组成的默认头部 |
| `foot` | `—` | 自定义底部内容 |

### xq-gap 间距

间距块：占位一段固定高度，可带背景色，用于分组间隔。

| Props | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `height` | `number` | `12` | 高度（px） |
| `bgColor` | `string` | `''` | 背景色，主题色名或色值，为空透明 |

### xq-status-bar 状态栏占位

状态栏占位：高度 = 系统状态栏，自定义导航栏场景使用，可带背景色。

| Props | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `bgColor` | `string` | `''` | 背景色，主题色名或色值，为空透明 |

### xq-safe-bottom 底部安全区

底部安全区占位：高度 = 设备底部安全区插入距离 safeAreaInsets.bottom（px），把内容顶离底部指示条；非全面屏机型安全区为 0 时不占位。UCSS 不支持 env()，高度由 JS 计算，onMounted 后延迟刷新一次。

| Props | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `bgColor` | `string` | `''` | 背景色，主题色名或色值，为空透明 |
| `customClass` | `string` | `''` | 追加到根节点的样式类 |
| `customStyle` | `Record<string, string> \| string` | `''` | 追加到根节点的内联样式，键值对对象或字符串 |

### xq-time-line 时间线

时间轴：xq-time-line 容器 + xq-time-line-item 节点。节点圆点 + 连接线自动衔接；支持时间戳上 / 下位置、节点类型 / 颜色 / 图标 / 空心 / 大号、垂直居中、左右交替（mode）与逆序排列（reverse）。

| Props | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `reverse` | `boolean` | `false` | 是否逆序排列：DOM 顺序不变，视觉从下往上（容器） |
| `mode` | `'start' \| 'end' \| 'alternate' \| 'alternate-reverse'` | `'start'` | 时间线与内容的相对位置：内容在轴右 / 在轴左 / 左右交替 / 反向交替（容器） |
| `timestamp` | `string` | `''` | 时间戳（节点项） |
| `hideTimestamp` | `boolean` | `false` | 是否隐藏时间戳（节点项） |
| `placement` | `'top' \| 'bottom'` | `'bottom'` | 时间戳位置：内容上方 / 下方（节点项） |
| `type` | `'primary' \| 'success' \| 'warning' \| 'danger' \| 'info'` | `''` | 节点类型，决定节点主色，danger 走主题色板的 error（节点项） |
| `color` | `string` | `''` | 节点颜色，优先级高于 type，可传主题色名或任意色值（节点项） |
| `size` | `'normal' \| 'large'` | `'normal'` | 节点尺寸：12px / 14px（带图标时 20px / 24px）（节点项） |
| `icon` | `string` | `''` | 节点图标（xq-icon 图标名），节点自动放大为圆形图标底（节点项） |
| `hollow` | `boolean` | `false` | 是否空心节点：白底 + 主色描边（节点项） |
| `center` | `boolean` | `false` | 节点与内容是否垂直居中（节点项） |
| `title` | `string` | `''` | (兼容旧版) 节点标题，渲染在内容上方（节点项） |
| `time` | `string` | `''` | (兼容旧版) 节点时间，timestamp 为空时回退使用（节点项） |
| `last` | `boolean` | `false` | (兼容旧版) 强制标记最后一项，不画连接线（节点项） |
| `customClass / customStyle` | `string` | `''` | 追加到根节点 |

| Slots | 参数 | 说明 |
| --- | --- | --- |
| `default` | `—` | 容器：放 xq-time-line-item；节点项：节点内容（任意组件） |
| `dot` | `—` | 节点项：自定义节点，完全替换默认圆点 |

### xq-pagination 分页器

分页器：layout 逗号分隔组合 prev / pager / next / jumper / sizes / total / slot / ->（其后靠右），书写顺序即显示顺序，可任意排列；所有功能排在同一行，超出屏宽可左右滑动；页码超 pagerCount 自动折叠省略号（点省略号快跳 ±(pagerCount-2) 页）；current-page / page-size 均支持 v-model 或 default-* 非受控。

| Props | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `size` | `'large' \| 'default' \| 'small'` | `'default'` | 分页大小（高 40 / 32 / 24px） |
| `background` | `boolean` | `false` | 是否为分页按钮添加背景色 |
| `pageSize` | `number` | `-` | 每页显示条目个数（v-model:page-size） |
| `defaultPageSize` | `number` | `10` | 每页默认条目个数（非受控初始值） |
| `total` | `number` | `-` | 总条目数，与 pageCount 二选一 |
| `pageCount` | `number` | `-` | 总页数，与 total 二选一；要支持 sizes 更改需使用 total |
| `pagerCount` | `number` | `7` | 最大页码按钮数，5-21 的奇数，超过折叠出省略号 |
| `currentPage` | `number` | `-` | 当前页数（v-model:current-page） |
| `defaultCurrentPage` | `number` | `1` | 当前页默认初始值（非受控初始值） |
| `layout` | `string` | `'prev, pager, next, jumper, ->, total'` | 组件布局，子组件名逗号分隔：prev / pager / next / jumper / sizes / total / slot / ->；书写顺序即显示顺序 |
| `pageSizes` | `number[]` | `[10, 20, 30, 40, 50, 100]` | 每页显示个数选择器的选项设置 |
| `sizeLabels` | `string[]` | `[]` | sizes 选项自定义文案，与 pageSizes 一一对应；缺省用内置「N 条/页」 |
| `prevText` | `string` | `''` | 替代图标显示的上一页文字；留空用内置 i18n 文案 |
| `nextText` | `string` | `''` | 替代图标显示的下一页文字；留空用内置 i18n 文案 |
| `disabled` | `boolean` | `false` | 是否禁用分页 |
| `hideOnSinglePage` | `boolean` | `false` | 只有一页时是否隐藏 |
| `customClass / customStyle` | `string` | `''` | 追加到根节点 |

| Events | 回调参数 | 说明 |
| --- | --- | --- |
| `update:currentPage` | `(value: number) => void` | 当前页变化（v-model:current-page） |
| `update:pageSize` | `(value: number) => void` | 每页条数变化（v-model:page-size） |
| `size-change` | `(value: number) => void` | pageSize 改变时触发 |
| `current-change` | `(value: number) => void` | currentPage 改变时触发 |
| `change` | `(currentPage, pageSize) => void` | currentPage 或 pageSize 更改时触发 |
| `prev-click` | `() => void` | 点击上一页按钮改变当前页时触发 |
| `next-click` | `() => void` | 点击下一页按钮改变当前页时触发 |

| Slots | 参数 | 说明 |
| --- | --- | --- |
| `default` | `—` | 自定义内容，需在 layout 中列出 slot |

| Expose | 签名 | 说明 |
| --- | --- | --- |
| `goTo` | `(page: number) => void` | 跳页，内部夹到有效范围 |

### xq-grid 宫格

宫格：columns 控制每行列数，图标 + 文字 + 徽标格子，用于功能入口区。

| Props | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `items` | `XqGridItemData[]` | `[]` | 宫格数据 icon/text/badge/disabled |
| `columns` | `number` | `4` | 每行列数 |
| `border` | `boolean` | `true` | 外边框 |
| `clickable` | `boolean` | `false` | 点击态 |

| Events | 回调参数 | 说明 |
| --- | --- | --- |
| `click` | `(item, index) => void` | 点击格子 |

### xq-table 表格

表格根组件：支持两种用法。① 组合式：表头行放 #thead 插槽，xq-tr / xq-th / xq-td 自由拼装；② 声明式：:data 传行数据，子组件 xq-table-column 声明列（prop / label / width / align / type=index|selection / sortable / filters / formatter 等），由组件渲染表头与表体。两种模式都支持 height 固定表头 / fixedHeader 吸顶 / loading / 空态。

| Props | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `border` | `boolean` | `false` | 是否带有纵向边框 |
| `stripe` | `boolean` | `false` | 是否显示斑马纹 |
| `type` | `'' \| 'selection'` | `''` | selection 开启多选（组合式模式下 tr 自动渲染复选框列；声明式用 type=selection 的列） |
| `data` | `XqTableRow[]` | `[]` | 行数据（多选时按 rowKey 匹配行对象；声明式模式为数据源） |
| `rowKey` | `string` | `''` | 行唯一键字段名，开启多选时必传 |
| `selectable` | `(row, index) => boolean` | `null` | 行禁选判断，返回 false 的行复选框禁用 |
| `emptyText` | `string` | `''` | 空数据文案，空串时取内置多语言 |
| `loading` | `boolean` | `false` | 显示加载中遮罩 |
| `height` | `number` | `0` | 表体高度 px；大于 0 时固定表头，表体在该高度内横向 / 纵向滚动 |
| `fixedHeader` | `boolean` | `false` | 表头随页面滚动吸顶（未设置 height 时生效），表体随页面滚动 |
| `stickyTop` | `number` | `0` | 吸顶表头距顶部距离 px，用于避让导航栏 |
| `contentWidth` | `number` | `0` | 内部内容总宽 px；缺省用容器宽（内容超宽时由二次封装传入列宽和，撑开横向滚动） |
| `showHeader` | `boolean` | `true` | 是否显示表头（声明式列模式生效） |
| `dynamicSlot` | `boolean` | `false` | 动态插槽模式：开启后 xq-table-column 的 slot 可写字符串作为插槽名（如 slot="action"），父组件用同名插槽 #action 接收；默认关闭时内容统一走 #cell。Web / 微信小程序端生效（微信端需页面显式引入组件，不能走 easycom），其余端原生不支持动态插槽名，自动回落到 #cell |
| `customClass` | `string` | `''` | 追加到根节点的类名 |
| `customStyle` | `string` | `''` | 追加到根节点的内联样式 |

| Events | 回调参数 | 说明 |
| --- | --- | --- |
| `selection-change` | `(rows: XqTableRow[]) => void` | 选中行变化时触发 |
| `select` | `(row: XqTableRow, rowIndex: number) => void` | 用户手动勾选某行时触发 |
| `select-all` | `(rows: XqTableRow[]) => void` | 全选时触发 |
| `sort-change` | `(prop: string, order: XqTableSortOrder) => void` | 排序状态变化（th 点击或程序化 sort / clearSort；声明式模式 sortable=true 时组件内排序） |
| `filter-change` | `(filters: Record<string, (string \| number)[]>) => void` | 声明式列筛选确认 / 重置时触发（filters 为 custom 时由业务侧过滤） |
| `row-click` | `(row: XqTableRow, index: number) => void` | 声明式模式下点击行时触发 |
| `cell-click` | `(row: XqTableRow, prop: string, index: number) => void` | 声明式模式下点击单元格时触发 |

| Slots | 参数 | 说明 |
| --- | --- | --- |
| `thead` | `—` | 组合式表头行（xq-tr head + xq-th）；有 xq-table-column 子组件时被声明式表头替代 |
| `cell` | `{ row: XqTableRow; column: XqTableColumnDef; rowIndex: number }` | 声明式自定义单元格：列设置 slot=true 后生效，按 column.prop 分支渲染；dynamic-slot 开启时作为动态插槽的回落出口 |
| `[name]` | `{ row: XqTableRow; column: XqTableColumnDef; rowIndex: number }` | 动态插槽（需 dynamic-slot）：插槽名与列的 slot 字符串一致，如 slot="action" 对应 #action；Web / 微信小程序端生效 |
| `empty` | `—` | 自定义空数据内容 |
| `default` | `—` | 组合式数据行（xq-tr + xq-td）或声明式列（xq-table-column） |

| Expose | 签名 | 说明 |
| --- | --- | --- |
| `toggleRowSelection` | `(row: XqTableRow, selected?: boolean) => void` | 切换某行选中状态，selected 为空时取反 |
| `selectionAll` | `() => void` | 全选（跳过禁选行） |
| `clearSelection` | `() => void` | 清空选中 |
| `getSelectionRows` | `() => XqTableRow[]` | 当前选中的行 |
| `sort` | `(prop: string, order: XqTableSortOrder) => void` | 程序化排序（定位 sortName 匹配的 th） |
| `clearSort` | `() => void` | 取消全部排序 |
| `getFilters` | `() => Record<string, (string \| number)[]>` | 当前生效的筛选（声明式模式，prop → 选中值列表） |
| `clearFilters` | `() => void` | 清空全部筛选并触发 filter-change（声明式模式） |
| `resize` | `() => void` | 重新测量容器宽度 |
| `containerWidth` | `number` | 容器宽度 px（供二次封装计算列宽） |

### xq-table-column 表格列（声明式）

声明式表格列：只能作为 xq-table 的子组件使用，不渲染节点，仅向 xq-table 注册列配置。存在任意 xq-table-column 子组件时，xq-table 自动切换为声明式渲染（:data + 列声明）。

| Props | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `prop` | `string` | `''` | 数据字段名 |
| `label` | `string` | `''` | 表头标题（title 为等价别名，label 优先） |
| `type` | `'' \| 'index' \| 'selection'` | `''` | index 序号列 / selection 多选列（渲染在行首，宽度 48） |
| `width` | `number \| string` | `0` | 列宽 px；静态属性 width="150" 传字符串也可；全部列定宽时可横向滚动 |
| `minWidth` | `number \| string` | `0` | 最小列宽 px，未设置 width 的列均分剩余宽度时生效 |
| `fixed` | `boolean \| string` | `false` | 固定方向（字段已预留；当前版本列固定未启用，见规划 P2） |
| `sortable` | `boolean \| 'custom'` | `false` | true 组件内排序；custom 仅触发 sort-change（服务端排序） |
| `sortMethod` | `(a, b) => number` | `null` | 自定义比较函数 |
| `sortAscIcon` | `string` | `''` | 自定义升序图标（xq-icon 内置名或图片地址） |
| `sortDescIcon` | `string` | `''` | 自定义降序图标（xq-icon 内置名或图片地址） |
| `formatter` | `(row, rowIndex) => string` | `null` | 单元格内容格式化，优先于直接取值 |
| `align` | `'left' \| 'center' \| 'right'` | `'left'` | 对齐（表头 + 单元格） |
| `headerAlign` | `'left' \| 'center' \| 'right' \| ''` | `''` | 表头单独对齐，空串跟随 align |
| `lines` | `number \| string` | `1` | 文本最多显示行数，超出省略；0 不限制 |
| `slot` | `boolean \| string` | `false` | 该列内容交给插槽渲染：true 走 xq-table 的 #cell（按 prop 分支）；字符串（如 "action"）作为插槽名，需 xq-table 开启 dynamic-slot（Web / 微信小程序端生效，其余端回落到 #cell） |
| `visible` | `boolean` | `true` | 是否显示该列 |
| `index` | `(index: number) => number` | `null` | 序号列索引换算（如分页偏移） |
| `filters` | `XqTableFilterOptionDef[] \| 'custom'` | `undefined` | 表头筛选选项；传入后表头显示筛选图标；custom 仅触发事件 |
| `filteredValue` | `(string \| number)[]` | `undefined` | 当前筛选选中值（受控） |
| `filterMultiple` | `boolean` | `true` | 筛选面板是否多选；false 单选且点选即生效 |
| `filterMethod` | `(row, values) => boolean` | `null` | 自定义筛选匹配 |

### xq-tr 表格行

表格行：仅可在 xq-table 内使用；type=selection 时自动在行首渲染复选框列。

| Props | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `head` | `boolean` | `false` | 表头行：不注册行数据、不参与斑马纹，复选框显示全选三态 |
| `keyValue` | `string` | `''` | 行键值（对应 data[rowKey] 的值），多选时必传 |
| `disabled` | `boolean` | `false` | 行禁用：复选框禁用且不参与全选 |
| `stripe` | `boolean` | `true` | 斑马纹（仅数据行生效） |
| `customClass` | `string` | `''` | 追加到根节点的类名 |
| `customStyle` | `string` | `''` | 追加到根节点的内联样式 |

### xq-th 表头单元格

表头单元格：仅可在 xq-tr 内使用；sortable 开启点击排序三态（升序 → 降序 → 取消）。

| Props | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `width` | `number` | `0` | 列宽 px；未设置时跟随 flex 布局 |
| `minWidth` | `number` | `0` | 最小列宽 px |
| `align` | `'left' \| 'center' \| 'right'` | `'left'` | 对齐方式 |
| `sortable` | `boolean` | `false` | 是否启用排序 |
| `sortName` | `string` | `''` | 排序字段名（sort-change 回传；程序化 sort 定位用） |
| `sortAscIcon` | `string` | `''` | 自定义升序图标（xq-icon 内置名或图片地址）；不传用默认双三角 |
| `sortDescIcon` | `string` | `''` | 自定义降序图标（xq-icon 内置名或图片地址）；不传用默认双三角 |
| `sortIconSize` | `number` | `12` | 排序图标尺寸 px |
| `customClass` | `string` | `''` | 追加到根节点的类名 |
| `customStyle` | `string` | `''` | 追加到根节点的内联样式 |

### xq-td 单元格

单元格：仅可在 xq-tr 内使用。

| Props | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `width` | `number` | `0` | 列宽 px；未设置时跟随 flex 布局 |
| `minWidth` | `number` | `0` | 最小列宽 px |
| `align` | `'left' \| 'center' \| 'right'` | `'left'` | 对齐方式 |
| `lines` | `number` | `0` | 文本最多显示行数，超出省略；0 不限制 |
| `customClass` | `string` | `''` | 追加到根节点的类名 |
| `customStyle` | `string` | `''` | 追加到根节点的内联样式 |

### xq-table-plus 高级表格

表格（数据驱动，二次封装 xq-table 组合组件）：columns 定义列，data 传行数据。支持序号列、多选（全选/半选）、本地排序、表头筛选、固定表头（内部滚动 / 吸顶）、横向滚动、作用域插槽、单元格 tooltip、列级事件；工具栏（title / #title / #toolbar 插槽）、悬浮在表头右上角的列设置图标（不随表格横向滚动移动，勾选控制列显示隐藏）、集成分页（pagination 透传 xq-pagination，可选客户端分页）。列字段：prop / key / title / label（title 缺省时兜底）/ type（index | selection）/ width / minWidth / align / thAlign / tdAlign / sortable / sortMethod / sortAscIcon / sortDescIcon / filters / filterData（filters 别名）/ filterMultiple / filterMethod / filteredValue / formatter / lines / tooltip（true=悬浮气泡取单元格文本，字符串=自定义文案）/ thSlot（该列表头走 #header 插槽，false 逐列关闭）/ slot / visible / index / disabled（该列复选框禁用）/ events（列级 header-click / cell-click 处理器表）。

| Props | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `columns` | `XqTableColumn[]` | `[]` | 列定义 |
| `data` | `XqTableRow[]` | `[]` | 行数据（Record<string, any>）；tree 模式下 children 字段表达层级 |
| `stripe` | `boolean` | `true` | 斑马纹 |
| `border` | `boolean` | `false` | 纵向边框（含表头下边线） |
| `loading` | `boolean` | `false` | 加载中，显示遮罩 |
| `height` | `number` | `0` | 表体高度 px；大于 0 时固定表头、表体内部滚动 |
| `fixedHeader` | `boolean` | `false` | 表头随页面滚动吸顶（未设置 height 时生效） |
| `stickyTop` | `number` | `0` | 吸顶表头距顶部距离 px，用于避让导航栏 |
| `rowKey` | `string` | `''` | 行唯一键字段名，开启多选时必传；tree 模式下必传 |
| `emptyText` | `string` | `''` | 空数据文案，空串时取内置多语言 |
| `showHeader` | `boolean` | `true` | 是否显示表头 |
| `dynamicSlot` | `boolean` | `false` | 动态插槽模式：开启后列的 slot 可写字符串作为插槽名（如 slot: "action"），父组件用同名插槽 #action 接收；默认关闭时内容统一走 #cell。Web / 微信小程序端生效（微信端需页面显式引入组件，不能走 easycom），其余端原生不支持动态插槽名，自动回落到 #cell |
| `title` | `string` | `''` | 表格标题，渲染在表格上方工具栏左侧；需要自定义内容时用 #title 插槽 |
| `showColumnSetting` | `boolean` | `true` | 是否显示列设置图标：悬浮在表头右上角（绝对定位锚定表格容器，表格横向滚动时位置不变），点击弹出列显隐面板，确定后生效，至少保留一列；关闭后不渲染图标，列显隐属性 / 事件 / 方法仍可用 |
| `columnSettingIcon` | `string` | `'setting'` | 列设置图标（xq-icon 内置名或图片地址） |
| `columnSettingDisabled` | `boolean` | `false` | 列设置禁用：图标置灰且点击无响应 |
| `visibleColumnKeys` | `string[]` | `[]` | 列显隐受控值（v-model:visibleColumnKeys）：可见列的 key 列表（key 取 prop，缺省时取 key 字段）；不传时组件内部维护，每列自身的 visible 字段作为初始值。序号列 / 多选列等无字段名的特殊列不参与，始终显示 |
| `pagination` | `boolean \| XqTablePaginationConfig` | `false` | 集成分页：表格下方渲染 xq-pagination。false 不渲染；true 启用（total 取 data 长度、每页 10 条）；对象透传 xq-pagination 的属性（total / pageSize / currentPage / layout / pageSizes / background 等），total / pageCount 都未传时 total 缺省取 data 长度 |
| `dataPageable` | `boolean` | `false` | 客户端分页开关（配合 pagination）：开启后组件按当前页码 / 每页条数自动切分 data 再渲染，序号列自动换算为全局序号；关闭时 data 原样渲染（服务端分页场景） |
| `defaultSort` | `string` | `''` | 默认排序字段 |
| `defaultSortOrder` | `'asc' \| 'desc' \| ''` | `''` | 默认排序方向 |
| `selectable` | `(row, index) => boolean` | `null` | 行可选判断，返回 false 的行复选框禁用 |
| `tree` | `boolean` | `false` | 树形表格模式：内部复用 xq-tree-table，data 需含 children 层级；开启后 rowKey 必传 |
| `cascade` | `boolean` | `true` | 树形模式多选级联：勾父带子、子全勾父自动勾、部分勾父半选 |
| `defaultExpandAll` | `boolean` | `false` | 树形模式默认展开全部（懒加载未加载节点除外） |
| `defaultExpandedRowKeys` | `(string \| number)[]` | `[]` | 树形模式默认展开的行键 |
| `indent` | `number` | `24` | 树形模式每级缩进 px |
| `lazy` | `boolean` | `false` | 树形模式懒加载开关：展开未加载节点时调用 load |
| `load` | `(row, resolve) => void` | `null` | 树形模式懒加载方法：resolve(子节点数组) 完成加载，resolve([]) 表示无子节点 |
| `childrenKey` | `string` | `'children'` | 树形模式子节点字段名 |
| `hasChildrenKey` | `string` | `'hasChildren'` | 树形模式「有子节点待加载」标记字段名（配合 lazy） |
| `filterWidth` | `number` | `160` | 筛选面板宽度 px |
| `filterMaxHeight` | `number` | `240` | 筛选面板选项区最大高度 px，超出滚动 |
| `confirmText` | `string` | `''` | 筛选面板「确定」文字，空串取内置多语言 |
| `resetText` | `string` | `''` | 筛选面板「重置」文字，空串取内置多语言 |
| `customClass` | `string` | `''` | 追加到根节点的类名 |
| `customStyle` | `string` | `''` | 追加到根节点的内联样式 |

| Events | 回调参数 | 说明 |
| --- | --- | --- |
| `selection-change` | `(rows: XqTableRow[]) => void` | 选中行变化时触发 |
| `select` | `(row: XqTableRow, index: number) => void` | 用户手动勾选某行时触发 |
| `select-all` | `(rows: XqTableRow[]) => void` | 用户手动全选时触发 |
| `sort-change` | `(prop: string, order: XqTableSortOrder) => void` | 排序状态变化：order 为空串表示取消排序；sortable 为 custom 时由业务侧排序 |
| `filter-change` | `(filters: Record<string, (string \| number)[]>) => void` | 筛选确认 / 重置时触发，filters 为 prop → 选中值列表；filters 为 custom 时由业务侧过滤 |
| `column-visible-change` | `(visibleColumns: XqTableColumn[], hiddenKeys: string[]) => void` | 列显隐变化时触发（列设置面板确定 / 重置、showColumn / hideColumn / resetColumns）：visibleColumns 为当前可见列定义，hiddenKeys 为被隐藏列的 key 列表 |
| `update:visibleColumnKeys` | `(keys: string[]) => void` | v-model:visibleColumnKeys 受控回写 |
| `update:currentPage` | `(page: number) => void` | v-model:current-page 回写（透传 xq-pagination） |
| `update:pageSize` | `(size: number) => void` | v-model:page-size 回写（透传 xq-pagination） |
| `size-change` | `(size: number) => void` | 每页条数变化（透传 xq-pagination） |
| `current-change` | `(page: number) => void` | 当前页变化（透传 xq-pagination） |
| `pagination-change` | `(currentPage: number, pageSize: number) => void` | 页码或每页条数变化（透传 xq-pagination 的 change）；配合 dataPageable 客户端分页时在此回调里同步业务状态 |
| `row-click` | `(row: XqTableRow, index: number) => void` | 点击行时触发 |
| `cell-click` | `(row: XqTableRow, prop: string, index: number) => void` | 点击单元格时触发（同时触发 row-click） |
| `header-click` | `(column: XqTableColumn, event: Event) => void` | 点击列表头时触发（含排序列）；列配置 events["header-click"] 处理器先于本事件执行 |
| `expand-change` | `(row: XqTableRow, expandedRows: XqTableRow[]) => void` | 树形模式：行展开 / 收起时触发，expandedRows 为当前全部展开行 |
| `lazy-load` | `(row: XqTableRow, children: XqTableRow[]) => void` | 树形模式：懒加载完成时触发，children 为加载到的子节点（空数组表示无子节点） |

| Slots | 参数 | 说明 |
| --- | --- | --- |
| `cell` | `{ row: XqTableRow; column: XqTableColumn; rowIndex: number }` | 自定义单元格：列设置 slot=true 后生效，按 column.prop 分支渲染（App 端与蒸汽模式不支持动态具名插槽，统一走该插槽）；tree 模式下作用域额外携带 level（行层级，根为 0）；dynamic-slot 开启时作为动态插槽的回落出口 |
| `[name]` | `{ row: XqTableRow; column: XqTableColumn; rowIndex: number; level: number }` | 动态插槽（需 dynamic-slot）：插槽名与列的 slot 字符串一致，如 slot: "action" 对应 #action；Web / 微信小程序端生效，tree 模式下额外携带 level |
| `header` | `{ column: XqTableColumn; columnIndex: number }` | 自定义表头（列级：渲染在表头单元格内） |
| `title` | `—` | 自定义工具栏左侧标题区（优先于 title 属性） |
| `toolbar` | `—` | 工具栏自定义内容区（位于标题与列设置图标之间），常用于放刷新 / 导出等操作按钮 |
| `empty` | `—` | 自定义空数据内容 |

| Expose | 签名 | 说明 |
| --- | --- | --- |
| `toggleRowSelection` | `(row: XqTableRow, selected?: boolean) => void` | 切换某行选中状态，selected 为空时取反 |
| `clearSelection` | `() => void` | 清空选中 |
| `toggleAllSelection` | `() => void` | 已全选时清空，否则选中所有可选行 |
| `getSelectionRows` | `() => XqTableRow[]` | 当前选中的行 |
| `sort` | `(prop: string, order: XqTableSortOrder) => void` | 手动排序 |
| `clearSort` | `() => void` | 取消排序 |
| `resize` | `() => void` | 重新测量容器宽度（容器尺寸变化后调用） |
| `getFilters` | `() => Record<string, (string \| number)[]>` | 当前生效的筛选（prop → 选中值列表） |
| `clearFilters` | `() => void` | 清空全部筛选并触发 filter-change |
| `toggleRowExpansion` | `(row: XqTableRow, expanded?: boolean) => void` | 树形模式：切换某行展开状态，expanded 为空时取反 |
| `expandAll` | `() => void` | 树形模式：全部展开（懒加载未加载节点跳过） |
| `collapseAll` | `() => void` | 树形模式：全部收起 |
| `showColumn` | `(key: string) => void` | 显示某列（key 为 prop，缺省时取 key 字段）；触发 column-visible-change |
| `hideColumn` | `(key: string) => void` | 隐藏某列；隐藏后会一列不剩时忽略。触发 column-visible-change |
| `resetColumns` | `() => void` | 恢复全部列显示（清空内部覆盖表，回到各列 visible 字段的初始值）；触发 column-visible-change |
| `getVisibleColumns` | `() => XqTableColumn[]` | 当前可见的列定义 |
| `getVisibleColumnKeys` | `() => string[]` | 当前可见列的 key 列表 |

### xq-tree-table 树形表格

树形表格（树形数据与懒加载，二次封装 xq-table 组合组件）：data 内 children 表达层级，首个内容列渲染展开箭头与缩进（indent）。支持懒加载（lazy + load）、级联多选（cascade，自绘三态复选框）、层内排序（sortable 每层兄弟节点间排序）、作用域插槽（#cell 额外携带 level）、单元格 tooltip、列级事件。列字段与 xq-table-plus 完全一致（label 兜底 / tooltip / thSlot / disabled / filterData / events 等）。表头筛选仅透出 filter-click 事件（无本地过滤面板）。API 语义与 xq-table-plus 对齐，table-plus 可通过 tree 属性开启同款树形模式。

| Props | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `columns` | `XqTableColumn[]` | `[]` | 列定义（复用 xq-table-plus 的列字段） |
| `data` | `XqTableRow[]` | `[]` | 树形行数据，children 字段表达层级 |
| `stripe` | `boolean` | `true` | 斑马纹 |
| `border` | `boolean` | `false` | 纵向边框（含表头下边线） |
| `loading` | `boolean` | `false` | 加载中，显示遮罩 |
| `height` | `number` | `0` | 表体高度 px；大于 0 时固定表头、表体内部滚动 |
| `fixedHeader` | `boolean` | `false` | 表头随页面滚动吸顶（未设置 height 时生效） |
| `stickyTop` | `number` | `0` | 吸顶表头距顶部距离 px，用于避让导航栏 |
| `rowKey` | `string` | `''` | 行唯一键字段名，多选 / 懒加载必传 |
| `emptyText` | `string` | `''` | 空数据文案，空串时取内置多语言 |
| `showHeader` | `boolean` | `true` | 是否显示表头 |
| `dynamicSlot` | `boolean` | `false` | 动态插槽模式：开启后列的 slot 可写字符串作为插槽名（如 slot: "action"），父组件用同名插槽 #action 接收；默认关闭时内容统一走 #cell。Web / 微信小程序端生效（微信端需页面显式引入组件，不能走 easycom），其余端原生不支持动态插槽名，自动回落到 #cell |
| `defaultSort` | `string` | `''` | 默认排序字段 |
| `defaultSortOrder` | `'asc' \| 'desc' \| ''` | `''` | 默认排序方向 |
| `selectable` | `(row, index) => boolean` | `null` | 行可选判断，返回 false 的行复选框禁用且不参与级联与全选 |
| `defaultExpandAll` | `boolean` | `false` | 默认展开全部（懒加载未加载节点除外） |
| `defaultExpandedRowKeys` | `(string \| number)[]` | `[]` | 默认展开的行键 |
| `indent` | `number` | `24` | 每级缩进 px |
| `lazy` | `boolean` | `false` | 懒加载开关：展开未加载节点时调用 load |
| `load` | `(row, resolve) => void` | `null` | 懒加载方法：resolve(子节点数组) 完成加载，resolve([]) 表示无子节点 |
| `childrenKey` | `string` | `'children'` | 子节点字段名 |
| `hasChildrenKey` | `string` | `'hasChildren'` | 「有子节点待加载」标记字段名（配合 lazy） |
| `cascade` | `boolean` | `true` | 多选级联：勾父带子、子全勾父自动勾、部分勾父半选 |
| `customClass / customStyle` | `string` | `''` | 追加到根节点 |

| Events | 回调参数 | 说明 |
| --- | --- | --- |
| `expand-change` | `(row: XqTableRow, expandedRows: XqTableRow[]) => void` | 行展开 / 收起时触发，expandedRows 为当前全部展开行 |
| `lazy-load` | `(row: XqTableRow, children: XqTableRow[]) => void` | 懒加载完成时触发，children 为加载到的子节点（空数组表示无子节点） |
| `selection-change` | `(rows: XqTableRow[]) => void` | 选中行变化时触发（含级联自动勾选的行） |
| `select` | `(row: XqTableRow, index: number) => void` | 用户手动勾选某行时触发 |
| `select-all` | `(rows: XqTableRow[]) => void` | 表头复选框全选 / 清空时触发 |
| `sort-change` | `(prop: string, order: XqTableSortOrder) => void` | 排序状态变化；sortable=true 时组件内按层内排序 |
| `row-click` | `(row: XqTableRow, index: number) => void` | 点击行时触发 |
| `cell-click` | `(row: XqTableRow, prop: string, index: number) => void` | 点击单元格时触发（同时触发 row-click） |
| `header-click` | `(column: XqTableColumn, event: Event) => void` | 点击列表头时触发（含排序列）；列配置 events["header-click"] 处理器先于本事件执行 |
| `filter-click` | `(column: XqTableColumn) => void` | 点击列表头筛选图标时触发（列配置 filters / filterData 后显示图标；tree 模式无本地过滤面板，由业务侧处理） |

| Slots | 参数 | 说明 |
| --- | --- | --- |
| `cell` | `{ row: XqTableRow; column: XqTableColumn; rowIndex: number; level: number }` | 自定义单元格：列设置 slot=true 后生效，按 column.prop 分支渲染；level 为行层级（根为 0）；dynamic-slot 开启时作为动态插槽的回落出口 |
| `[name]` | `{ row: XqTableRow; column: XqTableColumn; rowIndex: number; level: number }` | 动态插槽（需 dynamic-slot）：插槽名与列的 slot 字符串一致，如 slot: "action" 对应 #action；Web / 微信小程序端生效 |
| `header` | `{ column: XqTableColumn; columnIndex: number }` | 自定义表头 |
| `empty` | `—` | 自定义空数据内容 |

| Expose | 签名 | 说明 |
| --- | --- | --- |
| `toggleRowExpansion` | `(row: XqTableRow, expanded?: boolean) => void` | 切换某行展开状态，expanded 为空时取反 |
| `expandAll` | `() => void` | 全部展开（懒加载未加载节点跳过） |
| `collapseAll` | `() => void` | 全部收起 |
| `toggleRowSelection` | `(row: XqTableRow, selected?: boolean) => void` | 切换某行选中状态（cascade 时联动后代与祖先） |
| `clearSelection` | `() => void` | 清空选中 |
| `toggleAllSelection` | `() => void` | 已全选时清空，否则选中所有可选行 |
| `getSelectionRows` | `() => XqTableRow[]` | 当前选中的行 |
| `sort` | `(prop: string, order: XqTableSortOrder) => void` | 手动排序 |
| `clearSort` | `() => void` | 取消排序 |
| `resize` | `() => void` | 重新测量容器宽度（容器尺寸变化后调用） |

### xq-waterfall 瀑布流

瀑布流：多列布局，短列优先放置，支持测量重排与预分配两种模式。

| Props | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `items` | `XqWaterfallItem[]` | `[]` | 数据源 key/image/title/desc |
| `column` | `number` | `2` | 列数 |
| `gutter` | `number` | `12` | 列间距 px |
| `cellGap` | `number` | `12` | 单元格纵向间距 px |
| `mode` | `'measure' \| 'pre-allocate'` | `'measure'` | measure 挂载后测量重排；pre-allocate 按 imageHeight 预估 |
| `imageHeight` | `number` | `120` | pre-allocate 模式下的图片高度 px |
| `customClass` | `string` | `''` | 追加到根节点的类名 |

| Events | 回调参数 | 说明 |
| --- | --- | --- |
| `column-heights` | `(heights: number[]) => void` | 列高度变化时触发（pre-allocate 模式） |

| Slots | 参数 | 说明 |
| --- | --- | --- |
| `item` | `{ item: XqWaterfallItem; column: number; index: number }` | 单元格内容作用域插槽 |

| Expose | 签名 | 说明 |
| --- | --- | --- |
| `remeasure` | `() => void` | 手动触发测量重排（图片加载完成等场景） |

### xq-watermark 水印

水印：在容器或全屏上平铺半透明文字标识，view 平铺实现、不用 canvas、全端可用。支持多行文本、字号字重斜体、旋转角度、间距与起始偏移、层级与全屏模式；文本颜色支持主题色名，跟随暗黑模式。

| Props | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `content` | `string \| string[]` | `''` | 水印文本，数组时逐行显示，空值不渲染 |
| `fontSize` | `number` | `16` | 文本字号（px） |
| `fontWeight` | `string` | `'normal'` | 字重：normal / bold / 100-900 |
| `fontStyle` | `string` | `'normal'` | normal / italic |
| `color` | `string` | `''` | 文本颜色，主题色名或色值；默认自动跟随主题：亮色 #c0c4cc / 暗色 #5c6370 |
| `rotate` | `number` | `-22` | 旋转角度（deg），负值逆时针 |
| `gap` | `number[]` | `[100, 100]` | 瓦片间距 [水平, 垂直]（px） |
| `offset` | `number[]` | `[]` | 起始偏移 [水平, 垂直]（px），缺省为间距的一半 |
| `zIndex` | `number` | `9` | 层级 |
| `fullscreen` | `boolean` | `false` | fixed 覆盖整个视口 |
| `customClass / customStyle` | `string` | `''` | 追加到根节点 |

| Expose | 签名 | 说明 |
| --- | --- | --- |
| `refresh` | `() => void` | 重新测量容器与文本块尺寸并重排（容器尺寸变化后调用） |

### xq-lazy-load 懒加载

懒加载：基于 IntersectionObserver，进入视口后才渲染图片或自定义内容。

| Props | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `src` | `string` | `''` | 图片地址（未提供插槽时生效） |
| `errSrc` | `string` | `''` | 加载失败后的备用地址 |
| `mode` | `string` | `'aspectFill'` | image 的 mode |
| `height` | `number` | `150` | 占位/图片高度 px |
| `threshold` | `number` | `0.05` | 相交比例阈值 |
| `customClass` | `string` | `''` | 追加到根节点的类名 |

| Events | 回调参数 | 说明 |
| --- | --- | --- |
| `appear` | `` | 进入视口触发加载 |
| `loading` | `` | 图片开始加载 |
| `loaded` | `(e) => void` | 图片加载完成 |
| `error` | `(e) => void` | 加载失败 |

| Slots | 参数 | 说明 |
| --- | --- | --- |
| `default` | `` | 自定义懒加载内容（替换默认 image） |

### xq-read-more 展开阅读

展开更多：长内容按 maxHeight 折叠，点击按钮展开/收起。

| Props | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `maxHeight` | `number` | `60` | 收起状态内容高度 px |
| `openText` | `string` | `'展开阅读全文'` | 收起时按钮文字 |
| `closeText` | `string` | `'收起'` | 展开时按钮文字 |
| `color` | `string` | `''` | 按钮文字颜色，主题色名或色值 |
| `noShade` | `boolean` | `false` | 隐藏底部渐变遮罩 |
| `customClass` | `string` | `''` | 追加到根节点的类名 |

| Events | 回调参数 | 说明 |
| --- | --- | --- |
| `change` | `(expanded: boolean) => void` | 展开/收起切换 |
| `open` | `` | 展开 |
| `close` | `` | 收起 |

| Slots | 参数 | 说明 |
| --- | --- | --- |
| `default` | `` | 折叠内容 |

| Expose | 签名 | 说明 |
| --- | --- | --- |
| `open` | `() => void` | 展开 |
| `close` | `() => void` | 收起 |

### xq-image 图片

图片：带加载占位/失败重试/点击预览的增强 image。fit 五种填充模式，预览走官方 uni.previewImage（多图自动定位当前图），placeholder / error 插槽可自定义占位与失败态。

| Props | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `src` | `string` | `''` | 图片地址 |
| `fit` | `fill \| contain \| cover \| none \| scale-down \| 原生mode` | `''` | 填充模式，优先于 mode；scale-down / none 以 contain 近似 |
| `mode` | `string` | `'aspectFill'` | 填充模式（uni 原生 image mode），fit 为空串时生效 |
| `width` | `number \| string` | `'100%'` | 宽度，数字按 px |
| `height` | `number \| string` | `200` | 高度，数字按 px，auto 由内容撑开 |
| `radius` | `number` | `0` | 圆角 px |
| `showLoading` | `boolean` | `true` | 显示加载中动画 |
| `retry` | `boolean` | `true` | 失败后点击可重试 |
| `lazy` | `boolean` | `false` | 懒加载，透传原生 lazy-load |
| `showMenuByLongpress` | `boolean` | `false` | 长按显示识别菜单（透传原生） |
| `preview` | `boolean` | `false` | 点击全屏预览（官方 uni.previewImage） |
| `previewSrcList` | `string[]` | `[]` | 预览图片列表，优先于 previews |
| `previews` | `string[]` | `[]` | 预览图片列表（兼容），默认 [src] |
| `initialIndex` | `number` | `-1` | 初始预览索引；-1 时自动取 src 在列表中的位置 |
| `previewOptions` | `{ indicator, loop, longPressActions }` | `{}` | 预览配置：indicator/loop/长按菜单仅 App 端生效 |
| `customClass` | `string` | `''` | 追加到根节点的类名 |

| Events | 回调参数 | 说明 |
| --- | --- | --- |
| `loading` | `` | 开始加载 |
| `load` | `(e) => void` | 加载完成 |
| `loaded` | `(e) => void` | 加载完成（load 的兼容别名，同时触发） |
| `error` | `(e) => void` | 加载失败 |
| `show` | `` | 预览层打开 |
| `click` | `` | 点击（preview=false 时） |

| Slots | 参数 | 说明 |
| --- | --- | --- |
| `placeholder` | `—` | 加载中自定义占位，替代默认 ring 动画 |
| `error` | `—` | 加载失败自定义内容，替代默认失败态 |

| Expose | 签名 | 说明 |
| --- | --- | --- |
| `showPreview` | `(index?: number) => void` | 手动打开预览，index 缺省按 src 定位 |
| `closePreview` | `() => void` | 关闭官方预览层（uni.closePreviewImage） |

### xq-modal 对话框

模态框：v-model 受控（声明式 Props + 插槽）与函数式 useModal 两种用法并存；asyncClose 异步关闭、zoom 缩放动画、宽度圆角与四区样式可配，默认文案走内置 i18n。

| Props | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `modelValue` | `boolean` | `false` | 是否显示模态框（v-model），组件式用法入口 |
| `title` | `string` | `''（内置 i18n「提示」）` | 标题；留空取内置文案 |
| `content` | `string` | `''` | 内容文案；default 插槽存在时被替代 |
| `width` | `string \| number` | `300` | 弹窗宽度，数字按 px |
| `showTitle` | `boolean` | `true` | 是否显示标题 |
| `showConfirmButton` | `boolean` | `true` | 是否显示确认按钮 |
| `showCancelButton` | `boolean` | `false` | 是否显示取消按钮 |
| `confirmText` | `string` | `''（内置 i18n「确认」）` | 确认文案；留空取内置文案 |
| `cancelText` | `string` | `''（内置 i18n「取消」）` | 取消文案；留空取内置文案 |
| `confirmColor` | `string` | `''` | 确认按钮颜色；留空取主题 primary |
| `cancelColor` | `string` | `''` | 取消按钮颜色；留空取常规文字色 |
| `borderRadius` | `string \| number` | `8` | 圆角值，数字按 px |
| `titleStyle` | `JsonObject` | `{}` | 标题的样式 |
| `contentStyle` | `JsonObject` | `{}` | 内容的样式 |
| `cancelStyle` | `JsonObject` | `{}` | 取消按钮的样式 |
| `confirmStyle` | `JsonObject` | `{}` | 确认按钮的样式 |
| `zoom` | `boolean` | `true` | 是否开启缩放效果（false 为淡入） |
| `asyncClose` | `boolean` | `false` | 是否异步关闭，只对确认按钮有效：点击后进入 loading，由调用方回写 v-model |
| `marginTop` | `string \| number` | `0` | 纵向偏移量：正值下移、负值上移（避开键盘时传负值） |
| `maskCloseAble` | `boolean` | `—` | 点击遮罩是否关闭（maskClosable 的兼容别名，传入时优先） |
| `global` | `boolean` | `false` | 监听全局事件（useModal 默认全局），页面级传 false |
| `zIndex` | `number` | `1100` | 层级 |
| `maskClosable` | `boolean` | `true` | 点击遮罩关闭 |
| `customClass` | `string` | `''` | 追加到根节点的类名 |
| `customStyle` | `string` | `''` | 追加到根节点的内联样式 |

| Events | 回调参数 | 说明 |
| --- | --- | --- |
| `update:modelValue` | `(value: boolean) => void` | 显示状态同步，确认/取消/遮罩/关闭图标关闭时回写 false |
| `confirm` | `` | 点击确认 |
| `cancel` | `` | 点击取消 |
| `close` | `` | 关闭 |

| Slots | 参数 | 说明 |
| --- | --- | --- |
| `default` | `—` | 自定义弹窗内容区，存在时替代 content 文案 |
| `confirm-button` | `—` | 自定义确认按钮内容，存在时替代确认按钮的加载图标与文案 |

| Expose | 签名 | 说明 |
| --- | --- | --- |
| `clearLoading` | `() => void` | 通过 ref 手动清除 asyncClose 确认按钮的 loading |
| `useModal().show` | `(options) => void` | 仅确认按钮（函数式） |
| `useModal().confirm` | `(options) => void` | 确认 + 取消（函数式） |
| `useModal().confirmAsync` | `(options) => Promise<boolean>` | Promise 版确认 |
| `useModal().alertAsync` | `(options) => Promise<boolean>` | Promise 版提示 |
| `useModal().clearLoading` | `() => void` | 清除 asyncClose 的确认按钮 loading |

### xq-toast 消息提示

轻提示：函数式 useToast + `<xq-toast global />` 实例承接（无实例时回退 uni.showToast），也支持页面级实例通过 ref.show() / ref.hide() 直接调用。支持主题类型、图标开关、loading 常驻、结束后 callback / url / back 跳转。

| Props | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `global` | `boolean` | `false` | 监听全局事件（useToast 默认全局），页面级传 false |
| `zIndex` | `number` | `1000` | 层级 z-index |
| `customClass` | `string` | `''` | 追加到根节点的类名 |
| `customStyle` | `string` | `''` | 追加到根节点的内联样式 |
| `loading` | `boolean` | `false` | 常驻加载态：置 true 后每次 show 都为 loading 且不自动关闭 |

| Expose | 签名 | 说明 |
| --- | --- | --- |
| `useToast().show` | `(titleOrOptions) => void` | 显示，options 含 title/type/duration/position/mask/icon/callback/url/isTab/params/back/loading |
| `useToast().success` | `(titleOrOptions) => void` | 成功图标 |
| `useToast().error` | `(titleOrOptions) => void` | 失败图标 |
| `useToast().warning` | `(titleOrOptions) => void` | 警告图标 |
| `useToast().info` | `(titleOrOptions) => void` | 信息图标 |
| `useToast().primary` | `(titleOrOptions) => void` | primary 主题（浅蓝底无图标） |
| `useToast().loading` | `(titleOrOptions) => void` | 加载中，常驻需 close() |
| `useToast().close` | `() => void` | 关闭 |
| `ref.show(options)` | `(options?) => void` | 组件 ref 直接显示，options 同 show 参数并与组件 props 合并（调用参数优先） |
| `ref.hide()` | `() => void` | 组件 ref 手动关闭，不触发 callback / 跳转 |
| `ref.close()` | `() => void` | hide() 的别名 |

### xq-config-provider 全局配置

配置注入容器：把当前主题的类名（xq-theme-xxx）与运行时 CSS 变量下发到根节点，并在初始化与属性变化时调用全局 setTheme / setDarkMode / setLocale；size 与 zIndex 写入全局配置。适合放在应用或页面根部，多处挂载且取值不同时会互相覆盖。

| Props | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `customClass` | `string` | `''` | 追加到根节点的类名 |
| `customStyle` | `string` | `''` | 追加到根节点的内联样式 |
| `darkMode` | `'light' \| 'dark' \| 'auto'` | `''` | 暗黑模式；非法值忽略，空串表示不干预当前模式 |
| `currentTheme` | `string` | `''` | 当前主题名称，初始化与变化都调用全局 setTheme；空串不干预 |
| `currentLocale` | `string` | `''` | 国际化当前语言名称（如 zh-CN / en-US）；空串不干预 |
| `size` | `'' \| 'small' \| 'normal' \| 'large'` | `''` | 全局组件默认尺寸，写入 config.size |
| `zIndex` | `string \| number` | `''` | 全局 z-index 基准（默认 1000），弹层类组件按差值整体平移 |

| Events | 回调参数 | 说明 |
| --- | --- | --- |
| `theme-change` | `(themeName: string) => void` | 主题变化时触发，携带新主题名；首次挂载不补发初始值 |
| `mode-change` | `(mode: string) => void` | 暗黑模式变化时触发，携带新模式名；首次挂载不补发初始值 |

| Slots | 参数 | 说明 |
| --- | --- | --- |
| `default` | `—` | 需要挂载到配置顶点的子内容 |

| Expose | 签名 | 说明 |
| --- | --- | --- |
| `configProvider` | `状态对象` | 响应式主题 / 语言状态（setTheme / setDarkMode / setLocale），切换自动生效 |

### xq-swipe-action swipe-action

滑动操作：手指左滑（H5 桌面端支持按住鼠标拖动）内容层露出右侧操作区，松手按阈值吸附展开 / 收起。支持 options 配置文本按钮（type 五档色 + style 自定义）与 button 插槽完全自定义操作区（可放按钮、图片等任意内容）；v-model:show 受控 + open / close 实例方法；xq-swipe-action-group 容器内多实例互斥展开（展开新项自动收起其它项）并提供 closeAll；横向意图判定避免干扰页面纵向滚动。

| Props | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `options` | `XqSwipeActionButton[]` | `[]` | 操作按钮列表：text / type（primary / success / warning / danger / info）/ style（样式对象，如 backgroundColor，优先级高于 type）；使用 button 插槽时忽略 |
| `show` | `boolean \| null` | `null` | 当前是否展开（v-model:show）；不传（null）时组件内部自持状态 |
| `index` | `string \| number` | `''` | 事件回调标识：click / open / close 事件原样回传 |
| `name` | `string \| number` | `''` | 名称标识：组互斥与 closeAll 定位用；优先级 name > index > 挂载顺序编号 |
| `disabled` | `boolean` | `false` | 禁用滑动，内容保持原位 |
| `autoClose` | `boolean` | `true` | 点击操作按钮后自动收起；false 时保持展开由调用方控制 |
| `threshold` | `number` | `0.3` | 展开所需最小滑动比例：操作区宽 × 该比例即吸附展开，钳制到 0.5 以内 |
| `duration` | `number` | `300` | 松手后吸附动画时长（ms）；拖拽跟手阶段无动画 |
| `buttonWidth` | `number` | `68` | 单个操作按钮宽度（px），总操作区宽 = 按钮数 × buttonWidth；button 插槽模式宽度由插槽内容决定，此属性不生效 |
| `backgroundColor` | `string` | `''` | 内容层背景色，主题色名或色值；空串透明（由父级 / 单元格决定） |
| `customClass / customStyle` | `string` | `''` | 追加到根节点（xq-swipe-action 与 xq-swipe-action-group 均支持） |

| Events | 回调参数 | 说明 |
| --- | --- | --- |
| `update:show` | `(value: boolean) => void` | 展开状态变化（v-model:show） |
| `open` | `(index: string \| number, name: string \| number) => void` | 操作区展开 |
| `close` | `(index: string \| number, name: string \| number) => void` | 操作区收起 |
| `click` | `(index: string \| number, buttonIndex: number) => void` | 点击操作按钮（options 按钮）；button 插槽内容由业务自行处理点击 |

| Slots | 参数 | 说明 |
| --- | --- | --- |
| `default` | `—` | 单元格内容，随手指水平位移 |
| `button` | `—` | 完全自定义操作区（可放按钮、图片等任意内容）；使用后 options 不渲染、click 事件不触发 |

| Expose | 签名 | 说明 |
| --- | --- | --- |
| `open` | `() => void` | 展开操作区 |
| `close` | `() => void` | 收起操作区 |

### xq-swipe-action-group swipe-action-group

滑动操作组容器：包裹多个 xq-swipe-action 实现互斥展开——展开任一项自动收起组内其它项；ref 调用 closeAll() 一键收起全部。

| Props | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `customClass / customStyle` | `string` | `''` | 追加到根节点 |

| Slots | 参数 | 说明 |
| --- | --- | --- |
| `default` | `—` | 放置 xq-swipe-action 实例 |

| Expose | 签名 | 说明 |
| --- | --- | --- |
| `closeAll` | `() => void` | 收起组内全部滑动操作 |

### xq-loadmore 加载更多

加载更多：列表底部状态条，三态切换——loadmore 加载更多（可点击）/ loading 加载中 / nomore 没有更多了，文案走内置 i18n（zh-CN / en-US）。v-model:status 受控（不传则内部自持），点击「加载更多」区域派发 loadmore 事件，autoLoading 自动切到 loading 由业务在请求结束后回写状态；default 插槽完全自定义内容区。

| Props | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `status` | `XqLoadmoreStatus \| null` | `null` | 当前状态（v-model:status）：loadmore / loading / nomore；不传（null）时组件内部自持 |
| `defaultStatus` | `XqLoadmoreStatus` | `'loadmore'` | 初始状态：未绑定 v-model:status 时的起始状态 |
| `loadmoreText / loadingText / nomoreText` | `string` | `''` | 各状态文案，非空时优先于内置 i18n |
| `autoLoading` | `boolean` | `true` | 点击「加载更多」后自动切到 loading；false 时不改状态只派发事件 |
| `fontSize` | `string \| number` | `14` | 文字字号，数字按 px |
| `textColor` | `string` | `''` | 文字颜色，主题色名或色值 |
| `iconColor` | `string` | `''` | 加载指示器颜色，主题色名或色值；留空跟随主题主色 |
| `iconSize` | `string \| number` | `16` | 加载指示器尺寸，数字按 px |
| `height` | `string \| number` | `50` | 上下内边距，数字按 px |
| `customClass / customStyle` | `string` | `''` | 追加到根节点 |

| Events | 回调参数 | 说明 |
| --- | --- | --- |
| `update:status` | `(status: XqLoadmoreStatus) => void` | 状态变化（v-model:status） |
| `loadmore` | `() => void` | 点击「加载更多」区域（仅 loadmore 状态触发） |

| Slots | 参数 | 说明 |
| --- | --- | --- |
| `default` | `—` | 自定义内容区，替代状态文案 |

| Expose | 签名 | 说明 |
| --- | --- | --- |
| `load` | `() => void` | 触发加载（等价点击「加载更多」，仅 loadmore 状态生效） |
| `setStatus` | `(status: XqLoadmoreStatus) => void` | 设置状态并上报 v-model:status |

### xq-virtual-list 虚拟长列表

虚拟长列表：数据窗口化只把可视区附近的条目交给渲染层，万级数据也只渲染可视区，三端都是 O(可视区)。App 端原生 list-view（回收复用）+ sticky-section / sticky-header 原生吸顶；Web 与小程序端为 scroll-view + 自研窗口化占位降级实现，分组吸顶用 position: sticky（后一组顶替前一组）。固定行高精确定位、无跳动；groupKey 按字段分组，每组一个吸顶头；item / header 插槽自定义行与吸顶头；scrollToIndex 滚动定位；scroll / scrolltolower / scrolltoupper / item-click 事件。

| Props | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `items` | `any[]` | `[]` | 数据源 |
| `itemKey` | `string` | `''` | 条目唯一 key 字段名；留空或字段缺失时按内容下标 |
| `itemHeight` | `string \| number` | `48` | 单行高度，数字按 px；需与 item 插槽实际高度一致（固定行高时窗口精确、滚动不跳动） |
| `height` | `string \| number` | `''` | 列表可视高度，数字按 px；留空时撑满父容器（flex:1） |
| `buffer` | `string \| number` | `2` | 可视区外上下各多渲染的屏数 |
| `groupKey` | `string` | `''` | 分组吸顶：按该字段把相邻相同值归为一组，每组渲染一个吸顶头（header 插槽） |
| `headerHeight` | `string \| number` | `32` | 分组吸顶头高度，数字按 px；需与 header 插槽实际高度一致 |
| `emptyText` | `string` | `'暂无数据'` | 空数据时显示的文案 |
| `lowerThreshold` | `string \| number` | `50` | 触底距离，数字按 px |
| `upperThreshold` | `string \| number` | `50` | 触顶距离，数字按 px |
| `showScrollbar` | `boolean` | `false` | 是否显示滚动条 |
| `bounces` | `boolean` | `true` | 是否开启回弹 |
| `customClass / customStyle` | `string` | `''` | 追加到根节点 |

| Events | 回调参数 | 说明 |
| --- | --- | --- |
| `scroll` | `(payload: XqVirtualListScroll) => void` | 滚动时触发，payload 含 scrollTop / scrollLeft / scrollHeight / scrollWidth |
| `scrolltolower` | `() => void` | 滚动到底部触发（距离由 lowerThreshold 决定） |
| `scrolltoupper` | `() => void` | 滚动到顶部触发（距离由 upperThreshold 决定） |
| `item-click` | `(payload: XqVirtualListItemClick) => void` | 点击条目内容区，payload 含 item 与全量下标 index |

| Slots | 参数 | 说明 |
| --- | --- | --- |
| `item` | `{ item, index }` | 列表行内容（必写；index 为条目在完整数据源中的下标） |
| `header` | `{ group, index, count }` | 分组吸顶头内容；不写时默认显示分组值 |
| `empty` | `—` | 空数据时的自定义空态 |
| `top` | `—` | 列表顶部固定内容（不参与虚拟化） |
| `bottom` | `—` | 列表底部固定内容（不参与虚拟化），常放 xq-loadmore |

| Expose | 签名 | 说明 |
| --- | --- | --- |
| `scrollToIndex` | `(index: number) => void` | 滚动到指定下标的条目（对齐该条顶部，越界自动钳制） |
| `scrollToTop` | `() => void` | 滚动到顶部 |
| `refresh` | `() => void` | 重新测量可视高度并对齐滚动位置；行高 / 容器尺寸变化后调用，替换 items 无需调用 |


## 主题变量

主题变量全部以 `--xq-` 开头，源码为 `theme/index.scss`（亮/暗 token 各放一个 SCSS map，mixin 展开生成声明），编译产物定义在 `page` 选择器下，暗黑值写在 `prefers-color-scheme` 媒体查询里。

| 变量组 | 示例 |
|---|---|
| 类型色 | `--xq-color-primary`、`-dark`、`-disabled`、`-light`（success / warning / error / info 同构） |
| 字体色 | `--xq-text-color`、`--xq-text-color-content`、`--xq-text-color-tips`、`--xq-text-color-light` |
| 边框与分隔 | `--xq-border-color`、`--xq-divider-color` |
| 背景 | `--xq-bg-color`、`--xq-bg-color-white`、`--xq-bg-color-gray-light` |
| 字号 | `--xq-font-size-xs` ~ `--xq-font-size-xl` |
| 圆角 | `--xq-border-radius-sm` / `-base` / `-lg` / `-round` |
| 间距 | `--xq-spacing-xs` ~ `--xq-spacing-xl` |

注意：

1. App 端不支持 `:root`，不要把变量写到 `:root` 下。
2. 变量值里不能再套 `var()`，需要换色时直接覆盖具体色值。
3. 原生导航栏、tabBar、页面背景色不受这些变量控制，需要项目提供 `theme.json`。

## 已知限制

- `xq-button` 加载态为 view + 单边 border 圆环旋转动画（蒸汽模式无 CSS animation 部分属性，实测可用）；纯图标按钮对图标字体做 0.09em 垂直补偿（更换图标字体后可调 `ICON_VERTICAL_OFFSET_EM`）。
- `xq-toast` / `xq-modal` 均已实现：函数式 `useToast` / `useModal` + 页面挂载 `<xq-toast global />` / `<xq-modal global />` 承接实例，未挂载时回退官方 API。
- 自定义主题色（运行时换色）依赖 CSS 变量下发；App 端主题切换经 `xq-config-provider` 承载。
- 已完成 Web + Android 蒸汽模式编译验证（0 CSS 警告）。
