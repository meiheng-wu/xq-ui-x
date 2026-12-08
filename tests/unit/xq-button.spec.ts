import { describe, it, expect, afterEach } from 'vitest'
import { mountXq } from '../helpers'
import XqButton from '../../uni_modules/xq-ui/components/xq-button/xq-button.uvue'
import { registerSvgIcons, registerIconFont, resetIcons, getIconFontFamily } from '../../uni_modules/xq-ui/libs/icon/codes'

const decodeSvg = (url: string): string => Buffer.from(url.split(',')[1] || '', 'base64').toString('utf8')

/**
 * P1 补底 spec — xq-button
 * 机器生成骨架 + 关键行为断言。
 * 目标: 能挂载 + catch 回归，不追求全路径。
 */
describe('xq-button', () => {
  it('能挂载渲染根节点', () => {
    const wrapper = mountXq(XqButton)
    expect(wrapper.exists()).toBe(true)
    expect(wrapper.element).toBeTruthy()
  })

  it('根节点带 xq-button 类名', () => {
    const wrapper = mountXq(XqButton)
    const cls = (wrapper.element as Element).getAttribute('class') ?? ''
    expect(cls).toContain('xq-button')
  })

  it('默认 Props 不抛错', () => {
    expect(() => mountXq(XqButton)).not.toThrow()
  })
})

describe('xq-button 外部图标接入', () => {
  afterEach(() => resetIcons())

  it('icon 传 registerSvgIcons 注册的 SVG 图标名时渲染为 image', () => {
    registerSvgIcons([{ name: 'btn-rocket', svg: '<svg viewBox="0 0 1024 1024"><path d="M0 0" fill="currentColor"/></svg>' }])
    const w = mountXq(XqButton, { props: { icon: 'btn-rocket', textValue: '发射' } })
    const img = w.find('image')
    expect(img.exists()).toBe(true)
    expect(decodeSvg(String(img.attributes('src')))).toContain('<svg')
  })

  it('icon 传字体包图标名时渲染为字体图标，并解析到该字体包的字体族', () => {
    const family = registerIconFont({ src: '/static/iconfont.ttf', codes: { 'btn-like': 'e6f0' } })
    const w = mountXq(XqButton, { props: { icon: 'btn-like', textValue: '点赞' } })
    const text = w.find('text.xq-icon--text')
    expect(text.exists()).toBe(true)
    expect(text.text()).toBe('\ue6f0')
    // jsdom 会丢弃含数字段的自定义 font-family，故断言解析函数而非 DOM style
    expect(getIconFontFamily('btn-like')).toBe(family)
  })

  it('纯 SVG 图标按钮不做字体基线垂直补偿', () => {
    registerSvgIcons([{ name: 'btn-only', svg: '<path d="M0 0"/>' }])
    const w = mountXq(XqButton, { props: { icon: 'btn-only' } })
    const wrap = w.find('.xq-button__icon')
    expect(wrap.exists()).toBe(true)
    expect(String((wrap.element as Element).getAttribute('style') ?? '')).not.toContain('top')
  })
})
