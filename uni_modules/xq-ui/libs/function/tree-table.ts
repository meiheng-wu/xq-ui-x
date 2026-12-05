/**
 * 树形表格（xq-tree-table / xq-table-plus tree 模式）共享纯函数。
 *
 * 设计要点（对齐 docs/PLAN-table-tree-data.md）：
 * - 树形数据用「展平」实现：行结构仍是平铺列表，不触碰表格布局骨架；
 * - RowMeta 内部包装，不污染源数据（同 selection 不写回 props.data 的既有决策）；
 * - 不使用 Set / Map（响应式数组 + Record，蒸汽模式安全，与库内 xq-table-plus 一致）；
 * - 纯函数无副作用，供单元测试直接验证（tests/unit/xq-tree-table.spec.ts）。
 */
import type { XqTableRow } from '../../components/xq-table/types'

/** 树形行元数据（内部包装，组件渲染与状态计算均基于它） */
export interface XqTreeRowMeta {
	/** 原始行数据（引用，不复制） */
	row: XqTableRow
	/** 行键：rowKey 字段值或路径索引键 */
	key: string
	/** 层级，根为 0 */
	level: number
	/** 父行键，根为空串 */
	parentKey: string
	/** 是否叶子（无子节点且非懒加载待加载） */
	leaf: boolean
	/** 懒加载待加载（lazy 且声明 hasChildren 且未加载） */
	pending: boolean
	/** 子节点元数据（data 内 children 或懒加载结果） */
	children: XqTreeRowMeta[]
}

/** buildTreeMetas 选项 */
export interface XqTreeBuildOptions {
	/** 子节点字段名 */
	childrenKey: string
	/** 「有子节点待加载」标记字段名 */
	hasChildrenKey: string
	/** 行键生成：rowKey 字段值或路径索引键 */
	keyOf: (row: XqTableRow, parentKey: string, index: number) => string
	/** 是否懒加载模式 */
	lazy: boolean
	/** 已加载的行键集合 */
	loadedKeys: string[]
	/** 懒加载结果（行键 → 子节点数组），已加载节点的 children 优先取这里 */
	lazyChildrenMap?: Record<string, XqTableRow[]>
}

/**
 * 递归构建行元数据树。
 * children 字段为 null / undefined / 非数组时兜底为空数组（UTS 空值惯例）。
 */
export function buildTreeMetas(rows: XqTableRow[], options: XqTreeBuildOptions, level = 0, parentKey = ''): XqTreeRowMeta[] {
	const metas: XqTreeRowMeta[] = []
	rows.forEach((row, i) => {
		const key = options.keyOf(row, parentKey, i)
		let rawChildren = row[options.childrenKey]
		if (!Array.isArray(rawChildren) || rawChildren.length === 0) {
			const extra = options.lazyChildrenMap?.[key]
			if (Array.isArray(extra) && extra.length > 0) rawChildren = extra
		}
		const hasChildren = Array.isArray(rawChildren) && rawChildren.length > 0
		const declaredPending = options.lazy && row[options.hasChildrenKey] === true
		const loaded = !declaredPending || options.loadedKeys.indexOf(key) > -1
		const children = hasChildren ? buildTreeMetas(rawChildren as XqTableRow[], options, level + 1, key) : []
		metas.push({
			row,
			key,
			level,
			parentKey,
			leaf: !hasChildren && !declaredPending,
			pending: declaredPending && !loaded,
			children,
		})
	})
	return metas
}

/**
 * 按展开键展平元数据树：只下钻已展开的分支。
 * 未展开的父节点只渲染自身（pending 节点同样只渲染自身）。
 */
export function flattenTreeMetas(metas: XqTreeRowMeta[], expandedKeys: string[]): XqTreeRowMeta[] {
	const out: XqTreeRowMeta[] = []
	const walk = (list: XqTreeRowMeta[]): void => {
		list.forEach((meta) => {
			out.push(meta)
			if (!meta.leaf && expandedKeys.indexOf(meta.key) > -1) walk(meta.children)
		})
	}
	walk(metas)
	return out
}

/** 深度优先查找行键对应的元数据 */
export function findTreeMeta(metas: XqTreeRowMeta[], key: string): XqTreeRowMeta | null {
	for (let i = 0; i < metas.length; i++) {
		const meta = metas[i]
		if (meta.key === key) return meta
		const found = findTreeMeta(meta.children, key)
		if (found !== null) return found
	}
	return null
}

/** 收集某节点的全部后代键（含未展开、含 pending 的占位节点） */
export function collectDescendantKeys(meta: XqTreeRowMeta): string[] {
	const keys: string[] = []
	const walk = (list: XqTreeRowMeta[]): void => {
		list.forEach((m) => {
			keys.push(m.key)
			walk(m.children)
		})
	}
	walk(meta.children)
	return keys
}

/** 某节点是否已有任一后代被勾选（级联半选判断用） */
export function hasDescendantChecked(meta: XqTreeRowMeta, checkedKeys: string[]): boolean {
	const walk = (list: XqTreeRowMeta[]): boolean => {
		for (let i = 0; i < list.length; i++) {
			const m = list[i]
			if (checkedKeys.indexOf(m.key) > -1) return true
			if (walk(m.children)) return true
		}
		return false
	}
	return walk(meta.children)
}

/**
 * 层内排序：每层兄弟节点各自排序，children 递归，保持层级（对齐 ElementPlus 行为）。
 * 返回新数组，不改动源数据。
 */
export function sortTreeLevels(rows: XqTableRow[], childrenKey: string, compare: (a: XqTableRow, b: XqTableRow) => number): XqTableRow[] {
	return rows
		.slice()
		.sort(compare)
		.map((row) => {
			const raw = row[childrenKey]
			if (!Array.isArray(raw) || raw.length === 0) return row
			const next: XqTableRow = { ...row }
			next[childrenKey] = sortTreeLevels(raw as XqTableRow[], childrenKey, compare)
			return next
		})
}

/** 收集全部可展开（非叶子）节点的键，供 defaultExpandAll / expandAll 使用 */
export function collectExpandableKeys(metas: XqTreeRowMeta[]): string[] {
	const keys: string[] = []
	const walk = (list: XqTreeRowMeta[]): void => {
		list.forEach((m) => {
			if (!m.leaf) keys.push(m.key)
			walk(m.children)
		})
	}
	walk(metas)
	return keys
}
