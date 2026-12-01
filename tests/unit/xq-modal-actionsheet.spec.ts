import { describe, it, expect } from 'vitest'
import { mountXq, flush } from '../helpers'
import XqModal from '../../uni_modules/xq-ui/components/xq-modal/xq-modal.uvue'
import XqActionSheet from '../../uni_modules/xq-ui/components/xq-action-sheet/xq-action-sheet.uvue'

const mountModal = (props: Record<string, any> = {}, slots: Record<string, string> = {}) =>
  mountXq(XqModal, { props, slots })

describe('xq-modal', () => {
  it('modelValue=false 时不渲染', async () => {
    const w = mountModal({ modelValue: false, title: 't' })
    await flush(10)
    expect(w.find('.xq-modal__box').exists()).toBe(false)
  })

  it('modelValue=true 渲染标题与内容', async () => {
    const w = mountModal({ modelValue: true, title: '提示', content: '正文内容' })
    await flush(10)
    expect(w.find('.xq-modal__title').text()).toBe('提示')
    expect(w.find('.xq-modal__content').text()).toBe('正文内容')
  })

  it('默认只有确认按钮，点击派发 confirm', async () => {
    const w = mountModal({ modelValue: true, title: 't' })
    await flush(10)
    expect(w.find('.xq-modal__btn--cancel').exists()).toBe(false)
    await w.find('.xq-modal__btn--confirm').trigger('click')
    expect(w.emitted('confirm')).toHaveLength(1)
  })

  it('showCancelButton 渲染取消按钮，点击派发 cancel 并关闭', async () => {
    const w = mountModal({ modelValue: true, title: 't', showCancelButton: true })
    await flush(10)
    await w.find('.xq-modal__btn--cancel').trigger('click')
    await flush(10)
    expect(w.emitted('cancel')).toHaveLength(1)
    expect(w.emitted('update:modelValue')?.[0]).toEqual([false])
  })

  it('点击遮罩关闭（maskClosable 默认 true）', async () => {
    const w = mountModal({ modelValue: true, title: 't' })
    await flush(10)
    await w.find('.xq-modal__mask').trigger('click')
    await flush(10)
    expect(w.emitted('update:modelValue')?.[0]).toEqual([false])
  })

  it('asyncClose 为 true 时点击按钮不自动关闭，等待外部控制', async () => {
    const w = mountModal({ modelValue: true, title: 't', asyncClose: true })
    await flush(10)
    await w.find('.xq-modal__btn--confirm').trigger('click')
    await flush(10)
    expect(w.emitted('confirm')).toHaveLength(1)
    expect(w.emitted('update:modelValue')).toBeUndefined()
  })

  it('自定义 confirmText / cancelText 生效', async () => {
    const w = mountModal({ modelValue: true, title: 't', showCancelButton: true, confirmText: '确定啊', cancelText: '再想想' })
    await flush(10)
    expect(w.find('.xq-modal__btn--confirm').text()).toContain('确定啊')
    expect(w.find('.xq-modal__btn--cancel').text()).toContain('再想想')
  })
})

describe('xq-action-sheet', () => {
  const items = [
    { label: '选项一', value: 'a' },
    { label: '选项二', value: 'b' },
    { label: '禁用项', value: 'c', disabled: true },
  ]
  const mountSheet = (props: Record<string, any> = {}) =>
    mountXq(XqActionSheet, { props: { items, ...props } })

  it('show=false 时不渲染条目', async () => {
    const w = mountSheet({ show: false })
    await flush(10)
    expect(w.findAll('.xq-action-sheet__item')).toHaveLength(0)
  })

  it('show=true 渲染全部条目与取消按钮', async () => {
    const w = mountSheet({ show: true })
    await flush(10)
    expect(w.findAll('.xq-action-sheet__item')).toHaveLength(3)
    expect(w.findAll('.xq-action-sheet__item')[0].text()).toContain('选项一')
  })

  it('点击条目派发 select / click(index) 并关闭', async () => {
    const w = mountSheet({ show: true })
    await flush(10)
    await w.findAll('.xq-action-sheet__item')[1].trigger('click')
    await flush(10)
    expect(w.emitted('select')?.[0]?.[0]).toMatchObject({ label: '选项二' })
    expect(w.emitted('click')?.[0]).toEqual([1])
    expect(w.emitted('update:show')?.[0]).toEqual([false])
  })

  it('disabled 条目不响应点击', async () => {
    const w = mountSheet({ show: true })
    await flush(10)
    await w.findAll('.xq-action-sheet__item')[2].trigger('click')
    await flush(10)
    expect(w.emitted('select')).toBeUndefined()
  })

  it('asyncClose 时不自动关闭', async () => {
    const w = mountSheet({ show: true, asyncClose: true })
    await flush(10)
    await w.findAll('.xq-action-sheet__item')[0].trigger('click')
    await flush(10)
    expect(w.emitted('select')).toHaveLength(1)
    expect(w.emitted('update:show')).toBeUndefined()
  })

  it('取消按钮派发 cancel 并关闭', async () => {
    const w = mountSheet({ show: true })
    await flush(10)
    const cancel = w.find('.xq-action-sheet__cancel')
    expect(cancel.exists()).toBe(true)
    await cancel.trigger('click')
    await flush(10)
    expect(w.emitted('cancel')).toHaveLength(1)
    expect(w.emitted('update:show')?.[0]).toEqual([false])
  })
})
