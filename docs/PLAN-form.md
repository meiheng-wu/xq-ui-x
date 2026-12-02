# 规划：xq-form 表单整合 + 开发前准备

> 更新：2026-12-02
> 状态：**已落地（2026-12-02 完成 Form 全量 API）**。五端编译通过、915 单测全过。§0～§7 是改造前的规划记录，保留作为决策依据；实际实现与规划的差异见 §8。
> 需求来源：「整合 form 组件，然后给 form 组件做开发前的工作」

## 0. 结论先行

**当前 form 是「能跑的半成品」，不能称为已整合。** 具体差距（均有代码实证，见 §1）：

| # | 差距 | 严重度 | 影响 |
|---|---|---|---|
| 1 | **值绑定靠 `value` prop 手工传**：`<xq-form-item :value="form.name">`，没有 `model`，`prop` 只用来做单字段校验的 key | 高 | 校验值与展示值可能不同步；用户必须写两遍绑定 |
| 2 | **`resetFields` 不还原值**：只清错误文案，值要用户自己清（demo 里 `onReset` 手工 `form.name = ''`） | 高 | 方法名与行为不符，是语义 bug |
| 3 | **控件不感知 form**：15 个表单控件没有一个 inject form 上下文，错误态（红框）、trigger（blur/change 自动校验）、size 继承全部没有 | 高 | 这正是「整合」要补的核心 |
| 4 | 校验规则写在 item 上，form 级无集中 `rules`；无 `trigger`、无异步校验 | 中 | 规则分散在各 item，难维护 |
| 5 | `validate()` 同步返回 boolean，无回调、无 Promise、无错误列表 | 中 | 无法拿到「哪些字段错了」；toast 只能弹固定文案 |
| blur/change 不触发校验、`errorType` 缺失、`labelAlign` 缺失、item 无法单独覆盖 label 配置 | — | — | 见 §1.2 对照表 |

**总判断：建议做，分 3 期。** P0 先把「模型 → 校验 → 提交」闭环做对（差距 1/2/5 + form 级 rules + trigger），P1 做控件整合（差距 3），P2 做视觉与体验增强。理由：闭环不对，控件整合再漂亮也没用；而控件整合涉及 15 个组件，必须单独立项、独立回归。

## 1. 现状与差距

### 1.1 现有 `xq-form` / `xq-form-item`（`uni_modules/xq-ui/components/xq-form[-item]/`）

已实现（保留）：
- `xq-form` props：`labelPosition`(left/top)、`labelWidth`(80)、`borderBottom`(true)、`customClass/customStyle`
- `xq-form` expose：`validate(): boolean`、`validateField(key): boolean`、`resetFields()`、`clearValidate()`；emit `validate(valid)`
- `xq-form-item` props：`label`、`prop`、`value`、`rules`、`required`、`showMessage`、`customClass`
- 规则 `XqFormRule`：`required / min / max / pattern(string) / message / validator(value)=>string`
- provide/inject `'xqForm'`：item 在 `onMounted` 注册到 `fields`，`fieldMap` 以 `prop || label` 为 key

实测缺陷（读 `xq-form-item.uvue` 得出）：
- `reset()` 只做 `errorMessage.value = ''`，**不碰 model**（因为根本没有 model）。
- `validate()` 遇到第一条失败即停（`if (message !== '') return`），但 `props.rules.forEach` 仍遍历到底，只是不再赋值——行为正确但写法绕。
- `validateField` 的 key 用 `prop || label`，label 是中文显示文案，当 key 脆弱且无法 i18n。
- 任意 rule 的 `required` 都会让星号显示，但 `rule.validator` 对空值不执行（先被 `isEmptyValue` 短路），自定义「必填 + 复杂校验」必须拆两条规则。
- 错误态只有文案，**控件本身没有红框/红下划线**（控件没接 form）。

### 1.2 能力对照

