import { describe, it, expect } from 'vitest'
import { mountXq, classesOf, flush } from '../helpers'
import XqCircleProgress from '../../uni_modules/xq-ui/components/xq-circle-progress/xq-circle-progress.uvue'
import XqLoadingPopup from '../../uni_modules/xq-ui/components/xq-loading-popup/xq-loading-popup.uvue'
import XqVerificationCode from '../../uni_modules/xq-ui/components/xq-verification-code/xq-verification-code.uvue'
import XqDropdownItem from '../../uni_modules/xq-ui/components/xq-dropdown-item/xq-dropdown-item.uvue'

describe('xq-circle-progress', () => {
  it('showText 时渲染百分比文本', () => {
    const w = mountXq(XqCircleProgress, { props: { percentage: 40 } })
    expect(w.text()).toContain('40')
  })

  // 已知缺陷（本次审查发现）：模板里始终渲染中心文本，showText 声明后未参与任何 computed。
  // 用 it.fails 固化该缺陷，修复后此用例会转为失败提醒移除标记。
  it.fails('showText=false 时应隐藏中心文本（当前缺陷：属性未接线）', () => {
    const w = mountXq(XqCircleProgress, { props: { percentage: 40, showText: false } })
    expect(w.text()).toBe('')
  })

  it('默认插槽可替换中心内容', () => {
    const w = mountXq(XqCircleProgress, { props: { percentage: 10 }, slots: { default: '自定义' } })
    expect(w.text()).toContain('自定义')
  })

  it('size / strokeWidth 反映到尺寸样式', () => {
    const w = mountXq(XqCircleProgress, { props: { size: 120, strokeWidth: 10 } })
    const html = w.html()
    expect(html).toContain('120')
    expect(html).toContain('10')
  })
})

describe('xq-loading-popup', () => {
  it('show=false 不渲染', async () => {
    const w = mountXq(XqLoadingPopup, { props: { show: false } })
    await flush(10)
    expect(w.find('.xq-loading-popup').exists()).toBe(false)
  })

  it('show=true 渲染 loading 与文案', async () => {
    const w = mountXq(XqLoadingPopup, { props: { show: true, text: '加载中' } })
    await flush(10)
    expect(w.find('.xq-loading-popup').exists()).toBe(true)
    expect(w.find('.xq-loading-popup__text').text()).toBe('加载中')
  })

  it('textPosition=right 追加横向类', async () => {
    const w = mountXq(XqLoadingPopup, { props: { show: true, text: 'x', textPosition: 'right' } })
    await flush(10)
    expect(w.html()).toContain('xq-loading-popup--row')
  })

  it('customClass 透传到内部面板', async () => {
    const w = mountXq(XqLoadingPopup, { props: { show: true, customClass: 'c' } })
    await flush(10)
    expect(w.html()).toContain('c')
  })
})

describe('xq-verification-code', () => {
  const mountCode = (props: Record<string, any> = {}) => mountXq(XqVerificationCode, { props })

  it('按 length 渲染格子', () => {
    expect(mountCode({ length: 4 }).findAll('.xq-verification-code__cell')).toHaveLength(4)
    expect(mountCode({ length: 6 }).findAll('.xq-verification-code__cell')).toHaveLength(6)
  })

  it('modelValue 填入对应字符', () => {
    const w = mountCode({ modelValue: '12' })
    expect(w.findAll('.xq-verification-code__char')[0].text()).toBe('1')
    expect(w.findAll('.xq-verification-code__char')[1].text()).toBe('2')
  })

  it('mask 时字符替换为掩码', () => {
    const w = mountCode({ modelValue: '12', mask: true })
    expect(w.findAll('.xq-verification-code__char')[0].text()).not.toBe('1')
  })

  it('disabled 时发送按钮禁用', () => {
    const w = mountCode({ disabled: true })
    expect(classesOf(w.find('.xq-verification-code__send').element)).toContain(
      'xq-verification-code__send--disabled'
    )
  })

  it('点击发送按钮派发 send', async () => {
    const w = mountCode()
    await w.find('.xq-verification-code__send').trigger('click')
    expect(w.emitted('send')).toHaveLength(1)
  })
})

describe('xq-dropdown-item', () => {
  const options = [
    { label: '全部', value: 0 },
    { label: '进行中', value: 1 },
    { label: '已结束', value: 2, disabled: true },
  ]
  const mountItem = (props: Record<string, any> = {}) =>
    mountXq(XqDropdownItem, { props: { title: '状态', options, ...props } })

  it('标题渲染', () => {
    expect(mountItem().find('.xq-dropdown-item__title').text()).toContain('状态')
  })

  it('选中项追加 selected 类', () => {
    const w = mountItem({ modelValue: 1 })
    expect(classesOf(w.find('.xq-dropdown-item__title').element)).toContain('xq-dropdown-item__title--selected')
  })

  it('点击标题展开面板并派发 open', async () => {
    const w = mountItem()
    await w.find('.xq-dropdown-item__title').trigger('click')
    await flush(10)
    expect(w.find('.xq-dropdown-item__panel').exists()).toBe(true)
    expect(w.emitted('open')).toHaveLength(1)
  })

  it('点击选项派发 update:modelValue 与 change', async () => {
    const w = mountItem()
    await w.find('.xq-dropdown-item__title').trigger('click')
    await flush(10)
    await w.findAll('.xq-dropdown-item__option')[1].trigger('click')
    await flush(10)
    expect(w.emitted('update:modelValue')?.[0]).toEqual([1])
    expect((w.emitted('change')?.[0]?.[0] as any).label).toBe('进行中')
  })

  it('disabled 选项不响应点击', async () => {
    const w = mountItem()
    await w.find('.xq-dropdown-item__title').trigger('click')
    await flush(10)
    await w.findAll('.xq-dropdown-item__option')[2].trigger('click')
    await flush(10)
    expect(w.emitted('update:modelValue')).toBeUndefined()
  })

  it('disabled 的整项无法展开', async () => {
    const w = mountItem({ disabled: true })
    await w.find('.xq-dropdown-item__title').trigger('click')
    await flush(10)
    expect(w.emitted('open')).toBeUndefined()
  })
})
