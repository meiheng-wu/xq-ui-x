import { describe, it, expect } from 'vitest'
import { mountXq, classesOf, flush } from '../helpers'
import XqTablePlus from '../../uni_modules/xq-ui/components/xq-table-plus/xq-table-plus.uvue'
import XqTable from '../../uni_modules/xq-ui/components/xq-table/xq-table.uvue'
import XqTr from '../../uni_modules/xq-ui/components/xq-tr/xq-tr.uvue'
import XqTh from '../../uni_modules/xq-ui/components/xq-th/xq-th.uvue'
import XqTd from '../../uni_modules/xq-ui/components/xq-td/xq-td.uvue'
import XqTreeTable from '../../uni_modules/xq-ui/components/xq-tree-table/xq-tree-table.uvue'
import XqPagination from '../../uni_modules/xq-ui/components/xq-pagination/xq-pagination.uvue'
import type { XqTableRow } from '../../uni_modules/xq-ui/components/xq-table/types'

const PARTS = {
	'xq-table': XqTable,
	'xq-tr': XqTr,
	'xq-th': XqTh,
	'xq-td': XqTd,
	'xq-tree-table': XqTreeTable,
	'xq-pagination': XqPagination,
}

const COLUMNS = [
	{ type: 'index' as const, title: '序号' },
	{ prop: 'name', title: '商品' },
	{ prop: 'stock', title: '库存' },
	{ prop: 'sales', title: '销量' },
]

const ROWS: XqTableRow[] = Array.from({ length: 23 }, (_, i) => ({ id: i + 1, name: `商品 ${i + 1}`, stock: i, sales: 100 - i }))

const mountPlus = (props: Record<string, any> = {}, slots: Record<string, any> = {}) =>
	mountXq(XqTablePlus, { props: { columns: COLUMNS, data: ROWS, rowKey: 'id', ...props }, slots, global: { components: PARTS } })

/** 表头里出现的列标题（排除工具栏） */
const headTitles = (wrapper: any): string[] =>
	Array.from(wrapper.findAll('.xq-table__th-inner')).map((n: any) => n.text().replace(/\s+/g, ''))

/** 数据行（xq-table-plus 里除表头行外的 .xq-table__row） */
const bodyRows = (wrapper: any): any[] => wrapper.findAll('.xq-table__row').filter((n: any) => !n.classes().includes('xq-table__row--hidden') && !n.find('.xq-table__th').exists())

/** 某一列（按列标题定位）的数据单元格文本 */
const columnTexts = (wrapper: any, title: string): string[] => {
	const titles = headTitles(wrapper)
	const idx = titles.indexOf(title)
	if (idx < 0) return []
	return bodyRows(wrapper).map((row: any) => row.findAll('.xq-table__td')[idx]?.text() ?? '')
}

/**
 * P1 补底 spec — xq-table-plus
 * 机器生成骨架 + 关键行为断言。
 * 目标: 能挂载 + catch 回归，不追求全路径。
 */
describe('xq-table-plus', () => {
  it('能挂载渲染根节点', () => {
    const wrapper = mountXq(XqTablePlus)
    expect(wrapper.exists()).toBe(true)
    expect(wrapper.element).toBeTruthy()
  })

  it('根节点带 xq-table-plus 类名', () => {
    const wrapper = mountXq(XqTablePlus)
    const cls = (wrapper.element as Element).getAttribute('class') ?? ''
    expect(cls).toContain('xq-table-plus')
  })

  it('默认 Props 不抛错', () => {
    expect(() => mountXq(XqTablePlus)).not.toThrow()
  })
})

