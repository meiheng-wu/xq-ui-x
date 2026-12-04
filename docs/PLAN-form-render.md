# 规划：xq-form-render 配置驱动表单（schema 一把梭）

> 2026-12-03 立项。用户已拍板：**独立组件**（不改 xq-form 双模式）、**P0 就做 upload + picker**、**必须支持 item 自定义插槽**。
> 依赖现有 xq-form / xq-form-item / useFormInject / validator（详见 PLAN-form.md §8 实现记录），本组件只做「schema → 渲染」这一层。

## 0. 结论先行

- **可行**。`<component :is>` 动态组件在 App 蒸汽模式（本项目 manifest `vapor: true`）**官方明确不支持**，所以控件渲染用 `v-if / v-else-if` 按 `type` 枚举穷举（插件市场同类 `nax-form-render` 同款结论）。分支数 = 控件数（P0 17 个），封闭枚举，可接受。
- 值绑定统一走 `:model-value` + `@update:model-value` 回写（`v-for` 内 `v-model` 不能绑动态 key；小程序端 `v-bind="obj"` 对象透传也不支持，props 必须逐个显式绑）。
- 校验链路**零新增成本**：15 个控件已接 `useFormInject`，放进 xq-form-item 即自动 change/blur 校验。upload/picker 两个未接的由 xq-form-control 自己接 `useFormInject` 手动 `notifyChange()`。
- 新增 2 个组件目录：`xq-form-render`（调度 + schema 循环）、`xq-form-control`（单字段控件分派渲染）。xq-form / xq-form-item / 15 个已接控件**一行不动**。

## 1. 官方支持事实（2026-12-03 核查，两次抓取交叉印证）

| 特性 | Web | App VDOM | **App 蒸汽（本项目）** | 微信小程序 | 结论 |
|---|---|---|---|---|---|
| `<component :is>` | 4.0+ | 3.99 / 4.11 / 4.61 | **[x] 不支持**（Android/iOS/鸿蒙蒸汽列均 [x]） | 两次抓取结果矛盾（[x] 与 √），不可信 | **不能用作实现基础** |
| `h()` / `resolveComponent()` | √ | √ | 不支持（nax-form-render 实证） | — | 不能用 |
| `v-bind="obj"` 绑组件 | √ | √ | √ | 官方示例 `#ifndef MP` 排除 | 不能用，props 逐个显式绑 |
| `v-model` 绑动态 key | √ | √ | √ | √ | `v-for` 内不可行，改 `:model-value` + `@update:model-value` |
| 动态插槽名 `#[name]` | √ | √ | √ | `#ifndef MP` 排除 | 按项具名插槽只上 Web/App（P1），P0 用单作用域插槽 |

`<component :is>` 若哪天要在 Web 专用场景复用，可加 `#ifdef` 分支优化，但 P0 为保证五端一致不做。

## 2. 架构

```
xq-form-render（调度层，新增）
  props: schema / model / rules? / labelPosition / labelWidth / size / disabled / inline / scrollToError …
  ├─ 内部渲染 <xq-form ref="innerFormRef" …透传全局 props>
  │    ├─ v-for schema 里 visible!==false 的 item：
  │    │    ├─ type==='slot' → <xq-form-item :prop :label :rules> 内放 <slot name="control" :item :value :setValue>
  │    │    └─ 其余 → <xq-form-control :item :model :size :disabled @change @update>
  │    └─ <slot></slot>（裸混写出口：用户可手写任意 xq-form-item + 控件，注册进同一个 fields）
  ├─ expose: validate / validateField / resetFields / clearValidate / scrollToField / getModel / setSchema
  └─ emit: change(prop, value) / validate(prop, isValid, message)（转发 xq-form 的）

xq-form-control（控件层，新增，独立 easycom 目录）
  ├─ inject xqFormItem（useFormInject）→ error/size/disabled 继承 + notifyChange/notifyBlur
  ├─ 按 item.type v-if 穷举渲染对应 xq-xxx 控件
  ├─ 15 个已接控件：只绑值 + 透传 schema 字段，校验自动触发
  └─ picker / upload（未接 useFormInject 的两个）：自绘触发区 / 手动 notifyChange
```

