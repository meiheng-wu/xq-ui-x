/**
 * 组件清单：演示应用"组件"页签的数据源。
 *
 * - path 指向分包里的页面；title / titleEn 为中英文名；desc / descEn 为描述。
 * - key 与库组件目录名（去掉 xq- 前缀）一致，用于定位 demo-<key> 组件。
 *
 * 分包：componentsA（表单 + 部分基础）、componentsB（反馈 + 导航）、componentsC（布局 + 数据展示 + 其他）
 */
export interface ComponentItem {
	path: string
	key: string
	icon: string
	title: string
	titleEn: string
	desc: string
	descEn: string
}

export interface ComponentGroup {
	groupName: string
	groupNameEn: string
	icon: string
	list: ComponentItem[]
}

const list: ComponentGroup[] = [
	{
		groupName: '基础组件',
		groupNameEn: 'Basic components',
		icon: 'basics',
		list: [
			{ path: '/pages/componentsC/color/index', key: 'color', icon: 'color', title: 'Color 色彩', titleEn: 'Color', desc: '主题与配色示例，便于统一项目色彩方案。', descEn: 'Theme and color examples.' },
			{ path: '/pages/componentsA/icon/index', key: 'icon', icon: 'icon', title: 'Icon 图标', titleEn: 'Icon', desc: '图片图标与自定义字体图标，支持尺寸、颜色。', descEn: 'Image and font icons with size and color.' },
			{ path: '/pages/componentsA/button/index', key: 'button', icon: 'button', title: 'Button 按钮', titleEn: 'Button', desc: '基础按钮，支持类型、尺寸、形状、镂空、禁用与加载态。', descEn: 'Button with types, sizes, shapes, plain, disabled and loading.' },
			{ path: '/pages/componentsC/layout/index', key: 'layout', icon: 'layout', title: 'Layout 布局', titleEn: 'Layout', desc: '栅格布局与间距工具。', descEn: 'Row / Col grid and gap.' },
			{ path: '/pages/componentsC/cell/index', key: 'cell', icon: 'cell', title: 'Cell 单元格', titleEn: 'Cell', desc: '列表与设置页的单元格，支持图标、箭头、标签。', descEn: 'Cell items for lists and settings.' },
			{ path: '/pages/componentsC/badge/index', key: 'badge', icon: 'badge', title: 'Badge 徽标数', titleEn: 'Badge', desc: '角标与数量提示。', descEn: 'Corner badge for counts and status.' },
			{ path: '/pages/componentsA/tag/index', key: 'tag', icon: 'tag', title: 'Tag 标签', titleEn: 'Tag', desc: '分类、状态标签。', descEn: 'Tags for categories and status.' },
			{ path: '/pages/componentsC/avatar/index', key: 'avatar', icon: 'avatar', title: 'Avatar 头像', titleEn: 'Avatar', desc: '头像展示，支持形状、尺寸、徽标。', descEn: 'Avatar with shapes, sizes and badge.' },
			{ path: '/pages/componentsA/avatarCropper/index', key: 'avatar-cropper', icon: 'avatar', title: 'ImageCropper 图片剪裁', titleEn: 'Image Cropper', desc: '全屏裁剪图片，圆形 / 方形、拖拽缩放、导出图片。', descEn: 'Full-screen image cropper with circle / square, gestures and export.' },
			{ path: '/pages/componentsC/link/index', key: 'link', icon: 'link', title: 'Link 链接', titleEn: 'Link', desc: '文字链接。', descEn: 'Text link.' },
			{ path: '/pages/componentsC/image/index', key: 'image', icon: 'image', title: 'Image 图片', titleEn: 'Image', desc: '图片展示，支持裁剪模式、懒加载、加载失败占位。', descEn: 'Image with modes, lazy load and fallback.' },
			{ path: '/pages/componentsC/divider/index', key: 'divider', icon: 'divider', title: 'Divider 分割线', titleEn: 'Divider', desc: '区隔内容的分割线。', descEn: 'Section divider.' },
			{ path: '/pages/componentsC/text/index', key: 'text', icon: 'text', title: 'Text 文本', titleEn: 'Text', desc: '文本展示，支持省略、行数、样式。', descEn: 'Text with ellipsis and styles.' },
		],
	},
	{
		groupName: '表单组件',
		groupNameEn: 'Form components',
		icon: 'forms',
		list: [
			{ path: '/pages/componentsA/form/index', key: 'form', icon: 'form', title: 'Form 表单', titleEn: 'Form', desc: '表单容器，支持校验、布局与统一提交。', descEn: 'Form container with validation and submit.' },
			{ path: '/pages/componentsA/formRender/index', key: 'formRender', icon: 'form', title: 'FormRender 配置表单', titleEn: 'FormRender', desc: '传 schema 渲染整张表单，17 种控件与自定义插槽。', descEn: 'Schema-driven form with 17 controls and custom slots.' },
			{ path: '/pages/componentsA/input/index', key: 'input', icon: 'input', title: 'Input 输入框', titleEn: 'Input', desc: '单行输入框。', descEn: 'Single-line input.' },
			{ path: '/pages/componentsA/textarea/index', key: 'textarea', icon: 'textarea', title: 'Textarea 输入框', titleEn: 'Textarea', desc: '多行文本输入，支持字数统计。', descEn: 'Multi-line textarea with count.' },
			{ path: '/pages/componentsA/switch/index', key: 'switch', icon: 'switch', title: 'Switch 开关', titleEn: 'Switch', desc: '开关选择。', descEn: 'Toggle switch.' },
			{ path: '/pages/componentsA/checkbox/index', key: 'checkbox', icon: 'checkbox', title: 'Checkbox 复选框', titleEn: 'Checkbox', desc: '多选框与复选框组。', descEn: 'Checkbox and checkbox group.' },
			{ path: '/pages/componentsA/radio/index', key: 'radio', icon: 'radio', title: 'Radio 单选框', titleEn: 'Radio', desc: '单选框与单选框组。', descEn: 'Radio and radio group.' },
			{ path: '/pages/componentsA/numberBox/index', key: 'number-box', icon: 'numberbox', title: 'NumberBox 步进器', titleEn: 'NumberBox', desc: '数字加减。', descEn: 'Number stepper.' },
			{ path: '/pages/componentsA/slider/index', key: 'slider', icon: 'slider', title: 'Slider 滑块', titleEn: 'Slider', desc: '滑动选择器。', descEn: 'Slider.' },
			{ path: '/pages/componentsA/colorPicker/index', key: 'color-picker', icon: 'color', title: 'ColorPicker 颜色选择器', titleEn: 'ColorPicker', desc: '颜色选择面板，支持透明度与预定义颜色。', descEn: 'Color picker with alpha and predefine.' },
			{ path: '/pages/componentsA/signature/index', key: 'signature', icon: 'code', title: 'Signature 签名板', titleEn: 'Signature', desc: '手写签名板，支持撤销、清空、书写格与导出图片。', descEn: 'Handwriting signature pad with undo, clear, grid and export.' },
			{ path: '/pages/componentsA/rate/index', key: 'rate', icon: 'rate', title: 'Rate 评分', titleEn: 'Rate', desc: '星级评分，支持半选与分段颜色。', descEn: 'Star rating with half and colors.' },
			{ path: '/pages/componentsA/picker/index', key: 'picker', icon: 'picker', title: 'Picker 选择器', titleEn: 'Picker', desc: '底部弹出的列选择器。', descEn: 'Bottom column picker.' },
			{ path: '/pages/componentsA/select/index', key: 'select', icon: 'list', title: 'Select 选择器', titleEn: 'Select', desc: '下拉选择，支持多选、搜索与自动方向。', descEn: 'Dropdown select with multiple, filter and auto placement.' },
			{ path: '/pages/componentsA/treeSelect/index', key: 'tree-select', icon: 'list', title: 'TreeSelect 树形选择', titleEn: 'TreeSelect', desc: '树形下拉选择，支持级联多选、搜索过滤与任意层级选中。', descEn: 'Tree dropdown with cascade multiple, filter and any-level selection.' },
			{ path: '/pages/componentsA/time-select/index', key: 'timeSelect', icon: 'time', title: 'TimeSelect 时间选择', titleEn: 'TimeSelect', desc: '固定时间点选择，支持步长、范围禁用与搜索。', descEn: 'Fixed time-point picker with step, range and filter.' },
			{ path: '/pages/componentsA/timePicker/index', key: 'time-picker', icon: 'time', title: 'TimePicker 时间选择器', titleEn: 'TimePicker', desc: '滚轮时间选择器，支持时分/时分秒、范围选择与时间限制。', descEn: 'Wheel time picker with HH:mm / HH:mm:ss, range and time constraints.' },
			{ path: '/pages/componentsA/transfer/index', key: 'transfer', icon: 'list', title: 'Transfer 穿梭框', titleEn: 'Transfer', desc: '双栏勾选迁移，支持搜索、全选与自定义。', descEn: 'Dual-panel transfer with filter and check-all.' },
			{ path: '/pages/componentsA/search/index', key: 'search', icon: 'search', title: 'Search 搜索', titleEn: 'Search', desc: '搜索框。', descEn: 'Search input.' },
			{ path: '/pages/componentsA/autoComplete/index', key: 'auto-complete', icon: 'search', title: 'AutoComplete 自动完成', titleEn: 'AutoComplete', desc: '输入建议下拉，支持本地过滤与远程搜索。', descEn: 'Input suggestions with local filter and remote search.' },
			{ path: '/pages/componentsA/inputOtp/index', key: 'input-otp', icon: 'search', title: 'InputOtp 一次性密码输入框', titleEn: 'InputOtp', desc: '一次性密码输入，支持掩码与分隔符。', descEn: 'One-time password input.' },
			{ path: '/pages/componentsA/keyboard/index', key: 'keyboard', icon: 'keyboard', title: 'Keyboard 键盘', titleEn: 'Keyboard', desc: '自定义数字 / 身份证 / 车牌键盘。', descEn: 'Custom keyboards.' },
			{ path: '/pages/componentsA/calendar/index', key: 'calendar', icon: 'calendar', title: 'Calendar 日历', titleEn: 'Calendar', desc: '日期选择。', descEn: 'Date picker calendar.' },
			{ path: '/pages/componentsA/datePicker/index', key: 'date-picker', icon: 'calendar', title: 'DatePicker 日期选择器', titleEn: 'DatePicker', desc: '字段 + 弹层日期选择。', descEn: 'Field + panel date picker.' },
			{ path: '/pages/componentsA/datePickerPane/index', key: 'date-picker-pane', icon: 'calendar', title: 'DatePickerPane 日期选择器面板', titleEn: 'DatePickerPane', desc: '嵌入式日期面板，支持月 / 年视图。', descEn: 'Inline date panel with month / year views.' },
			{ path: '/pages/componentsA/upload/index', key: 'upload', icon: 'upload', title: 'Upload 上传', titleEn: 'Upload', desc: '图片 / 文件上传。', descEn: 'Image / file upload.' },
			{ path: '/pages/componentsA/idcardUpload/index', key: 'idcard-upload', icon: 'upload', title: 'IdcardUpload 身份证上传', titleEn: 'IdcardUpload', desc: '正反面取景框模板的证件拍照上传。', descEn: 'ID card upload with front / back frame templates.' },
			{ path: '/pages/componentsA/verificationCode/index', key: 'verification-code', icon: 'code', title: 'VerificationCode 验证码', titleEn: 'Verification Code', desc: '验证码倒计时输入。', descEn: 'Verification code input with countdown.' },
		],
	},
	{
		groupName: '反馈组件',
		groupNameEn: 'Feedback components',
		icon: 'feedback',
		list: [
			{ path: '/pages/componentsB/popup/index', key: 'popup', icon: 'popup', title: 'Popup 弹出层', titleEn: 'Popup', desc: '上、下、左、右、中部弹出。', descEn: 'Popup from any direction.' },
			{ path: '/pages/componentsB/modal/index', key: 'modal', icon: 'modal', title: 'Modal 模态框', titleEn: 'Modal', desc: '确认、提示、异步关闭。', descEn: 'Confirm, alert, async close.' },
			{ path: '/pages/componentsB/toast/index', key: 'toast', icon: 'toast', title: 'Toast 轻提示', titleEn: 'Toast', desc: '自定义样式轻提示。', descEn: 'Custom toast.' },
			{ path: '/pages/componentsB/actionSheet/index', key: 'action-sheet', icon: 'actionsheet', title: 'ActionSheet 操作菜单', titleEn: 'ActionSheet', desc: '底部操作菜单。', descEn: 'Bottom action sheet.' },
			{ path: '/pages/componentsB/alertTips/index', key: 'alert-tips', icon: 'alert', title: 'AlertTips 警告提示', titleEn: 'Alert', desc: '页面内的提示条。', descEn: 'Inline alert.' },
			{ path: '/pages/componentsB/loading/index', key: 'loading', icon: 'loading', title: 'Loading 加载', titleEn: 'Loading', desc: '加载指示器。', descEn: 'Loading indicator.' },
			{ path: '/pages/componentsB/loadmore/index', key: 'loadmore', icon: 'loading', title: 'Loadmore 加载更多', titleEn: 'Loadmore', desc: '列表底部加载更多：加载中 / 没有更多了 / 点击加载。', descEn: 'List footer: loading, no more, or tap to load.' },
			{ path: '/pages/componentsB/loadingPopup/index', key: 'loading-popup', icon: 'loading', title: 'LoadingPopup 加载弹层', titleEn: 'Loading Popup', desc: '全屏加载提示。', descEn: 'Full screen loading.' },
			{ path: '/pages/componentsB/topTips/index', key: 'top-tips', icon: 'toptips', title: 'TopTips 顶部提示', titleEn: 'Top Tips', desc: '顶部滑入的提示条。', descEn: 'Top slide-in tips.' },
			{ path: '/pages/componentsB/transition/index', key: 'transition', icon: 'transition', title: 'Transition 过渡', titleEn: 'Transition', desc: '进出场动画。', descEn: 'Enter / leave animation.' },
			{ path: '/pages/componentsB/mask/index', key: 'mask', icon: 'mask', title: 'Mask 遮罩层', titleEn: 'Mask', desc: '遮罩层。', descEn: 'Mask overlay.' },
			{ path: '/pages/componentsB/fullScreen/index', key: 'full-screen', icon: 'fullscreen', title: 'FullScreen 全屏引导', titleEn: 'Full Screen', desc: '挂载即弹出的全屏升级引导。', descEn: 'Full screen upgrade prompt.' },
			{ path: '/pages/componentsB/tour/index', key: 'tour', icon: 'other', title: 'Tour 漫游式引导', titleEn: 'Tour', desc: '分步引导气泡，遮罩挖空聚焦目标。', descEn: 'Step-by-step guide bubble with mask cut-out.' },
			{ path: '/pages/componentsB/swipeAction/index', key: 'swipe-action', icon: 'other', title: 'SwipeAction 滑动操作', titleEn: 'Swipe Action', desc: '左滑单元格露出操作按钮，支持自定义操作区插槽。', descEn: 'Swipe cell left to reveal action buttons with custom slot.' },
		],
	},
	{
		groupName: '导航组件',
		groupNameEn: 'Navigation components',
		icon: 'nav',
		list: [
			{ path: '/pages/componentsB/navbar/index', key: 'navbar', icon: 'navbar', title: 'Navbar 导航栏', titleEn: 'Navbar', desc: '自定义页面导航栏。', descEn: 'Custom page navbar.' },
			{ path: '/pages/componentsB/tabs/index', key: 'tabs', icon: 'tabs', title: 'Tabs 标签', titleEn: 'Tabs', desc: '可滚动标签页，滑块跟随。', descEn: 'Scrollable tabs with slider.' },
			{ path: '/pages/componentsB/tabbar/index', key: 'tabbar', icon: 'tabbar', title: 'Tabbar 标签栏', titleEn: 'Tabbar', desc: '底部导航栏。', descEn: 'Bottom tab bar.' },
			{ path: '/pages/componentsB/steps/index', key: 'steps', icon: 'steps', title: 'Steps 步骤条', titleEn: 'Steps', desc: '步骤条。', descEn: 'Step indicator.' },
			{ path: '/pages/componentsB/backTop/index', key: 'back-top', icon: 'backtop', title: 'BackTop 返回顶部', titleEn: 'BackTop', desc: '回到顶部按钮。', descEn: 'Back to top button.' },
			{ path: '/pages/componentsB/sticky/index', key: 'sticky', icon: 'sticky', title: 'Sticky 吸顶', titleEn: 'Sticky', desc: '吸顶布局。', descEn: 'Sticky layout.' },
			{ path: '/pages/componentsB/subsection/index', key: 'subsection', icon: 'subsection', title: 'Subsection 分段器', titleEn: 'Subsection', desc: '分段选择器。', descEn: 'Segmented control.' },
			{ path: '/pages/componentsB/section/index', key: 'section', icon: 'section', title: 'Section 章节标题', titleEn: 'Section', desc: '带"更多"的章节标题。', descEn: 'Section title with more.' },
			{ path: '/pages/componentsB/indexList/index', key: 'index-list', icon: 'indexlist', title: 'IndexList 索引列表', titleEn: 'Index List', desc: '字母索引列表。', descEn: 'Alphabet index list.' },
			{ path: '/pages/componentsB/virtualList/index', key: 'virtual-list', icon: 'list', title: 'VirtualList 虚拟长列表', titleEn: 'Virtual List', desc: '万级数据只渲染可视区，支持分组吸顶。', descEn: 'Renders only the visible window; grouped sticky headers.' },
			{ path: '/pages/componentsB/dropdown/index', key: 'dropdown', icon: 'dropdown', title: 'Dropdown 下拉菜单', titleEn: 'Dropdown', desc: '按钮 / 按钮组触发的下拉菜单，command 指令派发。', descEn: 'Dropdown menu with button trigger, placement and command.' },
			{ path: '/pages/componentsB/tooltip/index', key: 'tooltip', icon: 'dropdown', title: 'Tooltip 文字提示', titleEn: 'Tooltip', desc: '悬停 / 点按气泡提示，12 个方位与明暗主题。', descEn: 'Hover / tap tooltip with 12 placements and effects.' },
			{ path: '/pages/componentsB/popconfirm/index', key: 'popconfirm', icon: 'dropdown', title: 'Popconfirm 气泡确认框', titleEn: 'Popconfirm', desc: '点击元素的气泡确认框，确认 / 取消按钮与自定义操作区。', descEn: 'Bubble confirm box with confirm / cancel actions.' },
		],
	},
	{
		groupName: '数据展示',
		groupNameEn: 'Data display',
		icon: 'data',
		list: [
			{ path: '/pages/componentsC/empty/index', key: 'empty', icon: 'empty', title: 'Empty 空状态', titleEn: 'Empty', desc: '空状态占位。', descEn: 'Empty state placeholder.' },
			{ path: '/pages/componentsC/progress/index', key: 'progress', icon: 'progress', title: 'Progress 进度条', titleEn: 'Progress', desc: '线形 / 环形 / 仪表盘进度。', descEn: 'Line, circle and dashboard progress.' },
			{ path: '/pages/componentsC/qrcode/index', key: 'qrcode', icon: 'code', title: 'Qrcode 二维码', titleEn: 'Qrcode', desc: '生成二维码，支持纠错级别、主题色、静区与中央 logo 插槽。', descEn: 'QR code with EC level, theme colors, quiet zone and center slot.' },
			{ path: '/pages/componentsC/poster/index', key: 'poster', icon: 'image', title: 'Poster 分享海报', titleEn: 'Poster', desc: '分享海报：标题 / 描述 / 封面 / 价格 / 标签与二维码合成为图片，支持保存相册。', descEn: 'Share poster with title, cover, price, tags and QR code, saved as image.' },
			{ path: '/pages/componentsC/filePreview/index', key: 'file-preview', icon: 'image', title: 'FilePreview 文件预览', titleEn: 'FilePreview', desc: '多格式文件预览：图片 / PDF / Office / Markdown / 文本 / CSV，支持 URL、本地路径、二进制与 base64 四种来源。', descEn: 'Multi-format file preview: image / PDF / Office / Markdown / text / CSV from URL, local path, ArrayBuffer or base64.' },
			{ path: '/pages/componentsC/skeleton/index', key: 'skeleton', icon: 'skeleton', title: 'Skeleton 骨架屏', titleEn: 'Skeleton', desc: '加载占位骨架。', descEn: 'Loading skeleton.' },
			{ path: '/pages/componentsC/collapse/index', key: 'collapse', icon: 'collapse', title: 'Collapse 折叠面板', titleEn: 'Collapse', desc: '折叠面板。', descEn: 'Collapsible panels.' },
			{ path: '/pages/componentsC/descriptions/index', key: 'descriptions', icon: 'list', title: 'Descriptions 描述列表', titleEn: 'Descriptions', desc: '列表形式展示多个字段，支持边框、尺寸、垂直排列与跨行跨列。', descEn: 'Field list with border, sizes, vertical direction and span/rowspan.' },
			{ path: '/pages/componentsC/countDown/index', key: 'count-down', icon: 'countdown', title: 'CountDown 倒计时', titleEn: 'CountDown', desc: '倒计时。', descEn: 'Countdown.' },
			{ path: '/pages/componentsC/countTo/index', key: 'count-to', icon: 'countto', title: 'CountTo 数字滚动', titleEn: 'CountTo', desc: '数字滚动到目标值。', descEn: 'Count up animation.' },
			{ path: '/pages/componentsC/statistic/index', key: 'statistic', icon: 'statistic', title: 'Statistic 统计数值', titleEn: 'Statistic', desc: '标题 + 数值 + 前后缀的统计展示。', descEn: 'Statistic number with title and affixes.' },
			{ path: '/pages/componentsC/swiper/index', key: 'swiper', icon: 'swiper', title: 'Swiper 轮播', titleEn: 'Swiper', desc: '轮播图，带指示器与标题。', descEn: 'Carousel with indicators and title.' },
			{ path: '/pages/componentsC/noticeBar/index', key: 'notice-bar', icon: 'notice', title: 'NoticeBar 通告栏', titleEn: 'Notice Bar', desc: '横向 / 纵向滚动通告。', descEn: 'Scrolling notice.' },
			{ path: '/pages/componentsC/table/index', key: 'table', icon: 'table', title: 'Table 表格', titleEn: 'Table', desc: '组合式 / 声明式表格。', descEn: 'Composable / declarative table.' },
			{ path: '/pages/componentsC/tree/index', key: 'tree', icon: 'list', title: 'Tree 树形控件', titleEn: 'Tree', desc: '层级展示，支持复选级联、过滤、懒加载与增删节点。', descEn: 'Hierarchical view with cascade check, filter, lazy load and node editing.' },
			{ path: '/pages/componentsC/table-plus/index', key: 'table-plus', icon: 'table', title: 'TablePlus 数据表格', titleEn: 'Table Plus', desc: 'columns 数据驱动表格。', descEn: 'Columns-driven data table.' },
		{ path: '/pages/componentsC/tree-table/index', key: 'tree-table', icon: 'table', title: 'TreeTable 树形表格', titleEn: 'Tree Table', desc: '树形数据与懒加载：层级展开缩进、层内排序、级联多选。', descEn: 'Tree data with lazy load, level sorting and cascade selection.' },
			{ path: '/pages/componentsC/pagination/index', key: 'pagination', icon: 'pagination', title: 'Pagination 分页', titleEn: 'Pagination', desc: '分页器。', descEn: 'Pagination.' },
			{ path: '/pages/componentsC/timeLine/index', key: 'time-line', icon: 'timeline', title: 'TimeLine 时间线', titleEn: 'TimeLine', desc: '时间轴：节点 + 时间戳，支持类型 / 颜色 / 图标 / 居中 / 左右交替 / 逆序。', descEn: 'Timeline with timestamps, node type / color / icon, center, alternate and reverse.' },
			{ path: '/pages/componentsC/waterfall/index', key: 'waterfall', icon: 'waterfall', title: 'Waterfall 瀑布流', titleEn: 'Waterfall', desc: '瀑布流布局。', descEn: 'Waterfall layout.' },
			{ path: '/pages/componentsC/lazyLoad/index', key: 'lazy-load', icon: 'lazyload', title: 'LazyLoad 图片懒加载', titleEn: 'LazyLoad', desc: '图片懒加载。', descEn: 'Lazy image load.' },
			{ path: '/pages/componentsC/readMore/index', key: 'read-more', icon: 'readmore', title: 'ReadMore 阅读更多', titleEn: 'ReadMore', desc: '展开 / 收起长文。', descEn: 'Expand / collapse long text.' },
			{ path: '/pages/componentsC/card/index', key: 'card', icon: 'card', title: 'Card 卡片', titleEn: 'Card', desc: '卡片容器。', descEn: 'Card container.' },
			{ path: '/pages/componentsC/grid/index', key: 'grid', icon: 'grid', title: 'Grid 宫格', titleEn: 'Grid', desc: '宫格布局。', descEn: 'Grid layout.' },
			{ path: '/pages/componentsC/fab/index', key: 'fab', icon: 'fab', title: 'Fab 悬浮按钮', titleEn: 'Fab', desc: '悬浮操作按钮。', descEn: 'Floating action button.' },
		],
	},
	{
		groupName: '其他',
		groupNameEn: 'Other',
		icon: 'other',
		list: [
			{ path: '/pages/componentsC/gap/index', key: 'gap', icon: 'gap', title: 'Gap 间隔槽', titleEn: 'Gap', desc: '区间隔槽。', descEn: 'Spacing gap.' },
			{ path: '/pages/componentsC/safeBottom/index', key: 'safe-bottom', icon: 'safe', title: 'SafeBottom 底部安全区', titleEn: 'Safe Bottom', desc: '底部安全区占位。', descEn: 'Bottom safe area.' },
			{ path: '/pages/componentsC/statusBar/index', key: 'status-bar', icon: 'status', title: 'StatusBar 状态栏', titleEn: 'Status Bar', desc: '状态栏占位。', descEn: 'Status bar placeholder.' },
			{ path: '/pages/componentsB/noNetwork/index', key: 'no-network', icon: 'nonetwork', title: 'NoNetwork 无网络', titleEn: 'No Network', desc: '无网络提示。', descEn: 'No network tip.' },
			{ path: '/pages/componentsB/rootPortal/index', key: 'root-portal', icon: 'portal', title: 'RootPortal 根门户', titleEn: 'Root Portal', desc: '把内容挂到页面根层。', descEn: 'Mount content to root.' },
			{ path: '/pages/componentsC/configProvider/index', key: 'config-provider', icon: 'other', title: 'ConfigProvider 配置容器', titleEn: 'ConfigProvider', desc: '主题、暗黑、语言、尺寸与层级全局配置。', descEn: 'Global theme, dark mode, locale, size and z-index config.' },
			{ path: '/pages/componentsC/watermark/index', key: 'watermark', icon: 'other', title: 'Watermark 水印', titleEn: 'Watermark', desc: '平铺半透明文字水印，支持多行、旋转、间距与全屏。', descEn: 'Tiled text watermark with multi-line, rotation, gap and fullscreen.' },
		],
	},
]

export default list
