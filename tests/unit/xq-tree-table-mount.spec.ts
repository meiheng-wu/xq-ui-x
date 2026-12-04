/**
 * xq-tree-table / xq-table-plus（tree 模式）挂载级测试。
 *
 * 覆盖点（纯函数之外的组件行为）：
 * - 展平渲染、展开 / 收起、缩进层级、expand-change 事件；
 * - 层内排序（兄弟节点间比较，保持层级）；
 * - 级联多选：勾父带子、子全勾父自动勾、部分勾父半选、禁选行不参与级联；
 * - #header 插槽（table-plus tree 模式经 xq-tree-table 转发）；
 * - xq-table-plus tree 模式对 xq-tree-table 的 props / 事件 / 实例方法委托；
 * - table-plus 普通模式回归（列宽计算抽为共享函数后行为不变）。
 */
import { describe, it, expect, vi } from 'vitest'
import { mountXq, classesOf, flush } from '../helpers'
import XqTreeTable from '../../uni_modules/xq-ui/components/xq-tree-table/xq-tree-table.uvue'
import XqTablePlus from '../../uni_modules/xq-ui/components/xq-table-plus/xq-table-plus.uvue'
import XqTable from '../../uni_modules/xq-ui/components/xq-table/xq-table.uvue'
import XqTr from '../../uni_modules/xq-ui/components/xq-tr/xq-tr.uvue'
import XqTh from '../../uni_modules/xq-ui/components/xq-th/xq-th.uvue'
import XqTd from '../../uni_modules/xq-ui/components/xq-td/xq-td.uvue'
import type { XqTableRow } from '../../uni_modules/xq-ui/components/xq-table/types'

const BASE_PARTS = {
	'xq-table': XqTable,
	'xq-tr': XqTr,
	'xq-th': XqTh,
	'xq-td': XqTd,
}

/** table-plus tree 模式需要额外能解析 xq-tree-table */
const PLUS_PARTS = { ...BASE_PARTS, 'xq-tree-table': XqTreeTable }

const columns = [{ prop: 'name', title: '名称' }]

const treeData: XqTableRow[] = [
	{
		id: 1,
		name: 'A',
		children: [
			{
				id: 11,
				name: 'A-1',
				children: [
					{ id: 111, name: 'A-1-a' },
					{ id: 112, name: 'A-1-b' },
				],
			},
			{ id: 12, name: 'A-2' },
		],
	},
	{
		id: 2,
		name: 'B',
		children: [{ id: 21, name: 'B-1' }],
	},
	{ id: 3, name: 'C' },
]

const mountTree = (props: Record<string, any> = {}, slots: Record<string, any> = {}) =>
	mountXq(XqTreeTable, { props: { columns, data: treeData, rowKey: 'id', ...props }, slots, global: { components: BASE_PARTS } })

const mountPlus = (props: Record<string, any> = {}, slots: Record<string, any> = {}) =>
	mountXq(XqTablePlus, { props: { columns, data: treeData, rowKey: 'id', tree: true, ...props }, slots, global: { components: PLUS_PARTS } })

/** 首个内容列的单元格文本（按渲染顺序；只取文本节点，避开展开箭头的图标字符） */
const cellTexts = (w: any): string[] => w.findAll('.xq-tree-table__cell .xq-tree-table__text').map((c: any) => c.text())

/** 展开箭头图标：返回每行箭头的图标名（叶子行无箭头，记为空串） */
const arrowNames = (w: any): string[] =>
	w.findAll('.xq-tree-table__expand').map((c: any) => {
		const icon = c.findComponent({ name: 'xq-icon' })
		return icon.exists() ? icon.props('name') : ''
	})

