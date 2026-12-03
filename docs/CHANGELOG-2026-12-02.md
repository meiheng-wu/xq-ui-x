# 改动记录：2026-12-02

> 本轮改动主题：**新增 xq-tooltip 文字提示组件**。
> 现有组件 API 无任何变更。

## xq-tooltip 文字提示

### API（移动端取舍）

| 属性 / 能力 | xq-tooltip | 说明 |
|---|---|---|
| `content` | `content` | 可被 `#content` 插槽覆盖 |
| `raw-content` | 未实现 | 蒸汽模式不支持 `rich-text` 动态 HTML 挂载；自定义内容请用 `#content` 插槽 |
| `placement` | `placement` | 全部 12 个方位；空间不足自动向对侧翻转，再不足时夹在 8px 安全区内 |
| `effect` | `effect` | `dark`（默认）/ `light` |
| `trigger` | `trigger` | `hover`（Web 走鼠标进出；移动端与 click 一致）/ `click` / `focus`（按下显示、松手收起）/ `contextmenu`（映射为长按） |
| `show-after` / `hide-after` | `showAfter` / `hideAfter` | 默认 0 / 200 |
| `auto-close` | `autoClose` | 0 为不自动关闭 |
| `enterable` | `enterable` | Web 端鼠标移入气泡取消隐藏 |
| `offset` | `offset` | 默认 12 |
| `show-arrow` | `showArrow` | 双层 border 实心三角，四个朝向 |
| `arrow-offset` | `arrowOffset` | 箭头距气泡边缘的最小距离，默认 5 |
| `visible` / `v-model:visible` | `visible` + `update:visible` | 受控模式：内部触发只派发 `update:visible` |
| `disabled` | `disabled` | 显示中变禁用立即收起 |
| `popper-class` / `popper-style` | `popperClass` / `popperStyle` | |
| `zIndex` | `zIndex` | 默认 1090，遮罩为 zIndex - 1 |
| `mask` | 扩展 | 透明遮罩承接外部点击；留空时 click / contextmenu 自动显示 |
| `fallback-placements` / `popper-options` / `teleported` / `append-to` / `transition` / `persistent` / `virtual-triggering` / `virtual-ref` / `trigger-keys` / `focus-on-target` / `aria-label` | 未实现 | 均为 popper.js / DOM 专属能力，蒸汽模式下无对应物 |
| 事件 `before-show` / `show` / `before-hide` / `hide` | 同名 | 参数为触发原因：`hover / click / focus / contextmenu / manual / auto-close / outside / disabled / visible-prop` |
| expose `onOpen` / `onClose` / `hide` / `updatePopper` | 同名 | `hide` 立即隐藏，不走 hide-after 也不受受控约束 |

### 实现要点

- **定位：fixed 两段式测量**。先以 `opacity: 0` 渲染浮层且**不限定宽高**（uvue fixed 不靠内容自适应，测量期必须放开），`getRect` 量出 `.xq-tooltip__content` 的 border-box 自然尺寸，再按方位 + 窗口夹取算出最终 `left / top / width / height`，最后下一帧置 `entered` 播 160ms 淡入。
- **12 方位统一模型**：`parsePlacement` 拆成「主轴方向 + 交叉轴对齐」，主轴按可用空间翻转，交叉轴按 start / center / end 对齐后夹在 `EDGE=8` 安全区内；箭头沿交叉轴跟随触发元素中心，并受 `arrowOffset` 约束不越出圆弧。
- **箭头四朝向**：沿用 `xq-dropdown` 的「外层描边三角 + 内层填充三角」border 方案，扩展 `left / right`（容器转 7×12，用上下 transparent + 左右实色）。样式表里把 `--left / --right` 容器尺寸单独写出，逗号分组选择器拆成单 class（蒸汽模式限制）。
- **模板条件编译**：`#ifdef WEB` / `#ifndef WEB` 必须写成**两份完整节点**（WEB 版多挂 `mouseenter / mouseleave`）。把 `<!-- #ifdef -->` 夹在开闭标签之间会报模板缺少结束标签的解析错误；属性中间更不能放注释。与 `xq-popup` / `xq-root-portal` 的既有做法一致。
- **H5 `--window-top`**：沿用 dropdown 结论，`getRect` 返回页面坐标，fixed 坐标 = 页面坐标 + windowTop。
- **滚动重测**：`document` 捕获阶段监听 `scroll`，32ms 节流后重量触发元素；完全滚出视口时收起。

### 单测中修掉的 3 个缺陷

