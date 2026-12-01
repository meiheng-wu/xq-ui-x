import { describe, it, expect } from 'vitest'
import { mountXq, classesOf, flush } from '../helpers'
import XqRadio from '../../uni_modules/xq-ui/components/xq-radio/xq-radio.uvue'

const mountRadio = (props: Record<string, any> = {}) => mountXq(XqRadio, { props })

describe('xq-radio', () => {
  it('modelValue 与 value 一致时渲染选中态与圆点', () => {
    const w = mountRadio({ modelValue: 'a', value: 'a', label: 'A' })
    expect(classesOf(w.find('.xq-radio__box').element)).toContain('xq-radio__box--checked')
    expect(w.find('.xq-radio__dot').exists()).toBe(true)
  })

  it('不一致时不选中', () => {
    const w = mountRadio({ modelValue: 'b', value: 'a' })
    expect(w.find('.xq-radio__dot').exists()).toBe(false)
  })

  it('点击派发 update:modelValue = value', async () => {
    const w = mountRadio({ modelValue: '', value: 'a' })
    await w.find('.xq-radio__box').trigger('click')
    expect(w.emitted('update:modelValue')).toEqual([['a']])
  })

  it('已选中项再次点击不改变值（单选语义）', async () => {
    const w = mountRadio({ modelValue: 'a', value: 'a' })
    await w.find('.xq-radio__box').trigger('click')
    const emitted = w.emitted('update:modelValue')
    expect(emitted === undefined || JSON.stringify(emitted) === JSON.stringify([['a']])).toBe(true)
  })

  it('disabled 时不派发事件', async () => {
    const w = mountRadio({ modelValue: '', value: 'a', disabled: true })
    await w.find('.xq-radio__box').trigger('click')
    expect(w.emitted('update:modelValue')).toBeUndefined()
    expect(classesOf(w.element)).toContain('xq-radio--disabled')
  })

  it('label 渲染并可点击；labelDisabled 时点击标签无效', async () => {
    const a = mountRadio({ modelValue: '', value: 'a', label: '选项' })
    expect(a.find('.xq-radio__label').text()).toBe('选项')
    await a.find('.xq-radio__label-wrap').trigger('click')
    expect(a.emitted('update:modelValue')).toHaveLength(1)

    const b = mountRadio({ modelValue: '', value: 'a', label: '选项', labelDisabled: true })
    await b.find('.xq-radio__label-wrap').trigger('click')
    expect(b.emitted('update:modelValue')).toBeUndefined()
  })

  it('border 生成描边类，shape=square 走 3px 圆角', () => {
    const w = mountRadio({ border: true, shape: 'square' })
    expect(classesOf(w.element)).toContain('xq-radio--border')
    expect((w.find('.xq-radio__box').element as HTMLElement).style.borderRadius).toBe('3px')

    const circle = mountRadio({ border: true, shape: 'circle' })
    expect((circle.find('.xq-radio__box').element as HTMLElement).style.borderRadius).not.toBe('3px')
  })

  it('change 事件载荷为新值', async () => {
    const w = mountRadio({ modelValue: '', value: 'x' })
    await w.find('.xq-radio__box').trigger('click')
    await flush()
    expect(w.emitted('change')?.[0]).toEqual(['x'])
  })
})
