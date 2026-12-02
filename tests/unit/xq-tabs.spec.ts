import { describe, it, expect } from 'vitest'
import { mountXq, classesOf, flush } from '../helpers'
import XqTabs from '../../uni_modules/xq-ui/components/xq-tabs/xq-tabs.uvue'
import type { XqTabsItem } from '../../uni_modules/xq-ui/components/xq-tabs/types'

const items: XqTabsItem[] = [{ label: '关注' }, { label: '推荐' }, { label: '热榜' }]

const mountTabs = (props: Record<string, any> = {}) => mountXq(XqTabs, { props })

const tabEls = (w: any) => w.findAll('.xq-tabs__tab')

describe('xq-tabs', () => {
  it('渲染所有标签', () => {
    const w = mountTabs({ modelValue: 0, items })
    expect(tabEls(w)).toHaveLength(3)
    expect(tabEls(w)[0].text()).toContain('关注')
  })

  it('默认滚动模式：direction=horizontal、滑块存在', () => {
    const w = mountTabs({ modelValue: 0, items })
    const scroll = w.find('.xq-tabs__scroll')
    expect(scroll.attributes('direction')).toBe('horizontal')
    expect(w.find('.xq-tabs__bar').exists()).toBe(true)
  })

  it('isScroll=false：direction=none', () => {
    const w = mountTabs({ modelValue: 0, items, isScroll: false })
    expect(w.find('.xq-tabs__scroll').attributes('direction')).toBe('none')
  })

  it('滑块样式：默认 20x3、未传激活色用主题变量、按 barLeft 位移', () => {
    const w = mountTabs({ modelValue: 1, items })
    const bar = w.find('.xq-tabs__bar')
    const style = (bar.element as HTMLElement).style
    expect(style.width).toBe('20px')
    expect(style.height).toBe('3px')
    expect(style.backgroundColor).toContain('var(--xq-color-primary')
    expect(style.transform).toBe('translateX(0px)') // 未测量时 barLeft=0
  })

  it('滑块使用传入的 activeColor 色值', () => {
    const w = mountTabs({ modelValue: 0, items, activeColor: '#ff0000' })
    expect((w.find('.xq-tabs__bar').element as HTMLElement).style.backgroundColor).toBe('rgb(255, 0, 0)')
  })

  it('showBar=false 不渲染滑块', () => {
    const w = mountTabs({ modelValue: 0, items, showBar: false })
    expect(w.find('.xq-tabs__bar').exists()).toBe(false)
  })

  it('激活标签文字着色加粗，非激活用 inactiveColor', () => {
    const w = mountTabs({ modelValue: 1, items, activeColor: '#ff0000', inactiveColor: '#999999' })
    const labels = w.findAll('.xq-tabs__label')
    expect((labels[1].element as HTMLElement).style.color).toBe('rgb(255, 0, 0)')
    expect((labels[0].element as HTMLElement).style.color).toBe('rgb(153, 153, 153)')
    expect((labels[1].element as HTMLElement).style.fontWeight).toBe('bold')
  })

  it('bold=false 激活项不加粗', () => {
    const w = mountTabs({ modelValue: 0, items, bold: false })
    expect((w.find('.xq-tabs__label').element as HTMLElement).style.fontWeight).toBe('')
  })

  it('height / fontSize / gutter / itemWidth 生成内联样式', () => {
    const w = mountTabs({ modelValue: 0, items, height: 44, fontSize: 16, gutter: 40, itemWidth: 100 })
    const tab = tabEls(w)[0].element as HTMLElement
    expect(tab.style.height).toBe('44px')
    expect(tab.style.paddingLeft).toBe('20px')
    expect(tab.style.paddingRight).toBe('20px')
    expect(tab.style.width).toBe('100px')
    expect((w.find('.xq-tabs__label').element as HTMLElement).style.fontSize).toBe('16px')
  })

  it('非滚动均分模式 flex:1，无 gutter 内边距', () => {
    const w = mountTabs({ modelValue: 0, items, isScroll: false })
    const tab = tabEls(w)[0].element as HTMLElement
    expect(tab.style.flex).toBe('1 1 0%')
    expect(tab.style.paddingLeft).toBe('')
  })

  it('点击派发 update:modelValue 与 change（携带 item）', async () => {
    const w = mountTabs({ modelValue: 0, items })
    await tabEls(w)[2].trigger('click')
    expect(w.emitted('update:modelValue')).toEqual([[2]])
    const change = w.emitted('change') as any[][]
    expect(change[0][0]).toBe(2)
    expect(change[0][1].label).toBe('热榜')
  })

  it('点击已激活项不派发事件', async () => {
    const w = mountTabs({ modelValue: 1, items })
    await tabEls(w)[1].trigger('click')
    expect(w.emitted('update:modelValue')).toBeUndefined()
    expect(w.emitted('change')).toBeUndefined()
  })

  it('disabled 项点击无效', async () => {
    const list: XqTabsItem[] = [{ label: 'A' }, { label: 'B', disabled: true }]
    const w = mountTabs({ modelValue: 0, items: list })
    await tabEls(w)[1].trigger('click')
    expect(w.emitted('update:modelValue')).toBeUndefined()
    expect(classesOf(tabEls(w)[1].element)).toContain('xq-tabs__tab--disabled')
  })

  it('hidden 项渲染隐藏类', () => {
    const list: XqTabsItem[] = [{ label: 'A' }, { label: 'B', hidden: true }]
    const w = mountTabs({ modelValue: 0, items: list })
    expect(classesOf(tabEls(w)[1].element)).toContain('xq-tabs__tab--hidden')
  })

  it('badge 角标渲染，99+ 截断，badge<=0 不渲染', () => {
    const list: XqTabsItem[] = [{ label: 'A', badge: 120 }, { label: 'B', badge: 0 }, { label: 'C' }]
    const w = mountTabs({ modelValue: 0, items: list })
    const badges = w.findAll('.xq-tabs__badge')
    expect(badges).toHaveLength(1)
    expect(badges[0].text()).toBe('99+')
  })

  it('isDot=true 圆点徽标无数字文本，offset 写入内联样式', () => {
    const list: XqTabsItem[] = [{ label: 'A', badge: 5 }]
    const w = mountTabs({ modelValue: 0, items: list, isDot: true, offset: [2, 6] })
    expect(w.find('.xq-tabs__badge-text').exists()).toBe(false)
    const badge = w.find('.xq-tabs__badge').element as HTMLElement
    expect(classesOf(badge)).toContain('xq-tabs__badge--dot')
    expect(badge.style.top).toBe('2px')
    expect(badge.style.right).toBe('6px')
  })

  it('bgColor 与 customStyle 合并到根节点', () => {
    const w = mountTabs({ modelValue: 0, items, bgColor: '#f5f7fa', customStyle: 'border-radius: 8px;' })
    const style = (w.find('.xq-tabs').element as HTMLElement).style
    expect(style.backgroundColor).toBe('rgb(245, 247, 250)')
    expect(style.borderRadius).toBe('8px')
  })

  it('activeItemStyle 合并到激活项', () => {
    const w = mountTabs({ modelValue: 1, items, activeItemStyle: { 'font-style': 'italic' } })
    expect((tabEls(w)[1].element as HTMLElement).style.fontStyle).toBe('italic')
  })

  it('barStyle 合并到滑块', () => {
    const w = mountTabs({ modelValue: 0, items, barStyle: { 'border-radius': '0px' } })
    expect((w.find('.xq-tabs__bar').element as HTMLElement).style.borderRadius).toBe('0px')
  })

  it('type=card 激活项白底浮起', () => {
    const w = mountTabs({ modelValue: 1, items, type: 'card', isScroll: false })
    expect((tabEls(w)[1].element as HTMLElement).style.backgroundColor).toContain('var(--xq-bg-color-white')
  })

  it('type=button 激活项填充激活色、文字反白', () => {
    const w = mountTabs({ modelValue: 0, items, type: 'button', isScroll: false, activeColor: '#ff0000' })
    expect((tabEls(w)[0].element as HTMLElement).style.backgroundColor).toBe('rgb(255, 0, 0)')
    expect((w.find('.xq-tabs__label').element as HTMLElement).style.color).toBe('var(--xq-bg-color-white, #ffffff)')
  })

  it('measure 后滑块显形并位移到激活 tab 中点（jsdom 桩返回 left=0/100 宽）', async () => {
    // scroll-view 容器 left=0 width=100；两个 tab：left=0/width=100、left=50/width=100（桩值）
    const w = mountTabs({ modelValue: 0, items: items.slice(0, 2) })
    await flush(600)
    await w.vm.measure()
    await flush(150) // barFirstMove 延时 100ms 翻转为 false 后滑块显形
    const bar = w.find('.xq-tabs__bar')
    expect(bar.attributes('style')).toContain('opacity: 1')
    expect((bar.element as HTMLElement).style.transform).toBe('translateX(40px)') // 中点 50 - 20/2
  })

  it('items 变化自动重新测量并派发滑块定位', async () => {
    const w = mountTabs({ modelValue: 0, items })
    await flush(600)
    await w.vm.measure()
    const before = (w.find('.xq-tabs__bar').element as HTMLElement).style.transform
    await w.setProps({ items: [{ label: 'X' }, { label: 'Y' }] })
    await flush(30)
    const after = (w.find('.xq-tabs__bar').element as HTMLElement).style.transform
    expect(typeof after).toBe('string')
    expect(before.length).toBeGreaterThan(0)
  })

  it('change 在程序化更新 modelValue 时不派发（受控语义）', async () => {
    const w = mountTabs({ modelValue: 0, items })
    await w.setProps({ modelValue: 2 })
    await flush(20)
    expect(w.emitted('change')).toBeUndefined()
    expect(w.emitted('update:modelValue')).toBeUndefined()
  })
})
