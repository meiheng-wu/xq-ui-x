/** 链接颜色类型 */
export type XqLinkType = 'primary' | 'success' | 'warning' | 'error' | 'info' | 'default'

/** beforeOpen 守卫钩子返回值：boolean 或 Promise<boolean> */
export type XqLinkBeforeOpenResult = boolean | Promise<boolean>

/** beforeOpen 守卫钩子：return false 阻止默认行为，true 放行 */
export type XqLinkBeforeOpen = (href: string) => XqLinkBeforeOpenResult | void
