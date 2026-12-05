/**
 * 配置驱动表单（xq-form-render）公共类型与纯函数。
 *
 * 业务方只需要关心 `XqFormSchemaItem[]`：一个数组描述整张表单，
 * xq-form-render 负责把它渲染成 xq-form + xq-form-item + 对应控件。
 *
 * 这里只放「与渲染无关」的纯逻辑（类型、归一化、文本反查），
 * 方便单测；控件分支渲染见 xq-form-control。
 */

import type {
	XqFormLabelPosition,
	XqFormItemRule,
	XqFormItemRules,
} from '../xq-form/types'
import type { XqDatePickerPaneType } from '../xq-date-picker-pane/types'
import type { XqPickerFieldNames, XqPickerMode, XqPickerOption } from '../xq-picker/types'
import type { XqTreeNodeData } from '../xq-tree-select/types'
import type { XqUploadListType, XqUploadUserFile } from '../xq-upload/types'

/** 控件类型（封闭枚举：蒸汽模式下不能用动态组件，分支在模板里穷举） */
export type XqFormSchemaType =
	// 文本类 → string
	| 'input'
	| 'textarea'
	| 'search'
	| 'otp'
	// 数值类 → number
	| 'number'
	| 'slider'
	| 'rate'
	// 布尔 / 选择类
	| 'switch'
	| 'radio'
	| 'checkbox'
	| 'select'
	| 'treeSelect'
	// 日期时间类 → string | string[]
	| 'date'
	| 'time'
	| 'calendar'
	// 特殊绑定
	| 'picker'
	| 'upload'
	// 自定义：控件区交给 #control 插槽
	| 'slot'

/** 全部合法类型（判断「枚举外」用） */
export const XQ_FORM_SCHEMA_TYPES: XqFormSchemaType[] = [
	'input',
	'textarea',
	'search',
	'otp',
	'number',
	'slider',
	'rate',
	'switch',
	'radio',
	'checkbox',
	'select',
	'treeSelect',
	'date',
	'time',
	'calendar',
	'picker',
	'upload',
	'slot',
]

/** 判断字符串是否为合法的控件类型 */
export function isXqFormSchemaType(type: string): boolean {
	return XQ_FORM_SCHEMA_TYPES.indexOf(type as XqFormSchemaType) > -1
}

/** 选项（select / radio / checkbox / picker 单列共用） */
export interface XqFormSchemaOption {
	/** 选项值 */
	value: string | number
	/** 显示文本 */
	label: string
	/** 是否禁用 */
	disabled?: boolean
}

/** 单个字段配置 */
export interface XqFormSchemaItem {
	/** 字段路径，支持 a.b.0；必填 */
	prop: string
	/** 控件类型；枚举外的值会渲染诊断占位（红字提示），不会静默空白 */
	type: XqFormSchemaType
	/** 标签文本 */
	label?: string
	/** 标签位置，'' 时继承 form 级配置 */
	labelPosition?: XqFormLabelPosition | ''
	/** 标签宽度，'' 时继承 form 级配置 */
	labelWidth?: string | number
	/** 必填（语法糖：自动生成一条 required 规则；upload / checkbox 自动按 array 校验） */
	required?: boolean
	/** 必填时的错误文案；空串走内置文案 */
	requiredMessage?: string
	/** 该字段自己的校验规则（与 form 级 rules[prop] 合并，item 在前） */
	rules?: XqFormItemRules
	/** 占位文字 */
	placeholder?: string
	/** 是否禁用 */
	disabled?: boolean
	/** 是否显示（false 时不渲染该项） */
	visible?: boolean
	/** 是否可清空 */
	clearable?: boolean

	// ---------- 选项类 ----------
	/** 选项列表：select / radio / checkbox / picker（单列）共用 */
	options?: XqFormSchemaOption[]
	/** 选项方向：radio / checkbox 布局方向 */
	direction?: 'horizontal' | 'vertical'
	/** 多选：select / treeSelect */
	multiple?: boolean
	/** treeSelect：树形数据 */
	data?: XqTreeNodeData[]
	/** treeSelect：节点唯一标识字段名，默认 'id' */
	nodeKey?: string
	/** treeSelect：节点显示文本字段名，默认 'label' */
	labelKey?: string
	/** treeSelect：子节点数组字段名，默认 'children' */
	childrenKey?: string
	/** treeSelect：父子勾选互不关联 */
	checkStrictly?: boolean

	// ---------- 数值类 ----------
	min?: number
	max?: number
	step?: number
	/** rate：星数，默认 5 */
	count?: number | string
	/** rate：允许半选 */
	allowHalf?: boolean

	// ---------- 文本类 ----------
	maxlength?: number
	/** textarea：是否自动增高 */
	autoHeight?: boolean
	/** textarea：显示字数统计 */
	showCount?: boolean
	/** input：是否密码框 */
	password?: boolean
	/** otp：位数，默认 6 */
	length?: number
	/** search：右侧按钮文字 */
	actionText?: string

	// ---------- 日期时间类 ----------
	/** date：选择类型，默认 'date' */
	dateType?: XqDatePickerPaneType
	/** date：展示格式 */
	format?: string
	/** time：是否范围选择 */
	isRange?: boolean

