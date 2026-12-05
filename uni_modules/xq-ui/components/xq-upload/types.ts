/** 上传状态：待上传 / 上传中 / 成功 / 失败 */
export type XqUploadStatus = 'ready' | 'uploading' | 'success' | 'fail'

/** 文件列表样式：文本行 / 图片卡片 */
export type XqUploadListType = 'text' | 'picture-card'

/** 上传文件项 */
/**
 * 服务端响应数据。组件不解析其结构，原样透传给业务方；
 * 读取具体字段时请自行断言：`item.response as { url: string }`。
 */
export type XqUploadResponse = unknown

export interface XqUploadFile {
	/** 文件唯一标识 */
	uid: number
	/** 文件名（从路径解析或调用方传入） */
	name: string
	/** 上传状态 */
	status: XqUploadStatus
	/** 本地路径 / 临时路径（展示与上传用） */
	url: string
	/** 文件大小（字节） */
	size?: number
	/** 服务端响应数据（上传成功时） */
	response?: XqUploadResponse
	/** 错误信息（失败时） */
	error?: string
	/** 上传进度百分比 0-100 */
	percentage?: number
}

/** 外部初始文件项：uid 可省略（自动生成），status 可省略（默认按已上传成功处理） */
export interface XqUploadUserFile {
	uid?: number
	name?: string
	status?: XqUploadStatus
	url: string
	size?: number
	response?: XqUploadResponse
	error?: string
	percentage?: number
}

/** 原始文件信息（uni 平台无 File 对象，以路径 + 大小描述；可由 handleStart 手动注入） */
export interface XqUploadRawFile {
	/** 本地路径 / 临时路径 */
	path: string
	/** 文件大小（字节） */
	size: number
	/** 文件名，省略时从路径解析 */
	name?: string
}

/** change / success / error / remove 事件的统一负载 */
export interface XqUploadChangePayload {
	/** 发生变化的文件 */
	file: XqUploadFile
	/** 当前完整文件列表 */
	fileList: XqUploadFile[]
}

/** 进度事件 / onProgress 钩子的负载 */
export interface XqUploadProgressPayload {
	/** 对应文件 */
	file: XqUploadFile
	/** 进度百分比 0-100 */
	percent: number
}

/** 上传前钩子：返回 false / reject 的 Promise 阻止上传（文件从列表移除），void / true 放行 */
export type XqUploadBeforeUploadHook = (file: XqUploadFile) => boolean | Promise<boolean> | void

/** 删除前钩子：返回 false / reject 的 Promise 阻止删除 */
export type XqUploadBeforeRemoveHook = (
	file: XqUploadFile,
	fileList: XqUploadFile[],
) => boolean | Promise<boolean> | void

/** 点击文件钩子：返回 false 阻止内置图片预览 */
export type XqUploadPreviewHook = (file: XqUploadFile, fileList: XqUploadFile[]) => boolean | void

/** 状态变化类钩子（onChange / onSuccess / onError / onRemove） */
export type XqUploadChangeHook = (payload: XqUploadChangePayload) => void

/** 进度钩子 */
export type XqUploadProgressHook = (payload: XqUploadProgressPayload) => void

/** 超出 limit 钩子 */
export type XqUploadExceedHook = (files: XqUploadFile[]) => void

/** 自定义上传（httpRequest）收到的回调集合 */
export interface XqUploadRequestOptions {
	/** 上传成功，response 为服务端返回数据 */
	onSuccess: (response?: XqUploadResponse) => void
	/** 上传失败 */
	onError: (message: string) => void
	/** 上传进度 0-100 */
	onProgress: (percent: number) => void
}

/** 自定义上传函数：拿到文件与回调集合，自行实现上传逻辑 */
export type XqUploadHttpRequest = (
	file: XqUploadFile,
	options: XqUploadRequestOptions,
) => void

/** 上传任务最小抽象（兼容各平台 UploadTask，仅用于 abort） */
export interface XqUploadTaskLike {
	abort: () => void
}