describe('xq-tree-table 渲染与展开', () => {
	it('默认只渲染根层，叶子行无展开箭头', async () => {
		const w = mountTree()
		await flush()
		expect(cellTexts(w)).toEqual(['A', 'B', 'C'])
		// 首个内容列单元格包含缩进占位 + 箭头 + 文本
		expect(w.findAll('.xq-tree-table__expand').length).toBe(3)
		w.unmount()
	})

	it('点击箭头展开：子行插入父行之后，缩进按层级递增', async () => {
		const w = mountTree()
		await flush()
		await w.findAll('.xq-tree-table__expand')[0].trigger('click')
		await flush()
		expect(cellTexts(w)).toEqual(['A', 'A-1', 'A-2', 'B', 'C'])
		// 每个数据行都有一个缩进占位；根层宽度为空，子层（level=1）宽 24px
		const sized = w.findAll('.xq-tree-table__indent').filter((n: any) => (n.attributes('style') ?? '') !== '')
		expect(sized.length).toBe(2)
		sized.forEach((n: any) => expect(n.attributes('style')).toContain('width: 24px'))
		w.unmount()
	})

	it('收起父节点时其已展开的后代一并隐藏', async () => {
		const w = mountTree({ defaultExpandAll: true })
		await flush()
		expect(cellTexts(w)).toEqual(['A', 'A-1', 'A-1-a', 'A-1-b', 'A-2', 'B', 'B-1', 'C'])
		const a1Expand = w.findAll('.xq-tree-table__expand')[1]
		await a1Expand.trigger('click')
		await flush()
		expect(cellTexts(w)).toEqual(['A', 'A-1', 'A-2', 'B', 'B-1', 'C'])
		w.unmount()
	})

	it('defaultExpandedRowKeys 只展开指定行', async () => {
		const w = mountTree({ defaultExpandedRowKeys: [2] })
		await flush()
		expect(cellTexts(w)).toEqual(['A', 'B', 'B-1', 'C'])
		w.unmount()
	})

	it('expand-change 携带触发行与当前全部展开行', async () => {
		const w = mountTree()
		await flush()
		await w.findAll('.xq-tree-table__expand')[0].trigger('click')
		await flush()
		const arg = w.emitted('expand-change')?.[0]
		expect(arg?.[0]).toMatchObject({ id: 1 })
		expect((arg?.[1] as XqTableRow[]).map((r) => r.id)).toEqual([1])
		w.unmount()
	})

	it('toggleRowExpansion / expandAll / collapseAll 编程控制', async () => {
		const w = mountTree()
		await flush()
		;(w.vm as any).expandAll()
		await flush()
		expect(cellTexts(w)).toEqual(['A', 'A-1', 'A-1-a', 'A-1-b', 'A-2', 'B', 'B-1', 'C'])
		;(w.vm as any).collapseAll()
		await flush()
		expect(cellTexts(w)).toEqual(['A', 'B', 'C'])
		;(w.vm as any).toggleRowExpansion(treeData[1])
		await flush()
		expect(cellTexts(w)).toEqual(['A', 'B', 'B-1', 'C'])
		w.unmount()
	})
})

describe('xq-tree-table 层内排序', () => {
	it('降序只作用于兄弟节点之间，保持层级', async () => {
		const w = mountTree({ defaultExpandAll: true, columns: [{ prop: 'name', title: '名称', sortable: true }] })
		await flush()
		;(w.vm as any).sort('name', 'desc')
		await flush()
		expect(cellTexts(w)).toEqual(['C', 'B', 'B-1', 'A', 'A-2', 'A-1', 'A-1-b', 'A-1-a'])
		w.unmount()
	})
})

