/**
 * 表格动态插槽（dynamicSlot）挂载级测试。
 *
 * jsdom 即 Web 分支（vitest 白名单保留 #ifdef WEB 系条件编译），且组件告警已改为
 * 编译期常量 DYNAMIC_SLOT_SUPPORTED 门控（WEB || MP-WEIXIN → true），
 * 因此这里验证的是「Web / 微信小程序端」语义：真实 Vue 运行时下按列 slot 字符串分发具名插槽、
 * 支持的端不产生回落告警。
 *
 * 覆盖点：
 * - xq-table-plus（columns 驱动）：按名分发、作用域参数、默认关闭回落 #cell、slot=true 仍走 #cell；
 * - xq-table（声明式列）：同上，并覆盖 xq-table-column 的 slot 字符串写法；
 * - xq-tree-table：按名分发、作用域额外携带 level；table-plus tree 模式经两层转发仍能按名分发。
 */
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { mountXq, flush } from '../helpers'
import XqTablePlus from '../../uni_modules/xq-ui/components/xq-table-plus/xq-table-plus.uvue'
import XqTreeTable from '../../uni_modules/xq-ui/components/xq-tree-table/xq-tree-table.uvue'
import XqTable from '../../uni_modules/xq-ui/components/xq-table/xq-table.uvue'
import XqTableColumn from '../../uni_modules/xq-ui/components/xq-table-column/xq-table-column.uvue'
import XqTr from '../../uni_modules/xq-ui/components/xq-tr/xq-tr.uvue'
import XqTh from '../../uni_modules/xq-ui/components/xq-th/xq-th.uvue'
import XqTd from '../../uni_modules/xq-ui/components/xq-td/xq-td.uvue'
import type { XqTableColumn as ColumnDef } from '../../uni_modules/xq-ui/components/xq-table-plus/types'
import type { XqTableRow } from '../../uni_modules/xq-ui/components/xq-table/types'

const BASE_PARTS = { 'xq-table': XqTable, 'xq-tr': XqTr, 'xq-th': XqTh, 'xq-td': XqTd }
const PLUS_PARTS = { ...BASE_PARTS, 'xq-tree-table': XqTreeTable }

/** 岗位管理数据（对齐参考项目 tableData.js 的字段形态） */
const posts: XqTableRow[] = [
	{ postId: 1, postCode: 'CEO', postName: '首席执行官', status: '0' },
	{ postId: 2, postCode: 'COO', postName: '首席运营官', status: '1' },
]

const actionColumns: ColumnDef[] = [
	{ prop: 'postName', title: '岗位名称' },
	{ prop: 'action', title: '操作', slot: 'action' },
]

/**
 * 测试环境里 getPlatform() 落在 'mp'（.ts 文件不经条件编译剥离，`#ifdef MP` 块生效），
 * 但组件告警已整段包进 `// #ifndef WEB || MP-WEIXIN`，vitest 按 Web 分支剥离后
 * jsdom 中告警逻辑被剔除（模拟微信小程序端：支持动态插槽、不告警）。
 */
let warnSpy: ReturnType<typeof vi.spyOn>

beforeEach(() => {
	warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {})
})

afterEach(() => {
	warnSpy.mockRestore()
})

/** 告警词：仅在不支持动态插槽名的端（App / 微信以外小程序）出现 */
const FALLBACK_WARN = '不支持动态插槽名'

