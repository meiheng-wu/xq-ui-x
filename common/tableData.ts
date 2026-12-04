/**
 * Table 演示页数据：岗位管理模拟接口数据（源自 uView-Pro-Starter pages/home/tableData.js）。
 * 行结构：postId 岗位编号 / postCode 岗位编码 / postName 岗位名称 / postSort 岗位排序 /
 *         status 状态（'0' 启用，'1' 禁用）/ createBy 创建者 / createTime 创建时间 / remark 备注 / flag 标记
 */

import type { XqTableColumnDef, XqTableRow } from '@/uni_modules/xq-ui/components/xq-table/types'

/** 岗位列表模拟接口返回（共 33 条） */
export const tableRes = {
	total: 33,
	code: 200,
	msg: '查询成功',
	rows: [
		{ postId: 1, postCode: 'CEO', postName: '首席执行官大大小小', postSort: 1, status: '0', createBy: 'admin', createTime: '2026-03-04 00:54:30', remark: '备注', flag: false },
		{ postId: 2, postCode: 'COO ', postName: '首席运营官', postSort: 2, status: '0', createBy: 'admin', createTime: '2026-03-04 00:54:30', remark: '', flag: false },
		{ postId: 3, postCode: 'CTO ', postName: '首席技术官', postSort: 3, status: '0', createBy: 'admin', createTime: '2026-03-04 00:54:30', remark: '', flag: false },
		{ postId: 4, postCode: 'CFO', postName: '首席财务官', postSort: 4, status: '0', createBy: 'admin', createTime: '2026-03-04 00:54:30', remark: '', flag: false },
		{ postId: 5, postCode: 'CMO ', postName: '首席营销官', postSort: 5, status: '0', createBy: 'admin', createTime: '2026-03-27 21:53:36', remark: null, flag: false },
		{ postId: 6, postCode: 'GM', postName: '总经理', postSort: 6, status: '0', createBy: 'admin', createTime: '2026-03-27 21:53:50', remark: null, flag: false },
		{ postId: 7, postCode: 'VP', postName: '副总裁', postSort: 7, status: '0', createBy: 'admin', createTime: '2026-03-27 21:54:08', remark: null, flag: false },
		{ postId: 8, postCode: 'AVP', postName: '协理', postSort: 0, status: '0', createBy: 'admin', createTime: '2026-03-27 21:54:20', remark: null, flag: false },
		{ postId: 11, postCode: 'BM', postName: '部门经理', postSort: 0, status: '0', createBy: 'admin', createTime: '2026-03-27 21:55:07', remark: null, flag: false },
		{ postId: 12, postCode: 'OM', postName: '运作经理', postSort: 0, status: '0', createBy: 'admin', createTime: '2026-03-27 21:55:17', remark: null, flag: false },
		{ postId: 13, postCode: 'RM', postName: '区域经理', postSort: 0, status: '0', createBy: 'admin', createTime: '2026-03-27 21:55:27', remark: null, flag: false },
		{ postId: 14, postCode: 'PM', postName: '生产经理', postSort: 0, status: '0', createBy: 'admin', createTime: '2026-03-27 21:55:42', remark: null, flag: false },
		{ postId: 15, postCode: 'Product Manager', postName: '产品经理', postSort: 0, status: '0', createBy: 'admin', createTime: '2026-03-27 21:56:11', remark: null, flag: false },
		{ postId: 16, postCode: 'Project Manager ', postName: '项目经理', postSort: 0, status: '0', createBy: 'admin', createTime: '2026-03-27 21:56:23', remark: null, flag: false },
		{ postId: 20, postCode: 'GMaa', postName: '总经理GM', postSort: 0, status: '0', createBy: 'admin', createTime: '2026-04-19 13:29:21', remark: null, flag: false },
		{ postId: 21, postCode: 'DGM', postName: '副总DGM', postSort: 0, status: '0', createBy: 'admin', createTime: '2026-04-19 13:29:36', remark: null, flag: false },
		{ postId: 22, postCode: 'FN', postName: '财务部FN', postSort: 0, status: '0', createBy: 'admin', createTime: '2026-04-19 13:30:08', remark: null, flag: false },
		{ postId: 23, postCode: 'DOR', postName: '客务部总监DOR', postSort: 0, status: '0', createBy: 'admin', createTime: '2026-04-19 13:30:17', remark: null, flag: false },
		{ postId: 24, postCode: 'AM', postName: '大堂经理AM', postSort: 0, status: '0', createBy: 'admin', createTime: '2026-04-19 13:30:28', remark: null, flag: false },
		{ postId: 25, postCode: 'DOM', postName: '销售部总监DOM', postSort: 0, status: '0', createBy: 'admin', createTime: '2026-04-19 13:30:40', remark: null, flag: false },
		{ postId: 26, postCode: 'FOM', postName: '前厅部经理FOM', postSort: 0, status: '0', createBy: 'admin', createTime: '2026-04-19 13:30:47', remark: null, flag: false },
		{ postId: 27, postCode: 'FC', postName: '财务总监FC', postSort: 0, status: '0', createBy: 'admin', createTime: '2026-04-19 13:30:57', remark: null, flag: false },
		{ postId: 28, postCode: 'ATK', postName: '行政总厨ATK', postSort: 0, status: '0', createBy: 'admin', createTime: '2026-04-19 13:31:11', remark: null, flag: false },
		{ postId: 29, postCode: 'PM2', postName: '人事主管PM', postSort: 0, status: '0', createBy: 'admin', createTime: '2026-04-19 13:31:22', remark: null, flag: false },
		{ postId: 30, postCode: 'PT', postName: '人事培训经理PT', postSort: 0, status: '0', createBy: 'admin', createTime: '2026-04-19 13:31:36', remark: null, flag: false },
		{ postId: 31, postCode: 'FB', postName: '餐厅收款员FB', postSort: 0, status: '0', createBy: 'admin', createTime: '2026-04-19 13:31:48', remark: null, flag: false },
		{ postId: 32, postCode: 'FBw', postName: '食品保管员FB', postSort: 0, status: '0', createBy: 'admin', createTime: '2026-04-19 13:31:56', remark: null, flag: false },
		{ postId: 33, postCode: 'RC', postName: '验货员RC', postSort: 0, status: '0', createBy: 'admin', createTime: '2026-04-19 13:32:05', remark: null, flag: false },
		{ postId: 34, postCode: 'F/O', postName: '总台结账领班F/O', postSort: 0, status: '0', createBy: 'admin', createTime: '2026-04-19 13:32:15', remark: null, flag: false },
		{ postId: 35, postCode: 'F&B', postName: '营业点结账领班F&B', postSort: 0, status: '0', createBy: 'admin', createTime: '2026-04-19 13:33:01', remark: null, flag: false },
		{ postId: 36, postCode: 'SRC', postName: '仓储领班SRC', postSort: 0, status: '0', createBy: 'admin', createTime: '2026-04-19 13:33:11', remark: null, flag: false },
		{ postId: 37, postCode: 'PO', postName: '采购部主管PO', postSort: 0, status: '0', createBy: 'admin', createTime: '2026-04-19 13:33:20', remark: null, flag: false },
		{ postId: 38, postCode: 'CCM', postName: '成本部经理CCM', postSort: 0, status: '0', createBy: 'admin', createTime: '2026-04-19 13:33:20', remark: null, flag: false },
	] as XqTableRow[],
}

