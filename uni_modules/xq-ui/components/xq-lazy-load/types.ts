/**
 * 懒加载类型定义。
 */

/** 懒加载图片项 */
export interface XqLazyLoadImage {
	/** 唯一标识 */
	key?: string
	/** 图片地址 */
	src: string
	/** 备用地址（主地址加载失败时切换） */
	errSrc?: string
}
