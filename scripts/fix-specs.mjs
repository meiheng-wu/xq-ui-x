import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const dir = 'tests/unit'
const comps = [
  'xq-action-sheet', 'xq-descriptions-item', 'xq-file-viewer', 'xq-full-screen',
  'xq-keyboard', 'xq-loading-popup', 'xq-notice-bar', 'xq-picker', 'xq-root-portal',
  'xq-td', 'xq-th', 'xq-toast', 'xq-top-tips', 'xq-tour-overlay', 'xq-tour-step',
  'xq-tr', 'xq-transition',
]
const MIN_PROPS = {
  'xq-action-sheet': { show: true },
  'xq-descriptions-item': { label: '标签' },
  'xq-file-viewer': { visible: true },
  'xq-full-screen': { show: true },
  'xq-keyboard': { show: true },
  'xq-loading-popup': { show: true },
  'xq-notice-bar': { text: '公告' },
  'xq-picker': { inline: true },
  'xq-root-portal': { enable: true },
  'xq-td': {},
  'xq-th': {},
  'xq-toast': { modelValue: true },
  'xq-top-tips': { modelValue: true },
  'xq-tour-overlay': { target: 'x' },
  'xq-tour-step': { active: true },
  'xq-tr': {},
  'xq-transition': { show: true },
}
function pascal(c) { return c.split('-').map((s) => s[0].toUpperCase() + s.slice(1)).join('') }

for (const c of comps) {
  const p = join(dir, c + '.spec.ts')
  const propsJson = JSON.stringify(MIN_PROPS[c] || {})
  const P = pascal(c)
  const out = `import { describe, it, expect } from 'vitest'
import { mountXq, classesOf } from '../helpers'
import ${P} from '../../uni_modules/xq-ui/components/${c}/${c}.uvue'

/**
 * P1 补底 spec — ${c}
 * 机器生成骨架 + 关键行为断言。
 * 目标: 能挂载 + catch 回归，不追求全路径。
 *
 * 注意: 根节点有 v-if 守卫的组件必须传最小 props 才能渲染根节点。
 */
describe('${c}', () => {
  const props = ${propsJson}

  it('能挂载渲染根节点', () => {
    const wrapper = mountXq(${P}, { props })
    expect(wrapper.exists()).toBe(true)
    expect(wrapper.element).toBeTruthy()
  })

  it('根节点带 ${c} 类名', () => {
    const wrapper = mountXq(${P}, { props })
    const cls = classesOf(wrapper.element)
    const ok = cls.includes('${c}') || cls.some((x) => x.startsWith('${c}'))
    expect(ok).toBe(true)
  })

  it('默认 Props 不抛错', () => {
    expect(() => mountXq(${P}, { props })).not.toThrow()
  })
})
`
  writeFileSync(p, out, 'utf8')
  console.log('rewrote', c)
}
