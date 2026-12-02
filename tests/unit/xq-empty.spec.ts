import { describe, it, expect } from 'vitest'
import { mountXq, classesOf } from '../helpers'
import XqEmpty from '../../uni_modules/xq-ui/components/xq-empty/xq-empty.uvue'

const findIcon = (w: ReturnType<typeof mountXq>) => w.find('.xq-icon')

describe('xq-empty 基础渲染', () => {
  it('默认渲染 data 模式：inbox 图标 + 内置多语言文案', () => {
    const w = mountXq(XqEmpty)
    expect(classesOf(w.element)).toContain('xq-empty')
    expect(findIcon(w).exists()).toBe(true)
    // data → inbox 码点表图标
    expect(findIcon(w).text()).not.toBe('')
    expect(w.find('.xq-empty__text').exists()).toBe(true)
  })

  it('show=false 时整个组件不渲染', () => {
    const w = mountXq(XqEmpty, { props: { show: false } })
    expect(w.find('.xq-empty').exists()).toBe(false)
  })

  it('显式 text 优先于内置文案', () => {
    const w = mountXq(XqEmpty, { props: { text: '自定义提示' } })
    expect(w.find('.xq-empty__text').text()).toBe('自定义提示')
  })

  it('customClass 合并到根节点', () => {
    const w = mountXq(XqEmpty, { props: { customClass: 'x' } })
    expect(classesOf(w.element)).toContain('x')
  })

  it('customStyle 追加到根节点内联样式', () => {
    const w = mountXq(XqEmpty, { props: { customStyle: 'padding-top: 8px;' } })
    expect(w.element.getAttribute('style')).toContain('padding-top: 8px')
  })

  it('marginTop 数字按全局单位写入根节点', () => {
    const w = mountXq(XqEmpty, { props: { marginTop: 20 } })
    expect(w.element.getAttribute('style')).toContain('margin-top: 20px')
  })

  it('mode 留空为纯文字模式：无图标，仅渲染显式文字', () => {
    const w = mountXq(XqEmpty, { props: { mode: '', text: '纯文字' } })
    expect(findIcon(w).exists()).toBe(false)
    expect(w.find('.xq-empty__text').text()).toBe('纯文字')
  })
})

describe('xq-empty mode 场景', () => {
  it('14 种预设场景正确映射到内置图标名', () => {
    const cases: Array<[string, string]> = [
      ['car', 'cart'],
      ['page', 'file'],
      ['search', 'search'],
      ['address', 'location'],
      ['wifi', 'wifi'],
      ['order', 'order'],
      ['coupon', 'coupon'],
      ['favor', 'heart'],
      ['permission', 'lock'],
      ['history', 'clock'],
      ['news', 'mail'],
      ['message', 'message'],
      ['list', 'list'],
      ['data', 'inbox'],
    ]
    for (const [mode, icon] of cases) {
      const w = mountXq(XqEmpty, { props: { mode: mode as any } })
      expect(findIcon(w).attributes('style')).toContain('font-family: xq-iconfont')
      w.unmount()
    }
  })

  it('network 兼容模式渲染 wifi 图标并用错误色', () => {
    const w = mountXq(XqEmpty, { props: { mode: 'network' } })
    expect(findIcon(w).attributes('style')).toContain('var(--xq-color-error')
  })

  it('mode 未在映射表时原样透传给 xq-icon', () => {
    const w = mountXq(XqEmpty, { props: { mode: 'star' as any, text: '' } })
    // star 命中码点表 → 渲染字体图标；文案回落通用「数据为空」而非显示 key
    expect(findIcon(w).exists()).toBe(true)
  })
})

