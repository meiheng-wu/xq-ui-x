import { describe, it, expect } from 'vitest'
import { mountXq, classesOf } from '../helpers'
import XqText from '../../uni_modules/xq-ui/components/xq-text/xq-text.uvue'

const mountText = (props: Record<string, any> = {}, slots: Record<string, string> = {}) =>
  mountXq(XqText, { props, slots })

describe('xq-text', () => {
  it('普通模式原样渲染 text', () => {
    const w = mountText({ text: '你好' })
    expect(w.text()).toBe('你好')
    expect(w.element.tagName.toLowerCase()).toBe('text')
  })

  it('show=false 时不渲染', () => {
    const w = mountText({ text: 'x', show: false })
    expect(w.html()).toContain('<!--v-if-->')
  })

  it('price 模式格式化为两位小数 + 千分位', () => {
    const w = mountText({ text: 1234.5, mode: 'price' })
    expect(w.text()).toBe('1,234.50')
  })

  it('phone 模式 + encrypt 做星号脱敏，非手机号不处理', () => {
    const a = mountText({ text: '13800138000', mode: 'phone', format: 'encrypt' })
    expect(a.text()).toBe('138****8000')

    const b = mountText({ text: '12345', mode: 'phone', format: 'encrypt' })
    expect(b.text()).toBe('12345')
  })

  it('name 模式 + encrypt 按姓名长度脱敏', () => {
    expect(mountText({ text: '张三', mode: 'name', format: 'encrypt' }).text()).toBe('张*')
    expect(mountText({ text: '欧阳修文', mode: 'name', format: 'encrypt' }).text()).toBe('欧**文')
  })

  it('type 优先于 color，且解析为主题色变量', () => {
    const w = mountText({ text: 'x', type: 'primary', color: '#ff0000' })
    const style = w.attributes('style') || ''
    expect(style).toContain('--xq-color-primary')
    expect(style).not.toContain('#ff0000')
  })

  it('size 预设档位映射到 px，数字按全局单位补全', () => {
    expect(mountText({ text: 'x', size: 'lg' }).attributes('style')).toContain('font-size: 16px')
    expect(mountText({ text: 'x', size: 20 }).attributes('style')).toContain('font-size: 20px')
  })

  it('带图标时改为 flex 容器根节点', () => {
    const w = mountText({ text: 'x', prefixIcon: 'home' })
    expect(w.element.tagName.toLowerCase()).toBe('view')
    expect(classesOf(w.element)).toContain('xq-text-flex')
    expect(w.find('.xq-text').exists()).toBe(true)
  })

  it('block 在两种布局下都追加 block 类', () => {
    const plain = mountText({ text: 'x', block: true })
    expect(classesOf(plain.element)).toEqual(expect.arrayContaining(['xq-text', 'xq-text--block']))

    const flex = mountText({ text: 'x', block: true, prefixIcon: 'home' })
    expect(classesOf(flex.element)).toContain('xq-text-flex--block')
  })

  it('lines 截断写入 lines / overflow 样式', () => {
    const w = mountText({ text: 'x', lines: 2 })
    // `lines` 是 uni-app x 扩展属性，jsdom 不认识会丢弃，这里只校验标准属性
    expect(w.attributes('style') || '').toContain('overflow: hidden')
  })

  it('click 事件派发', async () => {
    const w = mountText({ text: 'x' })
    await w.trigger('click')
    expect(w.emitted('click')).toHaveLength(1)
  })
})
