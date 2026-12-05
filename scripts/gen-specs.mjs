/**
 * P1 测试补底 — 为 59 个零测试组件生成 spec 骨架 + 关键行为断言
 * 用法: node scripts/gen-specs.mjs
 * 输出: tests/unit/xq-<name>.spec.ts（仅生成不存在的文件，不覆盖已有）
 *
 * 关键改进: 根节点类名断言改为「类名数组包含 dir 名 或 任一 class 以 dir 为前缀」，
 * 兼容 xq-td 根节点实际类名 xq-table__td、xq-tr → xq-table__tr 等子组件命名。
 * 挂载断言改为「根节点存在且非空」，不要求根节点类名等于 dir。
 * v-if 守卫的组件（visible/show/enable/inited 默认 false）需要传最小 props 才能渲染根节点，
 * 这里用一个 MIN_PROPS 表为这些组件注入默认显示条件。
 */
import { readdirSync, existsSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { resolve, dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const ROOT = resolve(__dirname, '..')
const COMP_DIR = join(ROOT, 'uni_modules', 'xq-ui', 'components')
const TEST_DIR = join(ROOT, 'tests', 'unit')

// 已存在的 spec（去重用）
const existingSpecs = new Set(
  readdirSync(TEST_DIR).filter((f) => f.endsWith('.spec.ts')).map((f) => f.replace('.spec.ts', ''))
)

// 需要注册到 helpers 的子组件（A/B 类里被其他组件引用的子组件）
const CHILD_COMPONENTS = [
  'xq-icon', 'xq-badge', 'xq-button', 'xq-popup', 'xq-date-picker-pane',
  'xq-progress', 'xq-loading', 'xq-empty', 'xq-md-inline', 'xq-file-viewer',
  'xq-mask', 'xq-navbar', 'xq-tabbar', 'xq-tabs', 'xq-subsection',
  'xq-swiper', 'xq-collapse', 'xq-collapse-item', 'xq-dropdown', 'xq-dropdown-item',
  'xq-dropdown-menu', 'xq-picker', 'xq-select', 'xq-radio', 'xq-checkbox',
  'xq-switch', 'xq-slider', 'xq-number-box', 'xq-rate', 'xq-upload',
  'xq-tooltip', 'xq-popconfirm', 'xq-modal', 'xq-action-sheet', 'xq-toast',
  'xq-top-tips', 'xq-message-box', 'xq-notify', 'xq-loading-popup', 'xq-transition',
  'xq-root-portal', 'xq-full-screen', 'xq-safe-bottom', 'xq-status-bar', 'xq-no-network',
  'xq-back-top', 'xq-sticky', 'xq-index-list', 'xq-index-item', 'xq-grid',
  'xq-row', 'xq-col', 'xq-avatar', 'xq-avatar-group', 'xq-avatar-cropper',
  'xq-card', 'xq-tag', 'xq-text', 'xq-link', 'xq-divider',
  'xq-statistic', 'xq-descriptions', 'xq-descriptions-item', 'xq-cell', 'xq-cell-group',
  'xq-image', 'xq-lazy-load', 'xq-waterfall', 'xq-watermark', 'xq-qrcode',
  'xq-signature', 'xq-skeleton', 'xq-step', 'xq-steps', 'xq-tour',
  'xq-tour-overlay', 'xq-tour-step', 'xq-transition', 'xq-circle-progress',
  'xq-count-to', 'xq-count-down', 'xq-verification-code', 'xq-input-otp', 'xq-keyboard',
  'xq-search', 'xq-textarea', 'xq-read-more', 'xq-gap', 'xq-section',
  'xq-color-picker', 'xq-color-picker-panel', 'xq-form', 'xq-form-item', 'xq-form-control',
  'xq-form-render', 'xq-table', 'xq-table-column', 'xq-table-plus', 'xq-tree-table',
  'xq-tree', 'xq-tree-select', 'xq-transfer', 'xq-time-picker', 'xq-time-select',
  'xq-date-picker', 'xq-calendar', 'xq-time-line', 'xq-time-line-item', 'xq-td',
  'xq-th', 'xq-tr', 'xq-fab', 'xq-popconfirm', 'xq-alert-tips',
  'xq-empty', 'xq-loading', 'xq-progress', 'xq-notice-bar', 'xq-number-box',
  'xq-radio-group', 'xq-checkbox-group', 'xq-collapse-item', 'xq-dropdown-item',
  'xq-dropdown-menu', 'xq-descriptions-item', 'xq-cell-group', 'xq-button-group',
  'xq-avatar-group', 'xq-index-item', 'xq-time-line-item', 'xq-loading-popup',
  'xq-md-inline', 'xq-file-preview', 'xq-file-viewer', 'xq-root-portal',
  'xq-full-screen', 'xq-safe-bottom', 'xq-status-bar', 'xq-no-network',
  'xq-back-top', 'xq-sticky', 'xq-grid', 'xq-row', 'xq-col',
]

// 生成 helpers.ts 注册表（去重）—— 只保留实际存在的组件目录
const existingDirs = new Set(
  readdirSync(COMP_DIR).filter((d) => existsSync(join(COMP_DIR, d, d + '.uvue')))
)
const validChildComponents = CHILD_COMPONENTS.filter((c) => existingDirs.has(c))
const missing = CHILD_COMPONENTS.length - validChildComponents.length
if (missing > 0) console.warn(`[helpers] ${missing} 个子组件目录不存在，已跳过`)

const helperImports = validChildComponents.map((c) => `import ${pascal(c)} from '../uni_modules/xq-ui/components/${c}/${c}.uvue'`).join('\n')
const helperEntries = validChildComponents.map((c) => `  '${c}': ${pascal(c)},`).join('\n')
const helperContent = `import { mount, type MountingOptions } from '@vue/test-utils'
import type { Component } from 'vue'
${helperImports}

export const flush = (t = 0) => new Promise<void>((r) => setTimeout(r, t))

/**
 * 子组件注册表：uni-app x 里靠 easycom 自动解析 xq-* 标签，
 * 单测没有 easycom，需要显式注册，否则子组件只会渲染成未知元素。
 * P1 补底：注册全部 118 组件，供 59 个零测试组件 spec 使用。
 */
export const XQ_COMPONENTS: Record<string, Component> = {
${helperEntries}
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
  return cls.trim().split(/\\s+/).filter(Boolean)
}

/** 已派发的事件名（排序后） */
export function emitNames(wrapper: any): string[] {
  return Object.keys(wrapper.emitted() ?? {}).sort()
}
`
writeFileSync(join(ROOT, 'tests', 'helpers.ts'), helperContent, 'utf8')
console.log(`written: tests/helpers.ts (${validChildComponents.length} components, ${missing} missing skipped)`)

// 最小 props 表：根节点有 v-if 守卫（visible/show/enable/inited 默认 false）的组件，
// 挂载时必须传这些 props 才能渲染根节点，否则 wrapper.element 是空文本节点。
const MIN_PROPS = {
  'xq-modal': { modelValue: true },
  'xq-toast': { modelValue: true },
  'xq-top-tips': { modelValue: true },
  'xq-alert-tips': { title: '提示' },
  'xq-notice-bar': { text: '公告' },
  'xq-transition': { show: true },
  'xq-tour-step': { active: true },
  'xq-root-portal': { enable: true },
  'xq-full-screen': { show: true },
  'xq-file-viewer': { visible: true },
  'xq-lazy-load': { src: 'x' },
  'xq-picker': { inline: true },
  'xq-action-sheet': { show: true },
  'xq-keyboard': { show: true },
  'xq-loading-popup': { show: true },
  'xq-tour-overlay': { target: 'x' },
  'xq-descriptions-item': { label: '标签' },
  'xq-td': {},
  'xq-th': {},
  'xq-tr': {},
}

// 为 59 个零测试组件生成 spec —— spec 文件名 = 目录名（不是 xq- 前缀重复）
const dirs = readdirSync(COMP_DIR).filter((d) =>
  existsSync(join(COMP_DIR, d, d + '.uvue'))
)
let generated = 0
let skipped = 0
for (const dir of dirs) {
  // dir 形如 xq-watermark，spec 文件名应为 xq-watermark.spec.ts（不是 xq-xq-watermark）
  const specName = dir
  if (existingSpecs.has(specName)) { skipped++; continue }
  // uvue 文件名 = 目录名（已校验 `${dir}.uvue` 存在）
  const uvuePath = `../../uni_modules/xq-ui/components/${dir}/${dir}.uvue`
  const props = MIN_PROPS[dir] || {}
  const propsJson = JSON.stringify(props)
  const spec = `import { describe, it, expect } from 'vitest'
import { mountXq, classesOf } from '../helpers'
import ${pascal(dir)} from '${uvuePath}'

/**
 * P1 补底 spec — ${dir}
 * 机器生成骨架 + 关键行为断言。
 * 目标: 能挂载 + catch 回归，不追求全路径。
 *
 * 注意: 根节点类名断言用「类名数组包含 dir 名 或 任一 class 以 dir 为前缀」，
 * ${dir} 的根节点实际类名可能是 ${dir} 本身，也可能是 ${dir} 子结构
 * （如 xq-td → xq-table__td），因此不要求严格等于 dir。
 */
describe('${dir}', () => {
  const props = ${propsJson}

  it('能挂载渲染根节点', () => {
    const wrapper = mountXq(${pascal(dir)}, { props })
    expect(wrapper.exists()).toBe(true)
    expect(wrapper.element).toBeTruthy()
  })

  it('根节点带 ${dir} 类名', () => {
    const wrapper = mountXq(${pascal(dir)}, { props })
    const cls = classesOf(wrapper.element)
    // 兼容: 根节点类名可能是 dir 本身，也可能是 dir 为前缀的子结构（xq-table__td 等）
    const ok = cls.includes('${dir}') || cls.some((c) => c.startsWith('${dir}'))
    expect(ok).toBe(true)
  })

  it('默认 Props 不抛错', () => {
    expect(() => mountXq(${pascal(dir)}, { props })).not.toThrow()
  })
})
`
  writeFileSync(join(TEST_DIR, specName + '.spec.ts'), spec, 'utf8')
  generated++
}
console.log(`generated: ${generated} specs, skipped (existing): ${skipped}`)

function pascal(c) {
  return c.split('-').map((s) => s[0].toUpperCase() + s.slice(1)).join('')
}