### 2.1 为什么复用 xq-form-item 而不是自绘行

label/星号/错误文案/inline 布局/scrollToError 锚点（fieldNodeId）全部在 xq-form-item 里现成；schema 的 label/required/rules/labelWidth/labelPosition 直接映射。自绘等于重抄 580 行。

### 2.2 为什么 xq-form-control 是独立组件而不是 render 内联

- 蒸汽模式模板编译期静态分析，17 个分支放一个模板里可读性差且难单测拆分；
- 独立目录才走 easycom（教训：xq-tour-overlay 曾因目录问题导致 H5 构建失败）；
- 参照 xq-date-picker 引 xq-date-picker-pane 的既有模式：模板直接用标签，无需 import。

## 3. API 设计

### 3.1 xq-form-render Props

| prop | 类型 | 默认 | 说明 |
|---|---|---|---|
| `schema` | `XqFormRenderSchemaItem[]` | 必填 | 字段配置数组，顺序即渲染顺序 |
| `model` | `Record<string, any>` | 必填 | 表单数据对象（就地变更，同 xq-form 语义） |
| `rules` | `XqFormRules` | `{}` | 表单级规则，透传 xq-form（与 item.rules 合并，item 在前） |
| `labelPosition` / `labelWidth` / `labelSuffix` / `size` / `disabled` / `inline` / `hideRequiredAsterisk` / `requireAsteriskPosition` / `showMessage` / `inlineMessage` / `statusIcon` / `scrollToError` | 同 xq-form | 同 | 透传 |
| `customClass` / `customStyle` | | | 透传根节点 |

### 3.2 XqFormRenderSchemaItem（types.ts）

```ts
type XqFormRenderType =
  | 'input' | 'textarea' | 'search' | 'otp'          // 文本类 → string
  | 'number' | 'slider' | 'rate'                     // 数值类 → number
  | 'switch' | 'checkbox' | 'select' | 'treeSelect'  // 布尔/数组
  | 'radio' | 'date' | 'time' | 'calendar'           // 单值选择
  | 'picker' | 'upload'                              // 特殊绑定（见 §5）
  | 'slot'                                           // 自定义插槽

interface XqFormRenderSchemaItem {
  prop: string                    // 必填，支持 a.b.0 路径（xq-form-item 原生能力）
  type: XqFormRenderType          // 封闭枚举；枚举外渲染诊断占位（红字提示），不静默空白
  label?: string
  labelWidth?: string | number    // 覆盖 form 级
  labelPosition?: 'left' | 'right' | 'top' | ''
  required?: boolean              // 语法糖：自动生成 required 规则；type==='upload' 时自动带 type:'array'
  rules?: XqFormItemRules         // 与 form.rules[prop] 合并，item 在前（现有行为）
  placeholder?: string
  disabled?: boolean
  visible?: boolean               // P1 支持 (model) => boolean
  // —— 选项类 ——
  options?: XqFormRenderOption[]  // select / radio / checkbox 共用 { label, value, disabled? }
  data?: XqTreeNodeData[]         // treeSelect
  nodeKey?: string; labelKey?: string; childrenKey?: string   // treeSelect，默认 id/label/children
  columns?: XqPickerOption[][]    // picker
  pickerMode?: 'selector' | 'multiSelector' | 'cascade'
  fieldNames?: XqPickerFieldNames
  defaultIndex?: number[]         // picker
  multiple?: boolean              // select / treeSelect
  checkStrictly?: boolean         // treeSelect
  // —— 数值类 ——
  min?: number; max?: number; step?: number
  count?: number | boolean        // rate=星数(number,默认5)；textarea=字数统计(boolean)；名字沿用源组件
  allowHalf?: boolean             // rate
  length?: number                 // otp，默认 6
  // —— 文本类 ——
  maxlength?: number; autoHeight?: boolean; password?: boolean; clearable?: boolean
  actionText?: string             // search
  // —— 上传 ——
  action?: string; accept?: string; maxSize?: number; maxCount?: number
  autoUpload?: boolean; uploadName?: string
  // —— 插槽 ——
  labelSlot?: boolean             // 该项 label 用 #label 作用域插槽渲染
}
```

