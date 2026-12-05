import { describe, it, expect } from 'vitest'
import { mountXq } from '../helpers'
import XqInput from '../../uni_modules/xq-ui/components/xq-input/xq-input.uvue'

/**
 * P1 补底 spec — xq-input
 * 机器生成骨架 + 关键行为断言。
 * 目标: 能挂载 + catch 回归，不追求全路径。
 */
describe('xq-input', () => {
  it('能挂载渲染根节点', () => {
    const wrapper = mountXq(XqInput)
    expect(wrapper.exists()).toBe(true)
    expect(wrapper.element).toBeTruthy()
  })

  it('根节点带 xq-input 类名', () => {
    const wrapper = mountXq(XqInput)
    const cls = (wrapper.element as Element).getAttribute('class') ?? ''
    expect(cls).toContain('xq-input')
  })

  it('默认 Props 不抛错', () => {
    expect(() => mountXq(XqInput)).not.toThrow()
  })
})
