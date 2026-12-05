/**
 * 组件间派发 / 广播（沿父子链查找指定 name 的组件）。
 *
 * ```ts
 * const { dispatch, broadcast } = useEmitter()
 * dispatch('xq-form', 'validate', value)
 * ```
 */
import { getCurrentInstance, type ComponentInternalInstance } from 'vue'

function toCamel(str: string): string {
	return str.replace(/-([a-z])/g, (g) => g[1].toUpperCase())
}

function findParent(instance: ComponentInternalInstance | null, name: string): ComponentInternalInstance | null {
	let parent = instance ? (instance.parent as ComponentInternalInstance | null) : null
	while (parent) {
		const parentName = (parent.type as unknown as { name?: string; __name?: string }).name || (parent.type as unknown as { __name?: string }).__name
		if (parentName === name) return parent
		parent = parent.parent as ComponentInternalInstance | null
	}
	return null
}

/** 组件实例上 expose 的方法表（签名未知，由运行时决定） */
type ExposedHandlers = Record<string, (...args: unknown[]) => void>

export function useEmitter() {
	const instance = getCurrentInstance()

	/** 向上查找父组件并派发事件 */
	function dispatch(componentName: string, eventName: string, ...params: unknown[]) {
		const parent = findParent(instance as ComponentInternalInstance | null, componentName)
		if (!parent) return
		const exposed = parent.exposed as ExposedHandlers | null
		// 优先调用父组件 expose 的方法，其次 emit 事件
		const handler = exposed?.[toCamel(eventName)] ?? exposed?.[eventName]
		if (typeof handler === 'function') {
			handler(...params)
			return
		}
		;(parent.emit as ((e: string, ...a: unknown[]) => void) | undefined)?.(eventName, ...params)
	}

	/** 向下递归查找子组件并广播事件（仅 VDOM 端可用；蒸汽模式无 subTree 结构，静默跳过） */
	function broadcast(componentName: string, eventName: string, ...params: unknown[]) {
		// #ifndef APP
		const traverse = (inst: ComponentInternalInstance) => {
			const subTree = (inst.subTree as unknown as { children?: unknown[] } | null)?.children || []
			const children = Array.isArray(subTree) ? subTree : [subTree]
			children.forEach((vnodeUnknown) => {
				const vnode = vnodeUnknown as { component?: ComponentInternalInstance }
				const child = vnode?.component
				if (!child) return
				const childName = (child.type as unknown as { name?: string; __name?: string }).name || (child.type as unknown as { __name?: string }).__name
				if (childName === componentName) {
					const exposed = child.exposed as ExposedHandlers | null
					const handler = exposed?.[toCamel(eventName)] ?? exposed?.[eventName]
					if (typeof handler === 'function') {
						handler(...params)
					} else {
						;(child.emit as ((e: string, ...a: unknown[]) => void) | undefined)?.(eventName, ...params)
					}
				} else {
					traverse(child)
				}
			})
		}
		if (instance) traverse(instance as ComponentInternalInstance)
		// #endif
	}

	return { dispatch, broadcast }
}

export default useEmitter
