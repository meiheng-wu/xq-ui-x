import { describe, it, expect } from 'vitest'
import { nextTick, reactive } from 'vue'
import { mountXq, classesOf, flush } from '../helpers'
import XqForm from '../../uni_modules/xq-ui/components/xq-form/xq-form.uvue'
import XqFormItem from '../../uni_modules/xq-ui/components/xq-form-item/xq-form-item.uvue'
import XqInput from '../../uni_modules/xq-ui/components/xq-input/xq-input.uvue'
import XqSwitch from '../../uni_modules/xq-ui/components/xq-switch/xq-switch.uvue'
import XqNumberBox from '../../uni_modules/xq-ui/components/xq-number-box/xq-number-box.uvue'
import XqSelect from '../../uni_modules/xq-ui/components/xq-select/xq-select.uvue'
import {
	normalizeRules,
	filterRulesByTrigger,
	isEmptyValue,
	runRuleSync,
	runRulesSync,
	resolveMessage,
} from '../../uni_modules/xq-ui/components/xq-form/validator'
import {
	normalizePropPath,
	splitPropPath,
	getPropByPath,
	getValueByPath,
	setValueByPath,
} from '../../uni_modules/xq-ui/libs/function/getPropByPath'

// ---------- 纯函数层 ----------

describe('getPropByPath', () => {
	it('归一化 string | string[] 路径', () => {
		expect(normalizePropPath('a.b')).toBe('a.b')
		expect(normalizePropPath(['a', 'b', '0'])).toBe('a.b.0')
	})

	it('splitPropPath 丢弃空段', () => {
		expect(splitPropPath('a..b.')).toEqual(['a', 'b'])
	})

	it('读取嵌套路径与数组下标', () => {
		const obj = { a: { b: [{ c: 1 }] } }
		expect(getValueByPath(obj, 'a.b.0.c')).toBe(1)
		const r = getPropByPath(obj, 'a.b.0')
		expect(r.key).toBe('0')
		expect(r.reachable).toBe(true)
		expect(r.parent).toEqual([{ c: 1 }])
	})

	it('路径不可达时 reachable=false 且不抛错', () => {
		const r = getPropByPath({ a: 1 }, 'a.b.c')
		expect(r.reachable).toBe(false)
		expect(r.value).toBeUndefined()
		expect(getValueByPath(null, 'x')).toBeUndefined()
	})

	it('setValueByPath 写回已存在路径；中间不存在时按 createMissing 决定', () => {
		const obj: Record<string, any> = { a: { b: 1 } }
		expect(setValueByPath(obj, 'a.b', 2)).toBe(true)
		expect(obj.a.b).toBe(2)
		expect(setValueByPath(obj, 'x.y', 1, false)).toBe(false)
		expect(obj.x).toBeUndefined()
		expect(setValueByPath(obj, 'x.y', 1, true)).toBe(true)
		expect(obj.x.y).toBe(1)
	})
})

describe('validator: 规则归一与 trigger 过滤', () => {
	it('normalizeRules 接受单条 / 数组 / 空', () => {
		expect(normalizeRules(null)).toEqual([])
		expect(normalizeRules({ required: true })).toHaveLength(1)
		expect(normalizeRules([{ required: true }, null] as any)).toHaveLength(1)
	})

	it('未配 trigger 时 blur / change 都匹配', () => {
		expect(filterRulesByTrigger([{ required: true }], 'blur')).toHaveLength(1)
		expect(filterRulesByTrigger([{ required: true }], 'change')).toHaveLength(1)
	})

	it('trigger 精确匹配与数组匹配', () => {
		const rules = [{ min: 3, trigger: 'blur' }, { max: 9, trigger: ['blur', 'change'] }]
		expect(filterRulesByTrigger(rules, 'blur')).toHaveLength(2)
		expect(filterRulesByTrigger(rules, 'change')).toHaveLength(1)
		expect(filterRulesByTrigger(rules, '')).toHaveLength(2)
	})

	it('isEmptyValue', () => {
		expect(isEmptyValue(null)).toBe(true)
		expect(isEmptyValue(undefined)).toBe(true)
		expect(isEmptyValue('')).toBe(true)
		expect(isEmptyValue([])).toBe(true)
		expect(isEmptyValue(' ')).toBe(false)
		expect(isEmptyValue(0)).toBe(false)
		expect(isEmptyValue(false)).toBe(false)
	})
})

