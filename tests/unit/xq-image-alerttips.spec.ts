import { describe, it, expect, vi } from 'vitest'
import { mountXq, flush } from '../helpers'
import XqImage from '../../uni_modules/xq-ui/components/xq-image/xq-image.uvue'
import XqAlertTips from '../../uni_modules/xq-ui/components/xq-alert-tips/xq-alert-tips.uvue'

describe('xq-image', () => {
  it('src 渲染 image 并透传 mode', () => {
    const w = mountXq(XqImage, { props: { src: '/a.png' } })
    const img = w.find('image')
    expect(img.exists()).toBe(true)
    expect(img.attributes('src')).toBe('/a.png')
    expect(img.attributes('mode')).toBe('aspectFill')
  })

  it('width / height / radius 写入容器样式', () => {
    const w = mountXq(XqImage, { props: { src: '/a.png', width: 120, height: 80, radius: 6 } })
    // 尺寸写在内部节点上，这里直接断言渲染结果
    const html = w.html()
    expect(html).toContain('120px')
    expect(html).toContain('80px')
    expect(html).toContain('6px')
  })

  it('preview=true 时点击调用 uni.previewImage', async () => {
    const spy = vi.spyOn((globalThis as any).uni, 'previewImage')
    const w = mountXq(XqImage, { props: { src: '/a.png', preview: true } })
    await w.trigger('click')
    await flush(10)
    expect(spy).toHaveBeenCalled()
    spy.mockRestore()
  })

  it('图片 error 时派发 error 事件', async () => {
    const w = mountXq(XqImage, { props: { src: '/bad.png' } })
    await w.find('image').trigger('error')
    await flush(10)
    expect(w.emitted('error')).toHaveLength(1)
  })

  it('showLoading=false 时不渲染加载态', () => {
    const w = mountXq(XqImage, { props: { src: '/a.png', showLoading: false } })
    expect(w.find('.xq-image__loading').exists()).toBe(false)
  })
})

describe('xq-alert-tips', () => {
  const mountAlert = (props: Record<string, any> = {}) => mountXq(XqAlertTips, { props })

  it('title 与 description 渲染', () => {
    const w = mountAlert({ title: '提示', description: '描述内容' })
    expect(w.find('.xq-alert-tips__title').text()).toBe('提示')
    expect(w.find('.xq-alert-tips__desc').text()).toBe('描述内容')
  })

  it('show=false 时不渲染', () => {
    expect(mountAlert({ title: 'x', show: false }).find('.xq-alert-tips__content').exists()).toBe(false)
  })

  it('center 追加居中修饰类', () => {
    const w = mountAlert({ title: 'x', center: true })
    expect(w.find('.xq-alert-tips__content').classes()).toContain('xq-alert-tips__content--center')
  })

  it('closeable 渲染关闭按钮，点击派发 close', async () => {
    const w = mountAlert({ title: 'x', closeable: true })
    const btn = w.find('.xq-alert-tips__close')
    expect(btn.exists()).toBe(true)
    await btn.trigger('click')
    expect(w.emitted('close')).toHaveLength(1)
  })

  it('closeable=false 不渲染关闭按钮', () => {
    expect(mountAlert({ title: 'x' }).find('.xq-alert-tips__close').exists()).toBe(false)
  })

  it('showIcon 渲染图标', () => {
    expect(mountAlert({ title: 'x', showIcon: true }).find('.xq-alert-tips__icon').exists()).toBe(true)
    expect(mountAlert({ title: 'x', showIcon: false }).find('.xq-alert-tips__icon').exists()).toBe(false)
  })
})
