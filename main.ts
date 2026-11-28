import App from './App.uvue'

import { createSSRApp } from 'vue'
// 必须使用命名导入
import { xqUi } from '@/uni_modules/xq-ui'
import themes from './xq-ui.theme'
import i18n from './locales'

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
	return {
		app
	}
}
