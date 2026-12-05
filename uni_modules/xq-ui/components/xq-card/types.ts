/**
 * 卡片类型定义。
 */

/** 卡片标识：传入什么，点击事件就回传什么，便于列表里区分第几张卡片 */
/** 卡片索引（与 XqTableRow 同理：业务自定义对象，有意保留 any） */
export type XqCardIndex = string | number | Record<string, any>

/** 卡片各区域的自定义样式对象（驼峰键，如 { paddingTop: '8px' }） */
export type XqCardStyle = Record<string, unknown>
