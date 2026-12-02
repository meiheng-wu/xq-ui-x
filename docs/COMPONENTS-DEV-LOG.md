# xq-ui 组件二开记录

> 统计口径：**"二开" = 组件首次落地后，又有后续提交对其修改 / 增强 / 重写**。
> 数据来源：`Xq UI X/uni_modules/xq-ui` 嵌套 git 仓库（69 条提交，2026-11-28 ~ 11-30）+ `docs/CHANGELOG-2026-11-28.md`。
> 组件库共 89 个组件（不含 `xq-table copy`、`xq-table-plus copy` 两个手动备份目录，二者未入库、**永远不要修改**）。

## 总览

| 分类 | 数量 | 说明 |
|---|---|---|
| A. 初始骨架组件（后被二开） | 6 | 初始化提交 `6942e52` 仅有这 6 个，全部后续被动过 |
| B. 新开发后又增强/重写 | 31 | 后续轮次中大改或修复过 |
| C. 新开发后未再改动 | 52 | 仅一次创建提交，之后零改动 |

---

## A. 初始骨架组件（6942e52，2026-11-28）—— 全部被二开过

| 组件 | 改动次数 | 后续提交 | 主要二开内容 |
|---|---|---|---|
| **xq-button** | 8 | `f92b630` `76ffbba` `a7a94dd` `6a7cb24` `bf0194e` `23d908a` | API 增强（text/link/dashed/color/autoInsertSpace 等）；danger/nativeType；图标容器 `--tail` 修饰 + `debounceTime` 防抖；loading ring 旋转 + 纯图标垂直补偿；按钮组 JS 注册制位置类（first/middle/last/single） |
| **xq-cell** | 4 | `f92b630` `5447b1b` `9dc8972` | arrow/arrow-direction 拆分、内置图标、titleWidth、icon/title/label/value/right-icon 五插槽 |
| **xq-cell-group** | 3 | `f92b630` `5447b1b` | 父子注册边框协同（末项下边框自动隐藏） |
| **xq-tag** | 3 | `f92b630` `e6fbe61` | effect 主题（light/dark/plain）、danger 别名、mini 尺寸、closeable 关闭按钮、borderColor |
| **xq-icon** | 3 | `f92b630` `5a0af11` | 内置 Material Symbols 子集图标字体（116 glyphs），`name` 支持图标名直用 |
| **xq-divider** | 2 | `f92b630` | 核心层重构适配 |

## B. 新开发后又增强/重写（32 个）

### B1. 重度二开（API 并集 / 重写 / 新能力）

| 组件 | 创建 | 二开提交 | 二开内容 |
|---|---|---|---|
| xq-popup | `f35aa63` 11-28 | `de37cf4` 11-30 | 第 21 轮全面重写：inline 模式、进出场过渡、open/opened/close/closed 时序事件、四角关闭图标、安全区、下拉关闭、beforeClose 拦截、受控关闭、root-portal 挂载 |
| xq-table | `49ac01c` 11-29 | `9a8f56f` 11-30 | 声明式列改造：`xq-table-column` 注册驱动，双模式（默认插槽组合式 / 声明式自动切换） |
| xq-checkbox / xq-checkbox-group | `f92b630` | `de7da13` | 第 19 轮重写：独立 v-model + trueValue/falseValue、min/max 数量限制、indeterminate 半选、border 形态、修复 change 载荷反向 |
| xq-radio / xq-radio-group | `f92b630` | `de7da13` | 第 20 轮重写：独立 v-model、value 标识、shape/activeColor 下发、border 形态 |
| xq-action-sheet | `444b882` 11-28 | `562d616` 11-30 | 遮罩点击关闭不回写 v-model 的 bug 修复 + API 并集重写：tips/cancelBtn/asyncClose/close(source) |
| xq-toast | service `f92b630`，组件 `357ef47` | `562d616` | 组件本体新实现（第 3 轮：position/mask/loading）；loading 改 ring 旋转（第 4 轮）；service 编程式扩展 |
| xq-modal | service `f92b630`，组件 `da95d06` | `de37cf4` | 内容区与按钮区定制增强 |
| xq-badge | `f92b630` | `ce98c56` | 第 15/16 轮：position 四角贴附、offset/isCenter、hidden/showZero/isDot、根节点 overflow visible 防裁切 |
| xq-image | `e2679fe` 11-29 | `9dc8972` 11-30 | 第 18 轮预览对齐（previewSrcList/fit/showPreview）；占位 / 失败态插槽 |
| xq-input | `f92b630` | `de7da13` | 占位样式 / 清空 / 原生属性透传等能力并集 |
| xq-textarea | `f35aa63` | `de7da13` | autosize 行数上下限、框内/框外字数统计、clearable、readonly |
| xq-slider | `e9d85b2` 11-28 | `de7da13` 11-30 | valuePosition / showEdgeValue / showStops / marks / range / 自定义滑块 |
| xq-notice-bar | `4738361` 11-29 | `9dc8972` 11-30 | 滚动与主题能力扩展 |
| xq-avatar | `f92b630` | `9dc8972` | 新增 props 与插槽 |
| xq-text | `f92b630` | `9dc8972` | 增强（+226 行） |
| xq-link | `f92b630` | `9dc8972` | 增强（+216 行） |
| xq-mask | `71d1310` 11-28 | `de37cf4` 11-30 | 弹层新能力配合调整 |
| xq-top-tips | `acd1648` 11-28 | `562d616` 11-30 | 新 props 与插槽 |
| xq-alert-tips | `4807a61` 11-28 | `562d616` 11-30 | 增强 |
| xq-keyboard | `c109130` 11-28 | `de7da13` 11-30 | 细节增强 |
| xq-number-box | `f35aa63` | `de7da13` | 细节增强 |
| xq-row / xq-col | `f92b630` | `b14ba0d` | col 补 text-align 与 click 事件，row 补 click（col 点击阻止冒泡） |
| xq-button-group | `6a7cb24` 11-29 | `23d908a` 11-29 | 第 5 轮重写：子按钮 JS 注册组内位置协议（first/middle/last/single） |
| xq-waterfall | 11-29 | 12-02 | 双实现改造：App 端条件编译切官方原生 `waterflow`/`flow-item`（回收复用），Web/小程序降级自研分列；对外 API 两端一致，列高/预测列由统一分配算法估算 |

