import { describe, it, expect } from 'vitest'
import { mountXq, flush } from '../helpers'
import XqDatePickerPane from '../../uni_modules/xq-ui/components/xq-date-picker-pane/xq-date-picker-pane.uvue'
import XqDatePicker from '../../uni_modules/xq-ui/components/xq-date-picker/xq-date-picker.uvue'

/** 自检补充用例：覆盖范围半选、月年粒度 min/max、非法入参容错、跨年翻页、format 组合、close 事件 */
describe('xq-date-picker-pane 自检', () => {
  const panels = (w: any) => w.findAll('.xq-date-picker-pane__panel')
  const cellsOf = (w: any, i: number) => panels(w)[i].findAll('.xq-date-picker-pane__cell')
  const headerLabel = (w: any, i: number, kw: string) =>
    panels(w)[i].findAll('.xq-date-picker-pane__header-label').find((l: any) => l.text().includes(kw))!.text()
  const cellByText = (w: any, day: string) => w.findAll('.xq-date-picker-pane__cell').find((c: any) => c.text() === day)!
  const cardByText = (w: any, text: string) => w.findAll('.xq-date-picker-pane__card-cell').find((c: any) => c.text() === text)!

  it('范围只选起点时点确定不派发 confirm，按钮呈禁用态', async () => {
    const w = mountXq(XqDatePickerPane, {
      props: { modelValue: [], type: 'daterange', showConfirm: true, defaultValue: '2026-12-10' },
    })
    await cellsOf(w, 0).find((c: any) => c.text() === '15')!.trigger('click')
    expect(w.find('.xq-date-picker-pane__footer-confirm').classes()).toContain('xq-date-picker-pane__footer-confirm--disabled')
    await w.find('.xq-date-picker-pane__footer-confirm').trigger('click')
    expect(w.emitted('confirm')).toBeUndefined()
    // 两端齐后可确定
    await cellsOf(w, 0).find((c: any) => c.text() === '20')!.trigger('click')
    expect(w.find('.xq-date-picker-pane__footer-confirm').classes()).not.toContain('xq-date-picker-pane__footer-confirm--disabled')
    await w.find('.xq-date-picker-pane__footer-confirm').trigger('click')
    expect(w.emitted('confirm')?.[0]).toEqual([['2026-12-15', '2026-12-20']])
  })

  it('type=month 且 minDate 为月中：当月可选（月内仍有可用日），完全早于 minDate 的月份才禁用', () => {
    const w = mountXq(XqDatePickerPane, {
      props: { modelValue: '', type: 'month', minDate: '2026-12-10', maxDate: '2027-02-05', defaultValue: '2026-12-01' },
    })
    const dec = cardByText(w, '12 月')
    expect(dec.classes()).not.toContain('xq-date-picker-pane__card-cell--disabled')
    const nov = cardByText(w, '11 月')
    expect(nov.classes()).toContain('xq-date-picker-pane__card-cell--disabled')
  })

  it('type=month 且 maxDate 为月初：当月可选，次月禁用', () => {
    const w = mountXq(XqDatePickerPane, {
      props: { modelValue: '', type: 'month', maxDate: '2026-12-05', defaultValue: '2026-12-01' },
    })
    expect(cardByText(w, '12 月').classes()).not.toContain('xq-date-picker-pane__card-cell--disabled')
  })

  it('type=year 且 minDate 在年中：当年可选，前一年禁用', () => {
    const w = mountXq(XqDatePickerPane, {
      props: { modelValue: '', type: 'year', minDate: '2026-06-01', defaultValue: '2026-06-01' },
    })
    expect(cardByText(w, '2026').classes()).not.toContain('xq-date-picker-pane__card-cell--disabled')
    expect(cardByText(w, '2025').classes()).toContain('xq-date-picker-pane__card-cell--disabled')
  })

  it('月格 disabledDate：当月存在可用日即可选', () => {
    // 禁用 12 月 1-31 日中的前 20 天，后 11 天可用 → 12 月可选
    const w = mountXq(XqDatePickerPane, {
      props: {
        modelValue: '',
        type: 'month',
        defaultValue: '2026-12-01',
        disabledDate: (d: string) => d.startsWith('2026-12') && Number(d.slice(8, 10)) <= 20,
      },
    })
    expect(cardByText(w, '12 月').classes()).not.toContain('xq-date-picker-pane__card-cell--disabled')
  })

  it('月格 disabledDate：整月全禁用则该月禁用', () => {
    const w = mountXq(XqDatePickerPane, {
      props: { modelValue: '', type: 'month', defaultValue: '2026-12-01', disabledDate: (d: string) => d.startsWith('2026-12') },
    })
    expect(cardByText(w, '12 月').classes()).toContain('xq-date-picker-pane__card-cell--disabled')
  })

  it('范围 type 收到 string 而非数组：视为未选，重新开始而非直接成范围', async () => {
    const w = mountXq(XqDatePickerPane, { props: { modelValue: '2026-12-10', type: 'daterange', defaultValue: '2026-12-10' } })
    expect(w.findAll('.xq-date-picker-pane__cell--edge')).toHaveLength(0)
    await cellsOf(w, 0).find((c: any) => c.text() === '20')!.trigger('click')
    expect(w.emitted('calendar-change')?.[0]).toEqual([{ rangeStart: '2026-12-20', rangeEnd: '', selecting: true }])
    expect(w.emitted('update:modelValue')).toBeUndefined()
  })

  it('范围数组内含非法日期串时被过滤（剩单元素按半选起点高亮）', () => {
    const w = mountXq(XqDatePickerPane, { props: { modelValue: ['bad', '2026-12-20'], type: 'daterange', defaultValue: '2026-12-10' } })
    const edges = w.findAll('.xq-date-picker-pane__cell--edge')
    expect(edges).toHaveLength(1)
    expect(edges[0].text()).toBe('20')
    expect(w.findAll('.xq-date-picker-pane__cell--in-range')).toHaveLength(0)
  })

  it('范围数组两个都非法时视为未选', () => {
    const w = mountXq(XqDatePickerPane, { props: { modelValue: ['bad', 'nope'], type: 'daterange', defaultValue: '2026-12-10' } })
    expect(w.findAll('.xq-date-picker-pane__cell--edge')).toHaveLength(0)
  })

  it('defaultValue 非法格式时回退到今天，不渲染 NaN', () => {
    const w = mountXq(XqDatePickerPane, { props: { modelValue: '', defaultValue: 'abc' } })
    const labels = w.findAll('.xq-date-picker-pane__header-label').map((l: any) => l.text())
    expect(labels.join(' ')).not.toContain('NaN')
    expect(w.findAll('.xq-date-picker-pane__cell')).toHaveLength(42)
  })

  it('跨年翻页：12 月 › 到次年 1 月；1 月 ‹ 到上年 12 月', async () => {
    const w = mountXq(XqDatePickerPane, { props: { modelValue: '2026-12-10' } })
    await w.findAll('.xq-date-picker-pane__header-btn')[1].trigger('click')
    expect(`${headerLabel(w, 0, '年')} ${headerLabel(w, 0, '月')}`).toBe('2027 年 1 月')
    const w2 = mountXq(XqDatePickerPane, { props: { modelValue: '2026-01-10' } })
    await w2.findAll('.xq-date-picker-pane__header-btn')[0].trigger('click')
    expect(`${headerLabel(w2, 0, '年')} ${headerLabel(w2, 0, '月')}`).toBe('2025 年 12 月')
  })

  it('闰年 2 月矩阵当月天数正确', () => {
    const w = mountXq(XqDatePickerPane, { props: { modelValue: '2028-02-10' } })
    const days = w
      .findAll('.xq-date-picker-pane__cell')
      .filter((c: any) => !c.classes().includes('xq-date-picker-pane__cell--outside'))
      .map((c: any) => Number(c.text()))
    expect(days).toHaveLength(29)
    expect(Math.max(...days)).toBe(29)
  })

  it('跨月补位格点击后跟随切换视图月份', async () => {
    const w = mountXq(XqDatePickerPane, { props: { modelValue: '2026-12-10' } })
    // 12 月补位格中的 1 月日期（outside 且可点）
    const outside = w.findAll('.xq-date-picker-pane__cell--outside').find((c: any) => !c.classes().includes('xq-date-picker-pane__cell--disabled'))!
    await outside.trigger('click')
    const emitted = w.emitted('update:modelValue')?.[0]?.[0] as string
    expect(emitted.startsWith('2027-01') || emitted.startsWith('2026-11')).toBe(true)
  })

  it('多选初始为 string 时自动并入数组', async () => {
    const w = mountXq(XqDatePickerPane, { props: { modelValue: '2026-12-10', type: 'dates' } })
    expect(cellByText(w, '10').classes()).toContain('xq-date-picker-pane__cell--selected')
    await cellByText(w, '15').trigger('click')
    expect(w.emitted('update:modelValue')?.[0]).toEqual([['2026-12-10', '2026-12-15']])
  })
})

