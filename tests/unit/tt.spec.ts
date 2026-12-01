import { describe, it, expect, beforeEach } from 'vitest'
import { defineComponent, h, nextTick } from 'vue'
import { mount } from '@vue/test-utils'
import i18n, { setAppLocale } from '../../locales'
import { tt, useTt, registerTextMap, TtPlugin } from '../../locales/tt'

const useLocale = (name: 'zh-CN' | 'en-US') => {
	setAppLocale(name)
}

describe('tt 原文直译', () => {
	beforeEach(() => {
		useLocale('zh-CN')
	})

	it('中文环境原样返回', () => {
		useLocale('zh-CN')
		expect(tt('提交')).toBe('提交')
	})

	it('英文环境查表返回译文', () => {
		useLocale('en-US')
		expect(tt('提交')).toBe('Submit')
		expect(tt('删除')).toBe('Delete')
	})

	it('未登记的原文回退为原文本身，不显示 key', () => {
		useLocale('en-US')
		expect(tt('这句话没有登记翻译')).toBe('这句话没有登记翻译')
	})

	it('显式指定 locale 优先于当前语言', () => {
		useLocale('zh-CN')
		expect(tt('提交', 'en-US')).toBe('Submit')
	})

	it('空字符串原样返回', () => {
		expect(tt('')).toBe('')
	})

	it('registerTextMap 运行时追加映射，保留已有条目', () => {
		registerTextMap('en-US', { '自定义': 'Custom' })
		useLocale('en-US')
		expect(tt('自定义')).toBe('Custom')
		expect(tt('提交')).toBe('Submit')
	})

	it('切换语言后模板响应式重渲染', async () => {
		useLocale('zh-CN')
		const Comp = defineComponent({
			setup() {
				const { $tt } = useTt()
				return () => h('text', $tt('提交'))
			},
		})
		const w = mount(Comp, { global: { plugins: [i18n] } })
		expect(w.text()).toBe('提交')

		useLocale('en-US')
		await nextTick()
		expect(w.text()).toBe('Submit')
	})

	it('全局属性 $tt 在模板中可用', () => {
		useLocale('en-US')
		const Comp = defineComponent({
			template: `<text>{{ $tt('提交') }}</text>`,
		})
		const w = mount(Comp, { global: { plugins: [i18n, TtPlugin as any] } })
		// globalProperties 版本非响应式，但读取当前语言是正确的
		expect(w.text()).toBe('Submit')
	})
})