- 枚举字段全部显式、带默认值兜底；**不做 `props` 黑盒透传对象**（小程序端 `v-bind="obj"` 不可用，且蒸汽模式索引访问类型不稳）。P1 视需求加 `controlProps` 白名单字段。

### 3.3 xq-form-render Events / Slots / Expose

**Events**
| 事件 | 载荷 | 说明 |
|---|---|---|
| `change` | `(prop, value)` | 任一字段值变化（含 upload fileList、picker confirm） |
| `validate` | `(prop, isValid, message)` | 转发 xq-form |

**Slots**
| 插槽 | 作用域 | 说明 |
|---|---|---|
| `control` | `{ item, value, setValue }` | `type==='slot'` 的项：外层 xq-form-item（label/星号/错误/校验）照常渲染，控件区交给用户；用户改值必须调 `setValue(v)`（内部回写 model + notifyChange 触发校验） |
| `label` | `{ item }` | `item.labelSlot === true` 的项，label 内容交给用户；注意**v-if 必须落在 `<slot>` 内容节点上**（不能用 `<template v-if #label>` 包裹，否则 $slots 恒真、默认 label 永不渲染——xq 项目既有教训） |
| `default` | — | 裸混写出口：用户可直接手写 `<xq-form-item>` + 任意控件，与 schema 字段共存，注册进同一个 fields，validate 一并覆盖 |
| `empty` | — | schema 为空时展示 |

**Expose**（转发内部 xq-form ref）
`validate(cb?)` / `validateField(prop)` / `resetFields()` / `clearValidate(props?)` / `scrollToField(prop)` / `getModel()` / `setSchema(items)`（P1，运行时替换并保留同名字段值）

### 3.4 xq-form-control

props：`item: XqFormRenderSchemaItem` / `model` / `size?: XqFormSize` / `disabled?: boolean`。
emits：`update(prop, value)`（唯一出口，render 层负责写回 model + emit change）。
内部 `useFormInject()`：15 个已接控件自动生效；picker/upload 分支手动调 `notifyChange()`。

## 4. 控件分支映射（17 个，值类型已逐一核对源码）

| type | 组件 | model 值类型 | 关键 props 映射 | 备注 |
|---|---|---|---|---|
| input | xq-input | string | placeholder/maxlength/password/clearable | |
| textarea | xq-textarea | string | placeholder/maxlength(-1)/autoHeight/count | |
| search | xq-search | string | placeholder/actionText | |
| otp | xq-input-otp | string \| number | length(6) | |
| number | xq-number-box | number | min(1)/max(99999)/step(1) | schema 默认 min 0 |
| switch | xq-switch | boolean | | |
| slider | xq-slider | number \| number[] | min(0)/max(100)/step(1) | |
| rate | xq-rate | number | count(5)/max/allowHalf | |
| select | xq-select | string \| number \| [] | options{value,label,disabled}/multiple/placeholder | 原生 options |
| radio | xq-radio-group | string \| number \| boolean | **无 options prop**：分支内 v-for options 渲染 `<xq-radio :value :label :disabled>` | direction="horizontal" |
| checkbox | xq-checkbox-group | XqCheckboxName[] | 同上渲染 `<xq-checkbox>` | |
| date | xq-date-picker | string \| string[] | placeholder | |
| time | xq-time-picker | string \| string[] | placeholder | |
| calendar | xq-calendar | string | placeholder | |
| treeSelect | xq-tree-select | string \| number \| [] \| null | data/nodeKey/labelKey/childrenKey/multiple/checkStrictly/placeholder | |
| picker | xq-picker | **见 §5.1** | columns/pickerMode/fieldNames/defaultIndex | modelValue 是显示态 boolean |
| upload | xq-upload | **XqUploadUserFile[]** | action/accept/maxSize/maxCount/autoUpload/uploadName | `v-model:fileList` |