| 能力 | 现有 xq | 差距 |
|---|---|---|
| 数据模型 | `value` prop 手工传 | **缺** |
| 规则位置 | 仅 item 级 | 缺 form 级 |
| 规则字段 | 无 `trigger`、无 `type` | **缺** |
| 取值路径 | 不支持 | 缺 |
| 校验触发 | 无 | **缺** |
| 错误提示 | 仅 message（且 item 级 `showMessage`） | **缺** |
| 控件错误态 | 无 | **缺** |
| `validate` 返回 | 同步 boolean | **缺** |
| `validateField` | 仅 string | 缺 |
| `resetFields` | 只清错误 | **语义 bug** |
| label | 仅 `label` | 缺 |
| item 覆盖 | 无 | 缺 |
| `size` 继承 | 无 | 缺 |
| 异步校验 | validator 必须同步返回 string | 缺 |
| setRules | 无 | 缺（P2） |

### 1.3 表单控件事件契约（读各组件 `defineEmits` 得出，「整合」的依据）

| 控件 | modelValue 类型 | `change` | `blur` | 备注 |
|---|---|---|---|---|
| `xq-input` | string | ✅（blur/回车且值变才发） | ✅ | 有 `input`/`focus`/`confirm`/`clear` |
| `xq-textarea` | string | ✅ | ✅ | 同上 |
| `xq-search` | string | ✅ | ✅ | |
| `xq-input-otp` | string | ✅ | ✅ | |
| `xq-number-box` | number | ✅ | ✅ | |
| `xq-switch` | boolean | ✅ | — | |
| `xq-radio-group` | string\|number\|boolean | ✅ | — | 单选 |
| `xq-checkbox-group` | `(string\|number)[]` | ✅ | — | 多选 |
| `xq-slider` | number \| number[] | ✅ | — | |
| `xq-rate` | number | ✅ | — | |
| `xq-select` | 单/多数组 | ✅(value, items) | — | |
| `xq-picker` | — | ✅(列变更事件对象) | — | **`modelValue` 是 boolean（显示态），值靠 `@confirm` 回填**（`xq-picker.uvue:92/179/180`），不是值组件 |
| `xq-date-picker` | 日期/范围 | ✅ | — | |
| `xq-time-picker` | 时间/范围 | ✅ | — | |
| `xq-time-select` | — | ✅ | — | |
| `xq-calendar` | string | ✅ | — | |
| `xq-tree-select` | 单/多数组 | ✅(value, nodes) | — | |
| `xq-upload` | — | ✅(payload 对象) | — | **无 `modelValue`，走 `v-model:fileList`**（`xq-upload.uvue:103/198`），值在 `payload.fileList` |

**结论**：15 个值控件的 `change` 签名第一个参数都是「当前值」（`xq-select`/`xq-tree-select`/`xq-picker`/`xq-upload` 有额外参数，但取第一个即可）。这意味着 **form-item 可以统一用 `@change` 捕获用户交互来触发 change 校验，无需每个控件改 emit**。

## 2. 技术路线

### 2.1 架构：三层，职责单一

```
xq-form（调度层）
  ├─ 持有 model / rules / 全局配置（labelPosition…）
  ├─ fields 注册表；validate/validateField/resetFields/clearValidate
  └─ provide('xqForm')
        │
xq-form-item（字段层）
  ├─ prop → 从 form.model 取值；合并 form.rules[prop] + item.rules
  ├─ 执行校验、维护 validateState/validateMessage
  ├─ 监听默认插槽内控件的 change/blur（见 2.3）
  └─ provide('xqFormItem', { validateState, size, … })
        │
表单控件（xq-input / xq-select / …）（展示层）
  ├─ inject('xqFormItem')，可选
  ├─ inject('xqForm')，可选   → size/disabled 继承（P2）
  └─ 有错误 → 自己的 wrapper 加 `--error` 修饰类
```

