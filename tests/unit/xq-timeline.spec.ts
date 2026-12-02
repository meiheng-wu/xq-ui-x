import { describe, it, expect } from 'vitest'
import { mountXq, classesOf, flush } from '../helpers'
import XqTimeLine from '../../uni_modules/xq-ui/components/xq-time-line/xq-time-line.uvue'
import XqTimeLineItem from '../../uni_modules/xq-ui/components/xq-time-line-item/xq-time-line-item.uvue'

/** 容器 + 3 个节点的宿主，第一个节点属性由外部注入 */
const Host = {
  components: { XqTimeLine, XqTimeLineItem },
  props: {
    reverse: { type: Boolean, default: false },
    mode: { type: String, default: 'start' },
    timestamp: { type: String, default: '2026-12-01 09:00' },
    placement: { type: String, default: 'bottom' },
    hideTimestamp: { type: Boolean, default: false },
    itemType: { type: String, default: '' },
    color: { type: String, default: '' },
    size: { type: String, default: 'normal' },
    icon: { type: String, default: '' },
    hollow: { type: Boolean, default: false },
    center: { type: Boolean, default: false },
    last: { type: Boolean, default: false },
  },
  template: `<xq-time-line :mode="mode" :reverse="reverse">
      <xq-time-line-item :timestamp="timestamp" :placement="placement" :hide-timestamp="hideTimestamp"
        :type="itemType" :color="color" :size="size" :icon="icon" :hollow="hollow" :center="center" :last="last">
        <text class="c1">内容一</text>
      </xq-time-line-item>
      <xq-time-line-item timestamp="2026-12-01 10:00"><text class="c2">内容二</text></xq-time-line-item>
      <xq-time-line-item timestamp="2026-12-01 11:00"><text class="c3">内容三</text></xq-time-line-item>
    </xq-time-line>`,
}

const mountHost = async (props: Record<string, unknown> = {}) => {
  const w = mountXq(Host as any, { props })
  await flush()
  return w
}

describe('xq-time-line 容器', () => {
  it('mode 与 reverse 落到根节点类名', async () => {
    const w = await mountHost({ mode: 'alternate', reverse: true })
    const classes = classesOf(w.find('.xq-time-line').element)
    expect(classes).toContain('xq-time-line--alternate')
    expect(classes).toContain('xq-time-line--reverse')
    w.unmount()
  })

  it('3 个节点：默认 start 模式画 2 段连接线（末节点不画）', async () => {
    const w = await mountHost()
    expect(w.findAll('.xq-time-line-item').length).toBe(3)
    expect(w.findAll('.xq-time-line-item__tail').length).toBe(2)
    w.unmount()
  })

  it('起点连接线：首项不画，其余节点补到自身圆心（uni-view 会裁剪越界子元素）', async () => {
    const w = await mountHost()
    const starts = w.findAll('.xq-time-line-item__tail-start')
    expect(starts.length).toBe(2)
    expect(starts[0].attributes('style')).toContain('height: 10px')
    w.unmount()
  })

  it('起点连接线随节点尺寸变化：icon 节点补到 14px', async () => {
    const IconHost = {
      components: { XqTimeLine, XqTimeLineItem },
      template: `<xq-time-line>
                 <xq-time-line-item timestamp="a"><text>一</text></xq-time-line-item>
                 <xq-time-line-item timestamp="b" icon="star"><text>二</text></xq-time-line-item>
               </xq-time-line>`,
    }
    const w = mountXq(IconHost as any)
    await flush()
    expect(w.findAll('.xq-time-line-item__tail-start')[0].attributes('style')).toContain('height: 14px')
    w.unmount()
  })

  it('center 模式不画起点连接线（上下半段自带占位）', async () => {
    const CenterHost = {
      components: { XqTimeLine, XqTimeLineItem },
      template: `<xq-time-line>
                 <xq-time-line-item timestamp="a" center><text>一</text></xq-time-line-item>
                 <xq-time-line-item timestamp="b" center><text>二</text></xq-time-line-item>
               </xq-time-line>`,
    }
    const w = mountXq(CenterHost as any)
    await flush()
    expect(w.findAll('.xq-time-line-item__tail-start').length).toBe(0)
    expect(w.findAll('.xq-time-line-item__tail--half').length).toBe(4)
    w.unmount()
  })

  it('customClass / customStyle 合并到根节点', () => {
    const w = mountXq(XqTimeLine, { props: { customClass: 'my-timeline', customStyle: 'padding: 4px;' } })
    expect(classesOf(w.element)).toContain('my-timeline')
    expect(w.attributes('style')).toContain('padding: 4px')
    w.unmount()
  })
})