| 缺陷 | 现象 | 修复 |
|---|---|---|
| 受控初始 `visible=true` 不显示 | `watch(visible)` 无 `immediate` | 加 `{ immediate: true }`，并**移到文件末尾**——`immediate` 会在 setup 阶段同步执行 `doShow`，放在前面会撞上 `bindScroll` 的 TDZ |
| click / contextmenu 无遮罩 | `mask` 默认 `false`，`showMask` 要求 `props.mask === true` | 默认改为 `null`（自动）：click / contextmenu 触发时自动显示，显式传值时以传值为准 |
| 受控下 disabled 恢复不回显 | `disabled` true→false 时 `visible` 仍是 true 但 watch 不触发 | `watch(disabled)` 回 false 且受控 `visible === true` 时重新 `doShow` |

### 文件

- 新增 `Xq UI X/uni_modules/xq-ui/components/xq-tooltip/xq-tooltip.uvue` + `types.ts`
- 新增 `Xq UI X/components/demo-tooltip/demo-tooltip.uvue`（14 个分属性示例）
- 新增 `Xq UI X/pages/componentsB/tooltip/index.uvue`；`pages.json` componentsB 分包注册；`common/components.config.ts` 导航组件分组
- `common/docs.ts` 新增 `tooltip` 条目（18 props + 5 events + 2 slots + 4 expose）
- 新增 `Xq UI X/tests/unit/xq-tooltip.spec.ts` **38 例**；全量 `npx vitest run` **860/860 通过（53 个文件，加 tooltip 后 862）**
- `docs/COMPONENTS.md` 组件总览表补 tooltip；`docs/PLAN-transfer-tooltip.md` 标记 xq-tooltip 已实现

### 补充修复：桌面 Web 上 contextmenu / focus 触发无响应（2026-12-02 用户截图反馈）

**现象**：demo「触发方式」里的 `contextmenu` 按钮长按不弹气泡。

**根因**：uni 的 `@longpress` 只从**触摸事件**合成，桌面浏览器鼠标按住不派发；`focus` 触发用的 `@touchstart/@touchend` 在桌面鼠标下同样不触发——这两个触发方式在桌面 Web 上是死的（`hover` / `click` 不受影响）。

**修复**（仅 `#ifdef WEB`，组件挂载后在自身触发元素上补原生 DOM 监听）：
- `contextmenu`（右键）→ 切换 `contextmenu` 触发
- `mousedown` 按住 350ms → 映射长按；`mouseup` / `mouseleave` 取消计时
- `focus` 触发改由 `mousedown`（显示）/ `mouseup`（收起）驱动
- 监听范围用组件根 `$el` 限定（`document.querySelector` 全局查会绑到多实例的第一个）；触屏 H5 里长按会派生原生 `contextmenu` 与模拟鼠标事件，用「最近 700ms 内发生过 touch」标记挡住，避免双触发

**单测**：新增 4 例（右键切换 / 按住 350ms 弹出 / 短按不触发 / focus 按下松手），tooltip spec 42/42；全量 vitest **910/910（54 文件）**。

**编译与实测**：`cli publish web` 与 `publish app-android --type appResource` 均通过；Web 产物内置浏览器 CDP 实测——右键弹出「长按触发」气泡（`position: fixed`、opacity 1、贴触发元素上方 gap 12、箭头朝下）、再按收起、按住 450ms 弹出、短按 60ms 不触发、focus 按下显示松手收起，全链路通过。

### 补充修复：小程序端气泡不关、不随滚动、多开叠加（2026-12-02 用户截图反馈，标为危险）

**现象**（微信小程序）：点按打开的气泡永远不关闭；页面滚动后气泡 fixed 钉在屏幕原地、与触发元素脱节；多个气泡能同时叠开（截图中一屏 4 个）。

**三项修复**：
| 缺陷 | 根因 | 修复 |
|---|---|---|
| 永不关闭 | 触屏端 `hover` 映射为点按切换，但透明遮罩只给 click / contextmenu，hover 触发点外部收不了 | 非 WEB 端 `hover` 触发也自动带遮罩（`mask=null` 自动判定扩展）；点外部 / 点其它触发元素即收 |
| 滚动不跟随 | 滚动重测只在 WEB 做了（document 捕获），App / 小程序组件收不到页面与 scroll-view 的滚动事件 | 非 WEB 端气泡打开期间跑 **180ms 位置漂移守护**：轮询触发元素位置，相对打开时锚点漂移 >6px 或滚出视口 → 立即收起（fixed 气泡悬在错误位置比关闭危险得多）；关闭即停表 |
| 多开叠加 | 实例各自为政 | 新增 `bus.ts` 模块级单开协调：任一实例打开时全局广播，其它实例（含 show-after 等待中的）立即收起，全局同一时刻只剩一个气泡 |

**单测**：新增 4 例（单开互斥 / show-after 被打断 / 自开不自收 / hide 后守护解绑），tooltip spec **46/46**；全量 vitest **919/919（54 文件）**。

