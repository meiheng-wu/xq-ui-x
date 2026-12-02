import { describe, it, expect } from 'vitest'
import { mountXq, classesOf, flush } from '../helpers'
import XqTree from '../../uni_modules/xq-ui/components/xq-tree/xq-tree.uvue'
import type { XqTreeData } from '../../uni_modules/xq-ui/components/xq-tree/types'

const data: XqTreeData[] = [
  {
    id: 1,
    label: '一级 1',
    children: [
      {
        id: 11,
        label: '二级 1-1',
        children: [
          { id: 111, label: '三级 1-1-1' },
          { id: 112, label: '三级 1-1-2' },
        ],
      },
      { id: 12, label: '二级 1-2' },
    ],
  },
  {
    id: 2,
    label: '一级 2',
    children: [
      { id: 21, label: '二级 2-1' },
      { id: 22, label: '二级 2-2', disabled: true },
    ],
  },
]

const mountTree = (props: Record<string, any> = {}) => mountXq(XqTree, { props: { data, ...props } })

const rowsOf = (w: any) => w.findAll('.xq-tree__node')
const labelsOf = (w: any) => w.findAll('.xq-tree__label').map((n: any) => n.text())
const checkboxesOf = (w: any) => w.findAll('.xq-tree__checkbox')

describe('xq-tree 渲染与展开', () => {
  it('默认只渲染根节点', () => {
    const w = mountTree()
    expect(labelsOf(w)).toEqual(['一级 1', '一级 2'])
  })

  it('default-expand-all 展开全部层级', () => {
    const w = mountTree({ defaultExpandAll: true })
    expect(labelsOf(w)).toEqual(['一级 1', '二级 1-1', '三级 1-1-1', '三级 1-1-2', '二级 1-2', '一级 2', '二级 2-1', '二级 2-2'])
  })

  it('default-expanded-keys 控制初始展开', () => {
    const w = mountTree({ defaultExpandedKeys: [1] })
    expect(labelsOf(w)).toEqual(['一级 1', '二级 1-1', '二级 1-2', '一级 2'])
  })

  it('点击节点展开并派发 node-expand / node-collapse', async () => {
    const w = mountTree()
    await rowsOf(w)[0].trigger('click')
    expect(w.emitted('node-expand')?.length).toBe(1)
    expect(labelsOf(w)).toEqual(['一级 1', '二级 1-1', '二级 1-2', '一级 2'])
    await rowsOf(w)[0].trigger('click')
    expect(w.emitted('node-collapse')?.length).toBe(1)
    expect(labelsOf(w)).toEqual(['一级 1', '一级 2'])
  })

  it('expand-on-click-node=false 时点节点不展开，点箭头才展开', async () => {
    const w = mountTree({ expandOnClickNode: false })
    await rowsOf(w)[0].trigger('click')
    expect(w.emitted('node-click')?.length).toBe(1)
    expect(labelsOf(w)).toEqual(['一级 1', '一级 2'])
    await w.findAll('.xq-tree__toggle')[0].trigger('click')
    expect(labelsOf(w)).toEqual(['一级 1', '二级 1-1', '二级 1-2', '一级 2'])
  })

  it('展开箭头默认是 CSS 实心三角：展开旋转 90°，叶子不渲染', async () => {
    const w = mountTree({ defaultExpandedKeys: [1] })
    const toggles = w.findAll('.xq-tree__toggle')
    expect(toggles[0].find('.xq-tree__caret').exists()).toBe(true)
    expect(classesOf(toggles[0].element)).toContain('xq-tree__toggle--expanded')
    expect(classesOf(toggles[1].element)).toContain('xq-tree__toggle--collapsed')
    expect(w.findAll('.xq-tree__caret').length).toBe(3)
  })

  it('icon 属性可换成内置字体图标，此时不渲染 CSS 三角', () => {
    const w = mountTree({ icon: 'play' })
    expect(w.findAll('.xq-tree__caret').length).toBe(0)
    expect(w.findAll('.xq-tree__toggle .xq-icon').length).toBe(2)
  })

  it('手风琴模式：展开一个根节点会收起同级已展开节点', async () => {
    const w = mountTree({ accordion: true, defaultExpandedKeys: [1] })
    expect(rowsOf(w).length).toBe(4)
    await w.findAll('.xq-tree__toggle')[3].trigger('click') // 一级 2 的箭头
    expect(labelsOf(w)).toEqual(['一级 1', '一级 2', '二级 2-1', '二级 2-2'])
  })
})

describe('xq-tree 复选框', () => {
  it('级联勾选：勾父节点带动全部子孙', async () => {
    const w = mountTree({ showCheckbox: true, defaultExpandAll: true })
    await checkboxesOf(w)[0].trigger('click')
    expect(w.emitted('check')?.length).toBe(1)
    expect(w.findAll('.xq-tree__checkbox--checked').length).toBe(5)
    expect((w.vm as any).getCheckedKeys()).toEqual([1, 11, 111, 112, 12])
  })

  it('部分勾选时父节点为半选态，check 事件回传半选 key', async () => {
    const w = mountTree({ showCheckbox: true, defaultExpandAll: true })
    await checkboxesOf(w)[1].trigger('click') // 二级 1-1
    expect(w.findAll('.xq-tree__checkbox--indeterminate').length).toBe(1)
    const info = w.emitted('check')?.[0]?.[1] as any
    expect(info.checkedKeys).toEqual([11, 111, 112])
    expect(info.halfCheckedKeys).toEqual([1])
  })

  it('check-strictly 父子互不关联', async () => {
    const w = mountTree({ showCheckbox: true, checkStrictly: true, defaultExpandAll: true })
    await checkboxesOf(w)[0].trigger('click')
    expect(w.findAll('.xq-tree__checkbox--checked').length).toBe(1)
    expect((w.vm as any).getCheckedKeys()).toEqual([1])
  })

  it('default-checked-keys 由叶子反推父节点全选', () => {
    const w = mountTree({ showCheckbox: true, defaultExpandAll: true, defaultCheckedKeys: [111, 112] })
    expect((w.vm as any).getCheckedKeys()).toEqual([11, 111, 112])
    expect((w.vm as any).getHalfCheckedKeys()).toEqual([1])
  })

  it('禁用节点点击复选框无响应', async () => {
    const w = mountTree({ showCheckbox: true, defaultExpandAll: true })
    await checkboxesOf(w)[7].trigger('click') // 二级 2-2 disabled
    expect(w.emitted('check')).toBeUndefined()
  })

  it('setCheckedKeys / setChecked 可程序化设置勾选', async () => {
    const w = mountTree({ showCheckbox: true, defaultExpandAll: true })
    ;(w.vm as any).setCheckedKeys([21])
    await flush()
    expect((w.vm as any).getCheckedKeys()).toEqual([2, 21])
    ;(w.vm as any).setChecked(21, false)
    await flush()
    expect((w.vm as any).getCheckedKeys()).toEqual([])
  })
})

