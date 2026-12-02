import { describe, it, expect } from 'vitest'
import { mountXq } from '../helpers'
import XqStatistic from '../../uni_modules/xq-ui/components/xq-statistic/xq-statistic.uvue'

const mountStat = (props: Record<string, any> = {}, slots: Record<string, any> = {}) =>
  mountXq(XqStatistic, { props, slots })

const numberText = (w: any): string => w.find('.xq-statistic__number').text()

describe('xq-statistic', () => {
  it('默认按千分位分组展示整数', () => {
    const w = mountStat({ value: 268500 })
    expect(numberText(w)).toBe('268,500')
  })

  it('未传 title 时不渲染标题区', () => {
    const w = mountStat({ value: 1 })
    expect(w.find('.xq-statistic__head').exists()).toBe(false)
  })

  it('title 渲染标题区与文案', () => {
    const w = mountStat({ value: 1, title: '日活跃用户' })
    expect(w.find('.xq-statistic__head').exists()).toBe(true)
    expect(w.find('.xq-statistic__title').text()).toBe('日活跃用户')
  })

  it('precision 截断小数（不四舍五入）', () => {
    const w = mountStat({ value: 3.1415926, precision: 2 })
    expect(numberText(w)).toBe('3.14')
  })

  it('precision=0 时丢弃小数部分而不是四舍五入', () => {
    const w = mountStat({ value: 3.99 })
    expect(numberText(w)).toBe('3')
  })

  it('小数位不足时补零', () => {
    const w = mountStat({ value: 12, precision: 3 })
    expect(numberText(w)).toBe('12.000')
  })

  it('decimalSeparator / groupSeparator 可自定义', () => {
    const w = mountStat({
      value: 1234567.891,
      precision: 2,
      decimalSeparator: ',',
      groupSeparator: ' ',
    })
    expect(numberText(w)).toBe('1 234 567,89')
  })

  it('groupSeparator 传空串取消千分位', () => {
    const w = mountStat({ value: 1234567, groupSeparator: '' })
    expect(numberText(w)).toBe('1234567')
  })

  it('负数按三位分组', () => {
    const w = mountStat({ value: -1234 })
    expect(numberText(w)).toBe('-1,234')
  })

  it('formatter 返回字符串时优先于精度与分隔符', () => {
    const w = mountStat({ value: 82800, formatter: (v: number) => `${(v / 10000).toFixed(1)} 万` })
    expect(numberText(w)).toBe('8.3 万')
  })

  it('formatter 返回数字时转成字符串展示', () => {
    const w = mountStat({ value: 0.36, formatter: (v: number) => v * 100 })
    expect(numberText(w)).toBe('36')
  })

  it('value 为 NaN 时原样展示', () => {
    const w = mountStat({ value: Number.NaN })
    expect(numberText(w)).toBe('NaN')
  })

  it('prefix / suffix 属性渲染在数值两侧', () => {
    const w = mountStat({ value: 50, prefix: '¥', suffix: '元' })
    expect(w.find('.xq-statistic__prefix').exists()).toBe(true)
    expect(w.find('.xq-statistic__prefix-text').text()).toBe('¥')
    expect(w.find('.xq-statistic__suffix').exists()).toBe(true)
    expect(w.find('.xq-statistic__suffix-text').text()).toBe('元')
  })

  it('未传 prefix / suffix 时不渲染对应容器', () => {
    const w = mountStat({ value: 50 })
    expect(w.find('.xq-statistic__prefix').exists()).toBe(false)
    expect(w.find('.xq-statistic__suffix').exists()).toBe(false)
  })

  it('只有插槽没有属性时也渲染前后缀容器', () => {
    const w = mountStat(
      { value: 50 },
      {
        prefix: '<span class="slot-prefix">P</span>',
        suffix: '<span class="slot-suffix">S</span>',
      },
    )
    expect(w.find('.xq-statistic__prefix .slot-prefix').exists()).toBe(true)
    expect(w.find('.xq-statistic__suffix .slot-suffix').exists()).toBe(true)
  })

  it('title 插槽替换默认标题文案', () => {
    const w = mountStat(
      { value: 50, title: '会被替换' },
      { title: '<span class="slot-title">自定义标题</span>' },
    )
    expect(w.find('.slot-title').text()).toBe('自定义标题')
    expect(w.find('.xq-statistic__title').exists()).toBe(false)
  })

  it('valueStyle 字符串只作用于数值文本', () => {
    const w = mountStat({ value: 1, valueStyle: 'color: #ff0000; font-size: 24px;' })
    const style = w.find('.xq-statistic__number').attributes('style') ?? ''
    expect(style).toContain('color')
    expect(style).toContain('24px')
  })

  it('valueStyle 支持键值对对象', () => {
    const w = mountStat({ value: 1, valueStyle: { color: '#18b668' } })
    const style = w.find('.xq-statistic__number').attributes('style') ?? ''
    expect(style).toContain('color')
  })

  it('customClass / customStyle 追加到根节点', () => {
    const w = mountStat({ value: 1, customClass: 'my-stat', customStyle: 'margin-top: 8px;' })
    expect(w.classes()).toContain('xq-statistic')
    expect(w.classes()).toContain('my-stat')
    expect(w.attributes('style')).toContain('margin-top: 8px;')
  })

  it('value 变化后重新格式化', async () => {
    const w = mountStat({ value: 100 })
    expect(numberText(w)).toBe('100')
    await w.setProps({ value: 12345 })
    expect(numberText(w)).toBe('12,345')
  })

  it('expose displayValue 暴露当前展示字符串', () => {
    const w = mountStat({ value: 9876 })
    expect((w.vm as any).displayValue).toBe('9,876')
  })
})
