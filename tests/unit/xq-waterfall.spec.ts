import { describe, it, expect } from 'vitest'
import { mountXq, flush } from '../helpers'
import XqWaterfall from '../../uni_modules/xq-ui/components/xq-waterfall/xq-waterfall.uvue'
import type { XqWaterfallItem } from '../../uni_modules/xq-ui/components/xq-waterfall/types'

/** 可控数据源的宿主组件 */
const Host = {
  components: { XqWaterfall },
  props: {
    items: { type: Array, default: () => [] },
    column: { type: Number, default: 2 },
    mode: { type: String, default: 'measure' },
    imageHeight: { type: Number, default: 100 },
    gutter: { type: Number, default: 12 },
    cellGap: { type: Number, default: 12 },
  },
  emits: ['column-heights'],
  template: `<xq-waterfall :items="items" :column="column" :mode="mode" :image-height="imageHeight"
               :gutter="gutter" :cell-gap="cellGap" ref="wf" @column-heights="(v) => $emit('column-heights', v)">
               <template #item="{ item, column, index }">
                 <view class="host-card">{{ index }}-{{ item.title }}-c{{ column }}</view>
               </template>
             </xq-waterfall>`,
}

const itemsOf = (n: number, withImage = true): XqWaterfallItem[] => {
  const list: XqWaterfallItem[] = []
  for (let i = 0; i < n; i++) {
    list.push({ key: `k${i}`, title: `卡片${i}`, image: withImage ? '/static/logo.png' : '' })
  }
  return list
}

const mountHost = (options = {}) => mountXq(Host as any, options)