describe('xq-tree 过滤与当前节点', () => {
  it('filter 保留命中节点及其祖先，并清空后恢复', async () => {
    const w = mountTree()
    ;(w.vm as any).filter('三级')
    await flush()
    expect(labelsOf(w)).toEqual(['一级 1', '二级 1-1', '三级 1-1-1', '三级 1-1-2'])
    ;(w.vm as any).filter('')
    await flush()
    expect(labelsOf(w)).toEqual(['一级 1', '一级 2'])
  })

  it('filter-node-method 自定义匹配规则', async () => {
    const w = mountTree({ filterNodeMethod: (_v: string, item: XqTreeData) => item.id === 21 })
    ;(w.vm as any).filter('x')
    await flush()
    expect(labelsOf(w)).toEqual(['一级 2', '二级 2-1'])
  })

  it('highlight-current 点击节点高亮并派发 current-change', async () => {
    const w = mountTree({ highlightCurrent: true })
    await rowsOf(w)[0].trigger('click')
    expect(w.emitted('current-change')?.length).toBe(1)
    expect(classesOf(rowsOf(w)[0].element)).toContain('xq-tree__node--current')
  })

  it('选中节点后禁用节点不派发事件、空数据展示空文案', async () => {
    const empty = mountXq(XqTree, { props: { data: [], emptyText: '没有节点' } })
    expect(empty.find('.xq-tree__empty-text').text()).toBe('没有节点')
  })
})

describe('xq-tree 字段映射与点击勾选', () => {
  it('props 映射 label / children / disabled 与 nodeKey', () => {
    const mapped: XqTreeData[] = [
      {
        key: 'm1',
        name: '前端',
        items: [
          { key: 'm1-1', name: 'Vue' },
          { key: 'm1-2', name: '小程序', forbidden: true },
        ],
      },
    ]
    const w = mountXq(XqTree, {
      props: {
        data: mapped,
        nodeKey: 'key',
        props: { label: 'name', children: 'items', disabled: 'forbidden' },
        defaultExpandAll: true,
        showCheckbox: true,
      },
    })
    expect(labelsOf(w)).toEqual(['前端', 'Vue', '小程序'])
    expect(w.findAll('.xq-tree__checkbox--disabled').length).toBe(1)
  })

  it('check-on-click-leaf 默认点击叶子节点即勾选', async () => {
    const w = mountTree({ showCheckbox: true, defaultExpandAll: true })
    await rowsOf(w)[2].trigger('click') // 三级 1-1-1
    expect(w.emitted('check-change')?.length).toBe(1)
    expect((w.vm as any).getCheckedKeys()).toEqual([111])
  })

  it('check-on-click-node 点击父节点切换勾选而非展开', async () => {
    const w = mountTree({ showCheckbox: true, checkOnClickNode: true })
    await rowsOf(w)[0].trigger('click')
    expect((w.vm as any).getCheckedKeys()).toEqual([1, 11, 111, 112, 12])
    expect(labelsOf(w)).toEqual(['一级 1', '一级 2'])
  })
})

describe('xq-tree 懒加载与增删', () => {  it('lazy + load：展开时加载子节点', async () => {
    const w = mountXq(XqTree, {
      props: {
        data: [{ id: 'l1', label: '华东' }],
        lazy: true,
        load: (node: any, resolve: (list: XqTreeData[]) => void) => {
          resolve([{ id: `${node.key}-a`, label: '上海' }])
        },
      },
    })
    await w.findAll('.xq-tree__toggle')[0].trigger('click')
    await flush()
    expect(labelsOf(w)).toEqual(['华东', '上海'])
  })

  it('append / remove 实例方法增删节点', async () => {
    const w = mountTree()
    ;(w.vm as any).append({ id: 3, label: '一级 3' })
    await flush()
    expect(labelsOf(w)).toEqual(['一级 1', '一级 2', '一级 3'])
    ;(w.vm as any).remove(3)
    await flush()
    expect(labelsOf(w)).toEqual(['一级 1', '一级 2'])
  })

  it('insertBefore / insertAfter 按参考节点插入', async () => {
    const w = mountTree()
    ;(w.vm as any).insertBefore({ id: 'a', label: '插入前' }, 2)
    await flush()
    expect(labelsOf(w)).toEqual(['一级 1', '插入前', '一级 2'])
    ;(w.vm as any).insertAfter({ id: 'b', label: '插入后' }, 2)
    await flush()
    expect(labelsOf(w)).toEqual(['一级 1', '插入前', '一级 2', '插入后'])
  })
})