**为什么不用 `useCompRelation`**：它是按 `instance.parent` 链找名字，蒸汽模式下 `defineOptions.name` 不可靠（库内已有注释说明），且 form-item 与控件之间可能隔着 `view`/`xq-cell` 等中间节点，`inject` 沿组件树穿透更稳。`provide/inject` 也是库内 xq-table / xq-collapse 的既定模式（见 `docs/PLAN-table.md` §0）。

### 2.2 取值：`model` + `prop` 路径

- `xq-form` 新增 `model: Record<string, any>`（必传才有校验；不传则退化为现有 `value` 模式以兼容）。
- `xq-form-item.prop` 支持点路径 `a.b.c` / `list.0.name`，用 `getPropByPath` 读取；**写回（reset）需要拿到父对象和 key**，所以工具函数返回 `{ parent, key, value }`。
- **蒸汽模式约束**：`Record<string, any>` 在 UTS 端索引访问要做空值兜底；`prop` 不传的 item 不参与校验、不注册（同款规则）。

### 2.3 触发校验：不用 `$attrs`，用「插槽透传 + change/blur 监听」

uni-app x 没有 `useAttrs` 透传到插槽内容的可靠手段，蒸汽模式也不支持在 `<slot>` 上绑事件。方案：

**A（推荐，P0）**：`xq-form-item` 提供具名插槽 `control` 的作用域参数，并在 **form-item 根节点** 上监听 `change`/`blur`——因为 Vue 的事件不会冒泡，此路不通。❌

**B（推荐，P0）**：**控件侧统一接入**。给每个表单控件加 `useFormInject()`：
```ts
// libs/hooks/useFormInject.ts（新建）
export function useFormInject() {
  const item = inject<XqFormItemContext | null>('xqFormItem', null)
  return {
    error: computed(() => item?.validateState.value === 'error'),
    size: computed(() => item?.size.value ?? ''),   // '' 表示未继承，走控件自身默认
    notifyChange: () => item?.onFieldChange(),
    notifyBlur: () => item?.onFieldBlur(),
  }
}
```
控件在自己的 `change`/`blur` 处理函数末尾各加一行 `notifyChange()` / `notifyBlur()`，在 `wrapperClasses` 里加一项 `error.value ? 'xq-input__wrapper--error' : ''`。**每控件改动 3~5 行**，不破坏任何现有 API。
- 优点：显式、可控、无魔法；控件单独使用时 `item === null`，零影响。
- 代价：要改 15 个控件 → 这就是 P1 的全部工作量，也是必须独立回归的原因。

**C（兜底，兼容任意第三方控件）**：`xq-form-item` 保留 `@change`/`@blur` 监听能力——给 item 加 `trigger` 手动方法 `xqFormItemRef.validate('change')`，供非本库控件手工调用。

### 2.4 校验执行器：自研精简版（不引 async-validator）

项目约束已倾向「自研精简版 async-validator 风格」（`docs/PLAN.md` 待决项）。理由补充：async-validator 是纯 JS 且依赖 `typeof`/正则等 UTS 受限特性，蒸汽模式字节码端无法直接用；本库规则集很小，自研 150 行以内可控。

规则执行顺序（对齐 async-validator 语义）：
1. 值为空：有 `required` → 报 `required` 的 message；无 → **直接通过**（其余规则不执行）。
2. 值非空：按 `min/max/pattern/type/validator` 顺序执行，**首条失败即停**（firstFields 语义）。
3. `validator` 支持 `string | false | Promise | (value, model) => …`，返回非空字符串/false/Reject 表示失败。
4. 内置文案走 `useLocale('xqForm')`（zh-CN/en-US 各补一段）。

### 2.5 异步校验的返回形态

`validate()` 与 `validateField()` 改为 **返回 `Promise<boolean>`**，同时支持回调：`validate(callback?: (valid, errors) => void)`。这是 async-validator 的事实标准。**破坏性变更**：现有 `if (formRef.validate())` 会恒为真（Promise 为 truthy）。处理见 §3.5 兼容策略。

