/**
 * 公告栏类型定义。
 */

/** 显示主题 */
export type XqNoticeBarType = 'primary' | 'success' | 'error' | 'info' | 'warning' | 'none'

/** 滚动模式：horizontal 水平衔接 / vertical 垂直步进 / step 智能步进（超宽跑马灯 + 垂直切换） */
export type XqNoticeBarMode = 'horizontal' | 'vertical' | 'step'

/** 播放状态 */
export type XqNoticeBarPlayState = 'play' | 'paused'

/** 组件对外暴露的方法（模板 ref 的类型） */
export interface XqNoticeBarInstance {
	/** 暂停滚动（记忆剩余时长） */
	pause: () => void
	/** 从暂停处恢复滚动 */
	resume: () => void
	/** 手动关闭（触发 close 事件） */
	close: () => void
}
