import { describe, it, expect } from 'vitest'
import { mountXq, classesOf } from '../helpers'
import XqProgress from '../../uni_modules/xq-ui/components/xq-progress/xq-progress.uvue'
import XqCircleProgress from '../../uni_modules/xq-ui/components/xq-circle-progress/xq-circle-progress.uvue'

const styleOf = (w: any): string => (w.element as HTMLElement).getAttribute('style') ?? ''

describe('xq-progress line', () => {
  it('默认线形：根类名、填充宽度、百分比文字', () => {
    const w = mountXq(XqProgress, { props: { percentage: 30 } })
    expect(classesOf(w.element)).toContain('xq-progress--line')
    expect(w.find('.xq-progress__bar').exists()).toBe(true)
    expect(styleOf(w.find('.xq-progress__inner'))).toContain('width: 30%')
    expect(w.find('.xq-progress__text').text()).toBe('30%')
  })

  it('percentage 越界钳制到 0-100', () => {
    const high = mountXq(XqProgress, { props: { percentage: 150 } })
    expect(styleOf(high.find('.xq-progress__inner'))).toContain('width: 100%')
    expect(high.find('.xq-progress__text').text()).toBe('100%')

    const low = mountXq(XqProgress, { props: { percentage: -20 } })
    expect(styleOf(low.find('.xq-progress__inner'))).toContain('width: 0%')
  })

  it('show-text=false 不渲染文字', () => {
    const w = mountXq(XqProgress, { props: { percentage: 40, showText: false } })
    expect(w.find('.xq-progress__text-wrap').exists()).toBe(false)
  })

  it('text-inside 把文字放进填充条内', () => {
    const w = mountXq(XqProgress, { props: { percentage: 60, textInside: true } })
    expect(w.find('.xq-progress__text-wrap').exists()).toBe(false)
    expect(w.find('.xq-progress__inner-content').exists()).toBe(true)
    expect(w.find('.xq-progress__inner-text').text()).toBe('60%')
  })

  it('format 自定义文字内容', () => {
    const w = mountXq(XqProgress, {
      props: { percentage: 30, format: (p: number) => `${p} / 100 步` },
    })
    expect(w.find('.xq-progress__text').text()).toBe('30 / 100 步')
  })

  it('status 覆盖颜色并用状态图标替代文字', () => {
    const w = mountXq(XqProgress, { props: { percentage: 100, status: 'success' } })
    expect(styleOf(w.find('.xq-progress__inner'))).toContain('var(--xq-color-success')
    expect(w.find('.xq-progress__text').exists()).toBe(false)
    expect(w.find('.xq-icon').exists()).toBe(true)
  })

  it('color 传主题色名 / 函数 / 数组', () => {
    const theme = mountXq(XqProgress, { props: { percentage: 20, color: 'warning' } })
    expect(styleOf(theme.find('.xq-progress__inner'))).toContain('var(--xq-color-warning')

    const fn = mountXq(XqProgress, { props: { percentage: 20, color: (p: number) => (p > 50 ? 'red' : 'blue') } })
    expect(styleOf(fn.find('.xq-progress__inner'))).toContain('blue')

    const arr = mountXq(XqProgress, { props: { percentage: 20, color: ['red', 'blue'] } })
    expect(styleOf(arr.find('.xq-progress__inner'))).toContain('red')
    const arr2 = mountXq(XqProgress, { props: { percentage: 80, color: ['red', 'blue'] } })
    expect(styleOf(arr2.find('.xq-progress__inner'))).toContain('blue')
  })

  it('color 函数返回渐变时走 background-image', () => {
    const w = mountXq(XqProgress, {
      props: { percentage: 50, color: () => 'linear-gradient(90deg, #6ba1ff, #b06bff)' },
    })
    const style = styleOf(w.find('.xq-progress__inner'))
    expect(style).toContain('background-image')
    expect(style).toContain('linear-gradient')
  })

  it('activeColor / inactiveColor 别名生效', () => {
    const w = mountXq(XqProgress, { props: { percentage: 50, activeColor: 'success', inactiveColor: '#ebeef5' } })
    expect(styleOf(w.find('.xq-progress__inner'))).toContain('var(--xq-color-success')
    expect(styleOf(w.find('.xq-progress__bar'))).toContain('rgb(235, 238, 245)')
  })

  it('shape=square 使用小圆角，round 用胶囊圆角', () => {
    const round = mountXq(XqProgress, { props: { percentage: 20, strokeWidth: 10 } })
    expect(styleOf(round.find('.xq-progress__bar'))).toContain('border-radius: 5px')
    const square = mountXq(XqProgress, { props: { percentage: 20, strokeWidth: 10, shape: 'square' } })
    expect(styleOf(square.find('.xq-progress__bar'))).toContain('border-radius: 3px')
  })

  it('indeterminate 使用整条动画并按 duration 设置周期', () => {
    const w = mountXq(XqProgress, { props: { percentage: 30, indeterminate: true, duration: 2 } })
    const inner = w.find('.xq-progress__inner')
    expect(classesOf(inner.element)).toContain('xq-progress__inner--indeterminate')
    const style = styleOf(inner)
    expect(style).toContain('width: 100%')
    expect(style).toContain('animation-duration: 2s')
  })

  it('striped / striped-flow 渲染条纹层', () => {
    expect(mountXq(XqProgress, { props: { percentage: 40 } }).find('.xq-progress__stripes').exists()).toBe(false)
    const striped = mountXq(XqProgress, { props: { percentage: 40, striped: true } })
    expect(striped.find('.xq-progress__stripes').exists()).toBe(true)
    const flow = mountXq(XqProgress, { props: { percentage: 40, stripedFlow: true, duration: 1 } })
    expect(classesOf(flow.find('.xq-progress__stripes').element)).toContain('xq-progress__stripes--flow')
    expect(styleOf(flow.find('.xq-progress__stripes'))).toContain('animation-duration: 1s')
  })

  it('默认插槽替换文字并接收 percentage', () => {
    const w = mountXq(XqProgress, {
      props: { percentage: 45 },
      slots: { default: `<template #default="{ percentage }"><text class="slot-pct">{{ percentage }}</text></template>` },
    })
    expect(w.find('.xq-progress__text').exists()).toBe(false)
    expect(w.find('.slot-pct').text()).toBe('45')
  })

  it('customClass / customStyle 落到根节点', () => {
    const w = mountXq(XqProgress, { props: { percentage: 10, customClass: 'x', customStyle: 'margin-bottom: 8px' } })
    expect(classesOf(w.element)).toContain('x')
    expect(styleOf(w)).toContain('margin-bottom: 8px')
  })
})

