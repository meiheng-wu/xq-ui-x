import { describe, it, expect } from 'vitest'
import { mountXq } from '../helpers'
import XqDropdownItem from '../../uni_modules/xq-ui/components/xq-dropdown-item/xq-dropdown-item.uvue'

/**
 * P1 补底 spec — xq-dropdown-item
 * 机器生成骨架 + 关键行为断言。
 * 目标: 能挂载 + catch 回归，不追求全路径。
 */
describe('xq-dropdown-item', () => {
  it('能挂载渲染根节点', () => {
    const wrapper = mountXq(XqDropdownItem)
    expect(wrapper.exists()).toBe(true)
    expect(wrapper.element).toBeTruthy()
  })

  it('根节点带 xq-dropdown-item 类名', () => {
    const wrapper = mountXq(XqDropdownItem)
    const cls = (wrapper.element as Element).getAttribute('class') ?? ''
    expect(cls).toContain('xq-dropdown-item')
  })

  it('默认 Props 不抛错', () => {
    expect(() => mountXq(XqDropdownItem)).not.toThrow()
  })
})
