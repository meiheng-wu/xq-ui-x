import { describe, it, expect } from 'vitest'
import { nextTick, reactive } from 'vue'
import { mountXq } from '../helpers'
import XqForm from '../../uni_modules/xq-ui/components/xq-form/xq-form.uvue'
import XqFormItem from '../../uni_modules/xq-ui/components/xq-form-item/xq-form-item.uvue'
import XqFormRender from '../../uni_modules/xq-ui/components/xq-form-render/xq-form-render.uvue'
import XqFormControl from '../../uni_modules/xq-ui/components/xq-form-control/xq-form-control.uvue'
import XqInput from '../../uni_modules/xq-ui/components/xq-input/xq-input.uvue'
import XqTextarea from '../../uni_modules/xq-ui/components/xq-textarea/xq-textarea.uvue'
import XqSearch from '../../uni_modules/xq-ui/components/xq-search/xq-search.uvue'
import XqInputOtp from '../../uni_modules/xq-ui/components/xq-input-otp/xq-input-otp.uvue'
import XqNumberBox from '../../uni_modules/xq-ui/components/xq-number-box/xq-number-box.uvue'
import XqSlider from '../../uni_modules/xq-ui/components/xq-slider/xq-slider.uvue'
import XqRate from '../../uni_modules/xq-ui/components/xq-rate/xq-rate.uvue'
import XqSwitch from '../../uni_modules/xq-ui/components/xq-switch/xq-switch.uvue'
import XqSelect from '../../uni_modules/xq-ui/components/xq-select/xq-select.uvue'
import XqRadioGroup from '../../uni_modules/xq-ui/components/xq-radio-group/xq-radio-group.uvue'
import XqRadio from '../../uni_modules/xq-ui/components/xq-radio/xq-radio.uvue'
import XqCheckboxGroup from '../../uni_modules/xq-ui/components/xq-checkbox-group/xq-checkbox-group.uvue'
import XqCheckbox from '../../uni_modules/xq-ui/components/xq-checkbox/xq-checkbox.uvue'
import XqTreeSelect from '../../uni_modules/xq-ui/components/xq-tree-select/xq-tree-select.uvue'
import XqDatePicker from '../../uni_modules/xq-ui/components/xq-date-picker/xq-date-picker.uvue'
import XqTimePicker from '../../uni_modules/xq-ui/components/xq-time-picker/xq-time-picker.uvue'
import XqCalendar from '../../uni_modules/xq-ui/components/xq-calendar/xq-calendar.uvue'
import XqPicker from '../../uni_modules/xq-ui/components/xq-picker/xq-picker.uvue'
import XqUpload from '../../uni_modules/xq-ui/components/xq-upload/xq-upload.uvue'

/**
 * 模板里出现过的全部组件都要注册：Vue 编译器会解析 v-if 未命中分支的标签，
 * 未注册会刷 "Failed to resolve component" 警告（不影响断言，但会淹没真正的错误）。
 */
const DEPS: Record<string, unknown> = {
	'xq-form-render': XqFormRender,
	'xq-form': XqForm,
	'xq-form-item': XqFormItem,
	'xq-form-control': XqFormControl,
	'xq-input': XqInput,
	'xq-textarea': XqTextarea,
	'xq-search': XqSearch,
	'xq-input-otp': XqInputOtp,
	'xq-number-box': XqNumberBox,
	'xq-slider': XqSlider,
	'xq-rate': XqRate,
	'xq-switch': XqSwitch,
	'xq-select': XqSelect,
	'xq-radio-group': XqRadioGroup,
	'xq-radio': XqRadio,
	'xq-checkbox-group': XqCheckboxGroup,
	'xq-checkbox': XqCheckbox,
	'xq-tree-select': XqTreeSelect,
	'xq-date-picker': XqDatePicker,
	'xq-time-picker': XqTimePicker,
	'xq-calendar': XqCalendar,
	'xq-picker': XqPicker,
	'xq-upload': XqUpload,
	// xq-icon 已在 tests/helpers.ts 的公共注册表里，这里不重复注册
}

/**
 * 单测环境没有 easycom，子组件需要在应用级全局注册：
 * `global.components` 只作用于宿主模板，解析不到 SFC 内部（xq-form-render 里）
 * 直接写的 <xq-form> / <xq-form-item> / <xq-form-control>，所以用插件方式 app.component。
 */
const depsPlugin = {
	install(app: any) {
		Object.keys(DEPS).forEach((name) => {
			app.component(name, DEPS[name])
		})
	},
}

const mountRender = (Host: any) => mountXq(Host, { global: { plugins: [depsPlugin] } } as any)

