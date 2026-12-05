import { describe, it, expect } from 'vitest'
import { mountXq } from '../helpers'
import XqStep from '../../uni_modules/xq-ui/components/xq-step/xq-step.uvue'

/**
 * P1 补底 spec — xq-step
 * 机器生成骨架 + 关键行为断言。
 * 目标: 能挂载 + catch 回归，不追求全路径。
 */
describe('xq-step', () => {
  it('能挂载渲染根节点', () => {
    const wrapper = mountXq(XqStep)
    expect(wrapper.exists()).toBe(true)
    expect(wrapper.element).toBeTruthy()
  })

  it('根节点带 xq-step 类名', () => {
    const wrapper = mountXq(XqStep)
    const cls = (wrapper.element as Element).getAttribute('class') ?? ''
    expect(cls).toContain('xq-step')
  })

  it('默认 Props 不抛错', () => {
    expect(() => mountXq(XqStep)).not.toThrow()
  })
})