describe('xq-progress circle / dashboard', () => {
  it('环形渲染轨道、两段半弧与中心文字', () => {
    const w = mountXq(XqProgress, { props: { percentage: 25, type: 'circle' } })
    expect(classesOf(w.element)).toContain('xq-progress--circle')
    expect(w.find('.xq-progress__ring').exists()).toBe(true)
    expect(w.findAll('.xq-progress__mask')).toHaveLength(2)
    expect(w.findAll('.xq-progress__arc')).toHaveLength(2)
    expect(styleOf(w)).toContain('width: 126px')
    expect(w.find('.xq-progress__center-text').text()).toBe('25%')
  })

  it('环形半弧旋转角随进度变化（25% → 右 -45° / 左 45°）', () => {
    const w = mountXq(XqProgress, { props: { percentage: 25, type: 'circle' } })
    const arcs = w.findAll('.xq-progress__arc')
    expect(styleOf(arcs[0])).toContain('rotate(-45deg)')
    expect(styleOf(arcs[1])).toContain('rotate(45deg)')
  })

  it('环形 50% 以上由左半区接管（75% → 右 45° / 左 135°）', () => {
    const w = mountXq(XqProgress, { props: { percentage: 75, type: 'circle' } })
    const arcs = w.findAll('.xq-progress__arc')
    expect(styleOf(arcs[0])).toContain('rotate(45deg)')
    expect(styleOf(arcs[1])).toContain('rotate(135deg)')
  })

  it('仪表盘按 270° 折算并整体旋转 225°', () => {
    const w = mountXq(XqProgress, { props: { percentage: 100, type: 'dashboard' } })
    expect(classesOf(w.element)).toContain('xq-progress--dashboard')
    expect(styleOf(w.find('.xq-progress__arcs'))).toContain('rotate(225deg)')
    const arcs = w.findAll('.xq-progress__arc')
    expect(styleOf(arcs[0])).toContain('rotate(45deg)')
    expect(styleOf(arcs[1])).toContain('rotate(135deg)')
  })

  it('strokeLinecap=round 时补圆头端点，butt 时不渲染', () => {
    const round = mountXq(XqProgress, { props: { percentage: 25, type: 'circle' } })
    expect(round.findAll('.xq-progress__dot')).toHaveLength(2)
    const butt = mountXq(XqProgress, { props: { percentage: 25, type: 'circle', strokeLinecap: 'butt' } })
    expect(butt.findAll('.xq-progress__dot')).toHaveLength(0)
    const zero = mountXq(XqProgress, { props: { percentage: 0, type: 'circle' } })
    expect(zero.findAll('.xq-progress__dot')).toHaveLength(0)
  })

  it('圆头端点坐标按直径与线宽换算（126 / 6 / 25% → 24 点时位于正东方）', () => {
    const w = mountXq(XqProgress, { props: { percentage: 25, type: 'circle', width: 126, strokeWidth: 6 } })
    const dots = w.findAll('.xq-progress__dot')
    expect(styleOf(dots[0])).toContain('left: 60px')
    expect(styleOf(dots[0])).toContain('top: 0px')
    expect(styleOf(dots[1])).toContain('left: 120px')
    expect(styleOf(dots[1])).toContain('top: 60px')
  })

  it('show-text=false 时环形不渲染中心文字', () => {
    const w = mountXq(XqProgress, { props: { percentage: 25, type: 'circle', showText: false } })
    expect(w.find('.xq-progress__center-text').exists()).toBe(false)
  })

  it('环形 status 用轻量状态图标替代中心文字', () => {
    const w = mountXq(XqProgress, { props: { percentage: 100, type: 'circle', status: 'success' } })
    expect(w.find('.xq-progress__center-text').exists()).toBe(false)
    expect(w.find('.xq-icon').exists()).toBe(true)
  })
})

