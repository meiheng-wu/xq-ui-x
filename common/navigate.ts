/**
 * 演示应用导航：页面从这里调用，组件只 emit 路径。
 */
import { route as xqRoute } from '@/uni_modules/xq-ui'

/** 跳转到指定页面（tab 页自动用 switchTab） */
export function navigateTo(path: string): void {
	if (!path) return
	if (isTabPath(path)) {
		xqRoute({ url: path, type: 'switchTab' })
		return
	}
	xqRoute({ url: path, type: 'navigateTo' })
}

const TAB_PATHS = [
	'/pages/example/components',
	'/pages/example/js',
	'/pages/example/experienceMap',
	'/pages/example/template',
	'/pages/example/about',
]

function isTabPath(path: string): boolean {
	return TAB_PATHS.indexOf(path) !== -1
}

/** 返回上一页 */
export function navigateBack(): void {
	xqRoute({ type: 'navigateBack', delta: 1 })
}
