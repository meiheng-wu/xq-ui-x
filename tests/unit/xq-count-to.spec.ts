import { describe, it, expect } from 'vitest'
import { mountXq } from '../helpers'
import XqCountTo from '../../uni_modules/xq-ui/components/xq-count-to/xq-count-to.uvue'

/**
 * P1 补底 spec — xq-count-to
 * 机器生成骨架 + 关键行为断言。
 * 目标: 能挂载 + catch 回归，不追求全路径。
 */
describe('xq-count-to', () => {
  it('能挂载渲染根节点', () => {
    const wrapper = mountXq(XqCountTo)
    expect(wrapper.exists()).toBe(true)
    expect(wrapper.element).toBeTruthy()
  })

  it('根节点带 xq-count-to 类名', () => {
    const wrapper = mountXq(XqCountTo)
    const cls = (wrapper.element as Element).getAttribute('class') ?? ''
    expect(cls).toContain('xq-count-to')
  })

  it('默认 Props 不抛错', () => {
    expect(() => mountXq(XqCountTo)).not.toThrow()
  })
})
