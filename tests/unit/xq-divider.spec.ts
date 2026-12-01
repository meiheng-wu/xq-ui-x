import { describe, it, expect } from 'vitest'
import { mountXq, classesOf } from '../helpers'
import XqDivider from '../../uni_modules/xq-ui/components/xq-divider/xq-divider.uvue'

describe('xq-divider', () => {
  it('无 text / 无插槽时不渲染文本节点', () => {
    const w = mountXq(XqDivider)
    expect(w.find('.xq-divider__text').exists()).toBe(false)
    expect(w.findAll('.xq-divider__line').length).toBe(2)
  })

  it('text 属性渲染文本内容', () => {
    const w = mountXq(XqDivider, { props: { text: '分割' } })
    expect(w.find('.xq-divider__text').text()).toBe('分割')
  })

  it('默认插槽同样触发文本节点', () => {
    const w = mountXq(XqDivider, { slots: { default: '插槽文本' } })
    expect(w.find('.xq-divider__text').exists()).toBe(true)
    expect(w.find('.xq-divider__text').text()).toBe('插槽文本')
  })

  it('contentPosition 控制左右线宽度比例', () => {
    const c = mountXq(XqDivider, { props: { text: '中' } })
    const lines = c.findAll('.xq-divider__line')
    expect(lines[0].attributes('style')).toContain('flex: 5')
    expect(lines[1].attributes('style')).toContain('flex: 5')

    const l = mountXq(XqDivider, { props: { text: '左', contentPosition: 'left' } })
    const ll = l.findAll('.xq-divider__line')
    expect(ll[0].attributes('style')).toContain('flex: 1')
    expect(ll[1].attributes('style')).toContain('flex: 9')

    const r = mountXq(XqDivider, { props: { text: '右', contentPosition: 'right' } })
    const rl = r.findAll('.xq-divider__line')
    expect(rl[0].attributes('style')).toContain('flex: 9')
    expect(rl[1].attributes('style')).toContain('flex: 1')
  })

  it('dashed 追加虚线修饰类', () => {
    const w = mountXq(XqDivider, { props: { dashed: true } })
    expect(classesOf(w.find('.xq-divider__line').element)).toContain('xq-divider__line--dashed')
  })

  it('customClass 合并到根节点', () => {
    const w = mountXq(XqDivider, { props: { customClass: 'my-divider' } })
    expect(classesOf(w.element)).toEqual(expect.arrayContaining(['xq-divider', 'my-divider']))
  })

  it('lineColor / textColor 支持主题色名', () => {
    const w = mountXq(XqDivider, { props: { text: 'x', lineColor: 'primary', textColor: 'error' } })
    expect(w.find('.xq-divider__line').attributes('style')).toContain('--xq-color-primary')
    expect(w.find('.xq-divider__text').attributes('style')).toContain('--xq-color-error')
  })
})