**编译**：mp-weixin / Web / Android 三端均通过；Web 产物 CDP 实测单开互斥与遮罩收起通过（漂移守护为非 WEB 分支，收起路径由单测覆盖，真机滚动表现待小程序开发者工具确认）。

### 补充修复：触屏交互改为「按住显示、移开收起」+ Android 定位错乱（2026-12-02 用户截图反馈）

**交互变更**（用户明确要求「长按显示，手移开就取消展示」，仅触屏端 App / 小程序）：
- `hover` 触发：`touchstart` 按下立即显示，`touchend` / `touchcancel`（手移开）收起（`hideAfter` 仍生效，默认 200ms 宽限）
- `contextmenu` 触发：`touchstart` 起 350ms 计时（长按），到时显示；松手收起；按住不足 350ms 不显示
- `focus` 触发：不变（按下显示、松手收起）
- `click` 触发：不变（点按切换 + 遮罩，唯一可持久展示的模式）
- **派生 click 短路**：触屏松手后系统派生 `click`，`onTriggerClick` 对 hover / focus / contextmenu 全部空操作——否则 `hideAfter=0` 时 touchend 刚收起、click 又把气泡重新打开，永远关不掉
- WEB 端语义不变（mouseenter / leave、右键、桌面鼠标兼容），条件编译分流

**Android 定位错乱修复**（截图：气泡弹在导航栏下方而非触发元素旁）：
- **根因**：App 端页面级 / 单层 `.in()` 的 SelectorQuery 查不到嵌套组件（demo-section → demo-tooltip → 页面）里的节点，返回**全零矩形**而非 null——`placement=right-start` 把 y 夹到安全距离 8px，气泡就弹在 (12, 8)≈导航栏下方。与 `xq-tour-overlay` 踩过的坑同源。
- **修复**：移植 tour-overlay 的父链查询——`queryRect()` = 页面级 → 自身 `.in()` → 沿 Vue 父链逐级 `.in(scope)`（最多 12 层，查到即返回）；**全零矩形判定为未命中**（`width/height/left/top` 全 0）继续向上一级找；三处查询点（measure / reanchor / checkDrift）全部换用；`measure` 量不到触发元素时 **doHide 收起**而不是弹在 (0,0)，`updatePosition` 的空 rect 分支不再置 `entered`。

**单测**：触屏按住语义 3 例（contextmenu 长按 350ms 显示松手收起 / hover 按住显示松手收起且派生 click 不重开 / 松手走 hide-after），tooltip spec **48/48**；全量 **921/921（54 文件）**。三端编译通过；Android 真机定位表现待用户复测。

### 二轮加固：Android 定位修复的两层保险（2026-12-02）

> 用户 11:43 的截图（气泡弹在导航栏下方）拍摄于 11:51 定位修复编译之前，需先用最新包复测。本轮再堵两条可能路径：

1. **实例唯一类名**：demo 页有 20 个 tooltip 实例，页面级查询 `.xq-tooltip__trigger` 只会命中第一个实例（top-start 的触发元素）——每个实例的触发元素加 `xq-tooltip-host-<id>`、气泡内容加 `xq-tooltip-host-<id>-content` 唯一类名，所有查询（ref 失败后的兜底链、滚动重测、漂移守护）全部改用唯一类名，从根上排除「绑到别人节点」的歧义。
2. **UniElement ref 直读矩形**：触发元素与气泡内容挂模板 ref，App / Web 端 `UniElement.getBoundingClientRect()` 直读矩形（Web 端视口坐标 − windowTop 换回页面坐标，jsdom 下该方法返回全零视为失败自动落回选择器查询链），完全不依赖 SelectorQuery；测不到内容尺寸时 50ms 重试一次。

三层测量顺序：**ref 直读 → 页面级 → 自身 .in() → Vue 父链逐级**，任何一层拿到非全零矩形即用；全部失败则 doHide 不显示（可据此区分「查询失败」与「定位计算错误」）。

### 待办（需 HBuilderX 处于打开状态）

- [ ] `cli publish web` / `cli publish app-android --type appResource` 五端编译验证（本轮改动时 HBuilderX 未运行，**编译未验证**）
- [ ] Web 产物内置浏览器 CDP 实测 12 方位定位几何、hover / enterable 链路
- [ ] `xq-transfer` 接入 `ellipsisTooltip`、`xq-text` 复用 xq-tooltip（见 `PLAN-transfer-tooltip.md` 第 4 节）

### 三轮：Android 定位错乱真因定位（真机实测）+ 方位语义重写（2026-12-02）

前两轮都在猜「矩形查不到」，本轮把 App 真机（MuMu 模拟器 + `io.dcloud.uniappx` 基座，1080×1920 @3x → 视口 360×522）接上后**一次定位到真因**。

