/**
 * 原文直译：中文原文做 key，按当前语言查表。
 *
 * ⚠️ 定位：这是**演示应用层**给业务方用的工具，不是 xq-ui 组件库的能力。
 *    组件库内部一律使用自己的 useLocale，禁止在 uni_modules/xq-ui 里引用本文件。
 *
 * 模板用法：  <text>{{ $tt('提交') }}</text>
 * 脚本用法：  import { tt } from '@/locales/tt'
 *            tt('提交')   // zh-CN → '提交'；en-US → 'Submit'
 *
 * 命名：tt = text-translate，与 vue-i18n 自身的 $t / $i18n 区分开。
 *
 * 设计：
 *   - 中文是源语言，原文本身就是 key，不用再为每句话起英文名
 *   - 其他语言在 `langs/zh-CN.text.ts` 登记「原文 → 译文」；未登记的原文原样返回，
 *     漏翻不会显示成 key，开发期可以先把中文写上、后续再补翻译
 *   - 与组件库 xq-ui 内置文案的 i18n（useLocale）相互独立，互不干扰
 */
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import i18n from './index'
import textMap from './langs/zh-CN.text'

export type TextMap = Record<string, string>

/** 各语言的「原文 → 译文」表；中文是源语言，无需登记 */
const TEXT_MAPS: Record<string, TextMap> = {
	'en-US': textMap as TextMap,
}

/** 当前语言（从 vue-i18n 单例读取） */
export function getCurrentLocale(): string {
	const g = i18n.global.locale as unknown as { value: string }
	return g?.value ?? 'zh-CN'
}

/** 非响应式版本：任意位置可用（含 setup 之外），切换语言后需重新调用才更新 */
export function tt(source: string, locale?: string): string {
	if (!source) return source
	const lang = locale ?? getCurrentLocale()
	if (lang === 'zh-CN') return source
	const map = TEXT_MAPS[lang]
	const hit = map?.[source]
	return hit ?? source
}

/** 登记某语言的原文映射（追加合并，可运行时扩展） */
export function registerTextMap(locale: string, map: TextMap) {
	TEXT_MAPS[locale] = { ...(TEXT_MAPS[locale] || {}), ...map }
}

/**
 * 响应式版本：在 setup 中使用，切换语言时自动重新计算。
 * const { $tt } = useTt()
 * 模板里：{{ $tt('提交') }}
 */
export function useTt() {
	const { locale } = useI18n()
	const $tt = (source: string): string => {
		// 读取 locale.value 建立依赖，切换语言时模板自动重渲染
		const lang = locale.value
		return tt(source, lang)
	}
	return { $tt, locale: computed(() => locale.value) }
}

/** 挂到 app.config.globalProperties 上的 Vue 插件，使模板可直接用 $tt */
export const TtPlugin = {
	install(app: { config: { globalProperties: Record<string, unknown> } }) {
		app.config.globalProperties.$tt = (source: string): string => tt(source)
	},
}

export default tt
