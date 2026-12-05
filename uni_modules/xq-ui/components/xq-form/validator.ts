/**
 * 表单校验执行器（自研精简版 async-validator）。
 *
 * 对齐 async-validator 的执行语义，但零依赖、纯 TS，可在 uni-app x 蒸汽模式下编译：
 *   1. 值为空（null / undefined / ''）：仅 `required` 报错，其余规则直接通过
 *   2. 值非空：按 type → len/min/max → pattern → enum → whitespace → validator 顺序执行
 *   3. `first !== false` 时首条错误即停（async-validator 的 `first` 选项）
 *   4. `validator` 固定回调形态；同时兼容旧版「直接返回 string」的同步写法
 */
import type {
	XqFormValidateError,
	XqFormItemRule,
	XqFormRuleType,
	XqFormItemRules,
	XqFormValue,
} from './types'
import { t } from '../../libs/hooks/useLocale'

/**
 * 执行器内部的规则视图。
 * 旧版 `XqFormRule`（同步 validator 返回 string）已废弃，不再参与交叉，
 * 否则两种 validator 签名交叉后无法同时满足。
 */
type AnyRule = XqFormItemRule

/** 把 `单条 | 数组` 归一为数组，并过滤掉空项 */
export function normalizeRules(rules: XqFormItemRules | XqFormItemRule[] | null | undefined): AnyRule[] {
	if (rules === null || rules === undefined) return []
	if (Array.isArray(rules)) return rules.filter((r) => r !== null && r !== undefined) as AnyRule[]
	return [rules as AnyRule]
}

/** 规则是否在指定触发方式下生效：未配 trigger 则两种都触发 */
export function ruleMatchesTrigger(rule: AnyRule, trigger: string): boolean {
	const tg = rule.trigger
	if (tg === undefined || tg === null || tg === '') return true
	if (Array.isArray(tg)) return tg.indexOf(trigger) > -1
	return tg === trigger
}

/** 按 trigger 过滤规则（trigger 为空串表示全量校验，不过滤） */
export function filterRulesByTrigger(rules: AnyRule[], trigger: string): AnyRule[] {
	if (trigger === '') return rules
	return rules.filter((r) => ruleMatchesTrigger(r, trigger))
}

/** 空值判断 */
export function isEmptyValue(value: XqFormValue): boolean {
	if (value === null || value === undefined) return true
	if (typeof value === 'string') return value === ''
	if (Array.isArray(value)) return value.length === 0
	return false
}

/** 取长度：string / array 取 length；其它取 String(value).length */
function lengthOf(value: XqFormValue): number {
	if (typeof value === 'string' || Array.isArray(value)) return value.length
	return String(value).length
}

