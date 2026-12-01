import { describe, it, expect } from 'vitest'
import { mountXq, classesOf, flush } from '../helpers'
import XqAvatar from '../../uni_modules/xq-ui/components/xq-avatar/xq-avatar.uvue'

const mountAvatar = (props: Record<string, any> = {}, slots: Record<string, string> = {}) =>
  mountXq(XqAvatar, { props, slots })

describe('xq-avatar', () => {
  it('src 非空时渲染 image，mode 跟随 fit', () => {
    const w = mountAvatar({ src: '/a.png', fit: 'aspectFit' })
    const img = w.find('image')
    expect(img.exists()).toBe(true)
    expect(img.attributes('src')).toBe('/a.png')
    expect(img.attributes('mode')).toBe('aspectFit')
  })

  it('无 src 且 text 存在时渲染前两个字符', () => {
    const w = mountAvatar({ text: '张三丰' })
    expect(w.find('text').text()).toBe('张三')
  })

  it('无 src / text 时回退到图标（默认 user）', () => {
    const w = mountAvatar()
    expect(w.find('.xq-icon').exists()).toBe(true)
  })

  it('图片加载失败后回退为文字', async () => {
    const w = mountAvatar({ src: '/bad.png', text: '李四' })
    expect(w.find('image').exists()).toBe(true)
    await w.find('image').trigger('error')
    expect(w.find('image').exists()).toBe(false)
    expect(w.find('text').text()).toBe('李四')
    expect(w.emitted('error')).toHaveLength(1)
  })

  it('dot 渲染右上角红点', () => {
    const w = mountAvatar({ text: 'AB', dot: true })
    expect(w.find('.xq-avatar__dot').exists()).toBe(true)
  })

  it('shape 生成修饰类，size 走内联宽高', () => {
    const w = mountAvatar({ text: 'AB', shape: 'square', size: 'large' })
    expect(classesOf(w.element)).toContain('xq-avatar--square')
    const large = (w.element as HTMLElement).style.width
    const normal = (mountAvatar({ text: 'AB' }).element as HTMLElement).style.width
    expect(large).not.toBe('')
    expect(large).not.toBe(normal)
  })

  it('bgColor 解析主题色名到根节点样式', () => {
    const w = mountAvatar({ text: 'AB', bgColor: 'primary' })
    expect(w.attributes('style')).toContain('--xq-color-primary')
  })

  it('click 派发', async () => {
    const w = mountAvatar({ text: 'AB' })
    await w.trigger('click')
    await flush()
    expect(w.emitted('click')).toHaveLength(1)
  })
})
