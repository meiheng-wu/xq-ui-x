import { describe, it, expect } from 'vitest'
import { mountXq, classesOf } from '../helpers'
import XqBadge from '../../uni_modules/xq-ui/components/xq-badge/xq-badge.uvue'

const mountBadge = (props: Record<string, any> = {}, slots: Record<string, string> = {}) =>
  mountXq(XqBadge, { props, slots })

describe('xq-badge', () => {
  it('超出 max 显示 max+', () => {
    const w = mountBadge({ value: 100, max: 99 })
    expect(w.find('.xq-badge__count').text()).toBe('99+')
  })

  it('value 为 0 默认显示，showZero=false 时隐藏', () => {
    const a = mountBadge({ value: 0 })
    expect(a.find('.xq-badge__count').exists()).toBe(true)

    const b = mountBadge({ value: 0, showZero: false })
    expect(b.find('.xq-badge__count').exists()).toBe(false)
  })

  it('hidden 优先级高于 show', () => {
    const w = mountBadge({ value: 3, hidden: true, show: true })
    expect(w.find('.xq-badge__count').exists()).toBe(false)
  })

  it('show=false 不渲染徽标', () => {
    const w = mountBadge({ value: 3, show: false })
    expect(w.find('.xq-badge__count').exists()).toBe(false)
  })

  it('dot / isDot 任一为真即进入圆点模式，且不渲染文字', () => {
    const a = mountBadge({ value: 5, dot: true })
    expect(classesOf(a.find('.xq-badge__count').element)).toContain('xq-badge__count--dot')
    expect(a.find('.xq-badge__count').text()).toBe('')

    const b = mountBadge({ value: 5, isDot: true })
    expect(classesOf(b.find('.xq-badge__count').element)).toContain('xq-badge__count--dot')
  })

  it('无默认插槽时判定为独立徽标', () => {
    const w = mountBadge({ value: 1 })
    expect(classesOf(w.find('.xq-badge__count').element)).toContain('xq-badge__count--standalone')
  })

  it('有默认插槽时不带 standalone 类', () => {
    const w = mountBadge({ value: 1 }, { default: '<view class="box"></view>' })
    expect(classesOf(w.find('.xq-badge__count').element)).not.toContain('xq-badge__count--standalone')
  })

  it('content 插槽优先于 value 文本', () => {
    const w = mountBadge({ value: 9 }, { content: '<text class="custom">new</text>' })
    expect(w.find('.xq-badge__count').text()).toBe('new')
  })

  it('type 与 size 生成对应修饰类', () => {
    const w = mountBadge({ value: 1, type: 'warning', size: 'mini' })
    const cls = classesOf(w.find('.xq-badge__count').element)
    expect(cls).toEqual(expect.arrayContaining(['xq-badge__count--warning', 'xq-badge__count--mini']))
  })

  it('customClass / badgeClass 分别合并到根与徽标', () => {
    const w = mountBadge({ value: 1, customClass: 'c-root', badgeClass: 'c-badge' })
    expect(classesOf(w.element)).toContain('c-root')
    expect(classesOf(w.find('.xq-badge__count').element)).toContain('c-badge')
  })
})
