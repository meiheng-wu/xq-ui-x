/**
 * 响应式颜色对象：运行时跟随当前主题 + 暗黑模式更新。
 * 用法：`color.primary`（模板里直接用）、`$xq.color.primary`。
 */
import { reactive } from 'vue'
import { lightPalette, type XqThemeColor } from './theme-tokens'

export const color = reactive<XqThemeColor>({ ...lightPalette })

export default color
