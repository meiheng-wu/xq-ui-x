import { describe, it, expect } from 'vitest'
import { mountXq, classesOf, flush } from '../helpers'
import XqDatePickerPane from '../../uni_modules/xq-ui/components/xq-date-picker-pane/xq-date-picker-pane.uvue'
import XqDatePicker from '../../uni_modules/xq-ui/components/xq-date-picker/xq-date-picker.uvue'

describe('xq-date-picker-pane 多选', () => {
  it('type=dates 点击切换选中并派发数组', async () => {
    const w = mountXq(XqDatePickerPane, { props: { modelValue: [], type: 'dates' } })
    const pick = (day: string) => {
      const cell = w.findAll('.xq-date-picker-pane__cell').find((c) => c.text() === day)
      return cell!.trigger('click')
    }
    await pick('10')
    expect(w.emitted('update:modelValue')?.[0]).toEqual([['2026-12-10']])
    await pick('15')
    const second = w.emitted('update:modelValue')?.[1] as string[][]
    expect(second[0]).toEqual(['2026-12-10', '2026-12-15'])
    // 再次点击取消选中
    await pick('10')
    const third = w.emitted('update:modelValue')?.[2] as string[][]
    expect(third[0]).toEqual(['2026-12-15'])
  })

  it('type=dates 多个选中格均有 selected 类', async () => {
    const w = mountXq(XqDatePickerPane, { props: { modelValue: ['2026-12-10', '2026-12-15'], type: 'dates' } })
    const selected = w.findAll('.xq-date-picker-pane__cell--selected').map((c) => c.text())
    expect(selected).toEqual(['10', '15'])
  })

  it('type=months / years 数组取值', async () => {
    const wm = mountXq(XqDatePickerPane, { props: { modelValue: [], type: 'months' } })
    await wm.findAll('.xq-date-picker-pane__card-cell')[2].trigger('click')
    expect(wm.emitted('update:modelValue')?.[0]).toEqual([['2026-03-01']])
    const wy = mountXq(XqDatePickerPane, { props: { modelValue: [], type: 'years' } })
    await wy.findAll('.xq-date-picker-pane__card-cell--year')[0].trigger('click')
    expect((wy.emitted('update:modelValue')?.[0] as string[][])[0][0].endsWith('-01-01')).toBe(true)
  })

  it('清除按钮派发空数组', async () => {
    const w = mountXq(XqDatePickerPane, { props: { modelValue: ['2026-12-10'], type: 'dates' } })
    await w.find('.xq-date-picker-pane__footer-clear').trigger('click')
    expect(w.emitted('update:modelValue')?.[0]).toEqual([[]])
    expect(w.emitted('clear')).toHaveLength(1)
  })

  it('showConfirm 时确定派发数组', async () => {
    const w = mountXq(XqDatePickerPane, { props: { modelValue: ['2026-12-10', '2026-12-11'], type: 'dates', showConfirm: true } })
    await w.find('.xq-date-picker-pane__footer-confirm').trigger('click')
    expect(w.emitted('confirm')?.[0]).toEqual([['2026-12-10', '2026-12-11']])
  })

  it('多选仍受 minDate / maxDate 限制', async () => {
    const w = mountXq(XqDatePickerPane, {
      props: { modelValue: [], type: 'dates', minDate: '2026-12-05', maxDate: '2026-12-20' },
    })
    const cell = w.findAll('.xq-date-picker-pane__cell').find((c) => c.text() === '1' && c.classes().includes('xq-date-picker-pane__cell--disabled'))
    expect(cell).toBeTruthy()
    await cell!.trigger('click')
    expect(w.emitted('update:modelValue')).toBeUndefined()
  })
})

