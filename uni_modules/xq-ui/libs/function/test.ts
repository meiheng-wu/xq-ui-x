/**
 * 常用校验规则。
 *
 * ```ts
 * test.email('a@b.com')   // true
 * test.mobile('13800000000')
 * test.range(5, [1, 10])
 * ```
 */
const rules = {
	/** 邮箱 */
	email: (value: string): boolean => /^\w+((-\w+)|(\.\w+))*\@[A-Za-z0-9]+((\.|-)[A-Za-z0-9]+)*\.[A-Za-z0-9]+$/.test(value),
	/** 手机号（中国大陆，含 166-199 号段） */
	mobile: (value: string): boolean => /^1[3-9]\d{9}$/.test(value),
	/** URL */
	url: (value: string): boolean => /^((https|http|ftp|rtps|mms):\/\/)(([0-9a-zA-Z_]+!)?[0-9a-zA-Z_]+@)?(([0-9a-zA-Z_]+\.)*[0-9a-zA-Z_]+)(:[0-9]{1,5})?(\/[0-9a-zA-Z_#!:.?+=&%@!\/-]*)?$/.test(value),
	/** 日期 yyyy-mm-dd */
	date: (value: string): boolean => /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(new Date(value).getTime()),
	/** 日期时间 yyyy-mm-dd hh:MM:ss */
	dateTime: (value: string): boolean => /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/.test(value) && !Number.isNaN(new Date(value.replace(/-/g, '/')).getTime()),
	/** 数字（整数或小数；空串不算数字） */
	number: (value: string): boolean => /^-?(?:\d+|\d{1,3}(?:,\d{3})+)(?:\.\d+)?$/.test(value) || /^-?\.\d+$/.test(value),
	/** 整数 */
	integer: (value: string): boolean => /^-?\d+$/.test(value),
	/** 小数 */
	decimal: (value: string): boolean => /^-?\d+\.\d+$/.test(value),
	/** 英文字母 */
	english: (value: string): boolean => /^[a-zA-Z]+$/.test(value),
	/** 中文 */
	chinese: (value: string): boolean => /^[\u4e00-\u9fa5]+$/.test(value),
	/** 身份证号（18 位，含校验位验证） */
	idCard: (value: string): boolean => {
		const v = value.toUpperCase()
		if (!/^\d{6}(18|19|20)?\d{2}(0[1-9]|1[0-2])(0[1-9]|[12]\d|3[01])\d{3}(\d|X)$/.test(v)) return false
		if (v.length !== 18) return true
		const weights = [7, 9, 10, 5, 8, 4, 2, 1, 6, 3, 7, 9, 10, 5, 8, 4, 2]
		const codes = '10X98765432'
		let sum = 0
		for (let i = 0; i < 17; i++) sum += Number(v.charAt(i)) * weights[i]
		return codes.charAt(sum % 11) === v.charAt(17)
	},
	/** 车牌号（含新能源） */
	carNo: (value: string): boolean => {
		const x = /^[京津沪渝冀豫云辽黑湘皖鲁新苏浙赣鄂桂甘晋蒙陕吉闽贵粤青藏川宁琼使领A-Z]{1}[A-Z]{1}[A-Z0-9]{4}[A-Z0-9挂学警港澳]{1}$/
		const newX = /^[京津沪渝冀豫云辽黑湘皖鲁新苏浙赣鄂桂甘晋蒙陕吉闽贵粤青藏川宁琼]{1}[A-Z]{1}(([0-9]{5}[DF]$)|([DF][A-HJ-NP-Z0-9][0-9]{4}$))/
		return value.length === 7 ? x.test(value) : value.length === 8 && newX.test(value)
	},
	/** 中文姓名 */
	chineseName: (value: string): boolean => /^[\u4e00-\u9fa5·]{2,}$/.test(value),
	/** 英文姓名 */
	englishName: (value: string): boolean => /^[a-zA-Z ]{2,}$/.test(value),
	/** 固定电话 */
	landline: (value: string): boolean => /^\d{3,4}-\d{7,8}(-\d{1,6})?$/.test(value),
	/** 邮政编码 */
	postcode: (value: string): boolean => /^\d{6}$/.test(value),
	/** IP v4 */
	ip: (value: string): boolean => /^(\d{1,2}|1\d\d|2[0-4]\d|25[0-5])\.(\d{1,2}|1\d\d|2[0-4]\d|25[0-5])\.(\d{1,2}|1\d\d|2[0-4]\d|25[0-5])\.(\d{1,2}|1\d\d|2[0-4]\d|25[0-5])$/.test(value),
	/** 十六进制颜色 */
	colorHex: (value: string): boolean => /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/.test(value),
	/** QQ 号 */
	qq: (value: string): boolean => /^[1-9][0-9]{4,10}$/.test(value),
	/** 微信号 */
	wechat: (value: string): boolean => /^[a-zA-Z]([-_a-zA-Z0-9]{5,19})+$/.test(value),
	/** 强密码：8-32 位，含大小写字母、数字 */
	strongPassword: (value: string): boolean => /^\S*(?=\S{8,32})(?=\S*[a-z])(?=\S*[A-Z])(?=\S*\d)\S*$/.test(value),
	/** 弱密码：6-18 位，字母数字下划线 */
	password: (value: string): boolean => /^\w{6,18}$/.test(value),
	/** 纯数字字符串 */
	digits: (value: string): boolean => /^\d+$/.test(value),
	/** JSON 字符串 */
	json: (value: string): boolean => {
		if (typeof value !== 'string') return false
		try {
			JSON.parse(value)
			return true
		} catch (e) {
			return false
		}
	},
}

const test = {
	...rules,
	/** 是否为空值 */
	empty(value: unknown): boolean {
		if (value === null || value === undefined || value === '') return true
		if (Array.isArray(value)) return value.length === 0
		if (typeof value === 'object') return Object.keys(value as object).length === 0
		return false
	},
	/** 是否在区间内（含边界） */
	range(value: number, range: [number, number]): boolean {
		return value >= range[0] && value <= range[1]
	},
	/** 字符串 */
	string(value: unknown): value is string {
		return typeof value === 'string'
	},
	/** 数组 */
	array(value: unknown): value is unknown[] {
		return Array.isArray(value)
	},
	/** 普通对象 */
	object(value: unknown): value is Record<string, unknown> {
		return Object.prototype.toString.call(value) === '[object Object]'
	},
	/** 函数（类型谓词与 `typeof x === 'function'` 收窄结果一致，见 lib.es5 Function） */
	func(value: unknown): value is (...args: any[]) => any {
		return typeof value === 'function'
	},
	/** 布尔 */
	boolean(value: unknown): value is boolean {
		return typeof value === 'boolean'
	},
	/** 数字 */
	number(value: unknown): value is number {
		return typeof value === 'number' && !Number.isNaN(value)
	},
	/** Promise */
	promise(value: unknown): value is Promise<unknown> {
		return !!value && typeof (value as { then?: unknown }).then === 'function'
	},
}

export default test
