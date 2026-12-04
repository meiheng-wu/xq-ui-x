import { describe, it, expect } from 'vitest'
import {
	flattenPickerOptions,
	getEmptyValue,
	getPickerDisplayText,
	isXqFormSchemaType,
	normalizeSchema,
	XQ_FORM_SCHEMA_TYPES,
} from '../../uni_modules/xq-ui/components/xq-form-render/types'

describe('xq-form-render / types', () => {
	describe('isXqFormSchemaType', () => {
		it('识别全部合法类型', () => {
			XQ_FORM_SCHEMA_TYPES.forEach((t) => {
				expect(isXqFormSchemaType(t)).toBe(true)
			})
		})

		it('拒绝枚举外类型', () => {
			expect(isXqFormSchemaType('colorPicker')).toBe(false)
			expect(isXqFormSchemaType('')).toBe(false)
		})
	})

	describe('normalizeSchema', () => {
		it('空输入返回空数组', () => {
			expect(normalizeSchema(undefined)).toEqual([])
			expect(normalizeSchema(null)).toEqual([])
			expect(normalizeSchema([])).toEqual([])
		})

		it('过滤 visible === false 的项，保留 visible 未设 / true 的项', () => {
			const list = normalizeSchema([
				{ prop: 'a', type: 'input' },
				{ prop: 'b', type: 'input', visible: false },
				{ prop: 'c', type: 'input', visible: true },
			])
			expect(list.map((f) => f.prop)).toEqual(['a', 'c'])
		})

		it('required 语法糖生成一条 required 规则，且排在自身 rules 之后', () => {
			const list = normalizeSchema([
				{ prop: 'name', type: 'input', required: true, rules: [{ min: 3, message: '至少 3 位' }] },
			])
			expect(list[0].itemRules).toHaveLength(2)
			expect(list[0].itemRules[0]).toEqual({ min: 3, message: '至少 3 位' })
			expect(list[0].itemRules[1]).toEqual({ required: true })
		})

		it('requiredMessage 进入规则 message', () => {
			const list = normalizeSchema([{ prop: 'name', type: 'input', required: true, requiredMessage: '请输入姓名' }])
			expect(list[0].itemRules[0]).toEqual({ required: true, message: '请输入姓名' })
		})

		it('upload 的 required 规则带 type: array 与 trigger: change', () => {
			const list = normalizeSchema([{ prop: 'files', type: 'upload', required: true }])
			expect(list[0].itemRules[0]).toEqual({ required: true, type: 'array', trigger: 'change' })
		})

		it('checkbox 的 required 规则带 type: array', () => {
			const list = normalizeSchema([{ prop: 'tags', type: 'checkbox', required: true }])
			expect(list[0].itemRules[0]).toEqual({ required: true, type: 'array' })
		})

		it('rules 传单条对象时归一为数组', () => {
			const list = normalizeSchema([{ prop: 'age', type: 'number', rules: { type: 'number', message: '必须是数字' } }])
			expect(Array.isArray(list[0].itemRules)).toBe(true)
			expect(list[0].itemRules[0]).toEqual({ type: 'number', message: '必须是数字' })
		})

		it('枚举外 type 标记 invalidType，但不会被过滤', () => {
			const list = normalizeSchema([{ prop: 'x', type: 'colorPicker' as any }])
			expect(list).toHaveLength(1)
			expect(list[0].invalidType).toBe(true)
		})

		it('保留原字段的其它配置', () => {
			const list = normalizeSchema([{ prop: 'city', type: 'select', label: '城市', placeholder: '请选择', options: [{ value: 1, label: '北京' }] }])
			expect(list[0].label).toBe('城市')
			expect(list[0].placeholder).toBe('请选择')
			expect(list[0].options).toEqual([{ value: 1, label: '北京' }])
		})
	})

	describe('flattenPickerOptions', () => {
		it('展平多列', () => {
			expect(flattenPickerOptions([[{ text: '年', value: 2024 }], [{ text: '月', value: 5 }]])).toHaveLength(2)
		})

		it('递归展开 cascade 的 children', () => {
			const cols = [[{ text: '江苏', value: 'js', children: [{ text: '南京', value: 'nj' }] }]]
			const all = flattenPickerOptions(cols)
			expect(all.map((o) => o.text)).toEqual(['江苏', '南京'])
		})

		it('空输入返回空数组', () => {
			expect(flattenPickerOptions(undefined)).toEqual([])
		})
	})

	describe('getPickerDisplayText', () => {
		const cols = [[{ text: '年', value: 2024 }, { text: '月', value: 5 }]]

		it('按 value 反查 text', () => {
			expect(getPickerDisplayText(2024, cols)).toBe('年')
		})

		it('数组值用 / 拼接', () => {
			expect(getPickerDisplayText([2024, 5], cols)).toBe('年 / 月')
		})

		it('空值返回空串', () => {
			expect(getPickerDisplayText('', cols)).toBe('')
			expect(getPickerDisplayText(null, cols)).toBe('')
			expect(getPickerDisplayText(undefined, cols)).toBe('')
		})

		it('查不到时原样返回字符串形式', () => {
			expect(getPickerDisplayText(999, cols)).toBe('999')
		})

		it('cascade 树形也能按整条链路反查', () => {
			const tree = [[{ text: '江苏', value: 'js', children: [{ text: '南京', value: 'nj' }] }]]
			expect(getPickerDisplayText(['js', 'nj'], tree)).toBe('江苏 / 南京')
		})
	})

	describe('getEmptyValue', () => {
		it('按类型给出空值', () => {
			expect(getEmptyValue('input')).toBe('')
			expect(getEmptyValue('number')).toBe(0)
			expect(getEmptyValue('switch')).toBe(false)
			expect(getEmptyValue('checkbox')).toEqual([])
			expect(getEmptyValue('upload')).toEqual([])
			expect(getEmptyValue('treeSelect')).toBeNull()
		})
	})
})
