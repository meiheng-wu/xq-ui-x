import { describe, it, expect } from 'vitest'
import { mountXq } from '../helpers'
import XqMdInline from '../../uni_modules/xq-ui/components/xq-md-inline/xq-md-inline.uvue'

/**
 * P1 补底 spec — xq-md-inline
 * 机器生成骨架 + 关键行为断言。
 * 目标: 能挂载 + catch 回归，不追求全路径。
 */
describe('xq-md-inline', () => {
  it('能挂载渲染根节点', () => {
    const wrapper = mountXq(XqMdInline)
    expect(wrapper.exists()).toBe(true)
    expect(wrapper.element).toBeTruthy()
  })

  it('根节点带 xq-md-inline 类名', () => {
    const wrapper = mountXq(XqMdInline)
    const cls = (wrapper.element as Element).getAttribute('class') ?? ''
    expect(cls).toContain('xq-md-inline')
  })

  it('默认 Props 不抛错', () => {
    expect(() => mountXq(XqMdInline)).not.toThrow()
  })
})
