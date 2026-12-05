/**
 * 沿父链查找指定 name 的组件。
 * 蒸汽模式下 `instance.parent` 可用，所以这里能工作。
 */
import { getCurrentInstance, type ComponentInternalInstance } from 'vue'

function instName(inst: ComponentInternalInstance | null | undefined): string {
	if (!inst) return ''
	const t = inst.type as unknown as { name?: string; __name?: string }
	return t.name || t.__name || ''
}

/**
 * 获取父组件的指定 prop 值。
 * @param parentName 父组件 name
 * @param propName 属性名
 */
export function getParent(parentName: string, propName?: string): unknown {
	const instance = getCurrentInstance() as ComponentInternalInstance | null
	let parent = instance ? (instance.parent as ComponentInternalInstance | null) : null
	while (parent) {
		if (parentName === instName(parent)) {
			const props = parent.props as Record<string, unknown>
			if (propName) return props[propName]
			return props
		}
		parent = parent.parent as ComponentInternalInstance | null
	}
	return propName ? undefined : {}
}

/** 获取整个父组件实例 */
export function $parent(parentName?: string): ComponentInternalInstance | null {
	const instance = getCurrentInstance() as ComponentInternalInstance | null
	let parent = instance ? (instance.parent as ComponentInternalInstance | null) : null
	while (parent) {
		if (!parentName || parentName === instName(parent)) return parent
		parent = parent.parent as ComponentInternalInstance | null
	}
	return null
}

export default getParent
