import { describe, it, expect } from 'vitest'
import { mountXq, classesOf } from '../helpers'
import XqCheckbox from '../../uni_modules/xq-ui/components/xq-checkbox/xq-checkbox.uvue'

const mountBox = (props: Record<string, any> = {}) => mountXq(XqCheckbox, { props })

describe('xq-checkbox', () => {
  it('未选中时不渲染勾选图标', () => {
    const w = mountBox({ label: '选项' })
    expect(w.find('.xq-checkbox__box--checked').exists()).toBe(false)
    expect(w.find('.xq-icon').exists()).toBe(false)
  })

  it('modelValue 为 true 时渲染勾选态与图标', () => {
    const w = mountBox({ modelValue: true, label: '选项' })
    expect(classesOf(w.find('.xq-checkbox__box').element)).toContain('xq-checkbox__box--checked')
    expect(w.find('.xq-icon').exists()).toBe(true)
  })

  it('点击方框派发 update:modelValue = trueValue，change 带 (next, value)', async () => {
    const w = mountBox({ modelValue: false, value: 'a' })
    await w.find('.xq-checkbox__box').trigger('click')
    expect(w.emitted('update:modelValue')).toEqual([[true]])
    expect(w.emitted('change')?.[0]).toEqual([true, 'a'])
  })

  it('自定义 trueValue / falseValue 作为 v-model 载荷', async () => {
    const w = mountBox({ modelValue: 'n', trueValue: 'y', falseValue: 'n' })
    await w.find('.xq-checkbox__box').trigger('click')
    expect(w.emitted('update:modelValue')).toEqual([['y']])
  })

  it('已选中时再次点击回落到 falseValue', async () => {
    const w = mountBox({ modelValue: 'y', trueValue: 'y', falseValue: 'n' })
    await w.find('.xq-checkbox__box').trigger('click')
    expect(w.emitted('update:modelValue')).toEqual([['n']])
  })

  it('indeterminate 渲染横杠且不渲染勾选图标', () => {
    const w = mountBox({ modelValue: true, indeterminate: true })
    expect(w.find('.xq-checkbox__bar').exists()).toBe(true)
    expect(w.find('.xq-icon').exists()).toBe(false)
  })

  it('disabled 时点击不派发任何事件', async () => {
    const w = mountBox({ modelValue: false, disabled: true })
    await w.find('.xq-checkbox__box').trigger('click')
    expect(w.emitted('update:modelValue')).toBeUndefined()
    expect(w.emitted('change')).toBeUndefined()
    expect(classesOf(w.element)).toContain('xq-checkbox--disabled')
  })

  it('label 点击切换；labelDisabled 时只响应方框', async () => {
    const a = mountBox({ modelValue: false, label: '文案' })
    await a.find('.xq-checkbox__label-wrap').trigger('click')
    expect(a.emitted('update:modelValue')).toHaveLength(1)

    const b = mountBox({ modelValue: false, label: '文案', labelDisabled: true })
    await b.find('.xq-checkbox__label-wrap').trigger('click')
    expect(b.emitted('update:modelValue')).toBeUndefined()
  })

  it('border 生成描边类', () => {
    expect(classesOf(mountBox({ border: true }).element)).toContain('xq-checkbox--border')
  })
})
