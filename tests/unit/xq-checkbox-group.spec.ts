import { describe, it, expect } from 'vitest'
import { mountXq } from '../helpers'
import XqCheckboxGroup from '../../uni_modules/xq-ui/components/xq-checkbox-group/xq-checkbox-group.uvue'

/**
 * P1 补底 spec — xq-checkbox-group
 * 机器生成骨架 + 关键行为断言。
 * 目标: 能挂载 + catch 回归，不追求全路径。
 */
describe('xq-checkbox-group', () => {
  it('能挂载渲染根节点', () => {
    const wrapper = mountXq(XqCheckboxGroup)
    expect(wrapper.exists()).toBe(true)
    expect(wrapper.element).toBeTruthy()
  })

  it('根节点带 xq-checkbox-group 类名', () => {
    const wrapper = mountXq(XqCheckboxGroup)
    const cls = (wrapper.element as Element).getAttribute('class') ?? ''
    expect(cls).toContain('xq-checkbox-group')
  })

  it('默认 Props 不抛错', () => {
    expect(() => mountXq(XqCheckboxGroup)).not.toThrow()
  })
})