describe('xq-date-picker-pane 范围', () => {
  const mountRange = (props: Record<string, any> = {}) =>
    mountXq(XqDatePickerPane, { props: { modelValue: [], type: 'daterange', ...props } })

  const panels = (w: any) => w.findAll('.xq-date-picker-pane__panel')
  const cellsOf = (w: any, panelIdx: number) =>
    panels(w)[panelIdx].findAll('.xq-date-picker-pane__cell')

  it('双面板渲染，右面板是下一个月', () => {
    const w = mountRange()
    expect(panels(w)).toHaveLength(2)
    const labels = panels(w)[1].findAll('.xq-date-picker-pane__header-label')
    // 今天是 2026-12，右面板应为 2027-01
    const yearLabel = labels.find((l) => l.text().includes('年'))
    expect(yearLabel!.text()).toBe('2027 年')
    const monthLabel = labels.find((l) => l.text().includes('月'))
    expect(monthLabel!.text()).toBe('1 月')
  })

  it('选起点 → calendar-change(selecting)，选终点 → 交换后回写数组', async () => {
    const w = mountRange({ defaultValue: '2026-12-10' })
    const leftCells = cellsOf(w, 0)
    await leftCells.find((c) => c.text() === '15')!.trigger('click')
    expect(w.emitted('calendar-change')?.[0]).toEqual([{ rangeStart: '2026-12-15', rangeEnd: '', selecting: true }])
    expect(w.emitted('update:modelValue')).toBeUndefined()
    // 右面板（2027-01）点 20 日：20 > 15 正常顺序
    const rightCells = cellsOf(w, 1)
    await rightCells.find((c) => c.text() === '20')!.trigger('click')
    expect(w.emitted('update:modelValue')?.[0]).toEqual([['2026-12-15', '2027-01-20']])
    expect(w.emitted('calendar-change')?.[1]).toEqual([{ rangeStart: '2026-12-15', rangeEnd: '2027-01-20', selecting: false }])
  })

  it('终点早于起点时自动交换', async () => {
    const w = mountRange({ defaultValue: '2026-12-10' })
    await cellsOf(w, 0).find((c) => c.text() === '20')!.trigger('click')
    // 第二次点同月更早的 15 日 → 交换为 [15, 20]
    await cellsOf(w, 0).find((c) => c.text() === '15')!.trigger('click')
    expect(w.emitted('update:modelValue')?.[0]).toEqual([['2026-12-15', '2026-12-20']])
  })

  it('已有完整范围后再点开始新一轮', async () => {
    const w = mountRange({ modelValue: ['2026-12-10', '2026-12-20'] })
    await cellsOf(w, 0).find((c) => c.text() === '5')!.trigger('click')
    expect(w.emitted('calendar-change')?.[0]).toEqual([{ rangeStart: '2026-12-05', rangeEnd: '', selecting: true }])
    expect(w.emitted('update:modelValue')).toBeUndefined()
  })

  it('区间中间 in-range 高亮，端点 edge 样式', async () => {
    const w = mountRange({ modelValue: ['2026-12-10', '2026-12-20'] })
    const edgeTexts = w.findAll('.xq-date-picker-pane__cell--edge').map((c) => c.text())
    expect(edgeTexts).toContain('10')
    expect(edgeTexts).toContain('20')
    const inRange = w.findAll('.xq-date-picker-pane__cell--in-range').map((c) => c.text())
    expect(inRange).toContain('15')
    expect(inRange).not.toContain('10')
  })

  it('monthrange 锚定到当月 1 日', async () => {
    const w = mountXq(XqDatePickerPane, { props: { modelValue: [], type: 'monthrange', defaultValue: '2026-12-10' } })
    const leftCards = panels(w)[0].findAll('.xq-date-picker-pane__card-cell')
    await leftCards[2].trigger('click') // 左面板 2026-03
    const rightCards = panels(w)[1].findAll('.xq-date-picker-pane__card-cell')
    await rightCards[5].trigger('click') // 右面板 2027-06
    expect(w.emitted('update:modelValue')?.[0]).toEqual([['2026-03-01', '2027-06-01']])
  })

  it('yearrange 双面板跨十年', () => {
    const w = mountXq(XqDatePickerPane, { props: { modelValue: [], type: 'yearrange' } })
    const yearCells = panels(w)[1].findAll('.xq-date-picker-pane__card-cell--year')
    // 今天 2026 → 左 2020-2031，右 2030-2041
    expect(yearCells[0].text()).toBe('2030')
  })

  it('unlinkPanels 时右面板仍有后翻箭头且独立翻页', async () => {
    const w = mountRange({ unlinkPanels: true, defaultValue: '2026-12-10' })
    const rightHeader = panels(w)[1].findAll('.xq-date-picker-pane__header-btn')
    // 右面板后翻（联动时该位置是占位）
    await rightHeader[1].trigger('click')
    const monthLabel = panels(w)[1].findAll('.xq-date-picker-pane__header-label').find((l) => l.text().includes('月'))
    expect(monthLabel!.text()).toBe('2 月')
    // 左面板仍是 12 月
    const leftMonth = panels(w)[0].findAll('.xq-date-picker-pane__header-label').find((l) => l.text().includes('月'))
    expect(leftMonth!.text()).toBe('12 月')
  })

  it('联动模式点右面板前翻，双面板同步前移', async () => {
    const w = mountRange({ defaultValue: '2026-12-10' })
    // 联动时左面板 ‹ 为占位，只有右面板 ‹ 可点
    const rightHeader = panels(w)[1].findAll('.xq-date-picker-pane__header-btn')
    await rightHeader[0].trigger('click')
    const leftMonth = panels(w)[0].findAll('.xq-date-picker-pane__header-label').find((l) => l.text().includes('月'))
    expect(leftMonth!.text()).toBe('11 月')
    const rightMonth = panels(w)[1].findAll('.xq-date-picker-pane__header-label').find((l) => l.text().includes('月'))
    expect(rightMonth!.text()).toBe('12 月')
  })

  it('联动模式左面板 ‹ 为占位不可翻', async () => {
    const w = mountRange({ defaultValue: '2026-12-10' })
    const leftHeader = panels(w)[0].findAll('.xq-date-picker-pane__header-btn')
    await leftHeader[0].trigger('click')
    const leftMonth = panels(w)[0].findAll('.xq-date-picker-pane__header-label').find((l) => l.text().includes('月'))
    expect(leftMonth!.text()).toBe('12 月')
  })

  it('singlePanel 单面板顺序选择', async () => {
    const w = mountRange({ singlePanel: true, defaultValue: '2026-12-10' })
    expect(panels(w)).toHaveLength(1)
    const cells = w.findAll('.xq-date-picker-pane__cell')
    await cells.find((c) => c.text() === '18')!.trigger('click')
    await cells.find((c) => c.text() === '25')!.trigger('click')
    expect(w.emitted('update:modelValue')?.[0]).toEqual([['2026-12-18', '2026-12-25']])
  })

  it('minDate / maxDate 同时限制范围两端', async () => {
    const w = mountRange({ minDate: '2026-12-05', maxDate: '2026-12-20', defaultValue: '2026-12-10' })
    const disabled = cellsOf(w, 0).filter((c) => c.classes().includes('xq-date-picker-pane__cell--disabled')).map((c) => c.text())
    expect(disabled).toContain('1')
    expect(disabled).toContain('31')
    await cellsOf(w, 0).find((c) => c.text() === '1' && c.classes().includes('xq-date-picker-pane__cell--disabled'))!.trigger('click')
    expect(w.emitted('update:modelValue')).toBeUndefined()
  })

  it('cellClassName 注入自定义类名', () => {
    const w = mountXq(XqDatePickerPane, {
      props: {
        modelValue: '2026-12-10',
        cellClassName: (ctx: any) => (ctx.day === 15 ? 'my-flag' : ''),
      },
    })
    // 42 格矩阵含相邻月补位，day=15 的格子最多 3 个（前补 / 当月 / 后补）
    expect(w.findAll('.my-flag').length).toBeGreaterThanOrEqual(1)
  })
})

