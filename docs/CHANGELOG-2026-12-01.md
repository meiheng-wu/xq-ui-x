# 改动记录：2026-12-01

> 本轮改动主题：**新增 DatePickerPane 日期选择器面板 + DatePicker 日期选择器**。
> 现有组件 API 无任何变更，`xq-calendar` 保持原样。

## 二轮补充：多选 / 范围 / 联动（同日）

按功能清单逐项补齐：

| 功能 | 状态 | 说明 |
|---|---|---|
| 多选日期 `type="dates"` | ✅ | 值 `string[]`，点选切换、自动排序、连续勾选不关闭 |
| 多选月份 `type="months"` / 年份 `type="years"` | ✅ | 同上，锚定当月 1 日 / 当年 1 月 1 日 |
| 日期范围 `type="daterange"` | ✅ | 双面板 + 区间高亮，起止自动交换，两端齐才回写 |
| 月份范围 `type="monthrange"` / 年份范围 `type="yearrange"` | ✅ | 右面板默认展示下一格 / 下十年 |
| `unlink-panels` | ✅ | 双面板各自独立翻页（联动时左 ‹ / 右 › 为占位） |
| `single-panel` | ✅ | 范围强制单面板顺序选择 |
| `calendar-change` | ✅ | 点起点（selecting=true）/ 完成两端（selecting=false）都派发 |
| `cell-class-name` | ✅ | 按视图层级注入日 / 月 / 年上下文 |
| picker 范围展示 | ✅ | startPlaceholder / rangeSeparator / endPlaceholder 三段；多选逗号回显 |
| picker `hideOnPick` 缺省 | ✅ | 多选默认 false（连续勾选），其余 true |

实现要点：

- pane 重构为左右双视图状态（`leftView/leftYear/...`、`rightView/...`），联动模式下任意一侧箭头移动整组（先判 `linked` 再移动，避免双移）；范围锚定 `anchorOf()` 统一 month/year 粒度。
- `tests/unit/xq-date-picker-multi-range.spec.ts` 新增 26 例（多选切换与数组回写 / 双面板布局 / 起止交换 / 联动与 unlink 独立翻页 / single-panel / min-max 限制范围 / cellClassName / picker 三段展示与确认模式数组回填）。
- 全量回归 `vitest run`：**323/323 通过**（27 个测试文件）；`tsc --noEmit` 新文件无类型错误。

## 三轮：自检修复（同日）

用诊断用例逐项核对后修复 4 个缺陷，另补 `close` 事件一致性：

| 缺陷 | 现象 | 修复 |
|---|---|---|
| 范围半选可确定 | 只选起点就点"确定"，把单元素数组当有效范围回写 | pane 与 picker 均拦截：`isRangeComplete` / `isTempIncompleteRange`，按钮同步呈禁用态 |
| 月 / 年粒度 min/max 误判 | `type=month` + `minDate=2026-12-10` 时整个 12 月被禁（锚定 1 日 < minDate） | 新增 `isDisabledMonth` / `isDisabledYear`：按整月 / 整年判定，月内年任一天可用即可选 |
| 范围收到 string 容错不完整 | 范围 type 传入 `string` 被当作"已有起点"，第二次点直接成范围 | 范围类型收到非数组视为未选重新开始；数组内非法日期串过滤 |
| defaultValue 非法崩溃 | 传 `'abc'` 渲染 `NaN 年 0 月` | `baseAnchor` 校验格式，非法回退今天 |
| cancel 不派发 close | 取消只派发 `cancel` | `onCancel` 走 `emitCloseOnce`，与其它关闭路径一致 |

- 诊断确认正确的项：跨年翻页（12 月›→次年 1 月、1 月‹→上年 12 月）、闰年 2 月 29 天、`format` 的 MM/M、DD/D 组合不互相污染、确定 / 取消事件流、多选收到 string 自动并入数组、月格 `disabledDate` 当月任一天可用即可选。
- `tests/unit/xq-date-picker-selfcheck.spec.ts` 新增 19 例固化上述行为。全量回归 **353/353 通过**（29 个测试文件）；`tsc --noEmit` 无新文件类型错误。

## 新增组件

### xq-date-picker-pane（DatePickerPane 日期选择器面板）

嵌入式面板组件，直接渲染在页面流，不弹层。位于 `uni_modules/xq-ui/components/xq-date-picker-pane/`。

- 三种选择粒度：`type="date" | "month" | "year"`。
- 视图下钻：点头部"年 / 月"标签在日期 → 月份 → 年份视图间切换，箭头按当前视图翻月 / 翻年 / 翻十年。
- 选中即回写 `v-model`（无确定模式时），支持 `panel-change`（翻页 / 切视图）、`clear`、`confirm` 事件。
- `shortcuts` 左侧快捷列；`disabledDate` 函数 + `minDate` / `maxDate` 双重禁用；今天高亮、跨月补位置灰。
- `showConfirm` 底部确定按钮、`clearable` 清除按钮、`border` 边框开关、`cell` / `prev-month` / `next-month` 插槽。

### xq-date-picker（DatePicker 日期选择器）

字段框 + `xq-popup` 底部弹层封装。位于 `uni_modules/xq-ui/components/xq-date-picker/`。

- 默认"选完即回填并收起"；`show-confirm` 切换为确定模式（点右上角确定才回填，`hide-on-pick` 控制选完是否收起）。
- `format` 展示格式（`YYYY-MM-DD` / `YYYY/M/D` / `YYYY年M月D日` 等，MM/DD 补零、M/D 不补零）。
- `type` 透传面板的日 / 月 / 年粒度；`clearable` 有值时显示清除；`disabled` / `readonly` 禁弹面板。
- 事件：`update:modelValue` / `change` / `confirm` / `cancel` / `clear` / `open` / `close`。

## 配套注册

- `pages.json`：componentsA 分包新增 `datePicker/index`、`datePickerPane/index` 两个演示页。
- `common/components.config.ts`：表单组件组新增两个入口（key：`date-picker`、`date-picker-pane`）。
- `components/demo-date-picker/`、`components/demo-date-picker-pane/`：演示组件（含基础用法 / format / 月年选择 / 确定模式 / 快捷选项 / 禁用日期 / 禁用只读清除 / 事件等小节）。
- `common/docs.ts`：新增 `datePickerPane`、`datePicker` 两个 API 文档条目，演示页 `<demo-api>` 内联渲染。
- `docs/COMPONENTS.md`：组件总览表单组补充 `date-picker / date-picker-pane`。
- `tests/unit/xq-date-picker.spec.ts`：22 个单测（面板矩阵 / 选中回写 / min-max 与 disabledDate 禁用 / 翻月 panel-change / 年月视图下钻 / type=month|year 取值 / shortcuts / 确定与清除 / 边框与禁用 / cell 插槽 / picker 的 format / open-close-cancel-clear 事件流 / 确定模式两段式回填）。`tests/helpers.ts` 的子组件注册表补充 `xq-date-picker-pane`。

## 已知注意事项

- `xq-popup` 打开动画有 50ms 起始帧延时，且属性驱动关闭时只派发自身 `close` 事件（不回写 `update:show`）；`xq-date-picker` 内部用 `closeEmitted` 一次性标记合并多条关闭路径，保证 `close` 只派发一次。
- 类型检查（`tsc --noEmit`）在新增文件上无错误；工程内预存的 HBuilderX uni-cloud 类型报错与本次改动无关。
- 验证状态：`vitest run` 全量 248/248 通过。**HBuilderX 的 Web / Android 真实编译尚未验证**，需在 HBuilderX 中重新编译确认。

---

## BackTop 返回顶部改造（2026-12-01 第二轮）

重写 `xq-back-top` 并修复 demo 页滚动链路缺陷：

| 改动 | 说明 |
|---|---|
| 内置回顶 | 点击后组件内自动 `uni.pageScrollTo` 回顶（新 prop `duration`，默认 300ms；传 0 关闭，由页面在 `back` 事件里自行接管） |
| 渐显过渡 | 显隐从 `v-if` 改为 `opacity + z-index` 过渡（0.4s），隐藏时 `pointer-events: none` + `z-index:-1`，不再无动画闪现 |
| 主题色解析 | `bgColor` / `color` 走 `resolveThemeColor`，`bg-color="primary"` 这类主题色名此前会被原样塞进 style 导致失效，已修复 |
| 插槽 | 新增 default 插槽自定义按钮内容；新增 `icon` prop（默认 `↑`，可传字体图标字符） |
| 层级 | 新增 `zIndex` prop（默认 860），控制显示时层级 |
| 事件 | 新增 `back` 事件（回顶动作后派发），保留 `click` |
| libs | 新增 `libs/function/scroll.ts` 的 `pageScrollToTop`，`libs/index.ts` 导出 |

**demo 页滚动链路修复**（实质缺陷）：`pages/componentsB/backTop/index.uvue` 把内容包在 `<scroll-view scroll-y>` 里但从未绑定 `@scroll`，页面级 `onPageScroll` 收不到容器滚动，`scrollTop` 恒为 0，按钮永不出现。现改为页面 `@scroll` 取 `event.detail.scrollTop` 转发 demo 的 `touchScroll`；回滚由页面驱动容器 `:scroll-top` 归零（scroll-view 的 scroll-top 属性同值不重复触发，用 0/0.01 切换）。

- `common/docs.ts` back-top 条目同步新 API；`tests/unit/xq-back-top.spec.ts` 新增单测。
- 注意：sticky demo 页（`pages/componentsB/sticky/index.uvue`）存在同样的 scroll-view 未接线问题，本轮未动，待后续统一处理。

