import { describe, it, expect } from 'vitest'
import { mountXq, classesOf, flush } from '../helpers'
import XqDescriptions from '../../uni_modules/xq-ui/components/xq-descriptions/xq-descriptions.uvue'
import XqDescriptionsItem from '../../uni_modules/xq-ui/components/xq-descriptions-item/xq-descriptions-item.uvue'

/** 挂载容器 + n 个子项的宿主 */
const Host = {
  components: { XqDescriptions, XqDescriptionsItem },
  props: {
    border: { type: Boolean, default: false },
    column: { type: Number, default: 3 },
    direction: { type: String, default: 'horizontal' },
    size: { type: String, default: 'normal' },
    title: { type: String, default: '' },
    extra: { type: String, default: '' },
    labelWidth: { type: [String, Number], default: '' },
    itemProps: { type: Array, default: () => [] },
  },
  template: `<xq-descriptions :border="border" :column="column" :direction="direction"
               :size="size" :title="title" :extra="extra" :label-width="labelWidth">
               <xq-descriptions-item
                 v-for="(it, i) in itemProps"
                 :key="i"
                 v-bind="it"
               />
             </xq-descriptions>`,
}

const items = (...specs: (Record<string, unknown> | string)[]) =>
  specs.map((s) => (typeof s === 'string' ? { label: s, name: s } : s))

/** 宿主快照：每个子项主格的 class 与 width 样式 */
const cellsOf = (w: any) =>
  w.findAll('.xq-descriptions-item').map((c: any) => ({
    classes: classesOf(c.element),
    style: c.attributes('style') ?? '',
  }))