**真因：`useWindowInfo` 缓存了 `windowWidth = 0`**

`libs/hooks/useWindowInfo.ts` 在模块 import 时读一次 `uni.getWindowInfo()`；App（Android）在应用启动早期该 API 返回 `windowWidth: 0`（`windowHeight` 却是正确的 522），模块级 ref 此后一直沿用 0。定位时的夹取上限变成 `0 - 8 - w` → 负数：

| 现象 | 计算过程 |
|---|---|
| 气泡弹在左上角（≈12,8） | `clampX` 上限负 → x 恒为 8；`placement=top` 的 y 被夹到 8 |
| `right` 出现在左侧 | `x = right + gap` 被夹回 8 |
| `left` 出现在右侧 | `x = left - gap - w` 为负、空间判定用错窗口宽 → 夹到 8 |
| 气泡被压成一条 | 目标宽度 `min(自然宽, 0-16)` → 收窄到最小宽度，文字一排一个字 |

**修复**
- 组件内新增 `readViewport()`：定位前重新读 `getWindowInfo()`，逐级兜底 `getSystemInfoSync()` → hook 缓存 → 兜底常量；定位/夹取/最大宽度全部改用 `viewportWidth / viewportHeight`。
- `useWindowInfo` 增加有效性校正 `ensureWindow()`：缓存值宽或高 ≤ 0 时重读，只修正非法值、不动合法值（其余 15 个使用该 hook 的组件同步受益）。
- 顺带确认：`getBoundingClientRect()` 在 App 返回的是**页面内容坐标**（在原生导航栏之下），`position: fixed` 也在同一坐标系，无需再补 `windowTop`——之前怀疑的坐标系偏移并不存在。

**方位语义重写**（用户要求「left 就该在左侧、right 就该在右侧，默认放 top，没位置就把文字一排放一个」）
- **不再翻转到对侧**：`side` 恒等于 `placement`；上下空间不足时贴边（允许与触发元素轻微重叠），左右空间不足时把气泡收窄到可用空间（下限 30px，正文 12px + 内边距 16px + 描边 2px ≈ 一排一个字）。
- 收窄后会按新宽度**二次测量内容高度**并重新定位（锁定宽度、放开高度，避免文字换行后被裁切）。
- 尖角在气泡被收窄/夹边后仍保证落在气泡内（可用长度不足时取中线）。

**触发语义**（用户要求「点击默认没有，要传 prop 才开；Web 默认 hover + 长按；App 长按显示、松手收起」）
- `onTriggerClick` 改为正向判断：只有 `trigger === 'click'` 才切换，其余一律空操作（此前是三个 `return` 并列，容易被后续改动误伤）。
- App / 小程序：`hover` 与 `contextmenu` 统一为**按住 350ms 显示、松手收起**（此前 hover 是按下即显示，点一下会闪一下气泡）；`focus` 按下显示；`click` 仅显式开启。
- Web：hover 仍由 mouseenter / mouseleave 驱动，右键与桌面按住 350ms 映射 contextmenu，不受影响。

**真机实测结果**（logcat 打印 rect / content / 计算结果，uiautomator 打印实际视图边界，1 CSS px = 3 物理 px，页面内容顶边 y=204）

| 用例 | 触发元素（CSS） | 计算结果 | 实际视图边界（物理） | 结论 |
|---|---|---|---|---|
| `top-start` | [40,122] 80×38 | [40,78] 118×32 | [120,437][475,533] = 40,77.7 118×32 | 在上方，对齐正确 |
| `left-start` | [40,168] 80×38 | [8,168] 30×194 | [24,708][114,1290] = 8,168 30×194 | 在左侧，空间不足收窄为一列 |
| `right-start` | [233,168] 87×38 | [322,168] 30×194 | [966,708][1056,1290] = 322,168 30×194 | 在右侧 |
| `bottom` | [142,307] 73×38 | [124,357] 109×32 | [373,1276][700,1372] = 124,357 109×32 | 在下方 |
| 短按（tap） | — | 无任何定位日志 | 无气泡节点 | click 默认关闭 ✓ |

**验证**：tooltip spec 49/49、全量 vitest 921/921；Android 资源包按上表真机复测通过。Web / 小程序端为本轮语义改动的回归编译验证（Web 端交互链路未重新 CDP 跑）。

## xq-waterfall 双实现改造（原生 waterflow + 降级分列）

> 背景：uni-app x 官方在 App 端提供原生瀑布流组件 `waterflow`（Android/iOS 4.41+、HarmonyOS 4.81+，Web/小程序不支持）。组件改为条件编译双实现：**兼容平台走官方原生，不兼容平台降级自研分列**，对外接口两端保持一致。

### 分端实现

