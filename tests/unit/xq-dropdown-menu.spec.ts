import { describe, it, expect } from 'vitest'
import { mountXq } from '../helpers'
import XqDropdownMenu from '../../uni_modules/xq-ui/components/xq-dropdown-menu/xq-dropdown-menu.uvue'

/**
 * P1 补底 spec — xq-dropdown-menu
 * 机器生成骨架 + 关键行为断言。
 * 目标: 能挂载 + catch 回归，不追求全路径。
 */
describe('xq-dropdown-menu', () => {
  it('能挂载渲染根节点', () => {
    const wrapper = mountXq(XqDropdownMenu)
    expect(wrapper.exists()).toBe(true)
    expect(wrapper.element).toBeTruthy()
  })

  it('根节点带 xq-dropdown-menu 类名', () => {
    const wrapper = mountXq(XqDropdownMenu)
    const cls = (wrapper.element as Element).getAttribute('class') ?? ''
    expect(cls).toContain('xq-dropdown-menu')
  })

  it('默认 Props 不抛错', () => {
    expect(() => mountXq(XqDropdownMenu)).not.toThrow()
  })
})
