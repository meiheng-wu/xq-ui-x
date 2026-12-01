import { describe, it, expect } from 'vitest'
import { mountXq, classesOf, flush } from '../helpers'
import XqTimePicker from '../../uni_modules/xq-ui/components/xq-time-picker/xq-time-picker.uvue'

const readLabel = (w: any) => {
  const label = w.find('.xq-time-picker__label')
  return label.exists() ? label.text() : ''
}

describe('xq-time-picker 基础', () => {
  it('无值渲染占位文案，有值回显时间文本', () => {
    const empty = mountXq(XqTimePicker, { props: { modelValue: '' } })
    expect(empty.find('.xq-time-picker__placeholder').text()).toBe('选择时间')

    const filled = mountXq(XqTimePicker, { props: { modelValue: '12:30:45' } })
    expect(readLabel(filled)).toBe('12:30:45')
  })

  it('HH:mm 格式只渲染两列时间滚轮（inline 模式直接断言列数）', () => {
    const w = mountXq(XqTimePicker, { props: { modelValue: '08:30', format: 'HH:mm', inline: true } })
    // 时 + 分两列 + 1 个分隔符列，无秒列
    expect(w.findAll('.xq-time-picker__picker-view picker-view-column')).toHaveLength(3)
  })

  it('inline 模式挂载即按 modelValue 定位滚轮，confirm 回写', async () => {
    const w = mountXq(XqTimePicker, { props: { modelValue: '08:30:00', inline: true } })
    const btns = w.findAll('.xq-time-picker__btn')
    expect(btns).toHaveLength(2)
    await btns.find((b: any) => b.classes().includes('xq-time-picker__btn--confirm'))!.trigger('click')
    expect(w.emitted('confirm')?.[0]).toEqual(['08:30:00'])
    expect(w.emitted('update:modelValue')?.[0]).toEqual(['08:30:00'])
  })

  it('disabled 根节点带禁用类，readonly 点击不弹层', async () => {
    const d = mountXq(XqTimePicker, { props: { modelValue: '08:00:00', disabled: true } })
    expect(classesOf(d.find('.xq-time-picker').element)).toContain('xq-time-picker--disabled')
    await d.find('.xq-time-picker__trigger').trigger('click')
    expect(d.find('.xq-time-picker__panel').exists()).toBe(false)

    const r = mountXq(XqTimePicker, { props: { modelValue: '09:00:00', readonly: true } })
    await r.find('.xq-time-picker__trigger').trigger('click')
    expect(r.find('.xq-time-picker__panel').exists()).toBe(false)
  })

  it('clearable 有值时显示清空按钮，点击派发 clear + update:modelValue', async () => {
    const w = mountXq(XqTimePicker, { props: { modelValue: '10:00:00', clearable: true } })
    const clear = w.find('.xq-time-picker__suffix')
    expect(clear.exists()).toBe(true)
    await clear.trigger('click')
    expect(w.emitted('clear')).toBeTruthy()
    expect(w.emitted('update:modelValue')?.[0]).toEqual([''])
  })
})

describe('xq-time-picker 禁用规则', () => {
  it('minTime / maxTime 之外的小时与分钟置灰', () => {
    const w = mountXq(XqTimePicker, { props: { modelValue: '10:00:00', minTime: '09:00', maxTime: '18:00', inline: true } })
    const disabledTexts = w.findAll('.xq-time-picker__cell-text--disabled').map((c) => c.text())
    expect(disabledTexts).toContain('08') // 早于 minTime 的时
    expect(disabledTexts).toContain('19') // 晚于 maxTime 的时
    expect(disabledTexts).not.toContain('09')
  })

  it('disabledHours 命中的小时置灰', () => {
    const w = mountXq(XqTimePicker, { props: { modelValue: '12:00:00', disabledHours: [0, 6, 23], inline: true } })
    const disabledTexts = w.findAll('.xq-time-picker__cell-text--disabled').map((c) => c.text())
    expect(disabledTexts).toContain('00')
    expect(disabledTexts).toContain('06')
    expect(disabledTexts).toContain('23')
    expect(disabledTexts).not.toContain('12')
  })

  it('disabledMinutes 只在当前小时下置灰对应分钟', () => {
    const w = mountXq(XqTimePicker, { props: { modelValue: '12:00:00', disabledMinutes: [15, 30], inline: true } })
    const disabledTexts = w.findAll('.xq-time-picker__cell-text--disabled').map((c) => c.text())
    expect(disabledTexts).toContain('15')
    expect(disabledTexts).toContain('30')
    expect(disabledTexts).not.toContain('45')
  })
})

