/**
 * 表格列宽计算（xq-table-plus / xq-tree-table 共享，保证两者列对齐规则同源）。
 *
 * 规则：
 * - 设置了 width（> 0）的列为固定列，不参与剩余宽度分配；
 * - 未设置 width 的列为自适应列，均分「容器宽度 - 固定列宽之和」，且不小于 minWidth 与兜底宽度；
 * - 全部列都固定且容器有富余时，富余宽度平均摊给每一列（避免右侧留白）。
 * 纯函数无副作用，供单元测试直接验证（tests/unit/xq-table-column.spec.ts）。
 */
import type { XqTableColumn } from '../../components/xq-table-plus/types'

/** 未测量到容器宽度时，自适应列的兜底宽度 */
const FALLBACK_COL_WIDTH = 80

/** calcColumnWidths 选项 */
export interface XqTableColumnWidthOptions {
	/** 容器可用宽度（px），已扣除边框 */
	available: number
	/** selection 列未设置 width 时的缺省宽度；不传或 <= 0 表示 selection 列按普通自适应列处理 */
	selectionWidth?: number
}

/**
 * 计算各列宽度，返回顺序与传入列一致。
 * available <= 0 时自适应列一律取兜底宽度。
 */
export function calcColumnWidths(columns: XqTableColumn[], options: XqTableColumnWidthOptions): number[] {
	const cols = columns
	if (cols.length === 0) return []
	const available = options.available
	const selectionWidth = options.selectionWidth ?? 0
	const widths: number[] = []
	let fixedTotal = 0
	let flexCount = 0
	cols.forEach((col) => {
		let w = col.width !== undefined && col.width > 0 ? col.width : 0
		if (w === 0 && col.type === 'selection' && selectionWidth > 0) w = selectionWidth
		if (w > 0) {
			widths.push(w)
			fixedTotal += w
		} else {
			widths.push(0)
			flexCount++
		}
	})
	if (flexCount > 0) {
		const per = available > 0 ? (available - fixedTotal) / flexCount : 0
		return widths.map((w, i) => {
			if (w > 0) return w
			const min = cols[i].minWidth ?? 0
			return Math.max(per, min, FALLBACK_COL_WIDTH)
		})
	}
	const total = fixedTotal
	if (available > total) {
		const extra = (available - total) / cols.length
		return widths.map((w) => w + extra)
	}
	return widths
}