| 平台 | 实现 | 说明 |
|---|---|---|
| App（Android/iOS/HarmonyOS） | 官方原生 `waterflow` + `flow-item` | 回收复用长列表性能好；`cross-axis-count`=column、`cross-axis-gap`=gutter、`main-axis-gap`=cellGap；flow-item 按 hasImage 分 type=1/2 提升复用命中率 |
| Web / 小程序 | 自研分列（`#ifndef APP`） | 列布局与测量全在前端，接口与 App 端一致 |

### 统一对外接口（两端一致）

- Props：`items / column / gutter / cellGap / mode / imageHeight / customClass`（`column` 小于 1 钳制为 1）
- 插槽：`#item { item, column, index }`（App 端 `column` 为统一分配算法的预测列号，真实列归属由原生引擎决定）
- 事件：`column-heights`（列累计高度，px，不含列尾单元格间距；App 端为估算/测量近似值）
- 方法：`remeasure()`（pre-allocate 模式为空操作）

### 性能改造（降级端）

- **纯追加不重排**：新增项直接进当前最矮列，老单元格不动、无重排抖动；只测新增单元格（按 DOM id 单次 exec 批量查询），追加成本 O(new)
- **测量缓存**：`measured` Map 按单元格 id 累积真实高度，列数切换/全量重排直接命中缓存，不丢精度
- **id 稳定**：keyless 项按数据下标持久化 guid，不再每次生成新 id 导致 v-for/DOM 全量重建
- **watch 降本**：去掉 items deep watch，改为「引用变化 + length 变化」双监听 + 幂等 sync（原地 push/splice 也能触发）
- 修复原实现 bug：追加后自动测量从未触发（监听 `columns.length` 恒等于列数）、列宽百分比与 gutter 不挂钩（改 flex:1 + margin-right）

### 测试基建

- vitest 新增测试专用 transform 插件：剥离 `.uvue` 模板中 `#ifdef APP` 块 / 保留 `#ifndef APP` 内容（此前 jsdom 两个分支同时渲染）；UNI_TAGS 白名单补充 `waterflow`/`flow-item`
- 新增 `tests/unit/xq-waterfall.spec.ts` 11 例：列数钳制、列样式、id 稳定、纯追加不重排、收缩/乱序替换全量重建、slot 透传、空数据、默认卡片、remeasure、测量失败回退估算

### 边界与已知限制

- App 端默认高度为内容高度（与降级端一致的静态行为）；业务需要滚动复用时自行给组件设置高度（如 `flex:1`）
- 原地修改已有项（异步图片加载等）不触发重算，请调用 `remeasure()`（App 端同样支持，测量失败回退估算）
- App 端 `column-heights`/槽位 `column` 为近似值；原生引擎真实列归属无法同步获取
- App 端真机（Android/iOS/HarmonyOS）尚未回归，需模拟器/真机验证 `flow-item` 内插槽与测量链路

**验证**：`tests/unit/xq-waterfall.spec.ts` 11/11；全量 vitest 950/950。Web 端为编译与单测验证（未跑 CDP 截图）。

## xq-avatar-cropper 头像裁剪（新增组件）

> 头像上传前的全屏裁剪。三层结构：底部 `<image>` 图片层（left/top/width/height 跟随手势）+ 遮罩 canvas（挖孔 / 九宫格参考线 / 边框）+ 隐藏导出 canvas。

### API

| 能力 | 说明 |
|---|---|
| `v-model:visible` | 控制裁剪层显隐；`immediate: true`，`visible=true` 挂载即开 |
| `src` / `autoChoose` | 传 src 直接裁剪；打开时无 src 且 autoChoose（默认 true）自动拉起 `uni.chooseImage`，选图取消且无图时自动收起并派发 cancel |
| `shape` | `circle`（默认）/ `square` |
| `cropSize` | 裁剪框边长：数字 px、字符串百分比（相对屏幕短边）或 px，钳制在 40 ~ 屏幕短边 |
| `exportFormat` / `quality` / `exportSize` / `exportBgColor` | 导出 png / jpeg（jpeg 建议设白底），固定边长出图（默认 300） |
| `maskColor` / `borderColor` / `showGrid` | 遮罩色（默认 rgba(0,0,0,0.55)）、边框色（默认白）、九宫格参考线开关 |
| `title` / `cancelText` / `confirmText` / `rechooseText` | 文案，空串回退内置 locale（`xqAvatarCropper` 命名空间） |
| 事件 | `update:visible` / `choose(path)` / `cancel` / `confirm(base64)` |
| expose | `choose()` / `reset()` / `crop()` |

### 实现要点

