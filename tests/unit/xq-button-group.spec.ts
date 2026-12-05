import { describe, it, expect } from 'vitest'
import { mountXq } from '../helpers'
import XqButtonGroup from '../../uni_modules/xq-ui/components/xq-button-group/xq-button-group.uvue'

/**
 * P1 补底 spec — xq-button-group
 * 机器生成骨架 + 关键行为断言。
 * 目标: 能挂载 + catch 回归，不追求全路径。
 */
describe('xq-button-group', () => {
  it('能挂载渲染根节点', () => {
    const wrapper = mountXq(XqButtonGroup)
    expect(wrapper.exists()).toBe(true)
    expect(wrapper.element).toBeTruthy()
  })

  it('根节点带 xq-button-group 类名', () => {
    const wrapper = mountXq(XqButtonGroup)
    const cls = (wrapper.element as Element).getAttribute('class') ?? ''
    expect(cls).toContain('xq-button-group')
  })

  it('默认 Props 不抛错', () => {
    expect(() => mountXq(XqButtonGroup)).not.toThrow()
  })
})
