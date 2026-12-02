import { describe, it, expect } from 'vitest'
import { mountXq, flush } from '../helpers'
import XqTreeSelect from '../../uni_modules/xq-ui/components/xq-tree-select/xq-tree-select.uvue'
import type { XqTreeNodeData } from '../../uni_modules/xq-ui/components/xq-tree-select/types'

const data: XqTreeNodeData[] = [
  {
    id: 1,
    label: '华东地区',
    children: [
      { id: 11, label: '上海' },
      { id: 12, label: '杭州' },
      { id: 13, label: '南京' },
    ],
  },
  {
    id: 2,
    label: '华南地区',
    children: [
      { id: 21, label: '广州' },
      { id: 22, label: '深圳' },
    ],
  },
]

const fourLeaves = [11, 12, 21, 22]

const mountSelect = (props: Record<string, any> = {}, options: Record<string, any> = {}) =>
  mountXq(XqTreeSelect, { props: { data, ...props }, ...options })

const tagTexts = (w: any): string[] => w.findAll('.xq-tree-select__tag').map((n: any) => n.find('.xq-tree-select__tag-text').text())

describe('xq-tree-select 触发框标签', () => {
  it('多选未开启 collapse-tags 时展示全部选中项', () => {
    const w = mountSelect({ multiple: true, modelValue: fourLeaves })
    expect(tagTexts(w)).toEqual(['上海', '杭州', '广州', '深圳'])
    expect(w.find('.xq-tree-select__tag-more').exists()).toBe(false)
  })

  it('collapse-tags 按 max-collapse-tags 折叠并显示 +N', () => {
    const w = mountSelect({ multiple: true, modelValue: fourLeaves, collapseTags: true, maxCollapseTags: 2 })
    expect(tagTexts(w)).toEqual(['上海', '杭州'])
    expect(w.find('.xq-tree-select__tag-more').text()).toBe('+2')
  })

  it('collapse-tags 且全部展示时不出现 +N', () => {
    const w = mountSelect({ multiple: true, modelValue: [11, 12], collapseTags: true, maxCollapseTags: 2 })
    expect(tagTexts(w)).toEqual(['上海', '杭州'])
    expect(w.find('.xq-tree-select__tag-more').exists()).toBe(false)
  })

  it('wrap 只对未折叠的多选生效', () => {
    const wrap = mountSelect({ multiple: true, modelValue: fourLeaves, wrap: true })
    expect(wrap.find('.xq-tree-select__tags').classes()).toContain('xq-tree-select__tags--wrap')
    const collapse = mountSelect({ multiple: true, modelValue: fourLeaves, wrap: true, collapseTags: true })
    expect(collapse.find('.xq-tree-select__tags').classes()).not.toContain('xq-tree-select__tags--wrap')
  })

  it('单选仍以纯文本回显首个选中项', () => {
    const w = mountSelect({ modelValue: 12 })
    expect(w.find('.xq-tree-select__tag').exists()).toBe(false)
    expect(w.find('.xq-tree-select__label').text()).toBe('杭州')
  })

  it('点击标签关闭按钮移除对应项并派发 removeTag', async () => {
    const w = mountSelect({ multiple: true, modelValue: fourLeaves })
    await w.findAll('.xq-tree-select__tag-close')[1].trigger('click')
    await flush(0)
    expect(w.emitted('removeTag')?.[0]).toEqual([12])
    expect(w.emitted('update:modelValue')?.[0]).toEqual([[11, 21, 22]])
  })

  it('折叠模式下移除标签按可见顺序取真实 key', async () => {
    const w = mountSelect({ multiple: true, modelValue: fourLeaves, collapseTags: true, maxCollapseTags: 2 })
    await w.findAll('.xq-tree-select__tag-close')[1].trigger('click')
    await flush(0)
    expect(w.emitted('removeTag')?.[0]).toEqual([12])
    expect(w.emitted('update:modelValue')?.[0]).toEqual([[11, 21, 22]])
  })
})