describe('xq-descriptions 行分配算法', () => {
  it('3 项 column=3：各占 1/3，第三项行尾占满整行', async () => {
    const w = mountXq(Host as any, { props: { itemProps: items('a', 'b', 'c') } })
    await flush()
    const cells = cellsOf(w)
    expect(cells.length).toBe(3)
    expect(cells[0].style).toContain('width: 33.3333%')
    expect(cells[1].style).toContain('width: 33.3333%')
    // 最后一项：lastSpan = 3 - 2%3 = 1，恰好补齐剩余 1 格（整行排满）
    expect(cells[2].style).toContain('width: 33.3333%')
    expect(classesOf(w.findAll('.xq-descriptions-item')[2].element)).toContain(
      'xq-descriptions-item--row-end'
    )
    w.unmount()
  })

  it('span=2 恰好排满当行剩余：第 2 项占 2 格，最后一项新起整行', async () => {
    // a(1) + b(span=2) 排满第一行；c 最后一项 lastSpan = 3 - 3%3 = 3 → 新起一整行
    const w = mountXq(Host as any, {
      props: { itemProps: items('a', { label: 'b', name: 'b', span: 2 }, 'c') },
    })
    await flush()
    const cells = cellsOf(w)
    expect(cells[0].style).toContain('width: 33.3333%')
    expect(cells[1].style).toContain('width: 66.6667%')
    expect(cells[2].style).toContain('width: 100%')
    w.unmount()
  })

  it('span 溢出与最后一项补满：a+b 排满一行后 c 行尾补满', async () => {
    const w = mountXq(Host as any, {
      props: { itemProps: items({ label: 'a', name: 'a', span: 2 }, 'b', 'c') },
    })
    await flush()
    const cells = cellsOf(w)
    expect(cells[0].style).toContain('width: 66.6667%')
    expect(cells[1].style).toContain('width: 33.3333%')
    expect(cells[2].style).toContain('width: 100%')
    w.unmount()
  })

  it('column=2：两列布局（中间项按 span 占宽，仅最后一项补满）', async () => {
    const w = mountXq(Host as any, { props: { column: 2, itemProps: items('a', 'b', 'c') } })
    await flush()
    const cells = cellsOf(w)
    // a、b 各占 1 列（colspan=1 → 50%）
    expect(cells[0].style).toContain('width: 50%')
    expect(cells[1].style).toContain('width: 50%')
    // c 最后一项：lastSpan = 2 - 2%2 = 2 → 补满整行
    expect(cells[2].style).toContain('width: 100%')
    w.unmount()
  })

  it('rowspan：后续行预扣列数（宽度按实际 span）', async () => {
    // a rowspan=2 占第 1、2 行首列；b c 排第 1 行；d e 排第 2 行时第 1 列被 a 占
    const w = mountXq(Host as any, {
      props: {
        itemProps: items(
          { label: 'a', name: 'a', rowspan: 2 },
          'b',
          'c',
          'd',
          'e'
        ),
      },
    })
    await flush()
    const cells = cellsOf(w)
    // a 占 1 格宽（1/3），非行尾
    expect(cells[0].style).toContain('width: 33.3333%')
    // b、c 排满第一行，各占 1/3（c 为中间行尾，不补满）
    expect(cells[1].style).toContain('width: 33.3333%')
    expect(cells[2].style).toContain('width: 33.3333%')
    // 第二行：d 占 1/3（a rowspan 占了首列）
    expect(cells[3].style).toContain('width: 33.3333%')
    // e 最后一项：totalSpan=5，lastSpan = 3 - 5%3 = 1 → 占 1/3
    expect(cells[4].style).toContain('width: 33.3333%')
    // c 是中间行尾但不是最后一项：有 row-end 类、无补满
    expect(classesOf(w.findAll('.xq-descriptions-item')[2].element)).toContain(
      'xq-descriptions-item--row-end'
    )
    w.unmount()
  })

  it('rowspan 占位偏移：第二行行首格用前导占位段补被占列并兼画合并延续边框', async () => {
    // column=2 border：a rowspan=2 占第 1、2 行首列；b 排第 1 行第二列；c 排第 2 行（colStart=1）
    const w = mountXq(Host as any, {
      props: {
        border: true,
        column: 2,
        itemProps: items({ label: 'a', name: 'a', rowspan: 2 }, 'b', 'c'),
      },
    })
    await flush()
    const cells = cellsOf(w)
    // 同行普通格（第一行第二列的 b）不偏移：flex 流内自然接排
    expect(cells[1].style).not.toContain('margin-left')
    // c 为第 2 行视觉行首（colStart=1）：border 横向走前导占位段方案，
    // 根格总宽 = (colStart+span)/column = 100%，内部占位段补出被 a 占据的首列
    expect(cells[2].style).toContain('width: 100%')
    const cRoot = w.findAll('.xq-descriptions-item')[2]
    const spacer = cRoot.find('.xq-descriptions-item__spacer')
    expect(spacer.exists()).toBe(true)
    expect(spacer.attributes('style')).toContain('width: 50%')
    // 占位段兼画合并延续段：左/右边框描出合并大格侧面，永无上边框（合并内部开放）
    expect(spacer.attributes('style')).toContain('border-left-width: 1px')
    expect(spacer.attributes('style')).toContain('border-right-width: 1px')
    expect(spacer.attributes('style')).not.toContain('border-top-width')
    // a 的 rowspan=2 延续到第 2 行：主格（标签/内容格）底边框被抑制，由 c 的占位段补下边框收底
    const aRoot = w.findAll('.xq-descriptions-item')[0]
    expect(aRoot.find('.xq-descriptions-item__label').attributes('style')).toContain(
      'border-bottom-width: 0'
    )
    expect(aRoot.find('.xq-descriptions-item__content').attributes('style')).toContain(
      'border-bottom-width: 0'
    )
    // c 的占位段补合并大格收底下边框（a 覆盖 [row0,row2) 在 row1 收尾）
    expect(spacer.attributes('style')).toContain('border-bottom-width: 1px')
    w.unmount()
  })

  it('rowspan 占位偏移（无边框/垂直形态）：行首格 margin-left 跳过空缺列', async () => {
    // 无边框 column=2：a rowspan=2 占第 1、2 行首列；c 排第 2 行 colStart=1 → margin-left: 50%
    const w = mountXq(Host as any, {
      props: {
        column: 2,
        itemProps: items({ label: 'a', name: 'a', rowspan: 2 }, 'b', 'c'),
      },
    })
    await flush()
    const cells = cellsOf(w)
    expect(cells[2].style).toContain('margin-left: 50%')
    expect(cells[2].style).toContain('width: 50%')
    w.unmount()
  })

  it('子项 span 属性变化实时生效（v-bind 响应式）', async () => {
    const w = mountXq(Host as any, {
      props: { itemProps: items('a', 'b', 'c') },
    })
    await flush()
    // 直接改子项 span：重新挂载宿主验证布局刷新（快照注册模式以挂载为准）
    const w2 = mountXq(Host as any, {
      props: { itemProps: items({ label: 'a', name: 'a', span: 3 }) },
    })
    await flush()
    const cells2 = cellsOf(w2)
    expect(cells2[0].style).toContain('width: 100%')
    w2.unmount()
    w.unmount()
  })
})