## 3. API 设计

### 3.1 `xq-form` Props

| Prop | 类型 | 默认 | 说明 |
|---|---|---|---|
| `model` | `Record<string, any>` | `{}` | 表单数据对象（**新增**）。传入后 item 按 `prop` 取值；不传则 item 用自身 `value`（兼容旧用法） |
| `rules` | `Record<string, XqFormRule \| XqFormRule[]>` | `{}` | form 级规则，key 为 prop（**新增**）。与 item 的 `rules` **合并**（item 在前，form 在后） |
| `labelPosition` | `'left' \| 'top'` | `'left'` | 保留 |
| `labelWidth` | `string \| number` | `80` | 放宽为 string \| number（数字按 px，支持 `'auto'`） |
| `labelAlign` | `'left' \| 'center' \| 'right'` | `'right'` | **新增**。现状左侧模式的 label 是 `text-align: right`（`xq-form-item.uvue:209`），默认值取 `'right'` 保持视觉不变 |
| `borderBottom` | `boolean` | `true` | 保留 |
| `errorType` | `('message' \| 'toast' \| 'border' \| 'border-bottom' \| 'none')[]` | `['message']` | **新增**，数组语义：含 `none` 则全不提示；`toast` 只弹第一个错误 |
| `size` | `'' \| 'small' \| 'normal' \| 'large'` | `''` | **新增**（P2）。form → item → 控件 三级继承 |
| `disabled` | `boolean` | `false` | **新增**（P2）。整体禁用 |
| `hideRequiredAsterisk` | `boolean` | `false` | **新增**。隐藏所有必填星号 |
| `customClass` / `customStyle` | `string` | `''` | 保留 |

### 3.2 `XqFormRule`

| 字段 | 类型 | 说明 |
|---|---|---|
| `required` | `boolean \| ((model) => boolean)` | 必填；函数形式可做条件必填 |
| `min` / `max` | `number` | 字符串长度 / 数组长度 / 数值大小（按 `type`） |
| `len` | `number` | 固定长度 |
| `pattern` | `string` | 正则字符串（保持现有，内部 `new RegExp`） |
| `type` | `'string' \| 'number' \| 'array' \| 'boolean' \| 'email' \| 'mobile' \| 'url'` | 内置类型校验（`email/mobile/url` 走内置正则） |
| `enum` | `(string \| number)[]` | 值必须在列表内 |
| `trigger` | `'blur' \| 'change' \| ('blur' \| 'change')[]` | 触发方式；不传 = 两种都触发（**待确认** §7） |
| `message` | `string` | 失败文案；不传按规则类型走内置文案 |
| `validator` | `(rule, value, model, callback) => void \| Promise \| string \| false` | 自定义校验，见 2.4 |

### 3.3 `xq-form-item` Props

| Prop | 类型 | 默认 | 说明 |
|---|---|---|---|
| `prop` | `string` | `''` | 字段路径（支持 `a.b.c`）。**必填才有校验**；空则不注册 |
| `label` | `string` | `''` | 保留 |
| `rules` | `XqFormRule[]` | `[]` | item 级规则，与 form.rules 合并 |
| `value` | — | `''` | **@deprecated**，model 模式下无效。保留一个版本后移除 |
| `required` | `boolean` | `false` | 保留（仅显示星号） |
| `showMessage` | `boolean` | `true` | 保留 |
| `labelWidth` / `labelPosition` / `labelAlign` / `borderBottom` | 同 form，默认 `''` | `''` | **新增**，单项覆盖 form 配置 |
| `labelStyle` | `string` | `''` | **新增**（内联样式串；蒸汽模式下对象形式不稳，用 string） |
| `size` | `'' \| 'small' \| 'normal' \| 'large'` | `''` | **新增**（P2） |
| `leftIcon` / `rightIcon` | `string` | `''` | **新增**，用 `xq-icon` |
| `customClass` | `string` | `''` | 保留；新增 `customStyle` |

