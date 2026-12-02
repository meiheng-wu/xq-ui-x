# Xq UI X 组件库规划

> 更新：2026-11-28（整体重构版）
> 工程位置：`Xq UI X/`（HBuilderX 创建的 uni-app x 项目，蒸汽模式）
> 组件库位置：`Xq UI X/uni_modules/xq-ui/`

## 1. 定位与约束

Xq UI X 是一个基于 uni-app x **蒸汽模式** 的 TS 组件库，目标是开源并上架 DCloud 插件市场。按 uni-app x 的平台限制独立设计目录分层、组件清单与功能面。

| # | 约束 | 说明 |
|---|---|---|
| 1 | 组件前缀 `xq-` | easycom 自动扫描 `uni_modules/xq-ui/components/xq-xxx/xq-xxx.uvue` |
| 2 | 只支持 TS / JS，不支持 TSX | 不做 UTS 强类型兼容；库文件后缀 `.ts`，组件用 `<script setup lang="ts">` |
| 3 | 蒸汽模式 | `manifest.json` → `"uni-app-x": { "vapor": true }`；组件写法必须同时满足蒸汽模式限制，这样 VDOM 端自然兼容 |
| 4 | Vue 3.5+ | 编译器内置 Vue 3.4.21；工程 `package.json` 声明 `vue ^3.5`，仅用到的组合式 API 子集两端一致 |
| 5 | 样式用 SCSS | 所有 `.uvue` 的 `<style lang="scss">`，主题变量用 SCSS map + mixin 生成 |
| 6 | 多语言用 vue-i18n | 演示应用与组件库内置文案都走 vue-i18n（已实测五端编译通过） |
| 7 | 页面与组件解耦 | `pages/**` 只做挂载与导航；示例内容全部在 `components/demo-*`；组件只 `emit` 不跳转 |

## 2. 平台范围（2026-11-28 实测）

用 HBuilderX 5.34 CLI 对当前工程逐端编译，结果如下。**这是平台支持的真实边界**：

| 端 | CLI 命令 | 编译器模式 | 结果 | 说明 |
|---|---|---|---|---|
| Android | `publish app-android --type appResource` | 蒸汽模式 · 字节码 | 通过 | 主目标端 |
| iOS | `publish app-ios --type appResource` | 蒸汽模式 · 字节码 | 通过 | 仅编译验证，未真机 |
| 鸿蒙 | `publish app-harmony --type appResource` | 蒸汽模式 · 字节码 | 通过 | 仅编译验证 |
| Web | `publish web` | **VDOM** | 通过 | Web 端蒸汽模式未开放，走 VDOM |
| 微信小程序 | `publish mp-weixin` | **VDOM** | 通过 | 本机开发者工具服务端口未开，不影响编译产物 |

要点：

- **蒸汽模式当前只在 App 端（Android / iOS / 鸿蒙）生效**，Web 与小程序编译为 VDOM。所以组件必须按蒸汽模式的严格限制写（见第 7 节），VDOM 端是限制的超集，自然兼容。
- vue-i18n@11 在五端均编译通过（Web / Android 已实测，鸿蒙 / iOS / 微信随工程一起编译通过）。
- 条件编译约定：`#ifdef APP` 表示 Android + iOS + 鸿蒙（蒸汽模式三端），`#ifdef WEB || MP` 表示 VDOM 端。需要 DOM 的逻辑（`document`、`MutationObserver`）只在 `#ifdef WEB` 内。

## 3. 工程结构