### B2. 轻度修复 / 适配

| 组件 | 创建 | 修复提交 | 内容 |
|---|---|---|---|
| xq-loading | `1603171` | `e881bc3` | 后代选择器扁平化修复 |
| xq-verification-code | `5b25c94` | `e881bc3` | 后代选择器扁平化修复 |
| xq-circle-progress | `f74acb1` | `49ac01c` | clip 非标准属性改半宽容器裁剪（蒸汽模式兼容） |
| xq-dropdown-item | `7d703b8` | `49ac01c` | overflow-y 改 scroll-view |
| xq-loading-popup | `33c4cf0` | `de37cf4` | 配合弹层新能力微调 |

## C. 新开发后未再改动（51 个）

`xq-avatar-group` `xq-back-top` `xq-calendar` `xq-card` `xq-collapse` `xq-collapse-item` `xq-config-provider` `xq-count-down` `xq-count-to` `xq-dropdown` `xq-empty` `xq-fab` `xq-form` `xq-form-item` `xq-full-screen` `xq-gap` `xq-grid` `xq-index-item` `xq-index-list` `xq-input-otp` `xq-lazy-load` `xq-navbar` `xq-no-network` `xq-pagination` `xq-picker` `xq-progress` `xq-rate` `xq-read-more` `xq-root-portal` `xq-safe-bottom` `xq-search` `xq-section` `xq-select` `xq-skeleton` `xq-steps` `xq-sticky` `xq-subsection` `xq-swiper` `xq-switch` `xq-tabbar` `xq-table-column` `xq-table-plus` `xq-td` `xq-th` `xq-tr` `xq-time-line` `xq-time-line-item` `xq-transition` `xq-upload`

---

## 相关非组件改动

| 范围 | 提交 | 内容 |
|---|---|---|
| libs/hooks | `562d616` | useToast / useModal 同步对齐组件新 API |
| libs | `db80179` | 导出 setClipboardData / getClipboardData |
| libs/icon | `5a0af11` | codes.ts 码点表 + xq-icons.ttf 字体 |
| theme/index.scss | `5a0af11` 等 | `@font-face` 注册、SCSS 全面迁移（见 CHANGELOG 第 0 节） |
| locale | `9a8f56f` | xqTable 内置文案（暂无数据/确定/重置） |

## 复查命令

```bash
cd "Xq UI X/uni_modules/xq-ui"
# 某组件的全部提交
git log --oneline -- components/xq-button
# 所有被多次改动的组件
for d in components/xq-*/; do n=$(git log --format="%h" -- "$d" | wc -l); [ "$n" -gt 1 ] && echo "$n $(basename $d)"; done | sort -rn
```
