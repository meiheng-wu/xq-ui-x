/**
 * 响应式颜色 composable。
 *
 * ```ts
 * const { color, getColor } = useColor()
 * color.primary           // 响应式，可直接在模板用
 * getColor('primary').value
 * ```
 */
import { computed, type ComputedRef } from 'vue'
import type { ColorType } from '../../types/global'
import configProvider from '../util/config-provider'

export function useColor() {
	const currentTheme = configProvider.currentThemeRef
	const isDarkRef = configProvider.isDarkRef

	const color = computed(() => {
		const theme = currentTheme.value
		if (!theme) return {} as Record<ColorType, string>
		const isDark = isDarkRef.value
		const palette = isDark && theme.darkColor && Object.keys(theme.darkColor).length ? theme.darkColor : theme.color || {}
		return palette as Record<ColorType, string>
	})

	const getColor = (name: ColorType): ComputedRef<string> => {
		return computed(() => color.value[name] || '')
	}

	return { color, getColor }
}

export default useColor
