import { describe, it, expect, vi } from 'vitest'
import { mountXq, classesOf, flush } from '../helpers'
import XqLink from '../../uni_modules/xq-ui/components/xq-link/xq-link.uvue'

const mountLink = (props: Record<string, any> = {}, slots: Record<string, string> = {}) =>
  mountXq(XqLink, { props, slots })

describe('xq-link', () => {
  it('text 渲染，默认 primary 类型', () => {
    const w = mountLink({ text: '去这里' })
    expect(w.find('.xq-link__text').text()).toBe('去这里')
    expect(classesOf(w.find('.xq-link__text').element)).toContain('xq-link__text--primary')
  })

  it('disabled 时点击不派发 click', async () => {
    const w = mountLink({ text: 'x', href: 'https://a.com', disabled: true })
    await w.trigger('click')
    await flush()
    expect(w.emitted('click')).toBeUndefined()
    expect(classesOf(w.element)).toContain('xq-link--disabled')
  })

  it('点击派发 click，载荷为 href', async () => {
    const w = mountLink({ text: 'x', href: 'https://a.com' })
    await w.trigger('click')
    await flush()
    expect(w.emitted('click')).toEqual([['https://a.com']])
  })

  it('beforeOpen 同步返回 false 时阻断', async () => {
    const guard = vi.fn(() => false)
    const w = mountLink({ text: 'x', href: 'https://a.com', beforeOpen: guard })
    await w.trigger('click')
    await flush()
    expect(guard).toHaveBeenCalledWith('https://a.com')
    expect(w.emitted('click')).toBeUndefined()
  })

  it('beforeOpen 返回 Promise<false> 时阻断', async () => {
    const w = mountLink({ text: 'x', href: 'https://a.com', beforeOpen: async () => false })
    await w.trigger('click')
    await flush(10)
    expect(w.emitted('click')).toBeUndefined()
  })

  it('beforeOpen 返回 Promise<true> 时放行', async () => {
    const w = mountLink({ text: 'x', href: 'https://a.com', beforeOpen: async () => true })
    await w.trigger('click')
    await flush(10)
    expect(w.emitted('click')).toHaveLength(1)
  })

  it('beforeOpen 返回 undefined（无返回值）视为放行', async () => {
    const w = mountLink({ text: 'x', href: 'https://a.com', beforeOpen: () => undefined as any })
    await w.trigger('click')
    await flush()
    expect(w.emitted('click')).toHaveLength(1)
  })

  it('underline 追加下划线类，lineColor 写入 text-decoration-color', () => {
    const w = mountLink({ text: 'x', underline: true, lineColor: '#ff0000' })
    expect(classesOf(w.find('.xq-link__text').element)).toContain('xq-link__text--underline')
    expect(w.find('.xq-link__text').attributes('style')).toContain('text-decoration-color')
  })

  it('icon 存在时渲染左侧图标容器', () => {
    const w = mountLink({ text: 'x', icon: 'home' })
    expect(w.find('.xq-link__icon').exists()).toBe(true)
  })

  it('defaultClick + href 触发内置复制并派发 copy-success', async () => {
    const spy = vi.spyOn((globalThis as any).uni, 'setClipboardData')
    const w = mountLink({ text: 'x', href: 'https://a.com', defaultClick: true })
    await w.trigger('click')
    await flush(10)
    expect(spy).toHaveBeenCalled()
    expect(w.emitted('copy-success')).toHaveLength(1)
    spy.mockRestore()
  })

  it('href 为空时 defaultClick 不触发复制', async () => {
    const spy = vi.spyOn((globalThis as any).uni, 'setClipboardData')
    const w = mountLink({ text: 'x', defaultClick: true })
    await w.trigger('click')
    await flush(10)
    expect(spy).not.toHaveBeenCalled()
    spy.mockRestore()
  })
})