Slots：`default`（控件）、`label`（自定义标签）、`leftIcon` / `rightIcon`。

Expose：`validate(trigger?)`、`resetField()`、`clearValidate()`。

### 3.4 `xq-form` Events / Methods

Events：`validate(valid, errors)`（errors 为 `{ prop, message }[]`）。

Methods（破坏性变更见 3.5）：
- `validate(callback?): Promise<boolean>`
- `validateField(prop: string \| string[], callback?): Promise<boolean>`
- `resetFields()`
- `clearValidate(props?: string | string[])`
- `setRules(rules)`（P2）
- `scrollToField(prop)`（P2，需实测 scroll-into-view）

## 4. 分期与验收

| 期 | 内容 | 验收（全部可单测/编译验证） |
|---|---|---|
| **P0 闭环** | `model` + `prop` 路径取值；form 级 `rules` 合并；`trigger`（blur/change）；校验执行器重写（首错即停、异步 validator）；`validate` 返回 Promise + 回调 + `errors` 列表；`resetFields` 真正写回初始值；内置文案 i18n；单测 `tests/unit/xq-form.spec.ts` | ① 不改 demo 的旧写法仍能编译通过；② 新写法 `<xq-form :model="f" :rules="r"><xq-form-item prop="name">` 校验/重置正确；③ 异步 validator 失败时 Promise resolve false 且 errors 含该字段；④ resetFields 后 model 回到挂载时的值；⑤ 全量单测通过，tsc 不新增报错 |
| **P1 整合** | `useFormInject` hook；15 个控件接入（错误态修饰类 + notifyChange/notifyBlur）；`errorType` 含 `border`/`border-bottom`；item 的 `labelAlign` 等单项覆盖；demo 重写为「每属性一节」 | ① 任意控件放入 form-item，校验失败后 wrapper 出现 `--error` 类；② blur 后触发 trigger=blur 的规则；③ 控件单独使用（无 form）行为与现状完全一致（跑现有 824 用例）；④ 五端编译通过 |
| **P2 增强** | `size`/`disabled` 继承；`toast` 错误提示；`hideRequiredAsterisk`；`scrollToField`；`setRules`；`labelStyle` 对象形式 | 编译通过 + 对应单测 |

### 4.1 关键验收用例（P0 必测）

```ts
// 1. model 取值：prop 路径
//    given model = { user: { name: '' } }, prop="user.name", rule required
//    when  validate()
//    then  resolve(false), errors[0].prop === 'user.name'
// 2. 合并规则：form.rules.name = [{max: 5}] 且 item rules = [{required: true}]
//    → 两条都执行，顺序 item 在前
// 3. trigger 过滤：rule.trigger = 'blur'
//    → item.onFieldChange() 不校验该规则；onFieldBlur() 校验
// 4. 异步 validator：(r, v, m, cb) => setTimeout(() => cb('已存在'), 0)
//    → validate() 等待后 resolve(false)
// 5. resetFields：挂载时 model.name = 'A'，改为 'B'，resetFields() → 'A'，且错误清空
// 6. 兼容：item 不传 prop、传 value + rules → 仍按旧逻辑校验（同步 boolean 语义由 validate 返回的 Promise 恒 true 掩盖，故 P0 必须在 demo 中改掉旧调用）
```

### 4.2 不做清单

| 不做 | 理由 |
|---|---|
| 引入 async-validator | UTS/蒸汽模式不兼容，规则集小，自研可控 |
| 嵌套表单 / 表单数组（FormList） | 移动端场景少，`prop` 路径已能覆盖 `list.0.name` |
| 原生 `<form>` 的 `submit/reset` 事件桥接 | uni-app x 原生 form 能力弱，统一走 ref 方法 |
| 动态增删字段后自动重新校验 | 由业务在增删后手动 `clearValidate` |
| `$attrs` 透传 / 自动捕获插槽控件事件 | 蒸汽模式不可靠，改用显式 `useFormInject` |

