import { describe, expect, it } from 'vitest'
import { calcColumnWidths } from '../../uni_modules/xq-ui/libs/function/table-column'
import type { XqTableColumn } from '../../uni_modules/xq-ui/components/xq-table-plus/types'

const col = (title: string, extra: Partial<XqTableColumn> = {}): XqTableColumn => ({ title, ...extra })

describe('calcColumnWidths', () => {
	it('空列返回空数组', () => {
		expect(calcColumnWidths([], { available: 375 })).toEqual([])
	})

	it('未设 width 的列均分容器宽度', () => {
		const widths = calcColumnWidths([col('a'), col('b'), col('c')], { available: 300 })
		expect(widths).toEqual([100, 100, 100])
	})

	it('固定列不参与均分，自适应列均分剩余宽度', () => {
		const widths = calcColumnWidths([col('a', { width: 100 }), col('b'), col('c')], { available: 300 })
		expect(widths).toEqual([100, 100, 100])
		const wide = calcColumnWidths([col('a', { width: 60 }), col('b'), col('c')], { available: 360 })
		expect(wide).toEqual([60, 150, 150])
	})

	it('minWidth 生效：均分值小于 minWidth 时取 minWidth', () => {
		const widths = calcColumnWidths([col('a', { width: 300 }), col('b', { minWidth: 120 })], { available: 360 })
		expect(widths).toEqual([300, 120])
	})

	it('自适应列不低于兜底宽度（容器过窄 / 未测量到宽度）', () => {
		const narrow = calcColumnWidths([col('a', { width: 350 }), col('b')], { available: 360 })
		expect(narrow[1]).toBe(80)
		const unmeasured = calcColumnWidths([col('a'), col('b')], { available: 0 })
		expect(unmeasured).toEqual([80, 80])
	})

	it('全部固定且容器有富余时，富余宽度平均摊给每列', () => {
		const widths = calcColumnWidths([col('a', { width: 100 }), col('b', { width: 100 })], { available: 340 })
		expect(widths).toEqual([170, 170])
	})

	it('全部固定且容器不足时保持原宽度（横向滚动）', () => {
		const widths = calcColumnWidths([col('a', { width: 200 }), col('b', { width: 200 })], { available: 300 })
		expect(widths).toEqual([200, 200])
	})

	it('width 为 0 或负数视为未设置，按自适应列处理', () => {
		const widths = calcColumnWidths([col('a', { width: 0 }), col('b', { width: -10 })], { available: 200 })
		expect(widths).toEqual([100, 100])
	})

	it('selectionWidth：selection 列未设 width 时取缺省宽度（树形表格）', () => {
		const widths = calcColumnWidths([col('', { type: 'selection' }), col('a')], { available: 348, selectionWidth: 48 })
		expect(widths).toEqual([48, 300])
	})

	it('不传 selectionWidth：selection 列按普通自适应列处理（与 table-plus 普通模式一致）', () => {
		const widths = calcColumnWidths([col('', { type: 'selection' }), col('a')], { available: 300 })
		expect(widths).toEqual([150, 150])
	})

	it('selection 列显式设置 width 时优先于 selectionWidth', () => {
		const widths = calcColumnWidths([col('', { type: 'selection', width: 60 }), col('a')], { available: 360, selectionWidth: 48 })
		expect(widths).toEqual([60, 300])
	})

	it('结果顺序与传入列一致，不改动入参', () => {
		const columns = [col('c', { width: 50 }), col('a'), col('b')]
		const copy = JSON.parse(JSON.stringify(columns))
		const widths = calcColumnWidths(columns, { available: 250 })
		expect(widths).toEqual([50, 100, 100])
		expect(columns).toEqual(copy)
	})
})