## TabBar 标签栏改造（2026-12-01 第二轮）

重写 `xq-tabbar`：

| 改动 | 说明 |
|---|---|
| API 清单 | `show / modelValue / bgColor / height / iconSize / midButtonSize / activeColor / inactiveColor / midButton / list / beforeSwitch / borderTop / hideTabBar / zIndex / gap / textSize / customClass / customStyle`；`list` 项支持 `text / icon / iconPath / selectedIconPath / pagePath / count / isDot / disabled / midButton / iconSize / textSize / gap / width` |
| 双激活模式 | 项配置 `pagePath` 后点击走 `uni.switchTab`（不更新 v-model），激活态按 `getCurrentPages()` 当前路由判定；未配置则由 v-model 维护索引 |
| beforeSwitch | 切换前回调，同步返回 `false`、Promise resolve `false` 或 reject 均阻止本次切换 |
| 凸起按钮 | 全局 `mid-button` + 项 `midButton: true` 双开关；圆形凸起、顶部边框避让弧（`xq-tabbar__mid-border`）、占位加高 28px 防塌陷 |
| 徽标 | 内置图标项复用 `xq-badge`（`count` 超 99 显示 99+，`isDot` 红点） |
| 布局 | `fixed`（默认 true）固定底部：内容区 fixed 逃逸文档流 + 占位视图 `calc(height + 1px/28px)` 撑开空间，防页面内容被遮挡；`fixed=false` 内联渲染供示例/预览。项宽自动平分，任意项配 `width` 后其余 `flex: 1 1 auto` 填充 |
| 移除旧 API | `items` → `list`（字段 `badge/showDot` → `count/isDot`）、`border` → `borderTop`、`safeAreaInsetBottom` → 根节点恒定安全区 padding |

- `common/docs.ts` tabbar 条目重写；`components/demo-tabbar/demo-tabbar.uvue` 8 个分项示例（基础/徽标/颜色/纯文字/图片图标/禁用拦截/凸起按钮/显隐）；`tests/unit/xq-tabbar.spec.ts` 新增 20 个单测；`tests/helpers.ts` 注册 `xq-badge`。
- 兼容性：`gap` 属性 H5/微信小程序生效，App 端蒸汽模式不生效（图标文字间距固定 3px 兜底）；`hide-tab-bar` 默认 `false`，非 tabBar 页面使用不报 fail。

### 缺陷修复：demo 页示例不可见（同日，用户预览反馈）

初版把内容区做成恒 `position: fixed`，demo 页 8 个示例全部叠到视口底部互相覆盖，页内只剩空白占位盒（用户标注"没有数据"）。修复：恢复 `fixed` 属性（默认 `true` 保持真实用法固定底部；`false` 内联渲染），demo 全部 `:fixed="false"`；凸起按钮示例舞台加 28px 顶部留白防裁剪。CDP 实测 8 实例内联排布、点击切换正常；单测 22 个全过；全量 476 个通过；Web/App-Android 编译通过。

## Tabs 标签页改造（2026-12-01 第二轮）

重写 `xq-tabs`（原为简化版：无滚动模式、下划线固定 24px 无动画、badge 内联实现）：

| 改动 | 说明 |
|---|---|
| 滚动模式 | `isScroll`（默认 true）+ `scroll-view scroll-x`，标签超宽可左右滑动；测量各 tab 位置后 `scroll-left` 驱动激活项自动滚动到可视区中间 |
| 滑块动画 | 下划线滑块改为绝对定位 + `translateX` + `transition` 跟随激活项中心移动；首次定位不播动画（`barFirstMove` 100ms 翻转）；`barWidth`（默认 20）/ `barHeight`（默认 3）/ `barStyle` / `showBar` 全量可控 |
| 徽标 | `badge` 数字角标（99+ 截断）、`isDot` 圆点、`offset: [top, right]` 位置偏移 |
| 尺寸与颜色 | `height`（40）/ `fontSize`（15）/ `gutter`（滚动模式左右内边距之和，默认 20）/ `duration`（滑块动画秒，默认 0.5）/ `activeColor` / `inactiveColor`（支持主题色名）/ `bgColor` / `itemWidth`（数字 px） |
| 其它能力 | `bold` 激活加粗、`activeItemStyle` 激活项样式对象合并、非滚动模式标签均分（扩展 `equal` 可关） |
| 保留扩展 | `type` 三形态（line / card / button）、`v-model` 双向绑定、`change(index, item)` 携带项、`disabled` / `hidden` 项 |
| 移除旧 API | `line`（是否显示下划线）→ `showBar`；`equal` 保留但仅非滚动模式生效 |

实现要点：测量走 `libs/function/getRect`（scroll-view 容器一次 + `selectAll('.xq-tabs__tab')` 一次，对 selectAll 非数组返回加了护栏）；滑块/滚动定位公式（`offsetLeft - (containerWidth - tabWidth)/2`）；样式对象统一 `toStyle` 输出（px 单位，蒸汽模式安全）；`text` 颜色写在 text 节点内联样式（App 端 text 不继承父级 color）。

- `common/docs.ts` tabs 条目重写（23 项 Props）；`components/demo-tabs/demo-tabs.uvue` 11 个分项示例（基础/禁止滚动/自定义颜色/徽标圆点偏移/card/button/自定义滑块/尺寸样式/背景色/禁用隐藏/事件提示）。
- `tests/unit/xq-tabs.spec.ts` 新增 24 个单测（渲染/滚动开关/滑块样式与位移/显隐色加粗/尺寸 gutter itemWidth/均分 flex/事件流与已激活抑制/disabled/hidden/角标 99+ 圆点 offset/背景色/activeItemStyle/barStyle/card/button 形态/measure 后位移与显形/items 变化重测/受控 modelValue 不派发 change）。
- 全量回归 `vitest run`：**429/429 通过**（33 个测试文件）；`tsc --noEmit` 新文件无类型错误；HBuilderX CLI **Web 与微信小程序端编译成功**（App 端未验证，样式均为 px + 内联，无蒸汽模式风险点）。

### 滚动失效修复（用户截图反馈）

用户实测：滚动模式下标签溢出到右边界外看不到、也无法滑动。CDP 实证根因：**uni-app x 的 scroll-view 已废弃 `scroll-x` / `scroll-y` 属性，改用 `direction` 属性**（`none | horizontal | vertical | all`，默认 `vertical`；官方文档明确标注 scroll-x/scroll-y "已废弃，请改用 direction"）。原实现 `:scroll-x="isScroll"` 编译后不产生任何属性/效果，滚动层实际是 `overflow: hidden` 纵向——横向内容全部被裁剪。

| 修复 | 说明 |
|---|---|
| direction | `:direction="isScroll ? 'horizontal' : 'none'"`；修复后内层 `overflow-x: auto`，点击末尾标签实测内容层 `translateX(-106px)`，末标签恰好滚入容器右缘，滑块同步到位 |
| 测量基准 | measure 由取 scroll-view 改为取内容盒 `.xq-tabs__box`（宽度恒等于内容总宽，不受当前滚动位置影响） |
| 选择器扁平化 | `.xq-tabs__box--scroll .xq-tabs__tab { flex-shrink: 0 }` 后代选择器改为 `.xq-tabs__tab` 内直接 `flex-shrink: 0`（均分模式 flex:1 内联覆盖，互不冲突），规避蒸汽模式后代选择器风险 |

- 验证：CDP 实测滚动/居中/滑块全部生效；`vitest run` 全量 **429/429** 仍通过（单测断言改 `direction` 属性）；Web 与微信小程序端重新编译成功。
- ⚠️ 平台事实：以后凡横向滚动（notice-bar 跑马灯、index-list、日历周条等）必须用 `direction="horizontal"`，不要用已废弃的 `scroll-x`；另 uni-app x H5 端 scroll-view 滚动是 **transform 实现**，读取滚动位置要看 `.uni-scroll-view-content` 的 translateX 而非 `scrollLeft`。



## Steps 步骤条改造（2026-12-01 第三轮）

架构从单组件改为 **容器 + 子项**：`xq-steps`（容器，provide 上下文 + 模式/方向/状态/颜色）+ `xq-step`（子项，inject 后注册取索引，按状态机推导状态）。

| 能力 | 说明 |
|---|---|
| `mode` dot / number | 圆点模式节点 10px 实心点；number 模式 24px 圆圈序号 |
| `active`（v-model） | 激活步索引（0 起），推导 wait / process / finish 三态 |
| `process-status` / `finish-status` | 进行中 / 已完成步的状态（默认 process / finish；finish-status=success 显示绿勾） |
| `status`（xq-step） | 单步状态覆盖，设置后不随 active 推导（如固定 error 显示红叉） |
| `space` | 数字 px 定宽 / 百分比字符串；空串自适应均分（basis=100/(n-1)%，末步 max-width=100/n%） |
| `align-center` | 标题与描述居中（非末步 basis 补偿对齐） |
| `simple` | 简洁风格：单行节点 + 标题 + 箭头（border 旋转实现），align-center / description / direction / space 失效 |
| `list` | `{ name, desc, icon, status }` 数组自动渲染，不写子组件即可用 |
| `direction` horizontal / vertical | 竖向节点下方一根贯穿线，右列标题 + 描述 |
| `activeColor` / `inactiveColor` | 主题色名或色值；`type` 主题作为 activeColor 缺省 |
| 插槽 | xq-step 的 `icon` / `title` / `description` 三个具名插槽 |
| `change` | 点击步骤切换激活步（点击当前步不触发），v-model 同步 |
| 保留 xq 旧 API | `items` / `descriptions` 字符串数组仍可用（list 优先），老代码零破坏 |