describe('xq-time-picker 范围模式', () => {
  it('is-range 触发框渲染两段占位与分隔符', () => {
    const w = mountXq(XqTimePicker, { props: { modelValue: ['', ''], isRange: true, separator: '—' } })
    const placeholders = w.findAll('.xq-time-picker__placeholder').map((p) => p.text())
    expect(placeholders).toEqual(['开始时间', '结束时间'])
    expect(w.find('.xq-time-picker__range-sep-text').text()).toBe('—')
  })

  it('范围值回显两段时间', () => {
    const w = mountXq(XqTimePicker, { props: { modelValue: ['08:30:00', '18:00:00'], isRange: true, separator: '至' } })
    const labels = w.findAll('.xq-time-picker__label').map((l) => l.text())
    expect(labels).toEqual(['08:30:00', '18:00:00'])
    expect(w.find('.xq-time-picker__range-sep-text').text()).toBe('至')
  })

  it('clearable 清空范围派发空数组', async () => {
    const w = mountXq(XqTimePicker, { props: { modelValue: ['08:00:00', '09:00:00'], isRange: true, clearable: true } })
    await w.find('.xq-time-picker__suffix').trigger('click')
    expect(w.emitted('update:modelValue')?.[0]).toEqual([['', '']])
    expect(w.emitted('clear')).toBeTruthy()
  })

  it('范围联动：编辑开始端时晚于结束的小时置灰，落点弹回结束值', async () => {
    // 现值 08:00 → 09:00；inline 挂载定位开始端 08:00:00
    const w = mountXq(XqTimePicker, { props: { modelValue: ['08:00:00', '09:00:00'], isRange: true, inline: true } })
    // 开始端滚轮：10 等晚于结束 09 的小时被禁用
    const disabledTexts = w.findAll('.xq-time-picker__cell-text--disabled').map((c) => c.text())
    expect(disabledTexts).toContain('10')
    expect(disabledTexts).not.toContain('08')
    // 滚轮强滚到 10 → 被禁用，自动弹回最近可用值 09（结束值）
    const pv = w.find('.xq-time-picker__picker-view')
    await pv.trigger('change', { detail: { value: [10, 0, 0] } })
    await w.find('.xq-time-picker__btn--confirm').trigger('click')
    expect(w.emitted('update:modelValue')?.[0]).toEqual([['09:00:00', '09:00:00']])
  })

  it('范围联动：切到结束端后早于开始的时间置灰，落点弹回开始值', async () => {
    const w = mountXq(XqTimePicker, { props: { modelValue: ['08:00:00', '09:00:00'], isRange: true } })
    // 打开面板（编辑开始端）→ 切到结束端
    await w.find('.xq-time-picker__trigger').trigger('click')
    await flush(30)
    const tabs = w.findAll('.xq-time-picker__range-tab')
    await tabs.find((t: any) => t.classes().includes('xq-time-picker__range-tab--active') === false)!.trigger('click')
    // 结束端滚轮：06 等早于开始 08 的小时被禁用
    const disabledTexts = w.findAll('.xq-time-picker__cell-text--disabled').map((c) => c.text())
    expect(disabledTexts).toContain('06')
    expect(disabledTexts).not.toContain('09')
    // 滚轮强滚到 06 → 被禁用，自动弹回最近可用值 08（开始值）
    const pv = w.find('.xq-time-picker__picker-view')
    await pv.trigger('change', { detail: { value: [6, 0, 0] } })
    await w.find('.xq-time-picker__btn--confirm').trigger('click')
    const emits = w.emitted('update:modelValue') as unknown as [string, string][]
    expect(emits[emits.length - 1]).toEqual([['08:00:00', '08:00:00']])
  })

  it('合法范围确认时不做收敛', async () => {
    const w = mountXq(XqTimePicker, { props: { modelValue: ['08:00:00', '09:00:00'], isRange: true, inline: true } })
    await w.find('.xq-time-picker__btn--confirm').trigger('click')
    expect(w.emitted('update:modelValue')?.[0]).toEqual([['08:00:00', '09:00:00']])
  })
})

describe('xq-time-picker 交互', () => {
  it('点击触发框弹层打开（measure 桩返回矩形后）', async () => {
    const w = mountXq(XqTimePicker, { props: { modelValue: '10:00:00' } })
    await w.find('.xq-time-picker__trigger').trigger('click')
    await flush(30)
    expect(w.find('.xq-time-picker__mask').exists()).toBe(true)
  })

  it('默认定位 defaultValue：无值时打开面板滚轮定位到默认时间', async () => {
    const w = mountXq(XqTimePicker, { props: { modelValue: '', defaultValue: '09:30:00' } })
    await w.find('.xq-time-picker__trigger').trigger('click')
    await flush(30)
    // 确认后按 defaultValue 序列化
    await w.find('.xq-time-picker__btn--confirm').trigger('click')
    expect(w.emitted('update:modelValue')?.[0]).toEqual(['09:30:00'])
  })

  it('format 回显与确认值一致（HH:mm）', async () => {
    const w = mountXq(XqTimePicker, { props: { modelValue: '21:05', format: 'HH:mm' } })
    expect(readLabel(w)).toBe('21:05')
    await w.find('.xq-time-picker__trigger').trigger('click')
    await flush(30)
    await w.find('.xq-time-picker__btn--confirm').trigger('click')
    expect(w.emitted('update:modelValue')?.[0]).toEqual(['21:05'])
  })
})