describe('xq-table-plus 动态插槽', () => {
	it('dynamicSlot=true：列 slot="action" 的内容交给父组件 #action 插槽', async () => {
		const w = mountXq(XqTablePlus, {
			props: { columns: actionColumns, data: posts, dynamicSlot: true },
			slots: { action: '<text class="dyn">编辑</text>' },
			global: { components: BASE_PARTS },
		})
		await flush()
		expect(w.findAll('.dyn').length).toBe(2)
		expect(w.find('.dyn').text()).toBe('编辑')
		w.unmount()
	})

	it('作用域携带 row / column / rowIndex', async () => {
		const w = mountXq(XqTablePlus, {
			props: { columns: actionColumns, data: posts, dynamicSlot: true },
			slots: { action: '<text class="scope">{{ row.postCode }}|{{ column.title }}|{{ rowIndex }}</text>' },
			global: { components: BASE_PARTS },
		})
		await flush()
		expect(w.findAll('.scope').map((n: any) => n.text())).toEqual(['CEO|操作|0', 'COO|操作|1'])
		w.unmount()
	})

	it('默认关闭（dynamicSlot=false）：字符串 slot 不按名分发，回落静态 #cell', async () => {
		const w = mountXq(XqTablePlus, {
			props: { columns: actionColumns, data: posts },
			slots: {
				action: '<text class="dyn">按名</text>',
				cell: '<text class="static">静态</text>',
			},
			global: { components: BASE_PARTS },
		})
		await flush()
		expect(w.find('.dyn').exists()).toBe(false)
		expect(w.findAll('.static').length).toBe(2)
		w.unmount()
	})

	it('dynamicSlot=true 但列写 slot=true（布尔）：仍走静态 #cell，不产生动态插槽名', async () => {
		const columns: ColumnDef[] = [
			{ prop: 'postName', title: '岗位名称' },
			{ prop: 'action', title: '操作', slot: true },
		]
		const w = mountXq(XqTablePlus, {
			props: { columns, data: posts, dynamicSlot: true },
			slots: { action: '<text class="dyn">按名</text>', cell: '<text class="static">静态</text>' },
			global: { components: BASE_PARTS },
		})
		await flush()
		expect(w.find('.dyn').exists()).toBe(false)
		expect(w.findAll('.static').length).toBe(2)
		w.unmount()
	})

	it('插槽作用域内的事件可触发父组件处理器', async () => {
		const edits: XqTableRow[] = []
		const Host = {
			components: { XqTablePlus },
			setup() {
				const onEdit = (row: XqTableRow) => edits.push(row)
				return { onEdit }
			},
			template: `<xq-table-plus :columns="columns" :data="posts" dynamic-slot>
				<template #action="{ row }"><view class="edit" @click="onEdit(row)">编辑</view></template>
			</xq-table-plus>`,
		}
		const w = mountXq(Host as any, {
			props: { columns: actionColumns, data: posts },
			global: { components: BASE_PARTS },
		})
		await flush()
		await w.findAll('.edit')[1].trigger('click')
		await flush()
		expect(edits.map((r) => r.postId)).toEqual([2])
		w.unmount()
	})

	it('tree 模式：动态插槽经两层转发仍按名分发', async () => {
		const treeData: XqTableRow[] = [
			{ id: 1, name: '总部', children: [{ id: 11, name: '研发部' }] },
			{ id: 2, name: '分部' },
		]
		const columns: ColumnDef[] = [
			{ prop: 'name', title: '部门' },
			{ prop: 'action', title: '操作', slot: 'action' },
		]
		const w = mountXq(XqTablePlus, {
			props: { columns, data: treeData, rowKey: 'id', tree: true, defaultExpandAll: true, dynamicSlot: true },
			slots: { action: '<text class="dyn">{{ level }}</text>' },
			global: { components: PLUS_PARTS },
		})
		await flush()
		// 首个内容列（name）不是动态插槽；action 列在每行按名分发，携带层级
		expect(w.findAll('.dyn').map((n: any) => n.text())).toEqual(['0', '1', '0'])
		w.unmount()
	})

	it('微信小程序端（DYNAMIC_SLOT_SUPPORTED=true）：开启 dynamicSlot 不产生回落告警', async () => {
		const w = mountXq(XqTablePlus, {
			props: { columns: actionColumns, data: posts, dynamicSlot: true },
			slots: { action: '<text class="dyn">按名</text>' },
			global: { components: BASE_PARTS },
		})
		await flush()
		// jsdom 下常量块按 Web 分支剥离保留 true（模拟微信端），动态插槽分发成功且无告警
		expect(w.findAll('.dyn').length).toBe(2)
		expect(warnSpy.mock.calls.filter((c) => String(c[0]).includes(FALLBACK_WARN)).length).toBe(0)
		w.unmount()
	})

	it('未开启 dynamicSlot 时不告警', async () => {
		const w = mountXq(XqTablePlus, {
			props: { columns: actionColumns, data: posts },
			slots: { cell: '<text class="static">静态</text>' },
			global: { components: BASE_PARTS },
		})
		await flush()
		expect(warnSpy.mock.calls.filter((c) => String(c[0]).includes(FALLBACK_WARN)).length).toBe(0)
		w.unmount()
	})
})