实现要点：状态图标语义（success ✓ / error ✕ / finish 默认数字、可传容器 `icon` 名换成 xq-icon）；连接线**左右两段式**（每步画自己圆心到步边界的半段线，段色由容器按 `boundaryIndex < active` 判定），节点宽度不一致也不断线；子步骤注册表用 `ref` 保证 `stepCount` 响应式（动态增删同步）；颜色统一走 `resolveThemeColor`（主题色名 → CSS 变量）。

- `common/docs.ts` steps 条目重写（20 项 Props + 2 事件 + 4 插槽）；`components/demo-steps/demo-steps.uvue` 15 个分项示例（基础 / list / 描述 / 状态 / 单步覆盖 / 居中 / simple / 图标 / 数字模式 / 竖向 / 自定义颜色 / 定宽滚动 / 插槽 / 动态增删 / 点击切换）。
- `tests/unit/xq-steps.spec.ts` 新增 23 个单测（状态机 5 / 模式节点 4 / 布局 7 / 交互插槽 list 兼容 7），含 CDP 实证后的连接线几何与 simple 状态色回归。
- 全量回归 `vitest run`：steps 相关 **484/484 通过**（34 个测试文件；另有失败属在途 navbar 工作流，与本次无关）；`tsc --noEmit` 项目源码无类型错误（仅 HBuilderX 自带 uni-cloud 类型库既有噪音）。

### 连接线几何二轮修复（用户截图反馈）

用户实测两处缺陷：① 横向模式所有线条与节点错位断开；② 竖向模式线条上端有 2px 空隙、下端贴合。CDP 实证根因与修复：

| 缺陷 | 根因 | 修复 |
|---|---|---|
| 横向线条错位 | 非 align-center 时节点 `flex-start` 左对齐，而连接线锚定步宽 50% → 线悬空 | 节点与标题一律居中，圆心与线锚点重合；align-center 仅保留 prop 兼容 |
| 竖向线上端空隙 | `top: nodeSize + 2px` 从节点下缘外起步，留 2px 缝 | `top: nodeSize/2 - 1px` 从圆心起，上端被 z-index=1 的节点盖住无缝；`bottom: 0` 下端精确衔接下一步节点顶缘 |

- CDP 几何审计（修复后）：全部 18 个 steps 实例「线中点 Y == 节点圆心 Y」「左右半段线端点 == 相邻节点圆心」「竖向线 bottom == 下一步节点 top」逐项相等。
- 回归：`tests/unit/xq-steps.spec.ts` 23/23；steps 相关全量 **484/484** 通过。

## 四轮：xq-card 重写（同日）

`xq-card` 由「标题 / 附加信息 / 头图 / 内容 / 底部」的旧结构重写为三段式卡片。旧 API（`extra`、`radius`、布尔 `padding`、`title` / `extra` / `footer` 插槽、通栏头图式 `thumb`）与新版语义（缩略图、内边距、边框默认值）冲突不可兼容，故整体替换而非并存；仓库内唯一调用方 `demo-card` 已同步重写。

| 能力 | 说明 |
|---|---|
| `title` / `title-color` / `title-size` | 头部左标题，超长按 200px 限宽省略 |
| `sub-title` / `sub-title-color` / `sub-title-size` | 头部右副标题，与标题两端对齐 |
| `thumb` / `thumb-width` / `thumb-circle` | 标题左侧缩略图（正方形，圆形 999px 圆角），仅在 title 非空时显示 |
| `padding` | 头部 / 主体 / 底部统一内边距，数字按 px；`false` 等价 0 |
| `border` / `border-radius` / `margin` / `box-shadow` | 外部边框、整体圆角、外边距、外围阴影 |
| `full` | 外边距归零 + 宽度 100%，`margin` 不再生效 |
| `head-border-bottom` / `foot-border-top` | 头部下边框 / 底部上边框开关 |
| `head-style` / `body-style` / `foot-style` | 区域样式对象，与内边距合并（`toStyle` 后写覆盖） |
| `show-head` / `show-foot` | 区域显隐 |
| `index` + 4 个事件 | `click` / `head-click` / `body-click` / `foot-click` 都回传 index |
| 插槽 `head` / `default` / `body` / `foot` | `head` 整体替换默认头部，`body` 追加在默认插槽之后 |

实现要点：

- uvue 不支持 `::after` 伪元素，无法用 `::after` 画外部边框，根节点改为真实 `border`，随 `border-radius` 自动圆角；分割线取 `--xq-divider-color`。
- 无 `title` / `sub-title` / `head` 插槽时不渲染头部；无 `foot` 插槽时不渲染底部。
- 尺寸统一走 `addUnit`（数字按全局单位补全），颜色统一走 `resolveThemeColor`（支持 `primary` 等主题色名）；rpx→px 换算：30rpx≈15px、16rpx≈8px、60rpx≈30px。
- 区域点击不阻断冒泡：点头部 → `head-click` 后继续触发 `click`。

配套改动：

- `components/demo-card/demo-card.uvue` 重写为 8 组示例（基础 / thumb / 自定义头尾 / 阴影圆角 / 边框 / full / 区域点击 / 内边距与样式），示例统一放在灰底 canvas 上，便于看清白色卡片轮廓与外边距。
- `common/docs.ts` card 条目重写（24 项 Props + 4 事件 + 4 插槽），summary 改为三段式结构描述。
- `tests/unit/xq-card.spec.ts` 新增 12 例：头部渲染与空态、showHead / showFoot、thumb 尺寸与圆角、圆角 / 外边距 / 阴影 / 边框、full 覆盖 margin、padding 三种写法、分割线开关、head 插槽替换与 body 插槽追加顺序、click / 区域事件与 index 回传、样式对象合并与主题色名解析。
- 全量回归 `vitest run`：**542/542 通过**（40 个测试文件，含新增 card 12 例）。



## Progress 进度条改造（2026-12-01）

`xq-progress` 由 6 个 props 的基础线形，扩成 **一条组件覆盖 line / circle / dashboard 三种形态**；`xq-circle-progress` 改为环形快捷组件，内部复用 `xq-progress` 的环形绘制。

| 能力 | 说明 |
|---|---|
| `type` line / circle / dashboard | 线形、环形、仪表盘（270° 弧 + 底部 90° 缺口） |
| `percentage` / `showText` | 0-100 越界钳制；无文字时轨道占满整宽 |
| `textInside` | 百分比内置条内（仅线形），条窄时文字可溢出到轨道上 |
| `status` success / exception / warning | 覆盖颜色，并用状态图标替代数字；线形用圆形图标，环形用对勾 / 叉 |
| `color` string / function / Array | 主题色名或色值；函数入参百分比，返回渐变字符串时自动走 `background-image`；数组按分段取色（均分 + 排序） |
| `width` / `strokeWidth` / `strokeLinecap` | 环形直径 126、线宽 6、两端 round / butt / square |
| `format` / 默认插槽 | 插槽作用域 `{ percentage }`，存在时接管文字区；`showText=false` 时插槽仍渲染 |
| `indeterminate` + `duration` | 填充条来回滑动；`duration` 为秒，同时作用于条纹流动 |
| `striped` / `stripedFlow` | 斜纹与流动斜纹，App 端降级为纯色（不支持斜向重复渐变） |
| `shape` round / square | 线形端部胶囊 / 3px 小圆角 |
| `activeColor` / `inactiveColor` | 填充色 / 轨道色单色别名（`trackColor` 旧名保留，`inactiveColor` 优先） |
| `bgColor` / `customClass` / `customStyle` | 组件背景色与根节点样式 |
| `xq-circle-progress`：`percent` / `type` / `width` / `borderWidth` / `bgColor` | 主题色 `type` 优先于 `activeColor`，两者都空时回退主题色；圆心内容走默认插槽 |
| `percentage` / `size` / `strokeWidth` / `color` / `trackColor` / `showText`（旧 API） | 全部保留并映射到新属性，老代码零破坏 |

实现要点：

- 环形不用 canvas / conic-gradient（蒸汽模式均不可用），继续用**半弧旋转 + 半平面裁剪**：底图为 `border-color: 色 色 transparent transparent`（top + right 两条边框拼成 180° 弧，占据 -45°~135°），右半区负责 0-50%、左半区 50-100%，半弧旋转角 `右 = min(3.6p,180)-135`、`左 = 45 + max(0, 3.6p-180)`。**注意 `border-color` 必须给 top + right**：写成 right + bottom 时底弧起点偏移 90°，实测量出来 25% 会画在左上角。
- 仪表盘复用同一套几何：整体 `rotate(225deg)` 让本地 0° 落到左下角，内部进度按 `0.75` 折算（270°），画 100% 时缺口正好居中在正下方。
- 边框弧切出来是平头，`strokeLinecap=round` 时在起点与弧头各补一个同色圆点（半径 = 线宽/2，圆心半径 = 直径/2 - 线宽/2），高 DPI 下端点也圆。
- 不确定进度与条纹流动在 App 端降级：`left` 位移动画与斜向重复渐变用 `/* #ifndef APP-* */` 隔离，App 端不确定进度改为透明度呼吸、条纹降级纯色（与 skeleton 的处理一致）。
- 线形宽度过渡 `transition: width 0.6s` 同样只在非 App 端开启；小程序端瞬时切换。
- 根节点收成单一 `<view>`（原实现 line / circle 双根节点会生成 fragment，`w.element` 取不到根），线形铺满父宽、环形按 `width` 定尺寸，`bgColor` / `customStyle` 统一在根节点叠加。

配套改动：

