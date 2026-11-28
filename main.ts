import App from './App.uvue'

import { createSSRApp } from 'vue'
// 必须使用命名导入
import { xqUi } from '@/uni_modules/xq-ui'
export function createApp() {
	const app = createSSRApp(App)
	// 安装 Xq UI X：config 全部可选，默认单位 px、主题模式 auto
	app.use(xqUi, {
		config: {
			unit: 'px',
			theme: {
				defaultMode: 'auto',
				force: false,
			},
		},
	})
	return {
		app
	}
}
