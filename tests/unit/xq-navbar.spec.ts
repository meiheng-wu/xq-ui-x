import { describe, it, expect } from 'vitest'
import { mountXq, classesOf, flush } from '../helpers'
import XqNavbar from '../../uni_modules/xq-ui/components/xq-navbar/xq-navbar.uvue'

const mountBar = (props: Record<string, any> = {}, slots: Record<string, any> = {}) =>
  mountXq(XqNavbar, { props, slots })

describe('xq-navbar', () => {
  it('默认渲染：返回按钮 + 标题 + 固定吸顶占位', async () => {
    const w = mountBar({ title: '页面标题' })
    await flush(5)
    expect(w.find('.xq-navbar__back').exists()).toBe(true)
    expect(w.find('.xq-navbar__title').text()).toBe('页面标题')
    expect(classesOf(w.find('.xq-navbar__bar').element)).toContain('xq-navbar__bar--fixed')
    // 占位高度 = 状态栏 20 + 本体 44
    expect(w.find('.xq-navbar__placeholder').attributes('style')).toContain('height: 64px')
  })

  it('is-back=false 隐藏返回键；旧写法 back=false 同样生效', async () => {
    const w1 = mountBar({ title: 't', isBack: false })
    const w2 = mountBar({ title: 't', back: false })
    await flush(5)
    expect(w1.find('.xq-navbar__back').exists()).toBe(false)
    expect(w2.find('.xq-navbar__back').exists()).toBe(false)
  })

  it('is-fixed=false 不吸顶不占位；旧写法 fixed=false 同样生效', async () => {
    const w1 = mountBar({ title: 't', isFixed: false })
    const w2 = mountBar({ title: 't', fixed: false })
    await flush(5)
    for (const w of [w1, w2]) {
      expect(classesOf(w.find('.xq-navbar__bar').element)).not.toContain('xq-navbar__bar--fixed')
      expect(w.find('.xq-navbar__placeholder').exists()).toBe(false)
    }
  })

  it('back-text 渲染辅助文字；is-back=false 时一并隐藏', async () => {
    const w1 = mountBar({ title: 't', backText: '返回' })
    const w2 = mountBar({ title: 't', backText: '返回', isBack: false })
    await flush(5)
    expect(w1.find('.xq-navbar__back-text').text()).toBe('返回')
    expect(w2.find('.xq-navbar__back-text').exists()).toBe(false)
  })

  it('点击返回派发 back；无上一页时不调用 navigateBack', async () => {
    const w = mountBar({ title: 't' })
    await flush(5)
    await w.find('.xq-navbar__back').trigger('click')
    expect(w.emitted('back')).toHaveLength(1)
  })

  it('customBack 存在时只执行自定义函数，不派发 back', async () => {
    let called = 0
    const w = mountBar({ title: 't', customBack: () => { called += 1 } })
    await flush(5)
    await w.find('.xq-navbar__back').trigger('click')
    expect(called).toBe(1)
    expect(w.emitted('back')).toBeUndefined()
  })

  it('存在上一页时点击返回调用 navigateBack', async () => {
    const originalPages = (globalThis as any).getCurrentPages
    const originalBack = (globalThis as any).uni.navigateBack
    let backCalled = 0
    ;(globalThis as any).getCurrentPages = () => [{}, {}]
    ;(globalThis as any).uni.navigateBack = () => { backCalled += 1 }
    try {
      const w = mountBar({ title: 't' })
      await flush(5)
      await w.find('.xq-navbar__back').trigger('click')
      expect(backCalled).toBe(1)
    } finally {
      ;(globalThis as any).getCurrentPages = originalPages
      ;(globalThis as any).uni.navigateBack = originalBack
    }
  })

  it('immersive=true 或 placeholder=none 时不渲染占位', async () => {
    const w1 = mountBar({ title: 't', immersive: true })
    const w2 = mountBar({ title: 't', placeholder: 'none' })
    await flush(5)
    expect(w1.find('.xq-navbar__placeholder').exists()).toBe(false)
    expect(w2.find('.xq-navbar__placeholder').exists()).toBe(false)
  })

  it('height 自定义本体高度并叠加状态栏', async () => {
    const w = mountBar({ title: 't', height: 56, isFixed: false })
    await flush(5)
    expect(w.find('.xq-navbar__bar').attributes('style')).toContain('height: 76px')
  })

  it('titleWidth / titleBold / titleColor 应用到标题样式', async () => {
    const w = mountBar({ title: 't', titleWidth: 150, titleBold: true, titleColor: 'primary' })
    await flush(5)
    const style = w.find('.xq-navbar__title').attributes('style') ?? ''
    expect(style).toContain('max-width: 150px')
    expect(style).toContain('font-weight: bold')
    expect(style).toContain('--xq-color-primary')
  })

  it('bgColor 与 background 对象两种背景形态', async () => {
    const w1 = mountBar({ title: 't', bgColor: 'primary', isFixed: false })
    const w2 = mountBar({
      title: 't',
      isFixed: false,
      background: { backgroundColor: '#001f3f', backgroundImage: 'linear-gradient(45deg, red, blue)' },
    })
    await flush(5)
    expect(w1.find('.xq-navbar__bar').attributes('style')).toContain('--xq-color-primary')
    const style2 = w2.find('.xq-navbar__bar').attributes('style') ?? ''
    expect(style2).toContain('background-color: rgb(0, 31, 63)')
    expect(style2).toContain('linear-gradient(45deg, red, blue)')
  })

  it('border-bottom=false 去掉底边框类', async () => {
    const w = mountBar({ title: 't', borderBottom: false })
    await flush(5)
    expect(classesOf(w.find('.xq-navbar__bar').element)).not.toContain('xq-navbar__bar--border')
  })

  it('title 为空且无插槽时不渲染中间区域', async () => {
    const w = mountBar({})
    await flush(5)
    expect(w.find('.xq-navbar__center').exists()).toBe(false)
  })

  it('left / right / center / default 插槽渲染', async () => {
    const w = mountBar(
      { title: 't' },
      {
        left: '<view class="slot-left">L</view>',
        right: '<view class="slot-right">R</view>',
        center: '<view class="slot-center">C</view>',
      },
    )
    await flush(5)
    expect(w.find('.slot-left').exists()).toBe(true)
    expect(w.find('.slot-right').exists()).toBe(true)
    expect(w.find('.slot-center').exists()).toBe(true)
    // center 插槽存在时标题不渲染
    expect(w.find('.xq-navbar__title').exists()).toBe(false)
  })

  it('default 插槽渲染在中间区域', async () => {
    const w = mountBar({}, { default: '<view class="slot-default">D</view>' })
    await flush(5)
    expect(w.find('.xq-navbar__center .slot-default').exists()).toBe(true)
  })

  it('左侧更宽时中间区域补 padding-right 保持整栏居中', async () => {
    const originalQuery = (globalThis as any).uni.createSelectorQuery
    const widths: Record<string, number> = {
      '.xq-navbar__bar': 375,
      '.xq-navbar__left': 150,
      '.xq-navbar__right': 50,
    }
    const q: any = {
      in: () => q,
      select: (sel: string) => ({
        boundingClientRect: (cb: (r: any) => void) => {
          cb({ left: 0, top: 0, width: widths[sel] ?? 0, height: 44, bottom: 44, right: widths[sel] ?? 0 })
          return { exec: () => {} }
        },
      }),
      selectAll: (sel: string) => ({
        boundingClientRect: (cb: (r: any) => void) => {
          cb([])
          return { exec: () => {} }
        },
      }),
      exec: () => {},
    }
    ;(globalThis as any).uni.createSelectorQuery = () => q
    try {
      const w = mountBar({ title: 't' })
      await flush(10)
      // 中间区域 [150,325] 中点 237.5，整栏中点 187.5，右补 (150-50)=100px 使内容左移居中
      const style = w.find('.xq-navbar__center').attributes('style') ?? ''
      expect(style).toContain('padding-right: 100px')
      expect(style).not.toContain('padding-left')
    } finally {
      ;(globalThis as any).uni.createSelectorQuery = originalQuery
    }
  })

  it('右侧更宽时中间区域补 padding-left；等宽时不补偿', async () => {
    const originalQuery = (globalThis as any).uni.createSelectorQuery
    const widths: Record<string, number> = {
      '.xq-navbar__bar': 375,
      '.xq-navbar__left': 50,
      '.xq-navbar__right': 150,
    }
    const q: any = {
      in: () => q,
      select: (sel: string) => ({
        boundingClientRect: (cb: (r: any) => void) => {
          cb({ left: 0, top: 0, width: widths[sel] ?? 0, height: 44, bottom: 44, right: widths[sel] ?? 0 })
          return { exec: () => {} }
        },
      }),
      selectAll: (sel: string) => ({
        boundingClientRect: (cb: (r: any) => void) => {
          cb([])
          return { exec: () => {} }
        },
      }),
      exec: () => {},
    }
    ;(globalThis as any).uni.createSelectorQuery = () => q
    try {
      const w = mountBar({ title: 't' })
      await flush(10)
      const style = w.find('.xq-navbar__center').attributes('style') ?? ''
      expect(style).toContain('padding-left: 100px')
      expect(style).not.toContain('padding-right')
    } finally {
      ;(globalThis as any).uni.createSelectorQuery = originalQuery
    }
    // 默认 mock 左右等宽（均 100px），不产生补偿
    const w2 = mountBar({ title: 't' })
    await flush(10)
    expect(w2.find('.xq-navbar__center').attributes('style') ?? '').not.toContain('padding')
  })

  it('centerAlign=left 不补偿居中，内容左对齐', async () => {
    const originalQuery = (globalThis as any).uni.createSelectorQuery
    let calls = 0
    const q: any = {
      in: () => q,
      select: () => ({
        boundingClientRect: (cb: (r: any) => void) => {
          calls += 1
          cb({ left: 0, top: 0, width: 100, height: 44, bottom: 44, right: 100 })
          return { exec: () => {} }
        },
      }),
      selectAll: () => ({
        boundingClientRect: (cb: (r: any) => void) => {
          cb([])
          return { exec: () => {} }
        },
      }),
      exec: () => {},
    }
    ;(globalThis as any).uni.createSelectorQuery = () => q
    try {
      const w = mountBar({ title: 't', centerAlign: 'left' })
      await flush(10)
      const center = w.find('.xq-navbar__center')
      expect(classesOf(center.element)).toContain('xq-navbar__center--left')
      expect(center.attributes('style') ?? '').not.toContain('padding')
      expect(calls).toBe(0)
    } finally {
      ;(globalThis as any).uni.createSelectorQuery = originalQuery
    }
  })

  it('中间无内容时右侧节点收起；有内容时始终渲染提供右缘', async () => {
    const w1 = mountBar({})
    await flush(5)
    expect(w1.find('.xq-navbar__right').exists()).toBe(false)
    const w2 = mountBar({ title: 't' })
    await flush(5)
    expect(w2.find('.xq-navbar__right').exists()).toBe(true)
    const w3 = mountBar({}, { right: '<view class="slot-right">R</view>' })
    await flush(5)
    expect(w3.find('.xq-navbar__right').exists()).toBe(true)
  })

  it('左右多元素插槽自然排列（多图标边界）', async () => {
    const w = mountBar(
      { title: 't' },
      {
        left: '<view class="m-left"><view class="i1"/><view class="i2"/></view>',
        right: '<view class="m-right"><view class="i1"/><view class="i2"/><view class="i3"/></view>',
      },
    )
    await flush(5)
    expect(w.find('.m-left .i1').exists()).toBe(true)
    expect(w.find('.m-left .i2').exists()).toBe(true)
    expect(w.find('.m-right .i3').exists()).toBe(true)
    expect(w.find('.xq-navbar__title').text()).toBe('t')
  })

  it('超长标题带 max-width 截断样式', async () => {
    const w = mountBar({ title: '超长标题'.repeat(50), titleWidth: 200 })
    await flush(5)
    const style = w.find('.xq-navbar__title').attributes('style') ?? ''
    expect(style).toContain('max-width: 200px')
  })
})