未纳入：`xq-picker` 的 inline 模式（P2）、`xq-color-picker` / `xq-signature` / `xq-keyboard` / `xq-verification-code`（场景特殊，P2 评估）、`xq-time-select`（P1）。

## 5. 两个特殊控件的绑定方案

### 5.1 picker（modelValue = 弹层显示态 boolean）

- **值语义**：form 里的值 = 选中项的 value（selector 单值；multiSelector/cascade 存 `selectedValues` 数组，P0 标记实验性）。
- **触发区自绘**：picker 弹层模式无自带触发 UI，分支内渲染一个仿 input 的 view（文本 + 箭头图标），@click 调 `pickerRef.open()`；display 文本由 schema.columns 按 value 反查 `text` 拼接。
- **回写**：`@confirm` 载荷 `XqPickerConfirm{ selectedIndex, selectedValues, selectedOptions }` → `update(prop, 单列取 selectedValues[0] 否则数组)` + `notifyChange()`；`@cancel`/mask 关闭只关弹层不动值。
- resetFields 天然工作（值写回 model → display 跟着重算）。

### 5.2 upload（v-model:fileList）

- `:fileList="value"` + `@update:fileList` → `update(prop, list)` + `notifyChange()`（change 事件载荷里也有完整 fileList，二选一以 update:fileList 为准）。
- 校验规则：`required: true` 自动生成 `{ required: true, type: 'array' }`（文件列表长度校验）；`maxCount` 超限由组件 `exceed` 事件内部处理，无需 schema 关心。
- `type==='slot'` 的 `#trigger` / `#tip` 需求：P0 暂不透传（xq-form-control 不再嵌套用户插槽），需要自定义触发区直接用 `type: 'slot'` 自组 xq-upload。

## 6. 分期与验收

### P0（一次交付）
1. `xq-form-render/types.ts`（schema 类型 + normalizeSchema 纯函数：required 糖 → 规则、默认值兜底、未知 type 诊断标记）。
2. `xq-form-control` 全部 17 分支 + slot 分支。
3. `xq-form-render` 组装 + 透传 + expose。
4. demo：`components/demo-form-render/demo-form-render.uvue`（新建目录），覆盖：三字段基础表单、select/radio/checkbox options、picker、upload、type:'slot' 自定义项、labelSlot、裸混写出口、校验失败/重置/scrollToError。
5. 注册：pages.json 页面、common/docs.ts `formRender` 条目 + 文档页 `demo-api`。

**验收用例（P0 必过）**
- 五端编译（web / mp-weixin / app-android / app-ios / app-harmony）。
- vitest：normalizeSchema 单测（.ts 可测；.uvue 不可测，与现有约定一致）。
- H5 预览（5173 真实工程，BrowserConsole 无 error）：值双向、校验触发（change/blur）、required 星号、错误文案、重置回初始值、picker 开合与回写、upload 增删后 required 校验、slot 项 setValue 触发校验、混写项参与 validate。
- Android 真机/模拟器：picker 触发区点击、upload 选择、scrollToError。

### P1
- `visible` 函数联动（依赖 model 的显隐）；`setSchema` 运行时替换；`controlProps` 白名单；Web/App 端按 prop 具名插槽 `#control-{prop}`（`#ifdef !MP`）；inline 栅格 span；time-select。

### P2
- picker cascade/multiSelector 正式化（值存 value 链）；color-picker / signature / verification-code 接入；schema JSON 字符串远程下发（App 端走 UTSJSONObject 解析，参照 nax 经验）。

