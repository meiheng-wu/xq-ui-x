import { describe, it, expect } from 'vitest'
import { mountXq } from '../helpers'
import XqGrid from '../../uni_modules/xq-ui/components/xq-grid/xq-grid.uvue'

/**
 * P1 补底 spec — xq-grid
 * 机器生成骨架 + 关键行为断言。
 * 目标: 能挂载 + catch 回归，不追求全路径。
 */
describe('xq-grid', () => {
  it('能挂载渲染根节点', () => {
    const wrapper = mountXq(XqGrid)
    expect(wrapper.exists()).toBe(true)
    expect(wrapper.element).toBeTruthy()
  })

  it('根节点带 xq-grid 类名', () => {
    const wrapper = mountXq(XqGrid)
    const cls = (wrapper.element as Element).getAttribute('class') ?? ''
    expect(cls).toContain('xq-grid')
  })

  it('默认 Props 不抛错', () => {
    expect(() => mountXq(XqGrid)).not.toThrow()
  })
})