```
xq-uniappx-ui/                          # 仓库根目录
├─ docs/
│  ├─ PLAN.md                           # 本文档
│  ├─ COMPONENTS.md                     # 组件使用文档
│  └─ CHANGELOG-*.md                    # 改动记录
├─ .gitignore
├─ README.md
└─ Xq UI X/                             # HBuilderX 工程（演示应用）
   ├─ package.json                      # 仅演示应用的依赖：vue、vue-i18n
   ├─ main.ts                           # createApp：app.use(xqUi, {...})、app.use(i18n)
   ├─ App.uvue                          # onLaunch → initTheme()；style 引入主题 scss
   ├─ manifest.json                     # uni-app-x.vapor = true
   ├─ pages.json                        # easycom + 5 个 tab + componentsA/B/C 分包
   ├─ index.html / uni.scss
   ├─ xq-ui.theme.ts                    # 演示应用的主题列表
   ├─ locales/                          # 演示应用多语言
   │  ├─ index.ts                       # createI18n
   │  └─ langs/{zh-CN,en-US}.ts
   ├─ common/                           # 演示应用静态数据与工具
   │  ├─ components.config.ts           # 组件清单（分组、标题、中英文描述、路径）
   │  ├─ constant.ts
   │  ├─ classify.data.ts / city.ts / province.ts / index.list.ts
   │  ├─ http.interceptor.ts / request.ts
   │  └─ demo.scss
   ├─ api/index.ts                      # 演示用请求封装
   ├─ components/                       # 演示专用组件（不属于组件库）
   │  ├─ demo-page/                     # 演示页容器：标题、说明、三页签（演示/互动/API）
   │  ├─ demo-section/ demo-card/       # 小节、卡片
   │  ├─ demo-tabs/ demo-list/          # 分段选择、列表条目
   │  ├─ demo-tabbar/                   # 演示应用底部导航（经典 / 悬浮）
   │  ├─ demo-home/ demo-utils/ demo-template/ demo-about/
   │  ├─ page-nav/                      # 页面顶部标题条
   │  └─ demo-<组件名>/                  # 每个库组件的示例
   ├─ pages/
   │  ├─ example/                       # 5 个 tab 页：components / js / template / experienceMap / about
   │  ├─ componentsA/ componentsB/ componentsC/   # 组件演示分包
   │  ├─ hooks/                         # 组合式函数演示
   │  ├─ library/                       # 工具函数演示
   │  ├─ scenes/                        # 场景页：dashboard / todo / notes / favorites
   │  ├─ template/                      # 模板页：login / order / coupon / comment ...
   │  └─ other/                         # theme / locale
   └─ uni_modules/xq-ui/                # 组件库（可独立上传插件市场）
      ├─ package.json / README.md / changelog.md
      ├─ index.ts                       # 安装入口 + 统一导出
      ├─ theme/
      │  ├─ index.scss                  # --xq-* 变量（亮 / 暗 / 预设主题 / Web 强制块）
      │  └─ variables.scss              # SCSS 变量（供组件库内部与业务方 @import）
      ├─ libs/
      │  ├─ index.ts                    # 汇总导出
      │  ├─ config/                     # config.ts / zIndex.ts / color.ts / theme-tokens.ts
      │  ├─ css/                        # common.scss / style.components.scss / color.scss
      │  ├─ function/                   # 纯函数：addUnit / test / random / guid / debounce / throttle / timeFormat / deepClone / deepMerge / queryParams / colorGradient / trim / getRect / route / toast / clipboard / sys / ...
      │  ├─ hooks/                      # useTheme / useColor / useLocale / useToast / useModal / useRouter / useRect / useCountDown / useDebounce / useThrottle / useEmitter / useCompRelation
      │  ├─ request/                    # Request 类 + 拦截器 + httpPlugin
      │  ├─ store/                      # 嵌套路径读写 store 的小工具
      │  └─ util/                       # config-provider.ts / emitter.ts / system-theme.ts / area.ts / city.ts / province.ts
      ├─ locale/                        # 组件库内置文案
      │  ├─ index.ts
      │  └─ lang/{zh-CN,en-US}.ts
      ├─ types/                         # global.d.ts / components.d.ts
      ├─ static/                        # 组件库静态资源（图标字体等）
      └─ components/
         └─ xq-<name>/
            ├─ xq-<name>.uvue           # 组件实现
            ├─ types.ts                 # props / emit 类型
            └─ service.ts               # 可选：函数式调用的事件负载（toast / modal）
```

注意：示例组件统一用 `demo-` 前缀而不是 `xq-`，避免与 easycom 的组件库命名空间冲突。

## 4. 主题系统（多主题 + 暗黑）

同时保留已验证的"CSS 变量 + 媒体查询"落地方式：

### 4.1 模型

```ts
interface XqTheme {
  name: string                       // 唯一名
  label?: string                     // 展示名
  description?: string
  color?: Partial<XqThemeColor>      // 亮色色板（可只传部分，缺省回退内置蓝）
  darkColor?: Partial<XqThemeColor>  // 暗色色板（缺省由亮色 + 基线暗色自动推导）
  css?: Record<string, string>       // 主题级自定义 CSS 变量（亮）
  darkCss?: Record<string, string>   // 主题级自定义 CSS 变量（暗）
}
```

### 4.2 落地方式（分端）

