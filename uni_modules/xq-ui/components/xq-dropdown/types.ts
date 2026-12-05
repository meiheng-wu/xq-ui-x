/**
 * 下拉菜单类型定义。
 */
import type { ComputedRef } from 'vue'

/** 菜单按钮尺寸 */
export type XqDropdownSize = 'large' | 'default' | 'small'

/** 菜单按钮类型（同 Button） */
export type XqDropdownType = 'primary' | 'success' | 'warning' | 'danger' | 'info'

/** 菜单弹出位置 */
export type XqDropdownPlacement = 'bottom' | 'bottom-start' | 'bottom-end' | 'top' | 'top-start' | 'top-end'

/** 触发下拉的行为 */
export type XqDropdownTrigger = 'hover' | 'click' | 'contextmenu'

/** 菜单主题 */
export type XqDropdownEffect = 'light' | 'dark'

/** 派发到 command 回调的指令参数 */
export type XqDropdownCommand = string | number | Record<string, unknown>

/** 菜单项注册到容器的信息 */
export interface XqDropdownItemInfo {
	/** 指令参数 */
	command: XqDropdownCommand
	/** 是否禁用 */
	disabled: boolean
	/** 是否显示分隔线 */
	divided: boolean
}

/** xq-dropdown 向菜单项注入的上下文 */
export interface XqDropdownProvide {
	/** 菜单项被点击：派发 command 并按 hide-on-click 收起 */
	handleItemClick: (item: XqDropdownItemInfo) => void
	/** 注册菜单项（容器据此估算面板高度） */
	registerItem: (item: XqDropdownItemInfo) => void
	/** 注销菜单项 */
	unregisterItem: (item: XqDropdownItemInfo) => void
	/** 当前是否展开 */
	opened: ComputedRef<boolean>
	/** 容器是否禁用 */
	disabled: ComputedRef<boolean>
	/** 菜单主题 */
	effect: ComputedRef<XqDropdownEffect>
	/** 主题色（已解析，响应式） */
	themeColor: ComputedRef<string>
}
