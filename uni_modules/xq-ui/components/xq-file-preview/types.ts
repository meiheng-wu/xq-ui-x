/**
 * 文件预览入口类型定义（对外统一从这里导入；查看器类型同源）。
 */

export type {
	XqFileItem,
	XqFileErrorStage,
	XqFileErrorPayload,
	XqFileOpenPayload,
	XqFileViewerBranch,
	XqFileViewerStatus,
	XqFileKind,
} from '../xq-file-viewer/types'

/** 展示模式 */
export type XqFilePreviewMode = 'list' | 'grid' | 'none'
