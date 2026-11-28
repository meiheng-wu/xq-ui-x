/**
 * 演示应用通用 hooks。
 */
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { getAppLocale, setAppLocale, type DemoLocale } from '../locales'

/** 多语言：t + 当前语言 + 切换语言 */
export function useLang() {
	const { t, locale } = useI18n()

	const current = computed<DemoLocale>(() => (locale.value === 'en-US' ? 'en-US' : 'zh-CN'))

	const switchLang = (name?: DemoLocale) => {
		const next: DemoLocale = name ?? (current.value === 'zh-CN' ? 'en-US' : 'zh-CN')
		setAppLocale(next)
	}

	/** 当前语言 key */
	const lang = computed<'zh' | 'en'>(() => (current.value === 'zh-CN' ? 'zh' : 'en'))

	return { t, locale: current, lang, switchLang }
}

/** 组件清单里的中英文字段取值 */
export function useTitle() {
	const { lang } = useLang()
	const getTitle = (field: 'title' | 'groupName', item: Record<string, string>): string => {
		if (lang.value === 'en') return item[`${field}En`] || item[field] || ''
		return item[field] || ''
	}
	const getDesc = (item: Record<string, string>): string => {
		return lang.value === 'en' ? item.descEn || item.desc || '' : item.desc || ''
	}
	return { getTitle, getDesc, lang }
}