describe('validator: 内置规则', () => {
	const label = '用户名'

	it('required：空值报错，非空通过；非 required 规则遇空值直接通过', () => {
		expect(runRuleSync({ required: true, message: '必填' }, '', label, undefined)).toBe('必填')
		expect(runRuleSync({ required: true }, 'abc', label, undefined)).toBe('')
		expect(runRuleSync({ min: 5 }, '', label, undefined)).toBe('')
	})

	it('内置文案走 i18n 并带 label 插值', () => {
		const msg = resolveMessage({ required: true }, label)
		expect(msg).toContain(label)
		expect(msg).not.toBe('')
	})

	it('message 支持 {label} {min} {max} {len} 占位', () => {
		expect(runRuleSync({ min: 3, message: '{label}至少{min}位' }, 'a', label, undefined)).toBe('用户名至少3位')
	})

	it('len / min / max：字符串按长度', () => {
		expect(runRuleSync({ len: 3, message: 'x' }, 'ab', label, undefined)).toBe('x')
		expect(runRuleSync({ len: 3, message: 'x' }, 'abc', label, undefined)).toBe('')
		expect(runRuleSync({ min: 2, max: 4, message: 'x' }, 'a', label, undefined)).toBe('x')
		expect(runRuleSync({ min: 2, max: 4, message: 'x' }, 'abcd', label, undefined)).toBe('')
	})

	it('len / min / max：数组按个数（需显式 type: array，与 async-validator 一致）', () => {
		expect(runRuleSync({ type: 'array', min: 2, message: 'x' }, ['a'], label, undefined)).toBe('x')
		expect(runRuleSync({ type: 'array', min: 2, message: 'x' }, ['a', 'b'], label, undefined)).toBe('')
		// 未声明 type 时默认 string，数组会被类型校验拦下
		expect(runRuleSync({ min: 2, message: 'x' }, ['a', 'b'], label, undefined)).toBe('x')
	})

	it('min / max：数值型比大小', () => {
		expect(runRuleSync({ type: 'number', min: 10, message: 'x' }, 5, label, undefined)).toBe('x')
		expect(runRuleSync({ type: 'number', max: 100, message: 'x' }, 5, label, undefined)).toBe('')
	})

	it('pattern：字符串正则；非法正则不抛错', () => {
		expect(runRuleSync({ pattern: '^1[3-9]\\d{9}$', message: 'x' }, '12345', label, undefined)).toBe('x')
		expect(runRuleSync({ pattern: '^1[3-9]\\d{9}$', message: 'x' }, '13800138000', label, undefined)).toBe('')
		expect(runRuleSync({ pattern: '([unclosed', message: 'x' }, 'abc', label, undefined)).toBe('')
	})

	it('enum', () => {
		expect(runRuleSync({ enum: ['a', 'b'], message: 'x' }, 'c', label, undefined)).toBe('x')
		expect(runRuleSync({ enum: ['a', 'b'], message: 'x' }, 'a', label, undefined)).toBe('')
	})

	it('whitespace：string 纯空白视为非法', () => {
		expect(runRuleSync({ whitespace: true, message: 'x' }, '   ', label, undefined)).toBe('x')
		expect(runRuleSync({ whitespace: true, message: 'x' }, ' a ', label, undefined)).toBe('')
	})

	it('type 内置类型', () => {
		expect(runRuleSync({ type: 'number', message: 'x' }, '12', label, undefined)).toBe('x')
		expect(runRuleSync({ type: 'number', message: 'x' }, 12, label, undefined)).toBe('')
		expect(runRuleSync({ type: 'integer', message: 'x' }, 1.5, label, undefined)).toBe('x')
		expect(runRuleSync({ type: 'integer', message: 'x' }, 2, label, undefined)).toBe('')
		expect(runRuleSync({ type: 'email', message: 'x' }, 'a@b', label, undefined)).toBe('x')
		expect(runRuleSync({ type: 'email', message: 'x' }, 'a@b.com', label, undefined)).toBe('')
		expect(runRuleSync({ type: 'url', message: 'x' }, 'not url', label, undefined)).toBe('x')
		expect(runRuleSync({ type: 'url', message: 'x' }, 'https://a.com', label, undefined)).toBe('')
		expect(runRuleSync({ type: 'array', message: 'x' }, 'a', label, undefined)).toBe('x')
		expect(runRuleSync({ type: 'boolean', message: 'x' }, 'true', label, undefined)).toBe('x')
		expect(runRuleSync({ type: 'hex', message: 'x' }, '#fff', label, undefined)).toBe('')
		expect(runRuleSync({ type: 'hex', message: 'x' }, '#zzz', label, undefined)).toBe('x')
	})

	it('validator 回调形态：callback(Error) / callback(string) / callback()', () => {
		expect(
			runRuleSync({ validator: (_r: any, _v: any, cb: any) => cb(new Error('错了')) }, 'a', label, undefined),
		).toBe('错了')
		expect(runRuleSync({ validator: (_r: any, _v: any, cb: any) => cb('字符串错') }, 'a', label, undefined)).toBe('字符串错')
		expect(runRuleSync({ validator: (_r: any, _v: any, cb: any) => cb() }, 'a', label, undefined)).toBe('')
	})

	it('validator 抛异常按错误处理', () => {
		expect(
			runRuleSync(
				{ validator: () => { throw new Error('boom') } },
				'a',
				label,
				undefined,
			),
		).toBe('boom')
	})

	it('旧版「同步返回 string」的 validator 不再兼容（统一回调形态）', () => {
		// (v) => string 形态被当作回调形态调用：首参收到的是 rule，不会被当作结果
		const legacy = ((v: any) => (v === 'ok' ? '' : '不对')) as any
		expect(runRuleSync({ validator: legacy }, 'ok', label, undefined)).toBe('')
	})

	it('有 validator 时跳过内置校验（async-validator 语义）', () => {
		expect(runRuleSync({ type: 'number', validator: (_r: any, _v: any, cb: any) => cb() }, 'abc', label, undefined)).toBe('')
	})

	it('runRulesSync 首错即停', () => {
		expect(
			runRulesSync(
				[
					{ required: true, message: 'A' },
					{ min: 5, message: 'B' },
				],
				'',
				label,
				undefined,
			),
		).toBe('A')
		expect(
			runRulesSync(
				[
					{ min: 5, message: 'B' },
					{ max: 2, message: 'C' },
				],
				'abc',
				label,
				undefined,
			),
		).toBe('B')
	})

	it('first=false 时跑完全部并返回第一条错误', () => {
		let hits = 0
		const rules = [
			{ min: 5, message: 'B', first: false },
			{
				first: false,
				validator: (_r: any, _v: any, cb: any) => {
					hits += 1
					cb()
				},
			},
		]
		expect(runRulesSync(rules, 'abc', label, undefined)).toBe('B')
		expect(hits).toBe(1)
	})
})

