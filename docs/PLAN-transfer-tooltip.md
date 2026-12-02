# 规划：xq-transfer 超长文本弹出完整内容（hover / 长按 tooltip）

> 更新：2026-12-02
> 状态：**第 4 节「xq-tooltip 基础组件」已实现**；第 4 节剩余的「transfer 接入 ellipsisTooltip」「xq-text 复用」仍待办
> 需求来源：用户 2026-12-01——穿梭框行文本超长已做单行省略（`text-overflow: ellipsis`），后期需要「鼠标 hover 或长按弹出完整内容」（tooltip 形式）

> 2026-12-02 更新：`xq-tooltip` 已按全量 API 实现（12 方位 / dark-light 主题 / hover-click-focus-contextmenu 触发 / show-after / hide-after / auto-close / enterable / offset / show-arrow / arrow-offset / visible 受控 / before-show·show·before-hide·hide 事件 / onOpen·onClose·hide·updatePopper expose），组件位于 `Xq UI X/uni_modules/xq-ui/components/xq-tooltip/`，演示页 `pages/componentsB/tooltip/index`，单测 `tests/unit/xq-tooltip.spec.ts` 36 例。下文第 2、3 节的「分端触发」「fixed 两段式」设想已被组件实现取代，仅作历史记录保留。

## 1. 背景

xq-transfer 每行结构：`row（flex row） > row-checkbox（16px 不收缩）+ row-text（flex:1 + min-width:0 + overflow hidden + ellipsis）`。label 超出面板宽度时单行截断显示 `...`。截断后用户看不到完整内容，需要一个弹出层展示全文。

## 2. 触发方式（分端）

| 端 | 触发 | 说明 |
|---|---|---|
| Web（H5） | `@mouseover` / `@mouseenter` 延时弹出（建议 300ms），`@mouseleave` 收起 | 参照常规 tooltip 的 hover 语义 |
| App（Android/iOS/鸿蒙） | `@longpress`（uni-app x 支持该事件）长按 350ms 弹出，松手或点击遮罩收起 | 触摸端没有 hover |
| 小程序（VDOM） | 同 App 端用 `@longpress` | |

实现要点：条件编译 `#ifdef WEB` 挂 mouseover，`#ifndef WEB` 挂 longpress；也可以两套都挂（H5 触屏同样有 longpress）。

## 3. 弹出层方案（对齐库内已有模式）

- **定位**：参照 `xq-select` 面板的 `getRect` + `position: fixed` 方案；注意 H5 端 `--window-top` 偏移（`xq-select.uvue` 里有现成的 `windowTop` 读取逻辑可抄）。
- **挂载**：直接 fixed 浮层即可（同 xq-select），不必动 `xq-root-portal`。
- **形态**：深色气泡（`rgba(0,0,0,.75)` 圆角 6px + 白字 12px），最大宽度约 `min(面板宽 × 1.5, 视口宽 - 24px)`，文本自动换行；箭头可省略。
- **显隐动画**：opacity + translateY 过渡 160ms，同 `xq-select__panel` 的 `entered/closing` 两态做法。

## 4. 通用化：做成 `xq-tooltip` 基础组件再接入

建议顺序（收益最大）：

1. 新建 `xq-tooltip`（props：`content`、`placement`(top/bottom/auto)、`trigger`('hover'|'longpress'|'both')、`zIndex`；slot：default 为触发内容）。transfer 的 row-text 包一层即可。
2. `xq-transfer` 加 prop `ellipsisTooltip?: boolean`（默认 false），开启后行文本被截断时（简单起见可不做截断检测，直接全部包 tooltip）hover/长按弹全文。
3. `xq-text` 已有 `lines` 省略能力，同样可以复用 xq-tooltip（后续可选）。

## 5. 已知限制

- jsdom 单测无法触发 mouseover/longpress 组合断言弹出位置，tooltip 定位逻辑建议在 Web 端用内置浏览器 CDP 验证（参照项目记忆 ide-6e03db00 的坑：渲染冻结、props 引用不一致、真实点击可行路径）。
- App 端文字必须放 `<text>`，气泡内多行文本同样遵守。
- `mp-weixin` 模板静态文本不能含裸花括号，气泡内容经 `{{ }}` 插绑或 props 传入，不受影响。