describe('xq-date-picker 多选 / 范围', () => {
  it('type=dates 回显逗号拼接', () => {
    const w = mountXq(XqDatePicker, { props: { modelValue: ['2026-12-10', '2026-12-15'], type: 'dates' } })
    expect(w.find('.xq-date-picker__text').text()).toBe('2026-12-10, 2026-12-15')
    // 多选默认不关闭：hideOnPick=false
    expect(w.emitted('close')).toBeUndefined()
  })

  it('type=dates 选中不自动关闭，hideOnPick=true 时关闭', async () => {
    const w = mountXq(XqDatePicker, { props: { modelValue: [], type: 'dates' } })
    await w.find('.xq-date-picker__field').trigger('click')
    await flush(80)
    const cell = w.findAll('.xq-date-picker-pane__cell').find((c) => c.text() === '16' && !c.classes().includes('xq-date-picker-pane__cell--disabled'))
    await cell!.trigger('click')
    await flush(10)
    expect(w.emitted('update:modelValue')?.at(-1)).toEqual([['2026-12-16']])
    expect(w.emitted('close')).toBeUndefined()
    // 改 hideOnPick
    await w.setProps({ hideOnPick: true })
    const cell2 = w.findAll('.xq-date-picker-pane__cell').find((c) => c.text() === '17' && !c.classes().includes('xq-date-picker-pane__cell--disabled'))
    await cell2!.trigger('click')
    await flush(10)
    expect(w.emitted('close')).toBeTruthy()
  })

  it('type=daterange 三段展示起止与分隔符', () => {
    const w = mountXq(XqDatePicker, {
      props: { modelValue: ['2026-12-10', '2026-12-20'], type: 'daterange', rangeSeparator: '至' },
    })
    const texts = w.findAll('.xq-date-picker__text').map((t) => t.text())
    expect(texts).toEqual(['2026-12-10', '2026-12-20'])
    expect(w.find('.xq-date-picker__separator').text()).toBe('至')
  })

  it('type=daterange 半选显示占位符', () => {
    const w = mountXq(XqDatePicker, { props: { modelValue: ['2026-12-10'], type: 'daterange' } })
    const texts = w.findAll('.xq-date-picker__text').map((t) => t.text())
    expect(texts[0]).toBe('2026-12-10')
    expect(texts[1]).toBe('结束日期')
  })

  it('type=daterange 选完两端即回填并关闭', async () => {
    const w = mountXq(XqDatePicker, { props: { modelValue: [], type: 'daterange', defaultValue: '2026-12-05' } })
    await w.find('.xq-date-picker__field').trigger('click')
    await flush(80)
    const panels = w.findAll('.xq-date-picker-pane__panel')
    await panels[0].findAll('.xq-date-picker-pane__cell').find((c) => c.text() === '10')!.trigger('click')
    await flush(10)
    expect(w.emitted('update:modelValue')).toBeUndefined() // 只选了起点不回填
    await panels[1].findAll('.xq-date-picker-pane__cell').find((c) => c.text() === '15')!.trigger('click')
    await flush(10)
    expect(w.emitted('update:modelValue')?.at(-1)).toEqual([['2026-12-10', '2027-01-15']])
    expect(w.emitted('close')).toBeTruthy()
  })

  it('clearable 清空数组值', async () => {
    const w = mountXq(XqDatePicker, { props: { modelValue: ['2026-12-10', '2026-12-20'], type: 'daterange' } })
    await w.find('.xq-date-picker__suffix').trigger('click')
    expect(w.emitted('update:modelValue')?.[0]).toEqual([[]])
    expect(w.emitted('clear')).toHaveLength(1)
  })

  it('showConfirm 确定模式回填数组', async () => {
    const w = mountXq(XqDatePicker, { props: { modelValue: [], type: 'daterange', showConfirm: true, defaultValue: '2026-12-05' } })
    await w.find('.xq-date-picker__field').trigger('click')
    await flush(80)
    const panels = w.findAll('.xq-date-picker-pane__panel')
    await panels[0].findAll('.xq-date-picker-pane__cell').find((c) => c.text() === '10')!.trigger('click')
    await panels[1].findAll('.xq-date-picker-pane__cell').find((c) => c.text() === '20')!.trigger('click')
    await flush(10)
    const confirmBtn = w.find('.xq-date-picker__confirm')
    await confirmBtn.trigger('click')
    await flush(10)
    expect(w.emitted('confirm')?.[0]).toEqual([{ value: ['2026-12-10', '2027-01-20'] }])
  })
})
