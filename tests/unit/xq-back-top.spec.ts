import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mountXq, classesOf } from '../helpers'
import XqBackTop from '../../uni_modules/xq-ui/components/xq-back-top/xq-back-top.uvue'
import { getIconCode } from '../../uni_modules/xq-ui/libs/icon/codes'

const pageScrollTo = vi.fn()
;(globalThis as any).uni.pageScrollTo = pageScrollTo

describe('xq-back-top', () => {
  beforeEach(() => {
    pageScrollTo.mockClear()
  })

  const mountTop = (props: Record<string, any> = {}) => mountXq(XqBackTop, { props })

  it('未超过 top 隐藏（opacity 0 + z-index -1 + 不可交互）', () => {
    const w = mountTop({ scrollTop: 100 })
    const style = w.find('.xq-back-top').attributes('style')
    expect(style).toContain('opacity: 0')
    expect(style).toContain('z-index: -1')
    expect(style).toContain('pointer-events: none')
  })

  it('超过 top 渐显（opacity 1 + 默认 zIndex 9）', () => {
    const w = mountTop({ scrollTop: 300 })
    const style = w.find('.xq-back-top').attributes('style')
    expect(style).toContain('opacity: 1')
    expect(style).toContain('z-index: 9')
    expect(style).toContain('pointer-events: auto')
  })

  it('等于 top 不显示，大于才显示', () => {
    expect(mountTop({ scrollTop: 200, top: 200 }).find('.xq-back-top').attributes('style')).toContain('opacity: 0')
    expect(mountTop({ scrollTop: 201, top: 200 }).find('.xq-back-top').attributes('style')).toContain('opacity: 1')
  })

  it('scrollTop 动态跨过阈值时显隐切换', async () => {
    const w = mountTop({ scrollTop: 0 })
    expect(w.find('.xq-back-top').attributes('style')).toContain('opacity: 0')
    await w.setProps({ scrollTop: 500 })
    expect(w.find('.xq-back-top').attributes('style')).toContain('opacity: 1')
    await w.setProps({ scrollTop: 50 })
    expect(w.find('.xq-back-top').attributes('style')).toContain('opacity: 0')
  })

  it('scrollTop 支持数字字符串', () => {
    const w = mountTop({ scrollTop: '321' })
    expect(w.find('.xq-back-top').attributes('style')).toContain('opacity: 1')
  })

  it('默认 square 形状 + arrow-upward 映射为内置 arrow-up 字形', () => {
    const w = mountTop({ scrollTop: 999 })
    expect(classesOf(w.find('.xq-back-top').element)).toContain('xq-back-top--square')
    const icon = w.find('.xq-back-top__icon')
    expect(icon.text()).toBe(getIconCode('arrow-up'))
    expect(icon.attributes('style')).toContain('xq-iconfont')
  })

  it('shape=circle 追加正圆类', () => {
    const w = mountTop({ scrollTop: 999, shape: 'circle' })
    expect(classesOf(w.find('.xq-back-top').element)).toContain('xq-back-top--circle')
  })

  it('自定义图标字符原样渲染，不带内置图标字体', () => {
    const w = mountTop({ scrollTop: 999, icon: '↑' })
    const icon = w.find('.xq-back-top__icon')
    expect(icon.text()).toBe('↑')
    expect(icon.attributes('style')).not.toContain('xq-iconfont')
  })

  it('icon 传图片地址时交给 xq-icon 渲染 image', () => {
    const w = mountTop({ scrollTop: 999, icon: '/static/logo.png' })
    expect(w.find('.xq-back-top__icon').exists()).toBe(false)
    const img = w.find('.xq-icon--image')
    expect(img.exists()).toBe(true)
    expect(img.attributes('src')).toBe('/static/logo.png')
  })

  it('tips 渲染在图标下方，为空不渲染', () => {
    expect(mountTop({ scrollTop: 999, tips: '顶部' }).find('.xq-back-top__tips').text()).toBe('顶部')
    expect(mountTop({ scrollTop: 999 }).find('.xq-back-top__tips').exists()).toBe(false)
  })

  it('未指定 color 时图标回退主题 tips 色', () => {
    const icon = mountTop({ scrollTop: 999 }).find('.xq-back-top__icon')
    expect(icon.attributes('style')).toContain('var(--xq-text-color-tips')
  })

  it('iconStyle 覆盖字号与颜色，主题色名可解析', () => {
    const w = mountTop({ scrollTop: 999, iconStyle: { fontSize: '21px', color: 'primary' } })
    const style = w.find('.xq-back-top__icon').attributes('style')
    expect(style).toContain('font-size: 21px')
    expect(style).toContain('var(--xq-color-primary')
  })

  it('bgColor 传主题色名解析为 CSS 变量，传色值原样输出', () => {
    const named = mountTop({ scrollTop: 999, bgColor: 'primary' })
    expect(named.find('.xq-back-top').attributes('style')).toContain('var(--xq-color-primary')

    // jsdom 会把 hex 规范化为 rgb()
    const literal = mountTop({ scrollTop: 999, bgColor: '#ff0000' })
    expect(literal.find('.xq-back-top').attributes('style')).toContain('background-color: rgb(255, 0, 0)')
  })

  it('color 同时作用于图标与提示文字', () => {
    const w = mountTop({ scrollTop: 999, color: '#ffffff', tips: 'TOP' })
    expect(w.find('.xq-back-top__icon').attributes('style')).toContain('color: rgb(255, 255, 255)')
    expect(w.find('.xq-back-top__tips').attributes('style')).toContain('color: rgb(255, 255, 255)')
  })

  it('customStyle 字符串与对象都支持，且覆盖默认定位', () => {
    const str = mountTop({ scrollTop: 999, customStyle: 'right: 10px;' })
    expect(str.find('.xq-back-top').attributes('style')).toContain('right: 10px')

    const obj = mountTop({ scrollTop: 999, customStyle: { backgroundColor: '#333333' } })
    expect(obj.find('.xq-back-top').attributes('style')).toContain('background-color: rgb(51, 51, 51)')
  })

  it('top / bottom / right 数字补 px，带单位字符串原样输出', () => {
    const w = mountTop({ scrollTop: 999, bottom: 120, right: 40 })
    const style = w.find('.xq-back-top').attributes('style')
    expect(style).toContain('bottom: 120px')
    expect(style).toContain('right: 40px')

    const str = mountTop({ scrollTop: 999, right: '2rem' })
    expect(str.find('.xq-back-top').attributes('style')).toContain('right: 2rem')
  })

  it('customClass 透传到根节点', () => {
    const w = mountTop({ scrollTop: 999, customClass: 'my-back-top' })
    expect(classesOf(w.find('.xq-back-top').element)).toContain('my-back-top')
  })

  it('default 插槽替换默认图标与提示文字', () => {
    const w = mountXq(XqBackTop, { props: { scrollTop: 999, tips: '顶部' }, slots: { default: '自定义内容' } })
    expect(w.find('.xq-back-top').text()).toBe('自定义内容')
    expect(w.find('.xq-back-top__icon').exists()).toBe(false)
    expect(w.find('.xq-back-top__tips').exists()).toBe(false)
  })

  it('点击派发 click 与 back，并按默认 duration=100 内置回顶', async () => {
    const w = mountTop({ scrollTop: 999 })
    await w.find('.xq-back-top').trigger('click')
    expect(w.emitted('click')).toHaveLength(1)
    expect(w.emitted('back')).toHaveLength(1)
    expect(pageScrollTo).toHaveBeenCalledWith({ scrollTop: 0, duration: 100 })
  })

  it('duration 自定义透传给 pageScrollTo', async () => {
    const w = mountTop({ scrollTop: 999, duration: 300 })
    await w.find('.xq-back-top').trigger('click')
    expect(pageScrollTo).toHaveBeenCalledWith({ scrollTop: 0, duration: 300 })
  })

  it('duration=0 关闭内置回顶，事件照常派发', async () => {
    const w = mountTop({ scrollTop: 999, duration: 0 })
    await w.find('.xq-back-top').trigger('click')
    expect(pageScrollTo).not.toHaveBeenCalled()
    expect(w.emitted('back')).toHaveLength(1)
  })

  it('parentId 时回顶交给 scroll-view 容器节点', async () => {
    const scrollTo = vi.fn()
    const original = (globalThis as any).uni.createSelectorQuery
    ;(globalThis as any).uni.createSelectorQuery = () => ({
      select: () => ({
        node: (cb: (res: any) => void) => {
          cb({ scrollTo })
          return { exec: () => {} }
        },
      }),
    })
    try {
      const w = mountTop({ scrollTop: 999, parentId: 'list', duration: 200 })
      await w.find('.xq-back-top').trigger('click')
      expect(scrollTo).toHaveBeenCalledWith({ top: 0, animated: true })
      expect(pageScrollTo).not.toHaveBeenCalled()
    } finally {
      ;(globalThis as any).uni.createSelectorQuery = original
    }
  })

  it('parentId 取不到容器节点时回退页面滚动', async () => {
    const original = (globalThis as any).uni.createSelectorQuery
    ;(globalThis as any).uni.createSelectorQuery = () => ({
      select: () => ({
        node: (cb: (res: any) => void) => {
          cb(null)
          return { exec: () => {} }
        },
      }),
    })
    try {
      const w = mountTop({ scrollTop: 999, parentId: 'list' })
      await w.find('.xq-back-top').trigger('click')
      expect(pageScrollTo).toHaveBeenCalledWith({ scrollTop: 0, duration: 100 })
    } finally {
      ;(globalThis as any).uni.createSelectorQuery = original
    }
  })

  it('隐藏态点击兜底拦截（不派发事件不回顶）', async () => {
    const w = mountTop({ scrollTop: 0 })
    await w.find('.xq-back-top').trigger('click')
    expect(w.emitted('click')).toBeUndefined()
    expect(w.emitted('back')).toBeUndefined()
    expect(pageScrollTo).not.toHaveBeenCalled()
  })

  it('zIndex 跟随 props', async () => {
    const w = mountTop({ scrollTop: 999 })
    expect(w.find('.xq-back-top').attributes('style')).toContain('z-index: 9')
    await w.setProps({ zIndex: 2000 })
    expect(w.find('.xq-back-top').attributes('style')).toContain('z-index: 2000')
  })
})
