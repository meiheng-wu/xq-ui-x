/**
 * 按路径读写对象属性（支持 `a.b.0` / `['a','b','0']` 形式）。
 *
 * 蒸汽模式下不能用 `any` 做动态索引的隐式推断，这里统一收口成 `Record<string, any>`，
 * 数组下标按字符串 key 处理（JS 语义天然支持 `arr['0']`）。
 *
 * 类型说明（有意的 any 例外）：路径解析器要在**任意嵌套对象**上做动态读写，
 * `Record<string, unknown>` 会让每一次下钻都需断言、且在蒸汽模式下触发编译器的动态索引限制；
 * 因此容器类型保留 `Record<string, any>`。对外导出语义化别名 `XqPathContainer` / `XqPathValue`，
 * 业务方接入时使用别名即可，不直接接触 any。
 */

/** 路径容器：任意嵌套的可索引对象（见文件头说明，为有意的 any 例外） */
export type XqPathContainer = Record<string, any>

/** 路径取值结果：任意类型 */
export type XqPathValue = any

/** 把 `string | string[]` 形式的 prop 归一为字符串路径：`['a','b']` → `'a.b'` */
export function normalizePropPath(prop: string | string[]): string {
	if (Array.isArray(prop)) return prop.join('.')
	return prop
}

/** 把路径拆成段：`a.b.0` → ['a','b','0']；空段自动丢弃 */
export function splitPropPath(path: string): string[] {
	return path
		.split('.')
		.map((s) => s.trim())
		.filter((s) => s !== '')
}

export interface PropPathResult {
	/** 最后一段的 key */
	key: string
	/** 最后一段所在的容器（可能是 undefined：路径中间断了） */
	parent: XqPathContainer | undefined
	/** 当前值 */
	value: XqPathValue
	/** 是否完整可达 */
	reachable: boolean
}

/** 解析路径，返回容器 / key / 值。只读，不做任何写操作。 */
export function getPropByPath(obj: XqPathContainer | null | undefined, path: string): PropPathResult {
	const segments = splitPropPath(path)
	if (obj === null || obj === undefined || segments.length === 0) {
		return { key: '', parent: undefined, value: undefined, reachable: false }
	}
	let current: XqPathValue = obj
	for (let i = 0; i < segments.length - 1; i += 1) {
		if (current === null || current === undefined) {
			return { key: segments[segments.length - 1], parent: undefined, value: undefined, reachable: false }
		}
		current = (current as XqPathContainer)[segments[i]]
	}
	if (current === null || current === undefined || typeof current !== 'object') {
		return { key: segments[segments.length - 1], parent: undefined, value: undefined, reachable: false }
	}
	const key = segments[segments.length - 1]
	const parent = current as XqPathContainer
	return { key, parent, value: parent[key], reachable: true }
}

/** 按路径取值；不可达时返回 undefined */
export function getValueByPath(obj: XqPathContainer | null | undefined, path: string): XqPathValue {
	return getPropByPath(obj, path).value
}

/**
 * 按路径写值。
 * 中间段不存在时是否自动创建对象由 `createMissing` 决定（reset 场景只写已存在的路径，不创建）。
 */
export function setValueByPath(obj: XqPathContainer, path: string, value: XqPathValue, createMissing: boolean = false): boolean {
	const segments = splitPropPath(path)
	if (segments.length === 0) return false
	let current: XqPathContainer = obj
	for (let i = 0; i < segments.length - 1; i += 1) {
		const seg = segments[i]
		let next = current[seg]
		if (next === null || next === undefined || typeof next !== 'object') {
			if (!createMissing) return false
			next = {}
			current[seg] = next
		}
		current = next as XqPathContainer
	}
	current[segments[segments.length - 1]] = value
	return true
}
