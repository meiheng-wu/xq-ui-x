import { mount, type MountingOptions } from '@vue/test-utils'
import type { Component } from 'vue'
import XqIcon from '../uni_modules/xq-ui/components/xq-icon/xq-icon.uvue'
import XqBadge from '../uni_modules/xq-ui/components/xq-badge/xq-badge.uvue'
import XqButton from '../uni_modules/xq-ui/components/xq-button/xq-button.uvue'
import XqPopup from '../uni_modules/xq-ui/components/xq-popup/xq-popup.uvue'
import XqDatePickerPane from '../uni_modules/xq-ui/components/xq-date-picker-pane/xq-date-picker-pane.uvue'
import XqProgress from '../uni_modules/xq-ui/components/xq-progress/xq-progress.uvue'
import XqLoading from '../uni_modules/xq-ui/components/xq-loading/xq-loading.uvue'
import XqEmpty from '../uni_modules/xq-ui/components/xq-empty/xq-empty.uvue'
import XqMdInline from '../uni_modules/xq-ui/components/xq-md-inline/xq-md-inline.uvue'
import XqFileViewer from '../uni_modules/xq-ui/components/xq-file-viewer/xq-file-viewer.uvue'

export const flush = (t = 0) => new Promise<void>((r) => setTimeout(r, t))

/**
 * 子组件注册表：uni-app x 里靠 easycom 自动解析 xq-* 标签，
 * 单测没有 easycom，需要显式注册，否则子组件只会渲染成未知元素。
 */
export const XQ_COMPONENTS: Record<string, Component> = {
  'xq-icon': XqIcon,
  'xq-badge': XqBadge,
  'xq-button': XqButton,
  'xq-popup': XqPopup,
  'xq-date-picker-pane': XqDatePickerPane,
  'xq-progress': XqProgress,
  'xq-loading': XqLoading,
  'xq-empty': XqEmpty,
  'xq-md-inline': XqMdInline,
  'xq-file-viewer': XqFileViewer,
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
  return cls.split(/\s+/).filter(Boolean)
}

/** 已派发的事件名（排序后） */
export function emitNames(wrapper: any): string[] {
  return Object.keys(wrapper.emitted() ?? {}).sort()
}
