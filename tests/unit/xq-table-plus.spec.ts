import { describe, it, expect } from 'vitest'
import { mountXq } from '../helpers'
import XqTablePlus from '../../uni_modules/xq-ui/components/xq-table-plus/xq-table-plus.uvue'

/**
 * P1 补底 spec — xq-table-plus
 * 机器生成骨架 + 关键行为断言。
 * 目标: 能挂载 + catch 回归，不追求全路径。
 */
describe('xq-table-plus', () => {
  it('能挂载渲染根节点', () => {
    const wrapper = mountXq(XqTablePlus)
    expect(wrapper.exists()).toBe(true)
    expect(wrapper.element).toBeTruthy()
  })

  it('根节点带 xq-table-plus 类名', () => {
    const wrapper = mountXq(XqTablePlus)
    const cls = (wrapper.element as Element).getAttribute('class') ?? ''
    expect(cls).toContain('xq-table-plus')
  })

  it('默认 Props 不抛错', () => {
    expect(() => mountXq(XqTablePlus)).not.toThrow()
  })
})
