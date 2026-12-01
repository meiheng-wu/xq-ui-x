import { describe, it, expect } from 'vitest'
import { mountXq, classesOf, flush } from '../helpers'
import XqCell from '../../uni_modules/xq-ui/components/xq-cell/xq-cell.uvue'

const mountCell = (props: Record<string, any> = {}, slots: Record<string, string> = {}) =>
  mountXq(XqCell, { props, slots })

describe('xq-cell', () => {
  it('title / label / value 渲染到对应位置', () => {
    const w = mountCell({ title: '标题', label: '说明', value: '值' })
    expect(w.find('.xq-cell__title').text()).toBe('标题')
    expect(w.find('.xq-cell__label').text()).toBe('说明')
    expect(w.find('.xq-cell__value').text()).toBe('值')
  })

  it('默认显示箭头，arrow=false 时隐藏', () => {
    expect(mountCell({ title: 'a' }).find('.xq-cell__arrow').exists()).toBe(true)
    expect(mountCell({ title: 'a', arrow: false }).find('.xq-cell__arrow').exists()).toBe(false)
  })

  it('arrowDirection 生成方向修饰', () => {
    const w = mountCell({ title: 'a', arrowDirection: 'down' })
    expect(classesOf(w.find('.xq-cell__arrow').element).join(' ')).toContain('down')
  })

  it('默认渲染下边框，borderBottom=false 隐藏', () => {
    expect(mountCell({ title: 'a' }).find('.xq-cell__border').exists()).toBe(true)
    expect(mountCell({ title: 'a', borderBottom: false }).find('.xq-cell__border').exists()).toBe(false)
  })

  it('borderTop 生成顶边框修饰类', () => {
    const w = mountCell({ title: 'a', borderTop: true })
    expect(classesOf(w.element)).toContain('xq-cell--border-top')
  })

  it('required 渲染必填星号', () => {
    expect(mountCell({ title: 'a', required: true }).find('.xq-cell__required').exists()).toBe(true)
  })

  it('点击派发 click；图标点击派发 icon-click 且不冒泡', async () => {
    const w = mountCell({ title: 'a', icon: 'home' })
    await w.find('.xq-icon').trigger('click')
    await flush()
    expect(w.emitted('icon-click')).toHaveLength(1)
    expect(w.emitted('click')).toBeUndefined()

    await w.find('.xq-cell__wrapper').trigger('click')
    expect(w.emitted('click')).toHaveLength(1)
  })

  it('title / value 插槽优先于 props', () => {
    const w = mountCell({ title: '属性', value: '属性值' }, { title: '<text>插槽</text>', value: '<text>值插槽</text>' })
    expect(w.find('.xq-cell__title').text()).toBe('插槽')
    expect(w.find('.xq-cell__value').text()).toBe('值插槽')
  })
})