describe('xq-tree-table 动态插槽', () => {
	it('按名分发，作用域携带 level', async () => {
		const treeData: XqTableRow[] = [
			{ id: 1, name: '总部', children: [{ id: 11, name: '研发部' }] },
		]
		const columns: ColumnDef[] = [
			{ prop: 'name', title: '部门' },
			{ prop: 'action', title: '操作', slot: 'action' },
		]
		const w = mountXq(XqTreeTable, {
			props: { columns, data: treeData, rowKey: 'id', defaultExpandAll: true, dynamicSlot: true },
			slots: { action: '<text class="dyn">{{ row.name }}@{{ level }}</text>' },
			global: { components: BASE_PARTS },
		})
		await flush()
		expect(w.findAll('.dyn').map((n: any) => n.text())).toEqual(['总部@0', '研发部@1'])
		w.unmount()
	})

	it('默认关闭：回落静态 #cell', async () => {
		const treeData: XqTableRow[] = [{ id: 1, name: '总部' }]
		const columns: ColumnDef[] = [
			{ prop: 'name', title: '部门' },
			{ prop: 'action', title: '操作', slot: 'action' },
		]
		const w = mountXq(XqTreeTable, {
			props: { columns, data: treeData, rowKey: 'id' },
			slots: { action: '<text class="dyn">按名</text>', cell: '<text class="static">静态</text>' },
			global: { components: BASE_PARTS },
		})
		await flush()
		expect(w.find('.dyn').exists()).toBe(false)
		expect(w.findAll('.static').length).toBe(1)
		w.unmount()
	})
})

describe('xq-table 声明式动态插槽', () => {
	/** 声明式宿主：xq-table-column 的 slot 传字符串 */
	const Host = {
		components: { XqTable, XqTableColumn },
		props: {
			posts: { type: Array, default: () => [] },
			dynamicSlot: { type: Boolean, default: false },
		},
		template: `<xq-table :data="posts" :dynamic-slot="dynamicSlot">
			<xq-table-column prop="postName" label="岗位名称" />
			<xq-table-column prop="action" label="操作" slot="action" />
			<template #action="{ row, rowIndex }"><text class="dyn">{{ row.postCode }}#{{ rowIndex }}</text></template>
			<template #cell><text class="static">静态</text></template>
		</xq-table>`,
	}

	const mountHost = (props: Record<string, any> = {}) =>
		mountXq(Host as any, { props: { posts, ...props }, global: { components: BASE_PARTS } })

	it('dynamicSlot=true：xq-table-column slot="action" 交给父组件 #action', async () => {
		const w = mountHost({ dynamicSlot: true })
		await flush()
		expect(w.findAll('.dyn').map((n: any) => n.text())).toEqual(['CEO#0', 'COO#1'])
		expect(w.find('.static').exists()).toBe(false)
		w.unmount()
	})

	it('默认关闭：回落静态 #cell', async () => {
		const w = mountHost()
		await flush()
		expect(w.find('.dyn').exists()).toBe(false)
		expect(w.findAll('.static').length).toBe(2)
		w.unmount()
	})
})
