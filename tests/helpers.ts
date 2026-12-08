import { mount, type MountingOptions } from '@vue/test-utils'
import type { Component } from 'vue'
import XqIcon from '../uni_modules/xq-ui/components/xq-icon/xq-icon.uvue'
import XqBadge from '../uni_modules/xq-ui/components/xq-badge/xq-badge.uvue'
import XqButton from '../uni_modules/xq-ui/components/xq-button/xq-button.uvue'
import XqPopup from '../uni_modules/xq-ui/components/xq-popup/xq-popup.uvue'
import XqDatePickerPane from '../uni_modules/xq-ui/components/xq-date-picker-pane/xq-date-picker-pane.uvue'
import XqProgress from '../uni_modules/xq-ui/components/xq-progress/xq-progress.uvue'
import XqLoading from '../uni_modules/xq-ui/components/xq-loading/xq-loading.uvue'
import XqLoadmore from '../uni_modules/xq-ui/components/xq-loadmore/xq-loadmore.uvue'
import XqVirtualList from '../uni_modules/xq-ui/components/xq-virtual-list/xq-virtual-list.uvue'
import XqEmpty from '../uni_modules/xq-ui/components/xq-empty/xq-empty.uvue'
import XqMdInline from '../uni_modules/xq-ui/components/xq-md-inline/xq-md-inline.uvue'
import XqFileViewer from '../uni_modules/xq-ui/components/xq-file-viewer/xq-file-viewer.uvue'
import XqMask from '../uni_modules/xq-ui/components/xq-mask/xq-mask.uvue'
import XqNavbar from '../uni_modules/xq-ui/components/xq-navbar/xq-navbar.uvue'
import XqTabbar from '../uni_modules/xq-ui/components/xq-tabbar/xq-tabbar.uvue'
import XqTabs from '../uni_modules/xq-ui/components/xq-tabs/xq-tabs.uvue'
import XqSubsection from '../uni_modules/xq-ui/components/xq-subsection/xq-subsection.uvue'
import XqSwiper from '../uni_modules/xq-ui/components/xq-swiper/xq-swiper.uvue'
import XqSwipeAction from '../uni_modules/xq-ui/components/xq-swipe-action/xq-swipe-action.uvue'
import XqSwipeActionGroup from '../uni_modules/xq-ui/components/xq-swipe-action-group/xq-swipe-action-group.uvue'
import XqCollapse from '../uni_modules/xq-ui/components/xq-collapse/xq-collapse.uvue'
import XqCollapseItem from '../uni_modules/xq-ui/components/xq-collapse-item/xq-collapse-item.uvue'
import XqDropdown from '../uni_modules/xq-ui/components/xq-dropdown/xq-dropdown.uvue'
import XqDropdownItem from '../uni_modules/xq-ui/components/xq-dropdown-item/xq-dropdown-item.uvue'
import XqDropdownMenu from '../uni_modules/xq-ui/components/xq-dropdown-menu/xq-dropdown-menu.uvue'
import XqPicker from '../uni_modules/xq-ui/components/xq-picker/xq-picker.uvue'
import XqSelect from '../uni_modules/xq-ui/components/xq-select/xq-select.uvue'
import XqRadio from '../uni_modules/xq-ui/components/xq-radio/xq-radio.uvue'
import XqCheckbox from '../uni_modules/xq-ui/components/xq-checkbox/xq-checkbox.uvue'
import XqSwitch from '../uni_modules/xq-ui/components/xq-switch/xq-switch.uvue'
import XqSlider from '../uni_modules/xq-ui/components/xq-slider/xq-slider.uvue'
import XqNumberBox from '../uni_modules/xq-ui/components/xq-number-box/xq-number-box.uvue'
import XqRate from '../uni_modules/xq-ui/components/xq-rate/xq-rate.uvue'
import XqUpload from '../uni_modules/xq-ui/components/xq-upload/xq-upload.uvue'
import XqIdcardUpload from '../uni_modules/xq-ui/components/xq-idcard-upload/xq-idcard-upload.uvue'
import XqTooltip from '../uni_modules/xq-ui/components/xq-tooltip/xq-tooltip.uvue'
import XqPopconfirm from '../uni_modules/xq-ui/components/xq-popconfirm/xq-popconfirm.uvue'
import XqModal from '../uni_modules/xq-ui/components/xq-modal/xq-modal.uvue'
import XqActionSheet from '../uni_modules/xq-ui/components/xq-action-sheet/xq-action-sheet.uvue'
import XqToast from '../uni_modules/xq-ui/components/xq-toast/xq-toast.uvue'
import XqTopTips from '../uni_modules/xq-ui/components/xq-top-tips/xq-top-tips.uvue'
import XqLoadingPopup from '../uni_modules/xq-ui/components/xq-loading-popup/xq-loading-popup.uvue'
import XqTransition from '../uni_modules/xq-ui/components/xq-transition/xq-transition.uvue'
import XqRootPortal from '../uni_modules/xq-ui/components/xq-root-portal/xq-root-portal.uvue'
import XqFullScreen from '../uni_modules/xq-ui/components/xq-full-screen/xq-full-screen.uvue'
import XqSafeBottom from '../uni_modules/xq-ui/components/xq-safe-bottom/xq-safe-bottom.uvue'
import XqStatusBar from '../uni_modules/xq-ui/components/xq-status-bar/xq-status-bar.uvue'
import XqNoNetwork from '../uni_modules/xq-ui/components/xq-no-network/xq-no-network.uvue'
import XqBackTop from '../uni_modules/xq-ui/components/xq-back-top/xq-back-top.uvue'
import XqSticky from '../uni_modules/xq-ui/components/xq-sticky/xq-sticky.uvue'
import XqIndexList from '../uni_modules/xq-ui/components/xq-index-list/xq-index-list.uvue'
import XqIndexItem from '../uni_modules/xq-ui/components/xq-index-item/xq-index-item.uvue'
import XqGrid from '../uni_modules/xq-ui/components/xq-grid/xq-grid.uvue'
import XqRow from '../uni_modules/xq-ui/components/xq-row/xq-row.uvue'
import XqCol from '../uni_modules/xq-ui/components/xq-col/xq-col.uvue'
import XqAvatar from '../uni_modules/xq-ui/components/xq-avatar/xq-avatar.uvue'
import XqAvatarGroup from '../uni_modules/xq-ui/components/xq-avatar-group/xq-avatar-group.uvue'
import XqAvatarCropper from '../uni_modules/xq-ui/components/xq-avatar-cropper/xq-avatar-cropper.uvue'
import XqCard from '../uni_modules/xq-ui/components/xq-card/xq-card.uvue'
import XqTag from '../uni_modules/xq-ui/components/xq-tag/xq-tag.uvue'
import XqText from '../uni_modules/xq-ui/components/xq-text/xq-text.uvue'
import XqLink from '../uni_modules/xq-ui/components/xq-link/xq-link.uvue'
import XqDivider from '../uni_modules/xq-ui/components/xq-divider/xq-divider.uvue'
import XqStatistic from '../uni_modules/xq-ui/components/xq-statistic/xq-statistic.uvue'
import XqDescriptions from '../uni_modules/xq-ui/components/xq-descriptions/xq-descriptions.uvue'
import XqDescriptionsItem from '../uni_modules/xq-ui/components/xq-descriptions-item/xq-descriptions-item.uvue'
import XqCell from '../uni_modules/xq-ui/components/xq-cell/xq-cell.uvue'
import XqCellGroup from '../uni_modules/xq-ui/components/xq-cell-group/xq-cell-group.uvue'
import XqImage from '../uni_modules/xq-ui/components/xq-image/xq-image.uvue'
import XqLazyLoad from '../uni_modules/xq-ui/components/xq-lazy-load/xq-lazy-load.uvue'
import XqWaterfall from '../uni_modules/xq-ui/components/xq-waterfall/xq-waterfall.uvue'
import XqWatermark from '../uni_modules/xq-ui/components/xq-watermark/xq-watermark.uvue'
import XqQrcode from '../uni_modules/xq-ui/components/xq-qrcode/xq-qrcode.uvue'
import XqPoster from '../uni_modules/xq-ui/components/xq-poster/xq-poster.uvue'
import XqSignature from '../uni_modules/xq-ui/components/xq-signature/xq-signature.uvue'
import XqSkeleton from '../uni_modules/xq-ui/components/xq-skeleton/xq-skeleton.uvue'
import XqStep from '../uni_modules/xq-ui/components/xq-step/xq-step.uvue'
import XqSteps from '../uni_modules/xq-ui/components/xq-steps/xq-steps.uvue'
import XqTour from '../uni_modules/xq-ui/components/xq-tour/xq-tour.uvue'
import XqTourOverlay from '../uni_modules/xq-ui/components/xq-tour-overlay/xq-tour-overlay.uvue'
import XqTourStep from '../uni_modules/xq-ui/components/xq-tour-step/xq-tour-step.uvue'
import XqTransition from '../uni_modules/xq-ui/components/xq-transition/xq-transition.uvue'
import XqCircleProgress from '../uni_modules/xq-ui/components/xq-circle-progress/xq-circle-progress.uvue'
import XqCountTo from '../uni_modules/xq-ui/components/xq-count-to/xq-count-to.uvue'
import XqCountDown from '../uni_modules/xq-ui/components/xq-count-down/xq-count-down.uvue'
import XqVerificationCode from '../uni_modules/xq-ui/components/xq-verification-code/xq-verification-code.uvue'
import XqInputOtp from '../uni_modules/xq-ui/components/xq-input-otp/xq-input-otp.uvue'
import XqKeyboard from '../uni_modules/xq-ui/components/xq-keyboard/xq-keyboard.uvue'
import XqSearch from '../uni_modules/xq-ui/components/xq-search/xq-search.uvue'
import XqAutoComplete from '../uni_modules/xq-ui/components/xq-auto-complete/xq-auto-complete.uvue'
import XqTextarea from '../uni_modules/xq-ui/components/xq-textarea/xq-textarea.uvue'
import XqReadMore from '../uni_modules/xq-ui/components/xq-read-more/xq-read-more.uvue'
import XqGap from '../uni_modules/xq-ui/components/xq-gap/xq-gap.uvue'
import XqSection from '../uni_modules/xq-ui/components/xq-section/xq-section.uvue'
import XqColorPicker from '../uni_modules/xq-ui/components/xq-color-picker/xq-color-picker.uvue'
import XqColorPickerPanel from '../uni_modules/xq-ui/components/xq-color-picker-panel/xq-color-picker-panel.uvue'
import XqForm from '../uni_modules/xq-ui/components/xq-form/xq-form.uvue'
import XqFormItem from '../uni_modules/xq-ui/components/xq-form-item/xq-form-item.uvue'
import XqFormControl from '../uni_modules/xq-ui/components/xq-form-control/xq-form-control.uvue'
import XqFormRender from '../uni_modules/xq-ui/components/xq-form-render/xq-form-render.uvue'
import XqTable from '../uni_modules/xq-ui/components/xq-table/xq-table.uvue'
import XqTableColumn from '../uni_modules/xq-ui/components/xq-table-column/xq-table-column.uvue'
import XqTablePlus from '../uni_modules/xq-ui/components/xq-table-plus/xq-table-plus.uvue'
import XqTreeTable from '../uni_modules/xq-ui/components/xq-tree-table/xq-tree-table.uvue'
import XqTree from '../uni_modules/xq-ui/components/xq-tree/xq-tree.uvue'
import XqTreeSelect from '../uni_modules/xq-ui/components/xq-tree-select/xq-tree-select.uvue'
import XqTransfer from '../uni_modules/xq-ui/components/xq-transfer/xq-transfer.uvue'
import XqTimePicker from '../uni_modules/xq-ui/components/xq-time-picker/xq-time-picker.uvue'
import XqTimeSelect from '../uni_modules/xq-ui/components/xq-time-select/xq-time-select.uvue'
import XqDatePicker from '../uni_modules/xq-ui/components/xq-date-picker/xq-date-picker.uvue'
import XqCalendar from '../uni_modules/xq-ui/components/xq-calendar/xq-calendar.uvue'
import XqTimeLine from '../uni_modules/xq-ui/components/xq-time-line/xq-time-line.uvue'
import XqTimeLineItem from '../uni_modules/xq-ui/components/xq-time-line-item/xq-time-line-item.uvue'
import XqTd from '../uni_modules/xq-ui/components/xq-td/xq-td.uvue'
import XqTh from '../uni_modules/xq-ui/components/xq-th/xq-th.uvue'
import XqTr from '../uni_modules/xq-ui/components/xq-tr/xq-tr.uvue'
import XqFab from '../uni_modules/xq-ui/components/xq-fab/xq-fab.uvue'
import XqPopconfirm from '../uni_modules/xq-ui/components/xq-popconfirm/xq-popconfirm.uvue'
import XqAlertTips from '../uni_modules/xq-ui/components/xq-alert-tips/xq-alert-tips.uvue'
import XqEmpty from '../uni_modules/xq-ui/components/xq-empty/xq-empty.uvue'
import XqLoading from '../uni_modules/xq-ui/components/xq-loading/xq-loading.uvue'
import XqProgress from '../uni_modules/xq-ui/components/xq-progress/xq-progress.uvue'
import XqNoticeBar from '../uni_modules/xq-ui/components/xq-notice-bar/xq-notice-bar.uvue'
import XqNumberBox from '../uni_modules/xq-ui/components/xq-number-box/xq-number-box.uvue'
import XqRadioGroup from '../uni_modules/xq-ui/components/xq-radio-group/xq-radio-group.uvue'
import XqCheckboxGroup from '../uni_modules/xq-ui/components/xq-checkbox-group/xq-checkbox-group.uvue'
import XqCollapseItem from '../uni_modules/xq-ui/components/xq-collapse-item/xq-collapse-item.uvue'
import XqDropdownItem from '../uni_modules/xq-ui/components/xq-dropdown-item/xq-dropdown-item.uvue'
import XqDropdownMenu from '../uni_modules/xq-ui/components/xq-dropdown-menu/xq-dropdown-menu.uvue'
import XqDescriptionsItem from '../uni_modules/xq-ui/components/xq-descriptions-item/xq-descriptions-item.uvue'
import XqCellGroup from '../uni_modules/xq-ui/components/xq-cell-group/xq-cell-group.uvue'
import XqButtonGroup from '../uni_modules/xq-ui/components/xq-button-group/xq-button-group.uvue'
import XqAvatarGroup from '../uni_modules/xq-ui/components/xq-avatar-group/xq-avatar-group.uvue'
import XqIndexItem from '../uni_modules/xq-ui/components/xq-index-item/xq-index-item.uvue'
import XqTimeLineItem from '../uni_modules/xq-ui/components/xq-time-line-item/xq-time-line-item.uvue'
import XqLoadingPopup from '../uni_modules/xq-ui/components/xq-loading-popup/xq-loading-popup.uvue'
import XqMdInline from '../uni_modules/xq-ui/components/xq-md-inline/xq-md-inline.uvue'
import XqFilePreview from '../uni_modules/xq-ui/components/xq-file-preview/xq-file-preview.uvue'
import XqFileViewer from '../uni_modules/xq-ui/components/xq-file-viewer/xq-file-viewer.uvue'
import XqRootPortal from '../uni_modules/xq-ui/components/xq-root-portal/xq-root-portal.uvue'
import XqFullScreen from '../uni_modules/xq-ui/components/xq-full-screen/xq-full-screen.uvue'
import XqSafeBottom from '../uni_modules/xq-ui/components/xq-safe-bottom/xq-safe-bottom.uvue'
import XqStatusBar from '../uni_modules/xq-ui/components/xq-status-bar/xq-status-bar.uvue'
import XqNoNetwork from '../uni_modules/xq-ui/components/xq-no-network/xq-no-network.uvue'
import XqBackTop from '../uni_modules/xq-ui/components/xq-back-top/xq-back-top.uvue'
import XqSticky from '../uni_modules/xq-ui/components/xq-sticky/xq-sticky.uvue'
import XqGrid from '../uni_modules/xq-ui/components/xq-grid/xq-grid.uvue'
import XqRow from '../uni_modules/xq-ui/components/xq-row/xq-row.uvue'
import XqCol from '../uni_modules/xq-ui/components/xq-col/xq-col.uvue'