## 5. 风险与待确认

### 5.1 风险

| # | 风险 | 等级 | 缓解 |
|---|---|---|---|
| R1 | **`validate()` 改 Promise 是破坏性变更**：现有 `if (formRef.validate())` 恒真 | 高 | P0 同步改 demo；`CHANGELOG` 标 breaking；库尚未发布正式版（版本 0.1.0），影响面可控 |
| R2 | 15 个控件接入是面广改动，回归成本高 | 高 | 控件侧只加 3~5 行且 `item===null` 时零影响；分两批（先 input/textarea/select/number-box，再其余）各自跑全量单测 |
| R3 | 蒸汽模式下 `Record<string, any>` 路径写回的空值表现 | 中 | `getPropByPath` 返回 `{parent,key}` 后用 `parent[key] = v`，必须在 Android 编译 + 运行验证；兜底：只支持一级 prop |
| R4 | `labelAlign` 默认值改变会让现有页面视觉变化 | 中 | 默认保持现状（右对齐 = `'right'`），`'left'` 作为新选项 |
| R5 | `xq-picker` / `xq-upload` 的 v-model 不是值，接入方式不同 | 低 | 不纳入 P1 首批，单独评估（§7） |
| R6 | `validator` 的 UTS 类型：`(rule, value, model, cb) => void \| Promise` 联合返回类型在 App 端可能报错 | 中 | 只声明 `(rule, value, model, callback) => void`，Promise 风格用回调包装；编译验证 |

### 5.2 待确认（阻塞 P0 的标 ★）

| # | 问题 | 建议 | 由谁定 |
|---|---|---|---|
| ★1 | `trigger` 缺省语义：不传 = blur+change 都触发，还是都不触发？ | **不传 = 都触发**（对用户最省心） | 用户 |
| ★2 | `labelAlign` 默认值：保持现状右对齐，还是改为左对齐？ | **保持右对齐**，默认值记为 `'right'`（已在 §3.1 按此写） | 用户 |
| 3 | `value` prop 是保留兼容还是 P0 直接移除？ | 保留并标 `@deprecated`，下个版本移除 | 用户 |
| 4 | `xq-picker`（modelValue 是显示态 boolean）、`xq-upload`（无 modelValue，走 `v-model:fileList`）如何接入？ | 不接 P1 首批；picker 走 `@confirm` 回填后手工调 `itemRef.validate('change')`，upload 走 `payload.fileList` 校验 | 工程评估 |
| 5 | `errorType` 默认值：`['message']` 还是 `['message','toast']`？ | `['message']`，toast 显式开启 | 用户 |
| 6 | 首批接入控件范围 | input / textarea / search / number-box / select（5 个，覆盖 90% 表单场景） | 用户 |

## 6. 验证记录

**基线（2026-12-02，改动前）**：
- 单测：`npx vitest run` → 52 files / **824 passed**，0 failed。
- 类型：`tsc -p tsconfig.json`（过滤 uni-cloud 上游报错）→ 8 个存量报错，均与 form 无关（`common/utilDocs.ts` ×4、`libs/config/zIndex.ts` ×1、3 个 spec 文件各 ×1）。
- 编译：五端命令见 `docs/PLAN.md` §2，P0 完成后执行并回填本节。

## 7. 开发前检查清单（执行 P0 前逐项打勾）