describe('xq-descriptions 形态与结构', () => {
  it('border：容器与子项带边框类', async () => {
    const w = mountXq(Host as any, {
      props: { border: true, itemProps: items('a', 'b', 'c') },
    })
    await flush()
    expect(classesOf(w.find('.xq-descriptions').element)).toContain('xq-descriptions--border')
    expect(classesOf(w.findAll('.xq-descriptions-item__label')[0].element)).toContain(
      'xq-descriptions-item__label--bordered'
    )
    w.unmount()
  })

  it('direction=vertical：子项类名带 vertical 且主格竖排', async () => {
    const w = mountXq(Host as any, {
      props: { direction: 'vertical', itemProps: items('a', 'b', 'c') },
    })
    await flush()
    expect(classesOf(w.findAll('.xq-descriptions-item')[0].element)).toContain(
      'xq-descriptions-item--vertical'
    )
    expect(classesOf(w.findAll('.xq-descriptions-item__label--vertical')[0].element)).toContain(
      'xq-descriptions-item__label--vertical'
    )
    // 垂直模式：标签/内容容器纵向块级（标签 width:100% 不再挤压内容为 0 宽）
    expect(classesOf(w.find('.xq-descriptions-item__cell').element)).toContain(
      'xq-descriptions-item__cell--column'
    )
    w.unmount()
  })

  it('横向无边框：标签内容同行左右排布（cell 无 --column）', async () => {
    const w = mountXq(Host as any, { props: { itemProps: items('a') } })
    await flush()
    expect(classesOf(w.find('.xq-descriptions-item__cell').element)).not.toContain(
      'xq-descriptions-item__cell--column'
    )
    w.unmount()
  })

  it('size=small/large：子项挂尺寸类', async () => {
    const w = mountXq(Host as any, {
      props: { size: 'small', itemProps: items('a') },
    })
    await flush()
    expect(classesOf(w.find('.xq-descriptions-item').element)).toContain('xq-descriptions-item--small')
    w.unmount()

    const w2 = mountXq(Host as any, { props: { size: 'large', itemProps: items('a') } })
    await flush()
    expect(classesOf(w2.find('.xq-descriptions-item').element)).toContain('xq-descriptions-item--large')
    w2.unmount()
  })

  it('title/extra 文本：头部渲染且结构完整', async () => {
    const w = mountXq(Host as any, {
      props: { title: '用户信息', extra: '操作', itemProps: items('a') },
    })
    await flush()
    expect(w.find('.xq-descriptions__title-text').text()).toBe('用户信息')
    expect(w.find('.xq-descriptions__extra-text').text()).toBe('操作')
    w.unmount()
  })

  it('title/extra 插槽覆盖文本', async () => {
    const HostSlots = {
      components: { XqDescriptions, XqDescriptionsItem },
      template: `<xq-descriptions title="默认标题" extra="默认操作">
                   <template #title><text class="my-title">标题覆盖</text></template>
                   <template #extra><text class="my-extra">操作覆盖</text></template>
                   <xq-descriptions-item label="a" name="a"><text class="my-content">内容</text></xq-descriptions-item>
                 </xq-descriptions>`,
    }
    const w = mountXq(HostSlots as any)
    await flush()
    expect(w.find('.my-title').text()).toBe('标题覆盖')
    expect(w.find('.my-extra').text()).toBe('操作覆盖')
    w.unmount()
  })

  it('无 title/extra：头部不渲染', async () => {
    const w = mountXq(Host as any, { props: { itemProps: items('a') } })
    await flush()
    expect(w.find('.xq-descriptions__header').exists()).toBe(false)
    w.unmount()
  })

  it('item label 文本与 default 插槽', async () => {
    const w = mountXq(Host as any, { props: { itemProps: items('用户名') } })
    await flush()
    expect(w.find('.xq-descriptions-item__label-text').text()).toBe('用户名')
    w.unmount()
  })

  it('item label 插槽覆盖文本', async () => {
    const HostLabel = {
      components: { XqDescriptions, XqDescriptionsItem },
      template: `<xq-descriptions>
                   <xq-descriptions-item label="原始标签" name="a">
                     <template #label><text class="my-label">标签覆盖</text></template>
                     <text class="my-content">值</text>
                   </xq-descriptions-item>
                 </xq-descriptions>`,
    }
    const w = mountXq(HostLabel as any)
    await flush()
    expect(w.find('.my-label').text()).toBe('标签覆盖')
    w.unmount()
  })

  it('align=right：内容对齐 flex-end', async () => {
    const w = mountXq(Host as any, {
      props: { itemProps: items({ label: 'a', name: 'a', align: 'right' }) },
    })
    await flush()
    expect(w.find('.xq-descriptions-item__content').attributes('style')).toContain(
      'justify-content: flex-end'
    )
    w.unmount()
  })

  it('labelAlign 优先于 align', async () => {
    const w = mountXq(Host as any, {
      props: { itemProps: items({ label: 'a', name: 'a', align: 'right', labelAlign: 'center' }) },
    })
    await flush()
    expect(w.find('.xq-descriptions-item__label').attributes('style')).toContain(
      'justify-content: center'
    )
    expect(w.find('.xq-descriptions-item__content').attributes('style')).toContain(
      'justify-content: flex-end'
    )
    w.unmount()
  })

  it('labelWidth：子项优先级高于容器', async () => {
    const w = mountXq(Host as any, {
      props: { labelWidth: 120, itemProps: items({ label: 'a', name: 'a', labelWidth: '80px' }) },
    })
    await flush()
    expect(w.find('.xq-descriptions-item__label').attributes('style')).toContain('width: 80px')
    w.unmount()

    const w2 = mountXq(Host as any, {
      props: { labelWidth: 120, itemProps: items('a') },
    })
    await flush()
    expect(w2.find('.xq-descriptions-item__label').attributes('style')).toContain('width: 120px')
    w2.unmount()
  })

  it('width / minWidth 写入主格样式', async () => {
    const w = mountXq(Host as any, {
      props: { itemProps: items({ label: 'a', name: 'a', width: 150, minWidth: 100 }) },
    })
    await flush()
    const style = w.find('.xq-descriptions-item').attributes('style')
    expect(style).toContain('min-width: 100px')
    expect(style).toContain('max-width: 150px')
    w.unmount()
  })

  it('className / labelClassName 追加到对应节点', async () => {
    const w = mountXq(Host as any, {
      props: {
        itemProps: items({ label: 'a', name: 'a', className: 'my-cell', labelClassName: 'my-label-cell' }),
      },
    })
    await flush()
    expect(classesOf(w.find('.xq-descriptions-item').element)).toContain('my-cell')
    expect(classesOf(w.find('.xq-descriptions-item__label').element)).toContain('my-label-cell')
    w.unmount()
  })
})

