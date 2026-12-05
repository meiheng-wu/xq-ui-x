/**
 * 工具方法文档注册表：`pages/library/*` 与 `pages/hooks/*` 的用法页共用。
 *
 * 每个工具注册四类信息：
 *  - summary / signature / importLine：说明与签名（页面头部展示）
 *  - params / returns：参数与返回值表格（demo-util-doc 渲染）
 *  - cases：多个用例，每个用例带说明、代码展示与 run()（点击运行输出结果）
 *
 * run() 只做纯调用 / 状态演示，不做路由跳转；跳转类演示（useRouter 等）也在本页内闭环。
 */
import {
	debounce,
	throttle,
	deepClone,
	deepMerge,
	timeFormat,
	timeFrom,
	queryParams,
	guid,
	random,
	randomArray,
	test,
	trim,
	addUnit,
	colorGradient,
	hexToRgb,
	rgbToHex,
	colorToRgba,
	mix,
	formatPrice,
	formatName,
	formatFileSize,
	formatNumberShort,
	getRect,
	clipboard,
	toStyle,
	addStyle,
	kebabCase,
	sys,
	os,
	getPlatform,
	isApp,
	isH5,
	isMp,
	isEmpty,
	isPlainObject,
	toast,
	type2icon,
	useEmitter,
	useWindowInfo,
	useSafeArea,
	useLocale,
	setLocale,
	useColor,
	mitt,
	sleep,
	resolveThemeColor,
	getColor,
	getUnit,
	useToast,
	useModal,
	useTheme,
	useCountDown,
	useRouter,
	route,
	useRect,
} from '@/uni_modules/xq-ui'
export interface UtilCase {
	/** 用例标题 */
	title: string
	/** 用例说明 */
	desc: string
	/** 展示用的示例代码 */
	code: string
	/** 点击运行，返回输出文本（返回 Promise 也可以） */
	run: () => string | Promise<string>
}

export interface UtilParam {
	/** 参数名 */
	name: string
	/** 类型 */
	type: string
	/** 默认值 */
	defaultValue: string
	/** 说明 */
	desc: string
}

export interface UtilDoc {
	/** 展示名（页面标题） */
	name: string
	/** 一句话说明 */
	summary: string
	/** 函数签名 */
	signature: string
	/** 引入方式 */
	importLine: string
	/** 参数表（hooks 无参时留空数组） */
	params: UtilParam[]
	/** 返回值说明 */
	returns: string
	/** 用例列表 */
	cases: UtilCase[]
}

const yes = '支持'
const no = '不支持'

