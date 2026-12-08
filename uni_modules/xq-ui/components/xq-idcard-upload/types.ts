/**
 * 身份证面：front 人像面（正面）/ back 国徽面（反面）
 */
export type XqIdcardSide = 'front' | 'back'

/**
 * 图片来源：camera 仅拍照 / album 仅相册 / 两者都可选
 */
export type XqIdcardSource = 'camera' | 'album' | 'both'

/** 上传状态：待上传 / 上传中 / 成功 / 失败 */
export type XqUploadStatus = 'ready' | 'uploading' | 'success' | 'fail'

/** 服务端响应数据，组件不解析其结构，原样透传 */
export type XqUploadResponse = unknown

/** 单面文件信息 */
export interface XqIdcardFile {
	/** 文件唯一标识 */
	uid: number
	/** 文件名（从路径解析或调用方传入） */
	name: string
	/** 上传状态 */
	status: XqUploadStatus
	/** 本地路径 / 临时路径 / 服务端地址（展示与上传用） */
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

/** 外部传入的单面文件：uid 可省略（自动生成），status 省略按已上传成功处理 */
export interface XqIdcardUserFile {
	uid?: number
	name?: string
	status?: XqUploadStatus
	url: string
	size?: number
	response?: XqUploadResponse
	error?: string
	percentage?: number
}

/** 正反面文件对：v-model 的值 */
export interface XqIdcardModelValue {
	/** 人像面（正面） */
	front?: XqIdcardUserFile
	/** 国徽面（反面） */
	back?: XqIdcardUserFile
}

/** change / success / error / remove 事件负载：side 标明是哪一面 */
export interface XqIdcardChangePayload {
	/** 发生变化的面 */
	side: XqIdcardSide
	/** 该面的文件（remove 时为被移除的文件） */
	file: XqIdcardFile
	/** 当前完整模型（front / back） */
	value: XqIdcardModelValue
}

/** oversize 事件负载 */
export interface XqIdcardOversizePayload {
	/** 超限的面 */
	side: XqIdcardSide
	/** 超限的文件 */
	file: XqIdcardFile
}

/** 上传前钩子：返回 false / reject 的 Promise 阻止上传（该面保持原状），void / true 放行 */
export type XqIdcardBeforeUploadHook = (side: XqIdcardSide, file: XqIdcardFile) => boolean | Promise<boolean> | void

/** 删除前钩子：返回 false / reject 的 Promise 阻止删除 */
export type XqIdcardBeforeRemoveHook = (
	side: XqIdcardSide,
	file: XqIdcardFile,
	value: XqIdcardModelValue,
) => boolean | Promise<boolean> | void

/** 状态变化类钩子（onChange / onSuccess / onError / onRemove） */
export type XqIdcardChangeHook = (payload: XqIdcardChangePayload) => void

/** 点击已有图片的钩子：返回 false 阻止内置预览 */
export type XqIdcardPreviewHook = (
	side: XqIdcardSide,
	file: XqIdcardFile,
	value: XqIdcardModelValue,
) => boolean | void

/** oversize 钩子 */
export type XqIdcardOversizeHook = (payload: XqIdcardOversizePayload) => void

/** 进度钩子 */
export type XqIdcardProgressHook = (payload: XqIdcardProgressPayload) => void

/** 进度事件 / onProgress 钩子的负载 */
export interface XqIdcardProgressPayload {
	/** 对应的面 */
	side: XqIdcardSide
	/** 对应的文件 */
	file: XqIdcardFile
	/** 进度百分比 0-100 */
	percent: number
}

/** 自定义上传收到的回调集合 */
export interface XqIdcardRequestOptions {
	/** 上传成功，response 为服务端返回数据 */
	onSuccess: (response?: XqUploadResponse) => void
	/** 上传失败 */
	onError: (message: string) => void
	/** 上传进度 0-100 */
	onProgress: (percent: number) => void
}

/**
 * 自定义上传函数：拿到面、文件与回调集合，自行实现上传逻辑（如把 side 作为表单字段一并提交）
 */
export type XqIdcardHttpRequest = (
	side: XqIdcardSide,
	file: XqIdcardFile,
	options: XqIdcardRequestOptions,
) => void

/** 上传任务最小抽象（兼容各平台 UploadTask，仅用于 abort） */
export interface XqIdcardTaskLike {
	abort: () => void
}

/** 组件内部保存的完整状态（两侧文件 + 进行中的任务引用） */
export interface XqIdcardRecord {
	side: XqIdcardSide
	file: XqIdcardFile
}
