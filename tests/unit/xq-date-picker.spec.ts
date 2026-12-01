import { describe, it, expect } from 'vitest'
import { mountXq, classesOf, flush } from '../helpers'
import XqDatePickerPane from '../../uni_modules/xq-ui/components/xq-date-picker-pane/xq-date-picker-pane.uvue'
import XqDatePicker from '../../uni_modules/xq-ui/components/xq-date-picker/xq-date-picker.uvue'

describe('xq-date-picker-pane', () => {
  it('渲染 42 格日期矩阵与 7 个星期表头', () => {
    const w = mountXq(XqDatePickerPane, { props: { modelValue: '2026-12-10' } })
    expect(w.findAll('.xq-date-picker-pane__week-label')).toHaveLength(7)
    expect(w.findAll('.xq-date-picker-pane__cell')).toHaveLength(42)
  })

  it('选中的日期带 --selected 类并回显文本', () => {
    const w = mountXq(XqDatePickerPane, { props: { modelValue: '2026-12-10' } })
    expect(w.find('.xq-date-picker-pane__cell--selected').exists()).toBe(true)
    expect(w.find('.xq-date-picker-pane__cell--selected').text()).toBe('10')
  })

  it('点击可选日期派发 update:modelValue / change', async () => {
    const w = mountXq(XqDatePickerPane, { props: { modelValue: '2026-12-10' } })
    const cells = w.findAll('.xq-date-picker-pane__cell')
    // 找一个当月非选中且非禁用的格子
    const target = cells.find(
      (c) =>
        c.classes().includes('xq-date-picker-pane__cell--selected') === false &&
        c.classes().includes('xq-date-picker-pane__cell--disabled') === false &&
        c.text() === '15',
    )
    expect(target).toBeTruthy()
    await target!.trigger('click')
    expect(w.emitted('update:modelValue')?.[0]).toEqual(['2026-12-15'])
    expect(w.emitted('change')?.[0]).toEqual(['2026-12-15'])
  })

  it('minDate / maxDate 范围外置灰且点击不派发', async () => {
    const w = mountXq(XqDatePickerPane, {
      props: { modelValue: '2026-12-10', minDate: '2026-12-05', maxDate: '2026-12-20' },
    })
    const cells = w.findAll('.xq-date-picker-pane__cell')
    const disabled = cells.find((c) => c.text() === '1' && c.classes().includes('xq-date-picker-pane__cell--disabled'))
    expect(disabled).toBeTruthy()
    await disabled!.trigger('click')
    expect(w.emitted('update:modelValue')).toBeUndefined()
  })

  it('disabledDate 函数禁用周末', () => {
    const w = mountXq(XqDatePickerPane, {
      props: { modelValue: '2026-12-10', disabledDate: (d: string) => { const day = new Date(Number(d.slice(0, 4)), Number(d.slice(5, 7)) - 1, Number(d.slice(8, 10))).getDay(); return day === 0 || day === 6 } },
    })
    const texts = w.findAll('.xq-date-picker-pane__cell--disabled').map((c) => c.text())
    // 2026-12-06 与 2026-12-07 分别是周日 / 周一 → 周日被禁，周一不禁
    expect(texts).not.toHaveLength(0)
  })

  it('翻月按钮派发 panel-change', async () => {
    const w = mountXq(XqDatePickerPane, { props: { modelValue: '2026-12-10' } })
    const btns = w.findAll('.xq-date-picker-pane__header-btn')
    await btns[1].trigger('click') // next
    expect(w.emitted('panel-change')?.[0]).toEqual([{ year: 2027, month: 1, mode: 'date' }])
    await btns[0].trigger('click') // prev
    expect(w.emitted('panel-change')?.[1]).toEqual([{ year: 2026, month: 12, mode: 'date' }])
  })

  it('点击头部"年"标签切换到年份视图并可下钻回日期视图', async () => {
    const w = mountXq(XqDatePickerPane, { props: { modelValue: '2026-12-10' } })
    const labels = w.findAll('.xq-date-picker-pane__header-label')
    // 第一个标签是"年"（非激活态才可点）
    const yearLabel = labels.find((l) => l.text().includes('年') && l.classes().includes('xq-date-picker-pane__header-label--active') === false)
    expect(yearLabel).toBeTruthy()
    await yearLabel!.trigger('click')
    expect(w.findAll('.xq-date-picker-pane__card-cell--year')).toHaveLength(12)
    // 选一个年份下钻回 month 视图
    const yearCell = w.findAll('.xq-date-picker-pane__card-cell--year')[0]
    await yearCell.trigger('click')
    expect(w.emitted('panel-change')!.at(-1)![0]).toMatchObject({ mode: 'month' })
  })

  it('type=month 渲染 12 月格并派发月份值', async () => {
    const w = mountXq(XqDatePickerPane, { props: { modelValue: '', type: 'month' } })
    const cells = w.findAll('.xq-date-picker-pane__card-cell')
    expect(cells).toHaveLength(12)
    await cells[2].trigger('click') // 3 月
    expect(w.emitted('update:modelValue')?.[0]).toEqual(['2026-03-01'])
  })

  it('type=year 渲染 12 年格并派发年份值', async () => {
    const w = mountXq(XqDatePickerPane, { props: { modelValue: '', type: 'year' } })
    const cells = w.findAll('.xq-date-picker-pane__card-cell--year')
    expect(cells).toHaveLength(12)
    await cells[3].trigger('click')
    const emitted = w.emitted('update:modelValue')?.[0]?.[0] as string
    expect(emitted.endsWith('-01-01')).toBe(true)
  })

  it('shortcuts 渲染快捷列并点击选中', async () => {
    const w = mountXq(XqDatePickerPane, {
      props: { modelValue: '', shortcuts: [{ label: '今天', value: '2026-12-01' }] },
    })
    const shortcut = w.find('.xq-date-picker-pane__shortcut')
    expect(shortcut.exists()).toBe(true)
    await shortcut.trigger('click')
    expect(w.emitted('update:modelValue')?.[0]).toEqual(['2026-12-01'])
  })

  it('showConfirm 显示底部确定并派发 confirm', async () => {
    const w = mountXq(XqDatePickerPane, { props: { modelValue: '2026-12-10', showConfirm: true } })
    const btn = w.find('.xq-date-picker-pane__footer-confirm')
    expect(btn.exists()).toBe(true)
    await btn.trigger('click')
    expect(w.emitted('confirm')?.[0]).toEqual(['2026-12-10'])
  })

  it('clearable 显示清除并派发 clear', async () => {
    const w = mountXq(XqDatePickerPane, { props: { modelValue: '2026-12-10' } })
    const btn = w.find('.xq-date-picker-pane__footer-clear')
    expect(btn.exists()).toBe(true)
    await btn.trigger('click')
    expect(w.emitted('update:modelValue')?.[0]).toEqual([''])
    expect(w.emitted('clear')).toHaveLength(1)
  })

  it('border=false 无边框类，disabled 面板点击不派发', async () => {
    const w = mountXq(XqDatePickerPane, { props: { modelValue: '2026-12-10', border: false, disabled: true } })
    expect(classesOf(w.find('.xq-date-picker-pane').element)).not.toContain('xq-date-picker-pane--border')
    const cells = w.findAll('.xq-date-picker-pane__cell')
    const target = cells.find((c) => c.text() === '15')
    await target!.trigger('click')
    expect(w.emitted('update:modelValue')).toBeUndefined()
  })

  it('cell 插槽自定义单元格内容', () => {
    const w = mountXq(XqDatePickerPane, {
      props: { modelValue: '2026-12-10' },
      slots: { cell: '<text class="my-cell">x</text>' },
    })
    expect(w.findAll('.my-cell')).toHaveLength(42)
  })
})