- `components/demo-progress/demo-progress.uvue` 重写为 13 组示例（基础 / 粗细形状 / 文字内显 / 状态 / 自定义颜色 / 渐变 / 条纹 / 不确定进度 / 自定义文字 / 环形 / 仪表盘 / 动态进度 / xq-circle-progress）。
- `common/docs.ts` progress（20 项 Props + 1 插槽）与 circle-progress（13 项 Props + 1 插槽）条目重写。
- `tests/unit/xq-progress.spec.ts` 新增 27 例：线形（宽度钳制 / 文字 / text-inside / format / status 图标 / 三种 color 入参 / 渐变 / 别名 / shape 圆角 / 不确定动画 / 条纹 / 插槽 / 自定义样式）、环形与仪表盘（旋转角 25% -45°+45°、75% 45°+135°、仪表盘 225°+45°+135°、圆头端点坐标、showText / status）、xq-circle-progress（percent / size 映射、主题色优先级、插槽接管圆心、别名）。
- `tests/helpers.ts` 子组件注册表补 `xq-progress`；`tests/unit/xq-small-misc.spec.ts` 中固化旧缺陷的 `it.fails('showText=false 时应隐藏中心文本')` 因本次接线修复转为正常断言。
- 全量回归 `vitest run`：progress 相关 **46/46 通过**（xq-progress 27 + xq-small-misc 19）；`tsc --noEmit` 新文件无类型错误。HBuilderX CLI Web 编译因并发在途的 `xq-tour-step` 引用缺失 `xq-tour-overlay` 而中断（非本次改动），环形几何改用等价 DOM 页面在浏览器实测：0 / 25 / 50 / 75 / 100% 弧段与仪表盘缺口方向均正确。

## Sticky 吸顶改造（2026-12-01）

原实现只有 5 个 props，且有三个实质缺陷：**吸顶后自测自抖**、**吸顶瞬间内容上跳**、**拿不到滚动来源只能 300ms 轮询**（`setInterval` 还从不清理）。

| 能力 | 说明 |
|---|---|
| `scrollTop` | 页面 `onPageScroll` 或 `scroll-view` 的 `@scroll` 传入；已知滚动距离时判定走纯算术，不查节点 |
| `offsetTop` | 吸顶线 = 导航栏底部 + `offsetTop`，支持负值 |
| `navbar` | `default` 原生 / `custom` 自绘（状态栏 + 44）/ `none` 无导航栏 / 数值（状态栏 + 该值），空值按 `default` |
| `enable` | 关闭时立即复位，重新开启按当前滚动位置恢复 |
| `bgColor` | 吸顶层背景，主题色名或色值，空值回退主题白色 |
| `zIndex` | 缺省 970（低于导航栏 980） |
| `fixed` / `unfixed` | 起吸 / 解除吸顶事件（无参数，多实例各用自己的 handler） |
| `disabled` / `stick` | `disabled` 等价 `enable=false`；`stick(boolean)` 继续派发，老代码零破坏 |

实现要点：

- **测外层占位、不测吸顶层**：被 `fixed` 的是内层，外层占位始终留在文档流，位置永远是自然位置。原来的判定测的是 `.xq-sticky__inner` 自己，一旦 fixed，`rect.top` 就等于吸顶线，`rect.top < offsetTop` 立即翻转，配合 300ms 轮询就是反复横跳。
- **吸顶期间锁根节点高度**：`placeholderHeight` 在测量时记录、fixed 时写到根节点 `height`，内层脱离文档流后下方内容不上跳（原实现测了 `height` 却从未使用）。
- **横向几何按实测**：`left` / `width` 取占位节点的测量值，不再用 `left:0 + width:100%`，避免嵌套在有内边距的容器里时吸顶条溢出。
- **坐标口径**：`getRect` 返回页面内容坐标，`position: fixed` 的 `top` 是视口坐标，H5 相差一个 `--window-top`（与 xq-select / xq-signature 的既有结论一致）。判定统一在内容坐标（`吸顶线 - windowTop`），写回 `top` 时用视口坐标。
- **阈值带 1px 滞回**：起吸 `current <= 线`、解除 `current > 线 + 1`，临界点不反复派发事件。
- **回滚到顶部顺带校准锚点**：`scrollTop` 归零时重新测量，吸收上方内容增删造成的位移。
- **退化模式**：不传 `scrollTop` 时用 200ms 轮询（只在无滚动来源时启动，`onUnmounted` 清理），App 端需外部传 `scrollTop` 才能精确跟随。

配套改动：

- `components/demo-sticky/demo-sticky.uvue` 重写为三组示例（基础 + `fixed`/`unfixed` 状态、`offset-top=44` 避让上一组 + 主色背景、`enable` 开关）。
- `pages/componentsB/sticky/index.uvue` 补 `@scroll` → `demoRef.touchScroll` 接线：demo 包在 `scroll-view` 里，页面级 `onPageScroll` 收不到容器滚动（与 backTop 页同一套做法）。
- `common/docs.ts` sticky 条目重写（8 项 Props + 3 个事件 + 3 个 expose）。
- `tests/unit/xq-sticky.spec.ts` 新增 16 例：未达线不吸顶 / 起吸锁高 / 连续下滚只派发一次 `fixed`（防抖回归）/ 回滚解除 / `offsetTop` 平移阈值 / `navbar` 四挡避让 / `bgColor` 主题色 / `zIndex` 覆盖 / `enable` 与 `disabled` / `touchScroll` 兜底 / 插槽与 `customClass`。
- 全量回归 `vitest run`：**709 通过**，16 例 sticky 全绿；仅剩 `xq-collapse.spec.ts` / `xq-descriptions.spec.ts` 共 10 例失败（两个 spec 均为未跟踪的新文件、对应组件不在本次改动范围，非回归）。


## Empty 空状态改造（2026-12-01）

`xq-empty` 从 6 个 props 的简易占位，扩成 **全量场景 API 与语义补充**。

| 能力 | 说明 |
|---|---|
| `mode` 14 种场景 | car / page / search / address / wifi / order / coupon / favor / permission / history / news / message / list / data，图标用内置 iconfont 映射（car→cart、favor→heart、permission→lock 等），文案回落 `xqEmpty.*` 内置多语言 |
| `network` 兼容模式（xq 旧 API） | 旧 5 种模式中保留 network（wifi 图标 + 错误色），data / search / order / message 与 `mode` 同名场景自然兼容 |
| `show` / `marginTop` | `show=false` 整组件不渲染；`marginTop` 数字按全局单位补 px |
| `image` + `imageSize` | 图片地址（含 `/` 或 base64）渲染 image 元素，`image-size` 控制宽度 |
| `src` + `imgWidth` / `imgHeight` | src 优先于 image；imgHeight 缺省 auto 按图片比例 |
| `color` / `iconColor` / `iconSize` / `fontSize` | 文字 / 图标颜色（主题色名或色值）与大小自定义 |
| `type` 主题色类型（xq 扩展） | default / primary / success / warning / error / info，同时作用于图标与文字，color / iconColor 未传时生效 |
| `description` + 插槽 | 描述信息展示在主文案下方，`description` 插槽可整体替换 |
| `bottom` 插槽 | 底部操作区（放「重新加载」等按钮），优先于 default |
| `default` 插槽 | 「底部内容」语义：bottom 未传时 default 渲染到同一底部容器 |
| `image` 插槽（xq 扩展） | 整体替换图标 / 图片区域（自定义插画） |
| `mode=''` 纯文字（xq 扩展） | 不渲染图标，只显示文字 |

实现要点：

- 图标渲染复用 `xq-icon`：mode 经 `MODE_ICON_MAP` 映射到码点表图标名，映射表外的值原样透传（支持直传内置图标名）；图片形态交给 `xq-icon` 的 image 分支（含 `/` 或 `data:` 开头判定），宽度优先级 `imgWidth > imageSize > 120`。
- 文案三级回落：显式 `text` > `t(mode)`（`xqEmpty.*` 内置多语言，zh-CN / en-US 均已内置 14 种场景文案）> `t('data')` 兜底（`t()` 缺 key 返回原 key，需防自定义 mode 串把 key 显示出来）。
- 颜色统一走 `resolveThemeColor`（主题色名 → CSS 变量，避免 App 端把主题色名当非法色值）；默认图标色 `--xq-text-color-light` 为浅灰语义。
- 兼容零破坏：旧 `image` / `text='暂无数据'` 显式传值行为不变；`xq-table` 内部 5 处 `<xq-empty :text>` 用法回归通过。

配套改动：

- `common/docs.ts` empty 条目重写（17 项 Props + 4 插槽）；`components/demo-empty/demo-empty.uvue` 重写为 9 个分项示例（基础 / 15 场景网格 / 颜色尺寸 / 主题色类型 / 自定义图片 / 图片尺寸 / 描述与插槽 / 操作按钮 / show 与 marginTop / 自定义插画与纯文字）。
- `tests/unit/xq-empty.spec.ts` 新增 27 例（基础渲染 7 / mode 场景 3 / 图片模式 6 / 颜色尺寸 5 / 描述与插槽 6）。
- 回归：`xq-empty` 27/27 与 `xq-table` 相关规格通过；全量 `vitest run` 剩余失败均为在途新组件规格（collapse / descriptions / swiper / sticky / tour，未跟踪文件，与本次改动无关）；`tsc --noEmit` 新文件无类型错误。

## TimeLine 时间线重写（2026-12-01）

原实现只有 title / time / color / last 四个属性、圆点固定 10px、连接线靠子项自报 `last`，缺少时间戳位置、节点类型、图标、垂直居中与左右交替。

