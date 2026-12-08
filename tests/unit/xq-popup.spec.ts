import { describe, it, expect } from 'vitest'
import { mountXq, classesOf, flush } from '../helpers'
import XqPopup from '../../uni_modules/xq-ui/components/xq-popup/xq-popup.uvue'

const mountPopup = (props: Record<string, any> = {}, slots: Record<string, string> = {}) =>
  mountXq(XqPopup, { props, slots })

describe('xq-popup', () => {
  it('show=false 时不渲染内容', async () => {
    const w = mountPopup({ show: false }, { default: '<view class="panel"></view>' })
    await flush()
    expect(w.find('.xq-popup__content').exists()).toBe(false)
  })

  it('show=true 时渲染内容与遮罩，并派发 open', async () => {
    const w = mountPopup({ show: true }, { default: '<view class="panel"></view>' })
    await flush(10)
    expect(w.find('.xq-popup__content').exists()).toBe(true)
    expect(w.find('.xq-popup__mask').exists()).toBe(true)
    expect(w.find('.panel').exists()).toBe(true)
    expect(w.emitted('open')).toBeTruthy()
  })

  it('closeable 渲染关闭按钮，点击派发 update:show(false)', async () => {
    const w = mountPopup({ show: true, closeable: true })
    await flush(10)
    const btn = w.find('.xq-popup__close')
    expect(btn.exists()).toBe(true)
    await btn.trigger('click')
    await flush(10)
    expect(w.emitted('update:show')?.[0]).toEqual([false])
  })

  it('点击遮罩派发 update:show(false) 与 clickMask', async () => {
    const w = mountPopup({ show: true })
    await flush(10)
    await w.find('.xq-popup__mask').trigger('click')
    await flush(10)
    expect(w.emitted('update:show')?.[0]).toEqual([false])
    expect(w.emitted('clickMask')).toHaveLength(1)
  })

  it('maskCloseAble=false 时点击遮罩不关闭', async () => {
    const w = mountPopup({ show: true, maskCloseAble: false })
    await flush(10)
    await w.find('.xq-popup__mask').trigger('click')
    await flush(10)
    expect(w.emitted('update:show')).toBeUndefined()
  })

  it('beforeClose 返回 false 时拦截关闭', async () => {
    const w = mountPopup({ show: true, beforeClose: () => false })
    await flush(10)
    await w.find('.xq-popup__mask').trigger('click')
    await flush(10)
    expect(w.emitted('update:show')).toBeUndefined()
  })

  it('mode=inline 时作为普通容器渲染，不进浮层', async () => {
    const w = mountPopup({ mode: 'inline', show: true }, { default: '<view class="inline-body"></view>' })
    await flush(10)
    expect(w.find('.inline-body').exists()).toBe(true)
    expect(w.find('.xq-popup__mask').exists()).toBe(false)
  })

  it('title 渲染标题头并标记 has-header', async () => {
    const w = mountPopup({ show: true, mode: 'right', title: '标题' })
    await flush(10)
    expect(w.find('.xq-popup__header').exists()).toBe(true)
    expect(w.find('.xq-popup__title').text()).toBe('标题')
    expect(classesOf(w.find('.xq-popup').element)).toContain('xq-popup--has-header')
  })

  it('title + closeable 时关闭按钮移入标题行内，点击可关闭', async () => {
    const w = mountPopup({ show: true, mode: 'right', title: '标题', closeable: true })
    await flush(10)
    expect(w.find('.xq-popup__header-close').exists()).toBe(true)
    await w.find('.xq-popup__header-close').trigger('click')
    await flush(10)
    expect(w.emitted('update:show')?.[0]).toEqual([false])
  })

  it('title 留空且无插槽时不渲染标题头', async () => {
    const w = mountPopup({ show: true, mode: 'right' })
    await flush(10)
    expect(w.find('.xq-popup__header').exists()).toBe(false)
    expect(classesOf(w.find('.xq-popup').element)).not.toContain('xq-popup--has-header')
  })

  it('title 插槽渲染自定义标题头', async () => {
    const w = mountPopup({ show: true }, { title: '<view class="custom-title">自定义</view>' })
    await flush(10)
    expect(w.find('.xq-popup__header').exists()).toBe(true)
    expect(w.find('.custom-title').exists()).toBe(true)
    expect(w.find('.xq-popup__title').exists()).toBe(false)
  })

  it('size 档位控制抽屉宽度：small 25% / large 75%', async () => {
    const small = mountPopup({ show: true, mode: 'right', size: 'small' })
    await flush(10)
    expect(small.find('.xq-popup__content').attributes('style')).toContain('width: 25%')
    const large = mountPopup({ show: true, mode: 'right', size: 'large' })
    await flush(10)
    expect(large.find('.xq-popup__content').attributes('style')).toContain('width: 75%')
  })

  it('size=normal 默认 50%，与未传 size 的旧行为一致', async () => {
    const w = mountPopup({ show: true, mode: 'left' })
    await flush(10)
    expect(w.find('.xq-popup__content').attributes('style')).toContain('width: 50%')
  })

  it('显式 length 优先于 size 档位', async () => {
    const w = mountPopup({ show: true, mode: 'right', size: 'small', length: '300px' })
    await flush(10)
    expect(w.find('.xq-popup__content').attributes('style')).toContain('width: 300px')
  })

  it('width 优先于 length 与 size', async () => {
    const w = mountPopup({ show: true, mode: 'right', size: 'small', width: '260px', length: '300px' })
    await flush(10)
    expect(w.find('.xq-popup__content').attributes('style')).toContain('width: 260px')
  })

  it('size 对纵向模式不生效，bottom 高度仍走 length', async () => {
    const w = mountPopup({ show: true, mode: 'bottom', size: 'small' })
    await flush(10)
    const style = w.find('.xq-popup__content').attributes('style') ?? ''
    expect(style).not.toContain('width: 25%')
    expect(style).toContain('width: 100%')
  })
})