describe('xq-time-line-item 时间戳', () => {
  it('默认 placement=bottom：时间戳在内容下方', async () => {
    const w = await mountHost()
    expect(w.findAll('.xq-time-line-item__timestamp--bottom').length).toBe(3)
    expect(w.findAll('.xq-time-line-item__timestamp--top').length).toBe(0)
    w.unmount()
  })

  it('placement=top：时间戳在内容上方', async () => {
    const w = await mountHost({ placement: 'top' })
    expect(w.findAll('.xq-time-line-item__timestamp--top').length).toBe(1)
    expect(w.findAll('.xq-time-line-item__timestamp--bottom').length).toBe(2)
    w.unmount()
  })

  it('hideTimestamp 隐藏时间戳', async () => {
    const w = await mountHost({ hideTimestamp: true })
    expect(w.findAll('.xq-time-line-item__timestamp').length).toBe(2)
    w.unmount()
  })

  it('time 属性在 timestamp 为空时回退（兼容旧版）', async () => {
    const Legacy = {
      components: { XqTimeLine, XqTimeLineItem },
      template: `<xq-time-line>
                 <xq-time-line-item title="订单已提交" time="10:01" color="primary">
                   <text class="desc">等待商家确认</text>
                 </xq-time-line-item>
               </xq-time-line>`,
    }
    const w = mountXq(Legacy as any)
    await flush()
    expect(w.find('.xq-time-line-item__timestamp').text()).toBe('10:01')
    expect(w.find('.xq-time-line-item__title').text()).toBe('订单已提交')
    w.unmount()
  })
})

describe('xq-time-line-item 节点', () => {
  it('type=primary 走主题主色变量', async () => {
    const w = await mountHost({ itemType: 'primary' })
    expect(w.find('.xq-time-line-item__node').attributes('style')).toContain('--xq-color-primary')
    w.unmount()
  })

  it('type=danger 映射到色板 error', async () => {
    const w = await mountHost({ itemType: 'danger' })
    expect(w.find('.xq-time-line-item__node').attributes('style')).toContain('--xq-color-error')
    w.unmount()
  })

  it('type 为空时默认取分隔线色', async () => {
    const w = await mountHost()
    expect(w.find('.xq-time-line-item__node').attributes('style')).toContain('--xq-divider-color')
    w.unmount()
  })

  it('color 优先级高于 type', async () => {
    const w = await mountHost({ itemType: 'primary', color: '#0bbd87' })
    const style = w.find('.xq-time-line-item__node').attributes('style') ?? ''
    // jsdom 会把十六进制归一化成 rgb()
    expect(style).toContain('rgb(11, 189, 135)')
    expect(style).not.toContain('--xq-color-primary')
    w.unmount()
  })

  it('size：normal 12px / large 14px', async () => {
    const normal = await mountHost()
    expect(normal.find('.xq-time-line-item__node').attributes('style')).toContain('width: 12px')
    normal.unmount()

    const large = await mountHost({ size: 'large' })
    expect(large.find('.xq-time-line-item__node').attributes('style')).toContain('width: 14px')
    large.unmount()
  })

  it('icon：节点放大为图标底并渲染图标', async () => {
    const w = await mountHost({ icon: 'star' })
    const node = w.find('.xq-time-line-item__node')
    expect(classesOf(node.element)).toContain('xq-time-line-item__node--icon')
    expect(node.attributes('style')).toContain('width: 20px')
    expect(node.find('text').exists()).toBe(true)
    w.unmount()
  })

  it('hollow：白底 + 2px 描边', async () => {
    const w = await mountHost({ itemType: 'success', hollow: true })
    const style = w.find('.xq-time-line-item__node').attributes('style') ?? ''
    expect(style).toContain('--xq-color-success')
    expect(style).toContain('border-width: 2px')
    expect(style).toContain('--xq-bg-color-white')
    w.unmount()
  })

  it('dot 插槽替换默认节点', async () => {
    const DotHost = {
      components: { XqTimeLine, XqTimeLineItem },
      template: `<xq-time-line>
                 <xq-time-line-item timestamp="t">
                   <template #dot><view class="my-dot">1</view></template>
                   <text>内容</text>
                 </xq-time-line-item>
               </xq-time-line>`,
    }
    const w = mountXq(DotHost as any)
    await flush()
    expect(w.find('.my-dot').exists()).toBe(true)
    expect(w.find('.xq-time-line-item__node').exists()).toBe(false)
    w.unmount()
  })

  it('last：强制末项不画连接线', async () => {
    const w = await mountHost({ last: true })
    // 首项不再向右延伸：只剩第 2 个节点的连接线
    expect(w.findAll('.xq-time-line-item__tail').length).toBe(1)
    expect(w.findAll('.xq-time-line-item__tail')[0].element).toBeTruthy()
    w.unmount()
  })
})

