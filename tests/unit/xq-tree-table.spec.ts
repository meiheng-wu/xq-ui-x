import { describe, expect, it } from 'vitest'
import {
	buildTreeMetas,
	collectDescendantKeys,
	collectExpandableKeys,
	findTreeMeta,
	flattenTreeMetas,
	hasDescendantChecked,
	sortTreeLevels,
} from '../../uni_modules/xq-ui/libs/function/tree-table'
import type { XqTableRow } from '../../uni_modules/xq-ui/components/xq-table/types'

const keyOf = (row: XqTableRow, _parentKey: string, _idx: number): string => String(row.id)

const baseOptions = {
	childrenKey: 'children',
	hasChildrenKey: 'hasChildren',
	keyOf,
	lazy: false,
	loadedKeys: [] as string[],
}

const treeData: XqTableRow[] = [
	{
		id: 1,
		children: [
			{ id: 11, children: [{ id: 111 }, { id: 112 }] },
			{ id: 12 },
		],
	},
	{
		id: 2,
		children: [{ id: 21 }],
	},
	{ id: 3 },
]

describe('buildTreeMetas', () => {
	it('构建层级与叶子标记', () => {
		const metas = buildTreeMetas(treeData, baseOptions)
		expect(metas.length).toBe(3)
		expect(metas[0].level).toBe(0)
		expect(metas[0].leaf).toBe(false)
		expect(metas[2].leaf).toBe(true)
		expect(metas[0].children[0].children[0].key).toBe('111')
		expect(metas[0].children[0].children[0].parentKey).toBe('11')
	})

	it('children 非数组 / 空数组兜底为叶子', () => {
		const rows: XqTableRow[] = [
			{ id: 'a', children: null },
			{ id: 'b', children: [] },
		]
		const metas = buildTreeMetas(rows, baseOptions)
		expect(metas.every((m) => m.leaf)).toBe(true)
	})

	it('lazy：声明 hasChildren 且未加载为 pending，已加载用 lazyChildrenMap', () => {
		const rows: XqTableRow[] = [
			{ id: 'p', hasChildren: true },
			{ id: 'q', hasChildren: true },
		]
		const pending = buildTreeMetas(rows, { ...baseOptions, lazy: true })
		expect(pending[0].pending).toBe(true)
		expect(pending[0].leaf).toBe(false)
		expect(pending[0].children.length).toBe(0)

		const loaded = buildTreeMetas(rows, {
			...baseOptions,
			lazy: true,
			loadedKeys: ['q'],
			lazyChildrenMap: { q: [{ id: 'q1' }] },
		})
		expect(loaded[0].pending).toBe(true)
		expect(loaded[1].pending).toBe(false)
		expect(loaded[1].children.length).toBe(1)
		expect(loaded[1].children[0].key).toBe('q1')
	})
})

describe('flattenTreeMetas', () => {
	it('只下钻已展开分支，未展开父节点只渲染自身', () => {
		const metas = buildTreeMetas(treeData, baseOptions)
		const flat = flattenTreeMetas(metas, ['1'])
		expect(flat.map((m) => m.key)).toEqual(['1', '11', '12', '2', '3'])
		const deep = flattenTreeMetas(metas, ['1', '11'])
		expect(deep.map((m) => m.key)).toEqual(['1', '11', '111', '112', '12', '2', '3'])
	})

	it('空展开集 = 仅根层', () => {
		const metas = buildTreeMetas(treeData, baseOptions)
		expect(flattenTreeMetas(metas, []).map((m) => m.key)).toEqual(['1', '2', '3'])
	})
})

describe('sortTreeLevels', () => {
	it('层内排序保持层级，不改动源数据', () => {
		const rows: XqTableRow[] = [
			{
				id: 'a',
				children: [
					{ id: 'a2' },
					{ id: 'a1' },
				],
			},
			{ id: 'b' },
		]
		const sorted = sortTreeLevels(rows, 'children', (a, b) => String(a.id).localeCompare(String(b.id)))
		expect(sorted.map((r) => r.id)).toEqual(['a', 'b'])
		expect((sorted[0].children as XqTableRow[]).map((r) => r.id)).toEqual(['a1', 'a2'])
		// 源数据不受影响
		expect((rows[0].children as XqTableRow[]).map((r) => r.id)).toEqual(['a2', 'a1'])
	})
})

describe('查找与收集', () => {
	const metas = buildTreeMetas(treeData, baseOptions)

	it('findTreeMeta 深度查找', () => {
		expect(findTreeMeta(metas, '112')?.parentKey).toBe('11')
		expect(findTreeMeta(metas, 'not-exist')).toBeNull()
	})

	it('collectDescendantKeys 收集全部后代', () => {
		const node = findTreeMeta(metas, '1')
		expect(node && collectDescendantKeys(node).sort()).toEqual(['11', '111', '112', '12'])
	})

	it('collectExpandableKeys 收集全部非叶子节点', () => {
		expect(collectExpandableKeys(metas).sort()).toEqual(['1', '11', '2'])
	})

	it('hasDescendantChecked 半选判断', () => {
		const node = findTreeMeta(metas, '1')
		expect(node && hasDescendantChecked(node, ['111'])).toBe(true)
		expect(node && hasDescendantChecked(node, ['21'])).toBe(false)
	})
})