describe('xq-circle-progress', () => {
  it('percent 与 size 映射到 xq-progress 环形', () => {
    const w = mountXq(XqCircleProgress, { props: { percent: 65, size: 72, strokeWidth: 7 } })
    const inner = w.findComponent(XqProgress)
    expect(inner.props('percentage')).toBe(65)
    expect(inner.props('width')).toBe(72)
    expect(inner.props('strokeWidth')).toBe(7)
    expect(styleOf(w)).toContain('width: 72px')
  })

  it('type 主题优先于 activeColor / color', () => {
    const themed = mountXq(XqCircleProgress, { props: { percent: 40, type: 'success', activeColor: '#000000' } })
    expect(themed.findComponent(XqProgress).props('color')).toBe('success')

    const legacy = mountXq(XqCircleProgress, { props: { percentage: 40, color: 'warning' } })
    expect(legacy.findComponent(XqProgress).props('color')).toBe('warning')
  })

  it('默认插槽放在圆心，并把百分比透传给插槽', () => {
    const w = mountXq(XqCircleProgress, {
      props: { percent: 30 },
      slots: { default: `<template #default="{ percentage }"><text class="center">{{ percentage }}%</text></template>` },
    })
    expect(w.find('.xq-circle-progress__center').exists()).toBe(true)
    expect(w.find('.center').text()).toBe('30%')
    expect(w.findComponent(XqProgress).props('showText')).toBe(false)
  })

  it('无插槽时由 xq-progress 渲染默认百分比文字', () => {
    const w = mountXq(XqCircleProgress, { props: { percent: 30 } })
    expect(w.find('.xq-circle-progress__center').exists()).toBe(false)
    expect(w.findComponent(XqProgress).props('showText')).toBe(true)
  })

  it('inactiveColor / trackColor 作为底色别名生效', () => {
    expect(mountXq(XqCircleProgress, { props: { inactiveColor: '#ebeef5' } }).findComponent(XqProgress).props('trackColor')).toBe(
      '#ebeef5'
    )
    expect(mountXq(XqCircleProgress, { props: { trackColor: '#f1f1f1' } }).findComponent(XqProgress).props('trackColor')).toBe(
      '#f1f1f1'
    )
  })
})