describe('xq-tree-select 级联选中态', () => {
  const rows = (w: any) => w.findAll('.xq-tree-select__node')
  const label = (row: any) => row.find('.xq-tree-select__node-label').text()
  const checkedRows = (w: any) => rows(w).filter((r: any) => r.find('.xq-tree-select__node-label--checked').exists()).map((r: any) => label(r))

  /** 面板只在展开后渲染，断言节点前先点开触发框 */
  const openPanel = async (w: any) => {
    await w.find('.xq-tree-select__trigger').trigger('click')
    await flush(30)
  }

  it('子树全部勾选的父节点按已选中高亮（蓝字 + 行尾对勾）', async () => {
    const w = mountSelect({ multiple: true, modelValue: fourLeaves, defaultExpandedKeys: [1, 2] })
    await openPanel(w)
    // 华东地区只勾了部分子节点 → 半选不高亮；华南地区子节点全勾 → 高亮
    expect(checkedRows(w)).toEqual(['上海', '杭州', '华南地区', '广州', '深圳'])
    const huanan = rows(w).find((r: any) => label(r) === '华南地区')
    expect(huanan.find('.xq-tree-select__check').exists()).toBe(true)
    expect(huanan.find('.xq-tree-select__checkbox--checked').exists()).toBe(true)
  })

  it('半选父节点不高亮，仅显示半选复选框', async () => {
    const w = mountSelect({ multiple: true, modelValue: [11, 12], defaultExpandedKeys: [1, 2] })
    await openPanel(w)
    const huadong = rows(w).find((r: any) => label(r) === '华东地区')
    expect(huadong.find('.xq-tree-select__node-label--checked').exists()).toBe(false)
    expect(huadong.find('.xq-tree-select__checkbox--indeterminate').exists()).toBe(true)
  })

  it('checkStrictly 下只按 key 集合高亮', async () => {
    const w = mountSelect({ multiple: true, checkStrictly: true, modelValue: [1, 11], defaultExpandedKeys: [1, 2] })
    await openPanel(w)
    expect(checkedRows(w)).toEqual(['华东地区', '上海'])
  })
})

describe('xq-tree-select 多选数量限制', () => {
  const rowOf = (w: any, name: string) => w.findAll('.xq-tree-select__node').find((r: any) => r.find('.xq-tree-select__node-label').text() === name)

  const openPanel = async (w: any) => {
    await w.find('.xq-tree-select__trigger').trigger('click')
    await flush(30)
  }

  it('点父级放不下时按剩余名额尽量勾选（父级变半选）并派发 limit-exceed', async () => {
    // 已选 1 个（上海），上限 2：点华南地区（广州 / 深圳 2 个叶子）只勾广州
    const w = mountSelect({ multiple: true, multipleLimit: 2, modelValue: [11], defaultExpandedKeys: [1, 2] })
    await openPanel(w)
    await rowOf(w, '华南地区').trigger('click')
    await flush(0)
    expect(w.emitted('update:modelValue')?.[0]).toEqual([[11, 21]])
    expect((w.emitted('check')?.[0] as any[])[0]).toEqual([11, 21])
    expect(w.emitted('limitExceed')?.[0]).toEqual([2])
    expect(rowOf(w, '广州').find('.xq-tree-select__node-label--checked').exists()).toBe(true)
    expect(rowOf(w, '深圳').find('.xq-tree-select__node-label--checked').exists()).toBe(false)
    expect(rowOf(w, '华南地区').find('.xq-tree-select__checkbox--indeterminate').exists()).toBe(true)
  })

  it('名额已用尽时点父级整体拦截，不产生任何勾选', async () => {
    const w = mountSelect({ multiple: true, multipleLimit: 2, modelValue: [11, 12], defaultExpandedKeys: [1, 2] })
    await openPanel(w)
    await rowOf(w, '华南地区').trigger('click')
    await flush(0)
    expect(w.emitted('update:modelValue')).toBeUndefined()
    expect(w.emitted('check')).toBeUndefined()
    expect(w.emitted('limitExceed')?.[0]).toEqual([2])
  })

  it('名额已用尽时点单个叶子仍整体拦截', async () => {
    const w = mountSelect({ multiple: true, multipleLimit: 2, modelValue: [11, 12], defaultExpandedKeys: [1, 2] })
    await openPanel(w)
    await rowOf(w, '深圳').trigger('click')
    await flush(0)
    expect(w.emitted('update:modelValue')).toBeUndefined()
    expect(w.emitted('limitExceed')?.[0]).toEqual([2])
  })

  it('放得下时点父级仍全选整个子树', async () => {
    const w = mountSelect({ multiple: true, multipleLimit: 3, modelValue: [11], defaultExpandedKeys: [1, 2] })
    await openPanel(w)
    await rowOf(w, '华南地区').trigger('click')
    await flush(0)
    expect(w.emitted('update:modelValue')?.[0]).toEqual([[11, 21, 22]])
    expect(w.emitted('limitExceed')).toBeUndefined()
  })
})
