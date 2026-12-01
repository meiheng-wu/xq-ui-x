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
})