- [ ] 用户确认 §5.2 的 ★1 / ★2 / 3 / 5 / 6
- [ ] 新建 `libs/function/getPropByPath.ts`（含单测）
- [ ] 新建 `libs/hooks/useFormInject.ts`
- [ ] 新建 `components/xq-form/validator.ts`（校验执行器 + 内置类型正则 + 内置文案 key）
- [ ] 重写 `xq-form.uvue` / `types.ts`；重写 `xq-form-item.uvue` / `types.ts`
- [ ] locale `zh-CN.ts` / `en-US.ts` 各补 `xqForm` 段
- [ ] 新建 `tests/unit/xq-form.spec.ts`（覆盖 §4.1 六条用例）
- [x] 重写 `components/demo-form/demo-form.uvue`（model 写法 + 每属性一节 + 真正的 resetFields）
- [x] 同步 `common/docs.ts` 的 `form` 条目（model/rules/errorType/labelAlign/trigger/返回 Promise）
- [x] 五端编译 + `tsc` + 全量 `vitest`，回填 §6
- [ ] `docs/CHANGELOG-2026-12-02.md` 记录 breaking：`validate()` 改返回 Promise

## 8. 实现记录（2026-12-02）

### 8.1 与规划的差异

| 规划 | 实际 | 原因 |
|---|---|---|
| 自研数组式 `errorType: ('message'\|'toast'\|'border'\|...)[]` | 改用 `showMessage` / `inlineMessage` / `statusIcon`（布尔） | 改用独立布尔而非数组枚举 |
| `labelAlign: 'left' \| 'center' \| 'right'` | 改用 `labelPosition: 'left' \| 'right' \| 'top'`，form-item 可单独覆盖 | label 对齐由 position 决定，不提供 `labelAlign` |
| `trigger` 缺省 = blur+change 都触发 | 保持 | — |
| 旧版 `validator` 返回 string 兼容 | **不再兼容**，统一回调形态 `(rule, value, callback)` | 两种形态运行时无法可靠区分（`fn.length` 不可靠）；async-validator 本就是回调形态 |
| `XqFormRule` 作为主类型 | 降级为 `@deprecated` 别名，主类型 `XqFormItemRule` | 统一主类型命名 |
| 15 个控件接入 | **已完成 15 个**：input / textarea / search / input-otp / number-box / switch / radio-group / checkbox-group / select / slider / rate / date-picker / time-picker / tree-select / calendar | — |
| `xq-picker` / `xq-upload` 接入 | **未接** | 契约不同（picker 的 modelValue 是显示态 boolean；upload 走 `v-model:fileList`），需单独设计 |

### 8.2 新增 / 修改文件

- 新增：`libs/function/getPropByPath.ts`（路径读写）、`libs/hooks/useFormInject.ts`（控件接入 hook）、`components/xq-form/validator.ts`（校验执行器）
- 重写：`components/xq-form/xq-form.uvue` + `types.ts`、`components/xq-form-item/xq-form-item.uvue` + `types.ts`
- 修改：`locale/lang/zh-CN.ts` / `en-US.ts`（补 `xqForm` 段）、`libs/hooks/index.ts`、15 个表单控件、`common/docs.ts`、`components/demo-form/demo-form.uvue`
- 新增测试：`tests/unit/xq-form.spec.ts`（49 用例）

### 8.3 实现要点 / 坑

