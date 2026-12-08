/**
 * 从 common/docs.ts 生成 README 组件 API 章节（插件市场 README 补全用）。
 *
 * 用法：node scripts/gen-readme-components.mjs [--write]
 *   默认输出到 stdout 预览；--write 直接把章节拼接进 uni_modules/xq-ui/README.md
 *   （插在 "## 主题变量" 之前，已存在 "### xq-xxx" 详写章节的组件跳过）。
 *
 * 数据源：common/docs.ts 的 ComponentDoc 记录（与文档站共用单一数据源）。
 * 手写章节（xq-button / xq-input / xq-rate 等）保持原样，不会被覆盖。
 */
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(__dirname, '..')
const DOCS_TS = path.join(ROOT, 'common', 'docs.ts')
const README = path.join(ROOT, 'uni_modules', 'xq-ui', 'README.md')

// ---------- 解析 docs.ts（不经过编译器，按文本块解析） ----------

const src = fs.readFileSync(DOCS_TS, 'utf8')

/** 跳过字符串字面量 / 模板串 / 注释，返回顶层条目的 { key, start, end }（end 为独占行号） */
function parseEntries(text) {
	const lines = text.split(/\r?\n/)
	const entries = []
	let i = 0
	while (i < lines.length) {
		const m = lines[i].match(/^\t'?([A-Za-z][A-Za-z0-9-]*)'?: \{$/)
		if (m) {
			const key = m[1]
			// 从该行向下找配对的 "\t},"（缩进 1 的块结束）
			let depth = 0
			let j = i
			for (; j < lines.length; j++) {
				const line = lines[j]
				depth += (line.match(/\{/g) || []).length
				depth -= (line.match(/\}/g) || []).length
				if (depth === 0 && j > i) break
			}
			entries.push({ key, start: i, end: j })
			i = j + 1
		} else {
			i++
		}
	}
	return { lines, entries }
}

const { lines, entries } = parseEntries(src)

/** 从条目文本中提取 summary / props / events / slots / expose 各段的 r(...) 调用 */
function parseEntry(key, start, end) {
	const body = lines.slice(start, end + 1).join('\n')
	const summary = (body.match(/summary:\s*\n?\s*'((?:[^'\\]|\\.)*)'/s) || body.match(/summary:\s*'((?:[^'\\]|\\.)*)'/s) || [, ''])[1]
	const result = { summary: summary.replace(/\\'/g, "'").replace(/\\n/g, ' '), props: [], events: [], slots: [], expose: [] }
	// 单引号或双引号字符串（默认值可能是 "''" / "[]" 等双引号字面量）
	const ARG = String.raw`(?:'(?:[^'\\]|\\.)*'|"(?:[^"\\]|\\.)*")`
	for (const section of ['props', 'events', 'slots', 'expose']) {
		const secBody = extractSection(body, section)
		if (!secBody) continue
		const calls = secBody.match(new RegExp(`r\\(${ARG}(?:,\\s*${ARG}){0,3}\\)`, 'gs')) || []
		for (const call of calls) {
			const args = []
			const argRe = new RegExp(ARG, 'g')
			let am
			while ((am = argRe.exec(call)) !== null) {
				const token = am[0]
				const inner = token.slice(1, -1)
				args.push(token[0] === "'" ? inner.replace(/\\'/g, "'") : inner.replace(/\\"/g, '"'))
			}
			if (args.length >= 4) {
				result[section].push({
					name: args[0],
					type: args[1],
					def: args[2],
					desc: args[3],
				})
			}
		}
	}
	return result
}

/** 取 `\n\t\t<section>: [` 后的数组体；空数组（`[],`）返回空串 */
function extractSection(body, section) {
	const marker = `\n\t\t${section}: `
	const i = body.indexOf(marker)
	if (i < 0) return ''
	const arrStart = i + marker.length
	if (body.startsWith('[],', arrStart)) return ''
	const close = body.indexOf('\n\t\t],', arrStart)
	if (close < 0) return ''
	return body.slice(arrStart, close)
}

// ---------- 组件标题与分类（目录名 → 中文名，对齐 README 组件总览分组） ----------

const TITLES = {
	'action-sheet': '动作面板',
	'alert-tips': '警告提示',
	'avatar': '头像',
	'avatar-group': '头像组',
	'avatar-cropper': '图片剪裁',
	'auto-complete': '自动完成',
	'back-top': '回到顶部',
	'badge': '徽标',
	'button': '按钮',
	'button-group': '按钮组',
	'calendar': '日历',
	'card': '卡片',
	'cell': '单元格',
	'cell-group': '单元格分组',
	'checkbox': '复选框',
	'checkbox-group': '复选框组',
	'circle-progress': '环形进度条',
	'col': '栅格列',
	'collapse': '折叠面板',
	'collapse-item': '折叠面板项',
	'color-picker': '颜色选择器',
	'color-picker-panel': '颜色面板',
	'config-provider': '全局配置',
	'count-down': '倒计时',
	'count-to': '数字滚动',
	'date-picker': '日期选择',
	'date-picker-pane': '日期面板',
	'descriptions': '描述列表',
	'descriptions-item': '描述列表项',
	'divider': '分割线',
	'dropdown': '下拉菜单',
	'dropdown-item': '下拉菜单项',
	'dropdown-menu': '下拉菜单面板',
	'empty': '空状态',
	'fab': '悬浮按钮',
	'file-preview': '文件预览',
	'file-viewer': '文件查看器',
	'form': '表单',
	'form-control': '配置表单控件',
	'form-item': '表单项',
	'form-render': '配置表单',
	'full-screen': '全屏引导',
	'gap': '间距',
	'grid': '宫格',
	'icon': '图标',
	'image': '图片',
	'index-item': '索引列表项',
	'index-list': '索引列表',
	'input': '输入框',
	'input-otp': '一次性密码输入框',
	'keyboard': '虚拟键盘',
	'lazy-load': '懒加载',
	'link': '链接',
	'loading': '加载动画',
	'loading-popup': '加载弹窗',
	'loadmore': '加载更多',
	'mask': '遮罩层',
	'md-inline': 'Markdown 行内渲染',
	'modal': '对话框',
	'navbar': '导航栏',
	'no-network': '无网络提示',
	'notice-bar': '通知栏',
	'number-box': '步进器',
	'pagination': '分页器',
	'picker': '选择器',
	'popconfirm': '气泡确认框',
	'popup': '弹出层',
	'progress': '进度条',
	'qrcode': '二维码',
	'radio': '单选框',
	'radio-group': '单选框组',
	'rate': '评分',
	'read-more': '展开阅读',
	'root-portal': '根节点渲染',
	'row': '栅格行',
	'safe-bottom': '底部安全区',
	'search': '搜索框',
	'section': '内容区块',
	'select': '选择器',
	'signature': '签名板',
	'skeleton': '骨架屏',
	'slider': '滑块',
	'statistic': '数值统计',
	'status-bar': '状态栏占位',
	'step': '步骤条项',
	'steps': '步骤条',
	'sticky': '吸顶',
	'subsection': '分段器',
	'swiper': '轮播图',
	'switch': '开关',
	'tabbar': '标签栏',
	'table': '表格',
	'table-column': '表格列（声明式）',
	'table-plus': '高级表格',
	'tabs': '标签页',
	'tag': '标签',
	'td': '单元格',
	'text': '文本',
	'textarea': '文本域',
	'th': '表头单元格',
	'time-line': '时间线',
	'time-line-item': '时间线项',
	'time-picker': '时间选择',
	'time-select': '时间点选',
	'toast': '消息提示',
	'tooltip': '文字提示',
	'top-tips': '顶部提示',
	'tour': '引导',
	'tour-overlay': '引导遮罩层',
	'tour-step': '引导步骤',
	'tr': '表格行',
	'transfer': '穿梭框',
	'transition': '动画',
	'tree': '树形控件',
	'tree-select': '树选择',
	'tree-table': '树形表格',
	'upload': '上传',
	'idcard-upload': '身份证上传',
	'verification-code': '验证码输入',
	'virtual-list': '虚拟长列表',
	'waterfall': '瀑布流',
	'watermark': '水印',
}

/** docs.ts 键（含驼峰）→ 组件目录 kebab 名 */
const kebab = (s) => s.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase()
const keyDir = (k) => kebab(k)

/** README 已手写详写的组件（### xq-xxx 章节标题解析） */
function writtenDirs() {
	let readme = fs.readFileSync(README, 'utf8')
	// 先剥离「自动生成」整块，只统计手写章节，避免重跑时把上一轮生成误判为手写
	const gStart = readme.indexOf('## 组件 API 速查（自动生成）')
	if (gStart >= 0) {
		const gEnd = readme.indexOf('## 主题变量')
		if (gEnd > gStart) readme = readme.slice(0, gStart) + readme.slice(gEnd)
	}
	const dirs = new Set()
	for (const m of readme.matchAll(/^### (xq-[a-z0-9-]+)/gm)) {
		dirs.add(m[1].slice(3))
	}
	// "xq-cell 单元格 / xq-cell-group 单元格分组" 这类合并标题：显式补充
	if (readme.includes('### xq-cell 单元格 / xq-cell-group')) {
		dirs.add('cell-group')
	}
	return dirs
}

// ---------- Markdown 生成 ----------

const esc = (s) => String(s).replaceAll('|', '\\|')

function table(rows, headers) {
	const out = []
	out.push(`| ${headers.join(' | ')} |`)
	out.push(`| ${headers.map(() => '---').join(' | ')} |`)
	for (const r of rows) out.push(`| ${r.join(' | ')} |`)
	return out.join('\n')
}

function section(key, entry) {
	const dir = keyDir(key)
	const zh = TITLES[dir] ?? dir
	const out = []
	out.push(`### xq-${dir} ${zh}`)
	out.push('')
	if (entry.summary) out.push(entry.summary)
	out.push('')
	if (entry.props.length) {
		out.push(table(entry.props.map((p) => [`\`${esc(p.name)}\``, `\`${esc(p.type)}\``, `\`${esc(p.def)}\``, esc(p.desc)]), ['Props', '类型', '默认值', '说明']))
		out.push('')
	}
	if (entry.events.length) {
		out.push(table(entry.events.map((e) => [`\`${esc(e.name)}\``, `\`${esc(e.type)}\``, esc(e.desc)]), ['Events', '回调参数', '说明']))
		out.push('')
	}
	if (entry.slots.length) {
		out.push(table(entry.slots.map((s) => [`\`${esc(s.name)}\``, `\`${esc(s.type)}\``, esc(s.desc)]), ['Slots', '参数', '说明']))
		out.push('')
	}
	if (entry.expose?.length) {
		out.push(table(entry.expose.map((x) => [`\`${esc(x.name)}\``, `\`${esc(x.type)}\``, esc(x.desc)]), ['Expose', '签名', '说明']))
		out.push('')
	}
	return out.join('\n').trimEnd()
}

// ---------- 主流程 ----------

const skip = writtenDirs()
const generated = []
let covered = 0

for (const { key, start, end } of entries) {
	const dir = keyDir(key)
	if (skip.has(dir)) {
		covered++
		continue
	}
	const entry = parseEntry(key, start, end)
	generated.push(section(key, entry))
	covered++
}

const block = ['## 组件 API 速查（自动生成）', '', '> 本节由 `scripts/gen-readme-components.mjs` 从 `common/docs.ts` 自动生成，', '> 与文档站共用单一数据源；手工维护请改 `common/docs.ts` 后重跑该脚本。', '', ...generated.map((s) => s + '\n')].join('\n')

if (process.argv.includes('--write')) {
	let readme = fs.readFileSync(README, 'utf8')
	if (readme.includes('## 组件 API 速查（自动生成）')) {
		// 已生成过：整段替换（从标记头到 "## 主题变量" 之前）
		const startIdx = readme.indexOf('## 组件 API 速查（自动生成）')
		const endIdx = readme.indexOf('## 主题变量')
		if (endIdx < startIdx) throw new Error('README 结构不符合预期：未找到 ## 主题变量 或顺序异常')
		readme = readme.slice(0, startIdx) + block + '\n\n' + readme.slice(endIdx)
	} else {
		const anchor = readme.indexOf('## 主题变量')
		if (anchor < 0) throw new Error('README 中未找到 ## 主题变量 锚点')
		readme = readme.slice(0, anchor) + block + '\n\n' + readme.slice(anchor)
	}
	fs.writeFileSync(README, readme, 'utf8')
	console.log(`已写入 README：生成 ${generated.length} 个组件章节（手写保留 ${skip.size} 个）`)
} else {
	console.log(block)
}
console.log(`docs.ts 条目：${entries.length}，README 详写章节：${skip.size}，本次生成：${generated.length}`)
