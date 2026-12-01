import { describe, it, expect } from 'vitest'
import { mountXq, classesOf } from '../helpers'
import XqTag from '../../uni_modules/xq-ui/components/xq-tag/xq-tag.uvue'

const mountTag = (props: Record<string, any> = {}, slots: Record<string, string> = {}) =>
  mountXq(XqTag, { props, slots })

describe('xq-tag', () => {
  it('默认渲染 primary / normal / round / light 组合类', () => {
    const w = mountTag()
    expect(classesOf(w.element)).toEqual(
      expect.arrayContaining(['xq-tag', 'xq-tag--primary', 'xq-tag--normal', 'xq-tag--round', 'xq-tag--light'])
    )
  })

  it('text 属性渲染到 .xq-tag__text', () => {
    const w = mountTag({ text: '标签' })
    expect(w.find('.xq-tag__text').text()).toBe('标签')
  })

  it('默认插槽优先于 text 属性', () => {
    const w = mountTag({ text: '属性文本' }, { default: '插槽文本' })
    expect(w.find('.xq-tag__text').text()).toBe('插槽文本')
  })

  it('danger 是 error 的别名', () => {
    const w = mountTag({ type: 'danger' })
    expect(classesOf(w.element)).toContain('xq-tag--error')
    expect(classesOf(w.element)).not.toContain('xq-tag--danger')
  })

  it('plain 等价 effect=plain，显式 effect 优先', () => {
    const a = mountTag({ plain: true })
    expect(classesOf(a.element)).toContain('xq-tag--plain')

    const b = mountTag({ plain: true, effect: 'dark' })
    expect(classesOf(b.element)).toContain('xq-tag--dark')
  })

  it('hairline=false 追加关闭描边修饰类', () => {
    const w = mountTag({ hairline: false })
    expect(classesOf(w.element)).toContain('xq-tag--hairline-off')
  })

  it('closeable 渲染关闭按钮，点击派发 close 且不冒泡到根 click', async () => {
    const w = mountTag({ text: 'x', closeable: true })
    const close = w.find('.xq-tag__close')
    expect(close.exists()).toBe(true)
    await close.trigger('click')
    expect(w.emitted('close')).toHaveLength(1)
    expect(w.emitted('click')).toBeUndefined()
  })

  it('disabled 时不派发 click 与 close', async () => {
    const w = mountTag({ text: 'x', closeable: true, disabled: true })
    await w.trigger('click')
    await w.find('.xq-tag__close').trigger('click')
    expect(w.emitted('click')).toBeUndefined()
    expect(w.emitted('close')).toBeUndefined()
    expect(classesOf(w.element)).toContain('xq-tag--disabled')
  })

  it('bgColor 优先于 color 作为背景', () => {
    const w = mountTag({ bgColor: '#112233', color: '#445566' })
    const el = w.element as HTMLElement
    expect(el.style.backgroundColor).toBe('rgb(17, 34, 51)')
    expect(w.attributes('style') || '').not.toContain('#445566')
  })

  it('borderRadius 数字按全局单位补全', () => {
    const w = mountTag({ borderRadius: 8 })
    expect(w.attributes('style')).toContain('border-radius: 8px')
  })

  it('rootStyle 中 customStyle 最后拼接（可覆盖默认）', () => {
    const w = mountTag({ customStyle: 'opacity: 0.5' })
    expect(w.attributes('style')).toContain('opacity: 0.5')
  })
})
