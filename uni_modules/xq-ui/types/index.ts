/**
 * Xq UI X 公共类型统一出口。
 *
 * 外部导入方式（推荐）：
 * ```ts
 * import type {
 *   XqButtonType, XqPickerOption, XqTheme, XqOptions,
 *   XqUseToast, XqModalPayload, RequestOptions,
 * } from '@/uni_modules/xq-ui'
 * ```
 * 也可以直接从本文件导入：
 * ```ts
 * import type { XqButtonType } from '@/uni_modules/xq-ui/types'
 * ```
 *
 * 收录原则：
 *   - 只收录「业务方会用到」的类型：Props / Events / Expose / 数据结构 / 安装选项 / hook 返回值 / 请求配置。
 *   - 内部实现细节（表单校验器、二维码编码器、水印平铺算法、tooltip 总线）不在此导出。
 *   - 全部为 `type` 导出，零运行时副作用，uni-app x 各端编译不受影响。
 */

/* ---------- 1. 全局基础类型 ---------- */
export type {
	DarkMode,
	DebugMode,
	ThemeType,
	XqThemeColor,
	ColorType,
	XqTheme,
	XqColorName,
	XqLocale,
	XqLocaleSchema,
	XqLocaleNamespace,
	XqLocaleKey,
	XqFlatLocaleKeys,
	XqThemeOptions,
	XqLocaleOptions,
	XqOptions,
	TabbarItem,
	TabsItem,
	SafeAreaInsets,
	XqRect,
} from './global'

/* ---------- 2. 运行时配置（config / zIndex / 主题 token） ---------- */
export type { XqConfig, XqSize, XqDebugLevel, XqDebugMode, XqDarkMode } from '../libs/config/config'
export type { XqZIndexConfig } from '../libs/config/zIndex-types'
export type { DefaultThemeConfig, GlobalCssOption, ResolvedThemeOption, RootPayload } from '../libs/util/config-provider'
export type { SystemTheme } from '../libs/util/system-theme'

/* ---------- 3. Hooks 返回值 / 选项 ---------- */
export type { XqUseToast, XqUseToastOptions, XqUseToastConfig } from '../libs/hooks/useToast'
export type { XqUseModal, XqUseModalOptions } from '../libs/hooks/useModal'
export type { XqTReplacements, XqNamespacedT, XqLocaleNsKey } from '../libs/hooks/useLocale'
export type { XqFormInjectResult } from '../libs/hooks/useFormInject'
export type { XqCountDownOptions } from '../libs/hooks/useCountDown'
export type { XqRouteResult, XqRouterConfig, XqRouteIntercept } from '../libs/hooks/useRouter'

/* ---------- 4. 请求层 ---------- */
export type {
	RequestOptions,
	RequestConfig,
	RequestInterceptor,
	RequestMeta,
	HttpPluginOptions,
} from '../libs/request/index'

/* ---------- 5. 函数式 API 负载与工具函数数据结构 ---------- */
export type { XqToastPayload } from '../components/xq-toast/service'
export type { XqModalPayload } from '../components/xq-modal/service'
export type { XqToastFnOptions } from '../libs/function/toast'
export type { XqIconName } from '../libs/icon/codes'
export type {
	XqFileSource,
	ResolvedFile,
	XqFileErrorStage,
} from '../libs/function/file-source'
export type { XqFileKind, XqFileInfo } from '../libs/function/file-type'
export type { DataUrlParts } from '../libs/function/base64'
export type { MdNode, MdInline, MdAlign, MdListItem } from '../libs/function/markdown'
export type { CsvResult } from '../libs/function/csv'
export type { XlsxResult, XlsxSheet } from '../libs/function/xlsx'
export type { XqColorFormat, XqColorHsv, XqColorParsed } from '../libs/function/colorPicker'
export type {
	XqRegionNode,
	XqRegionLevel,
	XqRegionOptions,
	XqRegionPath,
	XqPickerColumnOption,
} from '../libs/region'

