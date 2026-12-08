/** 弹出方向；inline 表示不进浮层、直接嵌入页面流 */
export type XqPopupMode = 'top' | 'bottom' | 'left' | 'right' | 'center' | 'inline'

/** EP 式抽屉尺寸档位（mode=left|right 抽屉形态）；width / length 显式传值时优先 */
export type XqPopupSize = 'small' | 'normal' | 'large'

/** 关闭图标位置 */
export type XqPopupCloseIconPos = 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right'

/**
 * 关闭前拦截器：返回 false（或 Promise<false>）取消本次关闭，其余值放行。
 * 只有组件内部的关闭路径（关闭图标 / 遮罩点击 / 下拉关闭）会经过它，
 * 父层直接回写 v-model 不经过拦截。
 */
export type XqPopupBeforeClose = () => boolean | Promise<boolean> | void

/**
 * 兼容别名：旧版 xq-popup 的弹出方向（与 mode 等价，不含 inline）。
 * @deprecated 请改用 `mode`
 */
export type XqPopupPosition = 'bottom' | 'top' | 'left' | 'right' | 'center'
