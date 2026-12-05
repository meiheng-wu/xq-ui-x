/**
 * 表单控件接入 hook：让 xq-input / xq-select 等控件感知所在 xq-form-item 的状态。
 *
 * 控件单独使用（不在 form-item 内）时所有值都是「无影响」的默认态：
 *   - error 恒 false
 *   - size / disabled 为 undefined，控件走自身 prop 默认
 *
 * ```ts
 * const { error, size, disabled, notifyChange, notifyBlur } = useFormInject()
 * const wrapperClasses = computed(() => ['xq-input__wrapper', error.value ? 'xq-input__wrapper--error' : ''])
 * const onBlur = (e) => { emit('blur', e); notifyBlur() }
 * ```
 */
import { computed, inject } from 'vue'
import type { ComputedRef } from 'vue'
import type { XqFormItemProvide, XqFormSize } from '../../components/xq-form/types'

export interface XqFormInjectResult {
	/** 是否处于错误态 */
	error: ComputedRef<boolean>
	/** 是否处于校验中 */
	validating: ComputedRef<boolean>
	/** 当前错误文案 */
	message: ComputedRef<string>
	/** 是否显示反馈图标 */
	statusIcon: ComputedRef<boolean>
	/** 继承的尺寸；undefined 表示未指定，控件走自身默认 */
	size: ComputedRef<XqFormSize | undefined>
	/** 继承的禁用态；undefined 表示 form 未设置，控件走自身 prop */
	disabled: ComputedRef<boolean | undefined>
	/** 在控件 change 处理函数里调用：按 change 触发校验 */
	notifyChange: () => void
	/** 在控件 blur 处理函数里调用：按 blur 触发校验 */
	notifyBlur: () => void
}

export function useFormInject(): XqFormInjectResult {
	const item = inject<XqFormItemProvide | null>('xqFormItem', null)
	return {
		error: computed<boolean>(() => item !== null && item.validateState.value === 'error'),
		validating: computed<boolean>(() => item !== null && item.validateState.value === 'validating'),
		message: computed<string>(() => (item === null ? '' : item.validateMessage.value)),
		statusIcon: computed<boolean>(() => item !== null && item.statusIcon.value),
		size: computed<XqFormSize | undefined>(() => {
			if (item === null) return undefined
			return item.size.value === '' ? undefined : item.size.value
		}),
		disabled: computed<boolean | undefined>(() => {
			if (item === null) return undefined
			return item.disabled.value
		}),
		notifyChange: () => {
			if (item !== null && item.validateEvent.value) item.onFieldChange()
		},
		notifyBlur: () => {
			if (item !== null && item.validateEvent.value) item.onFieldBlur()
		},
	}
}

export default useFormInject
