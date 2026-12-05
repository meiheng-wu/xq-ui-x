/**
 * 通过 name 路径批量 / 单项赋值对象（常用于 Pinia store）的小工具。
 *
 * @example
 * setStoreValue(userStore, { name: 'profile.avatar', value: 'xxx.png' })
 * getStoreValue(userStore, 'profile.avatar')
 */

export function setStoreValue<T extends object>(store: T, params: { name: string; value: unknown }): void {
	const nameArr = params.name.split('.')
	let obj: Record<string, unknown> = store as Record<string, unknown>
	if (nameArr.length >= 2) {
		for (let i = 0; i < nameArr.length - 1; i++) {
			if (!(nameArr[i] in obj) || typeof obj[nameArr[i]] !== 'object' || obj[nameArr[i]] === null) {
				obj[nameArr[i]] = {}
			}
			obj = obj[nameArr[i]] as Record<string, unknown>
		}
		obj[nameArr[nameArr.length - 1]] = params.value
	} else {
		obj[params.name] = params.value
	}
}

export function setStoreValues<T extends object>(store: T, values: Array<{ name: string; value: unknown }>): void {
	values.forEach((item) => setStoreValue(store, item))
}

export function getStoreValue<T>(store: T, path: string): unknown {
	let obj: unknown = store
	const nameArr = path.split('.')
	for (let i = 0; i < nameArr.length; i++) {
		if (obj == null) return undefined
		obj = (obj as Record<string, unknown>)[nameArr[i]]
	}
	return obj
}

export function resetStore<T extends object>(store: T, initial: Partial<T>): void {
	Object.keys(initial).forEach((key) => {
		;(store as Record<string, unknown>)[key] = (initial as Record<string, unknown>)[key]
	})
}

export default { setStoreValue, setStoreValues, getStoreValue, resetStore }
