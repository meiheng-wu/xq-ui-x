/**
 * 组件文档数据：每个组件页的 API 表格来源。
 *
 * 只放"给使用者看"的信息：属性 / 事件 / 插槽 / 说明。
 * 与 `components/demo-<name>/` 里的示例一起构成组件文档页。
 */

export interface ApiRow {
	/** 属性 / 事件 / 插槽名 */
	name: string
	/** 类型签名 */
	type: string
	/** 默认值（事件与插槽留空） */
	defaultValue: string
	/** 说明 */
	desc: string
}

export interface ComponentDoc {
	/** 一句话说明 */
	summary: string
	/** 属性表 */
	props: ApiRow[]
	/** 事件表 */
	events: ApiRow[]
	/** 插槽表 */
	slots: ApiRow[]
	/** 对外暴露方法表（可选） */
	expose?: ApiRow[]
}

const r = (name: string, type: string, defaultValue: string, desc: string): ApiRow => ({
	name,
	type,
	defaultValue,
	desc,
})

const docs: Record<string, ComponentDoc> = {
	color: {
		summary:
			'一套统一的调色板：每个色族给出「主色 / 深 / 禁用 / 淡」四档，全部以 CSS 变量发布，组件内部统一引用，切换主题或暗黑模式时自动跟随。',
		props: [
			r('--xq-color-primary', 'color', '#4080ff', '主题色，主按钮、选中态、链接'),
			r('--xq-color-primary-dark', 'color', '#2d63cc', '主题色（深），按下态、强调文字'),
			r('--xq-color-primary-disabled', 'color', '#a0c4ff', '主题色（禁用），不可用按钮'),
			r('--xq-color-primary-light', 'color', '#eaf2ff', '主题色（淡），浅色背景、标签底'),
			r('--xq-color-error', 'color', '#fa5151', '错误色，删除、危险操作'),
			r('--xq-color-error-dark', 'color', '#c84141', '错误色（深）'),
			r('--xq-color-error-disabled', 'color', '#fba8a8', '错误色（禁用）'),
			r('--xq-color-error-light', 'color', '#feecec', '错误色（淡），错误提示底'),
			r('--xq-color-warning', 'color', '#ff9f1a', '警告色，需要注意的操作'),
			r('--xq-color-warning-dark', 'color', '#cc7f15', '警告色（深）'),
			r('--xq-color-warning-disabled', 'color', '#ffcf8d', '警告色（禁用）'),
			r('--xq-color-warning-light', 'color', '#fff4e5', '警告色（淡），警告提示底'),
			r('--xq-color-info', 'color', '#909399', '信息色，辅助说明、次要图标'),
			r('--xq-color-info-dark', 'color', '#73767a', '信息色（深）'),
			r('--xq-color-info-disabled', 'color', '#c8c9cc', '信息色（禁用）'),
			r('--xq-color-info-light', 'color', '#f4f4f5', '信息色（淡），中性背景'),
			r('--xq-color-success', 'color', '#18b668', '成功色，完成、通过'),
			r('--xq-color-success-dark', 'color', '#129252', '成功色（深）'),
			r('--xq-color-success-disabled', 'color', '#8fd9b4', '成功色（禁用）'),
			r('--xq-color-success-light', 'color', '#e6f8ee', '成功色（淡），成功提示底'),
		],
		events: [],
		slots: [],
	},

	textarea: {
		summary: '多行文本输入，支持字数统计、自动增高与多种边框。',
		props: [
			r('modelValue', 'string', "''", '输入内容（v-model）'),
			r('placeholder', 'string', "''", '占位文字'),
			r('height', 'string | number', '80', '固定高度；autoHeight 为 true 时失效'),
			r('maxlength', 'number', '-1', '最大长度，-1 不限制'),
			r('count', 'boolean', 'false', '右下角显示字数统计'),
			r('autoHeight', 'boolean', 'false', '随内容自动增高'),
			r('border', 'surround | bottom | none', 'surround', '边框样式'),
			r('disabled', 'boolean', 'false', '禁用'),
		],
		events: [
			r('update:modelValue', '(value: string) => void', '', '输入变化'),
			r('input', '(value: string) => void', '', '输入事件'),
			r('focus', '(event: UniInputEvent) => void', '', '获得焦点'),
			r('blur', '(event: UniInputEvent) => void', '', '失去焦点'),
		],
		slots: [],
	},
	'number-box': {
		summary: '数字步进器，点击加减按钮按步长调整，超出范围时触发 overlimit。',
		props: [
			r('modelValue', 'number', '0', '当前数值（v-model）'),
			r('min', 'number', '1', '最小值'),
			r('max', 'number', '99', '最大值'),
			r('step', 'number', '1', '每次增减的步长'),
			r('size', 'normal | small', 'normal', '尺寸'),
			r('valueWidth', 'number', '44', '中间数值区宽度（px）'),
			r('disabled', 'boolean', 'false', '禁用'),
		],
		events: [
			r('update:modelValue', '(value: number) => void', '', '数值变化'),
			r('change', '(value: number) => void', '', '数值变化后的值'),
			r('overlimit', "(type: 'minus' | 'plus') => void", '', '到达边界仍继续点击'),
		],
		slots: [],
	},
	empty: {
		summary: '空状态占位，支持预设图标、自定义图片与操作按钮插槽。',
		props: [
			r('mode', 'data | search | network | order | message', 'data', '预设图标类型'),
			r('image', 'string', "''", '自定义图片地址，优先于 mode'),
			r('text', 'string', "'暂无数据'", '主文案'),
			r('description', 'string', "''", '副文案'),
		],
		events: [],
		slots: [
			r('default', '—', '', '替换图标区域'),
			r('action', '—', '', '底部操作区，一般放按钮'),
		],
	},
	popup: {
		summary: '弹出层，支持上 / 下 / 左 / 右 / 中部五种方向，自带遮罩与关闭逻辑。',
		props: [
			r('show', 'boolean', 'false', '是否显示（v-model:show）'),
			r('position', 'bottom | top | left | right | center', 'bottom', '弹出方向'),
			r('mask', 'boolean', 'true', '是否显示遮罩'),
			r('maskClosable', 'boolean', 'true', '点击遮罩是否关闭'),
			r('closeable', 'boolean', 'false', '右上角关闭按钮'),
			r('round', 'boolean', 'true', '是否圆角'),
			r('safeAreaInsetBottom', 'boolean', 'true', '底部安全区留白'),
			r('zIndex', 'number', '999', '层级'),
			r('width', 'string | number', '320', '中部弹窗宽度'),
			r('maxHeight', 'string | number', "''", '面板最大高度'),
		],
		events: [
			r('update:show', '(value: boolean) => void', '', '显示状态变化'),
			r('close', '() => void', '', '关闭（点击遮罩或关闭按钮）'),
			r('maskClick', '() => void', '', '点击遮罩'),
		],
		slots: [r('default', '—', '', '弹层内容')],
	},
	form: {
		summary:
			'表单容器 + 表单项：xq-form 统一调度校验，xq-form-item 承载标签、规则与错误提示。校验规则支持必填、长度、正则与自定义函数。',
		props: [
			r('xq-form labelPosition', 'left | top', 'left', '标签位置：左侧或顶部'),
			r('xq-form labelWidth', 'number', '80', '左侧标签宽度（px）'),
			r('xq-form borderBottom', 'boolean', 'true', '表单项之间是否显示分割线'),
			r('xq-form-item label', 'string', "''", '标签文字'),
			r('xq-form-item value', 'string | number | boolean | string[]', "''", '被校验的值'),
			r('xq-form-item rules', 'XqFormRule[]', '[]', '校验规则数组'),
			r('xq-form-item required', 'boolean', 'false', '强制显示必填星号'),
			r('xq-form-item showMessage', 'boolean', 'true', '是否显示错误提示文案'),
			r('rule.required', 'boolean', 'false', '必填'),
			r('rule.min / rule.max', 'number', '—', '长度范围（字符串长度 / 数组个数）'),
			r('rule.pattern', 'string', "''", '正则字符串，如 ^1[3-9]\\d{9}$'),
			r('rule.message', 'string', "''", '校验不通过时的提示'),
			r('rule.validator', '(value) => string', '—', '自定义校验，返回错误文案表示失败'),
		],
		events: [r('validate', '(valid: boolean) => void', '', '调用 validate() 后的整体结果')],
		slots: [
			r('xq-form default', '—', '', '多个 xq-form-item'),
			r('xq-form-item default', '—', '', '输入控件（xq-input / xq-textarea 等）'),
		],
	},
	button: {
		summary:
			'基础按钮，API 取 uView Pro 与 Element Plus 并集：类型/尺寸/形状、plain/text/link/dashed 形态、color 主色派生、height/fontSize/textColor 精调、内置图标、加载文案、节流与按压定制、按钮组。',
		props: [
			r('type', 'default | primary | success | warning | error | info | danger', 'default', '按钮类型；danger 为 error 别名'),
			r('size', 'large | normal | small | mini', 'normal', '按钮尺寸，决定高度与字号'),
			r('shape', 'round | square | circle', 'round', '按钮形状，circle 为圆形按钮'),
			r('plain', 'boolean', 'false', '镂空：透明背景 + 类型色文字与描边'),
			r('text', 'boolean', 'false', '文字按钮：无边框，文字用类型色'),
			r('bg', 'boolean', 'false', '文字按钮浅色背景，仅 text 为 true 时生效'),
			r('link', 'boolean', 'false', '链接按钮：无背景无边框'),
			r('dashed', 'boolean', 'false', '虚线边框；App 端退化实线'),
			r('hairline', 'boolean', 'true', '细边框；false 时边框 2px'),
			r('borderRadius', 'string | number', "''", '自定义圆角，优先于 shape'),
			r('color', 'string', "''", '自定义主色：普通态派生背景/边框，弱化态派生文字色'),
			r('textColor', 'string', "''", '文字颜色，优先于类型派生'),
			r('height', 'string | number', "''", '按钮高度，缺省按 size 档位'),
			r('fontSize', 'string | number', "''", '文字大小，缺省按 size 档位'),
			r('bold', 'boolean', 'false', '文字加粗'),
			r('textValue', 'string', "''", '按钮文本（与默认插槽等价，自动着色）'),
			r('icon', 'string', "''", '内置图标名（xq-icon 图标集），加载时隐藏'),
			r('iconSize', 'string | number', "''", '图标大小，缺省按按钮高度自动匹配'),
			r('iconColor', 'string', "''", '图标颜色，缺省跟随文字色'),
			r('iconTop', 'string | number', '0', '图标垂直偏移'),
			r('loading', 'boolean', 'false', '加载态：旋转图标并阻止点击'),
			r('loadingText', 'string', "''", '加载中文案，不传沿用按钮文本'),
			r('loadingSize', 'string | number', "''", '加载图标大小'),
			r('disabled', 'boolean', 'false', '禁用，点击不触发事件'),
			r('block', 'boolean', 'false', '块级按钮，占满一行宽度'),
			r('autoInsertSpace', 'boolean', 'false', '两个中文字符间自动插空格（仅 textValue）'),
			r('throttleTime', 'number', '0', '点击节流间隔（毫秒）'),
			r('hoverClass', 'string', "''", '按压态类名，缺省内置半透明'),
			r('hoverStartTime', 'number', '20', '按住后出现按压态延时（毫秒）'),
			r('hoverStayTime', 'number', '150', '松开后按压态保留（毫秒）'),
			r('nativeType', "'button' | 'submit' | 'reset'", "'button'", '原生 type 语义（保留参数）'),
			r('formType', "'submit' | 'reset'", '—', '兼容 uView，与 nativeType 同义'),
			r('openType', 'string', "''", '小程序开放能力（参数保留，原生能力需外层承载）'),
			r('customClass', 'string', "''", '追加到根节点的类名'),
			r('customStyle', 'string', "''", '追加到根节点的内联样式'),
		],
		events: [r('click', '(event: UniPointerEvent) => void', '', '点击按钮（禁用与加载态时不触发，受 throttleTime 节流）')],
		slots: [
			r('default', '—', '', '按钮文字（组件自动包带色 text）'),
			r('content', '—', '', '富内容：图标与文字混排，插槽内文字需自行着色'),
			r('icon', '—', '', '自定义图标内容，替代 icon 属性'),
		],
	},
	buttonGroup: {
		summary: '按钮组：包裹多个 xq-button 使其贴合为整体（对齐 Element Plus el-button-group）。',
		props: [
			r('customClass', 'string', "''", '追加到根节点的类名'),
			r('customStyle', 'string', "''", '追加到根节点的内联样式'),
		],
		events: [],
		slots: [r('default', '—', '', '子按钮，建议配合 shape="square" 使用')],
	},
	icon: {
		summary:
			'内置 114 个字体图标（Material Symbols Rounded 子集），name 传图标名即可渲染，也可传图片地址；支持主题色、加粗与垂直微调。',
		props: [
			r('name', 'string', "''", '图标名（内置码点表）或图片地址，含 / 或以 data: 开头视为图片'),
			r('unicode', 'string', "''", '字体图标 unicode 字符，优先于 name 的码点表查找'),
			r('customPrefix', 'string', "''", '自定义字体图标库的字体族名'),
			r('fontFamily', 'string', "''", '字体族名（customPrefix 的别名，兼容旧用法）'),
			r('type', 'default | primary | success | warning | error | info', 'default', '主题色类型'),
			r('color', 'string', "''", '自定义颜色，优先于 type'),
			r('size', 'string | number', 'inherit', '字号，数字按全局单位补全；inherit 跟随父级'),
			r('bold', 'boolean', 'false', '是否加粗'),
			r('top', 'string | number', '0', '垂直微调距离'),
			r('width', 'string | number', "''", '图片图标宽度，缺省回退 size'),
			r('height', 'string | number', "''", '图片图标高度，缺省回退 size'),
			r('imgMode', 'aspectFit | aspectFill | scaleToFill | ...', 'widthFix', '图片裁剪模式'),
			r('customClass', 'string', "''", '根节点附加类名'),
			r('customStyle', 'string', "''", '根节点附加样式'),
		],
		events: [
			r('click', '(event: UniPointerEvent) => void', '', '点击图标'),
			r('touchstart', '(event: UniTouchEvent) => void', '', '触摸图标'),
		],
		slots: [r('default', '—', '', '自定义字体图标的 unicode 字符，优先于 name')],
	},
	tag: {
		summary:
			'分类、状态标签。API 取 uView Pro 与 Element Plus 并集：六种类型（danger 为 error 别名）、四档尺寸、四种形状，light / dark / plain 三种主题（effect），color / bg-color / border-color / text-color 自定义颜色与字号精调，可关闭、可禁用。',
		props: [
			r('text', 'string | number', "''", '标签文本（default 插槽可替代）'),
			r('type', "default | primary | success | warning | error | danger | info", 'primary', '类型色，danger 为 error 别名'),
			r('size', 'large | normal | small | mini', 'normal', '尺寸（高 32 / 24 / 20 / 16px）'),
			r('shape', 'round | square | roundLeft | roundRight', 'round', '形状，roundLeft / roundRight 为单侧胶囊'),
			r('effect', 'light | dark | plain', 'light', '主题：light 浅色底 / dark 实底反白 / plain 白底描边'),
			r('plain', 'boolean', 'false', '镂空，等价 effect="plain"（uView 语义），显式 effect 优先'),
			r('hairline', 'boolean', 'true', '是否显示描边'),
			r('closeable', 'boolean', 'false', '显示关闭按钮，点击触发 close'),
			r('color', 'string', "''", '自定义主色作背景与描边（EP color 语义），可传主题色名或色值；深色底配 text-color'),
			r('bgColor', 'string', "''", '自定义背景色（uView 语义），优先于 color'),
			r('borderColor', 'string', "''", '自定义边框色（uView 语义）'),
			r('textColor', 'string', "''", '文字与关闭图标颜色，优先于类型/效果派生'),
			r('fontSize', 'string | number', "''", '文字大小，数字按全局单位补全；不传按 size 档位'),
			r('bold', 'boolean', 'false', '文字加粗'),
			r('borderRadius', 'string | number', "''", '自定义圆角，优先于 shape 预设'),
			r('disabled', 'boolean', 'false', '禁用：置灰且不派发 click / close'),
			r('customClass', 'string', "''", '追加到根节点'),
			r('customStyle', 'string', "''", '追加到根节点'),
		],
		events: [
			r('click', '(event: UniPointerEvent) => void', '', '点击标签；disabled 时不触发'),
			r('close', '(event: UniPointerEvent) => void', '', '点击关闭按钮（.stop 阻断冒泡）；disabled 时不触发'),
		],
		slots: [r('default', '—', '', '标签内容，替代 text')],
	},
	divider: {
		summary: '区隔内容的分割线，支持文字位置、虚线、自定义颜色。',
		props: [
			r('text', 'string', "''", '分割线中间的文字'),
			r('contentPosition', 'left | center | right', 'center', '文字位置'),
			r('dashed', 'boolean', 'false', '是否虚线'),
			r('lineColor', 'string', "''", '线条颜色'),
			r('textColor', 'string', "''", '文字颜色'),
			r('textSize', 'string | number', "''", '文字字号'),
		],
		events: [],
		slots: [r('default', '—', '', '自定义中间内容')],
	},
	cell: {
		summary: '列表与设置页的单元格：xq-cell-group 负责分组外观与标题，xq-cell 负责图标/标题/描述、右侧内容与箭头。需放在 xq-cell-group 内使用。',
		props: [
			r('title', 'string | number', "''", '左侧标题'),
			r('label', 'string | number', "''", '标题下方的描述信息'),
			r('value', 'string | number', "''", '右侧内容'),
			r('icon', 'string', "''", '左侧图标（内置图标名或图片地址）'),
			r('iconSize', 'string | number', '17', '左侧图标大小（px）'),
			r('arrow', 'boolean', 'true', '是否显示右侧箭头'),
			r('arrowDirection', 'right | left | up | down', 'right', '箭头方向'),
			r('borderBottom', 'boolean', 'true', '是否显示下边框（group 内 border=true 时最后一项自动隐藏）'),
			r('borderTop', 'boolean', 'false', '是否显示上边框'),
			r('hoverClass', 'string', 'xq-cell--hover', "按压反馈类名，传 'none' 关闭反馈"),
			r('center', 'boolean', 'false', '内容是否垂直居中'),
			r('required', 'boolean', 'false', '标题前显示红色必填星号'),
			r('titleWidth', 'string | number', "''", '标题宽度（px）'),
			r('bgColor', 'string', 'transparent', '背景颜色'),
			r('titleStyle / valueStyle / labelStyle / iconStyle', 'string', "''", '各区域内联样式'),
			r('customClass / customStyle', 'string', "''", '追加到根节点的类名 / 内联样式'),
		],
		events: [
			r('click', '(event: UniPointerEvent) => void', '', '点击单元格时触发'),
			r('icon-click', '(event: UniPointerEvent) => void', '', '点击内置图标时触发（不冒泡到 click）'),
		],
		slots: [
			r('icon', '—', '', '自定义左侧图标（未传 icon 属性时生效）'),
			r('title', '—', '', '自定义标题内容（title 为空时生效）'),
			r('label', '—', '', '自定义标题下方描述（label 为空时生效）'),
			r('value', '—', '', '自定义右侧内容（value 为空时生效）'),
			r('right-icon', '—', '', '自定义箭头区域内容（如开关、标签）'),
		],
	},
	cellGroup: {
		summary: '单元格分组容器：提供分组标题、上下外边框，并把子单元格排成一列；边框策略由父子通信下发。',
		props: [
			r('title', 'string', "''", '分组标题'),
			r('border', 'boolean', 'true', '是否显示分组下边框（true 时最后一项下边框自动隐藏）'),
			r('borderTop', 'boolean', 'false', '是否显示分组上边框'),
			r('titleStyle', 'string', "''", '分组标题样式'),
			r('customClass / customStyle', 'string', "''", '追加到根节点的类名 / 内联样式'),
		],
		events: [],
		slots: [r('default', '—', '', '放置 xq-cell 子项')],
	},
	badge: {
		summary: '角标与数量提示，支持四角贴附、偏移、中心重合，也可独立展示（API 对齐 uView Pro 与 Element Plus）。',
		props: [
			r('value', 'string | number', "''", '显示内容，为空时不显示'),
			r('max', 'number', '99', '上限，超出显示 max+（overflow-count 等价）'),
			r('dot / isDot', 'boolean', 'false', '只显示小圆点（is-dot 别名）'),
			r('hidden', 'boolean', 'false', '隐藏徽标（优先于 show）'),
			r('showZero', 'boolean', 'true', '值为 0 时是否显示'),
			r('absolute', 'boolean', 'true', '贴在内容角上；false 时并排'),
			r('position', 'top-right | top-left | bottom-right | bottom-left', 'top-right', '贴附的角'),
			r('offset', 'number[]', '[]', '偏移 [top, right]（px），未传项用内置基准'),
			r('isCenter', 'boolean', 'false', '徽标中心与角点重合，生效时 offset 失效'),
			r('show', 'boolean', 'true', '是否显示'),
			r('type', 'default | primary | success | warning | error | info', 'error', '颜色类型'),
			r('size', 'normal | small | mini', 'normal', '尺寸，mini 整体缩小'),
			r('fontSize', 'string | number', "''", '自定义字号'),
			r('bgColor', 'string', "''", '自定义背景色，优先于 type'),
			r('textColor', 'string', "''", '自定义文字颜色'),
			r('badgeClass / badgeStyle', 'string', "''", '追加到徽标节点（对齐 Element Plus）'),
		],
		events: [],
		slots: [r('default', '—', '', '被贴附的内容（图标、头像、文字等）'), r('content', '—', '', '自定义徽标内容，替换数值文本')],
	},
	avatar: {
		summary: '头像展示，支持图片、文字回退、形状与红点。',
		props: [
			r('src', 'string', "''", '头像图片地址'),
			r('text', 'string', "''", '无图片时显示的文字，最多取前两位'),
			r('size', 'mini | small | normal | large | number', 'normal', '尺寸，数字按全局单位补全'),
			r('shape', 'circle | square', 'circle', '形状'),
			r('bgColor', 'string', "''", '文字头像背景色'),
			r('color', 'string', "''", '文字颜色'),
			r('dot', 'boolean', 'false', '右上角红点'),
		],
		events: [r('error', '(event: UniImageErrorEvent) => void', '', '图片加载失败（组件内部已回退为文字）')],
		slots: [],
	},
	text: {
		summary: '文本展示，支持字号、颜色、加粗、最大行数与对齐。',
		props: [
			r('text', 'string', "''", '文本内容'),
			r('size', 'xs | sm | base | md | lg | xl | xxl | number', 'base', '字号'),
			r('color', 'string', "''", '文字颜色'),
			r('bold', 'boolean', 'false', '是否加粗'),
			r('lines', 'number', '0', '最大行数，超出省略；0 不限制'),
			r('align', 'left | center | right', 'left', '对齐方式'),
			r('selectable', 'boolean', 'false', '是否可选中复制'),
		],
		events: [r('click', '(event: UniPointerEvent) => void', '', '点击文本')],
		slots: [r('default', '—', '', '文本内容，替代 text')],
	},
	link: {
		summary: '文字链接，支持颜色类型、下划线与禁用态。',
		props: [
			r('text', 'string', "''", '链接文字'),
			r('type', 'primary | success | warning | error | info | default', 'primary', '颜色类型'),
			r('underline', 'boolean', 'false', '是否显示下划线'),
			r('disabled', 'boolean', 'false', '禁用，点击不触发事件'),
		],
		events: [r('click', '(event: UniPointerEvent) => void', '', '点击链接')],
		slots: [r('default', '—', '', '链接内容，替代 text')],
	},
	layout: {
		summary: '12 栅格布局：xq-row 控制排列，xq-col 控制占比，宽度用百分比自适应。',
		props: [
			r('gutter', 'number', '0', '栅格间隔（xq-row），左右各为此值的一半'),
			r('justify', 'start | center | end | between | around', 'start', '水平排列方式（xq-row）'),
			r('align', 'top | middle | bottom | stretch', 'stretch', '垂直对齐方式（xq-row）'),
			r('wrap', 'boolean', 'true', '是否允许换行（xq-row）'),
			r('span', '1 ~ 12', '12', '占用栅格数，换算为百分比宽度（xq-col）'),
			r('offset', 'number', '0', '左侧偏移栅格数（xq-col）'),
			r('textAlign', 'left | center | right', 'left', '文字水平对齐方式（xq-col）'),
		],
		events: [
			r('click', '() => void', '', 'xq-row 被点击'),
			r('click', '() => void', '', 'xq-col 被点击，阻止冒泡到 xq-row'),
		],
		slots: [
			r('default', '—', '', 'xq-row 默认插槽，放置子级 xq-col'),
			r('default', '—', '', 'xq-col 默认插槽，列内容'),
		],
	},
	input: {
		summary: '单行输入框，支持键盘类型、密码、清空、前后缀与多种边框。',
		props: [
			r('modelValue', 'string', "''", '输入内容（v-model）'),
			r('type', 'text | number | digit | tel', 'text', '键盘类型'),
			r('password', 'boolean', 'false', '密码框'),
			r('placeholder', 'string', "''", '占位文字'),
			r('clearable', 'boolean', 'false', '显示清空按钮'),
			r('prefix', 'string', "''", '左侧文字，如货币符号'),
			r('suffix', 'string', "''", '右侧文字，如单位'),
			r('size', 'small | normal | large', 'normal', '尺寸：32 / 40 / 48px'),
			r('border', 'surround | bottom | none', 'surround', '边框样式'),
			r('align', 'left | center | right', 'left', '文字对齐'),
			r('disabled', 'boolean', 'false', '禁用'),
			r('maxlength', 'number', '-1', '最大长度，-1 不限制'),
		],
		events: [
			r('update:modelValue', '(value: string) => void', '', '输入变化'),
			r('input', '(value: string) => void', '', '输入事件，参数为当前文本'),
			r('focus', '(event: UniInputEvent) => void', '', '获得焦点'),
			r('blur', '(event: UniInputEvent) => void', '', '失去焦点'),
			r('confirm', '(event: UniInputEvent) => void', '', '点击键盘完成'),
			r('clear', '() => void', '', '点击清空按钮'),
		],
		slots: [],
	},
	switch: {
		summary: '开关选择器，支持尺寸、自定义颜色、禁用与加载态。',
		props: [
			r('modelValue', 'boolean', 'false', '是否开启（v-model）'),
			r('size', 'normal | small', 'normal', '尺寸'),
			r('activeColor', 'string', "''", '开启时的背景色，默认取主题色'),
			r('inactiveColor', 'string', "''", '关闭时的背景色'),
			r('disabled', 'boolean', 'false', '禁用'),
			r('loading', 'boolean', 'false', '加载中，阻止点击'),
		],
		events: [
			r('update:modelValue', '(value: boolean) => void', '', '开关状态变化'),
			r('change', '(value: boolean) => void', '', '状态变化后的最新值'),
		],
		slots: [],
	},
	radio: {
		summary: '单选框与单选框组：group 的 modelValue 与 radio 的 name 匹配即为选中。',
		props: [
			r('xq-radio-group modelValue', 'string | number | boolean', "''", '选中项的 name'),
			r('xq-radio-group direction', 'horizontal | vertical', 'horizontal', '排列方向'),
			r('xq-radio-group disabled', 'boolean', 'false', '整组禁用'),
			r('xq-radio name', 'string | number | boolean', "''", '本项的值'),
			r('xq-radio label', 'string', "''", '右侧文字，也可用插槽'),
			r('xq-radio disabled', 'boolean', 'false', '单项禁用'),
		],
		events: [
			r('update:modelValue', '(value: string | number | boolean) => void', '', '选中值变化（group）'),
			r('change', '(value: string | number | boolean) => void', '', '选中值变化（group）'),
			r('xq-radio change', '(name) => void', '', '单项被选中'),
		],
		slots: [
			r('xq-radio-group default', '—', '', '多个 xq-radio'),
			r('xq-radio default', '—', '', '替代 label 的自定义内容'),
		],
	},
	checkbox: {
		summary: '复选框与复选框组：group 的 modelValue 是数组，可限制最多可选数量。',
		props: [
			r('xq-checkbox-group modelValue', '(string | number | boolean)[]', '[]', '选中值集合'),
			r('xq-checkbox-group direction', 'horizontal | vertical', 'vertical', '排列方向'),
			r('xq-checkbox-group max', 'number', '0', '最多可选数量，0 不限制'),
			r('xq-checkbox-group disabled', 'boolean', 'false', '整组禁用'),
			r('xq-checkbox name', 'string | number | boolean', "''", '本项的值'),
			r('xq-checkbox label', 'string', "''", '右侧文字，也可用插槽'),
			r('xq-checkbox shape', 'square | circle', 'square', '勾选框形状'),
		],
		events: [
			r('update:modelValue', '(value: (string | number | boolean)[]) => void', '', '选中集合变化（group）'),
			r('change', '(value: (string | number | boolean)[]) => void', '', '选中集合变化（group）'),
			r('xq-checkbox change', '(checked: boolean, name) => void', '', '单项勾选状态变化'),
		],
		slots: [
			r('xq-checkbox-group default', '—', '', '多个 xq-checkbox'),
			r('xq-checkbox default', '—', '', '替代 label 的自定义内容'),
		],
	},
	search: {
		summary: '搜索框，内置放大镜图标与 search 确认键，支持形状、尺寸、背景与右侧操作文字。',
		props: [
			r('modelValue', 'string', "''", '搜索关键词（v-model）'),
			r('placeholder', 'string', "''", '占位文字'),
			r('placeholderClass', 'string', "'xq-search__placeholder'", '占位文字类名'),
			r('hideIcon', 'boolean', 'false', '隐藏左侧放大镜图标'),
			r('clearable', 'boolean', 'false', '有内容时显示清空按钮'),
			r('actionText', 'string', "''", '右侧操作文字，为空不显示'),
			r('shape', 'round | square', 'round', '形状'),
			r('size', 'small | normal | large', 'normal', '尺寸：32 / 40 / 48px'),
			r('bg', 'white | gray | transparent', 'white', '背景样式'),
			r('disabled', 'boolean', 'false', '禁用'),
			r('maxlength', 'number', '-1', '最大长度，-1 不限制'),
			r('focus', 'boolean', 'false', '自动聚焦'),
		],
		events: [
			r('update:modelValue', '(value: string) => void', '', '输入变化'),
			r('input', '(value: string) => void', '', '输入事件'),
			r('search', '(value: string) => void', '', '点击键盘搜索键'),
			r('focus', '(event: UniInputEvent) => void', '', '获得焦点'),
			r('blur', '(event: UniInputEvent) => void', '', '失去焦点'),
			r('clear', '() => void', '', '点击清空按钮'),
			r('clickAction', '() => void', '', '点击右侧操作文字'),
		],
		slots: [],
	},
	slider: {
		summary: '滑块选择器，拖动滑块选择数值，支持步长、范围、禁用与当前值展示。',
		props: [
			r('modelValue', 'number', '0', '当前数值（v-model）'),
			r('min', 'number', '0', '最小值'),
			r('max', 'number', '100', '最大值'),
			r('step', 'number', '1', '步长，拖动时按步长取整'),
			r('disabled', 'boolean', 'false', '禁用'),
			r('showValue', 'boolean', 'false', '右侧显示当前值'),
			r('size', 'normal | small', 'normal', '尺寸'),
			r('activeColor', 'string', "''", '已激活轨道颜色，默认取主题色'),
		],
		events: [
			r('update:modelValue', '(value: number) => void', '', '数值变化'),
			r('changing', '(value: number) => void', '', '拖动过程中的实时值'),
			r('change', '(value: number) => void', '', '拖动结束（松手或点击）后的值'),
		],
		slots: [],
	},
	picker: {
		summary: '底部弹出的单列选择器，内置字段框与确认 / 取消工具栏，选中后回填文本。',
		props: [
			r('modelValue', 'number', '-1', '选中项索引（v-model），-1 未选择'),
			r('columns', 'string[]', '[]', '选项文本列表'),
			r('placeholder', 'string', "'请选择'", '未选择时的占位文字'),
			r('title', 'string', "''", '弹层标题'),
			r('cancelText', 'string', "'取消'", '取消按钮文字'),
			r('confirmText', 'string', "'确认'", '确认按钮文字'),
			r('emptyText', 'string', "'暂无数据'", '列表为空时的提示'),
			r('disabled', 'boolean', 'false', '禁用'),
			r('listHeight', 'number', '260', '列表面板高度（px）'),
		],
		events: [
			r('update:modelValue', '(index: number) => void', '', '确认后更新选中索引'),
			r('change', '(index: number, label: string) => void', '', '确认后触发'),
			r('confirm', "(result: { index: number, label: string }) => void", '', '点击确认'),
			r('cancel', '() => void', '', '点击取消'),
			r('open', '() => void', '', '弹层打开'),
			r('close', '() => void', '', '弹层关闭'),
		],
		slots: [],
	},
	upload: {
		summary: '图片上传，九宫格预览，支持数量 / 大小限制、上传状态与删除；不传 action 时仅本地预览。',
		props: [
			r('modelValue', 'string[]', '[]', '已上传图片地址集合（v-model）'),
			r('maxCount', 'number', '9', '最多上传数量'),
			r('maxSize', 'number', '10485760', '单张最大体积（字节），0 不限制'),
			r('disabled', 'boolean', 'false', '禁用（隐藏删除按钮）'),
			r('columns', 'number', '3', '每行数量'),
			r('addText', 'string', "''", '添加格子文案'),
			r('loadingText', 'string', "'上传中'", '上传中提示'),
			r('failText', 'string', "'失败'", '失败提示'),
			r('action', 'string', "''", '服务端上传地址，为空仅本地预览'),
			r('name', 'string', "'file'", '文件对应表单字段名'),
			r('formData', 'Record<string, string>', '{}', '上传附加表单数据'),
			r('header', 'Record<string, string>', '{}', '上传请求头'),
		],
		events: [
			r('update:modelValue', '(urls: string[]) => void', '', '成功列表变化'),
			r('add', '(urls: string[]) => void', '', '选择图片后触发'),
			r('remove', '(index: number, url: string) => void', '', '删除图片'),
			r('success', '(index: number, result: string) => void', '', '单张上传成功'),
			r('error', '(index: number, errorMsg: string) => void', '', '单张上传失败'),
			r('oversize', '(file: XqUploadFileItem) => void', '', '超出大小限制'),
		],
		slots: [],
	},
	calendar: {
		summary: '日历选择器，底部弹出月视图，支持翻月、今天标记、可选范围限制与跨月补位。',
		props: [
			r('modelValue', 'string', "''", '选中日期，格式 YYYY-MM-DD（v-model），空为未选择'),
			r('placeholder', 'string', "'请选择日期'", '未选择时的占位文字'),
			r('title', 'string', "'选择日期'", '弹层标题'),
			r('cancelText', 'string', "'取消'", '取消按钮文字'),
			r('confirmText', 'string', "'确认'", '确认按钮文字'),
			r('weekLabels', 'string[]', "['一','二','三','四','五','六','日']", '星期表头，从周一开始'),
			r('minDate', 'string', "''", '可选最小日期，YYYY-MM-DD'),
			r('maxDate', 'string', "''", '可选最大日期，YYYY-MM-DD'),
			r('disabled', 'boolean', 'false', '禁用'),
		],
		events: [
			r('update:modelValue', '(value: string) => void', '', '确认后更新选中日期'),
			r('change', '(value: string) => void', '', '确认后触发'),
			r('confirm', "(result: { date: string }) => void", '', '点击确认'),
			r('cancel', '() => void', '', '点击取消'),
			r('open', '() => void', '', '弹层打开'),
			r('close', '() => void', '', '弹层关闭'),
		],
		slots: [],
	},
	keyboard: {
		summary: '数字键盘，配合 popup 使用，支持小数点、乱序与右侧删除 / 确认键。',
		props: [
			r('show', 'boolean', 'false', '是否显示（v-model:show）'),
			r('title', 'string', "''", '顶部标题，为空不显示'),
			r('confirmText', 'string', "'确认'", '确认键文字'),
			r('showDot', 'boolean', 'true', '显示小数点键，关闭时该位显示 0'),
			r('random', 'boolean', 'false', '乱序键盘，每次打开数字顺序随机'),
		],
		events: [
			r('update:show', '(value: boolean) => void', '', '显示状态变化'),
			r('input', '(value: string) => void', '', '点击数字 / 小数点键，参数为键值'),
			r('delete', '() => void', '', '点击删除键'),
			r('confirm', '() => void', '', '点击确认键，随后自动收起'),
			r('close', '() => void', '', '键盘收起'),
		],
		slots: [],
	},
	'verification-code': {
		summary: '验证码输入，分格展示 + 隐藏 input 接键盘，内置发送倒计时。',
		props: [
			r('modelValue', 'string', "''", '当前输入的验证码（v-model）'),
			r('length', 'number', '4', '验证码位数'),
			r('mask', 'boolean', 'false', '掩码显示（•）'),
			r('mode', 'box | line', 'box', '格子样式：边框盒 / 下划线'),
			r('disabled', 'boolean', 'false', '禁用发送按钮'),
			r('sendText', 'string', "'获取验证码'", '发送按钮初始文字'),
			r('countdown', 'number', '60', '重发倒计时秒数'),
			r('resendText', 'string', "'重新发送'", '倒计时文案后缀'),
			r('autoFocus', 'boolean', 'false', '自动聚焦拉起键盘'),
		],
		events: [
			r('update:modelValue', '(value: string) => void', '', '输入变化'),
			r('change', '(value: string) => void', '', '输入变化'),
			r('complete', '(value: string) => void', '', '输满 length 位时触发'),
			r('send', '() => void', '', '点击发送，随后开始倒计时'),
		],
		slots: [],
	},
	loading: {
		summary: '加载动画，ring / bars / dots 三种图形，可带文案，支持横竖排。',
		props: [
			r('type', 'ring | bars | dots', 'ring', '图标类型：圆环 / 柱条 / 圆点'),
			r('color', 'string', "''", '颜色，主题色名或任意色值，默认主题色'),
			r('size', 'string | number', '24', '尺寸，数字按 px'),
			r('text', 'string', "''", '加载文案，为空不显示'),
			r('vertical', 'boolean', 'false', '文案排列到图标下方'),
		],
		events: [],
		slots: [],
	},
	'loading-popup': {
		summary: '加载弹层，居中弹窗 + 遮罩，内嵌 loading 图标与提示文字，不可点遮罩关闭。',
		props: [
			r('show', 'boolean', 'false', '是否显示（v-model:show）'),
			r('type', 'ring | bars | dots', 'ring', '图标类型'),
			r('color', 'string', "''", '图标颜色，主题色名或色值'),
			r('size', 'number', '36', '图标尺寸（px）'),
			r('text', 'string', "''", '提示文字，为空不显示'),
			r('textPosition', 'bottom | right', 'bottom', '文字位置'),
			r('mask', 'boolean', 'true', '是否显示遮罩'),
			r('width', 'number', '140', '弹窗宽度（px）'),
		],
		events: [],
		slots: [],
	},
	'action-sheet': {
		summary: '动作面板，底部弹出选项列表，带标题 / 描述 / 取消键，选项可禁用与标色。',
		props: [
			r('show', 'boolean', 'false', '是否显示（v-model:show）'),
			r('title', 'string', "''", '顶部标题，为空不显示头部'),
			r('description', 'string', "''", '标题下的描述文字'),
			r('items', 'XqActionSheetItem[]', '[]', '选项列表：label / value / disabled / color / description'),
			r('cancelText', 'string', "'取消'", '取消按钮文字'),
		],
		events: [
			r('update:show', '(value: boolean) => void', '', '显示状态变化'),
			r('select', '(item: XqActionSheetItem, index: number) => void', '', '点击选项，随后自动关闭'),
			r('cancel', '() => void', '', '点击取消，随后自动关闭'),
			r('close', '() => void', '', '面板关闭'),
		],
		slots: [],
	},
	'top-tips': {
		summary: '顶部提示条，吸顶展示通知文字，按类型着色，可自动关闭。',
		props: [
			r('show', 'boolean', 'false', '是否显示（v-model:show）'),
			r('text', 'string', "''", '提示文字'),
			r('type', 'primary | success | warning | error | info', 'warning', '类型，决定背景色'),
			r('duration', 'number', '2000', '自动关闭毫秒数，0 不自动关闭'),
			r('top', 'number', '0', '顶部偏移（px），用于避开自定义导航栏'),
			r('zIndex', 'number', '990', '层级'),
		],
		events: [
			r('update:show', '(value: boolean) => void', '', '自动关闭时同步为 false'),
			r('close', '() => void', '', '提示关闭'),
		],
		slots: [],
	},
	mask: {
		summary: '全屏遮罩层，四档透明度，可承载插槽内容，点击可关闭。',
		props: [
			r('show', 'boolean', 'false', '是否显示（v-model:show）'),
			r('opacity', 'default | light | dark | transparent', 'default', '透明度档位'),
			r('maskClosable', 'boolean', 'true', '点击遮罩是否关闭'),
			r('zIndex', 'number', '980', '层级'),
			r('duration', 'number', '0', '动画时长毫秒数，当前为保留参数'),
		],
		events: [
			r('update:show', '(value: boolean) => void', '', '关闭时同步为 false'),
			r('click', '() => void', '', '点击遮罩'),
			r('close', '() => void', '', '遮罩关闭'),
		],
		slots: [
			r('default', '—', '', '遮罩之上的内容'),
		],
	},
	'alert-tips': {
		summary: '警告提示条，五种类型 × 三种外观（淡底 / 描边 / 实底），可带图标与关闭按钮。',
		props: [
			r('text', 'string', "''", '提示文字，为空不渲染'),
			r('type', 'primary | success | warning | error | info', 'primary', '类型，决定配色'),
			r('effect', 'light | plain | dark', 'light', '外观：淡底 / 描边 / 实底'),
			r('closeable', 'boolean', 'false', '显示关闭按钮，点击后隐藏'),
			r('showIcon', 'boolean', 'false', '显示类型图标'),
			r('center', 'boolean', 'false', '居中排版'),
		],
		events: [
			r('close', '() => void', '', '点击关闭按钮'),
		],
		slots: [],
	},
	transition: {
		summary: '过渡动画容器，包住内容后由 show 控制淡入淡出 / 滑动 / 缩放等进出场动画。',
		props: [
			r('show', 'boolean', 'false', '是否显示（驱动进出场动画）'),
			r('name', 'fade | fade-up | fade-down | fade-left | fade-right | slide-up | slide-down | slide-left | slide-right | zoom', 'fade', '动画类型'),
			r('duration', 'number', '300', '动画时长毫秒数'),
		],
		events: [
			r('beforeEnter', '() => void', '', '入场动画前'),
			r('enter', '() => void', '', '入场动画开始'),
			r('afterEnter', '() => void', '', '入场动画结束'),
			r('beforeLeave', '() => void', '', '出场动画前'),
			r('leave', '() => void', '', '出场动画开始'),
			r('afterLeave', '() => void', '', '出场动画结束，内容卸载'),
		],
		slots: [
			r('default', '—', '', '需要动画的内容'),
		],
	},
	'no-network': {
		summary: '无网络提示，纯 view 绘制断网图形，带副文案与重试按钮。',
		props: [
			r('text', 'string', "'网络连接已断开'", '主文案'),
			r('description', 'string', "'请检查网络设置后重试'", '副文案，为空不显示'),
			r('retryText', 'string', "'重新连接'", '重试按钮文字，为空不显示'),
			r('size', 'small | normal | large', 'normal', '尺寸'),
		],
		events: [
			r('retry', '() => void', '', '点击重试按钮'),
		],
		slots: [
			r('default', '—', '', '追加到底部的自定义内容'),
		],
	},
	navbar: {
		summary: '顶部导航栏，自动适配状态栏高度，返回键 + 标题 + 左右插槽，可固定吸顶并占位。',
		props: [
			r('title', 'string', "''", '标题文字'),
			r('back', 'boolean', 'true', '显示左侧返回按钮'),
			r('bgColor', 'string', "''", '背景色，主题色名或色值'),
			r('titleColor', 'string', "''", '标题颜色'),
			r('borderBottom', 'boolean', 'true', '底部边框'),
			r('placeholder', 'auto | none', 'auto', 'auto 时在文档流占位等高'),
			r('fixed', 'boolean', 'true', '固定吸顶'),
		],
		events: [
			r('back', '() => void', '', '点击返回按钮（不自动导航）'),
		],
		slots: [
			r('left', '—', '', '返回键右侧区域'),
			r('center', '—', '', '替代标题区域'),
			r('right', '—', '', '右侧区域'),
		],
	},
	tabs: {
		summary: '标签页切换条，line 下划线 / card 卡片 / button 按钮组三种形态，支持角标与禁用。',
		props: [
			r('modelValue', 'number', '0', '当前选中索引（v-model）'),
			r('items', 'XqTabsItem[]', '[]', '标签列表：label / value / disabled / badge'),
			r('type', 'line | card | button', 'line', '形态'),
			r('line', 'boolean', 'true', 'type=line 时是否显示下划线'),
			r('equal', 'boolean', 'true', '标签平均分布'),
			r('activeColor', 'string', "''", '激活色，主题色名或色值'),
		],
		events: [
			r('update:modelValue', '(index: number) => void', '', '选中变化'),
			r('change', '(index: number, item: XqTabsItem) => void', '', '选中变化，携带项'),
		],
		slots: [],
	},
	steps: {
		summary: '步骤条，横 / 竖两个方向，已完成打勾、当前步填色、连接线随进度着色。',
		props: [
			r('modelValue', 'number', '0', '当前完成到的步骤索引（v-model，含当前步）'),
			r('items', 'string[]', '[]', '步骤标题列表'),
			r('descriptions', 'string[]', '[]', '步骤描述列表，与 items 对齐，可缺省'),
			r('direction', 'horizontal | vertical', 'horizontal', '方向'),
			r('activeColor', 'string', "''", '激活色，主题色名或色值'),
		],
		events: [
			r('update:modelValue', '(index: number) => void', '', '步骤变化'),
		],
		slots: [],
	},
	subsection: {
		summary: '分段器，button 描边 / fill 填充两种形态，用于视图模式切换。',
		props: [
			r('modelValue', 'number', '0', '当前选中索引（v-model）'),
			r('options', 'string[]', '[]', '选项文字列表'),
			r('mode', 'button | fill', 'button', '形态：描边分段 / 灰底填充'),
			r('activeColor', 'string', "''", '激活色，主题色名或色值'),
		],
		events: [
			r('update:modelValue', '(index: number) => void', '', '选中变化'),
			r('change', '(index: number) => void', '', '选中变化'),
		],
		slots: [],
	},
	sticky: {
		summary: '吸顶容器，滚动到阈值后 fixed 吸附，可配 offsetTop 与占位，用于列表分组头等场景。',
		props: [
			r('offsetTop', 'number', '0', '吸附时距顶部的偏移（px）'),
			r('zIndex', 'number', '880', '吸附时的层级'),
			r('disabled', 'boolean', 'false', '禁用吸附'),
		],
		events: [
			r('stick', '(value: boolean) => void', '', '吸附状态变化'),
		],
		slots: [
			r('default', '—', '', '吸顶内容'),
		],
		expose: [
			r('touchScroll', '(scrollTop: number) => void', '', '页面 onPageScroll 中转发滚动，实时刷新吸附状态'),
			r('observe', '() => void', '', '手动触发一次位置检测'),
		],
	},
	'back-top': {
		summary: '回到顶部按钮，滚动超过阈值显示，点击触发事件由页面执行回滚。',
		props: [
			r('scrollTop', 'number', '0', '页面滚动距离（页面 onPageScroll 同步传入）'),
			r('threshold', 'number', '200', '显示阈值'),
			r('text', 'string', "''", '按钮文字，为空只显示箭头'),
			r('shape', 'circle | round', 'circle', '形状：圆形 / 圆角横条'),
			r('bgColor', 'string', "''", '背景色，主题色名或色值'),
			r('color', 'string', "''", '图标与文字颜色'),
			r('right', 'number', '20', '距右侧距离（px）'),
			r('bottom', 'number', '80', '距底部距离（px）'),
		],
		events: [
			r('click', '() => void', '', '点击按钮（回滚逻辑由页面实现）'),
		],
		slots: [],
	},
	section: {
		summary: '内容分组标题，竖条 + 标题 + 副标题 + 更多入口，下接 default 插槽内容。',
		props: [
			r('title', 'string', "''", '标题文字'),
			r('subtitle', 'string', "''", '副标题，标题右侧'),
			r('moreText', 'string', "''", '右侧更多文字，为空不显示'),
			r('showBar', 'boolean', 'true', '标题左侧竖条'),
			r('color', 'string', "''", '竖条与标题颜色，主题色名或色值'),
			r('align', 'left | center', 'left', '标题对齐'),
		],
		events: [
			r('clickMore', '() => void', '', '点击更多'),
			r('clickTitle', '() => void', '', '点击标题区域'),
		],
		slots: [
			r('default', '—', '', '分组内容'),
		],
	},
	dropdown: {
		summary: '下拉菜单：xq-dropdown 容器 + xq-dropdown-item 菜单项，向下/向上展开，多项互斥，选中项高亮。',
		props: [
			r('activeColor', 'string', "''", '激活色，主题色名或色值（容器）'),
			r('showShadow', 'boolean', 'true', '容器底部投影线'),
			r('title', 'string', "''", '菜单标题，不传显示选中项文字（菜单项）'),
			r('modelValue', 'number', '-1', '选中项索引，-1 未选择（菜单项，v-model）'),
			r('options', 'XqDropdownOption[]', '[]', '选项列表 label/value/disabled（菜单项）'),
			r('disabled', 'boolean', 'false', '菜单禁用（菜单项）'),
			r('direction', "'down' | 'up'", "'down'", '展开方向（菜单项）'),
			r('maxHeight', 'string | number', '320', '面板最大高度，数字按 px（菜单项）'),
			r('autoClose', 'boolean', 'true', '选中后自动收起（菜单项）'),
		],
		events: [
			r('update:modelValue', '(value: number) => void', '', '选中项变化（菜单项）'),
			r('change', '(option, index) => void', '', '选择选项（菜单项）'),
			r('open', '() => void', '', '菜单展开（菜单项）'),
			r('close', '() => void', '', '菜单收起（菜单项）'),
		],
		slots: [
			r('default', '—', '', '容器内放 xq-dropdown-item'),
		],
		expose: [
			r('close', '() => void', '', '关闭全部菜单（容器 ref）'),
			r('open', '() => void', '', '展开菜单（菜单项 ref）'),
			r('close', '() => void', '', '收起菜单（菜单项 ref）'),
		],
	},
	'index-list': {
		summary: '索引列表：xq-index-list 容器（scroll-view + 右侧索引条）+ xq-index-item 分组项，点击索引字符定位分组。',
		props: [
			r('indexList', 'string[]', '[]', '索引条字符，默认按分组注册顺序自动生成（容器）'),
			r('height', 'string | number', "''", '列表高度，数字按 px；不传占满父容器（容器）'),
			r('index', 'string', "''", '分组索引字符（分组项）'),
			r('color', 'string', "''", '分组标题颜色，主题色名或色值（分组项）'),
		],
		events: [],
		slots: [
			r('default', '—', '', '容器内放 xq-index-item；分组项内放列表内容'),
		],
	},
	fab: {
		summary: '悬浮操作按钮：主按钮可单独使用，传 actions 后点击展开子按钮组，选择后自动收起。',
		props: [
			r('actions', 'XqFabAction[]', '[]', '子按钮列表 icon/text/color，为空仅主按钮'),
			r('triggerIcon', 'string', "'+'", '主按钮图标，展开后显示关闭符'),
			r('triggerText', 'string', "''", '主按钮文字'),
			r('bgColor', 'string', "''", '主按钮背景色，主题色名或色值'),
			r('color', 'string', "''", '主按钮图标/文字颜色'),
			r('direction', "'up' | 'down'", "'up'", '子按钮展开方向'),
			r('right', 'number', '20', '距右侧距离（px）'),
			r('bottom', 'number', '80', '距底部距离（px）'),
		],
		events: [
			r('trigger', '() => void', '', '无子按钮时点击主按钮'),
			r('select', '(action, index) => void', '', '选择子按钮'),
			r('update:expanded', '(value: boolean) => void', '', '展开状态变化'),
		],
		slots: [],
		expose: [
			r('open', '() => void', '', '展开子按钮组'),
			r('close', '() => void', '', '收起子按钮组'),
		],
	},
	'full-screen': {
		summary: '全屏容器：v-model:show 控制显隐，覆盖整页展示内容，适合引导页、详情页、沉浸式内容。',
		props: [
			r('show', 'boolean', 'false', '是否显示（v-model:show）'),
			r('bgColor', 'string', "''", '背景色，主题色名或色值，默认白底'),
			r('align', "'column' | 'center'", "'column'", '内容排布：顶部纵排 / 居中'),
			r('closeable', 'boolean', 'false', '右上角关闭圆钮'),
			r('zIndex', 'number', '990', '层级'),
		],
		events: [
			r('update:show', '(value: boolean) => void', '', '显隐变化'),
			r('close', '() => void', '', '点击关闭按钮'),
		],
		slots: [
			r('default', '—', '', '全屏内容'),
		],
	},
	'root-portal': {
		summary: '根节点传送：把内容挂到页面/窗口根节点，脱离祖先 overflow 裁剪，适合悬浮提示、全局角标。',
		props: [
			r('enable', 'boolean', 'true', '是否启用传送'),
			r('target', "'page' | 'root'", "'page'", '挂载位置（root 仅 APP 端生效）'),
		],
		events: [],
		slots: [
			r('default', '—', '', '传送内容'),
		],
	},
	tabbar: {
		summary: '底部标签栏：图标 + 文字 + 徽标/红点，v-model 绑定选中索引，支持安全区与固定底部。',
		props: [
			r('modelValue', 'number', '0', '当前选中索引（v-model）'),
			r('items', 'XqTabBarItem[]', '[]', '标签项 text/icon/badge/showDot/disabled'),
			r('activeColor', 'string', "''", '激活色，主题色名或色值'),
			r('fixed', 'boolean', 'true', '是否固定在底部'),
			r('border', 'boolean', 'true', '顶部投影线'),
			r('safeAreaInsetBottom', 'boolean', 'true', '底部安全区留白'),
		],
		events: [
			r('update:modelValue', '(value: number) => void', '', '选中变化'),
			r('change', '(item, index) => void', '', '切换标签'),
		],
		slots: [],
	},
	collapse: {
		summary: '折叠面板：xq-collapse 容器 + xq-collapse-item 面板项，v-model 绑定展开项，支持手风琴与禁用。',
		props: [
			r('modelValue', '(string | number)[]', '[]', '展开面板 name 数组（容器，v-model）'),
			r('accordion', 'boolean', 'false', '手风琴模式，同时只展开一个（容器）'),
			r('border', 'boolean', 'true', '外边框（容器）'),
			r('title', 'string', "''", '面板标题（面板项）'),
			r('name', 'string | number', "''", '面板标识，不传用标题（面板项）'),
			r('disabled', 'boolean', 'false', '面板禁用（面板项）'),
		],
		events: [
			r('update:modelValue', '(value) => void', '', '展开项变化（容器）'),
			r('change', '(value) => void', '', '展开项变化（容器）'),
		],
		slots: [
			r('default', '—', '', '容器内放面板项；面板项内放内容'),
		],
	},
	progress: {
		summary: '进度条：percentage 控制进度，支持主题色/色值、粗细与百分比文字。',
		props: [
			r('percentage', 'number', '0', '进度百分比 0-100'),
			r('color', 'string', "''", '填充色，主题色名或色值'),
			r('trackColor', 'string', "''", '轨道颜色，任意色值'),
			r('strokeWidth', 'number', '6', '轨道高度（px）'),
			r('showText', 'boolean', 'true', '显示右侧百分比'),
		],
		events: [],
		slots: [],
	},
	skeleton: {
		summary: '骨架屏：loading 切换骨架与实际内容，支持段落行数、头像块与呼吸动画。',
		props: [
			r('loading', 'boolean', 'true', 'true 显示骨架，false 显示插槽内容'),
			r('rows', 'number', '3', '段落行数'),
			r('avatar', 'boolean', 'false', '首行圆形头像块'),
			r('animate', 'boolean', 'true', '呼吸透明度动画'),
		],
		events: [],
		slots: [
			r('default', '—', '', '加载完成后的实际内容'),
		],
	},
	'count-down': {
		summary: '倒计时：time 传剩余毫秒数，支持盒子/纯文字样式、时分秒或分秒制式，可手动暂停恢复。',
		props: [
			r('time', 'number', '0', '剩余毫秒数'),
			r('autoplay', 'boolean', 'true', '自动开始'),
			r('mode', "'hms' | 'ms' | 'dhms'", "'hms'", '时间制式'),
			r('box', 'boolean', 'true', '数字用盒子包裹'),
		],
		events: [
			r('finish', '() => void', '', '倒计时结束'),
			r('change', '(remaining: number) => void', '', '每秒剩余变化'),
		],
		slots: [],
		expose: [
			r('start', '() => void', '', '开始倒计时'),
			r('stop', '() => void', '', '暂停'),
			r('reset', '(time: number) => void', '', '重置剩余时间'),
		],
	},
	'count-to': {
		summary: '数字滚动：value 变化时缓动滚动到目标值，支持千分位、小数位与前后缀。',
		props: [
			r('value', 'number', '0', '目标数值'),
			r('duration', 'number', '1500', '动画时长（ms）'),
			r('decimals', 'number', '0', '小数位数'),
			r('thousands', 'boolean', 'false', '千分位分隔'),
			r('prefix', 'string', "''", '前缀符号'),
			r('suffix', 'string', "''", '后缀单位'),
			r('color', 'string', "''", '文字颜色，主题色名或色值'),
			r('fontSize', 'string | number', "'inherit'", '字号，数字按 px'),
			r('bold', 'boolean', 'false', '加粗'),
		],
		events: [
			r('finish', '() => void', '', '滚动到目标值'),
		],
		slots: [],
	},
	'notice-bar': {
		summary: '公告栏：橙底公告样式，支持主题色、左侧图标、关闭按钮与多条垂直轮播。',
		props: [
			r('text', 'string | string[]', "''", '公告文字，多条配合 vertical 轮播'),
			r('direction', "'horizontal' | 'vertical'", "'horizontal'", '滚动方向'),
			r('iconName', 'string', "''", '左侧内置图标名，为空不显示'),
			r('color', 'string', "''", '主题色，影响背景与文字'),
			r('closeable', 'boolean', 'false', '右侧关闭按钮'),
			r('clickable', 'boolean', 'false', '整条可点击'),
			r('interval', 'number', '3000', '垂直轮播间隔（ms）'),
		],
		events: [
			r('close', '() => void', '', '点击关闭'),
			r('click', '() => void', '', '点击公告'),
		],
		slots: [],
	},
	'circle-progress': {
		summary: '圆环进度：半弧旋转拼接实现（无 canvas/conic），支持颜色、粗细与中心插槽。',
		props: [
			r('percentage', 'number', '0', '进度百分比 0-100'),
			r('color', 'string', "''", '填充色，主题色名或色值'),
			r('trackColor', 'string', "''", '轨道颜色，任意色值'),
			r('size', 'number', '80', '圆环直径（px）'),
			r('strokeWidth', 'number', '8', '圆环线宽（px）'),
			r('showText', 'boolean', 'true', '显示中心百分比'),
		],
		events: [],
		slots: [
			r('default', '—', '', '中心内容，默认百分比文字'),
		],
	},
	swiper: {
		summary: '轮播：基于原生 swiper 封装，v-model 绑定索引，圆点指示器可配色/换位，支持作用域插槽自定义面板。',
		props: [
			r('modelValue', 'number', '0', '当前索引（v-model）'),
			r('items', '{ image?, text? }[]', '[]', '轮播数据'),
			r('autoplay', 'boolean', 'true', '自动轮播'),
			r('interval', 'number', '3000', '轮播间隔（ms）'),
			r('duration', 'number', '500', '切换动画时长（ms）'),
			r('circular', 'boolean', 'true', '无缝循环'),
			r('vertical', 'boolean', 'false', '垂直滚动'),
			r('indicator', 'boolean', 'true', '显示指示器'),
			r('indicatorColor', 'string', "''", '指示器激活色，主题色名或色值'),
			r('indicatorPosition', "'bottom' | 'top'", "'bottom'", '指示器位置'),
			r('height', 'number', '160', '轮播高度（px）'),
		],
		events: [
			r('update:modelValue', '(value: number) => void', '', '索引变化'),
			r('change', '(index: number) => void', '', '切换轮播'),
		],
		slots: [
			r('default', '—', '', '作用域插槽 { item, index }，自定义面板内容'),
		],
	},
	card: {
		summary: '卡片：标题/附加信息/头图/内容/底部五段式容器，支持插槽标题、贴边模式与圆角定制。',
		props: [
			r('title', 'string', "''", '卡片标题'),
			r('extra', 'string', "''", '标题右侧附加文字'),
			r('thumb', 'string', "''", '头图地址'),
			r('padding', 'boolean', 'true', '内容区内边距'),
			r('border', 'boolean', 'true', '外边框'),
			r('radius', 'number', '10', '圆角（px）'),
		],
		events: [
			r('click', '() => void', '', '点击卡片'),
		],
		slots: [
			r('default', '—', '', '卡片内容'),
			r('title', '—', '', '自定义标题'),
			r('extra', '—', '', '自定义附加区'),
			r('footer', '—', '', '底部操作区'),
		],
	},
	gap: {
		summary: '间距块：占位一段固定高度，可带背景色，用于分组间隔。',
		props: [
			r('height', 'number', '12', '高度（px）'),
			r('bgColor', 'string', "''", '背景色，主题色名或色值，为空透明'),
		],
		events: [],
		slots: [],
	},
	'status-bar': {
		summary: '状态栏占位：高度 = 系统状态栏，自定义导航栏场景使用，可带背景色。',
		props: [
			r('bgColor', 'string', "''", '背景色，主题色名或色值，为空透明'),
		],
		events: [],
		slots: [],
	},
	'safe-bottom': {
		summary: '安全区占位：高度 = 底部安全区，配合 fixed 底部操作条使用，可带背景色。',
		props: [
			r('bgColor', 'string', "''", '背景色，主题色名或色值，为空透明'),
		],
		events: [],
		slots: [],
	},
	'time-line': {
		summary: '时间轴：xq-time-line 容器 + xq-time-line-item 节点，圆点 + 连接线，支持多色节点与内容插槽。',
		props: [
			r('title', 'string', "''", '节点标题（节点项）'),
			r('time', 'string', "''", '节点时间（节点项）'),
			r('color', 'string', "''", '节点颜色，主题色名或色值（节点项）'),
			r('last', 'boolean', 'false', '是否最后一个节点，不画连接线（节点项）'),
		],
		events: [],
		slots: [
			r('default', '—', '', '容器内放节点项；节点项内放描述内容'),
		],
	},
	pagination: {
		summary: '分页器：total + page-size 计算页数，数字页码窗口式展示，支持简易模式与自定义激活色。',
		props: [
			r('modelValue', 'number', '1', '当前页，从 1 开始（v-model）'),
			r('total', 'number', '0', '总条数'),
			r('pageSize', 'number', '10', '每页条数'),
			r('simple', 'boolean', 'false', '简易模式：只显示 当前页/总页数'),
			r('maxPages', 'number', '5', '数字页最大显示个数'),
			r('activeColor', 'string', "''", '激活色，主题色名或色值'),
		],
		events: [
			r('update:modelValue', '(value: number) => void', '', '页码变化'),
			r('change', '(value: number) => void', '', '切换页面'),
		],
		slots: [],
	},
	grid: {
		summary: '宫格：columns 控制每行列数，图标 + 文字 + 徽标格子，用于功能入口区。',
		props: [
			r('items', 'XqGridItemData[]', '[]', '宫格数据 icon/text/badge/disabled'),
			r('columns', 'number', '4', '每行列数'),
			r('border', 'boolean', 'true', '外边框'),
			r('clickable', 'boolean', 'false', '点击态'),
		],
		events: [
			r('click', '(item, index) => void', '', '点击格子'),
		],
		slots: [],
	},
	table: {
		summary: '表格：columns 定义列（宽度/对齐），data 传行数据，支持斑马纹。',
		props: [
			r('columns', 'XqTableColumn[]', '[]', '列定义 title/key/width/align'),
			r('data', 'XqTableRow[]', '[]', '行数据'),
			r('stripe', 'boolean', 'true', '斑马纹'),
		],
		events: [],
		slots: [],
	},
	waterfall: {
		summary: '瀑布流：多列布局，短列优先放置，支持测量重排与预分配两种模式。',
		props: [
			r('items', 'XqWaterfallItem[]', '[]', '数据源 key/image/title/desc'),
			r('column', 'number', '2', '列数'),
			r('gutter', 'number', '12', '列间距 px'),
			r('cellGap', 'number', '12', '单元格纵向间距 px'),
			r('mode', "'measure' | 'pre-allocate'", "'measure'", 'measure 挂载后测量重排；pre-allocate 按 imageHeight 预估'),
			r('imageHeight', 'number', '120', 'pre-allocate 模式下的图片高度 px'),
			r('customClass', 'string', "''", '追加到根节点的类名'),
		],
		events: [
			r('column-heights', '(heights: number[]) => void', '', '列高度变化时触发（pre-allocate 模式）'),
		],
		slots: [
			r('item', '{ item: XqWaterfallItem; column: number; index: number }', '', '单元格内容作用域插槽'),
		],
		expose: [
			r('remeasure', '() => void', '', '手动触发测量重排（图片加载完成等场景）'),
		],
	},
	'lazy-load': {
		summary: '懒加载：基于 IntersectionObserver，进入视口后才渲染图片或自定义内容。',
		props: [
			r('src', 'string', "''", '图片地址（未提供插槽时生效）'),
			r('errSrc', 'string', "''", '加载失败后的备用地址'),
			r('mode', 'string', "'aspectFill'", 'image 的 mode'),
			r('height', 'number', '150', '占位/图片高度 px'),
			r('threshold', 'number', '0.05', '相交比例阈值'),
			r('customClass', 'string', "''", '追加到根节点的类名'),
		],
		events: [
			r('appear', '', '', '进入视口触发加载'),
			r('loading', '', '', '图片开始加载'),
			r('loaded', '(e) => void', '', '图片加载完成'),
			r('error', '(e) => void', '', '加载失败'),
		],
		slots: [
			r('default', '', '', '自定义懒加载内容（替换默认 image）'),
		],
	},
	'read-more': {
		summary: '展开更多：长内容按 maxHeight 折叠，点击按钮展开/收起。',
		props: [
			r('maxHeight', 'number', '60', '收起状态内容高度 px'),
			r('openText', 'string', "'展开阅读全文'", '收起时按钮文字'),
			r('closeText', 'string', "'收起'", '展开时按钮文字'),
			r('color', 'string', "''", '按钮文字颜色，主题色名或色值'),
			r('noShade', 'boolean', 'false', '隐藏底部渐变遮罩'),
			r('customClass', 'string', "''", '追加到根节点的类名'),
		],
		events: [
			r('change', '(expanded: boolean) => void', '', '展开/收起切换'),
			r('open', '', '', '展开'),
			r('close', '', '', '收起'),
		],
		slots: [
			r('default', '', '', '折叠内容'),
		],
		expose: [
			r('open', '() => void', '', '展开'),
			r('close', '() => void', '', '收起'),
		],
	},
	image: {
		summary: '图片：带加载占位/失败重试/点击预览的增强 image。',
		props: [
			r('src', 'string', "''", '图片地址'),
			r('mode', 'string', "'aspectFill'", '填充模式'),
			r('width', 'number | string', "'100%'", '宽度，数字按 px'),
			r('height', 'number | string', '200', '高度，数字按 px，auto 由内容撑开'),
			r('radius', 'number', '0', '圆角 px'),
			r('showLoading', 'boolean', 'true', '显示加载中动画'),
			r('retry', 'boolean', 'true', '失败后点击可重试'),
			r('preview', 'boolean', 'false', '点击全屏预览'),
			r('previews', 'string[]', '[]', '预览图片列表，默认 [src]'),
			r('customClass', 'string', "''", '追加到根节点的类名'),
		],
		events: [
			r('loading', '', '', '开始加载'),
			r('loaded', '(e) => void', '', '加载完成'),
			r('error', '(e) => void', '', '加载失败'),
			r('click', '', '', '点击（preview=false 时）'),
		],
		slots: [],
	},
	modal: {
		summary: '对话框：函数式 useModal + 组件式两用，asyncClose 支持异步关闭。',
		props: [
			r('global', 'boolean', 'false', '监听全局事件（useModal 默认全局），页面级传 false'),
			r('zIndex', 'number', '1100', '层级'),
			r('maskClosable', 'boolean', 'true', '点击遮罩关闭'),
			r('customClass', 'string', "''", '追加到根节点的类名'),
			r('customStyle', 'string', "''", '追加到根节点的内联样式'),
		],
		events: [
			r('confirm', '', '', '点击确认'),
			r('cancel', '', '', '点击取消'),
			r('close', '', '', '关闭'),
		],
		slots: [],
		expose: [
			r('useModal().show', '(options) => void', '', '仅确认按钮'),
			r('useModal().confirm', '(options) => void', '', '确认 + 取消'),
			r('useModal().confirmAsync', '(options) => Promise<boolean>', '', 'Promise 版确认'),
			r('useModal().alertAsync', '(options) => Promise<boolean>', '', 'Promise 版提示'),
			r('useModal().clearLoading', '() => void', '', '清除 asyncClose 的确认按钮 loading'),
		],
	},
	toast: {
		summary: '轻提示：函数式 useToast + `<xq-toast global />` 实例承接，无实例时回退 uni.showToast。',
		props: [
			r('global', 'boolean', 'false', '监听全局事件（useToast 默认全局），页面级传 false'),
			r('zIndex', 'number', '1000', '层级'),
			r('customClass', 'string', "''", '追加到根节点的类名'),
			r('customStyle', 'string', "''", '追加到根节点的内联样式'),
		],
		events: [],
		slots: [],
		expose: [
			r('useToast().show', "(titleOrOptions) => void", '', '显示，options 含 title/type/duration/position/mask/icon'),
			r('useToast().success', '(titleOrOptions) => void', '', '成功图标'),
			r('useToast().error', '(titleOrOptions) => void', '', '失败图标'),
			r('useToast().warning', '(titleOrOptions) => void', '', '警告图标'),
			r('useToast().info', '(titleOrOptions) => void', '', '信息图标'),
			r('useToast().loading', '(titleOrOptions) => void', '', '加载中，常驻需 close()'),
			r('useToast().close', '() => void', '', '关闭'),
		],
	},
	'config-provider': {
		summary: '全局配置：把当前主题类名与运行时 CSS 变量打到根节点，建议每页根部包一层。',
		props: [
			r('customClass', 'string', "''", '追加到根节点的类名'),
			r('customStyle', 'string', "''", '追加到根节点的内联样式'),
		],
		events: [],
		slots: [
			r('default', '', '', '页面内容'),
		],
		expose: [
			r('configProvider', '状态对象', '', '响应式主题状态（setTheme/setColors），主题切换自动生效'),
		],
	},
}

/** 取某个组件的文档；未实现文档时返回 null */
export function getDoc(name: string): ComponentDoc | null {
	return docs[name] || null
}

export default docs