export const utilDocs: Record<string, UtilDoc> = {
	debounce: {
		name: 'debounce 防抖',
		summary: '停止调用 delay 毫秒后才真正执行，适合搜索输入、resize 等高频触发场景。immediate 为 true 时首次立即执行。',
		signature: 'debounce(fn, delay?, immediate?) → Fn & { cancel }',
		importLine: "import { debounce } from '@/uni_modules/xq-ui'",
		params: [
			{ name: 'fn', type: 'Function', defaultValue: '-', desc: '需要防抖的函数' },
			{ name: 'delay', type: 'number', defaultValue: '300', desc: '防抖间隔（毫秒）' },
			{ name: 'immediate', type: 'boolean', defaultValue: 'false', desc: 'true 时首次调用立即执行，后续调用在停止后不再执行' },
		],
		returns: '包装后的函数，附带 cancel() 方法用于取消尚未执行的调用',
		cases: [
			{
				title: '基础防抖',
				desc: '短时间连续调用 3 次，只有最后一次会真正执行',
				code: `let n = 0\nconst fn = debounce(() => { n += 1 }, 50)\nfn(); fn(); fn()\n// 50ms 后：n === 1`,
				run: () => {
					let n = 0
					const fn = debounce(() => { n += 1 }, 50)
					fn(); fn(); fn()
					return new Promise((resolve) => setTimeout(() => resolve(`连续调用 3 次，50ms 后实际执行 ${n} 次`), 120))
				},
			},
			{
				title: 'immediate 立即执行',
				desc: '第一次调用马上执行，后续调用在停止触发后不会补执行',
				code: `let n = 0\nconst fn = debounce(() => { n += 1 }, 50, true)\nfn(); fn()\n// 立刻：n === 1`,
				run: () => {
					let n = 0
					const fn = debounce(() => { n += 1 }, 50, true)
					fn(); fn()
					return `连续调用 2 次，立即执行阶段已执行 ${n} 次`
				},
			},
			{
				title: 'cancel 取消',
				desc: '调用 cancel() 后，排在队列里的调用不会再执行',
				code: `const fn = debounce(() => { n += 1 }, 50)\nfn()\nfn.cancel() // 取消`,
				run: () => {
					let n = 0
					const fn = debounce(() => { n += 1 }, 50)
					fn()
					fn.cancel()
					return new Promise((resolve) => setTimeout(() => resolve(`cancel 后实际执行 ${n} 次`), 120))
				},
			},
		],
	},
	throttle: {
		name: 'throttle 节流',
		summary: '首触即执行，间隔 delay 毫秒内的重复调用会被忽略，适合滚动、按钮防连点等场景。',
		signature: 'throttle(fn, delay?) → Fn & { cancel }',
		importLine: "import { throttle } from '@/uni_modules/xq-ui'",
		params: [
			{ name: 'fn', type: 'Function', defaultValue: '-', desc: '需要节流的函数' },
			{ name: 'delay', type: 'number', defaultValue: '300', desc: '节流间隔（毫秒）' },
		],
		returns: '包装后的函数，附带 cancel() 方法',
		cases: [
			{
				title: '基础节流',
				desc: '瞬间调用 3 次只执行 1 次，其余被节流丢弃或延迟',
				code: `let n = 0\nconst fn = throttle(() => { n += 1 }, 200)\nfn(); fn(); fn()\n// n === 1`,
				run: () => {
					let n = 0
					const fn = throttle(() => { n += 1 }, 200)
					fn(); fn(); fn()
					return new Promise((resolve) => setTimeout(() => resolve(`瞬间调用 3 次，实际执行 ${n} 次`), 260))
				},
			},
			{
				title: '间隔内不再执行',
				desc: '两次调用间隔小于 delay，第二次被忽略',
				code: `const fn = throttle(fnA, 500)\nfn() // 执行\nfn() // 被忽略`,
				run: () => {
					let n = 0
					const fn = throttle(() => { n += 1 }, 500)
					setTimeout(() => fn(), 0)
					setTimeout(() => fn(), 100)
					return new Promise((resolve) => setTimeout(() => resolve(`0ms 与 100ms 各调一次（delay=500），实际执行 ${n} 次`), 700))
				},
			},
		],
	},
	deepClone: {
		name: 'deepClone 深拷贝',
		summary: '深拷贝普通对象、数组、Date 与基础类型，副本与源数据完全隔离；其它值（Map、Set、类实例等）原样返回。',
		signature: 'deepClone<T>(value: T): T',
		importLine: "import { deepClone } from '@/uni_modules/xq-ui'",
		params: [{ name: 'value', type: 'T', defaultValue: '-', desc: '任意值；对象与数组会被递归拷贝' }],
		returns: '拷贝后的新值，与源值不共享引用',
		cases: [
			{
				title: '嵌套对象',
				desc: '修改副本不影响原对象',
				code: `const src = { a: 1, b: { c: [1, 2, 3] } }\nconst copy = deepClone(src)\ncopy.b.c.push(4)\n// src.b.c 仍是 [1, 2, 3]`,
				run: () => {
					const src = { a: 1, b: { c: [1, 2, 3] } }
					const copy = deepClone(src)
					copy.b.c.push(4)
					return `src.b.c = ${JSON.stringify(src.b.c)}（未变）\\ncopy.b.c = ${JSON.stringify(copy.b.c)}`
				},
			},
			{
				title: '数组与 Date',
				desc: '数组整体拷贝，Date 拷贝成新实例',
				code: `const arr = deepClone([1, { x: 2 }])\nconst d = deepClone(new Date('2026-01-01'))`,
				run: () => {
					const arr = deepClone([1, { x: 2 }])
					const d = deepClone(new Date('2026-01-01'))
					arr[1] = { x: 99 }
					return `arr = ${JSON.stringify(arr)}\\nd = ${d instanceof Date ? d.toISOString().slice(0, 10) : typeof d}（Date 实例）`
				},
			},
		],
	},
	deepMerge: {
		name: 'deepMerge 深度合并',
		summary: '把 source 的字段递归合并进 target 并返回 target；同名普通对象字段递归合并，其它类型直接覆盖。注意：会修改 target 本身。',
		signature: 'deepMerge<T>(target: T, source: object): T',
		importLine: "import { deepMerge } from '@/uni_modules/xq-ui'",
		params: [
			{ name: 'target', type: 'object', defaultValue: '-', desc: '目标对象，会被修改' },
			{ name: 'source', type: 'object | null | undefined', defaultValue: '-', desc: '来源对象；非对象时直接返回 target' },
		],
		returns: '合并后的 target（同一引用）',
		cases: [
			{
				title: '嵌套合并',
				desc: '同名对象字段递归合并，标量直接覆盖',
				code: `deepMerge(\n  { a: 1, b: { c: 2 } },\n  { b: { d: 3 }, e: 4 }\n)\n// { a: 1, b: { c: 2, d: 3 }, e: 4 }`,
				run: () => JSON.stringify(deepMerge({ a: 1, b: { c: 2 } }, { b: { d: 3 }, e: 4 })),
			},
			{
				title: '非对象覆盖',
				desc: '标量与新类型直接覆盖旧值',
				code: `deepMerge(\n  { list: [1, 2], flag: true },\n  { list: [3], flag: false }\n)\n// { list: [3], flag: false }`,
				run: () => JSON.stringify(deepMerge({ list: [1, 2], flag: true }, { list: [3], flag: false })),
			},
		],
	},
	timeFormat: {
		name: 'timeFormat 时间格式化',
		summary: '把 Date / 时间戳 / 时间字符串格式化为占位符模板，不依赖 dayjs。兼容经典（yyyy-mm-dd hh:MM:ss）与常见（YYYY-MM-DD HH:mm:ss）两套占位符。',
		signature: 'timeFormat(date, format?) → string',
		importLine: "import { timeFormat } from '@/uni_modules/xq-ui'",
		params: [
			{ name: 'date', type: 'Date | number | string | null', defaultValue: '-', desc: '时间；空值或无法解析时返回空字符串' },
			{ name: 'format', type: 'string', defaultValue: "'yyyy-mm-dd hh:MM:ss'", desc: '占位符模板，见下方两种风格' },
		],
		returns: '格式化后的时间字符串',
		cases: [
			{
				title: '经典风格',
				desc: '含 yyyy 时按经典风格解析：mm=月、MM=分、hh=时',
				code: `timeFormat(Date.now(), 'yyyy-mm-dd hh:MM:ss')`,
				run: () => timeFormat(Date.now(), 'yyyy-mm-dd hh:MM:ss'),
			},
			{
				title: '常见风格',
				desc: '含 YYYY（或不含 yyyy）时按常见风格解析：MM=月、mm=分、HH=时',
				code: `timeFormat(Date.now(), 'YYYY-MM-DD HH:mm:ss')`,
				run: () => timeFormat(Date.now(), 'YYYY-MM-DD HH:mm:ss'),
			},
			{
				title: '只取日期 / 时间戳输入',
				desc: '支持时间戳与字符串输入',
				code: `timeFormat(Date.now(), 'mm月dd日')\ntimeFormat(1700000000000, 'yyyy/mm/dd')`,
				run: () => `${timeFormat(Date.now(), 'mm月dd日')}\\ntimeFormat(1700000000000) = ${timeFormat(1700000000000, 'yyyy/mm/dd')}`,
			},
			{
				title: '无效输入',
				desc: '空值或非法日期返回空字符串',
				code: `timeFormat('')      // ''\ntimeFormat('abc')   // ''`,
				run: () => `timeFormat('') = "${timeFormat('')}" / timeFormat('abc') = "${timeFormat('abc')}"`,
			},
		],
	},
	timeFrom: {
		name: 'timeFrom 多久之前',
		summary: '把一个过去的时间格式化为"刚刚 / N分钟前 / N小时前 / 昨天 / N天前 / N个月前 / N年前"，用于消息列表、动态时间线。',
		signature: 'timeFrom(dateTime, format?) → string',
		importLine: "import { timeFrom } from '@/uni_modules/xq-ui'",
		params: [
			{ name: 'dateTime', type: 'Date | number | string | null', defaultValue: '-', desc: '过去的时间；字符串中的 - 会自动转 / 以兼容 iOS' },
			{ name: 'format', type: 'string', defaultValue: "'yyyy-mm-dd'", desc: '保留参数（当前实现未使用，传默认值即可）' },
		],
		returns: '相对时间文案；空值或无法解析时返回空字符串',
		cases: [
			{
				title: '刚刚 / N分钟前',
				desc: '1 分钟内为"刚刚"，1 小时内为"N分钟前"',
				code: `const now = Date.now()\ntimeFrom(now)\ntimeFrom(now - 5 * 60 * 1000)`,
				run: () => {
					const now = Date.now()
					return `timeFrom(now) = ${timeFrom(now)}\\ntimeFrom(now - 5min) = ${timeFrom(now - 5 * 60 * 1000)}`
				},
			},
			{
				title: '字符串日期',
				desc: '直接传 "2020-01-01" 这类字符串',
				code: `timeFrom('2020-01-01') // "6年前"`,
				run: () => `timeFrom('2020-01-01') = ${timeFrom('2020-01-01')}`,
			},
			{
				title: '昨天 / 跨天',
				desc: '24 小时内但不是同一天时显示"昨天"',
				code: `const t = new Date()\nt.setDate(t.getDate() - 1)\nt.setHours(0, 0, 0, 0)\ntimeFrom(t) // "昨天"`,
				run: () => {
					const t = new Date()
					t.setDate(t.getDate() - 1)
					t.setHours(0, 0, 0, 0)
					return `昨天 0 点 → ${timeFrom(t)}\\n30 天前 → ${timeFrom(new Date(Date.now() - 30 * 86400000))}`
				},
			},
		],
	},
	queryParams: {
		name: 'queryParams 对象转查询串',
		summary: '把对象序列化为 URL 查询参数，自动 encodeURIComponent；数组展开为重复键，对象序列化为 JSON，null/undefined 字段跳过。',
		signature: 'queryParams(params, isPrefix?) → string',
		importLine: "import { queryParams } from '@/uni_modules/xq-ui'",
		params: [
			{ name: 'params', type: 'Record<string, unknown> | null', defaultValue: '-', desc: '参数对象' },
			{ name: 'isPrefix', type: 'boolean', defaultValue: 'true', desc: '是否在结果前加 "?"' },
		],
		returns: "查询字符串，如 '?a=1&b=x'；空对象返回 ''",
		cases: [
			{
				title: '基础用法',
				desc: '标量字段自动编码',
				code: `queryParams({ page: 1, size: 20, kw: '中文' })\n// '?page=1&size=20&kw=%E4%B8%AD%E6%96%87'`,
				run: () => queryParams({ page: 1, size: 20, kw: '中文' }),
			},
			{
				title: '数组与嵌套对象',
				desc: '数组展开为重复键，对象序列化为 JSON 字符串',
				code: `queryParams({ ids: [1, 2], geo: { x: 1 } })\n// '?ids=1&ids=2&geo=%7B%22x%22%3A1%7D'`,
				run: () => decodeURIComponent(queryParams({ ids: [1, 2], geo: { x: 1 } })),
			},
			{
				title: '不带前缀',
				desc: 'isPrefix=false 去掉开头的 "?"',
				code: `queryParams({ a: 1 }, false) // 'a=1'`,
				run: () => `queryParams({ a: 1 }, false) = ${queryParams({ a: 1 }, false)}`,
			},
		],
	},
	guid: {
		name: 'guid 唯一 id',
		summary: '生成全局唯一 id：len 为 0 时生成标准 36 位 UUID（含 - 分隔符），否则按长度随机生成；firstU 控制是否以 u 开头。',
		signature: 'guid(len?, firstU?, radix?) → string',
		importLine: "import { guid } from '@/uni_modules/xq-ui'",
		params: [
			{ name: 'len', type: 'number', defaultValue: '32', desc: 'id 长度；0 表示生成 36 位标准 UUID' },
			{ name: 'firstU', type: 'boolean', defaultValue: 'true', desc: '是否以字母 u 开头' },
			{ name: 'radix', type: 'number', defaultValue: '62', desc: '字符基数；2 纯二进制、10 纯数字、16 十六进制，0 取全部 62 个字符' },
		],
		returns: '生成的 id 字符串',
		cases: [
			{
				title: '默认长度',
				desc: '32 位、u 开头',
				code: `guid() // 'u1a2b...'(32 位)`,
				run: () => guid(),
			},
			{
				title: '标准 UUID',
				desc: 'len=0 生成 36 位标准格式（含 -）',
				code: `guid(0, false) // 'xxxxxxxx-xxxx-4xxx-...'`,
				run: () => guid(0, false),
			},
			{
				title: '指定长度与进制',
				desc: '16 位、不以 u 开头、十六进制字符集',
				code: `guid(16, false, 16)`,
				run: () => `guid(16, false, 16) = ${guid(16, false, 16)}`,
			},
		],
	},
	random: {
		name: 'random 随机整数',
		summary: '返回 min ~ max 之间的随机整数（含两端）；参数不合法时返回 0。配套的 randomArray 可打乱数组顺序。',
		signature: 'random(min, max) → number',
		importLine: "import { random, randomArray } from '@/uni_modules/xq-ui'",
		params: [
			{ name: 'min', type: 'number', defaultValue: '-', desc: '最小值（含）' },
			{ name: 'max', type: 'number', defaultValue: '-', desc: '最大值（含）' },
		],
		returns: '随机整数；参数非法时返回 0',
		cases: [
			{
				title: '指定区间',
				desc: '1 ~ 100 的随机整数',
				code: `random(1, 100)`,
				run: () => `random(1, 100) = ${random(1, 100)}`,
			},
			{
				title: '随机颜色值',
				desc: '三个 0~255 随机数合成 RGB',
				code: `const r = random(0, 255)\nconst g = random(0, 255)\nconst b = random(0, 255)\nrgbToHex(r, g, b)`,
				run: () => `rgb(${random(0, 255)}, ${random(0, 255)}, ${random(0, 255)}) → ${rgbToHex(random(0, 255), random(0, 255), random(0, 255))}`,
			},
			{
				title: '打乱数组',
				desc: 'randomArray 返回新数组，不修改原数组',
				code: `randomArray([1, 2, 3, 4, 5])`,
				run: () => `randomArray([1,2,3,4,5]) = ${JSON.stringify(randomArray([1, 2, 3, 4, 5]))}`,
			},
		],
	},
	test: {
		name: 'test 校验规则',
		summary: '内置 30+ 常用校验规则的集合对象，全部返回 boolean；除正则规则外还提供 empty / range / 类型判断等工具方法。',
		signature: 'test.email(v) / test.mobile(v) / test.range(n, [min, max]) …',
		importLine: "import { test } from '@/uni_modules/xq-ui'",
		params: [
			{ name: 'value', type: 'string | unknown', defaultValue: '-', desc: '被校验的值；类型判断方法接受任意值' },
			{ name: 'range', type: '[number, number]', defaultValue: '-', desc: '仅 test.range 使用，区间（含边界）' },
		],
		returns: 'boolean；正则规则：email、mobile、url、date、dateTime、number、integer、decimal、english、chinese、idCard、carNo、chineseName、englishName、landline、postcode、ip、colorHex、qq、wechat、strongPassword、password、digits、json；辅助：empty、range、string、array、object、func、boolean、number(type)、promise',
		cases: [
			{
				title: '常用格式',
				desc: '邮箱、手机号、身份证（含校验位）',
				code: `test.email('a@b.com')    // true\ntest.mobile('13800000000') // true\ntest.idCard('110101199003070011')`,
				run: () => `email: ${test.email('a@b.com')} / mobile: ${test.mobile('13800000000')} / idCard: ${test.idCard('110101199003070011')}`,
			},
			{
				title: '中文与车牌',
				desc: '中文、中文姓名、车牌号',
				code: `test.chinese('xq组件库')\ntest.chineseName('张三')\ntest.carNo('京A12345')`,
				run: () => `chinese: ${test.chinese('组件库')} / chineseName: ${test.chineseName('张三')} / carNo: ${test.carNo('京A12345')}`,
			},
			{
				title: '密码强度',
				desc: '强密码要求 8-32 位且含大小写字母与数字',
				code: `test.strongPassword('Abc12345') // true\ntest.password('abc123')         // true`,
				run: () => `strongPassword('Abc12345'): ${test.strongPassword('Abc12345')} / password('abc123'): ${test.password('abc123')}`,
			},
			{
				title: '类型与空值',
				desc: 'empty 判空、range 区间、类型判断',
				code: `test.empty({})           // true\ntest.range(5, [1, 10])   // true\ntest.array([1])          // true`,
				run: () => `empty({}): ${test.empty({})} / range(5, [1,10]): ${test.range(5, [1, 10])} / array([1]): ${test.array([1])} / promise(Promise.resolve()): ${test.promise(Promise.resolve())}`,
			},
		],
	},
	trim: {
		name: 'trim 去空格',
		summary: '去除字符串空格，pos 控制位置：both 两端（默认）、left 左侧、right 右侧、all 全部。',
		signature: "trim(str, pos?: 'both' | 'left' | 'right' | 'all') → string",
		importLine: "import { trim } from '@/uni_modules/xq-ui'",
		params: [
			{ name: 'str', type: 'string', defaultValue: '-', desc: '输入字符串；空值返回空字符串' },
			{ name: 'pos', type: "'both' | 'left' | 'right' | 'all'", defaultValue: "'both'", desc: '去除位置' },
		],
		returns: '去除空格后的字符串',
		cases: [
			{
				title: '默认去两端',
				desc: "pos 缺省等同 'both'",
				code: `trim('  xq ui  ') // 'xq ui'`,
				run: () => `trim('  xq ui  ') = "${trim('  xq ui  ')}"`,
			},
			{
				title: '四种位置',
				desc: 'left / right / all 对比',
				code: `trim(' a b ', 'left')  // 'a b '\ntrim(' a b ', 'right') // ' a b'\ntrim(' a b ', 'all')   // 'ab'`,
				run: () => `left: "${trim(' a b ', 'left')}" / right: "${trim(' a b ', 'right')}" / all: "${trim(' a b ', 'all')}"`,
			},
		],
	},
	addUnit: {
		name: 'addUnit 补单位',
		summary: '给数字补上单位（默认读全局 unit 配置），字符串原样返回；纯数字字符串也会补单位，已带单位或 auto、100% 这类值直接返回。',
		signature: "addUnit(value, unit?) → string",
		importLine: "import { addUnit } from '@/uni_modules/xq-ui'",
		params: [
			{ name: 'value', type: 'string | number | null | undefined', defaultValue: '-', desc: '数值或字符串；空值返回空字符串' },
			{ name: 'unit', type: 'string', defaultValue: "getUnit()（全局 unit 配置）", desc: '要补的单位，如 px / rpx' },
		],
		returns: '带单位的字符串',
		cases: [
			{
				title: '数字补单位',
				desc: '默认单位来自全局 config.unit',
				code: `addUnit(20)    // '20px'\naddUnit('30')  // '30px'`,
				run: () => `addUnit(20) = ${addUnit(20)} / addUnit('30') = ${addUnit('30')}`,
			},
			{
				title: '指定单位',
				desc: '第二个参数覆盖默认单位',
				code: `addUnit(20, 'rpx') // '20rpx'`,
				run: () => `addUnit(20, 'rpx') = ${addUnit(20, 'rpx')}`,
			},
			{
				title: '已有单位 / 非数字',
				desc: "'30px'、'auto'、'100%' 原样返回",
				code: `addUnit('30px') // '30px'\naddUnit('auto') // 'auto'\naddUnit(null)   // ''`,
				run: () => `addUnit('30px') = ${addUnit('30px')} / addUnit('auto') = ${addUnit('auto')} / addUnit(null) = "${addUnit(null)}"`,
			},
		],
	},
	colorGradient: {
		name: 'colorGradient 颜色渐变',
		summary: '生成 linear-gradient 渐变字符串，参数支持主题色名（primary / error 等）或任意色值；配套 hexToRgb / rgbToHex / colorToRgba / mix 做色值转换。',
		signature: 'colorGradient(primary, changeColor) → string',
		importLine: "import { colorGradient, hexToRgb, rgbToHex, colorToRgba, mix } from '@/uni_modules/xq-ui'",
		params: [
			{ name: 'primary', type: 'string', defaultValue: '-', desc: '起始色：主题色名或色值' },
			{ name: 'changeColor', type: 'string', defaultValue: '-', desc: '结束色：主题色名或色值' },
		],
		returns: "CSS 渐变字符串，如 'linear-gradient(to right, #4080ff 0%, #fa5151 100%)'",
		cases: [
			{
				title: '主题色渐变',
				desc: '跟随当前主题色板取值',
				code: `colorGradient('primary', 'error')`,
				run: () => colorGradient('primary', 'error'),
			},
			{
				title: '色值转换',
				desc: 'hex ↔ rgb ↔ rgba 互转',
				code: `hexToRgb('#4080ff')        // { r:64, g:128, b:255 }\nrgbToHex(64, 128, 255)     // '#4080ff'\ncolorToRgba('#4080ff', .3) // 'rgba(64,128,255,0.3)'`,
				run: () => `hexToRgb = ${JSON.stringify(hexToRgb('#4080ff'))}\\nrgbToHex = ${rgbToHex(64, 128, 255)}\\ncolorToRgba = ${colorToRgba('#4080ff', 0.3)}`,
			},
			{
				title: '颜色混合',
				desc: 'mix 按 ratio 混合两色，0.5 为中间色',
				code: `mix('#000000', '#ffffff')       // 中灰\nmix('primary', '#ffffff', 0.8)`,
				run: () => `mix(#000, #fff) = ${mix('#000000', '#ffffff')} / mix(primary, #fff, .8) = ${mix('primary', '#ffffff', 0.8)}`,
			},
		],
	},
	formatPrice: {
		name: 'formatPrice 数字格式化',
		summary: '千分位 + 小数位格式化；同文件还有 formatName 姓名脱敏、formatFileSize 文件大小、formatNumberShort 数字简写。',
		signature: 'formatPrice(number, decimals?, decimalPoint?, thousandsSeparator?) → string',
		importLine: "import { formatPrice, formatName, formatFileSize, formatNumberShort } from '@/uni_modules/xq-ui'",
		params: [
			{ name: 'number', type: 'number | string', defaultValue: '-', desc: '数值或数字字符串' },
			{ name: 'decimals', type: 'number', defaultValue: '0', desc: '保留小数位' },
			{ name: 'decimalPoint', type: 'string', defaultValue: "'.'", desc: '小数点符号' },
			{ name: 'thousandsSeparator', type: 'string', defaultValue: "','", desc: '千分位符号' },
		],
		returns: '格式化后的字符串',
		cases: [
			{
				title: '千分位',
				desc: '默认 0 位小数',
				code: `formatPrice(1234567.891) // '1,234,568'`,
				run: () => `formatPrice(1234567.891) = ${formatPrice(1234567.891)}`,
			},
			{
				title: '保留小数',
				desc: 'decimals=2 四舍五入并补零',
				code: `formatPrice(1234567.891, 2)  // '1,234,567.89'\nformatPrice(100, 2)          // '100.00'`,
				run: () => `formatPrice(1234567.891, 2) = ${formatPrice(1234567.891, 2)} / formatPrice(100, 2) = ${formatPrice(100, 2)}`,
			},
			{
				title: '自定义符号',
				desc: '小数点与千分位符号都可换',
				code: `formatPrice(1234567.891, 2, ',', '.')\n// '1.234.567,89'`,
				run: () => `formatPrice(1234567.891, 2, ',', '.') = ${formatPrice(1234567.891, 2, ',', '.')}`,
			},
			{
				title: '配套格式化',
				desc: '姓名脱敏 / 文件大小 / 数字简写',
				code: `formatName('张三丰')          // '张*丰'\nformatFileSize(1536)          // '1.50 KB'\nformatNumberShort(12345)      // '1.2w'`,
				run: () => `formatName = ${formatName('张三丰')} / formatFileSize = ${formatFileSize(1536)} / formatNumberShort = ${formatNumberShort(12345)}`,
			},
		],
	},
	getRect: {
		name: 'getRect 节点信息',
		summary: '封装 uni.createSelectorQuery 的 Promise 版：拿单个节点的位置尺寸；all=true 时用 selectAll 取一组。hooks 版 useRect 提供响应式 rect。',
		signature: 'getRect(selector, instance?, all?) → Promise<XqRect | XqRect[] | null>',
		importLine: "import { getRect, useRect } from '@/uni_modules/xq-ui'",
		params: [
			{ name: 'selector', type: 'string', defaultValue: '-', desc: "CSS 选择器，如 '#box'、'.item'" },
			{ name: 'instance', type: 'unknown', defaultValue: 'undefined', desc: '组件实例；在自定义组件内查询时传入 getCurrentInstance()' },
			{ name: 'all', type: 'boolean', defaultValue: 'false', desc: 'true 用 selectAll 匹配全部节点' },
		],
		returns: 'Promise<XqRect | XqRect[] | null>：{ left, top, right, bottom, width, height }',
		cases: [
			{
				title: '测量目标节点',
				desc: '点击后测量下方演示盒子',
				code: `const rect = await getRect('#util-rect-box', instance)\nrect?.width`,
				run: () =>
					getRect('#util-rect-box').then((rect) => {
						const r = rect as { width?: number; height?: number } | null
						return r ? `width=${r.width} height=${r.height}` : '未找到节点'
					}),
			},
			{
				title: '响应式 useRect',
				desc: '同一信息以 ref 形式持有，可绑定到视图（本页由组件在 setup 中创建）',
				code: `const { rect, getRect } = useRect('#util-rect-box')\nonMounted(() => getRect())\n// rect.value.width`,
				run: () =>
					rectCtl.getRect().then((rect) => {
						const r = rect as { width?: number } | null
						return `useRect 查询结果 width=${r ? r.width : 'null'}`
					}),
			},
		],
	},
	clipboard: {
		name: 'clipboard 剪贴板',
		summary: 'uni 剪贴板 API 的 Promise 封装：clipboard.set 写入（可选自带 toast），clipboard.get 读取，两个方法都返回 Promise。',
		signature: 'clipboard.set(data, showToast?) / clipboard.get()',
		importLine: "import { clipboard } from '@/uni_modules/xq-ui'",
		params: [
			{ name: 'data', type: 'string', defaultValue: '-', desc: '要写入的文本' },
			{ name: 'showToast', type: 'boolean', defaultValue: 'true', desc: '写入成功后是否弹系统 toast' },
		],
		returns: 'set / get 都返回 Promise；读取成功时 resolve 剪贴板文本',
		cases: [
			{
				title: '写入',
				desc: '写入后不弹系统提示，由页面自行反馈',
				code: `await clipboard.set('hello xq-ui', false)`,
				run: async () => {
					try {
						await clipboard.set('hello xq-ui', false)
						return '已写入 "hello xq-ui"'
					} catch (e) {
						return `写入失败：${JSON.stringify(e)}`
					}
				},
			},
			{
				title: '读取',
				desc: '读回上一步写入的内容（H5 可能受浏览器剪贴板权限限制）',
				code: `const text = await clipboard.get()`,
				run: async () => {
					try {
						const text = await clipboard.get()
						return `剪贴板内容："${text}"`
					} catch (e) {
						return `读取失败（浏览器权限限制属正常现象）：${JSON.stringify(e)}`
					}
				},
			},
		],
	},
	toStyle: {
		name: 'toStyle 样式合并',
		summary: '把多个样式（对象或字符串）合并为一个 CSS 字符串，后面的参数优先级更高，驼峰键自动转短横线；配套 addStyle 双向互转、kebabCase 驼峰转换。',
		signature: 'toStyle(...styles) → string',
		importLine: "import { toStyle, addStyle, kebabCase } from '@/uni_modules/xq-ui'",
		params: [
			{ name: '...styles', type: 'Array<object | string | null | undefined>', defaultValue: '-', desc: '样式列表；对象键为驼峰或短横线均可' },
		],
		returns: "合并后的 CSS 字符串，如 'font-size: 14px;color: red;'",
		cases: [
			{
				title: '对象 + 字符串',
				desc: '字符串里的同名属性会被对象覆盖（后者优先）',
				code: `toStyle({ fontSize: 14, color: 'red' }, 'margin-top: 8px')\n// 'font-size:14px;color:red;margin-top:8px;'`,
				run: () => toStyle({ fontSize: 14, color: 'red' }, 'margin-top: 8px'),
			},
			{
				title: '优先级覆盖',
				desc: '后传的参数覆盖先传的同名属性',
				code: `toStyle('color: red', { color: 'blue' })\n// 'color:blue'`,
				run: () => `toStyle('color: red', { color: 'blue' }) = ${toStyle('color: red', { color: 'blue' })}`,
			},
			{
				title: 'addStyle 互转',
				desc: '字符串转对象 / 对象转字符串',
				code: `addStyle('color: red; font-size: 12px')      // 对象\naddStyle({ fontSize: 14 }, 'string')          // 字符串\nkebabCase('backgroundColor')                  // 'background-color'`,
				run: () => `addStyle 字符串→对象 = ${JSON.stringify(addStyle('color: red; font-size: 12px'))}\\naddStyle 对象→字符串 = ${addStyle({ fontSize: 14 }, 'string')}\\nkebabCase = ${kebabCase('backgroundColor')}`,
			},
		],
	},
	sleep: {
		name: 'sleep 延时',
		summary: 'Promise 化的延时，await sleep(ms) 暂停指定毫秒，常用于动画节奏、模拟请求。',
		signature: 'sleep(value?) → Promise<boolean>',
		importLine: "import { sleep } from '@/uni_modules/xq-ui'",
		params: [{ name: 'value', type: 'number', defaultValue: '30', desc: '延时毫秒数' }],
		returns: 'Promise<boolean>，到期 resolve(true)',
		cases: [
			{
				title: 'await sleep',
				desc: '测量实际耗时验证',
				code: `const t0 = Date.now()\nawait sleep(300)\n// 耗时 ≈ 300ms`,
				run: async () => {
					const t0 = Date.now()
					await sleep(300)
					return `await sleep(300) 实际耗时 ${Date.now() - t0}ms`
				},
			},
		],
	},
	sys: {
		name: 'sys 系统信息',
		summary: '系统信息与平台判断：sys() 拿完整系统信息（带缓存），os() 归一化操作系统名，getPlatform() 区分 app / web / mp 运行环境。',
		signature: "sys() / os() / getPlatform() / isApp() / isH5() / isMp()",
		importLine: "import { sys, os, getPlatform, isApp, isH5, isMp } from '@/uni_modules/xq-ui'",
		params: [],
		returns: 'sys() 返回 uni.getSystemInfoSync() 结果（缓存后复用）；os() 返回 ios / android / harmony / windows / mac / linux / other；getPlatform() 返回 app / web / mp',
		cases: [
			{
				title: '系统信息',
				desc: '窗口尺寸、像素比等常用字段',
				code: `const info = sys()\ninfo.windowWidth\ninfo.pixelRatio`,
				run: () => {
					const info = sys()
					return `windowWidth=${info.windowWidth} windowHeight=${info.windowHeight} pixelRatio=${info.pixelRatio} statusBarHeight=${info.statusBarHeight}`
				},
			},
			{
				title: '操作系统',
				desc: 'os() 归一化平台名，自动识别鸿蒙',
				code: `os() // 'windows' / 'android' / 'harmony' ...`,
				run: () => `os() = ${os()}`,
			},
			{
				title: '运行环境',
				desc: '编译期条件编译 + 运行时判断',
				code: `getPlatform() // 'app' | 'web' | 'mp'\nisApp() / isH5() / isMp()`,
				run: () => `getPlatform() = ${getPlatform()} / isApp=${isApp()} isH5=${isH5()} isMp=${isMp()}`,
			},
		],
	},
	isEmpty: {
		name: 'isEmpty 空值判断',
		summary: '判断空值（null / undefined / 空字符串 / 空数组 / 无字段对象）；isPlainObject 判断普通字面量对象（排除 null、数组、类实例）。',
		signature: 'isEmpty(value) / isPlainObject(value)',
		importLine: "import { isEmpty, isPlainObject } from '@/uni_modules/xq-ui'",
		params: [{ name: 'value', type: 'unknown', defaultValue: '-', desc: '任意值' }],
		returns: 'boolean；isPlainObject 同时是类型守卫（true 时收窄为 Record<string, unknown>）',
		cases: [
			{
				title: 'isEmpty 各类空值',
				desc: '空字符串、空数组、空对象、0 都能正确区分',
				code: `isEmpty('')      // true\nisEmpty([])      // true\nisEmpty({})      // true\nisEmpty(0)       // false\nisEmpty(null)    // true`,
				run: () =>
					`''→${isEmpty('')} []→${isEmpty([])} {}→${isEmpty({})} 0→${isEmpty(0)} null→${isEmpty(null)} 'x'→${isEmpty('x')} [1]→${isEmpty([1])}`,
			},
			{
				title: 'isPlainObject',
				desc: '普通对象为 true，数组 / Date / 类实例为 false',
				code: `isPlainObject({})        // true\nisPlainObject([1])       // false\nisPlainObject(new Date())// false`,
				run: () =>
					`{}→${isPlainObject({})} []→${isPlainObject([1])} new Date()→${isPlainObject(new Date())} null→${isPlainObject(null)}`,
			},
		],
	},
	useToast: {
		name: 'useToast 轻提示',
		summary: 'Toast 的函数式调用：页面 / 应用挂了 <xq-toast global /> 实例就走事件总线，没挂自动回退 uni.showToast，任何场景都能直接用。',
		signature: 'useToast(config?) → { show, close, success, error, warning, info, loading }',
		importLine: "import { useToast } from '@/uni_modules/xq-ui'",
		params: [
			{ name: 'config', type: '{ global?: boolean }', defaultValue: '{ global: true }', desc: 'global 为 false 时只作用于页面内 <xq-toast page /> 实例' },
		],
		returns: 'toast 控制器：show / close / success / error / warning / info / loading（loading 常驻，需手动 close）',
		cases: [
			{
				title: 'show 基础提示',
				desc: '默认底部弹出、1.5s 自动关闭',
				code: `const toast = useToast()\ntoast.show('已保存')`,
				run: () => {
					const toast = useToast()
					toast.show('已保存')
					return 'toast.show("已保存") 已触发'
				},
			},
			{
				title: '语义化类型',
				desc: 'success / error / warning / info 对应不同样式',
				code: `toast.success({ title: '操作成功', duration: 2000 })\ntoast.error('网络异常')\ntoast.warning('请先登录')`,
				run: () => {
					const toast = useToast()
					toast.success('操作成功')
					setTimeout(() => toast.error('网络异常'), 1600)
					setTimeout(() => toast.warning('请先登录'), 3200)
					return '依次触发 success → error → warning（间隔 1.6s）'
				},
			},
			{
				title: 'loading 与关闭',
				desc: 'loading 常驻显示，1.2s 后手动 close',
				code: `toast.loading('加载中…')\nsetTimeout(() => toast.close(), 1200)`,
				run: () => {
					const toast = useToast()
					toast.loading('加载中…')
					setTimeout(() => toast.close(), 1200)
					return 'loading 已显示，1.2s 后自动 close'
				},
			},
			{
				title: 'toast() 函数版',
				desc: '官方 API 的直接封装，不需要实例，字符串或对象入参',
				code: `import { toast } from '@/uni_modules/xq-ui'\ntoast('已复制')\ntoast({ title: '失败', icon: 'error' })`,
				run: () => {
					toast('toast() 函数版：轻提示')
					setTimeout(() => toast({ title: 'icon: error', icon: 'error' }), 1600)
					return 'toast("已复制") / toast({ icon: "error" }) 已触发'
				},
			},
			{
				title: 'type2icon 主题转图标',
				desc: '主题类型映射为官方 toast 图标名',
				code: `type2icon('primary') // 'success'\ntype2icon('error')    // 'error'\ntype2icon('loading')  // 'loading'`,
				run: () =>
					`primary → ${type2icon('primary')} / error → ${type2icon('error')} / warning → ${type2icon('warning')} / loading → ${type2icon('loading')}`,
			},
		],
	},
	useModal: {
		name: 'useModal 对话框',
		summary: 'Modal 的函数式调用：有 <xq-modal global /> 实例走事件总线，没有则回退 uni.showModal；confirmAsync 返回 Promise<boolean>，方便在 async 流程里等待用户选择。',
		signature: 'useModal() → { show, confirm, close, clearLoading, confirmAsync, alertAsync }',
		importLine: "import { useModal } from '@/uni_modules/xq-ui'",
		params: [],
		returns: 'modal 控制器：show（仅确认）、confirm（确认+取消）、confirmAsync / alertAsync（Promise 版）、close、clearLoading',
		cases: [
			{
				title: 'show 仅确认',
				desc: 'show 默认只展示确认按钮，alert 为其强制版别名',
				code: `const modal = useModal()\nmodal.show({ title: '提示', content: '提交成功' })`,
				run: () => {
					const modal = useModal()
					modal.show({ title: '提示', content: '提交成功' })
					return 'modal.show 已触发（仅确认按钮）'
				},
			},
			{
				title: 'confirmAsync 等待结果',
				desc: 'Promise 返回 true / false，点击对话框按钮后输出结果',
				code: `const ok = await modal.confirmAsync({\n  title: '删除',\n  content: '确定删除这条记录吗？',\n})\n// ok: boolean`,
				run: () => {
					const modal = useModal()
					return modal
						.confirmAsync({ title: '删除', content: '确定删除这条演示记录吗？', confirmText: '删除', cancelText: '取消' })
						.then((ok) => `你选择了：${ok ? '删除（true）' : '取消（false）'}`)
				},
			},
		],
	},
	useTheme: {
		name: 'useTheme 主题',
		summary: '读取与切换主题：currentTheme / isDark 响应式引用、setTheme 切主题、toggleDarkMode 切暗黑模式、setThemeColor 动态改主题色。完整交互见"设置"页。',
		signature: 'useTheme() → { currentTheme, themes, isDark, rootClass, setTheme, setDarkMode, toggleDarkMode, setThemeColor, … }',
		importLine: "import { useTheme } from '@/uni_modules/xq-ui'",
		params: [],
		returns: '主题控制器：响应式引用（currentTheme / themes / isDark / cssVars / rootClass）+ 操作方法（setTheme / setDarkMode / toggleDarkMode / setThemeColor 等）',
		cases: [
			{
				title: '读取当前主题',
				desc: '主题名与暗黑状态',
				code: `const theme = useTheme()\ntheme.currentTheme.value?.name\ntheme.isDark.value`,
				run: () => {
					const theme = useTheme()
					return `currentTheme = ${theme.currentTheme.value?.name ?? '默认'} / isDark = ${theme.isDark.value}`
				},
			},
			{
				title: '可用主题列表',
				desc: '列出所有已注册主题',
				code: `useTheme().themes.value.map(t => t.name)`,
				run: () => {
					const theme = useTheme()
					const names = (theme.themes.value as Array<{ name?: string }>).map((t) => t.name).join('、')
					return `可用主题：${names || '默认'}`
				},
			},
			{
				title: '切换暗黑模式',
				desc: 'toggleDarkMode 在亮 / 暗间切换，整页样式随之变化',
				code: `const theme = useTheme()\ntheme.toggleDarkMode()`,
				run: () => {
					const theme = useTheme()
					theme.toggleDarkMode()
					return `已切换暗黑模式，当前 isDark = ${theme.isDark.value}`
				},
			},
			{
				title: '微信小程序 tabBar 图标随主题染色',
				desc: '原生 tabBar 图标是烤色 PNG，CSS 换不了色。H5 自动 DOM 染色；小程序端需在 App.uvue 的 onLaunch 注册图标清单（运行时读不到 pages.json），之后主题 / 暗黑切换图标自动跟随（离屏 canvas 染色 + setTabBarItem 换图）',
				code: `// App.uvue（#ifdef MP-WEIXIN）\nimport { registerTabBarIcons, useTheme } from '@/uni_modules/xq-ui'\nonLaunch(() => {\n  const vars = useTheme().cssVars.value\n  registerTabBarIcons([\n    { pagePath: 'pages/example/components', iconPath: 'static/tab/components.png', selectedIconPath: 'static/tab/components-active.png' },\n  ], {\n    primary: vars['--xq-color-primary'] || '#4080ff',\n    tips: vars['--xq-text-color-tips'] || '#909399',\n  })\n})`,
				run: () => {
					const theme = useTheme()
					const vars = theme.cssVars.value as Record<string, string>
					return `primary = ${vars['--xq-color-primary'] || '#4080ff'} / tips = ${vars['--xq-text-color-tips'] || '#909399'}，小程序端按这两个色染 tabBar 图标`
				},
			},
		],
	},
	useCountDown: {
		name: 'useCountDown 倒计时',
		summary: '响应式倒计时 composable：current / formatted 直接绑定视图，start / pause / reset 控制，支持 onChange / onFinish 回调。',
		signature: 'useCountDown({ seconds, interval?, onChange?, onFinish? })',
		importLine: "import { useCountDown } from '@/uni_modules/xq-ui'",
		params: [
			{ name: 'seconds', type: 'number', defaultValue: '-', desc: '倒计时总秒数' },
			{ name: 'interval', type: 'number', defaultValue: '1000', desc: 'tick 间隔（毫秒）' },
			{ name: 'onChange', type: '(current: number) => void', defaultValue: '-', desc: '每次变化的回调' },
			{ name: 'onFinish', type: '() => void', defaultValue: '-', desc: '倒计时结束回调' },
		],
		returns: '{ current, isRunning, days, hours, minutes, seconds, formatted, start, pause, reset }',
		cases: [
			{
				title: 'start / pause / reset',
				desc: '下方按钮与数字实时联动',
				code: `const cd = useCountDown({ seconds: 10 })\ncd.start()\ncd.pause()\ncd.reset(65)`,
				run: () => {
					countdownCtl.reset(10)
					countdownCtl.start()
					return '10 秒倒计时已启动，看上方实时数字'
				},
			},
			{
				title: 'formatted 格式化输出',
				desc: '小时:分钟:秒，跨天自动带天数段',
				code: `cd.formatted.value // '00:00:09'\ncd.reset(90000)    // '01:01:00' 起格式化`,
				run: () => {
					countdownCtl.reset(3661)
					countdownCtl.start()
					return `3661 秒（1小时01分）格式化为：${countdownCtl.formatted.value}`
				},
			},
		],
	},
	useRouter: {
		name: 'useRouter 路由',
		summary: '路由跳转 hook：统一 navigateTo / redirectTo / switchTab / reLaunch / back，参数自动序列化拼接，支持全局拦截器。',
		signature: 'useRouter() → { route, to, redirect, tab, reLaunch, back, setConfig, getConfig, setInterceptor }',
		importLine: "import { useRouter } from '@/uni_modules/xq-ui'",
		params: [],
		returns: '路由控制器；快捷方法 to / redirect / tab / reLaunch / back 都支持 (url, params) 签名',
		cases: [
			{
				title: '携带参数跳转',
				desc: 'params 自动 encodeURIComponent 拼到 url；目标页在 onLoad(options) 里读取',
				code: `const router = useRouter()\nrouter.to('/pages/library/queryParams', { from: 'useRouter' })`,
				run: () => {
					const router = useRouter()
					router.to('/pages/library/queryParams', { from: 'useRouter', t: Date.now() })
					return '已跳转到 queryParams 页，地址栏可看到参数'
				},
			},
			{
				title: 'route 完整配置',
				desc: 'route({ url, type, params }) 支持全部跳转类型',
				code: `route({\n  url: '/pages/example/js',\n  type: 'navigateTo',\n  params: { back: 1 },\n})`,
				run: () => {
					route({ url: '/pages/example/js', type: 'navigateTo' })
					return 'route() 已跳回工具首页'
				},
			},
		],
	},
	useRect: {
		name: 'useRect 元素位置',
		summary: 'getRect 的响应式版本：rect 以 ref 持有查询结果，可直接绑定视图；组件卸载前查询自动限定在当前组件实例内。',
		signature: 'useRect(selector?, all?) → { rect, getRect, refresh }',
		importLine: "import { useRect } from '@/uni_modules/xq-ui'",
		params: [
			{ name: 'selector', type: 'string | null', defaultValue: 'null', desc: '默认选择器，getRect 时不传即用它' },
			{ name: 'all', type: 'boolean', defaultValue: 'false', desc: 'true 时 selectAll，rect 为数组' },
		],
		returns: '{ rect: Ref<XqRect | XqRect[] | null>, getRect(realSelector?, delay?), refresh(selector2?, delay?) }',
		cases: [
			{
				title: 'getRect 查询',
				desc: '查询下方演示盒子并输出宽高（本页由组件在 setup 中创建）',
				code: `const { rect, getRect } = useRect('#util-rect-box')\nawait getRect()\n// rect.value.width`,
				run: () =>
					rectCtl.getRect().then((rect) => {
						const r = rect as { width?: number; height?: number; top?: number } | null
						return r ? `width=${r.width} height=${r.height} top=${r.top}` : '未找到节点'
					}),
			},
			{
				title: 'rect 响应式值',
				desc: 'getRect 后 rect.value 同步更新',
				code: `await getRect()\nrect.value // XqRect`,
				run: () =>
					rectCtl.getRect().then(() => `rect.value = ${rectCtl.rect.value ? JSON.stringify(rectCtl.rect.value) : 'null'}`),
			},
		],
	},
	useDebounce: {
		name: 'useDebounce 防抖 composable',
		summary: 'debounce 的 composable 版本：组件卸载时自动 cancel，不用手动清理。useThrottle 同理。',
		signature: 'useDebounce(fn, delay?, immediate?) → Fn & { cancel }',
		importLine: "import { useDebounce, useThrottle } from '@/uni_modules/xq-ui'",
		params: [
			{ name: 'fn', type: 'Function', defaultValue: '-', desc: '需要防抖的函数' },
			{ name: 'delay', type: 'number', defaultValue: '300', desc: '防抖间隔（毫秒）' },
			{ name: 'immediate', type: 'boolean', defaultValue: 'false', desc: 'true 时首次立即执行' },
		],
		returns: '包装后的函数（组件卸载自动 cancel）',
		cases: [
			{
				title: '基础防抖',
				desc: '连续触发只执行最后一次',
				code: `const onSearch = useDebounce((kw) => {\n  // 请求搜索接口\n}, 300)`,
				run: () => {
					let n = 0
					const onSearch = useDebounce(() => { n += 1 }, 100)
					onSearch(); onSearch(); onSearch()
					return new Promise((resolve) => setTimeout(() => resolve(`触发 3 次，100ms 后执行 ${n} 次`), 200))
				},
			},
			{
				title: '搜索输入模拟',
				desc: '模拟输入 "xq-ui" 每个字符触发一次，停止 200ms 后只发 1 次"请求"',
				code: `const req = useDebounce((kw) => send(kw), 200)\n'xq-ui'.split('').forEach(c => req(c))`,
				run: () => {
					const sent: string[] = []
					const req = useDebounce((kw: string) => { sent.push(kw) }, 200)
					'xq-ui'.split('').forEach((c) => req(c))
					return new Promise((resolve) => setTimeout(() => resolve(`模拟输入 5 个字符，实际发送请求 ${sent.length} 次`), 300))
				},
			},
			{
				title: 'useThrottle 对照',
				desc: '节流版：间隔内第一次生效',
				code: `const onScroll = useThrottle(() => {}, 200)`,
				run: () => {
					let n = 0
					const onScroll = useThrottle(() => { n += 1 }, 150)
					onScroll(); onScroll(); onScroll()
					return new Promise((resolve) => setTimeout(() => resolve(`触发 3 次（delay=150），执行 ${n} 次`), 250))
				},
			},
		],
	},
	/** 以下条目不在 demo-utils 列表中，但页面存在（color 页同时展示 colorGradient） */
	color: {
		name: 'color 主题色工具',
		summary: '主题色名与色值的解析读写：resolveThemeColor 输出 CSS 变量引用（样式用）、getColor 读当前实际色值（canvas / 原生组件用）、setColor 运行时改色（不持久化）。',
		signature: 'resolveThemeColor(name) / getColor(name) / setColor(name, value) / getUnit()',
		importLine: "import { resolveThemeColor, getColor, setColor, getUnit } from '@/uni_modules/xq-ui'",
		params: [
			{ name: 'name', type: 'ColorType | string', defaultValue: '-', desc: "主题色名：primary / success / warning / error / info，或任意色值" },
			{ name: 'value', type: 'string', defaultValue: '-', desc: '仅 setColor 使用，要写入的色值' },
		],
		returns: 'resolveThemeColor 返回 CSS 变量引用字符串；getColor 返回当前主题的实际色值；getUnit 返回全局单位配置',
		cases: [
			{
				title: '主题色解析',
				desc: '色名 → CSS 变量引用，适合绑定 style',
				code: `resolveThemeColor('primary')\n// 'var(--xq-color-primary, #4080ff)'`,
				run: () => resolveThemeColor('primary'),
			},
			{
				title: '读取实际色值',
				desc: '给 canvas / 原生组件用，返回具体色值',
				code: `getColor('success') // '#5ac725'`,
				run: () => `getColor('success') = ${getColor('success')} / getColor('error') = ${getColor('error')}`,
			},
			{
				title: '全局单位',
				desc: 'getUnit 读取 config.unit（addUnit 的默认单位）',
				code: `getUnit() // 'px'`,
				run: () => `getUnit() = ${getUnit()}`,
			},
			{
				title: 'useColor 响应式色板',
				desc: 'color 为 computed，主题 / 暗黑切换后色板整体联动',
				code: `const { color, getColor } = useColor()\ncolor.value.primary\ngetColor('primary').value`,
				run: () => {
					const { color, getColor } = useColor()
					const primary = getColor('primary').value
					return `color.value.primary = ${color.value.primary} / getColor('primary').value = ${primary}`
				},
			},
		],
	},
	useEmitter: {
		name: 'useEmitter 派发广播',
		summary: '组件间派发 / 广播：dispatch 沿父链查找指定 name 的组件并调用其 expose 方法（或 emit 事件）；broadcast 向下递归广播（仅 VDOM 端）。',
		signature: "useEmitter() → { dispatch(componentName, eventName, ...params), broadcast(...) }",
		importLine: "import { useEmitter, mitt } from '@/uni_modules/xq-ui'",
		params: [],
		returns: '{ dispatch, broadcast }；与 mitt 的区别：useEmitter 面向组件父子链，mitt 面向任意全局事件总线',
		cases: [
			{
				title: 'mitt 全局事件总线',
				desc: 'on / emit / off，跨页面任意位置通信',
				code: `import { mitt } from '@/uni_modules/xq-ui'\nconst bus = mitt()\nbus.on('ping', (v) => ...)\nbus.emit('ping', 'xq')`,
				run: () => {
					const bus = mitt()
					let received = ''
					const off = bus.on('demo-ping', (v: unknown) => {
						received = String(v)
					})
					bus.emit('demo-ping', 'hello-xq')
					off()
					return `mitt 收到：${received}`
				},
			},
			{
				title: 'dispatch 父链派发',
				desc: '本页外层是 demo-page / demo-section 组件链，dispatch 会向上查找并调用其 expose 方法',
				code: `const { dispatch } = useEmitter()\ndispatch('demo-page', 'some-method', value)`,
				run: () => {
					const { dispatch } = useEmitter()
					const { broadcast } = useEmitter()
					return `dispatch / broadcast 就绪（命中父链才生效）：dispatch=${typeof dispatch} broadcast=${typeof broadcast}`
				},
			},
		],
	},
	useWindowInfo: {
		name: 'useWindowInfo 窗口信息',
		summary: '窗口 / 安全区信息 composable：windowWidth、statusBarHeight、pixelRatio 响应式可绑定视图；useSafeArea 提供安全区 insets。',
		signature: 'useWindowInfo() / useSafeArea()',
		importLine: "import { useWindowInfo, useSafeArea } from '@/uni_modules/xq-ui'",
		params: [],
		returns: 'useWindowInfo → { windowInfo, windowWidth, windowHeight, statusBarHeight, pixelRatio, refresh }；useSafeArea → { insets, top, bottom, left, right, refresh }',
		cases: [
			{
				title: '窗口信息',
				desc: '宽高、状态栏高度、像素比',
				code: `const info = useWindowInfo()\ninfo.windowWidth.value\ninfo.statusBarHeight.value`,
				run: () => {
					const info = useWindowInfo()
					return `windowWidth=${info.windowWidth.value} windowHeight=${info.windowHeight.value} statusBarHeight=${info.statusBarHeight.value} pixelRatio=${info.pixelRatio.value}`
				},
			},
			{
				title: '安全区',
				desc: '刘海屏 / 底部横条的避让距离',
				code: `const safe = useSafeArea()\nsafe.top.value\nsafe.bottom.value`,
				run: () => {
					const safe = useSafeArea()
					return `insets: top=${safe.top.value} bottom=${safe.bottom.value} left=${safe.left.value} right=${safe.right.value}`
				},
			},
		],
	},
	useLocale: {
		name: 'useLocale 内置文案',
		summary: '组件库自身的 i18n（与演示应用的 vue-i18n 相互独立）：t() 读内置文案，setLocale 切换 zh-CN / en-US 并持久化，modal、picker 等组件内置按钮文案随之联动。',
		signature: "useLocale(namespace?) → { t, currentLocale, locales, setLocale, getLocales, getCurrentLocale }",
		importLine: "import { useLocale, setLocale } from '@/uni_modules/xq-ui'",
		params: [
			{ name: 'namespace', type: 'string | undefined', defaultValue: 'undefined', desc: "文案命名空间，如 'xqModal'，之后 t('confirmText') 自动拼前缀" },
		],
		returns: '{ t(key, replacements?, localeName?), currentLocale, locales, setLocale(name), getLocales(), getCurrentLocale() }',
		cases: [
			{
				title: '当前语言与可用语言',
				desc: '内置 zh-CN / en-US 两套文案',
				code: `const loc = useLocale()\nloc.currentLocale.value?.name\nloc.locales.value.map(l => l.name)`,
				run: () => {
					const loc = useLocale()
					const names = (loc.locales.value as Array<{ name?: string }>).map((l) => l.name).join('、')
					return `当前：${loc.currentLocale.value?.name ?? '-'} / 可用：${names || '-'}`
				},
			},
			{
				title: '翻译内置文案',
				desc: '带命名空间读取，modal 确认按钮等',
				code: `const { t } = useLocale('xqModal')\nt('confirmText') // '确认'\nt('cancelText')  // '取消'`,
				run: () => {
					const { t } = useLocale('xqModal')
					return `xqModal.confirmText = ${t('confirmText')} / xqModal.cancelText = ${t('cancelText')}`
				},
			},
			{
				title: '切换语言',
				desc: "setLocale('en-US') 后内置文案切英文，再切回 zh-CN",
				code: `setLocale('en-US')\nuseLocale('xqModal').t('confirmText') // 'Confirm'\nsetLocale('zh-CN')`,
				run: () => {
					setLocale('en-US')
					const en = useLocale('xqModal').t('confirmText')
					setLocale('zh-CN')
					const zh = useLocale('xqModal').t('confirmText')
					return `en-US → ${en} / zh-CN → ${zh}（已切回中文）`
				},
			},
		],
	},
}

/** 倒计时联动控制器：由 demo-util-doc 注入，useCountDown 页面的用例直接调用 */
export const countdownCtl = {
	reset: (_seconds: number) => {},
	start: () => {},
	formatted: { value: '00:00:00' } as { value: string },
}

/**
 * useRect 联动控制器：由 demo-util-doc 在 setup 中创建 useRect 后注入。
 * useRect / getRect 页面的用例通过它查询，保证在组件实例上下文内执行。
 */
export const rectCtl: {
	rect: { value: unknown }
	getRect: () => Promise<unknown>
} = {
	rect: { value: null },
	getRect: () => Promise.resolve(null),
}
