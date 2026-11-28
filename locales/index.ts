/**
 * 演示应用多语言（vue-i18n）。
 * 组件库内置文案有自己独立的轻量 i18n（useLocale），两者互不干扰。
 */
import { createI18n } from 'vue-i18n'
import zhCN from './langs/zh-CN'
import enUS from './langs/en-US'

export type DemoLocale = 'zh-CN' | 'en-US'

const LOCALE_KEY = 'xq-demo-locale'

const messages = {
	'zh-CN': zhCN,
	'en-US': enUS,
}

function readLocale(): DemoLocale {
	try {
		const stored = uni.getStorageSync(LOCALE_KEY)
		if (stored === 'zh-CN' || stored === 'en-US') {
			return stored
		}
	} catch (e) {
		// ignore
	}
	return 'zh-CN'
}

export function getDefaultLocale(): string {
	return readLocale() === 'en-US' ? 'en-US' : 'zh-CN'
}

const i18n = createI18n({
	legacy: false,
	locale: readLocale(),
	fallbackLocale: 'zh-CN',
	messages,
	// #ifdef WEB
	globalInjection: true,
	// #endif
})

/** 切换语言并持久化 */
export function setAppLocale(locale: DemoLocale) {
	;(i18n.global.locale as unknown as { value: string }).value = locale
	try {
		uni.setStorageSync(LOCALE_KEY, locale)
	} catch (e) {
		// ignore
	}
}

/** 当前语言 */
export function getAppLocale(): DemoLocale {
	const current = (i18n.global.locale as unknown as { value: string }).value
	return current === 'en-US' ? 'en-US' : 'zh-CN'
}

export default i18n