describe('xq-tree-table 级联多选', () => {
	const selColumns = [{ type: 'selection', title: '' } as any, { prop: 'name', title: '名称' }]

	/** 表体复选框（不含表头） */
	const bodyChecks = (w: any): any[] => w.findAll('.xq-tree-table__check').slice(1)

	it('勾父带子：折叠状态下后代也被勾选', async () => {
		const w = mountTree({ columns: selColumns })
		await flush()
		await bodyChecks(w)[0].trigger('click')
		await flush()
		const ids = ((w.vm as any).getSelectionRows() as XqTableRow[]).map((r) => r.id).sort()
		expect(ids).toEqual([1, 11, 111, 112, 12])
		w.unmount()
	})

	it('子全部勾选 → 父自动勾选', async () => {
		const w = mountTree({ columns: selColumns, defaultExpandAll: true })
		await flush()
		// B-1（渲染序：A, A-1, A-1-a, A-1-b, A-2, B, B-1）
		await bodyChecks(w)[6].trigger('click')
		await flush()
		const ids = ((w.vm as any).getSelectionRows() as XqTableRow[]).map((r) => r.id).sort()
		expect(ids).toEqual([2, 21])
		w.unmount()
	})

	it('部分勾选 → 父呈半选态（--indeterminate）', async () => {
		const w = mountTree({ columns: selColumns, defaultExpandAll: true })
		await flush()
		// 只勾 A-2
		await bodyChecks(w)[4].trigger('click')
		await flush()
		expect(classesOf(bodyChecks(w)[0].element)).toContain('xq-tree-table__check--indeterminate')
		const ids = ((w.vm as any).getSelectionRows() as XqTableRow[]).map((r) => r.id)
		expect(ids).toEqual([12])
		w.unmount()
	})

	it('selectable 返回 false 的行：禁用且自身不参与级联（其后代仍可被勾选，与 xq-tree 语义一致）', async () => {
		const w = mountTree({ columns: selColumns, defaultExpandAll: true, selectable: (row: XqTableRow) => row.id !== 11 })
		await flush()
		// 渲染序：A, A-1, A-2, A-1-a, A-1-b, B, B-1, C
		// 禁选行 A-1 的复选框带 --disabled
		expect(classesOf(bodyChecks(w)[1].element)).toContain('xq-tree-table__check--disabled')
		// 点击禁选行无效
		await bodyChecks(w)[1].trigger('click')
		await flush()
		expect(w.emitted('selection-change')).toBeUndefined()
		// 勾 A：A 自身、A-2、A-1 的后代被勾；A-1（禁选）自身跳过
		await bodyChecks(w)[0].trigger('click')
		await flush()
		const ids = ((w.vm as any).getSelectionRows() as XqTableRow[]).map((r) => r.id).sort()
		expect(ids).toEqual([1, 111, 112, 12])
		// A 的可选子节点（仅 A-2）已全勾 → A 呈全选而非半选
		expect(classesOf(bodyChecks(w)[0].element)).toContain('xq-tree-table__check--on')
		expect(classesOf(bodyChecks(w)[0].element)).not.toContain('xq-tree-table__check--indeterminate')
		w.unmount()
	})

	it('cascade=false：各行独立勾选，不联动', async () => {
		const w = mountTree({ columns: selColumns, cascade: false })
		await flush()
		await bodyChecks(w)[0].trigger('click')
		await flush()
		const ids = ((w.vm as any).getSelectionRows() as XqTableRow[]).map((r) => r.id)
		expect(ids).toEqual([1])
		w.unmount()
	})

	it('selection-change 每次勾选只派发一次（批量写入）', async () => {
		const w = mountTree({ columns: selColumns })
		await flush()
		await bodyChecks(w)[0].trigger('click')
		await flush()
		expect(w.emitted('selection-change')).toHaveLength(1)
		expect((w.emitted('selection-change')?.[0]?.[0] as XqTableRow[]).length).toBe(5)
		w.unmount()
	})
})

describe('xq-tree-table 插槽', () => {
	it('#header 插槽替换表头文本（非 selection 列）', async () => {
		const w = mountTree(
			{ columns: [{ prop: 'name', title: '名称' }] },
			{
				header: '<text class="custom-head">自定义表头</text>',
			},
		)
		await flush()
		expect(w.find('.custom-head').exists()).toBe(true)
		expect(w.find('.custom-head').text()).toBe('自定义表头')
		w.unmount()
	})

	it('#cell 插槽作用域携带 level', async () => {
		const w = mountTree({ columns: [{ prop: 'name', title: '名称', slot: true }], defaultExpandedRowKeys: [1] }, {
			cell: `<text class="lvl">{{ level }}</text>`,
		})
		await flush()
		// 展开后渲染 5 行：A(0) / A-1(1) / A-2(1) / B(0) / C(0)
		expect(w.findAll('.lvl').map((n: any) => n.text())).toEqual(['0', '1', '1', '0', '0'])
		w.unmount()
	})
})