// ---------- 组件层 ----------

const FormHost = {
	components: { XqForm, XqFormItem, XqInput },
	template: `
		<xq-form ref="formRef" :model="model" v-bind="$attrs">
			<xq-form-item v-for="f in fields" :key="f.prop" :prop="f.prop" :label="f.label" :rules="f.rules">
				<xq-input :model-value="model[f.prop]" @update:model-value="model[f.prop] = $event" />
			</xq-form-item>
		</xq-form>
	`,
	setup() {
		const model = reactive<Record<string, any>>({ name: '', age: '' })
		const fields = [
			{ prop: 'name', label: '姓名', rules: [{ required: true, message: '请输入姓名' }] },
			{ prop: 'age', label: '年龄', rules: [{ type: 'number', message: '年龄必须是数字' }] },
		]
		return { model, fields }
	},
}

const mountHost = (attrs: Record<string, any> = {}) => mountXq(FormHost as any, { attrs })

describe('xq-form / xq-form-item 组件', () => {
	it('挂载后 item 注册到 form，fields 可访问', async () => {
		const w = mountHost()
		await nextTick()
		const formRef = (w.vm as any).$refs.formRef
		expect(formRef.fields.length).toBe(2)
		expect(formRef.getField('name')).not.toBeNull()
		expect(formRef.getField('nope')).toBeNull()
	})

	it('required 自动从规则推导星号；hideRequiredAsterisk 隐藏', async () => {
		const w = mountHost()
		await nextTick()
		expect(w.findAll('.xq-form-item__star').length).toBe(1)
		const w2 = mountHost({ hideRequiredAsterisk: true })
		await nextTick()
		expect(w2.findAll('.xq-form-item__star').length).toBe(0)
	})

	it('labelPosition 默认 right；form 级与 item 级覆盖', async () => {
		const w = mountHost()
		await nextTick()
		expect(w.find('.xq-form-item').classes()).toContain('xq-form-item--right')
		const w2 = mountHost({ labelPosition: 'top' })
		await nextTick()
		expect(w2.find('.xq-form-item').classes()).toContain('xq-form-item--top')
	})

	it('labelWidth 数字按 px 下发；auto 不设宽', async () => {
		const w = mountHost({ labelWidth: 100 })
		await nextTick()
		expect(w.find('.xq-form-item__label').attributes('style') ?? '').toContain('width: 100px')
		const w2 = mountHost({ labelWidth: 'auto' })
		await nextTick()
		expect(w2.find('.xq-form-item__label').attributes('style') ?? '').not.toContain('width')
	})

	it('labelSuffix 追加到标签后', async () => {
		const w = mountHost({ labelSuffix: '：' })
		await nextTick()
		expect(w.find('.xq-form-item__label-text').text()).toBe('姓名：')
	})

	it('validate() 返回 Promise，收集错误列表并通过 validate 事件派发', async () => {
		const w = mountHost()
		await nextTick()
		const formRef = (w.vm as any).$refs.formRef
		let cbValid: boolean | null = null
		const valid = await formRef.validate((v: boolean, errs: any[]) => {
			cbValid = v
			if (!v) expect(errs.map((e: any) => e.prop)).toEqual(['name'])
		})
		expect(valid).toBe(false)
		expect(cbValid).toBe(false)
		const events = w.findComponent(XqForm).emitted('validate') ?? []
		expect(events.some((e: any[]) => e[0] === 'name' && e[1] === false)).toBe(true)
		expect(w.find('.xq-form-item__message-text').text()).toBe('请输入姓名')
	})

	it('校验通过时 resolve(true)，状态 success 且无错误文案', async () => {
		const w = mountHost()
		await nextTick()
		const vm = w.vm as any
		vm.model.name = 'Tom'
		await nextTick()
		const formRef = vm.$refs.formRef
		expect(await formRef.validate()).toBe(true)
		expect(w.find('.xq-form-item__message').exists()).toBe(false)
	})

	it('validateField 支持单个与数组', async () => {
		const w = mountHost()
		await nextTick()
		const formRef = (w.vm as any).$refs.formRef
		expect(await formRef.validateField('name')).toBe(false)
		expect(await formRef.validateField(['age'])).toBe(true)
		;(w.vm as any).model.age = 'abc'
		await nextTick()
		expect(await formRef.validateField(['name', 'age'])).toBe(false)
	})

	it('resetFields 把值写回挂载时的初始快照并清除校验结果', async () => {
		const w = mountHost()
		await nextTick()
		const vm = w.vm as any
		const formRef = vm.$refs.formRef
		// 挂载时 name 为空 → 改成 Tom → 校验通过 → 再改 Jerry
		vm.model.name = 'Tom'
		await nextTick()
		expect(await formRef.validate()).toBe(true)
		vm.model.name = 'Jerry'
		await nextTick()
		formRef.resetFields()
		await nextTick()
		// 重置为初始值（挂载时的空串），而不是「上次校验通过时的值」
		expect(vm.model.name).toBe('')
		expect(w.find('.xq-form-item__message').exists()).toBe(false)
	})

	it('clearValidate 清除错误；指定 prop 时只清该字段', async () => {
		const w = mountHost()
		await nextTick()
		const formRef = (w.vm as any).$refs.formRef
		await formRef.validate()
		expect(w.findAll('.xq-form-item__message').length).toBe(1)
		formRef.clearValidate('name')
		await nextTick()
		expect(w.findAll('.xq-form-item__message').length).toBe(0)
	})

	it('item 的 error prop 直接置错；validateStatus 手动控制状态', async () => {
		const w = mountXq(XqFormItem, {
			props: { label: 'X', error: '外部错误' },
		})
		expect(w.find('.xq-form-item__message-text').text()).toBe('外部错误')
		const w2 = mountXq(XqFormItem, {
			props: { label: 'X', validateStatus: 'error' },
		})
		expect((w2.vm as any).validateState).toBe('error')
	})

	it('item 的 rules 与 form.rules 合并（item 在前）', async () => {
		const Host = {
			components: { XqForm, XqFormItem },
			template: `<xq-form ref="f" :model="m" :rules="formRules"><xq-form-item prop="a" label="A" :rules="itemRules" /></xq-form>`,
			setup() {
				return {
					m: reactive({ a: '' }),
					formRules: { a: [{ min: 3, message: 'FORM' }] },
					itemRules: [{ required: true, message: 'ITEM' }],
				}
			},
		}
		const w = mountXq(Host as any)
		await nextTick()
		expect(await (w.vm as any).$refs.f.validate()).toBe(false)
		expect(w.find('.xq-form-item__message-text').text()).toBe('ITEM')
	})

	it('嵌套 prop 路径 a.b.0 取值与重置', async () => {
		const Host = {
			components: { XqForm, XqFormItem },
			template: `<xq-form ref="f" :model="m"><xq-form-item prop="u.list.0" label="X" :rules="[{ required: true, message: 'R' }]" /></xq-form>`,
			setup() {
				return { m: reactive({ u: { list: ['init'] } }) }
			},
		}
		const w = mountXq(Host as any)
		await nextTick()
		const vm = w.vm as any
		vm.m.u.list[0] = ''
		await nextTick()
		expect(await vm.$refs.f.validate()).toBe(false)
		vm.$refs.f.resetFields()
		expect(vm.m.u.list[0]).toBe('init')
	})

	it('异步 validator：validate() 等待后 resolve', async () => {
		const Host = {
			components: { XqForm, XqFormItem },
			template: `<xq-form ref="f" :model="m" :rules="r"><xq-form-item prop="a" label="A" /></xq-form>`,
			setup() {
				return {
					m: reactive({ a: 'x' }),
					r: {
						a: [
							{
								validator: (_rule: any, _v: any, cb: any) => {
									setTimeout(() => cb(new Error('异步错')), 10)
								},
							},
						],
					},
				}
			},
		}
		const w = mountXq(Host as any)
		await nextTick()
		const vm = w.vm as any
		const p = vm.$refs.f.validate()
		expect(vm.$refs.f.getField('a').validateState).toBe('validating')
		expect(await p).toBe(false)
		expect(w.find('.xq-form-item__message-text').text()).toBe('异步错')
	})

	it('blur / change 触发：trigger 过滤生效', async () => {
		const Host = {
			components: { XqForm, XqFormItem, XqInput },
			template: `<xq-form :model="m" :rules="r"><xq-form-item prop="a" label="A"><xq-input v-model="m.a" /></xq-form-item></xq-form>`,
			setup() {
				return {
					m: reactive({ a: '' }),
					r: { a: [{ required: true, message: 'R', trigger: 'blur' }] },
				}
			},
		}
		const w = mountXq(Host as any)
		await nextTick()
		const input = w.find('.xq-input__inner')
		// change 不触发 blur 规则
		await input.trigger('input', { detail: { value: 'x' } })
		await input.trigger('blur', { detail: { value: 'x' } })
		await flush()
		expect(w.find('.xq-form-item__message').exists()).toBe(false)
		// 置空后 blur → 报错
		;(w.vm as any).m.a = ''
		await nextTick()
		await input.trigger('blur', { detail: { value: '' } })
		await flush()
		expect(w.find('.xq-form-item__message-text').text()).toBe('R')
	})

	it('showMessage=false / inlineMessage 行内展示', async () => {
		const w = mountHost({ showMessage: false })
		await nextTick()
		const formRef = (w.vm as any).$refs.formRef
		await formRef.validate()
		expect(w.find('.xq-form-item__message').exists()).toBe(false)
		const w2 = mountHost({ inlineMessage: true })
		await nextTick()
		await (w2.vm as any).$refs.formRef.validate()
		expect(classesOf(w2.find('.xq-form-item__message').element)).toContain('xq-form-item__message--inline')
	})

	it('inline 模式追加修饰类', async () => {
		const w = mountHost({ inline: true })
		await nextTick()
		expect(w.find('.xq-form').classes()).toContain('xq-form--inline')
		expect(w.find('.xq-form-item').classes()).toContain('xq-form-item--inline')
	})

	it('size / disabled 下发给控件（通过 inject）', async () => {
		const Host = {
			components: { XqForm, XqFormItem, XqInput },
			template: `<xq-form :model="m" size="small" disabled><xq-form-item prop="a" label="A"><xq-input v-model="m.a" /></xq-form-item></xq-form>`,
			setup() {
				return { m: reactive({ a: '' }) }
			},
		}
		const w = mountXq(Host as any)
		expect(w.find('.xq-input').classes()).toContain('xq-input--small')
		expect(classesOf(w.find('.xq-input__wrapper').element)).toContain('xq-input__wrapper--disabled')
	})

	it('setInitialValues 后 resetFields 写回新初始值', async () => {
		const w = mountHost()
		await nextTick()
		const vm = w.vm as any
		vm.$refs.formRef.setInitialValues({ name: 'Seed' })
		vm.model.name = 'Changed'
		await nextTick()
		vm.$refs.formRef.resetFields()
		await nextTick()
		expect(vm.model.name).toBe('Seed')
	})
})