| 端 | 机制 |
|---|---|
| App（蒸汽模式） | 默认值挂 `page` 选择器；暗色挂 `@media (prefers-color-scheme: dark)`，由 `uni.setAppTheme` 驱动匹配。**多主题**：每个预设主题在 scss 里生成 `.xq-theme-<name>` 类块（亮 + 暗），`useTheme().setTheme(name)` 把类打到页面根节点上（组件 `xq-config-provider` 或页面根 view 配合）。自定义色板（用户传的 color）用 `uni.setPageCssVar` / 根节点内联 `--xq-*` 兜底。 |
| Web / 小程序（VDOM） | 同上媒体查询自动跟随系统；强制模式用类覆盖（已有 `xq-theme-light` / `xq-theme-dark` 的 `!important` 块）；运行时注入用 `document.documentElement.style.setProperty`（仅 Web）。 |

### 4.3 变量命名（前缀 `--xq-`）

`--xq-color-primary` / `-primary-dark` / `-primary-disabled` / `-primary-light`，success / warning / error / info 同理；`--xq-text-color` / `-content` / `-tips` / `-light` / `-inverse`；`--xq-border-color`、`--xq-divider-color`、`--xq-mask-color`、`--xq-shadow-color`；`--xq-bg-color` / `-white` / `-gray-light`；`--xq-theme-mode`。尺寸类 `--xq-font-size-*`、`--xq-border-radius-*`、`--xq-spacing-*` 与主题无关，只定义一次。

约束（App 端限制）：变量值不能套 `var()`；组件内一律 `var(--xq-xxx, 回退值)`，回退值与亮色取值一致。

### 4.4 预设主题

`xq-ui.theme.ts`（演示应用）与 `libs/config/theme-tokens.ts`（库内置）提供：默认蓝、霞光紫、清翠绿、暖阳橙、深邃蓝，各带亮 / 暗两套。

## 5. 安装与全局 API

```ts
// main.ts
import { xqUi } from '@/uni_modules/xq-ui'
import themes from './xq-ui.theme'
app.use(xqUi, {
  theme: { themes, defaultTheme: 'xq', defaultDarkMode: 'auto', isForce: false },
  locale: { locales: [{ name: 'zh-CN', xqModal: { confirmText: '好的' } }], defaultLocale: 'zh-CN' },
  debugMode: false,
})
```

`xqUi.install` 负责：写入 config、初始化主题（`configProvider.initTheme`）、初始化内置文案（`configProvider.initLocales`）、挂载 `uni.$xq`（对齐 `uni.$u`）。同时导出 `httpPlugin`（`app.use(httpPlugin, { interceptor, requestConfig })`）。

`uni.$xq` 汇总：`queryParams / route / timeFormat / timeFrom / guid / color / getColor / sys / os / random / randomArray / deepClone / deepMerge / addUnit / test / trim / toast / debounce / throttle / getRect / clipboard / config / zIndex / mitt / formatPrice / formatName / addStyle / toStyle / kebabCase / sleep / colorGradient / hexToRgb / rgbToHex`。

## 6. 组件清单（约 99 个）

| 分类 | 组件 |
|---|---|
| 基础 | `xq-button` `xq-icon` `xq-tag` `xq-badge` `xq-avatar` `xq-avatar-cropper` `xq-link` `xq-image` `xq-text` `xq-divider` `xq-color`（色彩演示页） |
| 布局 | `xq-cell` `xq-cell-group` `xq-card` `xq-row` `xq-col` `xq-grid` `xq-grid-item` `xq-gap` `xq-layout` `xq-safe-bottom` `xq-status-bar` |
| 表单 | `xq-form` `xq-form-item` `xq-input` `xq-textarea` `xq-switch` `xq-radio` `xq-radio-group` `xq-checkbox` `xq-checkbox-group` `xq-number-box` `xq-slider` `xq-picker` `xq-search` `xq-keyboard` `xq-calendar` `xq-upload` `xq-verification-code` `xq-number-keyboard` `xq-car-keyboard` `xq-city-select` |
| 反馈 | `xq-popup` `xq-mask` `xq-transition` `xq-toast` `xq-modal` `xq-action-sheet` `xq-action-sheet-item` `xq-alert-tips` `xq-loading` `xq-loading-popup` `xq-top-tips` `xq-full-screen` |
| 导航 | `xq-navbar` `xq-tabs` `xq-tabs-swiper` `xq-tabbar` `xq-steps` `xq-back-top` `xq-sticky` `xq-subsection` `xq-section` `xq-index-list` `xq-index-anchor` `xq-dropdown` `xq-dropdown-item` |
| 数据展示 | `xq-empty` `xq-progress` `xq-line-progress` `xq-circle-progress` `xq-skeleton` `xq-collapse` `xq-collapse-item` `xq-count-down` `xq-count-to` `xq-swiper` `xq-notice-bar` `xq-row-notice` `xq-column-notice` `xq-table` `xq-th` `xq-td` `xq-tr` `xq-pagination` `xq-time-line` `xq-time-line-item` `xq-waterfall` `xq-lazy-load` `xq-read-more` `xq-line` |
| 其他 | `xq-config-provider` `xq-fab` `xq-no-network` `xq-root-portal` |