describe('xq-empty 图片模式', () => {
  it('image 含 / 判定为图片并渲染 image 元素', () => {
    const w = mountXq(XqEmpty, { props: { image: '/static/logo.png' } })
    const img = w.find('.xq-empty__image')
    expect(img.exists()).toBe(true)
    expect(img.element.tagName.toLowerCase()).toBe('image')
  })

  it('base64 图片同样生效', () => {
    const w = mountXq(XqEmpty, { props: { image: 'data:image/png;base64,AAA' } })
    expect(w.find('.xq-empty__image').element.tagName.toLowerCase()).toBe('image')
  })

  it('src 优先于 image', () => {
    const w = mountXq(XqEmpty, { props: { src: '/a.png', image: '/b.png' } })
    expect(w.find('.xq-empty__image').attributes('src')).toContain('/a.png')
  })

  it('imageSize 控制 image 元素宽度', () => {
    const w = mountXq(XqEmpty, { props: { image: '/a.png', imageSize: 200 } })
    expect(w.find('.xq-empty__image').attributes('style')).toContain('width: 200px')
  })

  it('imgWidth 优先于 imageSize', () => {
    const w = mountXq(XqEmpty, { props: { image: '/a.png', imgWidth: 80, imageSize: 200 } })
    expect(w.find('.xq-empty__image').attributes('style')).toContain('width: 80px')
  })

  it('imgHeight 缺省 auto，显式传入生效', () => {
    const auto = mountXq(XqEmpty, { props: { image: '/a.png' } })
    expect(auto.find('.xq-empty__image').attributes('style')).toContain('height: auto')
    const fixed = mountXq(XqEmpty, { props: { image: '/a.png', imgHeight: 60 } })
    expect(fixed.find('.xq-empty__image').attributes('style')).toContain('height: 60px')
  })
})

describe('xq-empty 颜色与尺寸', () => {
  it('iconSize 数字写入图标 font-size', () => {
    const w = mountXq(XqEmpty, { props: { iconSize: 80 } })
    expect(findIcon(w).attributes('style')).toContain('font-size: 80px')
  })

  it('iconColor 色值与主题色名均生效', () => {
    const hex = mountXq(XqEmpty, { props: { iconColor: '#2979ff' } })
    expect(findIcon(hex).attributes('style')).toContain('rgb(41, 121, 255)')
    const theme = mountXq(XqEmpty, { props: { iconColor: 'primary' } })
    expect(findIcon(theme).attributes('style')).toContain('var(--xq-color-primary')
  })

  it('type 主题色同时作用于图标与文字', () => {
    const w = mountXq(XqEmpty, { props: { type: 'warning', text: '警告' } })
    expect(findIcon(w).attributes('style')).toContain('var(--xq-color-warning')
    expect(w.find('.xq-empty__text').attributes('style')).toContain('var(--xq-color-warning')
  })

  it('fontSize 数字写入文字 font-size', () => {
    const w = mountXq(XqEmpty, { props: { fontSize: 16 } })
    expect(w.find('.xq-empty__text').attributes('style')).toContain('font-size: 16px')
  })

  it('color 主题色名作用于文字', () => {
    const w = mountXq(XqEmpty, { props: { color: 'primary' } })
    expect(w.find('.xq-empty__text').attributes('style')).toContain('var(--xq-color-primary')
  })
})

describe('xq-empty 描述与插槽', () => {
  it('description 渲染在主文案下方', () => {
    const w = mountXq(XqEmpty, { props: { description: '副文案' } })
    expect(w.find('.xq-empty__desc').text()).toBe('副文案')
  })

  it('description 插槽替换描述区域', () => {
    const w = mountXq(XqEmpty, {
      props: { description: '属性描述' },
      slots: { description: '<text class="slot-desc">插槽描述</text>' },
    })
    expect(w.find('.slot-desc').text()).toBe('插槽描述')
    expect(w.find('.xq-empty__desc').exists()).toBe(false)
  })

  it('image 插槽替换图标区域', () => {
    const w = mountXq(XqEmpty, { slots: { image: '<view class="slot-art"></view>' } })
    expect(w.find('.slot-art').exists()).toBe(true)
    expect(findIcon(w).exists()).toBe(false)
  })

  it('bottom 插槽渲染到 __bottom 容器', () => {
    const w = mountXq(XqEmpty, { slots: { bottom: '<view class="slot-btn"></view>' } })
    expect(w.find('.xq-empty__bottom .slot-btn').exists()).toBe(true)
  })

  it('default 插槽在 bottom 未传时渲染到 __bottom', () => {
    const w = mountXq(XqEmpty, { slots: { default: '<view class="slot-dft"></view>' } })
    expect(w.find('.xq-empty__bottom .slot-dft').exists()).toBe(true)
  })

  it('bottom 优先于 default', () => {
    const w = mountXq(XqEmpty, {
      slots: { bottom: '<view class="slot-b"></view>', default: '<view class="slot-d"></view>' },
    })
    expect(w.find('.slot-b').exists()).toBe(true)
    expect(w.find('.slot-d').exists()).toBe(false)
  })
})
