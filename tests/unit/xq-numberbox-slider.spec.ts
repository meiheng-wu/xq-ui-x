import { describe, it, expect } from 'vitest'
import { mountXq, classesOf, flush } from '../helpers'
import XqNumberBox from '../../uni_modules/xq-ui/components/xq-number-box/xq-number-box.uvue'
import XqSlider from '../../uni_modules/xq-ui/components/xq-slider/xq-slider.uvue'

describe('xq-number-box', () => {
  const mountBox = (props: Record<string, any> = {}) => mountXq(XqNumberBox, { props })

  it('modelValue 渲染到输入框', () => {
    const w = mountBox({ modelValue: 5 })
    expect(w.find('.xq-number-box__input').attributes('value')).toBe('5')
  })

  it('点击加号按 step 递增并派发 plus / change', async () => {
    const w = mountBox({ modelValue: 1, step: 2 })
    const btns = w.findAll('.xq-number-box__btn')
    await btns[1].trigger('click')
    expect(w.emitted('update:modelValue')?.[0]).toEqual([3])
    expect(w.emitted('plus')).toHaveLength(1)
    expect(w.emitted('change')?.[0]).toEqual([3])
  })

  it('点击减号按 step 递减', async () => {
    const w = mountBox({ modelValue: 5, step: 1 })
    await w.findAll('.xq-number-box__btn')[0].trigger('click')
    expect(w.emitted('update:modelValue')?.[0]).toEqual([4])
    expect(w.emitted('minus')).toHaveLength(1)
  })

  it('达到 max 时点击加号派发 overlimit 且不改值', async () => {
    const w = mountBox({ modelValue: 10, max: 10 })
    await w.findAll('.xq-number-box__btn')[1].trigger('click')
    expect(w.emitted('overlimit')).toHaveLength(1)
    expect(w.emitted('update:modelValue')).toBeUndefined()
  })

  it('达到 min 时点击减号派发 overlimit', async () => {
    const w = mountBox({ modelValue: 1, min: 1 })
    await w.findAll('.xq-number-box__btn')[0].trigger('click')
    expect(w.emitted('overlimit')).toHaveLength(1)
    expect(w.emitted('update:modelValue')).toBeUndefined()
  })

  it('disabled 时不派发事件并置 disabled 类', async () => {
    const w = mountBox({ modelValue: 5, disabled: true })
    await w.findAll('.xq-number-box__btn')[1].trigger('click')
    expect(w.emitted('update:modelValue')).toBeUndefined()
    expect(classesOf(w.element)).toContain('xq-number-box--disabled')
  })

  it('controls=false 时不渲染加减按钮', () => {
    expect(mountBox({ modelValue: 1, controls: false }).findAll('.xq-number-box__btn')).toHaveLength(0)
  })

  it('precision 控制小数位', async () => {
    const w = mountBox({ modelValue: 1, step: 0.1, precision: 2 })
    await w.findAll('.xq-number-box__btn')[1].trigger('click')
    expect(w.emitted('update:modelValue')?.[0]).toEqual([1.1])
  })
})

describe('xq-slider', () => {
  const mountSlider = (props: Record<string, any> = {}) => mountXq(XqSlider, { props })

  it('渲染滑块手柄', () => {
    expect(mountSlider({ modelValue: 30 }).find('.xq-slider__thumb').exists()).toBe(true)
  })

  it('disabled 追加禁用类', () => {
    expect(classesOf(mountSlider({ disabled: true }).element)).toContain('xq-slider--disabled')
  })

  it('showValue 渲染当前值文本', () => {
    expect(mountSlider({ modelValue: 42, showValue: true }).text()).toContain('42')
  })

  it('range 模式渲染两个手柄', () => {
    const w = mountSlider({ modelValue: [20, 60], range: true })
    expect(w.findAll('.xq-slider__thumb')).toHaveLength(2)
  })

  it('marks 渲染刻度文本', async () => {
    const w = mountSlider({ modelValue: 0, marks: new Map([[0, '零'], [50, '半'], [100, '满']]) })
    await flush()
    expect(w.text()).toContain('半')
  })
})