- **遮罩挖孔单次填充**：圆形用「整屏矩形 + 逆向圆弧（anticlockwise）」nonzero 环绕一次 `fill()` 挖洞，避免半透明遮罩多块矩形重叠导致的双重变暗；方形用四块不重叠 `fillRect`。参考线与边框画在同一 canvas。
- **手势**：单指拖拽改 ox/oy，双指捏合以起始捏合中心为锚点改 scale（`applyScale` 锚点公式）；`touchmove.stop.prevent` 防穿透。Web 端补鼠标拖拽（mousedown + document mousemove/mouseup）与滚轮缩放（`wheel` passive:false + preventDefault）。
- **缩放钳制**：`scaleMin = max(crop/imgW, crop/imgH)` 保证图片始终盖满裁剪框不露黑边；`scaleMax = 8×scaleMin`；位置钳制保证裁剪框始终在图片内。
- **导出**：隐藏 canvas（`left: -9999px`）按 `exportSize` 设像素尺寸，屏幕坐标 → 图片源坐标（`(crop - ox)/scale`）后 `drawImage(drawable, sx, sy, sw, sw, 0, 0, size, size)`，`toDataURL` 走 canvas 元素优先、CanvasContext 兜底，try/catch 防 Web 跨域画布 taint 抛错。
- **跨端载图**：Web 用 DOM `new Image()`（crossOrigin anonymous）；其他端先 `uni.getImageInfo` 拿尺寸、drawable 记路径字符串，`canvas.createImage` 可用时（微信等）升级为图片对象再导出。
- **H5 坐标修正**：沿用 xq-signature 结论，selectorQuery 页面坐标 + `windowTop` 修正为视口口径后再减触摸 clientX/Y。

### 文件

- 新增 `Xq UI X/uni_modules/xq-ui/components/xq-avatar-cropper/xq-avatar-cropper.uvue` + `types.ts`
- 新增 `Xq UI X/components/demo-avatar-cropper/demo-avatar-cropper.uvue`（8 个分块示例）
- 新增 `Xq UI X/pages/componentsA/avatarCropper/index.uvue`；`pages.json` componentsA 分包注册；`common/components.config.ts` 基础组件组加条目
- `common/docs.ts` 新增 `avatar-cropper` 条目（18 props + 4 events + 3 expose）
- locale：`uni_modules/xq-ui/locale/lang/zh-CN.ts` / `en-US.ts` 新增 `xqAvatarCropper`
- 新增 `Xq UI X/tests/unit/xq-avatar-cropper.spec.ts` **11 例**；全量 vitest **961/961（57 文件）**
- `docs/COMPONENTS.md` 基础组补 avatar-cropper

### 边界与已知限制

- App（Android）端导出依赖 `drawImage` 接受路径字符串 / `canvas.createImage`，真机导出链路待验证；Web 与微信小程序为已覆盖路径
- 裁剪框固定居中、不支持旋转（头像场景足够；需要旋转后续再加）
- Web 端跨域图片（无 CORS 头）会 taint 画布，`toDataURL` 抛错时 `crop()` 返回空串（不崩）

### 补充修复：demo 方形预览被拉成宽扁条（2026-12-02 用户截图反馈，CDP 实证）

**现象**：「方形裁剪」区块内联预览的 `xq-image` 被拉成 1626×56 的宽条（应为 56×56）。

**根因**：demo 用外部 class 给 `xq-image` 定宽高，但 `xq-image` 的 `width` prop（默认 `100%`）是**内联样式**，永远压过外部 class 的 `width: 56px`，而组件自身不写 `height` 时 class 的 `height` 反而生效——结果宽被拉满、高被钳到 56，成了宽扁条。

**修复**：demo 改用 `xq-image` 的 `width` / `height` props（`:width="56" :height="56"`）定尺寸，class 只留圆角。**教训：xq-image 的尺寸必须走 props，不要用外部 class 定宽**。

**验证**：Web 产物 CDP 实测——注入 800×400 测试图（劫持 chooseImage 的隐藏 file input + DataTransfer）走完方形裁剪链路：导出图 **160×160 正方形**（exportSize 生效）、内联预览 **56×56**、图片层按盖满裁剪框缩放（800×400 → 1412×706 @1.765x）居中；圆形裁剪层截图确认遮罩挖孔（nonzero 环绕）、白色边框、九宫格参考线、底部按钮均正常。

### 增强：新增保存能力 save()（2026-12-02 用户要求，各端兼容）

| 能力 | 说明 |
|---|---|
| `showSave`（默认 false） | 裁剪层底部显示「保存」按钮 |
| `saveText` | 保存按钮文案，空串回退内置 locale |
| expose `save(): Promise<boolean>` | 保存裁剪结果，返回是否成功 |
| 事件 `save(ok: boolean)` | 保存完成回传结果 |

**各端实现**（条件编译分端赋值，声明一次避免测试环境双分支重复声明）：

