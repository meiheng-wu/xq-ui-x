/**
 * 省市区数据包 + xq-picker 级联预设（数据包与 helpers 同目录，随库零依赖分发）。
 *
 * 典型用法：
 * ```ts
 * const columns = buildRegionColumns()                       // 三列省/市/区
 * const indices = findRegionIndices(['11', '1101', '110101']) // defaultIndex 回显
 * ```
 * 组件侧只需要：
 * ```html
 * <xq-picker ref="picker" mode="cascade" :columns="columns" :default-index="indices" @confirm="onRegion" />
 * ```
 */
import { parseRegionData, XQ_REGION_DATA_VERSION } from './region-data'

/** 区划节点：省 / 市 / 区县三级通用（港澳台 code 为省份码补零占位） */
export interface XqRegionNode {
	/** 区划编码：大陆为民政部标准码（省 2 位 / 市 4 位 / 区县 6 位）；港澳台为省份码补零占位 */
	code: string
	/** 区划名称 */
	name: string
	/** 下级区划，末级无 children */
	children?: XqRegionNode[]
}

/** 联动层级：3=省/市/区县（默认），2=省/市 */
export type XqRegionLevel = 2 | 3

/** buildRegionColumns 的选项 */
export interface XqRegionOptions {
	/** 联动层级：3=省/市/区县（默认），2=省/市 */
	level?: XqRegionLevel
	/** 只保留指定省份（按名称，如 ['北京市', '上海市']），与 excludeProvinces 同时配置时黑名单优先生效 */
	includeProvinces?: string[]
	/** 排除指定省份（按名称），如 ['台湾省', '香港特别行政区', '澳门特别行政区'] */
	excludeProvinces?: string[]
}

/** 列数据（xq-picker cascade 模式直接消费）：text/value/children 为 picker 标准键 */
export interface XqPickerColumnOption {
	text: string
	value: string
	children?: XqPickerColumnOption[]
}

/** 按名称过滤省份：黑名单优先，随后白名单 */
const filterProvinces = (provinces: XqRegionNode[], options: XqRegionOptions): XqRegionNode[] => {
	let list = provinces
	const exclude = options.excludeProvinces
	if (exclude !== undefined && exclude.length > 0) {
		list = list.filter((item) => !exclude.includes(item.name))
	}
	const include = options.includeProvinces
	if (include !== undefined && include.length > 0) {
		list = list.filter((item) => include.includes(item.name))
	}
	return list
}

/** 裁到两级：去掉区县层，市级无 children */
const toOption = (node: XqRegionNode): XqPickerColumnOption => {
	const option: XqPickerColumnOption = { text: node.name, value: node.code }
	if (node.children !== undefined && node.children.length > 0) {
		option.children = node.children.map(toOption)
	}
	return option
}

/**
 * 构建 xq-picker cascade 模式的省市区列数据。
 * 返回 `[根数组]`（cascade 兼容的两种传法之一）；每列 value 即区划编码。
 */
export const buildRegionColumns = (options: XqRegionOptions = {}): XqPickerColumnOption[][] => {
	const provinces = filterProvinces(parseRegionData(), options)
	const root: XqPickerColumnOption[] = provinces.map((prov) => {
		const option: XqPickerColumnOption = { text: prov.name, value: prov.code }
		if (options.level === 2) {
			// 两级：市级裁掉 children
			option.children = (prov.children ?? []).map((city) => ({ text: city.name, value: city.code }))
		} else {
			option.children = (prov.children ?? []).map(toOption)
		}
		return option
	})
	return [root]
}

/**
 * 由区划编码数组（省[code]、市[code]、区县[code]任意前缀）计算 defaultIndex。
 * 全部未命中时返回 [0, 0, 0]（北京/北京市/东城区），保证 picker 有合法初值。
 */
export const findRegionIndices = (codes: string[]): number[] => {
	const tree = parseRegionData()
	const indices: number[] = []
	let level: XqRegionNode[] = tree
	for (const code of codes) {
		const index = level.findIndex((item) => item.code === code)
		if (index < 0) break
		indices.push(index)
		const next = level[index].children
		if (next === undefined || next.length === 0) break
		level = next
	}
	while (indices.length < 3) {
		indices.push(0)
	}
	return indices.slice(0, 3)
}

/** 编码路径结果：逐级下标（defaultIndex 用）与逐级名称 */
export interface XqRegionPath {
	/** 逐级下标：未命中时短于 level */
	indices: number[]
	/** 逐级名称，如 ['广东省', '深圳市', '南山区']；未命中截断 */
	names: string[]
}

/** 由区划编码数组取完整路径（名称 + 下标）；codes 传前缀（如只传省码）时按前缀解析 */
export const findRegionPath = (codes: string[]): XqRegionPath => {
	const tree = parseRegionData()
	const indices: number[] = []
	const names: string[] = []
	let level: XqRegionNode[] = tree
	for (const code of codes) {
		const index = level.findIndex((item) => item.code === code)
		if (index < 0) break
		indices.push(index)
		const node = level[index]
		names.push(node.name)
		const next = node.children
		if (next === undefined || next.length === 0) break
		level = next
	}
	return { indices, names }
}

/** 由名称数组取完整路径（如 ['广东省', '深圳市', '南山区']），供后端只回传名称的场景 */
export const findRegionPathByNames = (names: string[]): XqRegionPath => {
	const tree = parseRegionData()
	const indices: number[] = []
	const matched: string[] = []
	let level: XqRegionNode[] = tree
	for (const name of names) {
		const index = level.findIndex((item) => item.name === name)
		if (index < 0) break
		indices.push(index)
		const node = level[index]
		matched.push(node.name)
		const next = node.children
		if (next === undefined || next.length === 0) break
		const nextName = names[indices.length]
		if (nextName === undefined) break
		level = next
	}
	return { indices, names: matched }
}

/** 内置数据版本（对应生成时的数据源版本） */
export const regionDataVersion = (): string => XQ_REGION_DATA_VERSION