### 不做清单
| 不做 | 理由 |
|---|---|
| `<component :is>` 动态渲染 | App 蒸汽不支持，穷举是唯一五端一致方案 |
| `v-bind="obj"` props 透传 | 小程序不支持；蒸汽模式索引访问类型不稳 |
| xq-form 双模式（检测到 schema 自动切换） | 用户已拍板独立组件；表单的模板分叉成本远高于表格 |
| FieldList / 嵌套表单数组 | 沿用 PLAN-form §4.2 结论，prop 路径已覆盖 list.0.name |
| 深度 watch model 自动 emit | 与 xq-form 语义保持一致：值变更只由控件 update 触发 |

## 7. 风险

| # | 风险 | 等级 | 缓解 |
|---|---|---|---|
| R1 | 17 分支单文件过大，编译慢/难维护 | 中 | xq-form-control 独立组件；分支按类分组注释 |
| R2 | picker display 反查在 columns 变化后不同步 | 中 | display 用 computed 从 props.columns 现算，不缓存 |
| R3 | upload required 规则类型不符（string vs array） | 低 | normalizeSchema 对 upload 强制 type:'array' |
| R4 | radio/checkbox 分支内 v-for 嵌套组件的蒸汽模式表现 | 中 | P0 编译即验；xq-collapse 等已有 v-for 子组件先例 |
| R5 | `type:'slot'` 项用户忘调 setValue → 校验不触发 | 低 | 插槽作用域文档显著标注；setValue 同时 notifyChange |
| R6 | mp-weixin 端 `<component :is>` 支持状态存疑（官方文档数据矛盾） | 低 | 不依赖它，无影响 |

## 8. 开发前检查清单

- [ ] 新目录 `xq-form-render/`、`xq-form-control/` 各含同名 .uvue + types.ts（easycom 独立目录铁律）
- [ ] 类型只 import 复用：`xq-form/types.ts`（规则）、`xq-picker/types.ts`、`xq-tree-select/types.ts`、`xq-upload/types.ts`
- [ ] 模板静态文本不含裸 `{}`（mp-weixin 陷阱）；代码示例放 script 数据
- [ ] slot 转发的 v-if 落在 `<slot>` 内容节点，不包 `<template v-if>`
- [ ] demo 挂手机屏幕尺寸设计（demo 移动端化惯例）
- [ ] 全局 props 透传到内部 xq-form 时逐个显式绑（不 spread）

## 9. 实现记录（2026-12-04）

### 9.1 与规划的差异

| 规划 | 实际 | 原因 |
|---|---|---|
| `labelSlot` + `#label` 作用域插槽 | **P0 不做**，已从 schema 移除 | `<template v-if #label>` 在小程序端让 xq-form-item 的 `$slots.label` 恒真（项目既有教训 ide-4aee3416），且 xq-form-item 的 `hasLabel` 是 computed 调 `slots.label`，插槽存在性变化不响应。需要完全自定义标签用 `type:'slot'` 自行摆布局 |
| picker 打开时调 `setDefaultIndex` | 改为响应式 `pickerDefaultIndex` 绑到 `:default-index` | xq-picker 没有 setDefaultIndex；它在 `modelValue` 变 true 时 `init()` 按 `defaultIndex` 重算，所以给响应式 prop 即可 |
| picker confirm 用 `selectedValues` | 改用 `selectedOptions[].value` | `selectedValues` 是文本形态；用原始 value 保证 model 存数字时不被转成字符串 |
| picker 仅 `columns` | `options` 也可（自动包成单列） | 与 select/radio/checkbox 统一用法，降低配置成本 |
| `onUpdate` 里统一兜底 `notifyChange` | 仅 upload 调 | 库内 15 个控件已在各自 change 里 notifyChange，统一兜底会双重触发校验 |
| 默认插槽叫 `empty` | 未做 | xq-form 本身没有空态插槽；schema 为空时就是空表单，无额外占位需求 |

### 9.2 新增 / 修改文件