	// ---------- picker ----------
	/** picker：各列选项；传了 options 时等价于 [[...options]] */
	columns?: XqPickerOption[][]
	/** picker：选择模式，默认 'selector' */
	pickerMode?: XqPickerMode
	/** picker：自定义字段名 */
	fieldNames?: XqPickerFieldNames
	/** picker：弹层标题 */
	title?: string
	/** picker：默认选中的下标 */
	defaultIndex?: number[]

	// ---------- upload ----------
	/** upload：上传地址；空串时选择文件仅本地预览 */
	action?: string
	/** upload：接受的文件类型 */
	accept?: string
	/** upload：单文件最大体积（字节），0 不限制 */
	maxSize?: number
	/** upload：最大数量，0 不限制 */
	limit?: number
	/** upload：选取后是否立即上传 */
	autoUpload?: boolean
	/** upload：文件对应表单字段名 */
	uploadName?: string
	/** upload：列表样式 */
	listType?: XqUploadListType
	/** upload：上传附带的额外表单数据 */
	uploadData?: Record<string, string>
	/** upload：上传请求头 */
	uploadHeaders?: Record<string, string>
}

/** schema 数组 */
export type XqFormSchema = XqFormSchemaItem[]

/** xq-form-render 对外事件载荷：字段值变化 */
export interface XqFormSchemaChange {
	/** 字段路径 */
	prop: string
	/** 新值 */
	value: any
	/** 字段配置 */
	item: XqFormSchemaItem
}

/** 内部归一化后的字段（渲染层直接用） */
export interface XqFormRenderField extends XqFormSchemaItem {
	/** 供 xq-form-item 使用的合并规则 */
	itemRules: XqFormItemRule[]
	/** 是否枚举外的非法 type */
	invalidType: boolean
}

/**
 * 归一化 schema：
 *   1. required 语法糖 → 一条 required 规则（upload / checkbox 追加 type: array）
 *   2. 过滤 visible === false 的项
 *   3. 标记枚举外的 type（渲染诊断占位）
 *
 * 注意：这里**不**补 model 里缺失的键——控件拿到 undefined 时走各自的空值逻辑，
 * 与手写 v-model 到不存在的键行为一致。
 */
export function normalizeSchema(schema: XqFormSchema | null | undefined): XqFormRenderField[] {
	if (schema === null || schema === undefined || !Array.isArray(schema)) return []
	const list: XqFormRenderField[] = []
	schema.forEach((raw) => {
		if (raw === null || raw === undefined) return
		if (raw.visible === false) return
		const item = raw as XqFormSchemaItem
		const rules: XqFormItemRule[] = []
		if (item.rules !== undefined) {
			const own = Array.isArray(item.rules) ? item.rules : [item.rules]
			own.forEach((rule) => {
				if (rule !== null && rule !== undefined) rules.push(rule as XqFormItemRule)
			})
		}
		if (item.required === true) {
			const requiredRule: XqFormItemRule = { required: true }
			if (item.requiredMessage !== undefined && item.requiredMessage !== '') {
				requiredRule.message = item.requiredMessage
			}
			if (item.type === 'upload' || item.type === 'checkbox') requiredRule.type = 'array'
			// upload 的必填应始终生效（不随 trigger 过滤掉）
			if (item.type === 'upload') requiredRule.trigger = 'change'
			rules.push(requiredRule)
		}
		list.push({
			...item,
			itemRules: rules,
			invalidType: !isXqFormSchemaType(String(item.type)),
		})
	})
	return list
}

/**
 * 把各列选项展平成一维（cascade 模式的 children 递归展开），
 * 供「按 value 反查 text」使用。
 */
export function flattenPickerOptions(columns: XqPickerOption[][] | undefined): XqPickerOption[] {
	if (columns === undefined || columns === null) return []
	const out: XqPickerOption[] = []
	const walk = (list: XqPickerOption[]): void => {
		list.forEach((opt) => {
			if (opt === null || opt === undefined) return
			out.push(opt)
			if (Array.isArray(opt.children) && opt.children.length > 0) walk(opt.children as XqPickerOption[])
		})
	}
	columns.forEach((col) => {
		if (Array.isArray(col)) walk(col as XqPickerOption[])
	})
	return out
}

/**
 * picker 展示文本：按当前值在 columns 里反查 text。
 * 单列返回一项文本；多列用 ' / ' 拼接。查不到时原样返回值的字符串形式。
 */
export function getPickerDisplayText(
	value: any,
	columns: XqPickerOption[][] | undefined,
): string {
	if (value === null || value === undefined || value === '') return ''
	const all = flattenPickerOptions(columns)
	const lookup = (v: any): string => {
		for (let i = 0; i < all.length; i += 1) {
			if (all[i].value === v) return all[i].text
		}
		return v === null || v === undefined ? '' : String(v)
	}
	if (Array.isArray(value)) {
		return value.map((v) => lookup(v)).filter((s) => s !== '').join(' / ')
	}
	return lookup(value)
}

/**
 * 按类型给出「空值」：resetFields 时 model 里没有初始快照的话，
 * control 不会主动写入，这里仅供业务方初始化 model 时参考（文档里会给出对照表）。
 */
export function getEmptyValue(type: XqFormSchemaType): any {
	switch (type) {
		case 'number':
		case 'slider':
		case 'rate':
			return 0
		case 'switch':
			return false
		case 'checkbox':
		case 'upload':
			return []
		case 'treeSelect':
			return null
		default:
			return ''
	}
}