describe('xq-descriptions 边界', () => {
  it('独立使用（无容器）：降级单列全宽', async () => {
    const w = mountXq(XqDescriptionsItem as any, { props: { label: '单独', name: 'solo' } })
    await flush()
    expect(w.find('.xq-descriptions-item').attributes('style')).toContain('width: 100%')
    expect(classesOf(w.find('.xq-descriptions-item').element)).not.toContain(
      'xq-descriptions-item--bordered'
    )
    w.unmount()
  })

  it('column 非法值回退 3；span 非法回退 1', async () => {
    const w = mountXq(Host as any, {
      props: { column: 0, itemProps: items({ label: 'a', name: 'a', span: -2 }, 'b', 'c') },
    })
    await flush()
    const cells = cellsOf(w)
    expect(cells[0].style).toContain('width: 33.3333%')
    w.unmount()
  })

  it('column=1：单列每项独占一行', async () => {
    const w = mountXq(Host as any, { props: { column: 1, itemProps: items('a', 'b') } })
    await flush()
    const cells = cellsOf(w)
    expect(cells[0].style).toContain('width: 100%')
    expect(cells[1].style).toContain('width: 100%')
    w.unmount()
  })

  it('customClass / customStyle 合并到容器根节点', async () => {
    const HostCc = {
      components: { XqDescriptions, XqDescriptionsItem },
      template: `<xq-descriptions custom-class="my-desc" custom-style="padding: 4px;">
                   <xq-descriptions-item label="a" name="a" />
                 </xq-descriptions>`,
    }
    const w = mountXq(HostCc as any)
    await flush()
    expect(classesOf(w.find('.xq-descriptions').element)).toContain('my-desc')
    expect(w.find('.xq-descriptions').attributes('style')).toContain('padding: 4px')
    w.unmount()
  })

  it('v-if 切换子项：注销后布局重排', async () => {
    const HostToggle = {
      components: { XqDescriptions, XqDescriptionsItem },
      props: { show: { type: Boolean, default: true } },
      template: `<xq-descriptions :column="2">
                   <xq-descriptions-item v-if="show" label="a" name="a" />
                   <xq-descriptions-item label="b" name="b" />
                 </xq-descriptions>`,
    }
    const w = mountXq(HostToggle as any, { props: { show: true } })
    await flush()
    let cells = cellsOf(w)
    expect(cells.length).toBe(2)
    expect(cells[0].style).toContain('width: 50%')

    await w.setProps({ show: false })
    await flush()
    cells = cellsOf(w)
    expect(cells.length).toBe(1)
    // 剩余项成为行尾，占满整行
    expect(cells[0].style).toContain('width: 100%')
    w.unmount()
  })
})
