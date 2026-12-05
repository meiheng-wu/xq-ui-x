import { describe, it, expect } from 'vitest'
import { mountXq } from '../helpers'
import XqSection from '../../uni_modules/xq-ui/components/xq-section/xq-section.uvue'

/**
 * P1 补底 spec — xq-section
 * 机器生成骨架 + 关键行为断言。
 * 目标: 能挂载 + catch 回归，不追求全路径。
 */
describe('xq-section', () => {
  it('能挂载渲染根节点', () => {
    const wrapper = mountXq(XqSection)
    expect(wrapper.exists()).toBe(true)
    expect(wrapper.element).toBeTruthy()
  })

  it('根节点带 xq-section 类名', () => {
    const wrapper = mountXq(XqSection)
    const cls = (wrapper.element as Element).getAttribute('class') ?? ''
    expect(cls).toContain('xq-section')
  })

  it('默认 Props 不抛错', () => {
    expect(() => mountXq(XqSection)).not.toThrow()
  })
})
