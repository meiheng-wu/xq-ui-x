/**
 * 列配置自由化字段专项测试（xq-table-plus / xq-tree-table 共享 XqTableColumn）：
 * - label 兜底（title 缺省时用 label，title 优先）；
 * - tooltip（true 取单元格文本 / 字符串自定义文案，渲染 xq-tooltip 包裹）；
 * - thSlot 逐列开关（默认全列生效兜底，false 关闭该列）；
 * - filterData 作为 filters 的等价别名；
 * - 列级 events 处理器（header-click / cell-click）与组件级事件并存；
 * - 组件级 header-click 事件；
 * - tree-table 的 filter-click 透出事件。
 */
import { describe, it, expect, vi } from 'vitest'
import { mountXq, flush } from '../helpers'
import XqTreeTable from '../../uni_modules/xq-ui/components/xq-tree-table/xq-tree-table.uvue'
import XqTablePlus from '../../uni_modules/xq-ui/components/xq-table-plus/xq-table-plus.uvue'
import XqTable from '../../uni_modules/xq-ui/components/xq-table/xq-table.uvue'
import XqTr from '../../uni_modules/xq-ui/components/xq-tr/xq-tr.uvue'
import XqTh from '../../uni_modules/xq-ui/components/xq-th/xq-th.uvue'
import XqTd from '../../uni_modules/xq-ui/components/xq-td/xq-td.uvue'
import XqTooltip from '../../uni_modules/xq-ui/components/xq-tooltip/xq-tooltip.uvue'
import type { XqTableRow, XqTableColumn } from '../../uni_modules/xq-ui/components/xq-table-plus/types'

const PARTS = {
	'xq-table': XqTable,
	'xq-tr': XqTr,
	'xq-th': XqTh,
	'xq-td': XqTd,
	'xq-tooltip': XqTooltip,
}

const PLUS_PARTS = { ...PARTS, 'xq-tree-table': XqTreeTable }

const flat: XqTableRow[] = [
	{ id: 1, name: '首席执行官大大小小' },
	{ id: 2, name: '总经理' },
]

const mountPlus = (columns: XqTableColumn[], props: Record<string, any> = {}, slots: Record<string, any> = {}) =>
	mountXq(XqTablePlus, {
		props: { columns, data: flat, rowKey: 'id', ...props },
		slots,
		global: { components: PLUS_PARTS },
	})

describe('label 兜底', () => {
	it('title 缺省时用 label 作为表头标题', async () => {
		const w = mountPlus([{ prop: 'name', label: '岗位名称' }])
		await flush()
		expect(w.findAll('.xq-table__text')[0].text()).toBe('岗位名称')
		w.unmount()
	})

	it('title 优先于 label', async () => {
		const w = mountPlus([{ prop: 'name', title: '名称', label: '岗位名称' }])
		await flush()
		expect(w.findAll('.xq-table__text')[0].text()).toBe('名称')
		w.unmount()
	})
})

describe('tooltip', () => {
	it('tooltip=true 时文本单元格包 xq-tooltip，气泡内容取单元格文本', async () => {
		const w = mountPlus([{ prop: 'name', title: '名称', tooltip: true }])
		await flush()
		const tip = w.findComponent(XqTooltip)
		expect(tip.exists()).toBe(true)
		expect(tip.props('content')).toBe('首席执行官大大小小')
		w.unmount()
	})

	it('tooltip 为字符串时气泡取自定义文案', async () => {
		const w = mountPlus([{ prop: 'name', title: '名称', tooltip: '固定提示' }])
		await flush()
		expect(w.findComponent(XqTooltip).props('content')).toBe('固定提示')
		w.unmount()
	})

	it('未配置 tooltip 时不渲染气泡', async () => {
		const w = mountPlus([{ prop: 'name', title: '名称' }])
		await flush()
		expect(w.findComponent(XqTooltip).exists()).toBe(false)
		w.unmount()
	})
})

describe('thSlot 逐列开关', () => {
	it('提供 #header 后默认全列生效（兜底兼容旧用法）', async () => {
		const w = mountPlus([{ prop: 'name', title: '名称' }, { prop: 'id', title: '编号' }], {}, {
			header: '<text class="hd">{{ column.title }}</text>',
		})
		await flush()
		expect(w.findAll('.hd').map((n: any) => n.text())).toEqual(['名称', '编号'])
		w.unmount()
	})

	it('thSlot=false 逐列关闭，其余列仍走插槽', async () => {
		const w = mountPlus(
			[{ prop: 'name', title: '名称', thSlot: false }, { prop: 'id', title: '编号' }],
			{},
			{ header: '<text class="hd">{{ column.title }}</text>' },
		)
		await flush()
		const texts = w.findAll('.xq-table__text').map((n: any) => n.text())
		// 名称列回默认标题；编号列走插槽；再加 2 行数据文本
		expect(texts).toContain('名称')
		expect(w.findAll('.hd').map((n: any) => n.text())).toEqual(['编号'])
		w.unmount()
	})

	it('未提供 #header 插槽时 thSlot 无效果，渲染默认标题', async () => {
		const w = mountPlus([{ prop: 'name', title: '名称', thSlot: true }])
		await flush()
		expect(w.findAll('.xq-table__text')[0].text()).toBe('名称')
		w.unmount()
	})
})