1. **字段注册表用普通数组 + 版本号 ref**（`fieldsVersion`）驱动响应式，不让上下文对象被 reactive 代理；`XqFormFieldContext` 的 `validateState` / `validateMessage` / `fieldValue` 用 **getter**，保证 form 拿到实时值。
2. **`XqFormItemProvide` 全部字段必须是 Ref**（`validateState: Ref<...>`、`size: Ref<...>`、`disabled: Ref<boolean | undefined>`）。最初写成普通值，控件无法响应状态变化。
3. **控件接入模式统一**（每控件 3~5 行）：`const { error, size, disabled, notifyChange, notifyBlur } = useFormInject()` → `isDisabled = props.disabled || disabled.value === true`、`activeSize`（自身 prop 显式非默认时优先，否则继承）→ wrapper 加 `--error` 修饰类 → `emit('change')` 后调 `notifyChange()`。控件单独使用时 hook 返回全默认值，零影响。
4. **App 端不支持后代选择器**：`--error` 必须直接挂到画边框的节点（`xq-number-box` 要同时挂 btn 和 input；`xq-input-otp` 挂到每个 cell）。
5. **`tsc -p tsconfig.json` 不检查 `.uvue`**（`include` 只有 `**/*.ts`）。`.uvue` 的真实校验靠 vitest（会编译）和 HBuilderX 编译。
6. **vitest 不处理条件编译**：`// #ifdef WEB` / `#ifndef WEB` 两段同时存在。`xq-select` 里两段 `const offsetX` 重复声明导致无法单测——已改为 `let offsetX = 0` + 条件块内赋值（存量问题，非本次引入）。tree-select / time-picker 若要单测需同样处理。
7. **`vitest.config.ts` 没有 `@/` 别名**，demo 文件（用 `@/uni_modules/xq-ui` 导入）不能直接被单测引用；验证 demo 需临时加 alias。
8. **`xq-radio-group` 没有 `options` prop**，必须用插槽包 `<xq-radio value="x">`。
9. **`resetFields` 重置为「挂载时的值」**，不是「上次校验通过时的值」；要改初始值用 `setInitialValues` / `setInitialValue`。
10. **async-validator 默认 type 是 string**：数组字段做长度校验必须显式 `type: 'array'`，否则被类型校验拦下（非 bug）。

### 8.4 验证结果

- 单测：`npx vitest run` → **54 files / 915 passed**（基线 824 + form 49 + 控件接入 5 …），零回归。
- 类型：`tsc -p tsconfig.json`（过滤 uni-cloud）→ **8 个**，与基线一致，全是存量（`common/utilDocs.ts` ×4、`libs/config/zIndex.ts` ×1、3 个旧 spec 各 ×1）。
- 五端编译：**Web / mp-weixin / app-android / app-ios / app-harmony 全部成功**。iOS / 鸿蒙各 1 条 `max-width: 100%` CSS ERROR 为存量（`xq-navbar` / `xq-tabbar` / `xq-table*`），非本次引入。
- demo 闭环：临时 spec 挂载 `demo-form.uvue`（8 个表单），`validate()` 后错误文案出现、`--error` 类传导到 input / select。

### 8.5 待办

- [ ] `xq-picker` / `xq-upload` 接入 form（契约不同，需单独设计）
- [ ] `scrollToField` 在 App 端用 `uni.pageScrollTo({ selector })`，需真机验证；页面根节点是 `scroll-view` 时 `selector` 滚动可能不生效（页面级滚动 vs 容器滚动）
- [ ] `validateOnRuleChange` 用 `watch deep` 监听 rules，大规则对象有性能开销，可改 shallow
- [ ] `docs/CHANGELOG-2026-12-02.md` 记录 breaking：`validate()` / `validateField()` 改返回 `Promise<boolean>`；旧 `value` prop、旧 `validator` 返回 string 形态、`borderBottom` prop 已移除

### 8.6 追加修正（2026-12-02，用户截图反馈两项）

| 问题 | 根因 | 修复 |
|---|---|---|
| 行内表单标签「没有居中」 | `.xq-form-item__row` 固定 `align-items: flex-start`，inline 时标签（行高 22px）与高控件顶部对齐 | inline 且非 top 时给行节点挂 `xq-form-item__row--center`（`align-items: center`）；App 端无后代选择器，修饰类直接挂节点 |
| 提交失败 toast「请先修正表单里的错误」写死 | 该文案在 `components/demo-form/demo-form.uvue` 4 个提交处理器里硬编码（组件库本身不弹 toast） | demo-form 新增 `failText` prop（默认原文案），4 处统一引用；外部用 `<demo-form fail-text="自定义文案" />` 传入 |

**验证**：vitest 54 files / 915 passed 零回归；五端编译全过；Web 产物 CDP 实测——inline 3 行标签/控件垂直中心 diff=0（非 inline 19 行无 `--center` 不受影响）；空表单提交默认文案弹出，传 `fail-text="自定义失败提示"` 重编译后 toast 显示自定义文案，随后页面已还原为默认用法。

