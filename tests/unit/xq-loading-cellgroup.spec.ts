import { describe, it, expect } from 'vitest'
import { mountXq, classesOf } from '../helpers'
import XqLoading from '../../uni_modules/xq-ui/components/xq-loading/xq-loading.uvue'
import XqCellGroup from '../../uni_modules/xq-ui/components/xq-cell-group/xq-cell-group.uvue'

describe('xq-loading', () => {
  it('默认 ring 类型渲染圆环', () => {
    const w = mountXq(XqLoading)
    expect(w.find('.xq-loading__ring').exists()).toBe(true)
  })

  it('bars 类型渲染 3 条，dots 类型渲染 4 个', () => {
    expect(mountXq(XqLoading, { props: { type: 'bars' } }).findAll('.xq-loading__bar')).toHaveLength(3)
    expect(mountXq(XqLoading, { props: { type: 'dots' } }).findAll('.xq-loading__dot')).toHaveLength(4)
  })

  it('text 非空时渲染文案，vertical 追加修饰类', () => {
    const w = mountXq(XqLoading, { props: { text: '加载中', vertical: true } })
    expect(w.find('.xq-loading__text').text()).toBe('加载中')
    expect(classesOf(w.element)).toContain('xq-loading--vertical')
  })

  it('color 写入圆环样式', () => {
    const w = mountXq(XqLoading, { props: { color: '#ff0000' } })
    expect(w.find('.xq-loading__ring').attributes('style')).toContain('rgb(255, 0, 0)')
  })

  it('size 数字按全局单位补全', () => {
    const w = mountXq(XqLoading, { props: { size: 40 } })
    expect((w.find('.xq-loading__ring').element as HTMLElement).style.width).toBe('40px')
  })

  it('customClass 合并到根节点', () => {
    const w = mountXq(XqLoading, { props: { customClass: 'x' } })
    expect(classesOf(w.element)).toContain('x')
  })
})

describe('xq-cell-group', () => {
  it('title 渲染标题并追加 titled 类', () => {
    const w = mountXq(XqCellGroup, { props: { title: '分组' } })
    expect(w.find('.xq-cell-group__title').text()).toBe('分组')
    expect(classesOf(w.element)).toContain('xq-cell-group--titled')
  })

  it('默认渲染底部边框，border=false 时隐藏', () => {
    expect(mountXq(XqCellGroup).find('.xq-cell-group__border-bottom').exists()).toBe(true)
    expect(mountXq(XqCellGroup, { props: { border: false } }).find('.xq-cell-group__border-bottom').exists()).toBe(false)
  })

  it('borderTop 控制顶部边框', () => {
    expect(mountXq(XqCellGroup).find('.xq-cell-group__border-top').exists()).toBe(false)
    expect(mountXq(XqCellGroup, { props: { borderTop: true } }).find('.xq-cell-group__border-top').exists()).toBe(true)
  })

  it('默认插槽渲染到 __body 容器内', () => {
    const w = mountXq(XqCellGroup, { slots: { default: '<view class="inner-cell"></view>' } })
    expect(w.find('.xq-cell-group__body .inner-cell').exists()).toBe(true)
  })
})