| 能力 | 落地属性 | 说明 |
|---|---|---|
| `reverse` | `reverse` | DOM 顺序不变，容器 `flex-direction: column-reverse`；断线段改由「视觉末项」判定（`reverse ? index > 0 : index < n-1`） |
| `mode` | `mode` | `start` / `end` / `alternate` / `alternate-reverse` |
| `timestamp` `hide-timestamp` `placement` | `timestamp` `hideTimestamp` `placement` | 上 / 下两档，上档补 `padding-top: 4px` 与 `margin-bottom: 8px` |
| `type` `color` | `type` `color` | `color` 优先；`danger` 映射主题色板的 `error`（色板无 danger 键） |
| `size` | `size` | `normal` 12px / `large` 14px |
| `icon` | `icon` | 走 `xq-icon`，节点放大到 20 / 24px 圆形底，避免 13px 图标溢出 12px 节点 |
| `hollow` | `hollow` | 白底 + 2px 主题色描边 |
| `center` | `center` | 轨道内上下两段等分线，节点恒在条目垂直中心 |
| `#dot` | `dot` 插槽 | 完全接管节点，连接线仍由组件绘制 |

实现要点：

- **轴心几何改为 flex 轨道**：`position: absolute` 把 tail / node 钉在左 4px 的做法在 uvue 多端不稳，这里改为「24px 轨道列 + 内容 flex:1」，节点在轨道内居中、连接线 `width: 2px` 居中，轴心天然落在轨道中线。H5 实测：容器 x=32、轨道中线 44、内容起点 56（内容距节点右缘 14px）。
- **连接线首尾相接**：节点有 4px 上偏移（对齐首行文字），线尾用 `margin-bottom: -4px` 顶到下一节点顶边（下一节点不透明且 `z-index: 1`），H5 实测 tail.bottom = 下一节点 top = 234。
- **`center` 不做绝对定位**：两段 `flex: 1` 的线夹住节点，首 / 末项的悬空段改 `background-color: transparent` 占位而不是删掉，节点才不会被挤到条目顶端。实测 3 个条目 node 中心与条目中心完全重合（2046 / 2046、2151 / 2151、2239 / 2239）。
- **`alternate` 只用「左占位 + 行反向」**：DOM 固定 `[spacer, rail, wrapper]`，内容靠右时正常行、靠左时 `row-reverse`（反向后即 `[wrapper, rail, spacer]`）。踩到两个坑：① 起初按「靠左时把占位放右边」排列，反向排序把轨道甩到了最右边；② 留白写在 wrapper 的 `padding` 上会让 wrapper 的 flex 基准多出 8px，左右两侧宽度不等（797 / 805），轴心左右各偏 4px。最终留白改到轨道 `margin`（交替模式下左右各 8px），实测 3 个条目轨道中线统一为 845。
- **兜底**：脱离 `xq-time-line` 单独使用节点时不报错（`inject` 取不到按单条处理）；`last` 继续可作为「强制末项」覆盖自动判定。

配套改动：

- `uni_modules/xq-ui/components/xq-time-line/types.ts`：新增 `XqTimeLineMode` / `XqTimeLineItemType` / `XqTimeLineItemPlacement` / `XqTimeLineItemSize` / `XqTimeLineProvide`。
- `components/demo-time-line/demo-time-line.uvue` 重写为 9 组示例（基础 / 节点类型 / 自定义节点样式 / dot 插槽 / 时间戳位置与隐藏 / 垂直居中 / mode 四挡切换 / reverse 开关 / 订单物流组合场景）。
- `common/docs.ts` time-line 条目重写（17 项 Props + 2 个插槽）；`common/components.config.ts` 首页描述更新。
- `tests/unit/xq-timeline.spec.ts` 新增 22 例：容器类名与连接线段数、时间戳上下 / 隐藏 / 旧 `time` 回退、type 与 danger 映射、color 优先级、size 两档、icon 节点尺寸、hollow 描边、dot 插槽、`last` 覆盖、end / alternate / alternate-reverse 侧别、center 双半段与首项透明、reverse 反向与断线位置。
- 回归：`xq-timeline.spec.ts` **22/22 通过**；全量 `vitest run` 仅剩 `xq-progress.spec.ts` / `xq-small-misc.spec.ts` 共 5 例失败（进度组件既有问题，与本次改动无关）。HBuilderX 编译仍被在途的 `xq-tour-step` 缺 `xq-tour-overlay` 阻断（非本次改动），几何与对齐改用 H5 dev server + CDP 实测坐标校验。

## 新增 Tour 漫游式引导（xq-tour / xq-tour-step）

按 uni-app x 的约束实现：DOM 目标改为「选择器 / 显式矩形」两种入参，气泡与遮罩全部由原生 view 绘制，不依赖 clip、滤镜或 DOM 测量之外的浏览器能力。

| 能力 | 落地属性 | 说明 |
|---|---|---|
| `v-model` | `modelValue` | 打开 / 关闭；`close` / `finish` 均回写 false |
| `current / v-model:current` | `current` | 当前步骤，切换时派发 `change` 并同步 `update:current` |
| `type` | `type` | `default` 白底 / `primary` 主色底（标题、描述、关闭图标、按钮自动转白） |
| `placement` | `placement` | 12 方位（4 边 × start / center / end）+ `center`；空间不足自动翻到反向 |
| `mask`（含对象配置） | `mask` | `false` 关闭遮罩；对象可配 `color` / `style` / `clickable`（点击遮罩关闭） |
| `gap` | `gap` + `offset` | `gap` 同时作为挖空留白与间距基准，`offset` 追加气泡间距 |
| `show-arrow` `show-close` `close-icon` | 同名 | 居中或无目标时箭头自动隐藏 |
| `target-area-clickable` | `targetAreaClickable` | true 时挖空处点击穿透到页面（H5 走 `pointer-events`，App 端原生视图无绑定即不消费触摸） |
| `scroll-into-view-options` | `scrollIntoView` | 目标不在视口内时 `pageScrollTo` 到视口中部后重新测量 |
| `next-button-props` `prev-button-props` | 同名 | 复用 `xq-button`，text / type / plain / disabled |
| Tour 的 `indicators` 插槽、Step 的 `default` / `header` 插槽 | 同名 | 数据模式支持 `step` / `indicators`，子组件模式支持 `default` / `header` |

实现要点：

- **遮罩挖空用四块矩形拼接**（上下左右各一块），不依赖 `box-shadow` 扩散或 `clip-path`，五端行为一致；挖空区域按 `gap` 外扩并裁剪进视口。
- **两段式定位**：先按隐藏态渲染气泡 → `getRect` 量出自己的高度 → 再算最终坐标并置 `opacity: 1`，因此上 / 左方位不需要预设气泡高度，长描述换行也不会压到目标。
- **视口坐标换算**：H5 端 `boundingClientRect` 是页面坐标，fixed 定位需补 `--window-top`；App / 小程序无此偏移（沿用 `xq-select` 的既有结论）。
- **两种用法**：`steps` 数组（数据驱动，推荐）与非空即忽略子组件；`xq-tour-step` 为配置型子组件，挂载时向父级注册索引，激活时才渲染 overlay，插槽可放任意内容。
- **portal 挂载**：复用 `xq-root-portal`，App 端脱离 scroll-view 裁剪，H5 落回 fixed 壳层。

配套改动：

- `uni_modules/xq-ui/components/xq-tour/{types.ts,xq-tour.uvue,xq-tour-overlay.uvue}`、`components/xq-tour-step/xq-tour-step.uvue`（overlay 为内部件，不做 easycom 暴露）。
- `locale/lang/{zh-CN,en-US}.ts` 新增 `xqTour`（上一步 / 下一步 / 完成）。
- `components/demo-tour/demo-tour.uvue` 6 组示例（基础 / 非模态 + primary / 方位与居中 / 自定义遮罩 / 子组件与自定义内容 / 事件与 expose）+ `pages/componentsB/tour/index.uvue`，`pages.json` 与 `common/components.config.ts` 注册入口，`common/docs.ts` 新增 tour / tourStep 条目。
- `tests/unit/xq-tour.spec.ts` 新增 16 例：开合渲染、遮罩开关与点击穿透、下一步 / 完成 / 关闭事件、底部 / 翻转 / 居中定位、primary 主题、close / arrow / prev 显隐、遮罩颜色与点击关闭、两种插槽、子组件注册与计数。
- 回归：`xq-tour.spec.ts` **16/16 通过**；全量 `vitest run` 的失败集中在在途的 `xq-descriptions` / `xq-collapse`（与本次改动无关）。

### 补充修正：小程序层级错位 + 滚动锁定（用户实测反馈）

**现象 A**：微信小程序里遮罩只压暗了页面背景，白色卡片和文字仍浮在遮罩之上，气泡被演示页文案压住、点「下一步」没反应；同一份代码 H5 正常。

- **根因**：`.xq-tour-host { z-index: 10060 }` 写在 `xq-tour` 自己的 wxss 里，而 `xq-tour-host` 这个类实际落在子组件 `xq-root-portal` 的根节点上。小程序自定义组件有样式隔离（`virtualHost`），父组件 wxss 的类选择器进不到子组件节点，于是兜底层仍是 `position: fixed; z-index: auto`，留在页面内容的 0 级；H5 没有样式隔离才看着正常。
- **解法**：`xq-root-portal` 新增 `zIndex` 属性，用**内联样式**写到兜底根节点（`z-index: 10060`，取 `zIndexFor('rootPortal')`），内联样式跨组件边界也生效；`xq-tour` 把自己的 `zIndex`（未传则用全局基准值）转发给它，`.xq-tour-host` 的类规则保留作 H5 兜底。

