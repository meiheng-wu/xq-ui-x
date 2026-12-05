/**
 * 父子组件关系 hook（表单 ↔ 表单项、 radio-group ↔ radio 等需要它）。
 *
 * 设计：蒸汽模式下不能保证 `instance.proxy` 可挂任意属性，所以关系表存在模块级 Map：
 *   parentContexts: Map<parentUid, ParentContext>
 *   childRegisters: Map<parentName, Set<ChildContext>>
 * 子组件通过 `findParent` 沿 `instance.parent` 向上找到目标 name 的父实例，
 * 再按 uid 取上下文注册自己；父组件卸载时清理。
 *
 * ```ts
 * // 父
 * const { children, broadcast } = useParent('xq-radio-group')
 * // 子
 * const { parent, emitToParent } = useChildren('xq-radio', 'xq-radio-group')
 * ```
 */
import { computed, getCurrentInstance, onMounted, onUnmounted, reactive, type ComponentInternalInstance } from 'vue'

export interface ChildContext {
	id: string
	name: string
	getChildIndex: () => number
	emitToParent: (event: string, data?: unknown) => void
	getParentExposed: () => Record<string, unknown>
	getInstance: () => ComponentInternalInstance | null
	getExposed: () => Record<string, unknown>
}

export interface ParentContext {
	name: string
	children: ChildContext[]
	addChild: (child: ChildContext) => void
	removeChild: (childId: string) => void
	broadcast: (event: string, data?: unknown) => void
	getExposed: () => Record<string, unknown>
	getInstance: () => ComponentInternalInstance | null
}

const parentContexts = new Map<number, ParentContext>()
let uidSeed = 0

function uid(): string {
	uidSeed += 1
	return `${Date.now().toString(36)}${uidSeed.toString(36)}${Math.random().toString(36).slice(2, 6)}`
}

function instName(inst: ComponentInternalInstance | null | undefined): string {
	if (!inst) return ''
	const t = inst.type as unknown as { name?: string; __name?: string }
	return t.name || t.__name || ''
}

function findParentInstance(name: string, instance: ComponentInternalInstance | null): ComponentInternalInstance | null {
	let cur = instance ? (instance.parent as ComponentInternalInstance | null) : null
	while (cur) {
		if (instName(cur) === name) return cur
		cur = cur.parent as ComponentInternalInstance | null
	}
	return cur
}

/** 父组件 hook */
export function useParent(componentName?: string) {
	const current = getCurrentInstance() as ComponentInternalInstance | null
	if (!current) {
		throw new Error('[xq-ui] useParent must be called within setup')
	}
	const instance: ComponentInternalInstance = current
	const name = componentName || instName(instance)
	const children = reactive<ChildContext[]>([]) as ChildContext[]

	const context: ParentContext = {
		name,
		children,
		addChild(child) {
			if (children.some((c) => c.id === child.id)) return
			children.push(child)
		},
		removeChild(childId) {
			const idx = children.findIndex((c) => c.id === childId)
			if (idx > -1) children.splice(idx, 1)
		},
		broadcast(event, data) {
			children.forEach((child) => {
				const exposed = child.getExposed()
				const fn = exposed?.[event]
				if (typeof fn === 'function') {
					try {
						fn(data)
					} catch (e) {
						console.error('[xq-ui] broadcast error:', e)
					}
				}
			})
		},
		getExposed: () => (instance.exposed as Record<string, unknown>) || {},
		getInstance: () => instance,
	}

	parentContexts.set(instance.uid, context)

	onUnmounted(() => {
		parentContexts.delete(instance.uid)
	})

	const getChildren = (): ChildContext[] => children.slice()

	return {
		parentName: name,
		children,
		broadcast: context.broadcast,
		getChildren,
		getChildExposed: (childId: string) => children.find((c) => c.id === childId)?.getExposed() || {},
		getChildrenExposed: () => children.map((c) => ({ id: c.id, name: c.name, exposed: c.getExposed() })),
		getExposed: context.getExposed,
		getInstance: context.getInstance,
	}
}

/** 子组件 hook */
export function useChildren(componentName?: string, parentName?: string) {
	const current = getCurrentInstance() as ComponentInternalInstance | null
	if (!current) {
		throw new Error('[xq-ui] useChildren must be called within setup')
	}
	const instance: ComponentInternalInstance = current
	const name = componentName || instName(instance)
	const id = uid()
	const parentRef = reactive<{ value: ParentContext | null }>({ value: null }) as { value: ParentContext | null }
	let parentInstance: ComponentInternalInstance | null = null

	const getExposed = (): Record<string, unknown> => (instance.exposed as Record<string, unknown>) || {}
	const getParentExposed = (): Record<string, unknown> => (parentRef.value ? parentRef.value.getExposed() : {})

	const childContext: ChildContext = {
		id,
		name: name || 'anonymous',
		getChildIndex: () => {
			if (!parentRef.value) return -1
			return parentRef.value.children.findIndex((c) => c.id === id)
		},
		emitToParent: (event, data) => {
			const exposed = getParentExposed()
			const fn = exposed?.[event]
			if (typeof fn === 'function') {
				try {
					fn(data, id, name)
				} catch (e) {
					console.error('[xq-ui] emitToParent error:', e)
				}
			}
		},
		getParentExposed,
		getInstance: () => instance,
		getExposed,
	}

	function linkParent(): boolean {
		// 优先按名字找
		parentInstance = parentName ? findParentInstance(parentName, instance) : null
		if (!parentInstance) {
			// 没指定名字：沿父链找第一个注册了上下文的祖先
			let cur = instance.parent as ComponentInternalInstance | null
			while (cur) {
				if (parentContexts.has(cur.uid)) {
					parentInstance = cur
					break
				}
				cur = cur.parent as ComponentInternalInstance | null
			}
		}
		if (parentInstance && parentContexts.has(parentInstance.uid)) {
			parentRef.value = parentContexts.get(parentInstance.uid)!
			parentRef.value.addChild(childContext)
			return true
		}
		return false
	}

	// 父组件可能晚一帧注册，子组件先于父组件 onMounted 时再试一次
	let mounted = false

	onMounted(() => {
		mounted = true
		if (!linkParent()) {
			setTimeout(() => {
				if (mounted) linkParent()
			}, 50)
		}
	})

	onUnmounted(() => {
		mounted = false
		parentRef.value?.removeChild(id)
	})

	return {
		childId: id,
		childName: name || 'anonymous',
		childIndex: computed(() => childContext.getChildIndex()),
		parent: parentRef,
		emitToParent: childContext.emitToParent,
		getParentExposed,
		getExposed,
	}
}

/** 是否存在指定名字的父组件 */
export function hasParent(parentName?: string): boolean {
	const instance = getCurrentInstance() as ComponentInternalInstance | null
	if (!instance) return false
	if (parentName) return findParentInstance(parentName, instance) !== null
	let cur = instance.parent as ComponentInternalInstance | null
	while (cur) {
		if (parentContexts.has(cur.uid)) return true
		cur = cur.parent as ComponentInternalInstance | null
	}
	return false
}

export default { useParent, useChildren, hasParent }
