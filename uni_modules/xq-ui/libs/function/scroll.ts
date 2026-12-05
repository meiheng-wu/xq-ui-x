/**
 * 滚动辅助：pageScrollToTop 页面回顶、scrollViewToTop 容器回顶。
 */
/** scroll-view 节点的最小结构（App 端 node() 回调返回） */
interface ScrollViewNode {
	scrollTo?: (options: { top: number, animated?: boolean }) => void
}

/** SelectorQuery 的最小结构（仅本文件用到的链式调用） */
interface ScrollSelectorQuery {
	select: (selector: string) => {
		node: (cb: (res: ScrollViewNode | ScrollViewNode[] | null) => void) => { exec: () => void }
	}
}

/**
 * 本文件独立声明 `uni` 的最小结构：该工具会在无全局 uni 类型的环境（如单测）中被直接引用。
 * 只声明用到的两个 API，避免 `[key: string]: any` 的宽松索引签名。
 */
declare const uni: {
	pageScrollTo?: (options: { scrollTop: number, duration?: number }) => void
	createSelectorQuery?: () => ScrollSelectorQuery
}

/**
 * 滚回页面顶部。
 * 页面内滚动（原生页面 onPageScroll 场景）走 uni.pageScrollTo；
 * scroll-view 容器场景组件 emit back 后由页面自行驱动容器回滚（页面通过 duration=0 关闭内置行为）。
 */
export function pageScrollToTop(duration = 300): void {
	if (typeof uni !== 'undefined' && typeof uni.pageScrollTo === 'function') {
		uni.pageScrollTo({ scrollTop: 0, duration })
	}
}

/**
 * 让 scroll-view 容器滚回顶部（App 端容器滚动场景，parentId 为容器 id）。
 *
 * 通过 createSelectorQuery 取到容器节点后调用节点自身的 scrollTo；
 * 取不到节点或节点没有 scrollTo 时执行 fallback（通常是页面级 pageScrollTo）。
 *
 * @returns 是否已交给查询流程处理：false 表示当前环境无法查节点，调用方自行兜底
 */
export function scrollViewToTop(parentId: string, duration = 300, fallback?: () => void): boolean {
	if (parentId === '') return false
	if (typeof uni === 'undefined' || typeof uni.createSelectorQuery !== 'function') return false
	try {
		const query = uni.createSelectorQuery()
		const nodeRef = query.select(`#${parentId}`)
		if (!nodeRef || typeof nodeRef.node !== 'function') return false
		nodeRef
			.node((res) => {
				const target = Array.isArray(res) ? res[0] : res
				if (target && typeof target.scrollTo === 'function') {
					target.scrollTo({ top: 0, animated: duration > 0 })
				} else if (typeof fallback === 'function') {
					fallback()
				}
			})
			.exec()
		return true
	} catch (e) {
		return false
	}
}
