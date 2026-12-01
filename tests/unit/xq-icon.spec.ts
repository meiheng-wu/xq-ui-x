import { describe, it, expect } from 'vitest'
import { mountXq, classesOf } from '../helpers'
import XqIcon from '../../uni_modules/xq-ui/components/xq-icon/xq-icon.uvue'

describe('xq-icon', () => {
  it('内置图标名渲染为字体图标（text + unicode 字符）', () => {
    const w = mountXq(XqIcon, { props: { name: 'home' } })
    expect(w.element.tagName.toLowerCase()).toBe('text')
    expect(classesOf(w.element)).toContain('xq-icon--text')
    expect(w.text()).toBe('\ue9b2')
  })

  it('含 / 的 name 判定为图片并渲染 image', () => {
    const w = mountXq(XqIcon, { props: { name: '/static/logo.png' } })
    expect(w.element.tagName.toLowerCase()).toBe('image')
    expect(classesOf(w.element)).toContain('xq-icon--image')
    expect(w.attributes('src')).toBe('/static/logo.png')
  })

  it('data: 前缀的 name 也判定为图片', () => {
    const w = mountXq(XqIcon, { props: { name: 'data:image/png;base64,AAA' } })
    expect(w.element.tagName.toLowerCase()).toBe('image')
  })

  // 契约确认：getIconCode 对未收录名称返回原字符串，因此未知图标名会把名字当字符渲染。
  // 好处是可以直接传单个 unicode 字符；风险是拼错图标名时不会报错，而是渲染出可见文本。
  it('未知图标名按原字符串渲染（getIconCode 的兜底行为）', () => {
    const w = mountXq(XqIcon, { props: { name: 'not-an-icon' } })
    expect(w.text()).toBe('not-an-icon')
  })

  it('unicode 属性优先于 name 的码点查找', () => {
    const w = mountXq(XqIcon, { props: { name: 'home', unicode: 'X' } })
    expect(w.text()).toBe('X')
  })

  it('type 解析为主题色变量，color 优先级更高', () => {
    const a = mountXq(XqIcon, { props: { name: 'home', type: 'primary' } })
    expect(a.attributes('style')).toContain('--xq-color-primary')

    const b = mountXq(XqIcon, { props: { name: 'home', type: 'primary', color: '#ff0000' } })
    // jsdom 会把 hex 归一化为 rgb()，这里读 style 对象避免字符串格式差异
    expect((b.element as HTMLElement).style.color).toBe('rgb(255, 0, 0)')
    expect(b.attributes('style')).not.toContain('--xq-color-primary')
  })

  it('size 数字按全局单位补 px', () => {
    const w = mountXq(XqIcon, { props: { name: 'home', size: 20 } })
    expect(w.attributes('style')).toContain('font-size: 20px')
  })

  it('click / touchstart 事件正常派发', async () => {
    const w = mountXq(XqIcon, { props: { name: 'home' } })
    await w.trigger('click')
    await w.trigger('touchstart')
    expect(w.emitted('click')).toHaveLength(1)
    expect(w.emitted('touchstart')).toHaveLength(1)
  })

  it('customPrefix 覆盖内置字体族', () => {
    const w = mountXq(XqIcon, { props: { unicode: '\ue001', customPrefix: 'myicon' } })
    expect(w.attributes('style')).toContain('font-family: myicon')
    expect(w.attributes('style')).not.toContain('xq-iconfont')
  })

  it('默认插槽自定义字符时不注入内置字体族', () => {
    const w = mountXq(XqIcon, { slots: { default: '★' } })
    expect(w.text()).toBe('★')
    expect(w.attributes('style') || '').not.toContain('xq-iconfont')
  })
})
