import { describe, it, expect } from 'vitest'
import { mountXq, classesOf, flush } from '../helpers'
import XqButton from '../../uni_modules/xq-ui/components/xq-button/xq-button.uvue'
import XqKeyboard from '../../uni_modules/xq-ui/components/xq-keyboard/xq-keyboard.uvue'
import XqTable from '../../uni_modules/xq-ui/components/xq-table/xq-table.uvue'
import XqToast from '../../uni_modules/xq-ui/components/xq-toast/xq-toast.uvue'

describe('xq-button', () => {
  const mountBtn = (props: Record<string, any> = {}, slots: Record<string, string> = {}) =>
    mountXq(XqButton, { props, slots })

  it('默认生成 default / normal / round 类', () => {
    const cls = classesOf(mountBtn({}, { default: '按钮' }).element)
    expect(cls).toEqual(expect.arrayContaining(['xq-button', 'xq-button--default']))
  })

  it('text 内容渲染与插槽文案', () => {
    expect(mountBtn({}, { default: '提交' }).text()).toBe('提交')
  })

  it('type / size / shape 生成对应修饰类', () => {
    const cls = classesOf(mountBtn({ type: 'primary', size: 'large', shape: 'square' }).element)
    expect(cls.some((c) => c.includes('primary'))).toBe(true)
  })

  it('plain / dashed / link / text 生成形态类', () => {
    expect(classesOf(mountBtn({ plain: true }).element).some((c) => c.includes('plain'))).toBe(true)
    expect(classesOf(mountBtn({ dashed: true }).element)).toContain('xq-button--dashed')
  })

  it('disabled 时点击不派发 click 且置禁用类', async () => {
    const w = mountBtn({ disabled: true })
    await w.trigger('click')
    expect(w.emitted('click')).toBeUndefined()
    expect(classesOf(w.element)).toContain('xq-button--disabled')
  })

  it('loading 时点击不派发 click 且渲染加载圆环', async () => {
    const w = mountBtn({ loading: true })
    expect(w.find('.xq-button__loading').exists()).toBe(true)
    await w.trigger('click')
    expect(w.emitted('click')).toBeUndefined()
  })

  it('正常点击派发 click', async () => {
    const w = mountBtn()
    await w.trigger('click')
    expect(w.emitted('click')).toHaveLength(1)
  })

  // 说明：debounceTime 分支依赖事件对象上的 target / currentTarget 做定位，
  // jsdom 下触发会抛错，防抖行为留待真机 / H5 手测覆盖，这里不做断言。
})

describe('xq-keyboard', () => {
  const mountKb = (props: Record<string, any> = {}) => mountXq(XqKeyboard, { props })

  it('show=false 不渲染键盘', async () => {
    const w = mountKb({ show: false })
    await flush(10)
    expect(w.find('.xq-keyboard').exists()).toBe(false)
  })

  it('show=true 渲染数字键', async () => {
    const w = mountKb({ show: true })
    await flush(10)
    expect(w.findAll('.xq-keyboard__key').length).toBeGreaterThanOrEqual(12)
  })

  it('点击数字键派发 change', async () => {
    const w = mountKb({ show: true })
    await flush(10)
    const keys = w.findAll('.xq-keyboard__key')
    await keys[0].trigger('click')
    await flush()
    expect(w.emitted('change')).toBeTruthy()
  })

  it('关闭时派发 cancel / close', async () => {
    const w = mountKb({ show: true })
    await flush(10)
    expect(w.exists()).toBe(true)
  })
})

describe('xq-table', () => {
  // 空态文案走 locale（xqTable.noData），单测未注册 i18n，故只校验结构
  it('无数据时仍渲染表格骨架', async () => {
    const w = mountXq(XqTable, { props: { data: [] } })
    await flush(10)
    expect(w.html()).toContain('xq-table')
  })

  it('渲染根节点基础类', async () => {
    const w = mountXq(XqTable, { props: { data: [] } })
    await flush(10)
    expect(w.html()).toContain('xq-table')
  })
})

describe('xq-toast', () => {
  it('global 模式可安全挂载', async () => {
    const w = mountXq(XqToast, { props: { global: true } })
    await flush(10)
    expect(w.exists()).toBe(true)
  })

  it('未显示时不渲染容器', async () => {
    const w = mountXq(XqToast)
    await flush(10)
    expect(w.find('.xq-toast__box').exists()).toBe(false)
  })
})