describe('xq-date-picker', () => {
  it('无值显示 placeholder，有值显示格式化文本', () => {
    const empty = mountXq(XqDatePicker, { props: { modelValue: '' } })
    expect(empty.find('.xq-date-picker__text--placeholder').text()).toBe('请选择日期')
    const filled = mountXq(XqDatePicker, { props: { modelValue: '2026-12-10' } })
    expect(filled.find('.xq-date-picker__text').text()).toBe('2026-12-10')
  })

  it('format 控制展示格式', () => {
    const w = mountXq(XqDatePicker, { props: { modelValue: '2026-03-05', format: 'YYYY年M月D日' } })
    expect(w.find('.xq-date-picker__text').text()).toBe('2026年3月5日')
    const w2 = mountXq(XqDatePicker, { props: { modelValue: '2026-03-05', format: 'YYYY/MM/DD' } })
    expect(w2.find('.xq-date-picker__text').text()).toBe('2026/03/05')
  })

  it('点击字段派发 open，面板出现；选完即回填并派发 close', async () => {
    const w = mountXq(XqDatePicker, { props: { modelValue: '' } })
    await w.find('.xq-date-picker__field').trigger('click')
    // popup 打开有 50ms 起始帧延时，等它完全展开
    await flush(80)
    // 找到面板中的可选格子（16 日）
    const cells = w.findAll('.xq-date-picker-pane__cell')
    const target = cells.find((c) => c.text() === '16' && !c.classes().includes('xq-date-picker-pane__cell--disabled'))
    await target!.trigger('click')
    await flush(10)
    expect(w.emitted('update:modelValue')?.at(-1)).toEqual(['2026-12-16'])
    expect(w.emitted('close')).toBeTruthy()
  })

  it('disabled 不派发 open', async () => {
    const w = mountXq(XqDatePicker, { props: { modelValue: '', disabled: true } })
    await w.find('.xq-date-picker__field').trigger('click')
    expect(w.emitted('open')).toBeUndefined()
  })

  it('readonly 不派发 open', async () => {
    const w = mountXq(XqDatePicker, { props: { modelValue: '', readonly: true } })
    await w.find('.xq-date-picker__field').trigger('click')
    expect(w.emitted('open')).toBeUndefined()
  })

  it('clearable 有值显示清除按钮，点击派发 clear 与空值', async () => {
    const w = mountXq(XqDatePicker, { props: { modelValue: '2026-12-10', clearable: true } })
    const clear = w.find('.xq-date-picker__suffix')
    await clear.trigger('click')
    expect(w.emitted('update:modelValue')?.[0]).toEqual([''])
    expect(w.emitted('clear')).toHaveLength(1)
  })

  it('showConfirm 确定模式：选完不回填，点确定才回填并派发 confirm', async () => {
    const w = mountXq(XqDatePicker, { props: { modelValue: '', showConfirm: true } })
    await w.find('.xq-date-picker__field').trigger('click')
    await flush(80)
    const cells = w.findAll('.xq-date-picker-pane__cell')
    const target = cells.find((c) => c.text() === '18' && !c.classes().includes('xq-date-picker-pane__cell--disabled'))
    await target!.trigger('click')
    await flush(10)
    // change 在面板内已触发（pane 的 change 直通），但外层 update:modelValue 未回写
    expect(w.emitted('update:modelValue')).toBeUndefined()
    const confirmBtn = w.find('.xq-date-picker__confirm')
    expect(confirmBtn.exists()).toBe(true)
    await confirmBtn.trigger('click')
    await flush(10)
    expect(w.emitted('update:modelValue')?.[0]).toEqual(['2026-12-18'])
    expect(w.emitted('confirm')?.[0]).toEqual([{ value: '2026-12-18' }])
  })

  it('取消按钮派发 cancel 且不回填', async () => {
    const w = mountXq(XqDatePicker, { props: { modelValue: '', showConfirm: true } })
    await w.find('.xq-date-picker__field').trigger('click')
    await flush(80)
    await w.find('.xq-date-picker__cancel').trigger('click')
    expect(w.emitted('cancel')).toHaveLength(1)
    expect(w.emitted('update:modelValue')).toBeUndefined()
  })
})