describe('xq-table-plus tree 模式', () => {
	it('tree 模式委托 xq-tree-table 渲染，展开行为一致', async () => {
		const w = mountPlus()
		await flush()
		expect(w.findComponent(XqTreeTable).exists()).toBe(true)
		expect(w.findComponent(XqTable).exists()).toBe(true)
		expect(cellTexts(w)).toEqual(['A', 'B', 'C'])
		await w.findAll('.xq-tree-table__expand')[1].trigger('click')
		await flush()
		expect(cellTexts(w)).toEqual(['A', 'B', 'B-1', 'C'])
		expect(w.emitted('expand-change')).toHaveLength(1)
		w.unmount()
	})

	it('树形属性透传：defaultExpandAll / indent / cascade', async () => {
		const w = mountPlus({ defaultExpandAll: true, indent: 10 })
		await flush()
		// 全展开共 8 行，其中 5 行 level>0：A-1、A-2（level 1）、A-1-a、A-1-b（level 2）、B-1（level 1）
		const sized = w.findAll('.xq-tree-table__indent').filter((n: any) => (n.attributes('style') ?? '') !== '')
		expect(sized.length).toBe(5)
		expect(sized.map((n: any) => n.attributes('style'))).toEqual([
			'width: 10px;',
			'width: 20px;',
			'width: 20px;',
			'width: 10px;',
			'width: 10px;',
		])
		const inner = w.findComponent(XqTreeTable)
		expect(inner.props('cascade')).toBe(true)
		w.unmount()
	})

	it('实例方法转发到 xq-tree-table', async () => {
		const w = mountPlus()
		await flush()
		;(w.vm as any).expandAll()
		await flush()
		expect(cellTexts(w).length).toBe(8)
		;(w.vm as any).collapseAll()
		await flush()
		expect(cellTexts(w)).toEqual(['A', 'B', 'C'])
		const rows = (w.vm as any).getSelectionRows() as XqTableRow[]
		expect(rows).toEqual([])
		w.unmount()
	})

	it('#header / #cell 插槽经 table-plus 转发到树形表格', async () => {
		const w = mountPlus({}, {
			header: '<text class="fwd-head">{{ column.title }}!</text>',
		})
		await flush()
		expect(w.find('.fwd-head').text()).toBe('名称!')
		w.unmount()
	})

	it('tree 模式下 getFilters 恒为空（树形不支持表头筛选）', async () => {
		const w = mountPlus()
		await flush()
		expect((w.vm as any).getFilters()).toEqual({})
		w.unmount()
	})
})

describe('xq-table-plus 普通模式回归', () => {
	const flat: XqTableRow[] = [
		{ id: 1, name: 'x' },
		{ id: 2, name: 'y' },
	]

	const mountFlat = (props: Record<string, any> = {}) =>
		mountXq(XqTablePlus, {
			props: { columns: [{ prop: 'name', title: '名称' }], data: flat, rowKey: 'id', ...props },
			global: { components: { 'xq-table': XqTable, 'xq-tr': XqTr, 'xq-th': XqTh, 'xq-td': XqTd } },
		})

	it('不渲染树形表格，按平铺数据渲染', async () => {
		const w = mountFlat()
		await flush()
		expect(w.findComponent(XqTreeTable).exists()).toBe(false)
		expect(w.find('.xq-tree-table').exists()).toBe(false)
		const texts = w.findAll('.xq-table__text').map((n: any) => n.text())
		expect(texts).toEqual(['名称', 'x', 'y'])
		w.unmount()
	})

	it('列宽走共享计算：测量宽度 100 → 单列占满 100px', async () => {
		const w = mountFlat()
		await flush()
		const widths = w.findAll('.xq-table__th').map((n: any) => n.attributes('style'))
		expect(widths.length).toBe(1)
		widths.forEach((s: string) => expect(s).toContain('width: 100px'))
		w.unmount()
	})

	it('非 tree 模式调用 toggleRowExpansion 仅告警、不抛错', async () => {
		const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
		const w = mountFlat()
		await flush()
		expect(() => (w.vm as any).toggleRowExpansion(flat[0])).not.toThrow()
		expect(warn).toHaveBeenCalled()
		warn.mockRestore()
		w.unmount()
	})
})
