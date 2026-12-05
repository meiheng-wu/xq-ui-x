/**
 * 内置文案 composable（组件库自身的 i18n，与演示应用的 vue-i18n 独立）。
 *
 * ```ts
 * const { t, currentLocale, setLocale } = useLocale('xqModal')
 * t('confirmText')   // → '确认'
 * ```
 *
 * 键名是强类型的：命名空间与键均由内置 zh-CN 语言包推导（`XqLocaleNamespace` / `XqLocaleKey`），
 * 拼错会在编辑器直接报红；业务方通过 `initLocales` 注入的自定义分组仍可正常调用（key 兼容 `string`）。
 */
import configProvider from '../util/config-provider'
import type { XqLocale, XqLocaleKey, XqLocaleNamespace, XqLocaleSchema } from '../../types/global'

/** 命名空间下的键名（`useLocale('xqModal')` 后 `t('confirmText')` 的合法取值） */
export type XqLocaleNsKey<NS extends XqLocaleNamespace> = keyof XqLocaleSchema[NS] & string

/**
 * 兼容任意 key 的写法：内置键优先提示，同时不阻止业务自定义键。
 * 技巧：`X & string` 在字面量上等价于 X，但保留 string 的基础类型以兼容任意字符串。
 */
type LooseKey<K> = K & string

/** 翻译插值参数：数组（`{0}`）或对象（`{name}`） */
export type XqTReplacements = unknown[] | Record<string, unknown>

/** 初始化内置文案（可选覆盖、默认语言、是否强制） */
export function initLocales(locales?: XqLocale[], defaultLocaleName?: string, isForce?: boolean) {
	configProvider.initLocales(locales, defaultLocaleName, isForce)
}

/** 翻译（无命名空间版本，可在任意位置使用）：key 为完整路径，如 `t('xqModal.confirmText')` */
export function t(key: LooseKey<XqLocaleKey>, replacements?: XqTReplacements): string {
	return configProvider.t(key, replacements)
}

/** 切换内置文案语言并持久化 */
export function setLocale(name: string) {
	configProvider.setLocale(name)
}

/**
 * 带命名空间的翻译函数。
 * `useLocale('xqModal')` 返回的 `t` 只接受 `xqModal` 下的键（强类型提示），
 * 第三个参数可指定语言（如 `'en-US'`）读取其它语言的文案。
 */
export type XqNamespacedT<NS extends XqLocaleNamespace> = (
	key: LooseKey<XqLocaleNsKey<NS>>,
	replacements?: XqTReplacements,
	localeName?: string,
) => string

export function useLocale<NS extends XqLocaleNamespace>(namespace?: NS) {
	const createTranslate = (ns?: string): XqNamespacedT<XqLocaleNamespace> => {
		return (key: string, replacements?: XqTReplacements, localeName?: string): string => {
			const fullKey = ns ? `${ns}.${key}` : key
			return configProvider.t(fullKey, replacements, localeName)
		}
	}

	return {
		currentLocale: configProvider.currentLocaleRef,
		locales: configProvider.localesRef,
		t: createTranslate(namespace) as XqNamespacedT<NS>,
		setLocale: (name: string) => configProvider.setLocale(name),
		getLocales: (): XqLocale[] => configProvider.getLocales(),
		getCurrentLocale: (): XqLocale | null => configProvider.getCurrentLocale(),
		initLocales: (locales?: XqLocale[], defaultLocaleName?: string, isForce?: boolean) =>
			configProvider.initLocales(locales, defaultLocaleName, isForce),
	}
}

export default useLocale
