import App from './App.uvue'

import { createSSRApp } from 'vue'
// 必须使用命名导入
import { xqUi } from '@/uni_modules/xq-ui'
import themes from './xq-ui.theme'
import i18n from './locales'
import { TtPlugin } from './locales/tt'

export function createApp() {
	const app = createSSRApp(App)
	// 安装 Xq UI X：主题 / 多语言 / 调试开关都在这里配置
	app.use(xqUi, {
		theme: {
			themes,
			defaultTheme: 'xq',
			defaultDarkMode: 'auto',
			isForce: false,
		},
		locale: {
			defaultLocale: 'zh-CN',
		},
		debugMode: false,
		config: {
			unit: 'px',
		},
	})
	app.use(i18n)
	// 原文直译（演示应用层能力，与 xq-ui 组件库无关，业务方按需引入）
	// 模板中可直接 {{ $tt('提交') }}；需要响应式联动时在 setup 里用 useTt()
	app.use(TtPlugin as any)
	return {
		app
	}
}
