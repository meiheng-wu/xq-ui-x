import { describe, it, expect } from 'vitest'
import { mountXq, classesOf } from '../helpers'
import XqRow from '../../uni_modules/xq-ui/components/xq-row/xq-row.uvue'
import XqCol from '../../uni_modules/xq-ui/components/xq-col/xq-col.uvue'

describe('xq-row / xq-col', () => {
  it('row 默认带 wrap 类与默认对齐类（flex 由 class 提供）', () => {
    const w = mountXq(XqRow)
    expect(classesOf(w.element)).toEqual(
      expect.arrayContaining(['xq-row', 'xq-row--wrap', 'xq-row--justify-start', 'xq-row--align-stretch'])
    )
  })

  it('row wrap=false 时不带 wrap 类', () => {
    const w = mountXq(XqRow, { props: { wrap: false } })
    expect(classesOf(w.element)).not.toContain('xq-row--wrap')
  })

  it('row justify / align 映射到对应修饰类', () => {
    const w = mountXq(XqRow, { props: { justify: 'center', align: 'center' } })
    expect(classesOf(w.element)).toEqual(
      expect.arrayContaining(['xq-row--justify-center', 'xq-row--align-center'])
    )
  })

  it('col span 按 12 栅格换算百分比宽度', () => {
    expect((mountXq(XqCol, { props: { span: 6 } }).element as HTMLElement).style.width).toBe('50%')
    expect((mountXq(XqCol, { props: { span: 12 } }).element as HTMLElement).style.width).toBe('100%')
  })

  it('col offset 生成百分比左偏移，textAlign 落到类名', () => {
    const w = mountXq(XqCol, { props: { span: 12, offset: 6, textAlign: 'right' } })
    expect(w.attributes('style')).toContain('margin-left: 50%')
    expect(classesOf(w.element)).toContain('xq-col--text-right')
  })

  it('row / col 点击都派发 click', async () => {
    const r = mountXq(XqRow)
    await r.trigger('click')
    expect(r.emitted('click')).toHaveLength(1)

    const c = mountXq(XqCol)
    await c.trigger('click')
    expect(c.emitted('click')).toHaveLength(1)
  })

  // 现状：col 的 onClick 只 emit('click')，不调用 stopPropagation，
  // 因此 DOM 事件仍会冒泡到父级 row。需要阻断时调用方得写 @click.stop。
  it('col 点击不阻止 DOM 冒泡（需调用方自行 .stop）', async () => {
    const Host = {
      components: { XqRow, XqCol },
      template: '<xq-row @click="onRow"><xq-col @click="onCol" /></xq-row>',
      data: () => ({ rowHits: 0 }),
      methods: {
        onRow(this: any) { this.rowHits++ },
        onCol(this: any) { this.colHits = (this.colHits || 0) + 1 },
      },
    }
    const w = mountXq(Host as any)
    await w.find('.xq-col').trigger('click')
    expect(w.vm.colHits).toBe(1)
    expect(w.vm.rowHits).toBe(1)
  })
})