describe('xq-form-render / 集成', () => {
	it('按 schema 顺序渲染表单项，label 与必填星号正确', async () => {
		const Host = {
			template: `<xq-form-render :schema="s" :model="m" />`,
			setup() {
				return {
					m: reactive({ name: '', age: 1 }),
					s: [
						{ prop: 'name', label: '姓名', type: 'input', required: true },
						{ prop: 'age', label: '年龄', type: 'number' },
					],
				}
			},
		}
		const w = mountRender(Host)
		await nextTick()
		const items = w.findAll('.xq-form-item')
		expect(items).toHaveLength(2)
		expect(items[0].find('.xq-form-item__label-text').text()).toBe('姓名')
		expect(items[1].find('.xq-form-item__label-text').text()).toBe('年龄')
		expect(items[0].find('.xq-form-item__star').exists()).toBe(true)
		expect(items[1].find('.xq-form-item__star').exists()).toBe(false)
		w.unmount()
	})

	it('visible=false 的字段不渲染；枚举外 type 出诊断占位', async () => {
		const Host = {
			template: `<xq-form-render :schema="s" :model="m" />`,
			setup() {
				return {
					m: reactive({ a: '', b: '', x: '' }),
					s: [
						{ prop: 'a', label: 'A', type: 'input' },
						{ prop: 'b', label: 'B', type: 'input', visible: false },
						{ prop: 'x', label: 'X', type: 'colorPicker' },
					],
				}
			},
		}
		const w = mountRender(Host)
		await nextTick()
		expect(w.findAll('.xq-form-item')).toHaveLength(2)
		expect(w.find('.xq-form-control__invalid-text').text()).toBe('未知的控件类型：colorPicker')
		w.unmount()
	})

	it('空值提交校验失败并显示错误文案；改值后写回 model、校验通过并派发 change', async () => {
		const Host = {
			template: `<xq-form-render ref="r" :schema="s" :model="m" @change="onChange" />`,
			setup() {
				const log: string[] = []
				return {
					m: reactive({ name: '' }),
					log,
					s: [{ prop: 'name', label: '姓名', type: 'input', required: true, requiredMessage: '请输入姓名' }],
					onChange: (p: { prop: string; value: any }) => {
						log.push(`${p.prop}=${p.value}`)
					},
				}
			},
		}
		const w = mountRender(Host)
		await nextTick()
		const r = (w.vm as any).$refs.r

		expect(await r.validate()).toBe(false)
		expect(w.find('.xq-form-item__message-text').text()).toBe('请输入姓名')

		w.findComponent(XqInput).vm.$emit('update:modelValue', 'Tom')
		await nextTick()
		expect((w.vm as any).m.name).toBe('Tom')
		expect((w.vm as any).log).toEqual(['name=Tom'])
		expect(await r.validate()).toBe(true)
		w.unmount()
	})

	it('#control 插槽的 setValue 回写并派发 change', async () => {
		const Host = {
			template: `<xq-form-render :schema="s" :model="m" @change="onChange">
				<template #control="{ value, setValue }">
					<xq-input :model-value="value" @update:model-value="setValue($event)" />
				</template>
			</xq-form-render>`,
			setup() {
				const log: string[] = []
				return {
					m: reactive({ code: '' }),
					log,
					s: [{ prop: 'code', label: '验证码', type: 'slot' }],
					onChange: (p: { prop: string; value: any }) => {
						log.push(`${p.prop}=${p.value}`)
					},
				}
			},
		}
		const w = mountRender(Host)
		await nextTick()
		expect(w.findComponent(XqFormControl).exists()).toBe(false)
		w.findComponent(XqInput).vm.$emit('update:modelValue', '1234')
		await nextTick()
		expect((w.vm as any).m.code).toBe('1234')
		expect((w.vm as any).log).toEqual(['code=1234'])
		w.unmount()
	})

	it('upload 的 required 按数组长度校验；resetFields 后恢复初始值', async () => {
		const Host = {
			template: `<xq-form-render ref="r" :schema="s" :model="m" />`,
			setup() {
				return {
					m: reactive({ files: [] as any[] }),
					s: [{ prop: 'files', label: '附件', type: 'upload', required: true, requiredMessage: '请上传附件' }],
				}
			},
		}
		const w = mountRender(Host)
		await nextTick()
		const r = (w.vm as any).$refs.r
		expect(await r.validate()).toBe(false)
		expect(w.find('.xq-form-item__message-text').text()).toBe('请上传附件')

		w.findComponent(XqUpload).vm.$emit('update:fileList', [{ url: 'a.png' }])
		await nextTick()
		expect((w.vm as any).m.files).toEqual([{ url: 'a.png' }])
		expect(await r.validate()).toBe(true)

		r.resetFields()
		await nextTick()
		expect((w.vm as any).m.files).toEqual([])
		w.unmount()
	})
})
