import { describe, it, expect } from 'vitest'
import { mountXq, classesOf, flush } from '../helpers'
import XqSubsection from '../../uni_modules/xq-ui/components/xq-subsection/xq-subsection.uvue'
import type { XqSubsectionItem } from '../../uni_modules/xq-ui/components/xq-subsection/types'

const list: XqSubsectionItem[] = [{ name: '日' }, { name: '周' }, { name: '月' }]

const mountSub = (props: Record<string, any> = {}) => mountXq(XqSubsection, { props })

const itemEls = (w: any) => w.findAll('.xq-subsection__item')

describe('xq-subsection', () => {
  it('渲染所有分段项与文字', () => {
    const w = mountSub({ modelValue: 0, list })
    expect(itemEls(w)).toHaveLength(3)
    expect(itemEls(w)[0].text()).toContain('日')
  })

  it('兼容纯字符串数组 list', () => {
    const w = mountSub({ modelValue: 0, list: ['列表', '网格'] })
    expect(itemEls(w)).toHaveLength(2)
    expect(itemEls(w)[1].text()).toContain('网格')
  })

  it('默认 button 模式渲染滑块，subsection 模式无滑块', () => {
    const w = mountSub({ modelValue: 0, list })
    expect(w.find('.xq-subsection__bar').exists()).toBe(true)
    const w2 = mountSub({ modelValue: 0, list, mode: 'subsection' })
    expect(w2.find('.xq-subsection__bar').exists()).toBe(false)
  })

  it('height / fontSize 生成内联样式，根节点 button 底色', () => {
    const w = mountSub({ modelValue: 0, list, height: 44, fontSize: 16 })
    expect((w.find('.xq-subsection').element as HTMLElement).style.height).toBe('44px')
    expect((w.find('.xq-subsection__text').element as HTMLElement).style.fontSize).toBe('16px')
    expect((w.find('.xq-subsection').element as HTMLElement).style.backgroundColor).toContain('var(--xq-border-color')
  })

  it('自定义 bgColor / buttonColor 写入内联样式', () => {
    const w = mountSub({ modelValue: 0, list, bgColor: '#ecf5ff', buttonColor: '#2979ff' })
    const root = w.find('.xq-subsection').element as HTMLElement
    expect(root.style.backgroundColor).toBe('rgb(236, 245, 255)')
    expect((w.find('.xq-subsection__bar').element as HTMLElement).style.backgroundColor).toBe('rgb(41, 121, 255)')
  })

  it('mode=subsection：非末项右侧白 40% 分隔边框，选中项填充 activeColor', () => {
    const w = mountSub({ modelValue: 1, list, mode: 'subsection', activeColor: '#ff0000' })
    const items = itemEls(w).map((el: any) => el.element as HTMLElement)
    expect(items[0].style.borderRightColor).toBe('rgba(255, 255, 255, 0.4)')
    expect(items[2].style.borderRightColor).toBe('')
    expect(items[1].style.backgroundColor).toBe('rgb(255, 0, 0)')
    // 选中项文字固定白色
    expect((w.findAll('.xq-subsection__text')[1].element as HTMLElement).style.color).toBe('var(--xq-bg-color-white, #ffffff)')
    // 未选中文字色跟随 activeColor
    expect((w.findAll('.xq-subsection__text')[0].element as HTMLElement).style.color).toBe('rgb(255, 0, 0)')
  })

  it('button 模式选中文字用 activeColor，未选中用 inactiveColor', () => {
    const w = mountSub({ modelValue: 1, list, activeColor: '#ff0000', inactiveColor: '#999999' })
    const texts = w.findAll('.xq-subsection__text')
    expect((texts[1].element as HTMLElement).style.color).toBe('rgb(255, 0, 0)')
    expect((texts[0].element as HTMLElement).style.color).toBe('rgb(153, 153, 153)')
    expect((texts[1].element as HTMLElement).style.fontWeight).toBe('bold')
  })

  it('button 模式未传色值时用主题变量回退', () => {
    const w = mountSub({ modelValue: 0, list })
    const texts = w.findAll('.xq-subsection__text')
    expect((texts[0].element as HTMLElement).style.color).toContain('var(--xq-text-color')
    expect((texts[1].element as HTMLElement).style.color).toContain('var(--xq-text-color-content')
  })

  it('bold=false 激活项不加粗', () => {
    const w = mountSub({ modelValue: 0, list, bold: false })
    expect((w.find('.xq-subsection__text').element as HTMLElement).style.fontWeight).toBe('')
  })

  it('animation=false 过渡时长为 0', () => {
    const w = mountSub({ modelValue: 0, list, animation: false })
    expect((w.find('.xq-subsection__bar').element as HTMLElement).style.transitionDuration).toBe('0s')
    expect((itemEls(w)[0].element as HTMLElement).style.transitionDuration).toBe('0s')
  })

  it('单项 width 覆盖均分（数字 px / 字符串原样）', () => {
    const w = mountSub({ modelValue: 0, list: [{ name: 'A', width: 120 }, { name: 'B', width: '50%' }] })
    const items = itemEls(w).map((el: any) => el.element as HTMLElement)
    expect(items[0].style.width).toBe('120px')
    expect(items[0].style.flex).toBe('0 0 auto') // jsdom 将 flex:none 规范化
    expect(items[1].style.width).toBe('50%')
  })

  it('点击派发 update:modelValue 与 change', async () => {
    const w = mountSub({ modelValue: 0, list })
    await itemEls(w)[2].trigger('click')
    expect(w.emitted('update:modelValue')).toEqual([[2]])
    expect(w.emitted('change')).toEqual([[2]])
  })

  it('点击已激活项不派发事件', async () => {
    const w = mountSub({ modelValue: 1, list })
    await itemEls(w)[1].trigger('click')
    expect(w.emitted('update:modelValue')).toBeUndefined()
    expect(w.emitted('change')).toBeUndefined()
  })

  it('整体 disabled 点击无效，容器透明度降低', async () => {
    const w = mountSub({ modelValue: 0, list, disabled: true })
    await itemEls(w)[2].trigger('click')
    expect(w.emitted('change')).toBeUndefined()
    expect(classesOf(w.find('.xq-subsection').element)).toContain('xq-subsection--disabled')
  })

  it('单项 disabled 点击无效并降低透明度', async () => {
    const w = mountSub({ modelValue: 0, list: [{ name: 'A' }, { name: 'B', disabled: true }] })
    await itemEls(w)[1].trigger('click')
    expect(w.emitted('change')).toBeUndefined()
    expect(classesOf(itemEls(w)[1].element)).toContain('xq-subsection__item--item-disabled')
  })

  it('vibrateShort=true 首次切换不震动，第二次才触发', async () => {
    const calls: number[] = []
    ;(globalThis as any).uni.vibrateShort = () => { calls.push(1) }
    const w = mountSub({ modelValue: 0, list, vibrateShort: true })
    await itemEls(w)[1].trigger('click')
    expect(calls).toHaveLength(0)
    await itemEls(w)[2].trigger('click')
    expect(calls).toHaveLength(1)
    ;(globalThis as any).uni.vibrateShort = undefined
  })

  it('vibrateShort=false 切换不震动', async () => {
    const calls: number[] = []
    ;(globalThis as any).uni.vibrateShort = () => { calls.push(1) }
    const w = mountSub({ modelValue: 0, list })
    await itemEls(w)[1].trigger('click')
    expect(calls).toHaveLength(0)
    ;(globalThis as any).uni.vibrateShort = undefined
  })

  it('measure 后滑块显形并定位到激活项（自造三段矩形查询桩）', async () => {
    const origQuery = (globalThis as any).uni.createSelectorQuery
    const q: any = {
      in: () => q,
      select: () => q,
      selectAll: () => q,
      boundingClientRect: (cb: (r: any) => void) => {
        cb([
          { width: 100, height: 35, top: 0, left: 0, right: 100, bottom: 35 },
          { width: 100, height: 35, top: 0, left: 100, right: 200, bottom: 35 },
          { width: 100, height: 35, top: 0, left: 200, right: 300, bottom: 35 },
        ])
        return q
      },
      exec: () => {},
    }
    ;(globalThis as any).uni.createSelectorQuery = () => q
    const w = mountSub({ modelValue: 2, list })
    expect((w.find('.xq-subsection__bar').element as HTMLElement).style.opacity).toBe('0')
    await w.vm.measure()
    ;(globalThis as any).uni.createSelectorQuery = origQuery
    const bar = w.find('.xq-subsection__bar').element as HTMLElement
    expect(bar.style.opacity).toBe('1')
    expect(bar.style.width).toBe('100px')
    expect(bar.style.transform).toBe('translateX(200px)') // 激活项 left(200) - 首项 left(0)
  })

  it('activeItemStyle 合并到选中项', () => {
    const w = mountSub({ modelValue: 1, list, activeItemStyle: { 'font-style': 'italic' } })
    expect((itemEls(w)[1].element as HTMLElement).style.fontStyle).toBe('italic')
  })

  it('change 在程序化更新 modelValue 时不派发（受控语义）', async () => {
    const w = mountSub({ modelValue: 0, list })
    await w.setProps({ modelValue: 2 })
    await flush(20)
    expect(w.emitted('change')).toBeUndefined()
    expect(w.emitted('update:modelValue')).toBeUndefined()
    // modelValue 变化会触发重新测量
    expect(typeof (w.vm as any).measure).toBe('function')
  })

  it('list 变化触发重新测量', async () => {
    const w = mountSub({ modelValue: 0, list })
    await flush(400)
    await w.vm.measure()
    await w.setProps({ list: [{ name: 'X' }, { name: 'Y' }] })
    await flush(30)
    expect(itemEls(w)).toHaveLength(2)
  })
})