- **Web**：dataURL → `atob` → `Uint8Array` → `Blob` → `URL.createObjectURL` → 动态 `<a download>` 触发下载，3s 后 revoke；文件名 `xq-avatar-cropper-<ts>.png/jpg` 按导出格式。iOS Safari 旧版 `download` 属性支持不全，会退化为打开图片（已知限制）。
- **App / 小程序**：`uni.getFileSystemManager().writeFile`（base64 编码）写入 `uni.env.USER_DATA_PATH` 临时文件 → `uni.saveImageToPhotosAlbum` 写入相册（需相册权限，未授权走 fail → save=false）。直接调用（不用 unknown cast 绕类型），保证摇树扫描能识别——App 构建模块清单已出现 `uni-fileSystemManager`。

**语义澄清**：外部传 `src`（非空）时打开裁剪层直接载图，**不会**拉起选图；仅 `src` 为空且 `autoChoose=true`（默认）才自动调 `uni.chooseImage`，`autoChoose=false` 完全手动。

**验证**：全量 vitest **990/990（59 文件）**（新增 3 例：showSave 显隐与文案覆盖、无图 save 返回 false 并派发 save=false）；`cli publish web` 与 `publish app-android --type appResource` 均编译成功。Android 真机相册写入链路待真机验证。

### 二轮：Android 回显空白修复 + 交互重设计（2026-12-02 用户截图反馈）

**问题一：Android 裁剪结果预览空白（截图实证）**

**根因**（查证 uni-app x 官方文档）：App 端 `CanvasRenderingContext2D.drawImage` 的 image 参数**只接受 `CanvasContext.createImage()` 创建的 Image 对象**（Android 4.25+），不接受路径字符串；且 `createImage` 属于 **CanvasContext**，不属于 canvas 节点。旧实现错用了 `mainCanvas.createImage()`（节点上无此方法）→ drawable 停留在路径字符串 → `drawImage` 静默画不出图 → 导出全透明 PNG → 预览空白。

**修复**：
- 新增 `upgradeImage(src)`：统一走 `CanvasContext.createImage()`（exportContext 优先、mainContext 兜底）→ 设 src → onload 后才作为 drawable；`loadImage` 与「确定」产物（dataURL）都走它升级。
- `applyCrop` 在导出前 `await drawableReady`（每次载图 / 确定重设的就绪 Promise），保证 drawImage 拿到的必然是已加载的 Image 对象。

**问题二：交互重设计（用户明确要求）**

新流程：**调整取景 → 确定（固化，可迭代）→ 完成（结束）**，保存是确定之后的操作。

| 阶段 | 底部按钮 |
|---|---|
| 裁剪态 | 取消 · 重选 · − · ＋ · **确定** |
| 确定态 | 取消 · 重选 · **上一步** · − · ＋ · 确定 · **保存** · **完成** |

- **确定**：把当前裁剪框区域导出为 `exportSize` 方形 dataURL，**压入历史栈**并作为新源图重新载入（imgW/imgH = exportSize 已知，无需再 getImageInfo），可继续调整再确定（迭代裁剪）
- **上一步**：弹出栈顶回到上一次确定前；栈空则回到本轮原始图并回到裁剪态
- **保存**：仅确定态出现（`showSave` 默认改为 true）；输出为最后一次确定的图
- **完成**：结束整个流程，`confirm` 事件回传最终结果（确定过 = 栈顶；未确定 = 按当前取景裁剪）——**confirm 事件语义不变**，对外 API 兼容
- 重选 / 外部改 `src` / 重新打开：历史栈清空、回到裁剪态
- 新增 props：`okText`（确定）、`backText`（上一步）；locale 新增对应词条（zh/en）

**验证**：全量 vitest **990/990（59 文件）**（裁剪态按钮断言改写，13 例）；Web / Android 编译成功（模块清单含 `uni-fileSystemManager` + `uni-canvas-dom2`）。Web 产物 CDP 实测全链路：裁剪态按钮 → 确定 → 确定态按钮切换 → 迭代二次确定 → 上一步回退 → 保存触发下载（anchor click 1 次）→ 完成 → 弹层关闭 + confirm 回传 160×160。**Android 真机导出与保存链路待真机复测**（本轮修复正是针对真机空白问题）。

### 三轮：圆形导出未应用形状（用户提问确认，判定为缺陷并修复）

**问题**：`shape` 只影响取景遮罩的视觉（挖孔是圆的），导出环节对裁剪区域不做形状处理——圆形裁剪保存到本地的 PNG 与方形模式产物完全一样（方形图 + 完整四角），不符合圆形头像预期。

**修复**：`crop()` 导出时按形状处理——圆形先 `clip` 圆形路径再 `drawImage`：
- **png**：四角透明（背景不铺或铺在 clip 外保持透明）
- **jpeg**：`exportBgColor` 先整体铺底，四角呈现背景色（jpeg 无透明通道）
- 方形不 clip，行为不变
- 迭代裁剪（确定）与保存天然继承该结果（栈里存的就是形状化产物）

