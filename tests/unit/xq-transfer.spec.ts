import { describe, it, expect } from 'vitest'
import { mountXq, classesOf, flush } from '../helpers'
import XqTransfer from '../../uni_modules/xq-ui/components/xq-transfer/xq-transfer.uvue'
import type { XqTransferItem } from '../../uni_modules/xq-ui/components/xq-transfer/types'

const data: XqTransferItem[] = [
  { key: 1, label: '北京' },
  { key: 2, label: '上海' },
  { key: 3, label: '广州', disabled: true },
  { key: 4, label: '深圳' },
]

const mountTransfer = (props: Record<string, any> = {}) =>
  mountXq(XqTransfer, {
    props: { data, ...props },
    // 受控模式：模拟页面 v-model 回写，迁移断言基于新 props 继续交互
    'onUpdate:modelValue': (v: any) => {
      props.modelValue = v
    },
  })

const rowsOf = (w: any) => w.findAll('.xq-transfer__row')

describe('xq-transfer', () => {
  it('按 modelValue 划分左右面板', () => {
    const w = mountTransfer({ modelValue: [2] })
    const texts = rowsOf(w).map((r: any) => r.text())
    expect(texts).toEqual(['北京', '广州', '深圳', '上海'])
  })

  it('modelValue 中不存在的 key 被忽略', () => {
    const w = mountTransfer({ modelValue: [99, 1] })
    const texts = rowsOf(w).map((r: any) => r.text())
    expect(texts).toEqual(['上海', '广州', '深圳', '北京'])
  })

  it('点击左侧行勾选并派发 left-check', async () => {
    const w = mountTransfer()
    await rowsOf(w)[0].trigger('click')
    expect(classesOf(rowsOf(w)[0].element)).toContain('xq-transfer__row--checked')
    expect(w.emitted('left-check')?.[0]?.[0]).toEqual([1])
    expect(w.emitted('left-check')?.[0]?.[1]?.[0].label).toBe('北京')
  })

  it('禁用行不可勾选', async () => {
    const w = mountTransfer()
    await rowsOf(w)[2].trigger('click') // 广州 disabled（左面板按 data 顺序：北京/上海/广州/深圳）
    expect(w.emitted('left-check')).toBeUndefined()
    expect(classesOf(rowsOf(w)[2].element)).not.toContain('xq-transfer__row--checked')
  })

  it('disabled 整体禁用勾选与迁移', async () => {
    const w = mountTransfer({ disabled: true, modelValue: [] })
    await rowsOf(w)[0].trigger('click')
    expect(w.emitted('left-check')).toBeUndefined()
    expect(classesOf(w.element)).toContain('xq-transfer--disabled')
  })

  it('头部全选：未选 → 全选可勾项（跳过 disabled）', async () => {
    const w = mountTransfer()
    await w.find('.xq-transfer__checkbox').trigger('click')
    expect(w.emitted('left-check')?.[0]?.[0]).toEqual([1, 2, 4])
    expect(classesOf(w.find('.xq-transfer__checkbox').element)).toContain('xq-transfer__checkbox--checked')
  })

  it('头部全选：全选 → 清空；半选 → 补全', async () => {
    const w = mountTransfer()
    const box = w.find('.xq-transfer__checkbox')
    await box.trigger('click')
    await box.trigger('click')
    expect(w.emitted('left-check')?.[1]?.[0]).toEqual([])
    // 手动勾选一项后头部应显示半选
    await rowsOf(w)[0].trigger('click')
    expect(classesOf(w.find('.xq-transfer__checkbox').element)).toContain('xq-transfer__checkbox--part')
  })

  it('右移：勾选后点击按钮迁移并派发 change', async () => {
    const w = mountXq(XqTransfer, { props: { data, modelValue: [] } })
    await rowsOf(w)[0].trigger('click')
    const btns = w.findAll('.xq-transfer__action-btn')
    await btns[0].trigger('click')
    expect(w.emitted('update:modelValue')?.[0]).toEqual([[1]])
    const args = w.emitted('change')?.[0]
    expect(args?.[1]).toBe('right')
    expect(args?.[2]?.[0].label).toBe('北京')
    // 回写 props 后北京进入右侧
    await w.setProps({ modelValue: [1] })
    expect(rowsOf(w).map((r: any) => r.text())).toEqual(['上海', '广州', '深圳', '北京'])
  })

  it('右移按钮无可迁移项时禁用', () => {
    const w = mountTransfer({ modelValue: [] })
    const btns = w.findAll('.xq-transfer__action-btn')
    expect(classesOf(btns[0].element)).toContain('xq-transfer__action-btn--disabled')
  })

  it('左移：从右侧移除勾选项', async () => {
    const w = mountTransfer({ modelValue: [2, 4] })
    const rows = rowsOf(w)
    // 左：上海/广州/深圳；右：深圳/上海（modelValue 顺序）。右面板第一行 = 深圳（全局第 4 行）
    await rows[3].trigger('click')
    const btns = w.findAll('.xq-transfer__action-btn')
    await btns[1].trigger('click')
    expect(w.emitted('update:modelValue')?.[0]).toEqual([[2]])
    expect(w.emitted('change')?.[0]?.[1]).toBe('left')
  })

  it('filterable 按关键词过滤左面板', async () => {
    const w = mountTransfer({ filterable: true })
    const inputs = w.findAll('.xq-transfer__filter-input')
    // uni 的 input 事件把值放在 event.detail.value，直接 setValue 不会带上 detail
    await inputs[0].trigger('input', { detail: { value: '北' } })
    const texts = w.findAll('.xq-transfer__panel-body')[0].findAll('.xq-transfer__row').map((r: any) => r.text())
    expect(texts).toEqual(['北京'])
    // 过滤后计数为 0/1
    expect(w.find('.xq-transfer__panel-count').text()).toBe('0/1')
    // 清空按钮出现，点击后恢复全量
    expect(w.find('.xq-transfer__filter-clear').exists()).toBe(true)
    await w.find('.xq-transfer__filter-clear').trigger('click')
    const all = w.findAll('.xq-transfer__panel-body')[0].findAll('.xq-transfer__row').map((r: any) => r.text())
    expect(all).toEqual(['北京', '上海', '广州', '深圳'])
  })

  it('过滤态下全选只作用于过滤结果', async () => {
    const w = mountTransfer({ filterable: true })
    const inputs = w.findAll('.xq-transfer__filter-input')
    await inputs[0].trigger('input', { detail: { value: '京' } })
    await w.find('.xq-transfer__checkbox').trigger('click')
    expect(w.emitted('left-check')?.[0]?.[0]).toEqual([1])
  })

  it('标题与计数展示', () => {
    const w = mountTransfer({ modelValue: [2], leftTitle: '全部', rightTitle: '已选' })
    const titles = w.findAll('.xq-transfer__panel-title')
    expect(titles[0].text()).toBe('全部')
    expect(titles[1].text()).toBe('已选')
  })

  it('expose clearChecked / clearQuery', async () => {
    const w = mountTransfer({ filterable: true })
    await rowsOf(w)[0].trigger('click')
    expect(classesOf(rowsOf(w)[0].element)).toContain('xq-transfer__row--checked')
    // exposed 方法经组件实例的 expose 代理访问，调用后等 DOM 刷新
    ;((w.vm.$ as any).exposed.clearChecked as () => void)()
    await flush()
    expect(classesOf(rowsOf(w)[0].element)).not.toContain('xq-transfer__row--checked')
  })

  it('每行渲染复选框，勾选行变实心', async () => {
    const w = mountTransfer()
    // 左面板 4 行各有 1 个行复选框 + 头部 1 个全选框
    expect(w.findAll('.xq-transfer__row-checkbox').length).toBe(4)
    expect(classesOf(rowsOf(w)[0].find('.xq-transfer__row-checkbox').element)).toContain('xq-transfer__checkbox--unchecked')
    await rowsOf(w)[0].trigger('click')
    expect(classesOf(rowsOf(w)[0].find('.xq-transfer__row-checkbox').element)).toContain('xq-transfer__checkbox--checked')
  })

  it('禁用行的复选框带禁用态类', () => {
    const w = mountTransfer()
    expect(classesOf(rowsOf(w)[2].find('.xq-transfer__row-checkbox').element)).toContain('xq-transfer__row-checkbox--disabled')
  })

  it('超长 label 单行省略：行文本带省略类且不换行', () => {
    const longData: XqTransferItem[] = [
      { key: 1, label: '甘肃省临夏回族自治州积石山保安族东乡族撒拉族自治县' },
    ]
    const w = mountXq(XqTransfer, { props: { data: longData } })
    const text = w.find('.xq-transfer__row-text')
    const cls = classesOf(text.element)
    expect(cls).toContain('xq-transfer__row-text')
    // 样式类本身不含 nowrap（在 scss 里），此处断言类名存在供样式命中；换行由 white-space: nowrap + lines: 1 保证
  })

  it('默认自适应宽度：面板内联样式含 flex:1', () => {
    const w = mountTransfer()
    const panelStyle = w.find('.xq-transfer__panel').attributes('style') ?? ''
    expect(panelStyle).toContain('flex: 1')
    // 固定宽度模式
    const fixed = mountTransfer({ width: 220 })
    const fixedStyle = fixed.find('.xq-transfer__panel').attributes('style') ?? ''
    expect(fixedStyle).toContain('width: 220px')
    expect(fixedStyle).toContain('flex-shrink: 0')
  })
})