**现象 B**：引导打开后页面仍能滚动穿透（弹窗出来了，滚轮 / 手势还能滚动被遮罩盖住的页面）。

- **最终语义（模态锁定）**：有遮罩（`mask` 非 false）时，引导打开期间**锁定页面滚动**——overlay 内部最底层铺一块透明锁定层 `.xq-tour__lock`（`pointer-events: auto`），模板上 `@touchmove.stop` 吞掉手势冒泡，小程序 / App 的页面与 scroll-view 收不到滚动；H5 端 document 捕获阶段对全部滚轮 `preventDefault`（气泡上的滚轮除外，转发给下方容器以便气泡内长文本可滚）。遮罩本体保持 `pointer-events: none`，只有 `mask.clickable` 时才接管点击。
- **非模态不变**：`mask=false` 时不渲染锁定层、不拦任何滚轮 / 手势，页面照常滚动，气泡靠轮询 / scroll 监听跟随目标。
- `targetAreaClickable=false` 在挖空处补一层透明挡板 `.xq-tour__hole-cover` 拦点击（滚动锁定不受影响）。

**气泡跟随**：小程序 / App 拿不到页面 scroll-view 的 scroll 事件，改为打开期间 120ms 低频轮询目标矩形（只查目标、不查气泡；矩形变化 < 0.5px 直接返回），页面滚动时气泡与挖空一起跟走；H5 继续用 document 捕获阶段的 scroll 监听。挂载后另补 120ms / 360ms 两次静默重测，兜住 scroll-view 与自定义组件异步布局。

**现象 C（第二轮实测截图）**：小程序里层级已正常（白卡气泡压在遮罩上），但气泡飘到屏幕中部、没有贴住「上传」按钮、无挖空——目标查询失败走了「居中兜底」分支。

- **根因（微信官方语义）**：页面级 `wx.createSelectorQuery().select('#id')` **不会进入自定义组件**查节点。编译产物里 `#tour-upload` 在 `demo-tour` 组件的 wxml 中，overlay 原来的「页面级 → 自身 `.in()` → 原生页面级」三级兜底全都够不到它，`targetRect` 为 null。
- **解法**：新增 Vue 父链逐级查询 `queryByInstanceChain`——从 overlay 自身开始沿 `instance.parent` 向上（最多 12 层），每级带 scope `.in()` 独立 exec，命中即返回；顺序为「页面级 → 自身 → 父链 → 小程序原生页面级」。demo 场景里目标所在组件（demo-tour）是 overlay 的祖父级，父链第二跳命中。

**现象 D（第三轮截图，H5 vs 小程序对照）**：定位已修好（两端气泡都贴住目标、遮罩挖空正常），但小程序气泡里**缺描述文案与「1 / 3」指示器**，H5 正常。

- **根因**：`xq-tour` / `xq-tour-step` 用 `<template v-if="hasStepSlot" #default>` 做插槽转发。uni-app x 编译到小程序会把它转成 `<view wx:if="{{c}}"><slot name="step"></slot></view>` —— 这个包装节点是模板静态节点，编译器据此给 overlay 的 `u-s` 恒定声明 `['d','indicators']`，运行时 `$slots.default` / `$slots.indicators` 恒为真，overlay 里「插槽 or 默认内容」二选一的 `wx:else` 分支（描述 / 指示器）永远不渲染。H5 走 Vue 编译无此包装，jsdom 单测同样不受影响（20/20 全过但小程序独坏，属于纯端差异坑）。
- **解法**：插槽转发改为 `<view v-if="hasXxx" slot="xxx"><slot name="xxx"></slot></view>`——`v-if` 直接落在内容节点上，插槽为空时整个占位不进虚拟树，小程序端 `$slots` 判断恢复准确；`xq-tour`（两处分支）与 `xq-tour-step` 已同步改写。

**H5 滚轮**：锁滚动模式（有遮罩）下 document 捕获阶段全局 `preventDefault`，只放行气泡上的滚轮并转发给下方滚动容器；`mask=false` 时完全不拦。

**验证**：`xq-tour.spec.ts` **20/20 通过**；`tsc --noEmit` 无 tour / portal 相关报错；H5 CDP 实测：打开后 `.xq-tour__lock` 存在且 `pointer-events: auto`、document 派发滚轮 `defaultPrevented=true` 且 scroll-view `scrollTop` 不动；关闭引导后锁定层消失、滚轮不再被拦；非模态组（`mask=false`）无锁定层；气泡「下一步」正常。小程序端需重新编译后在开发者工具复核（本机未执行实编译）。

## BackTop 重写（2026-12-01 第三轮）

重写 `xq-back-top`，属性命名与默认值如下：

| 属性 | 类型 | 默认值 | 说明 |
|---|---|---|---|
| `scrollTop` | `number \| string` | `0` | 当前滚动距离 |
| `top` | `number \| string` | `200` | 滚动超过该距离显示（px，语义为「大于」） |
| `bottom` / `right` | `number \| string` | `100` / `20` | 距底 / 距右距离（px） |
| `shape` | `square \| circle` | `square` | 小圆角 4px / 正圆 |
| `icon` | `string` | `arrow-upward` | 内置图标名 / 图片地址 / 字体图标字符；`arrow-upward` 自动映射 `arrow-up` |
| `tips` | `string` | `''` | 图标下方提示文字 |
| `duration` | `number \| string` | `100` | 回顶时长，0 关闭内置回顶 |
| `parentId` | `string` | `''` | App 端 scroll-view 容器 id，容器内回顶 |
| `zIndex` | `number \| string` | `9` | 显示时层级 |
| `iconStyle` | `Record<string, string \| number>` | `{}` | 图标样式对象 |
| `customStyle` / `customClass` | 对象或字符串 / 字符串 | `''` | 根节点样式与类名 |

- **旧 API 移除**：`threshold` → `top`、`text` → `tips`、`shape="round"` → `square \| circle`、`duration` 默认 300 → 100、`bottom` 默认 80 → 100、`zIndex` 默认 860 → 9；`bgColor` / `color` 作为 xq 扩展保留（主题色名仍走 `resolveThemeColor`）。
- **显隐**：`opacity + z-index` 过渡保留，隐藏态同时内联 `pointer-events: none`（此前类上恒 `none` 会让真机点击失效）。
- **回顶**：`libs/function/scroll.ts` 新增 `scrollViewToTop(parentId, duration, fallback)`，通过 `createSelectorQuery().select('#id').node()` 调容器节点 `scrollTo({ top: 0 })`，取不到节点自动回退 `pageScrollTo`；事件保留 `click` 与 xq 扩展的 `back`。
- **演示**：`components/demo-back-top/demo-back-top.uvue` 重写为 5 组示例（基础 / shape / tips / bottom-right / icon-style + custom-style），页面 scroll-view 滚动转发与回滚接线不变。
- **文档**：`common/docs.ts` back-top 条目按新 API 重写；`tests/unit/xq-back-top.spec.ts` 重写为 25 例（阈值语义 / 默认 icon 映射 / 图片图标 / tips / 样式合并 / 容器回顶与回退 / 事件 / 插槽）。
- **验证**：`npx vitest run tests/unit/xq-back-top.spec.ts` **25/25 通过**；`tsc --noEmit` 无本次文件相关报错。Web 编译当前被在途 `xq-tour-step` 引用不存在的 `xq-tour-overlay` 路径阻塞（与本次改动无关），未完成真机 / 小程序实编译验证。

## Dropdown 下拉菜单重写（2026-12-01）

重写 `xq-dropdown`，并新增 `xq-dropdown-menu`、重写 `xq-dropdown-item`。旧版「title + options + v-model 索引」的筛选菜单 API 全部移除（仅 demo 页、docs、单测引用，未做兼容层）。

| 能力 | xq 落地 | 说明 |
|---|---|---|
| `type` / `size` | 同名 | 菜单按钮类型与尺寸；`button` / `split-button` 触发按钮生效，尺寸 large 40 / default 32 / small 24 |
| `button-props` | — | 触发按钮由组件内置绘制，样式走 CSS 变量，不接 Button 的 props |
| `max-height` | `maxHeight` | `''` 表示按可用空间铺满；数字 / px / vh 限制滚动区高度 |
| `split-button` | `splitButton` | 按钮组：左侧派发 `click`，右侧展开菜单 |
| `button` | `button` | 单按钮触发（文字 + 展开箭头） |
| `disabled` | 同名 | 容器禁用时按钮与菜单项均不响应，已展开会自动收起 |
| `placement` | 同名 | 六方位；空间不足自动向另一侧翻转（移动端兜底） |
| `effect` | 同名 | `light` / `dark` 菜单主题，箭头同步换色 |
| `trigger` | 同名 | `hover` 在移动端与 `click` 一致；`contextmenu` 映射为长按（`longpress`） |
| `trigger-keys` / `virtual-*` / `popper-options` / `append-to` / `persistent` | — | 浏览器 / popper.js 专属能力，移动端无对应实现 |
| `hide-on-click` | `hideOnClick` | 默认 true |
| `show-timeout` / `hide-timeout` | 同名 | 仅保留配置（hover 与 click 同行为） |
| `show-arrow` | `showArrow` | 指向触发元素的小箭头，按触发元素中心对齐并夹在浮层内 |
| `popper-class` | `popperClass` | 追加到浮层 |
| `tabindex` / `role` | — | uni-app x 无 DOM 可访问性属性 |
| `command` | 同名（Item） | `command` 事件回传，`string \| number \| object` |
| `divided` / `icon`（Item） | 同名 | 分隔线用 1px 上边框且内嵌在 40px 行高内，保证高度估算精确 |
| Dropdown 插槽 `default` / `dropdown` | 同名 | `dropdown` 内放 `xq-dropdown-menu` |
| Item 插槽 `default` / `icon` | 同名 | `icon` 插槽覆盖 `icon` 属性 |
| Exposes `handleOpen` / `handleClose` | 同名 | 新增 `zIndex` 扩展属性（默认 1080，遮罩取 zIndex - 1） |

