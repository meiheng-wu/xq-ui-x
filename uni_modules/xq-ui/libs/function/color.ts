/**
 * 主题色名解析。
 */
import { color } from '../config/color'
import { getUnit } from '../config/config'
import type { ColorType } from '../../types/global'

/** 读取全局默认单位（与 config.ts 同一实现，这里重导出保持 `function/color` 的既有导出面） */
export { getUnit }

/** 把主题色名（primary / success / …）解析成 CSS 变量引用；其它值原样返回 */
export function resolveThemeColor(name: string): string {
	const key = name.trim() as ColorType
	if (Object.prototype.hasOwnProperty.call(color, key) && typeof (color as Record<string, string>)[key] === 'string') {
		return `var(--xq-color-${key}, ${(color as Record<string, string>)[key]})`
	}
	return name
}

/**
 * 运行时读取颜色（响应式）：主题色名 → 当前主题色板值；未知名称返回空串。
 * 与 `resolveThemeColor` 的区别：这个返回的是具体色值，适合传给 canvas / 原生组件。
 */
export function getColor(name: ColorType | string): string {
	return (color as Record<string, string>)[name] || ''
}

/** 运行时写入颜色（仅当前主题，不持久化；持久化请用 useTheme().setThemeColor） */
export function setColor(name: ColorType, value: string): void {
	;(color as Record<string, string>)[name] = value
}
