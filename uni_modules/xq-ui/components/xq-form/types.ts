/**
 * 表单类型定义。
 *
 * 规则结构对齐 async-validator 的 `RuleItem`，
 * 但只保留能在 uni-app x（蒸汽模式 / UTS）下稳定运行的字段子集：
 *   - `pattern` 只收 string（内部 `new RegExp`），不收 RegExp 实例
 *   - `validator` 固定回调形态 `(rule, value, callback) => void`，
 *     同时兼容旧版「直接返回 string」的同步写法
 *   - `transform` 不做（蒸汽模式下类型推断不稳，由业务在 v-model 层处理）
 */
import type { Ref } from 'vue'

/** 标签位置 */
export type XqFormLabelPosition = 'left' | 'right' | 'top'

/** 必填星号位置 */
export type XqFormRequireAsteriskPosition = 'left' | 'right'

/** 组件尺寸（'' 表示不设置，走上级 / 全局） */
export type XqFormSize = '' | 'small' | 'normal' | 'large'

/** 校验状态 */
export type XqFormValidateState = '' | 'error' | 'success' | 'validating'

/** 内置校验类型 */
export type XqFormRuleType =
	| 'string'
	| 'number'
	| 'boolean'
	| 'method'
	| 'integer'
	| 'float'
	| 'array'
	| 'object'
	| 'date'
	| 'url'
	| 'email'
	| 'hex'

/**
 * 表单字段值。业务模型字段可以是任意类型（string / number / boolean / array / 对象…），
 * 组件只做透传与空值判断；自定义 validator 中读取具体属性前请先 typeof 收窄。
 */
export type XqFormValue = unknown

/** 触发方式 */
export type XqFormTrigger = 'blur' | 'change' | string

/** 自定义校验：出错时 `callback(new Error(msg))` 或 `callback(msg)`，通过时 `callback()` */
export type XqFormValidator = (
	rule: XqFormItemRule,
	value: XqFormValue,
	callback: (error?: string | Error) => void,
) => void

/** 表单校验规则（对齐 async-validator RuleItem，支持 trigger） */
export interface XqFormItemRule {
	/** 是否必填 */
	required?: boolean
	/** 校验类型，默认 'string' */
	type?: XqFormRuleType
	/** 固定长度（string / array）；数值型为相等 */
	len?: number
	/** 最小值 / 最小长度 */
	min?: number
	/** 最大值 / 最大长度 */
	max?: number
	/** 正则（字符串形式） */
	pattern?: string
	/** 枚举：值必须在列表内 */
	enum?: (string | number)[]
	/** string 类型时是否把纯空白视为非法 */
	whitespace?: boolean
	/** 字段显示名，用于内置文案；默认取 item 的 label，再退回 prop */
	label?: string
	/** 错误提示；支持 `{label}` `{min}` `{max}` `{len}` 占位 */
	message?: string
	/** 自定义校验 */
	validator?: XqFormValidator
	/** 遇到第一条错误即停止该字段后续规则（默认 true） */
	first?: boolean
	/** 触发方式：'blur' | 'change'；不传则两种都触发 */
	trigger?: XqFormTrigger | XqFormTrigger[]
}

/**
 * 旧版规则（同步 validator 返回 string）。
 * @deprecated 请改用 `XqFormItemRule`。执行器仍兼容识别。
 */
export interface XqFormRule {
	required?: boolean
	min?: number
	max?: number
	pattern?: string
	message?: string
	validator?: (value: string | number | boolean | string[]) => string
}

/** 单字段规则：单条或数组 */
export type XqFormItemRules = XqFormItemRule | XqFormItemRule[]

/** 表单级规则：key 为 prop 路径 */
export type XqFormRules = Record<string, XqFormItemRules>

/** 校验错误项 */
export interface XqFormValidateError {
	/** 字段路径 */
	prop: string
	/** 错误文案 */
	message: string
}

/** 校验回调 */
export type XqFormValidateCallback = (isValid: boolean, invalidFields?: XqFormValidateError[]) => void

/** 字段上下文（xq-form-item 注册到 xq-form 的能力） */
export interface XqFormFieldContext {
	/** 字段路径（已归一为字符串） */
	prop: string
	validate: (trigger: string, callback?: XqFormValidateCallback) => Promise<boolean>
	resetField: () => void
	clearValidate: () => void
	setInitialValue: (value: XqFormValue) => void
	/** 当前校验状态 */
	validateState: XqFormValidateState
	/** 当前错误文案 */
	validateMessage: string
	/** 当前值 */
	fieldValue: XqFormValue
}

/** xq-form-item 向下注入给表单控件的上下文（全部用 Ref，保证控件响应式感知） */
export interface XqFormItemProvide {
	/** 校验状态 */
	validateState: Ref<XqFormValidateState>
	/** 错误文案 */
	validateMessage: Ref<string>
	/** 是否显示反馈图标 */
	statusIcon: Ref<boolean>
	/** 尺寸（'' 表示未指定，控件走自身默认） */
	size: Ref<XqFormSize>
	/** 禁用（undefined 表示 form 未设置 disabled，控件走自身 prop） */
	disabled: Ref<boolean | undefined>
	/** 是否随输入事件触发校验 */
	validateEvent: Ref<boolean>
	/** 由表单控件在自己的 change 事件里调用 */
	onFieldChange: () => void
	/** 由表单控件在自己的 blur 事件里调用 */
	onFieldBlur: () => void
}

/** 组件对外暴露的方法（模板 ref 的类型） */
export interface XqFormInstance {
	/** 校验整个表单；返回是否通过，errors 为失败项 */
	validate: (callback?: XqFormValidateCallback) => Promise<boolean>
	/** 校验指定字段（单个或多个 prop） */
	validateField: (prop: string | string[], callback?: XqFormValidateCallback) => Promise<boolean>
	/** 重置所有字段为初始值并清空校验结果 */
	resetFields: () => void
	/** 清除校验结果；不传则清全部 */
	clearValidate: (prop?: string | string[]) => void
	/** 滚动到指定字段 */
	scrollToField: (prop: string) => void
	/** 所有字段上下文（响应式） */
	fields: { value: XqFormFieldContext[] }
	/** 按 prop 取字段上下文 */
	getField: (prop: string) => XqFormFieldContext | null
	/** 批量设置字段初始值（resetFields 时回退到该值） */
	setInitialValues: (values: Record<string, XqFormValue>) => void
}