**组件库**（`uni_modules/xq-ui/components/`）
- `xq-form-render/types.ts`：`XqFormSchemaItem` / `XqFormSchemaType`（18 个枚举值含 slot）、`normalizeSchema`、`flattenPickerOptions`、`getPickerDisplayText`、`getEmptyValue`
- `xq-form-render/xq-form-render.uvue`：调度层，透传 xq-form 全部 props，expose 转发 validate/validateField/resetFields/clearValidate/scrollToField + fields/getValue/setValue
- `xq-form-control/xq-form-control.uvue`：18 分支 v-if 穷举；picker 自绘触发区；upload 走 `:file-list` + `@update:file-list`

**演示与登记**
- `components/demo-form-render/demo-form-render.uvue`（6 个 demo-section）
- `pages/componentsA/formRender/index.uvue`
- `pages.json`：componentsA 追加 `formRender/index`
- `common/components.config.ts`：表单组件组追加 formRender
- `common/docs.ts`：新增 `formRender` 条目（props/events/slots/expose）

**文档站**（`xq-ui-docs/`，docs.ts 经 Vite alias 直接读取，单一数据源）
- `src/data/components.ts`：侧栏 Form 后追加 FormRender
- `src/data/demo-routes.ts`：追加 formRender 路由
- `src/data/examples.ts`：ALIASES 追加 `form-control` → `formRender`
- `src/data/examples.json`：gen-examples 重新生成，form-render 提取 6 段

**测试**
- `tests/unit/xq-form-render.spec.ts`：纯函数 20 例
- `tests/unit/xq-form-render-mount.spec.ts`：真实挂载集成 5 例

### 9.3 实现要点 / 坑

1. **单测里 easycom 不存在**：`global.components` 只作用于宿主模板，解析不到 SFC 内部直接写的 `<xq-form>` 等标签，必须用插件 `app.component` 全局注册；且 v-if 未命中分支的标签也会被编译器解析，模板里出现过的组件都得注册，否则刷警告淹没真错误。
2. **xq-rate 的 `max` 优先于 `count`**：schema 的 `max` 对数值类是"最大值"，rate 分支只绑 `:count` 不绑 `:max`，避免语义串台。
3. **xq-number-box 默认 min=1**：schema 的 number 默认沿用组件原默认（1/99999），不擅自改成 0。
4. **xq-form-item 的默认 slot 是内容节点**：`<slot v-if name="control">` 的 v-if 落在 slot 上，未命中时 `<xq-form-control v-else>` 正常渲染，两者互斥。
5. 模板里不写内联箭头函数，统一 `@update:model-value="onControlUpdate(field, $event)"`（蒸汽模式更稳）。
6. resetFields 的基准是 form-item **挂载时**的值：`visible` 切换会让字段重新挂载、基准漂移，这是 xq-form 既有语义，文档里需提醒。

### 9.4 验证结果

- vitest：**68 文件 / 1178 测试全过**（含新增 25 例；此前 18 个 xq-tree-table-mount 失败为另一工作线半成品，现已稳定）
- tsc：新增文件 **0 报错**；总数 17 与改动前一致（全为存量）
- 文档站：`vue-tsc --noEmit` 通过，`vite build` 通过
- **待用户执行**：HBuilderX 未打开，`cli publish` 返回「未检测到已打开的HBuilder」。需五端编译（web / mp-weixin / app-android / app-ios / app-harmony）+ 5173 预览 `pages/componentsA/formRender/index`，重点点验：picker 触发区开合与回写、upload 选择后 required 校验、`#control` 插槽 setValue、混写项参与 validate。

### 9.5 待办

- [ ] HBuilderX 五端编译（用户执行）
- [ ] H5 / Android 真机点验 picker / upload 闭环
- [ ] P1：`visible` 函数联动、`setSchema`、按 prop 具名插槽（`#ifdef !MP`）、time-select
- [ ] P2：picker cascade 值链路正式化、color-picker / signature 接入
