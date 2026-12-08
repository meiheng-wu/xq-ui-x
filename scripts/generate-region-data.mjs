/**
 * 省市区数据包生成脚本（维护用，不进发布链路）。
 *
 * 用法：
 *   npm install --no-save china-division
 *   node scripts/generate-region-data.mjs
 *   npm uninstall china-division   （用完卸载，组件库保持零第三方运行时依赖）
 *
 * 数据口径：
 * - 大陆 31 省级取民政部省/市/区三级编码（pcas-code）后裁掉镇街层；
 * - 港澳台数据源只有中文名（HK-MO-TW.json，三级：省级/市级/区县级），无区划编码，
 *   code 以前两位省份码补齐占位（71xxxx / 81xxxx / 82xxxx，后四位补 0）。
 *
 * 输出：uni_modules/xq-ui/libs/region/region-data.ts（JSON 字符串 + 懒解析）。
 */
import { createRequire } from 'node:module'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const require = createRequire(import.meta.url)
const root = dirname(dirname(fileURLToPath(import.meta.url)))
const outFile = join(root, 'uni_modules', 'xq-ui', 'libs', 'region', 'region-data.ts')

mkdirSync(join(root, 'uni_modules', 'xq-ui', 'libs', 'region'), { recursive: true })

// 1. 大陆 31 省级：省/市/区三级（pcas-code 含镇街层，这里裁到区县）
const mainland = require('china-division/dist/pcas-code.json').map((prov) => ({
	code: prov.code,
	name: prov.name,
	children: (prov.children ?? []).map((city) => ({
		code: city.code,
		name: city.name,
		children: (city.children ?? []).map((dist) => ({
			code: dist.code,
			name: dist.name,
		})),
	})),
}))

// 2. 港澳台：HK-MO-TW.json 仅中文名，code 以前两位省码补零占位
const HMT_PROVINCE_CODE = { 台湾省: '71', '香港特别行政区': '81', '澳门特别行政区': '82' }
const pad = (code, len) => (code + '0'.repeat(len)).slice(0, len)
const hmt = Object.entries(require('china-division/dist/HK-MO-TW.json')).map(([provName, cities]) => {
	const pCode = HMT_PROVINCE_CODE[provName]
	return {
		code: pCode,
		name: provName,
		children: Object.entries(cities).map(([cityName, dists]) => ({
			code: pad(pCode + '00', 4),
			name: cityName,
			children: dists.map((distName) => ({
				code: pad(pCode + '0000', 6),
				name: distName,
			})),
		})),
	}
})

// 3. 合并并按省份码排序（大陆 11-65，港澳台 71/81/82 收尾）
const all = [...mainland, ...hmt].sort((a, b) => Number(a.code) - Number(b.code))

const json = JSON.stringify(all)
const version = `china-division@2.7.0`

const ts = `/**
 * 省市区内置数据（由 scripts/generate-region-data.mjs 生成，请勿手改）。
 *
 * 口径：
 * - 大陆 31 省级：民政部省 / 市 / 区县三级编码（6 位区县码）；
 * - 港澳台：数据源仅中文名（无区划编码），code 以省份码补零占位
 *   （71xxxx / 81xxxx / 82xxxx，后四位补 0），仅用于组件内定位与回显。
 *
 * 数据体量约 ${Math.round(json.length / 1024)}KB（源码），通过 JSON 字符串 + 懒解析引入：
 * 不 import 则不进产物，import 后也只在首次访问时解析一次并缓存。
 * 需要更新区划时运行 scripts/generate-region-data.mjs 重新生成。
 */

/** 数据版本（对应生成时的数据源版本） */
export const XQ_REGION_DATA_VERSION = '${version}'

/** 内置省市区树：name/code/children 三级，XqRegionNode[]（序列化 JSON，首次访问时解析） */
export const XQ_REGION_DATA_JSON = '${json.replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'

/** 解析后的省市区树缓存 */
let cache: XqRegionNode[] | null = null

/** 解析省市区树（首次调用时解析一次并缓存） */
export const parseRegionData = (): XqRegionNode[] => {
	if (cache === null) {
		cache = JSON.parse(XQ_REGION_DATA_JSON) as XqRegionNode[]
	}
	return cache
}
`
writeFileSync(outFile, ts, 'utf8')
console.log(`written: ${outFile}`)
console.log(`provinces: ${all.length}, json bytes: ${json.length}, ts bytes: ${ts.length}`)
