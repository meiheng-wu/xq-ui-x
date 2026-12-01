import { describe, it, expect } from 'vitest'
import { mountXq, classesOf, flush } from '../helpers'
import XqMask from '../../uni_modules/xq-ui/components/xq-mask/xq-mask.uvue'
import XqButtonGroup from '../../uni_modules/xq-ui/components/xq-button-group/xq-button-group.uvue'

const mountMask = (props: Record<string, any> = {}, slots: Record<string, string> = {}) =>
  mountXq(XqMask, { props, slots })

describe('xq-mask', () => {
  it('show=false 时带隐藏类', () => {
    const w = mountMask({ show: false })
    expect(classesOf(w.element)).toContain('xq-mask--hidden')
  })

  it('show=true 时移除隐藏类并应用 zIndex', () => {
    const w = mountMask({ show: true, zIndex: 1200 })
    const cls = classesOf(w.element)
    expect(cls).not.toContain('xq-mask--hidden')
    expect((w.element as HTMLElement).style.zIndex).toBe('1200')
  })

  it('maskClosable=true 点击遮罩派发 update:show(false) 与 close', async () => {
    const w = mountMask({ show: true })
    await w.trigger('click')
    await flush()
    expect(w.emitted('update:show')?.[0]).toEqual([false])
    expect(w.emitted('close')).toHaveLength(1)
    expect(w.emitted('click')).toHaveLength(1)
  })

  it('maskClosable=false 点击遮罩不关闭', async () => {
    const w = mountMask({ show: true, maskClosable: false })
    await w.trigger('click')
    await flush()
    expect(w.emitted('update:show')).toBeUndefined()
    expect(w.emitted('close')).toBeUndefined()
  })

  it('默认插槽渲染到 content 容器内', () => {
    const w = mountMask({ show: true }, { default: '<view class="panel"></view>' })
    expect(w.find('.xq-mask__content .panel').exists()).toBe(true)
  })

  it('opacity 支持预设与数字', () => {
    const preset = mountMask({ show: true, opacity: 'dark' })
    expect(preset.attributes('style') || '').not.toBe('')
    const num = mountMask({ show: true, opacity: 0.5 })
    expect(num.attributes('style') || '').toContain('0.5')
  })

  it('customClass 合并到根节点', () => {
    expect(classesOf(mountMask({ show: true, customClass: 'x' }).element)).toContain('x')
  })
})

describe('xq-button-group', () => {
  it('渲染容器并原样透出插槽', () => {
    const w = mountXq(XqButtonGroup, { slots: { default: '<view class="btn-a"></view>' } })
    expect(classesOf(w.element)).toContain('xq-button-group')
    expect(w.find('.btn-a').exists()).toBe(true)
  })

  it('customClass / customStyle 合并到根节点', () => {
    const w = mountXq(XqButtonGroup, { props: { customClass: 'g', customStyle: 'margin-top: 8px' } })
    expect(classesOf(w.element)).toContain('g')
    expect(w.attributes('style')).toContain('margin-top')
  })
})