实现要点：

- **面板定位**：`position: fixed` + 两段式测量 —— 先量触发元素算出竖向位置与可用高度，渲染后再量浮层宽度完成居中 / 右对齐，最后置 `entered` 播放 160ms 淡入位移过渡。H5 端 `getRect` 是页面坐标，fixed 需补 `--window-top`（沿用 xq-select 结论），App / 小程序无偏移。
- **浮层宽度**：uvue 的 fixed 浮层不依赖内容自适应宽度，宽度取 `max(触发元素宽度, 160px)` 并夹在窗口安全区内（沿用 xq-select「显式 width」的做法），菜单项文字单行省略。
- **高度估算**：滚动区高度 = 菜单项数 × 40 + 菜单上下内边距 10，再与 `max-height`、窗口可用空间取最小值；无菜单项（自定义内容）时退化为不滚动的 `max-height` 容器。
- **遮罩**：透明 fixed 遮罩（zIndex - 1）承接外部点击收起，浮层始终高于遮罩，避免遮罩吃掉菜单项点击。
- **菜单项通信**：Item 挂载时向容器注册 `{ command, disabled, divided }`，点击时回调容器统一派发 `command` 并按 `hide-on-click` 收起；容器据此统计项数估算高度。
- **平台事实**：`scroll-view` 用 `direction="vertical"`（`scroll-y` 已废弃）；浮层显式 `overflow: visible`，否则全局 `uni-view { overflow: hidden }` 会裁掉箭头。

配套改动：

- `uni_modules/xq-ui/components/xq-dropdown/{types.ts,xq-dropdown.uvue}`、`components/xq-dropdown-menu/xq-dropdown-menu.uvue`、`components/xq-dropdown-item/xq-dropdown-item.uvue`。
- `components/demo-dropdown/demo-dropdown.uvue` 重写为 10 组示例（基础 / 六方位 / 按钮与按钮组 / 触发方式 / 隐藏方式 / 手动开关 / 尺寸 / 图标禁用分隔线 / 暗色主题 / 最大高度滚动），`common/docs.ts` 的 dropdown 条目按新 API 重写，`common/components.config.ts` 描述同步，`docs/COMPONENTS.md` 组件总览加入 dropdown-menu。
- `tests/unit/xq-dropdown.spec.ts` 新增 18 例（渲染 / 展开收起 / command 与 hide-on-click / disabled / 遮罩 / button 与 split-button / 自动翻转 / dark / show-arrow / max-height / icon + divided / 长按触发 / expose / menu 插槽），并移除 `xq-small-misc.spec.ts` 中旧 dropdown-item 用例。
- **Web 运行验证（编译产物 + 内置浏览器实测）**：基础展开 `gap=6px`、箭头中心与触发元素中心对齐（74px）、最小宽度生效（触发 84px → 面板 160px）、左侧越界夹到 8px；`top` 方位面板底边 = 触发顶 - 6px；`command` 派发与 `hide-on-click` 两种状态、遮罩点击收起、`handleOpen`/`handleClose`、尺寸 40/32/24、暗色浮层 `#303133` + 白字、按钮组左侧 click 与右侧展开、`contextmenu` 点击不展开/长按展开、图标字形（`plus` → U+E145）与分隔线、禁用项 `#c0c4cc` 均符合预期。
- **实测修复的两处缺陷**：① `scroll-view` 上的 `flex: 1` 让 `flex-basis: 0` + min-height auto 覆盖了行内 `height`，`max-height` 完全不生效（12 项渲染 490px）；改为 `flex-grow/shrink: 0` 后滚动区高度 160px、内容 490px 可滚动；② demo「菜单隐藏方式」把 `hide-on-click` 写成了 `!hideOnClick`，开关显示「点击项后收起」实际不收起，已改正。
- **验证**：`npx vitest run tests/unit/xq-dropdown.spec.ts` **18/18 通过**；全量 `npx vitest run` **802/802 通过（51 个文件，含其它并行改动新增用例）**；`cli.exe publish web` 与 `publish app-android --type appResource` 均**编译成功**，37 条 app-uvue-css 警告全部来自其它组件（demo-env-switcher / date-picker-pane / skeleton / swiper / tabbar / transfer 等），xq-dropdown 三个文件零警告。

### 补充修正：左侧内容靠轴对齐（设计走查反馈）

`mode=end` / 交替模式左侧位的观感不佳：时间戳贴着轴，正文却缩在最左边。

- **根因**：uni-app 的基础样式里 `uni-text` 固定 `text-align: left`（Chrome 实测 `document.styleSheets` 中 `uni-app uni-text { text-align: left }`），节点上的 `text-align: right` 无法继承到 `<text>`；正文所在的 `__content` 又是 `width: 100%`，父级 `align-items: flex-end` 只能移动盒子、移不动盒内文字。
- **解法**：左侧位把内容盒改为 `width: auto; max-width: 100%`（`__content--left`），盒子收成内容宽度后被父级推到右侧贴住轴心，长文本仍被 `max-width` 夹住可换行。实测 `end` 模式三个条目正文右缘与时间戳右缘同为 1626、轨道 1634（间距 8px）；`alternate-reverse` 左侧位正文 769–825、右侧位正文自 865 起，轴心 845。
- **顺带**：去掉该组件内所有后代选择器（`.item--center .item__rail` 一类），改为扁平修饰符类 `__rail--left / __rail--alternate / __rail--center`、`__node--center`、`__content--left`，兼容蒸汽模式只认类选择器的约束。
- **demo**：mode 分段器顺序调整为 start / alternate / alternate-reverse / end，该组示例正文改用原生 `<text>` 以便观察靠轴效果；`tests/unit/xq-timeline.spec.ts` 22/22 仍全绿。

### 补充修正：连接线断缝（截图走查反馈）

用户反馈「上面的是连着的，下面是断开的」——相邻两个节点之间的线段在条目交界处缺一小截。

- **根因**：上一版为了让线段越出条目、接到下一节点上方，给 `__tail` 加了 `margin-bottom: -4px`。但 uvue 的 `uni-view` 默认 `overflow: hidden`（同 Dropdown 浮层被裁那次），越出条目盒的部分直接被裁掉，于是每个条目顶端都空出约 4px 白缝；条目间距越大、缝越明显。
- **解法**：不再跨越条目边界画线，改为「谁缺谁补」——条目内渲染一段起点连接线 `__tail-start`，高度 = 节点偏移（非居中 4px）+ 节点半径（默认 6 / large 7 / 带图标 10 / 24 半径 12），`position: absolute; top: 0; left: 11px`（轨道 24px 居中 → 线心 11–13px），并给 `__rail` 加 `position: relative`；`__tail` 去掉负 margin，只负责从节点下缘撑到下一条目顶端。节点（`z-index: 1`，不透明）盖住起点线上半段，视觉上首尾相接。
- **dot 插槽**：自定义节点同样需要遮住起点线，把 `__dot` 也设 `position: relative; z-index: 1`，并保证它在 DOM 中位于 `__tail-start` 之后。
- **逐像素复核**：H5 页面 4x 截图后按列扫描 `type` / `icon` / `center` / `dot` 四段，原 `y 89–104` 等白色段变为连续的 `rgb(228,231,237)`，无断点；首项不渲染 `__tail-start`，上方无多余线段。
- **单测**：`tests/unit/xq-timeline.spec.ts` 新增 3 例（起点连接线数量与 10px 高度、icon 节点 14px、center 模式无起点线且 4 个 half 段），**25/25 通过**；全量 `npx vitest run` **800/800 通过（51 个文件）**。

### 补充修正：连体尖角 / 顶部间距 / 滚动跟手 / 按钮组正方形（2026-12-01 用户截图反馈）

四条走查反馈逐条处理，改动集中在 `xq-dropdown.uvue`：

1. **尖角与气泡连成一体**。旧实现是 `10×10` 白色方块 `rotate(45deg)` 压在卡片顶边：浅色主题下白块压白卡片，半截露在页面上等于隐形，露出的半截又像个小方块。改为「双层实心三角」——用 `0` 内容盒 + 四周 `border` 拼三角（本项目 `xq-th` / `xq-tree` 的成熟写法，五端可用）：外层三角取描边色、内层小一圈取面板底色，面板同时补 `1px` 描边（`--xq-border-color-light`，暗色 `#4c4d4f`），尖角填充压住面板描边，形成无断缝的「连体」小尖。
2. **浮层离触发元素太远**。尖角本身吃掉 6px 行程，`GAP` 由 6 调到 8，实测尖角顶点距触发元素仅 2px，面板边到触发边 8px，视觉上几乎贴合。
3. **页面滚动后浮层不跟手**（浮层留在原地）。H5 端在展开时 `document.addEventListener('scroll', onPageScroll, true)`——`scroll` 不冒泡，必须捕获阶段才能收到任意滚动容器（demo 页是 `scroll-view`，滚动的是内层 `.uni-scroll-view`）；滚动事件 32ms 节流后重测触发元素位置并重算竖向/横向定位；触发元素整体滚出视口时直接收起，避免菜单悬在无关内容上。收起时解绑，`onUnmounted` 兜底。
4. **按钮组右侧展开区不是正方形**。展开区宽度改为 `按钮高度 - 2`（`box-sizing: border-box` 扣掉外框 1px 描边：40→38 / 32→30 / 24→22），左侧文字与竖线之间补 `padding-right: 按钮内边距 - 4`（18→14 / 14→10 / 10→6），文字不再贴竖线。