**验证**：Web 产物 CDP 像素级实测——注入纯绿 300×300 图后：圆形 png 四角 `rgba(0,0,0,0)` 中心绿色、圆形 jpeg 四角白色中心绿色、方形 png 四角与中心一致均为绿色；全量 vitest 990/990；Web / Android 编译成功。`clip` 在 App 端（dom2）为标准 Canvas2D 能力，运行时表现待真机复测。

### 四轮：上一步回退原图被拉伸 + 底部按钮换位（2026-12-03 用户截图反馈）

**问题 1（拉伸）**：确定进入确定态后点「上一步」回退原始图，画面显示的是**上一次 300×300 方形导出结果被拉伸**——根因是 `loadImage(src)` 只重置了 `imgW/imgH` 与 `drawable`，从未同步 `activeSrc`：`<image>` 仍渲染旧 dataURL，却被撑进新测出的原图矩形宽高（`mode="scaleToFill"` 直接变形）。首轮确定后回退必然复现（栈空回 `initialSrc` 路径）。

**修复 1**：`loadImage()` 开头第一行 `activeSrc.value = src`，源与尺寸原子性同步；尺寸未就绪期间（`imgW=0`）`v-if` 保证图片层不渲染，无闪烁空窗。

**问题 2（布局）**：用户要求把 `- +` 与 `上一步` 换个位置。底部两行重排：
- 第一行 `[取消 重选 − ＋]`（取消靠左、重选居中、缩放靠右）
- 第二行 `[上一步 确定 保存 完成]`；裁剪态无上一步/保存/完成，仅「确定」经新增 `.xq-avatar-cropper__row--center` 居中

**验证**：Web 产物 CDP 实测——注入 400×300 矩形测试图：初始 `941×706`（4:3 无变形）→ 确定后 `706×706` 方形 + 确定态 8 按钮 → 上一步后回到 `941×706` 原始比例、按钮恢复裁剪态 5 键，截图确认无拉伸；全量 vitest **1095/1095（62 文件）**；`cli publish web` / `publish app-android --type appResource` 编译成功。

## xq-waterfall 三轮修复：测量层重写 + 重复渲染 bug（2026-12-02 晚）

> 用户窄屏（438px）实测反馈"渲染慢、内容全跑到右边/大片空白"。逐层定位出两个真因。

### 真因一（全库级坑）：uni-app x Web 构建没有 uni.createSelectorQuery

- Web(VDOM) 构建的运行时（页面全局与打包产物均确认）**不存在 `uni.createSelectorQuery`**，`libs/function/getRect.ts` 的 Promise 直接 reject → **所有依赖 getRect 的组件在 Web 端测量静默失效**（无报错、只有未处理的 Promise rejection）。
- xq-waterfall 测量层重写：模板 `ref="rootEl"` 拿 UniElement → `querySelectorAll('.xq-waterfall__cell' / '.xq-waterfall__flowcell')` + `getBoundingClientRect()` 直读（App/Web 全可用）；SelectorQuery 仅保留为 mp-weixin 兜底。
- ⚠️ 遗留：其它使用 getRect 的组件（navbar/back-top/lazy-load 等）在 Web 端同样受影响，待专项排查。

### 真因二（重复渲染 bug）：appendItems 遗漏 commit

- 追加路径放置完新单元格后未调用 `commit()` 更新已同步记录 `committed`，导致 `concat` 追加（前缀引用相同）场景下，每次数据变化都把同一批尾部数据**重复追加**——实测 150 项渲染出 870 张卡，列分配彻底错乱。
- 修复：`appendItems` 末尾补 `commit()`；新增回归测试「concat 追加连续多次 sync 不重复渲染」。
- 旧单测没抓到的原因：测试用全新对象数组，前缀判定失败走了全量重建路径；必须用同一批对象引用 concat 才能复现。

### 同轮增强

- `XqWaterfallItem` 新增可选 `imgWidth/imgHeight`（图片原始尺寸）：组件挂载后实测根宽，预估高度 = 列宽 × 宽高比，图片加载前后布局几乎零变化。
- `#item` 插槽新增 `image-height` 作用域属性：业务可用它给图片**预留等高占位**（demo：`aspectFill` + 固定高），加载前后零跳动。
- 撤销上一轮的 200 张上限方案（用户否决：触底加载必须无上限）。

**验证**：waterfall spec 12/12；全量 vitest 991/991；Web 端 438px 窄屏链式加载 6 批至 150 张：photo 数 = 计数（无重复）、两列 76/74 张、列高差 0.5%、占位 30/30 生效、底部衔接无缝（截图实证）。