分期：第一轮已交付 6 个（button / icon / tag / divider / cell / cell-group），本轮整体重构一次性补齐到全量，按"基础 → 布局 → 表单 → 反馈 → 导航 → 数据展示 → 其他"顺序实现，每完成一类跑一次五端编译。

## 7. 开发规范（蒸汽模式 App 端样式限制）

| 规则 | 原因 |
|---|---|
| 只用 class 选择器，不用标签、ID、属性、伪类、关系选择器 | App 端只支持 class 选择器，蒸汽模式不支持关系选择器 |
| 每个节点带完整类名（BEM），不写 `.a .b` 后代选择器 | 同上 |
| 文字只放在 `<text>` 里，文字样式写在 `<text>` 上 | App 端样式不继承 |
| 容器显式写 `display: flex` 与 `flex-direction` | 默认纵向 flex，不要依赖默认值 |
| 不用 `gap` | App 端不生效，用 `margin` / `padding` |
| 不用伪元素 | App 端不支持 |
| 不用 `@keyframes` | App 端不支持，动画用 `UniElement.animate` |
| CSS 变量一律带回退值，变量值不能套 `var()` | App 端限制 |
| 不用 `:root` | App 端不支持，用 `page` |
| 优先级靠 class 属性书写顺序控制 | 单 class 选择器在 App 端"后写的优先级高"，修饰符类名要排在类型类名之后 |
| 外间距用 `customStyle` 传内联样式 | 样式隔离 2.0 下，页面类名不保证能穿透到组件根节点 |
| 只用组合式 API | 蒸汽模式不支持选项式与 mixin |
| 组件 `name` 用 `defineOptions({ name: 'xq-xxx' })` | `useParent` / `useChildren` 依赖组件名建立父子关系 |

组件目录约定：`xq-<name>/xq-<name>.uvue` + `types.ts`；props 用 `withDefaults(defineProps<Props>())`；事件用 `defineEmits<{ (e: 'xxx', ...) }>()`。

### 7.1 尺寸单位与自适应布局（uni-app x 官方推荐方案）

依据官方《长度单位》文档（`doc.dcloud.net.cn/uni-app-x/css/common/length.html`），本项目采用：

| 场景 | 单位 | 说明 |
|---|---|---|
| 字号、高度、间距、圆角、边框、阴影 | **px** | px 是逻辑像素（dp），正常写 px 在所有屏幕上大小都合适；官方明确不推荐这些属性用 rpx |
| 需要随屏宽变化的 `width`（整屏色块、图片宽度等） | **rpx** | 750rpx = 屏宽；仅用于宽度类 |
| 相对父容器的宽度、分栏 | **%** | 比 rpx 语义更准，且不需要按屏宽换算 |
| 占满剩余空间 | **flex: 1** | 宽屏适配的主力手段 |
| 发丝线 | **1px** | 不做 0.5px 处理 |

设计基准：1x 画布 **390px**，设计图数值直接 1:1 写成 px（组件库 token 以 375px 视觉稿为源，取整数化后的标准值：正文字号 14px、导航栏 44px、按钮高 40px）。间距/字号/圆角只从 token 枚举里取值，不随手造新数值。

宽屏、pad、折叠屏、横屏：**不做整页等比缩放**，靠 `flex:1` + `%` + `max-width` 限宽 + 分栏做布局适配。安全区用 `env(safe-area-inset-*)`。

`config.unit` 默认 `'px'`，`addUnit(n)` 默认补 px；需要强制 rpx 时显式传 `unit: 'rpx'`。