describe('xq-table-plus · 集成分页', () => {
  it('默认不渲染分页', () => {
    const wrapper = mountPlus()
    expect(wrapper.find('.xq-table-plus__pagination').exists()).toBe(false)
  })

  it('pagination=true 渲染分页，total 缺省取 data 长度', () => {
    const wrapper = mountPlus({ pagination: true })
    const pager = wrapper.findComponent(XqPagination)
    expect(pager.exists()).toBe(true)
    expect(pager.props('total')).toBe(23)
  })

  it('pagination 对象透传 layout / pageSizes / background，用户 total 优先', () => {
    const wrapper = mountPlus({ pagination: { layout: 'prev, pager, next', pageSizes: [5, 10], background: true, total: 99 } })
    const pager = wrapper.findComponent(XqPagination)
    expect(pager.props('layout')).toBe('prev, pager, next')
    expect(pager.props('pageSizes')).toEqual([5, 10])
    expect(pager.props('background')).toBe(true)
    expect(pager.props('total')).toBe(99)
  })

  it('dataPageable 开启后按页切分 data，序号列换算为全局序号', async () => {
    const wrapper = mountPlus({ pagination: { defaultPageSize: 5, defaultCurrentPage: 1 }, dataPageable: true })
    await flush()
    expect(bodyRows(wrapper).length).toBe(5)
    expect(headTitles(wrapper)).toEqual(['序号', '商品', '库存', '销量'])
    expect(columnTexts(wrapper, '序号')).toEqual(['1', '2', '3', '4', '5'])
  })

  it('翻页后触发 pagination-change 且切到对应页，序号续接', async () => {
    const wrapper = mountPlus({ pagination: { defaultPageSize: 5 }, dataPageable: true })
    const pager = wrapper.findComponent(XqPagination)
    ;(pager.vm as any).goTo(2)
    await flush()
    expect(wrapper.emitted('pagination-change')?.[0]).toEqual([2, 5])
    expect(wrapper.emitted('current-change')?.[0]).toEqual([2])
    expect(wrapper.emitted('update:currentPage')?.[0]).toEqual([2])
    expect(bodyRows(wrapper).length).toBe(5)
    expect(columnTexts(wrapper, '序号')).toEqual(['6', '7', '8', '9', '10'])
    expect(columnTexts(wrapper, '商品')[0]).toBe('商品 6')
  })

  it('dataPageable 关闭时 data 原样渲染（服务端分页场景）', async () => {
    const wrapper = mountPlus({ pagination: { defaultPageSize: 5 } })
    await flush()
    expect(bodyRows(wrapper).length).toBe(23)
  })

  it('tree 模式 dataPageable 按顶层节点切分', () => {
    const treeRows: XqTableRow[] = [
      { id: 1, name: 'A', children: [{ id: 11, name: 'A-1' }] },
      { id: 2, name: 'B' },
      { id: 3, name: 'C' },
    ]
    const wrapper = mountPlus({ tree: true, data: treeRows, pagination: { defaultPageSize: 2 }, dataPageable: true, columns: [{ prop: 'name', title: '名称' }] })
    const tree = wrapper.findComponent(XqTreeTable)
    expect(tree.props('data').length).toBe(2)
  })
})

describe('xq-table-plus · 工具栏与头部插槽', () => {
  it('默认不渲染工具栏', () => {
    const wrapper = mountPlus({ showColumnSetting: false })
    expect(wrapper.find('.xq-table-plus__toolbar').exists()).toBe(false)
  })

  it('title 属性渲染到工具栏左侧', () => {
    const wrapper = mountPlus({ title: '商品列表' })
    expect(wrapper.find('.xq-table-plus__title').text()).toBe('商品列表')
  })

  it('#title 插槽优先于 title 属性', () => {
    const wrapper = mountPlus({ title: '商品列表' }, { title: '<text class="custom-title">自定义标题</text>' })
    expect(wrapper.find('.custom-title').text()).toBe('自定义标题')
    expect(wrapper.find('.xq-table-plus__title').exists()).toBe(false)
  })

  it('#toolbar 插槽渲染在工具栏内', () => {
    const wrapper = mountPlus({}, { toolbar: '<view class="custom-tool">刷新</view>' })
    expect(wrapper.find('.xq-table-plus__toolbar .custom-tool').exists()).toBe(true)
  })

  it('showColumnSetting=false 时不渲染列设置图标，工具栏仅随 title / 插槽出现', () => {
    const wrapper = mountPlus({ showColumnSetting: false, title: 'T' })
    expect(wrapper.find('.xq-table-plus__setting-trigger').exists()).toBe(false)
    expect(wrapper.find('.xq-table-plus__toolbar').exists()).toBe(true)
  })
})

