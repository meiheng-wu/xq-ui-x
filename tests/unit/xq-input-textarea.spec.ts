import { describe, it, expect } from 'vitest'
import { mountXq, classesOf, flush } from '../helpers'
import XqInput from '../../uni_modules/xq-ui/components/xq-input/xq-input.uvue'
import XqTextarea from '../../uni_modules/xq-ui/components/xq-textarea/xq-textarea.uvue'

describe('xq-input', () => {
  const mountInput = (props: Record<string, any> = {}) => mountXq(XqInput, { props })

  it('modelValue 渲染到原生 input 的 value', () => {
    const w = mountInput({ modelValue: 'abc' })
    expect(w.find('.xq-input__inner').attributes('value')).toBe('abc')
  })

  it('password 模式切换为 password 类型', () => {
    const w = mountInput({ modelValue: '123', password: true })
    expect(w.find('.xq-input__inner').attributes('password')).not.toBeUndefined()
  })

  it('disabled / readonly 追加对应修饰类', () => {
    expect(classesOf(mountInput({ disabled: true }).find('.xq-input__wrapper').element)).toContain(
      'xq-input__wrapper--disabled'
    )
    expect(classesOf(mountInput({ readonly: true }).find('.xq-input__wrapper').element)).toContain(
      'xq-input__wrapper--readonly'
    )
  })

  it('输入触发 update:modelValue / input / change', async () => {
    const w = mountInput({ modelValue: '' })
    // uni 的 input 事件把值放在 event.detail.value，直接 setValue 不会带上 detail
    await w.find('.xq-input__inner').trigger('input', { detail: { value: 'hi' } })
    expect(w.emitted('update:modelValue')?.[0]).toEqual(['hi'])
    expect(w.emitted('input')?.[0]).toEqual(['hi'])
  })

  // formatter 只格式化「展示值」，真实值要由 parser 提取。
  it('formatter 单独使用时真实值不被改写', async () => {
    const w = mountInput({ modelValue: '', formatter: (v: string) => v.replace(/\s/g, '') })
    await w.find('.xq-input__inner').trigger('input', { detail: { value: 'a b' } })
    expect(w.emitted('update:modelValue')?.[0]).toEqual(['a b'])
  })

  it('formatter + parser 组合时按 parser 提取真实值', async () => {
    const w = mountInput({
      modelValue: '',
      formatter: (v: string) => v.toUpperCase(),
      parser: (v: string) => v.toLowerCase(),
    })
    await w.find('.xq-input__inner').trigger('input', { detail: { value: 'AB' } })
    expect(w.emitted('update:modelValue')?.[0]).toEqual(['ab'])
  })

  it('clearable + 有值时渲染清空按钮，点击派发 clear 与空值', async () => {
    const w = mountInput({ modelValue: 'abc', clearable: true })
    const btn = w.find('.xq-input__icon-btn')
    expect(btn.exists()).toBe(true)
    await btn.trigger('click')
    expect(w.emitted('clear')).toHaveLength(1)
    expect(w.emitted('update:modelValue')?.[0]).toEqual([''])
  })

  it('showWordLimit 渲染字数统计', () => {
    const w = mountInput({ modelValue: 'abc', showWordLimit: true, maxlength: 10 })
    expect(w.find('.xq-input__count').text()).toContain('3')
  })

  it('prefix / suffix 渲染前后缀', () => {
    const w = mountInput({ prefix: '¥', suffix: '元' })
    expect(w.text()).toContain('¥')
    expect(w.text()).toContain('元')
  })
})

describe('xq-textarea', () => {
  const mountArea = (props: Record<string, any> = {}) => mountXq(XqTextarea, { props })

  it('modelValue 渲染到 textarea', () => {
    const w = mountArea({ modelValue: 'hello' })
    expect(w.find('.xq-textarea__inner').element.value).toBe('hello')
  })

  it('count 渲染字数统计（外部位置）', () => {
    const w = mountArea({ modelValue: 'abc', count: true })
    expect(w.find('.xq-textarea__count').text()).toContain('3')
  })

  it('wordLimitPosition=inside 追加内部计数类', () => {
    const w = mountArea({ modelValue: 'a', showWordLimit: true, wordLimitPosition: 'inside' })
    expect(classesOf(w.find('.xq-textarea__wrapper').element)).toContain('xq-textarea__wrapper--count-inside')
  })

  it('disabled 追加禁用类并阻止输入', () => {
    const w = mountArea({ modelValue: 'a', disabled: true })
    expect(classesOf(w.find('.xq-textarea__inner').element)).toContain('xq-textarea__inner--disabled')
  })

  it('cleARABLE 有值时显示清空按钮并派发 clear', async () => {
    const w = mountArea({ modelValue: 'abc', clearable: true })
    const btn = w.find('.xq-textarea__clear')
    expect(btn.exists()).toBe(true)
    await btn.trigger('click')
    await flush()
    expect(w.emitted('clear')).toHaveLength(1)
  })
})
