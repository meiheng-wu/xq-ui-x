/**
 * 环境类型声明：让 TS / IDE 认识 .uvue 模块。
 */
declare module '*.uvue' {
	import type { DefineComponent } from 'vue'
	const component: DefineComponent<Record<string, never>, Record<string, never>, unknown>
	export default component
}

declare module '*.vue' {
	import type { DefineComponent } from 'vue'
	const component: DefineComponent<Record<string, never>, Record<string, never>, unknown>
	export default component
}