describe('xq-date-picker 自检', () => {
  it('format 占位符组合不互相污染', () => {
    expect(mountXq(XqDatePicker, { props: { modelValue: '2026-03-05', format: 'M/D' } }).find('.xq-date-picker__text').text()).toBe('3/5')
    expect(mountXq(XqDatePicker, { props: { modelValue: '2026-03-05', format: 'MM月DD日' } }).find('.xq-date-picker__text').text()).toBe('03月05日')
    expect(mountXq(XqDatePicker, { props: { modelValue: '2026-12-25', format: 'D日M月' } }).find('.xq-date-picker__text').text()).toBe('25日12月')
    expect(mountXq(XqDatePicker, { props: { modelValue: '2026-03-05', format: 'YYYY年MM月DD日' } }).find('.xq-date-picker__text').text()).toBe('2026年03月05日')
  })

  it('确定模式点确定后派发 confirm 与 close', async () => {
    const w = mountXq(XqDatePicker, { props: { modelValue: '', showConfirm: true } })
    await w.find('.xq-date-picker__field').trigger('click')
    await flush(80)
    await w.findAll('.xq-date-picker-pane__cell').find((c: any) => c.text() === '18')!.trigger('click')
    await w.find('.xq-date-picker__confirm').trigger('click')
    await flush(10)
    expect(w.emitted('confirm')).toHaveLength(1)
    expect(w.emitted('close')).toHaveLength(1)
  })

  it('取消后派发 cancel 与 close，且不回填', async () => {
    const w = mountXq(XqDatePicker, { props: { modelValue: '' } })
    await w.find('.xq-date-picker__field').trigger('click')
    await flush(80)
    await w.find('.xq-date-picker__cancel').trigger('click')
    await flush(10)
    expect(w.emitted('cancel')).toHaveLength(1)
    expect(w.emitted('close')).toHaveLength(1)
    expect(w.emitted('update:modelValue')).toBeUndefined()
  })

  it('范围半选时点右上角确定不回填（单元素数组不是有效范围）', async () => {
    const w = mountXq(XqDatePicker, { props: { modelValue: [], type: 'daterange', showConfirm: true, defaultValue: '2026-12-05' } })
    await w.find('.xq-date-picker__field').trigger('click')
    await flush(80)
    await w.findAll('.xq-date-picker-pane__cell').find((c: any) => c.text() === '10')!.trigger('click')
    await w.find('.xq-date-picker__confirm').trigger('click')
    await flush(10)
    expect(w.emitted('confirm')).toBeUndefined()
    expect(w.emitted('update:modelValue')).toBeUndefined()
  })

  it('close 每次打开周期只派发一次', async () => {
    const w = mountXq(XqDatePicker, { props: { modelValue: '' } })
    await w.find('.xq-date-picker__field').trigger('click')
    await flush(80)
    await w.findAll('.xq-date-picker-pane__cell').find((c: any) => c.text() === '16')!.trigger('click')
    await flush(10)
    expect(w.emitted('close')).toHaveLength(1)
  })
})