## 8. 文档规范

组件页组织方式：每个组件页 = 分项示例 + API 表格。

页面结构自上而下固定为：

1. `demo-section` 分项示例：每个属性单独一节，标题写属性名，说明写"这个属性会让组件变成什么样"，示例区给出该属性不同取值的效果。
2. `<demo-api name="组件名" />`：从 `common/docs.ts` 读 Props / Events / Slots 三张表，自动渲染。新增组件时只需在 `common/docs.ts` 加一条记录，示例组件末尾加一行 `<demo-api name="xxx" />`。
3. 交互区（点赞 / 收藏 / 互动次数）由 `demo-page` 统一提供。**不做体验评分与体验记录**（用户 2026-11-28 明确要求，别再补回来）。

组件文档字段：`summary`（一句话）、`props`（name / type / defaultValue / desc）、`events`（name / type / desc）、`slots`（name / desc）。

页面滚动：uni-app x 的 `page` 默认 `overflow: hidden`，**页面根节点必须是 `<scroll-view class="xq-page" scroll-y>`**；内部容器不要写 `flex: 1` 撑满视口，否则内容会被压成视口高度而无法滚动。

## 9. 验证记录

| 项目 | 结果 | 说明 |
|---|---|---|
| Android 蒸汽模式编译 | 通过 | `cli publish app-android --type appResource` |
| iOS 蒸汽模式编译 | 通过 | `cli publish app-ios --type appResource`，仅编译，未真机 |
| 鸿蒙蒸汽模式编译 | 通过 | `cli publish app-harmony --type appResource`，仅编译，未真机 |
| Web（VDOM）编译 | 通过 | `cli publish web` |
| 微信小程序（VDOM）编译 | 通过 | `cli publish mp-weixin` |
| vue-i18n 五端编译 | 通过 | 已实测 |
| px 单位方案五端编译 | 通过 | 2026-11-28 改为官方 px 方案后重编译五端均通过 |
| 组件批一（badge/avatar/text/link/row/col） | 通过 | 五端编译通过；`text-decoration` 在蒸汽模式非标准属性，已改 `text-decoration-line` |
| 组件批二（input/switch/radio+group/checkbox+group） | 通过 | 五端编译通过，无 CSS 警告 |
| Android 真机运行 | 未做 | 需要设备或模拟器 |

注意：

- HBuilderX 实例必须由用户手动启动；用 `cli open` 从终端拉起的实例会卡在启动页，任何工程 publish 都会在 100~200ms 内返回 `compilation failed` 且无日志，此时只能请用户手动重启 IDE。
- `static/` 下不能放名为 `app`、`web` 等平台的子目录，编译器会整目录忽略（`已忽略静态资源目录：static/app/`）。

重新编译的命令（需 HBuilderX 处于打开状态）：

```bash
"D:\dev\HBuilderX\cli.exe" publish web --project "c:\Users\admin\Desktop\xq\xq-uniappx-ui\Xq UI X"
"D:\dev\HBuilderX\cli.exe" publish app-android --type appResource --project "c:\Users\admin\Desktop\xq\xq-uniappx-ui\Xq UI X"
"D:\dev\HBuilderX\cli.exe" publish app-ios --type appResource --project "c:\Users\admin\Desktop\xq\xq-uniappx-ui\Xq UI X"
"D:\dev\HBuilderX\cli.exe" publish app-harmony --type appResource --project "c:\Users\admin\Desktop\xq\xq-uniappx-ui\Xq UI X"
"D:\dev\HBuilderX\cli.exe" publish mp-weixin --project "c:\Users\admin\Desktop\xq\xq-uniappx-ui\Xq UI X" --appid wx0000000000000000
```

## 10. 待决事项

| # | 事项 | 建议 |
|---|---|---|
| 1 | 内置图标字体：用哪套图标集、`.ttf` 文件来源 | 自带一套常用图标，同时保留图片图标能力 |
| 2 | 开源协议、仓库地址 | MIT |
| 3 | iOS / 鸿蒙真机验证资源 | 缺少的话只能声明"未验证" |
| 4 | 自定义样式弹层在 App 端的挂载机制 | 用 `xq-root-portal` / 页面内 fixed 兜底，真机验证后定 |
| 5 | 表单校验规则语法 | 自研精简版校验规则 |
| 6 | 是否为示例工程提供 `theme.json` | 建议提供，让原生导航栏跟随暗黑切换 |