/**
 * 岗位表列配置（全字段一次性渲染；全列固定宽度，总宽超出屏幕时表格自动左右滑动）。
 * 演示列配置自由化字段（全部原生支持、默认兜底）：
 * - label 兜底（title 缺省时生效）；tooltip（true 取单元格文本 / 字符串自定义文案）；
 * - thSlot（逐列控制 #header 插槽）；filterType + filters（filterData 为 filters 别名）；
 * - disabled（selection 列禁整列复选框 / 普通列禁单元格点击）；events（列级事件处理器表）。
 */
export const tableColumns: XqTableColumnDef[] = [
	{ prop: 'postId', label: '岗位编号', visible: true, width: 80, sortable: true },
	{ prop: 'postName', label: '岗位名称', visible: true, width: 140, tooltip: true, thSlot: false },
	{ prop: 'postCode', label: '岗位编码', visible: true, width: 110, tooltip: '岗位编码（唯一）' },
	{ prop: 'postSort', label: '岗位排序', visible: true, width: 90 },
	{
		prop: 'status',
		label: '状态',
		visible: true,
		width: 90,
		filterType: 'select',
		filters: [
			{ text: '全部', value: '' },
			{ text: '启用', value: '0' },
			{ text: '禁用', value: '1' },
		],
		filterMethod: (row: XqTableRow, filterValue: (string | number)[]): boolean => {
			if (filterValue.indexOf('') > -1) return true
			return filterValue.some((v) => String(row.status) === String(v))
		},
	},
	{ prop: 'createTime', label: '创建时间', visible: true, width: 160, tooltip: true },
	{
		prop: 'action',
		label: '操作',
		visible: true,
		width: 150,
		slot: 'action',
		events: {
			'cell-click': (row: XqTableRow) => {
				console.log('操作列点击', row.postId)
			},
		},
	},
]