describe('xq-waterfall 双实现统一接口（降级分支）', () => {
  it('按 column 渲染列与单元格，非末列带 margin-right，末列没有', async () => {
    const w = mountHost({ props: { items: itemsOf(6), column: 3 } })
    await flush(80)
    expect(w.findAll('.xq-waterfall__column').length).toBe(3)
    expect(w.findAll('.xq-waterfall__cell').length).toBe(6)
    const cols = w.findAll('.xq-waterfall__column')
    expect(cols[0].attributes('style')).toContain('margin-right: 12px')
    expect(cols[2].attributes('style')).not.toContain('margin-right')
    expect(cols[0].attributes('style')).toContain('flex: 1')
    w.unmount()
  })

  it('column 小于 1 时钳制为 1 列', async () => {
    const w = mountHost({ props: { items: itemsOf(3), column: 0 } })
    await flush(80)
    expect(w.findAll('.xq-waterfall__column').length).toBe(1)
    expect(w.findAll('.xq-waterfall__cell').length).toBe(3)
    w.unmount()
  })

  it('keyless 项的数据替换不产生新 DOM id（复用稳定）', async () => {
    const keyless = itemsOf(4).map((it) => ({ title: it.title, image: it.image }))
    const w = mountHost({ props: { items: keyless } })
    await flush(80)
    const idsBefore = w.findAll('.xq-waterfall__cell').map((c) => c.attributes('id'))
    expect(idsBefore.every((id) => typeof id === 'string' && id.startsWith('xqw-'))).toBe(true)
    // 整体替换为内容不同、长度相同的新数组
    const replaced = itemsOf(4).map((it, i) => ({ title: `新卡片${i}`, image: it.image }))
    await w.setProps({ items: replaced })
    await flush(80)
    const idsAfter = w.findAll('.xq-waterfall__cell').map((c) => c.attributes('id'))
    expect(idsAfter).toEqual(idsBefore)
    expect(w.findAll('.host-card')[0].text()).toContain('新卡片0')
    w.unmount()
  })

  it('纯追加走最短列增量放置，column-heights 长度等于列数且随追加增长', async () => {
    const w = mountHost({ props: { items: itemsOf(4), column: 2, mode: 'pre-allocate', imageHeight: 100 } })
    await flush(80)
    const first = w.emitted('column-heights')!.at(-1)![0] as number[]
    expect(first.length).toBe(2)
    // 4 项等高：两列各 2 项，列高 = 2*(100+12)-12 = 212（emit 不含列尾单元格间距）
    expect(first[0]).toBe(212)
    expect(first[1]).toBe(212)
    // 追加 2 项等高：各列再进 1 项，列高 = 3*(100+12)-12 = 324
    const more = itemsOf(6).slice(4)
    const appended = [...itemsOf(4), ...more]
    await w.setProps({ items: appended })
    await flush(80)
    const second = w.emitted('column-heights')!.at(-1)![0] as number[]
    expect(second[0]).toBe(324)
    expect(second[1]).toBe(324)
    expect(w.findAll('.xq-waterfall__cell').length).toBe(6)
    w.unmount()
  })

  it('追加后老单元格不动（列归属不变，仅新增卡片进最矮列）', async () => {
    const w = mountHost({ props: { items: itemsOf(4), column: 2, mode: 'pre-allocate', imageHeight: 100 } })
    await flush(80)
    const before = w.findAll('.host-card').map((c) => c.text())
    expect(before).toEqual(['0-卡片0-c0', '2-卡片2-c0', '1-卡片1-c1', '3-卡片3-c1'])
    await w.setProps({ items: [...itemsOf(4), { title: '追加卡', image: '/static/logo.png' }] })
    await flush(80)
    const after = w.findAll('.host-card').map((c) => c.text())
    expect(after.length).toBe(5)
    // 老卡片按原有列归属全部保留
    before.forEach((t) => expect(after).toContain(t))
    expect(after).toContain('4-追加卡-c0')
    w.unmount()
  })

  it('concat 追加（前缀引用相同）连续多次 sync 不重复渲染', async () => {
    // 复现 demo 场景：realItems.concat 追加，前缀是同一批对象引用。
    // 回归背景：appendItems 未 commit 时，第二次 sync 会把同一批尾部数据重复追加。
    const base = itemsOf(4)
    const w = mountHost({ props: { items: base, column: 2, mode: 'pre-allocate', imageHeight: 100 } })
    await flush(80)
    const more1 = [{ key: 'm1', title: '追加一', image: '/static/logo.png' }, { key: 'm2', title: '追加二', image: '/static/logo.png' }]
    await w.setProps({ items: [...base, ...more1] })
    await flush(80)
    expect(w.findAll('.host-card').length).toBe(6)
    const more2 = [{ key: 'm3', title: '追加三', image: '/static/logo.png' }, { key: 'm4', title: '追加四', image: '/static/logo.png' }]
    await w.setProps({ items: [...base, ...more1, ...more2] })
    await flush(80)
    // 未修复时会重复追加 more1（10 张卡），修复后应为 8 张且内容唯一
    const texts = w.findAll('.host-card').map((c) => c.text())
    expect(texts.length).toBe(8)
    expect(new Set(texts).size).toBe(texts.length)
    w.unmount()
  })

  it('长度收缩或乱序替换走全量重建，不崩且数量正确', async () => {
    const w = mountHost({ props: { items: itemsOf(6), column: 2 } })
    await flush(80)
    await w.setProps({ items: itemsOf(3) })
    await flush(80)
    expect(w.findAll('.xq-waterfall__cell').length).toBe(3)
    // 打散重建：反序数组（前缀引用不一致）
    await w.setProps({ items: itemsOf(4).reverse() })
    await flush(80)
    expect(w.findAll('.xq-waterfall__cell').length).toBe(4)
    w.unmount()
  })

  it('作用域插槽透传 item / index / column（DOM 按列优先排列）', async () => {
    const w = mountHost({ props: { items: itemsOf(4), column: 2, mode: 'pre-allocate', imageHeight: 100 } })
    await flush(80)
    const cards = w.findAll('.host-card')
    expect(cards[0].text()).toBe('0-卡片0-c0')
    expect(cards[1].text()).toBe('2-卡片2-c0')
    expect(cards[2].text()).toBe('1-卡片1-c1')
    expect(cards[3].text()).toBe('3-卡片3-c1')
    w.unmount()
  })

  it('空数据渲染空列且 column-heights 全零', async () => {
    const w = mountHost({ props: { items: [], column: 2 } })
    await flush(80)
    expect(w.findAll('.xq-waterfall__column').length).toBe(2)
    expect(w.findAll('.xq-waterfall__cell').length).toBe(0)
    const heights = w.emitted('column-heights')!.at(-1)![0] as number[]
    expect(heights).toEqual([0, 0])
    w.unmount()
  })

  it('未提供插槽时渲染默认 title/desc 卡片', async () => {
    const HostNoSlot = {
      components: { XqWaterfall },
      props: { items: { type: Array, default: () => [] } },
      template: `<xq-waterfall :items="items" :column="2" />`,
    }
    const data = [{ key: 'd1', title: '标题甲', desc: '描述乙' }]
    const w = mountXq(HostNoSlot as any, { props: { items: data } })
    await flush(80)
    expect(w.find('.xq-waterfall__title').text()).toBe('标题甲')
    expect(w.find('.xq-waterfall__desc').text()).toBe('描述乙')
    w.unmount()
  })

  it('remeasure 暴露可调用（查询不可用时回退估算，不抛错）', async () => {
    const w = mountHost({ props: { items: itemsOf(4), column: 2 } })
    await flush(80)
    const countBefore = w.emitted('column-heights')!.length
    const wf = (w.vm.$refs as any).wf
    expect(typeof wf.remeasure).toBe('function')
    wf.remeasure()
    await flush(80)
    expect(w.emitted('column-heights')!.length).toBeGreaterThanOrEqual(countBefore)
    w.unmount()
  })

  it('measure 模式测量失败时回退预估分配，不产生 NaN 列高', async () => {
    const w = mountHost({ props: { items: itemsOf(5), column: 2, mode: 'measure', imageHeight: 80 } })
    await flush(120)
    const heights = w.emitted('column-heights')!.at(-1)![0] as number[]
    expect(heights.length).toBe(2)
    heights.forEach((h) => expect(Number.isFinite(h)).toBe(true))
    // 总高 = 5*80 图片高 + (5-2)*12 列尾间距
    const sum = heights[0] + heights[1]
    expect(sum).toBe(5 * 80 + 3 * 12)
    // 最短列优先：列高差不超过单项高度（80 + 12）
    expect(Math.abs(heights[0] - heights[1])).toBeLessThanOrEqual(92)
    w.unmount()
  })
})