// ---------- 控件接入：单独使用零影响 + 放入 form 时生效 ----------

describe('表单控件接入 form', () => {
	it('控件单独使用（无 form）时不带 error 类、不被禁用、尺寸走自身默认', () => {
		const input = mountXq(XqInput, { props: { modelValue: '' } })
		expect(classesOf(input.find('.xq-input__wrapper').element)).not.toContain('xq-input__wrapper--error')
		expect(classesOf(input.find('.xq-input__wrapper').element)).not.toContain('xq-input__wrapper--disabled')
		expect(input.find('.xq-input').classes()).toContain('xq-input--normal')
	})

	it('校验失败后控件 wrapper 出现 --error 类；修正后清除', async () => {
		const Host = {
			components: { XqForm, XqFormItem, XqInput },
			template: `<xq-form ref="f" :model="m" :rules="r"><xq-form-item prop="a" label="A"><xq-input v-model="m.a" /></xq-form-item></xq-form>`,
			setup() {
				return { m: reactive({ a: '' }), r: { a: [{ required: true, message: 'R' }] } }
			},
		}
		const w = mountXq(Host as any)
		await nextTick()
		await (w.vm as any).$refs.f.validate()
		expect(classesOf(w.find('.xq-input__wrapper').element)).toContain('xq-input__wrapper--error')
		;(w.vm as any).m.a = 'ok'
		await nextTick()
		// change 触发校验通过后清除错误态
		await w.find('.xq-input__inner').trigger('blur', { detail: { value: 'ok' } })
		await flush()
		expect(classesOf(w.find('.xq-input__wrapper').element)).not.toContain('xq-input__wrapper--error')
	})

	it('select / number-box / switch 等控件继承 form 的 size 与 disabled', async () => {
		const Host = {
			components: { XqForm, XqFormItem, XqSwitch, XqNumberBox, XqSelect },
			template: `
				<xq-form :model="m" size="large" disabled>
					<xq-form-item prop="s" label="S"><xq-switch v-model="m.s" /></xq-form-item>
					<xq-form-item prop="n" label="N"><xq-number-box v-model="m.n" /></xq-form-item>
					<xq-form-item prop="sel" label="Sel"><xq-select v-model="m.sel" :options="opts" /></xq-form-item>
				</xq-form>`,
			setup() {
				return {
					m: reactive({ s: false, n: 1, sel: '' }),
					opts: [{ label: 'A', value: 'a' }],
				}
			},
		}
		const w = mountXq(Host as any)
		await nextTick()
		expect(w.find('.xq-switch__track').classes()).toContain('xq-switch__track--large')
		expect(w.find('.xq-switch__track').classes()).toContain('xq-switch__track--disabled')
		expect(w.find('.xq-number-box').classes()).toContain('xq-number-box--large')
		expect(w.find('.xq-number-box').classes()).toContain('xq-number-box--disabled')
		expect(w.find('.xq-select__trigger').classes()).toContain('xq-select__trigger--large')
		expect(w.find('.xq-select').classes()).toContain('xq-select--disabled')
	})

	it('控件显式设置的 size / disabled 优先于 form 继承', async () => {
		const Host = {
			components: { XqForm, XqFormItem, XqInput },
			template: `<xq-form :model="m" size="large"><xq-form-item prop="a" label="A"><xq-input v-model="m.a" size="small" /></xq-form-item></xq-form>`,
			setup() {
				return { m: reactive({ a: '' }) }
			},
		}
		const w = mountXq(Host as any)
		expect(w.find('.xq-input').classes()).toContain('xq-input--small')
	})

	it('item 的 validateEvent=false 时控件 change/blur 不触发校验', async () => {
		const Host = {
			components: { XqForm, XqFormItem, XqInput },
			template: `<xq-form :model="m" :rules="r"><xq-form-item prop="a" label="A" :validate-event="false"><xq-input v-model="m.a" /></xq-form-item></xq-form>`,
			setup() {
				return { m: reactive({ a: '' }), r: { a: [{ required: true, message: 'R' }] } }
			},
		}
		const w = mountXq(Host as any)
		await nextTick()
		await w.find('.xq-input__inner').trigger('blur', { detail: { value: '' } })
		await flush()
		expect(w.find('.xq-form-item__message').exists()).toBe(false)
	})
})