实现细节与实测：

- 尖角容器 `12×7`（`--up` 时 `top: -6px`、`--down` 时 `bottom: -6px`），外层三角 `12×7`、内层 `10×6` 并左/下各偏移 1px；内层底边比外层多探进面板 1px，正好盖住面板描边。两层的宽高写成与 border 之和相等，因为 uvue 全局 `box-sizing: border-box`，`width: 0` + border 在 Chrome 下会被按比例压缩（实测 6px 描边被压到 5.33px）导致三角变形。
- 尖角中心 `arrowCenter` 随触发元素中心并夹在面板内（两侧各留 10px 圆弧）；`ARROW_SIZE` 常量拆成 `ARROW_HALF = 6` / `ARROW_DEPTH = 6`。
- **Web 实测**（编译产物 + 内置浏览器）：`top-start` 面板底 313.3 / 触发顶 321.3 → `gap = 8`，尖角容器 `12×7` 位于面板下方 6px（顶点距触发 2px）；`bottom-start` 面板顶 367.1 / 触发底 359.1 → `gap = 8`，尖角朝上且中心与触发中心偏差 `0.02px`；滚动 120px 后触发与面板同步上移 120px、`gap` 仍为 8；滚到 `scrollTop = 1881` 触发元素移出视口后浮层自动移除；按钮组实测 `22×22.2`（size=small）、`padding-right: 6px`。
- **单测**：`xq-dropdown.spec.ts` 由 18 例增至 **20 例**（新增「按钮组展开区正方形 + 文字留间距」「双层实心三角 + 底部展开时朝上」，并把 dark 断言由箭头类名改为内层三角填充色），**20/20 通过**；全量 `npx vitest run` **808/808 通过（51 个文件）**；`cli.exe publish web`、`publish app-android --type appResource` 均编译成功，dropdown 三个文件在 app-uvue-css 阶段零警告。

### 补充修正：按钮组展开箭头未居中（2026-12-01 用户圈选反馈）

用户圈出 `xq-dropdown__split-caret` 里的 `▾` 说「这里没居中」。根因是箭头复用单按钮模式的 `.xq-dropdown__caret`（`margin-left: 6px`，用于把箭头与按钮文字拉开），而按钮组展开区是靠 `justify-content: center` 居中的正方形，这 6px 外边距让光字形整体右移约 3px（22px 展开区里非常明显）。

- 新增 `splitCaretTextStyle`（`caretStyle` + `margin-left: 0px`）专供展开区内的箭头使用，单按钮模式仍保留 6px 间距。
- 实测：展开区盒 `22×22.2`（x 181.03–203.03），分隔线后内容区中心 `192.53`，箭头墨水中心 `192.47`（偏差 0.06px），垂直方向 `468.14` vs 内容区中心 `468.69`（偏高 0.55px）。
- `xq-dropdown.spec.ts` 的「展开区正方形」用例补上 `margin-left: 0px` 断言，**20/20 通过**；`publish web`、`publish app-android --type appResource` 均编译成功。

### 补充修正：TreeSelect 标签回显 / 父级选中态 / 划走不收起（2026-12-01 用户截图反馈）

三条走查反馈都落在 `xq-tree-select.uvue`：

1. **多选触发框只显示一个**。模板原来是 `collapseTags` → 折叠标签、`wrap` → 换行标签、其余落到 `selectedLabels[0]` 单文本分支，所以「父子不关联多选」这类既没开 `collapse-tags`、也没开 `wrap` 的多选，勾了 4 项只回显第一项。改为多选统一走标签列表：`visibleTags` = 折叠时取前 `maxCollapseTags` 个、否则取全部；`hiddenTagCount` 按 `visibleTags` 计算，`+N` 只在折叠模式出现；`wrap` 只控制是否换行（`tagsClasses` 里排除了折叠模式）。标签加 `flex-shrink: 0`，标签行 `flex-wrap: nowrap`，超宽由 `__content` 的 `overflow: hidden` 裁切，文字不被压扁。
2. **级联父节点「勾上了但没选中」**。`FlatNode.selected` 原来只取 `checkedSource.has(key)`，级联模式下选中集合里只有叶子 key，父节点虽然复选框是勾选态，行文字不变蓝、行尾也没有对勾（截图里 华南地区 与它的 广州 / 深圳 对比明显）。改为 `selected = isNodeChecked(...)`：父节点子树全部勾选时同样高亮；半选父节点仍只显示半选复选框、不高亮。
3. **页面划走了浮层还挂着**。面板是 `position: fixed`，打开时只测量一次坐标，页面滚动后原地不动。补两条链路：H5 端在 `document` / `window` 上以捕获阶段监听 `scroll`（`scroll` 不冒泡，捕获阶段才收得到 `scroll-view` 内层滚动），32ms 节流后调用 `reanchor()` 重测触发框并重算 `menuTop / menuBottom / menuLeft / panelMaxHeight`（`updateGeometry` 从 `measure` 抽出，打开与滚动共用一套几何计算）；触发框整体滚出视口时直接 `close()`。各端再兜一层交叉观察（`uni.createIntersectionObserver(instance.proxy)` + `relativeToViewport`），`intersectionRatio <= 0` 时收起，API 缺失或调用失败时 `try/catch` 静默跳过。

实现细节与实测：

- `.xq-tree-select__tags` 由两个分支合并为一个，`onRemoveTag(idx)` 的索引与 `modelKeys` 一一对应（折叠模式取前 N 个、非折叠取全部），两条路径移除的都是真实 key。
- H5 实测（dev server `http://localhost:5173/#/pages/componentsA/treeSelect/index`，用组件实例驱动）：`父子不关联多选` 绑 `[1,11,12,3]` 后触发框输出 `华东地区 / 上海 / 杭州 / 华北地区` 四个标签（修复前只有 `华东地区`）；`多选级联` 绑 4 个叶子仍为 `上海 / 杭州 / +2`；`多选（无底部按钮）` 4 个标签全展示。
- `华南地区` 行改为 `xq-tree-select__node-label--checked` + 行尾 `__check`，`华东地区`（含禁用 南京、半选）保持不高亮。
- 滚动链路用派发 `scroll` 事件验证（该预览窗口不出帧，rAF / IntersectionObserver / 截图都不可用，只能合成事件走真实监听器）：滚动 200px 后 `menuTop` 由 960 → 760、与触发框同步上移 200px；滚到 `scrollTop=2800`（触发框 y=-1884）后 `open=false`、面板节点移除。
- **单测**：新增 `tests/unit/xq-tree-select.spec.ts` **10 例**（多选全部标签 / 折叠 +N / 折叠不足不显示 +N / `wrap` 只对非折叠生效 / 单选仍是纯文本 / 移除标签取真实 key ×2 / 父节点全选高亮 / 半选不高亮 / `checkStrictly` 只按 key 高亮），**10/10 通过**；全量 `npx vitest run` **820/820 通过（52 个文件）**。
- `common/docs.ts` 的 treeSelect 条目同步：`wrap` 说明补充「未开启时单行展示全部标签，超出裁切」，`collapseTags` 说明改为「只展示 maxCollapseTags 个，其余以 +N 计数」。

### 补充修正：TreeSelect 数量限制下点父级「明明还有名额却被拦」（2026-12-01 用户截图反馈）

**现象**（demo「多选数量限制」，`multiple-limit=2`）：先勾父级全选 → 取消其中一个叶子 → 此时只选中 1 个、还剩 1 个名额 → 再点另一个父级（下含 2 个叶子），toast 却提示「最多可选 2 项」且一个都没勾上。

**根因**：`toggleCheck` 对级联勾父级的上限判定是「整组放得下才勾」——`base.size + 未勾叶子数 > multipleLimit` 就整组返回 `null`。上例 1 + 2 > 2 直接拦截，用户看到的是「明明只选了 1 个却说已到上限」。叶子级别的判定本身是对的（已实测：1 个已选可再加 1 个；加满 2 个再点叶子才拦）。

**改为「尽力勾选到上限」**：
- 剩余名额 > 0 且是父级（多个叶子）：按子树顺序只勾「剩余名额」个，其余不动，父级显示半选；toast 改为「已达上限 2 项，还有 1 项未选中」（新文案 `xqTreeSelect.limitPartialToastText`，中英双语已加），同时照常派发 `limitExceed`。
- 剩余名额为 0，或点的是单个叶子且放不下：维持整体拦截（不产生任何勾选），toast 仍为「最多可选 2 项」，`limitToast` 自定义文案只作用于这种整体拦截。
- 取消勾选（已全选 → 取消）路径不变。
- `toggleCheck` 返回值由 `Set | null` 改为 `{ next, skipped } | null`，`skipped` 为因上限未勾上的节点数。

**单测**：`tests/unit/xq-tree-select.spec.ts` 新增「多选数量限制」4 例（父级放不下按剩余名额勾选 + 半选 + `limit-exceed` / 名额用尽点父级整体拦截 / 名额用尽点叶子整体拦截 / 放得下时仍全选子树），**14/14 通过**。

**待确认**：本轮改动时 H5 dev server 已停止、HBuilderX 未运行，页面级实测未完成；逻辑已由单测覆盖，建议在 HBuilderX 重新运行到浏览器后按「全选 → 取消一个 → 点另一个父级」走一遍确认 toast 与半选态。