/* ---------- 6. 组件类型（按目录字母序；全量，含子组件） ---------- */
export type * from '../components/xq-action-sheet/types'
export type * from '../components/xq-alert-tips/types'
export type * from '../components/xq-auto-complete/types'
export type * from '../components/xq-avatar/types'
export type * from '../components/xq-avatar-cropper/types'
export type * from '../components/xq-avatar-group/types'
export type * from '../components/xq-back-top/types'
export type * from '../components/xq-badge/types'
export type * from '../components/xq-button/types'
export type * from '../components/xq-button-group/types'
export type * from '../components/xq-calendar/types'
export type * from '../components/xq-card/types'
export type * from '../components/xq-cell/types'
export type * from '../components/xq-cell-group/types'
export type * from '../components/xq-checkbox/types'
export type * from '../components/xq-checkbox-group/types'
export type * from '../components/xq-circle-progress/types'
export type * from '../components/xq-col/types'
export type * from '../components/xq-collapse/types'
export type { XqCollapseItemProps, XqCollapseItemChange } from '../components/xq-collapse-item/types'
export type * from '../components/xq-color-picker/types'
export type * from '../components/xq-color-picker-panel/types'
export type * from '../components/xq-config-provider/types'
export type * from '../components/xq-count-down/types'
export type * from '../components/xq-count-to/types'
export type { XqDatePickerValue, XqDatePickerConfirm } from '../components/xq-date-picker/types'
export type * from '../components/xq-date-picker-pane/types'
export type * from '../components/xq-descriptions/types'
export type { XqDescriptionsItemProps } from '../components/xq-descriptions-item/types'
export type * from '../components/xq-divider/types'
export type * from '../components/xq-dropdown/types'
export type * from '../components/xq-dropdown-item/types'
export type * from '../components/xq-dropdown-menu/types'
export type * from '../components/xq-empty/types'
export type * from '../components/xq-fab/types'
export type { XqFilePreviewMode } from '../components/xq-file-preview/types'
export type * from '../components/xq-file-viewer/types'
export type * from '../components/xq-form/types'
// xq-form-item/types.ts 全部为 xq-form 类型的重导出，统一从 xq-form 导出
// （XqFormFieldContext / XqFormRule / XqFormValidateError 等）
export type * from '../components/xq-full-screen/types'
export type * from '../components/xq-gap/types'
export type * from '../components/xq-grid/types'
export type * from '../components/xq-icon/types'
export type * from '../components/xq-idcard-upload/types'
export type * from '../components/xq-image/types'
export type * from '../components/xq-index-item/types'
export type * from '../components/xq-index-list/types'
export type * from '../components/xq-input/types'
export type * from '../components/xq-input-otp/types'
export type * from '../components/xq-keyboard/types'
export type * from '../components/xq-lazy-load/types'
export type * from '../components/xq-link/types'
export type * from '../components/xq-loading/types'
export type * from '../components/xq-loading-popup/types'
export type * from '../components/xq-loadmore/types'
export type * from '../components/xq-mask/types'
export type * from '../components/xq-md-inline/types'
// xq-modal/types.ts 仅重导出 service.ts 的 XqModalPayload（已在第 5 节导出）
export type * from '../components/xq-navbar/types'
export type * from '../components/xq-no-network/types'
export type * from '../components/xq-notice-bar/types'
export type * from '../components/xq-number-box/types'
export type * from '../components/xq-pagination/types'
export type * from '../components/xq-picker/types'
export type * from '../components/xq-popconfirm/types'
export type * from '../components/xq-popup/types'
export type * from '../components/xq-progress/types'
export type * from '../components/xq-qrcode/types'
export type * from '../components/xq-radio/types'
export type * from '../components/xq-radio-group/types'
export type * from '../components/xq-rate/types'
export type * from '../components/xq-read-more/types'
export type * from '../components/xq-root-portal/types'
export type * from '../components/xq-row/types'
export type * from '../components/xq-safe-bottom/types'
export type * from '../components/xq-search/types'
export type * from '../components/xq-section/types'
export type * from '../components/xq-select/types'
export type * from '../components/xq-signature/types'
export type * from '../components/xq-skeleton/types'
export type * from '../components/xq-slider/types'
export type * from '../components/xq-statistic/types'
export type * from '../components/xq-status-bar/types'
export type * from '../components/xq-step/types'
export type * from '../components/xq-steps/types'
export type * from '../components/xq-sticky/types'
export type * from '../components/xq-subsection/types'
export type * from '../components/xq-swipe-action/types'
export type { XqSwipeGroupProvide } from '../components/xq-swipe-action-group/types'
export type * from '../components/xq-swiper/types'
export type * from '../components/xq-switch/types'
export type * from '../components/xq-tabbar/types'
export type * from '../components/xq-table/types'
export type { XqTableColumnProps, XqTableColumnPropsInterface } from '../components/xq-table-column/types'
export type { XqTableColumnType, XqTableFilterOption, XqTableColumn, XqTableSelectable, XqTablePlusInstance } from '../components/xq-table-plus/types'
export type * from '../components/xq-tabs/types'
export type * from '../components/xq-tag/types'
export type { XqTdProps } from '../components/xq-td/types'
export type * from '../components/xq-text/types'
export type * from '../components/xq-textarea/types'
export type { XqThProps, XqThSortChange } from '../components/xq-th/types'
export type * from '../components/xq-time-line/types'
export type { XqTimeLineItemProps } from '../components/xq-time-line-item/types'
export type * from '../components/xq-time-picker/types'
export type * from '../components/xq-time-select/types'
export type * from '../components/xq-toast/types'
export type * from '../components/xq-tooltip/types'
export type * from '../components/xq-top-tips/types'
export type * from '../components/xq-tour/types'
export type { XqTourOverlayProps } from '../components/xq-tour-overlay/types'
export type { XqTourStepProps } from '../components/xq-tour-step/types'
export type * from '../components/xq-tr/types'
export type * from '../components/xq-transfer/types'
export type * from '../components/xq-transition/types'
export type * from '../components/xq-tree/types'
export type * from '../components/xq-tree-select/types'
export type * from '../components/xq-upload/types'
export type * from '../components/xq-verification-code/types'
export type * from '../components/xq-virtual-list/types'
export type * from '../components/xq-waterfall/types'
export type * from '../components/xq-watermark/types'
