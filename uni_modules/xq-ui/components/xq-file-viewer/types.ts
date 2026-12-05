/**
 * 文件预览类型定义。
 */

/** 文件大类（与 libs/file-type 对齐） */
export type XqFileKind = 'image' | 'document' | 'text' | 'markdown' | 'csv' | 'unknown'

/** 文件项：url / data / base64 三来源至少一项；data / base64 来源必须传 name（含扩展名） */
export interface XqFileItem {
	/** http(s) / 本地路径 / Data URL / 裸 base64 串 */
	url?: string
	/** 二进制来源（接口 responseType: 'arraybuffer'） */
	data?: ArrayBuffer | null
	/** base64 来源（Data URL 或裸 base64 串） */
	base64?: string
	/** 文件名（含扩展名）；data / base64 来源必传 */
	name?: string
	/** 字节数（展示用，省略时从 data / base64 推算） */
	size?: number
	/** 显式扩展名（优先级高于 name / url 解析） */
	type?: string
}

/** 失败阶段 */
export type XqFileErrorStage = 'resolve' | 'download' | 'parse' | 'open'

/** error 事件负载 */
export interface XqFileErrorPayload {
	/** 文件项 */
	file: XqFileItem
	/** 失败阶段：resolve 归一化 / download 下载 / parse 解析 / open 打开 */
	stage: XqFileErrorStage
	/** 失败文案 */
	message: string
}

/** open 事件负载 */
export interface XqFileOpenPayload {
	/** 文件项 */
	file: XqFileItem
	/** 在列表中的索引；单文件 preview 时为 -1 */
	index: number
}

/** 查看器渲染分支 */
export type XqFileViewerBranch = 'image' | 'document' | 'text' | 'markdown' | 'csv' | 'sheet' | 'fallback'

/** 查看器状态 */
export type XqFileViewerStatus = 'loading' | 'ready' | 'error'