const URL_RE = /^(?:https?|ftp):\/\/(?:\S+(?::\S*)?@)?(?:[a-zA-Z0-9.-]+|\[[a-fA-F0-9:]+\])(?::\d{2,5})?(?:[/?#]\S*)?$/i
const EMAIL_RE = /^[\w.-]+@[\w-]+(\.[\w-]+)+$/
const HEX_RE = /^#?([0-9a-fA-F]{3}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/

/** 内置类型校验：通过返回 true */
function checkType(type: XqFormRuleType | undefined, value: XqFormValue): boolean {
	if (type === undefined || type === 'string') {
		return typeof value === 'string'
	}
	switch (type) {
		case 'number':
			return typeof value === 'number' && !isNaN(value)
		case 'integer':
			return typeof value === 'number' && isFinite(value) && Math.floor(value) === value
		case 'float':
			return typeof value === 'number' && !isNaN(value)
		case 'boolean':
			return typeof value === 'boolean'
		case 'method':
			return typeof value === 'function'
		case 'array':
			return Array.isArray(value)
		case 'object':
			return typeof value === 'object' && value !== null && !Array.isArray(value)
		case 'date':
			return value instanceof Date
		case 'url':
			return typeof value === 'string' && URL_RE.test(value)
		case 'email':
			return typeof value === 'string' && EMAIL_RE.test(value)
		case 'hex':
			return typeof value === 'string' && HEX_RE.test(value)
		default:
			return true
	}
}

/** 内置文案的 key：按规则类型推导 */
function builtinMessageKey(rule: AnyRule): string {
	const type = rule.type ?? 'string'
	if (rule.required !== undefined) {
		// required 与其它规则同条时，优先按 required 文案
		if (rule.len === undefined && rule.min === undefined && rule.max === undefined && rule.pattern === undefined) {
			return 'required'
		}
	}
	switch (type) {
		case 'number':
		case 'integer':
		case 'float':
			return 'number'
		case 'boolean':
			return 'boolean'
		case 'array':
			return 'array'
		case 'date':
			return 'date'
		case 'url':
			return 'url'
		case 'email':
			return 'email'
		case 'hex':
			return 'hex'
		default:
			break
	}
	if (rule.enum !== undefined) return 'enum'
	if (rule.pattern !== undefined) return 'pattern'
	if (rule.len !== undefined) return 'len'
	if (rule.min !== undefined && rule.max !== undefined) return 'range'
	if (rule.min !== undefined) return 'min'
	if (rule.max !== undefined) return 'max'
	return 'default'
}

/** 文案占位替换：{label} {min} {max} {len} */
function fillMessage(template: string, rule: AnyRule, label: string): string {
	const min = rule.min !== undefined ? String(rule.min) : ''
	const max = rule.max !== undefined ? String(rule.max) : ''
	const len = rule.len !== undefined ? String(rule.len) : ''
	return template
		.split('{label}')
		.join(label)
		.split('{min}')
		.join(min)
		.split('{max}')
		.join(max)
		.split('{len}')
		.join(len)
}

/** 取错误文案：显式 message > 内置 i18n */
export function resolveMessage(rule: AnyRule, label: string): string {
	if (rule.message !== undefined && rule.message !== null && rule.message !== '') {
		return fillMessage(String(rule.message), rule, label)
	}
	const key = builtinMessageKey(rule)
	return fillMessage(t(`xqForm.${key}`), rule, label)
}

/** 从 Error / string 里取文案 */
function errorToMessage(err: string | Error | undefined): string {
	if (err === undefined || err === null) return ''
	if (err instanceof Error) return err.message
	return String(err)
}

/**
 * 执行单条规则。出错时 callback(error)，通过 callback()。
 * 同步规则会同步回调；自定义 validator 的回调时机由其自身决定（可异步）。
 */
export function runRule(
	rule: AnyRule,
	value: XqFormValue,
	label: string,
	model: Record<string, XqFormValue> | undefined,
	done: (error: string) => void,
): void {
	const fail = (msg: string) => done(msg)

	// 1. 空值：只看 required
	if (isEmptyValue(value)) {
		if (rule.required === true) fail(resolveMessage(rule, label))
		else done('')
		return
	}

	// 2. 自定义 validator 优先（async-validator：有 validator 则跳过内置校验）
	//    统一按 async-validator 的回调形态 (rule, value, callback) 调用。
	//    旧版「同步返回 string」形态已废弃：两种形态在运行时无法可靠区分，不再兼容。
	const validator = rule.validator
	if (typeof validator === 'function') {
		let settled = false
		const once = (err?: string | Error) => {
			if (settled) return
			settled = true
			done(errorToMessage(err))
		}
		try {
			;(validator as (r: AnyRule, v: XqFormValue, cb: (e?: string | Error) => void) => void)(rule, value, once)
		} catch (e) {
			once(e instanceof Error ? e.message : String(e))
		}
		return
	}

	// 3. 类型
	if (!checkType(rule.type, value)) {
		fail(resolveMessage(rule, label))
		return
	}

	// 4. whitespace：string 类型纯空白视为非法
	if (rule.whitespace === true && typeof value === 'string' && value.trim() === '') {
		fail(resolveMessage(rule, label))
		return
	}

	// 5. 范围 / 长度：数值型比大小，其它比长度
	const isNumeric = typeof value === 'number'
	const compare = (actual: number, limit: number, kind: 'min' | 'max' | 'len'): boolean => {
		if (kind === 'min') return actual >= limit
		if (kind === 'max') return actual <= limit
		return actual === limit
	}
	if (rule.len !== undefined && !compare(isNumeric ? (value as number) : lengthOf(value), rule.len, 'len')) {
		fail(resolveMessage(rule, label))
		return
	}
	if (rule.min !== undefined && !compare(isNumeric ? (value as number) : lengthOf(value), rule.min, 'min')) {
		fail(resolveMessage(rule, label))
		return
	}
	if (rule.max !== undefined && !compare(isNumeric ? (value as number) : lengthOf(value), rule.max, 'max')) {
		fail(resolveMessage(rule, label))
		return
	}

	// 6. 正则
	if (rule.pattern !== undefined && rule.pattern !== '') {
		let reg: RegExp | null = null
		try {
			reg = new RegExp(rule.pattern)
		} catch (e) {
			reg = null
		}
		if (reg !== null && !reg.test(String(value))) {
			fail(resolveMessage(rule, label))
			return
		}
	}

	// 7. 枚举
	if (rule.enum !== undefined && Array.isArray(rule.enum)) {
		if (rule.enum.indexOf(value) === -1) {
			fail(resolveMessage(rule, label))
			return
		}
	}

	done('')
}

/** 单条规则同步执行（自定义 validator 必须同步回调，否则视为通过） */
export function runRuleSync(rule: AnyRule, value: XqFormValue, label: string, model: Record<string, XqFormValue> | undefined): string {
	let message = ''
	runRule(rule, value, label, model, (err) => {
		message = err
	})
	return message
}

/**
 * 执行一组规则。
 * @param rules 已按 trigger 过滤的规则
 * @param first 首错即停（默认 true）；false 时跑完全部规则，返回**第一条**错误
 * @returns 通过回调返回错误文案（'' 表示通过）
 */
export function runRules(
	rules: AnyRule[],
	value: XqFormValue,
	label: string,
	model: Record<string, XqFormValue> | undefined,
	first: boolean = true,
	done: (message: string) => void,
): void {
	if (rules.length === 0) {
		done('')
		return
	}
	let index = 0
	let finished = false
	let firstError = ''
	const finish = (): void => {
		if (finished) return
		finished = true
		done(firstError)
	}
	const next = (): void => {
		if (finished) return
		if (index >= rules.length) {
			finish()
			return
		}
		const rule = rules[index]
		index += 1
		// 规则自身 first=false 可覆盖全局设置：该条出错后继续跑后续规则
		const stopOnThis = first && rule.first !== false
		runRule(rule, value, label, model, (err) => {
			if (err !== '') {
				if (firstError === '') firstError = err
				if (stopOnThis) {
					finished = true
					done(err)
					return
				}
			}
			next()
		})
	}
	next()
}

/** 单字段全量规则（同步版，供 form-item 内部调用） */
export function runRulesSync(rules: AnyRule[], value: XqFormValue, label: string, model: Record<string, XqFormValue> | undefined): string {
	let message = ''
	runRules(rules, value, label, model, true, (msg) => {
		message = msg
	})
	return message
}

export type { XqFormValidateError }