describe('xq-table-plus · 列设置', () => {
  it('默认渲染列设置图标（setting）', () => {
    const wrapper = mountPlus()
    expect(wrapper.find('.xq-table-plus__setting-trigger').exists()).toBe(true)
  })

  it('列 visible=false 默认隐藏', () => {
    const wrapper = mountPlus({ columns: [{ prop: 'name', title: '商品' }, { prop: 'stock', title: '库存', visible: false }] })
    const titles = headTitles(wrapper)
    expect(titles).toEqual(['商品'])
  })

  it('受控 visibleColumnKeys 决定可见列', () => {
    const wrapper = mountPlus({ visibleColumnKeys: ['name'] })
    const titles = headTitles(wrapper)
    expect(titles[0]).toBe('序号')
    expect(titles).toContain('商品')
    expect(titles).not.toContain('库存')
  })

  it('hideColumn 隐藏后触发 column-visible-change，getVisibleColumns 同步', async () => {
    const wrapper = mountPlus()
    ;(wrapper.vm as any).hideColumn('stock')
    await flush()
    const ev = wrapper.emitted('column-visible-change')
    expect(ev).toHaveLength(1)
    expect(ev?.[0][1]).toEqual(['stock'])
    expect(headTitles(wrapper)).not.toContain('库存')
    expect((wrapper.vm as any).getVisibleColumnKeys()).toEqual(['name', 'sales'])
    expect((wrapper.vm as any).getVisibleColumns().map((c: any) => c.prop).filter((p: any) => p !== undefined)).toEqual(['name', 'sales'])
    expect(wrapper.emitted('update:visibleColumnKeys')?.[0]).toEqual([['name', 'sales']])
  })

  it('showColumn / resetColumns 恢复显示', async () => {
    const wrapper = mountPlus()
    ;(wrapper.vm as any).hideColumn('stock')
    await flush()
    ;(wrapper.vm as any).hideColumn('sales')
    await flush()
    ;(wrapper.vm as any).showColumn('stock')
    await flush()
    expect(headTitles(wrapper)).toContain('库存')
    ;(wrapper.vm as any).resetColumns()
    await flush()
    expect(headTitles(wrapper)).toContain('销量')
  })

  it('只剩一列时忽略隐藏（表格不能一列不剩）', async () => {
    const wrapper = mountPlus({ columns: [{ prop: 'name', title: '商品' }] })
    ;(wrapper.vm as any).hideColumn('name')
    await flush()
    expect(wrapper.emitted('column-visible-change')).toBeUndefined()
    expect(headTitles(wrapper)).toEqual(['商品'])
  })

  it('无字段名的特殊列（index / selection）不进入列设置面板、始终显示', () => {
    const wrapper = mountPlus()
    expect((wrapper.vm as any).getVisibleColumnKeys()).toEqual(['name', 'stock', 'sales'])
    expect(headTitles(wrapper)).toEqual(['序号', '商品', '库存', '销量'])
  })

  it('tree 模式同样应用列显隐', async () => {
    const wrapper = mountPlus({ tree: true, data: [{ id: 1, name: 'A' }], showColumnSetting: true })
    ;(wrapper.vm as any).hideColumn('sales')
    await flush()
    const tree = wrapper.findComponent(XqTreeTable)
    expect(tree.props('columns').map((c: any) => c.prop ?? c.key ?? '')).toEqual(['', 'name', 'stock'])
  })

  it('列 visible=false 的列可通过 showColumn 唤回', async () => {
    const wrapper = mountPlus({ columns: [{ prop: 'name', title: '商品' }, { prop: 'stock', title: '库存', visible: false }, { prop: 'sales', title: '销量' }] })
    expect(headTitles(wrapper)).toEqual(['商品', '销量'])
    ;(wrapper.vm as any).showColumn('stock')
    await flush()
    expect(headTitles(wrapper)).toEqual(['商品', '库存', '销量'])
    // resetColumns 清空覆盖表，回到 visible 字段初始值
    ;(wrapper.vm as any).resetColumns()
    await flush()
    expect(headTitles(wrapper)).toEqual(['商品', '销量'])
  })

  it('受控模式下 resetColumns 发出初始 keys（回到 visible 字段初始值，而非当前状态）', async () => {
    // 父组件当前把 sales 隐藏了（keys 不含 sales）
    const wrapper = mountPlus({ columns: [{ prop: 'name', title: '商品' }, { prop: 'sales', title: '销量' }], visibleColumnKeys: ['name'] })
    expect(headTitles(wrapper)).toEqual(['商品'])
    ;(wrapper.vm as any).resetColumns()
    await flush()
    const ev = wrapper.emitted('update:visibleColumnKeys')
    expect(ev?.[ev.length - 1]).toEqual([['name', 'sales']])
    const chg = wrapper.emitted('column-visible-change')
    expect(chg?.[chg.length - 1][1]).toEqual([])
  })

  it('受控模式下 hideColumn 只发 update，由父组件回写生效', async () => {
    const wrapper = mountPlus({ visibleColumnKeys: ['name', 'stock'] })
    ;(wrapper.vm as any).hideColumn('stock')
    await flush()
    expect(wrapper.emitted('update:visibleColumnKeys')?.[0]).toEqual([['name']])
    // props 未变，列暂未隐藏（受控）
    expect(headTitles(wrapper)).toContain('库存')
    await wrapper.setProps({ visibleColumnKeys: ['name'] })
    expect(headTitles(wrapper)).not.toContain('库存')
  })

  it('列设置图标悬浮锚定在表格容器右上角（不在工具栏行内）', () => {
    const wrapper = mountPlus({ title: 'T' })
    const anchor = wrapper.find('.xq-table-plus__setting-anchor')
    expect(anchor.exists()).toBe(true)
    expect(anchor.find('.xq-table-plus__setting-trigger').exists()).toBe(true)
    expect(wrapper.find('.xq-table-plus__toolbar').find('.xq-table-plus__setting-trigger').exists()).toBe(false)
    // 无 title / 插槽时工具栏行不渲染，锚点仍在
    const bare = mountPlus()
    expect(bare.find('.xq-table-plus__toolbar').exists()).toBe(false)
    expect(bare.find('.xq-table-plus__setting-anchor').exists()).toBe(true)
  })

  it('columnSettingDisabled / 自定义图标名', () => {
    const wrapper = mountPlus({ columnSettingDisabled: true, columnSettingIcon: 'filter' })
    expect(wrapper.find('.xq-table-plus__setting-trigger--disabled').exists()).toBe(true)
    const triggerIcon = wrapper.find('.xq-table-plus__setting-trigger').findComponent({ name: 'xq-icon' })
    expect(triggerIcon.exists()).toBe(true)
    expect(triggerIcon.props('name')).toBe('filter')
  })
})