describe('xq-time-line 布局', () => {
  it('mode=end：所有节点内容在轴左侧', async () => {
    const w = await mountHost({ mode: 'end' })
    expect(w.findAll('.xq-time-line-item--left').length).toBe(3)
    w.unmount()
  })

  it('mode=alternate：左右交替，第 1 项在右、第 2 项在左', async () => {
    const w = await mountHost({ mode: 'alternate' })
    const items = w.findAll('.xq-time-line-item')
    expect(classesOf(items[0].element)).not.toContain('xq-time-line-item--left')
    expect(classesOf(items[1].element)).toContain('xq-time-line-item--left')
    expect(classesOf(items[2].element)).not.toContain('xq-time-line-item--left')
    // 每个节点多出一个占位，与内容一起把轴挤到中间
    expect(w.findAll('.xq-time-line-item__spacer').length).toBe(3)
    w.unmount()
  })

  it('mode=alternate-reverse：交替方向翻转', async () => {
    const w = await mountHost({ mode: 'alternate-reverse' })
    const items = w.findAll('.xq-time-line-item')
    expect(classesOf(items[0].element)).toContain('xq-time-line-item--left')
    expect(classesOf(items[1].element)).not.toContain('xq-time-line-item--left')
    w.unmount()
  })

  it('start 模式不产生占位，节点靠左', async () => {
    const w = await mountHost()
    expect(w.findAll('.xq-time-line-item__spacer').length).toBe(0)
    expect(w.findAll('.xq-time-line-item--left').length).toBe(0)
    w.unmount()
  })

  it('center：上下各一段线，首项上半段透明', async () => {
    const w = await mountHost({ center: true })
    const items = w.findAll('.xq-time-line-item')
    expect(items.length).toBe(3)
    expect(classesOf(items[0].element)).toContain('xq-time-line-item--center')
    expect(items[0].findAll('.xq-time-line-item__tail--half').length).toBe(2)
    expect(items[0].findAll('.xq-time-line-item__tail--half')[0].attributes('style')).toContain('transparent')
    w.unmount()
  })

  it('reverse：根节点反向排列，连接线仍只缺视觉末项（DOM 首项）', async () => {
    const w = await mountHost({ reverse: true })
    expect(classesOf(w.find('.xq-time-line').element)).toContain('xq-time-line--reverse')
    // 视觉末项是 DOM 首项，它不画向下的线；其余两段都在
    expect(w.findAll('.xq-time-line-item__tail').length).toBe(2)
    w.unmount()
  })
})