export const flush = (t = 0) => new Promise<void>((r) => setTimeout(r, t))

/**
 * 子组件注册表：uni-app x 里靠 easycom 自动解析 xq-* 标签，
 * 单测没有 easycom，需要显式注册，否则子组件只会渲染成未知元素。
 * P1 补底：注册全部 118 组件，供 59 个零测试组件 spec 使用。
 */
export const XQ_COMPONENTS: Record<string, Component> = {
  'xq-icon': XqIcon,
  'xq-badge': XqBadge,
  'xq-button': XqButton,
  'xq-popup': XqPopup,
  'xq-date-picker-pane': XqDatePickerPane,
  'xq-progress': XqProgress,
  'xq-loading': XqLoading,
  'xq-loadmore': XqLoadmore,
  'xq-virtual-list': XqVirtualList,
  'xq-empty': XqEmpty,
  'xq-md-inline': XqMdInline,
  'xq-file-viewer': XqFileViewer,
  'xq-mask': XqMask,
  'xq-navbar': XqNavbar,
  'xq-tabbar': XqTabbar,
  'xq-tabs': XqTabs,
  'xq-subsection': XqSubsection,
  'xq-swiper': XqSwiper,
  'xq-swipe-action': XqSwipeAction,
  'xq-swipe-action-group': XqSwipeActionGroup,
  'xq-collapse': XqCollapse,
  'xq-collapse-item': XqCollapseItem,
  'xq-dropdown': XqDropdown,
  'xq-dropdown-item': XqDropdownItem,
  'xq-dropdown-menu': XqDropdownMenu,
  'xq-picker': XqPicker,
  'xq-select': XqSelect,
  'xq-radio': XqRadio,
  'xq-checkbox': XqCheckbox,
  'xq-switch': XqSwitch,
  'xq-slider': XqSlider,
  'xq-number-box': XqNumberBox,
  'xq-rate': XqRate,
  'xq-upload': XqUpload,
  'xq-idcard-upload': XqIdcardUpload,
  'xq-tooltip': XqTooltip,
  'xq-popconfirm': XqPopconfirm,
  'xq-modal': XqModal,
  'xq-action-sheet': XqActionSheet,
  'xq-toast': XqToast,
  'xq-top-tips': XqTopTips,
  'xq-loading-popup': XqLoadingPopup,
  'xq-transition': XqTransition,
  'xq-root-portal': XqRootPortal,
  'xq-full-screen': XqFullScreen,
  'xq-safe-bottom': XqSafeBottom,
  'xq-status-bar': XqStatusBar,
  'xq-no-network': XqNoNetwork,
  'xq-back-top': XqBackTop,
  'xq-sticky': XqSticky,
  'xq-index-list': XqIndexList,
  'xq-index-item': XqIndexItem,
  'xq-grid': XqGrid,
  'xq-row': XqRow,
  'xq-col': XqCol,
  'xq-avatar': XqAvatar,
  'xq-avatar-group': XqAvatarGroup,
  'xq-avatar-cropper': XqAvatarCropper,
  'xq-card': XqCard,
  'xq-tag': XqTag,
  'xq-text': XqText,
  'xq-link': XqLink,
  'xq-divider': XqDivider,
  'xq-statistic': XqStatistic,
  'xq-descriptions': XqDescriptions,
  'xq-descriptions-item': XqDescriptionsItem,
  'xq-cell': XqCell,
  'xq-cell-group': XqCellGroup,
  'xq-image': XqImage,
  'xq-lazy-load': XqLazyLoad,
  'xq-waterfall': XqWaterfall,
  'xq-watermark': XqWatermark,
  'xq-qrcode': XqQrcode,
  'xq-poster': XqPoster,
  'xq-signature': XqSignature,
  'xq-skeleton': XqSkeleton,
  'xq-step': XqStep,
  'xq-steps': XqSteps,
  'xq-tour': XqTour,
  'xq-tour-overlay': XqTourOverlay,
  'xq-tour-step': XqTourStep,
  'xq-transition': XqTransition,
  'xq-circle-progress': XqCircleProgress,
  'xq-count-to': XqCountTo,
  'xq-count-down': XqCountDown,
  'xq-verification-code': XqVerificationCode,
  'xq-input-otp': XqInputOtp,
  'xq-keyboard': XqKeyboard,
  'xq-search': XqSearch,
  'xq-auto-complete': XqAutoComplete,
  'xq-textarea': XqTextarea,
  'xq-read-more': XqReadMore,
  'xq-gap': XqGap,
  'xq-section': XqSection,
  'xq-color-picker': XqColorPicker,
  'xq-color-picker-panel': XqColorPickerPanel,
  'xq-form': XqForm,
  'xq-form-item': XqFormItem,
  'xq-form-control': XqFormControl,
  'xq-form-render': XqFormRender,
  'xq-table': XqTable,
  'xq-table-column': XqTableColumn,
  'xq-table-plus': XqTablePlus,
  'xq-tree-table': XqTreeTable,
  'xq-tree': XqTree,
  'xq-tree-select': XqTreeSelect,
  'xq-transfer': XqTransfer,
  'xq-time-picker': XqTimePicker,
  'xq-time-select': XqTimeSelect,
  'xq-date-picker': XqDatePicker,
  'xq-calendar': XqCalendar,
  'xq-time-line': XqTimeLine,
  'xq-time-line-item': XqTimeLineItem,
  'xq-td': XqTd,
  'xq-th': XqTh,
  'xq-tr': XqTr,
  'xq-fab': XqFab,
  'xq-popconfirm': XqPopconfirm,
  'xq-alert-tips': XqAlertTips,
  'xq-empty': XqEmpty,
  'xq-loading': XqLoading,
  'xq-progress': XqProgress,
  'xq-notice-bar': XqNoticeBar,
  'xq-number-box': XqNumberBox,
  'xq-radio-group': XqRadioGroup,
  'xq-checkbox-group': XqCheckboxGroup,
  'xq-collapse-item': XqCollapseItem,
  'xq-dropdown-item': XqDropdownItem,
  'xq-dropdown-menu': XqDropdownMenu,
  'xq-descriptions-item': XqDescriptionsItem,
  'xq-cell-group': XqCellGroup,
  'xq-button-group': XqButtonGroup,
  'xq-avatar-group': XqAvatarGroup,
  'xq-index-item': XqIndexItem,
  'xq-time-line-item': XqTimeLineItem,
  'xq-loading-popup': XqLoadingPopup,
  'xq-md-inline': XqMdInline,
  'xq-file-preview': XqFilePreview,
  'xq-file-viewer': XqFileViewer,
  'xq-root-portal': XqRootPortal,
  'xq-full-screen': XqFullScreen,
  'xq-safe-bottom': XqSafeBottom,
  'xq-status-bar': XqStatusBar,
  'xq-no-network': XqNoNetwork,
  'xq-back-top': XqBackTop,
  'xq-sticky': XqSticky,
  'xq-grid': XqGrid,
  'xq-row': XqRow,
  'xq-col': XqCol,
}

export function mountXq(comp: Component, options: MountingOptions<any> = {}) {
  const opts: any = { attachTo: document.body, ...options }
  opts.global = {
    ...(options.global ?? {}),
    components: { ...XQ_COMPONENTS, ...((options.global as any)?.components ?? {}) },
  }
  return mount(comp, opts)
}

/** 取元素 class 列表，便于断言变体类名 */
export function classesOf(el: Element | null | undefined): string[] {
  const cls = el?.getAttribute?.('class') ?? ''
  return cls.trim().split(/\s+/).filter(Boolean)
}

/** 已派发的事件名（排序后） */
export function emitNames(wrapper: any): string[] {
  return Object.keys(wrapper.emitted() ?? {}).sort()
}