describe('filterData 别名与筛选行为', () => {
	it('filterData 与 filters 等价：显示筛选图标', async () => {
		const w = mountPlus([
			{ prop: 'id', title: '编号', width: 80, filterData: [{ text: '1', value: 1 }, { text: '2', value: 2 }] },
			{ prop: 'name', title: '名称' },
		])
		await flush()
		expect(w.find('.xq-table__filter').exists()).toBe(true)
		w.unmount()
	})

	it('filters 优先于 filterData', async () => {
		const w = mountPlus([
			{ prop: 'id', title: '编号', width: 80, filters: [{ text: '仅1', value: 1 }], filterData: [{ text: '仅2', value: 2 }] },
			{ prop: 'name', title: '名称' },
		])
		await flush()
		await w.find('.xq-table__filter').trigger('click')
		await flush()
		const optTexts = w.findAll('.xq-table-filter__text').map((n: any) => n.text())
		expect(optTexts).toEqual(['仅1'])
		w.unmount()
	})
})

describe('列级 events 与 header-click', () => {
	it('点击表头触发列级 header-click 处理器与组件级 header-click 事件', async () => {
		const handler = vi.fn()
		const w = mountPlus(
			[{ prop: 'name', title: '名称', events: { 'header-click': handler } }],
			{},
		)
		await flush()
		await w.find('.xq-table__th-content').trigger('click')
		await flush()
		expect(handler).toHaveBeenCalled()
		expect(handler.mock.calls[0][0].prop).toBe('name')
		expect(w.emitted('header-click')).toHaveLength(1)
		w.unmount()
	})

	it('点击单元格触发列级 cell-click 处理器与组件级 cell-click 事件', async () => {
		const handler = vi.fn()
		const w = mountPlus([{ prop: 'name', title: '名称', events: { 'cell-click': handler } }])
		await flush()
		await w.findAll('.xq-table__td')[0].trigger('click')
		await flush()
		expect(handler).toHaveBeenCalled()
		expect(handler.mock.calls[0][0]).toBe(flat[0])
		expect(w.emitted('cell-click')).toHaveLength(1)
		w.unmount()
	})

	it('disabled=true 的列点击单元格不触发 cell-click / row-click', async () => {
		const handler = vi.fn()
		const w = mountPlus([{ prop: 'name', title: '名称', disabled: true, events: { 'cell-click': handler } }])
		await flush()
		await w.findAll('.xq-table__td')[0].trigger('click')
		await flush()
		expect(handler).not.toHaveBeenCalled()
		expect(w.emitted('cell-click')).toBeUndefined()
		expect(w.emitted('row-click')).toBeUndefined()
		// 表头交互不受影响：仍触发 header-click
		await w.find('.xq-table__th-content').trigger('click')
		await flush()
		expect(w.emitted('header-click')).toHaveLength(1)
		w.unmount()
	})
})

describe('xq-tree-table 列级能力', () => {
	const treeData: XqTableRow[] = [
		{ id: 1, name: 'A', children: [{ id: 11, name: 'A-1' }] },
		{ id: 2, name: 'B' },
	]

	const mountTree = (columns: XqTableColumn[], props: Record<string, any> = {}, slots: Record<string, any> = {}) =>
		mountXq(XqTreeTable, {
			props: { columns, data: treeData, rowKey: 'id', ...props },
			slots,
			global: { components: PARTS },
		})

	it('label 兜底与 title 优先', async () => {
		const w = mountTree([{ prop: 'name', label: '岗位名称' }])
		await flush()
		expect(w.findAll('.xq-tree-table__text--th')[0].text()).toBe('岗位名称')
		w.unmount()
	})

	it('tooltip=true 渲染气泡且取单元格文本', async () => {
		const w = mountTree([{ prop: 'name', title: '名称', tooltip: true }])
		await flush()
		expect(w.findComponent(XqTooltip).props('content')).toBe('A')
		w.unmount()
	})

	it('thSlot=false 关闭该列插槽表头', async () => {
		const w = mountTree(
			[{ prop: 'name', title: '名称', thSlot: false }],
			{},
			{ header: '<text class="hd">{{ column.title }}</text>' },
		)
		await flush()
		expect(w.find('.hd').exists()).toBe(false)
		expect(w.findAll('.xq-tree-table__text--th')[0].text()).toBe('名称')
		w.unmount()
	})

	it('配置 filters 后点击图标触发 filter-click 与列级处理器（无本地面板）', async () => {
		const handler = vi.fn()
		const w = mountTree([{ prop: 'name', title: '名称', events: { 'filter-click': handler }, filterData: [{ text: 'A', value: 'A' }] }])
		await flush()
		await w.find('.xq-tree-table__filter').trigger('click')
		await flush()
		expect(handler).toHaveBeenCalledTimes(1)
		expect(w.emitted('filter-click')).toHaveLength(1)
		w.unmount()
	})

	it('点击表头触发列级 header-click 与组件级 header-click', async () => {
		const handler = vi.fn()
		const w = mountTree([{ prop: 'name', title: '名称', events: { 'header-click': handler } }])
		await flush()
		await w.find('.xq-table__th-content').trigger('click')
		await flush()
		expect(handler).toHaveBeenCalled()
		expect(w.emitted('header-click')).toHaveLength(1)
		w.unmount()
	})
})
