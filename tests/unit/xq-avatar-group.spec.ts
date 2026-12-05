import { describe, it, expect } from 'vitest'
import { mountXq } from '../helpers'
import XqAvatarGroup from '../../uni_modules/xq-ui/components/xq-avatar-group/xq-avatar-group.uvue'

/**
 * P1 补底 spec — xq-avatar-group
 * 机器生成骨架 + 关键行为断言。
 * 目标: 能挂载 + catch 回归，不追求全路径。
 */
describe('xq-avatar-group', () => {
  it('能挂载渲染根节点', () => {
    const wrapper = mountXq(XqAvatarGroup)
    expect(wrapper.exists()).toBe(true)
    expect(wrapper.element).toBeTruthy()
  })

  it('根节点带 xq-avatar-group 类名', () => {
    const wrapper = mountXq(XqAvatarGroup)
    const cls = (wrapper.element as Element).getAttribute('class') ?? ''
    expect(cls).toContain('xq-avatar-group')
  })

  it('默认 Props 不抛错', () => {
    expect(() => mountXq(XqAvatarGroup)).not.toThrow()
  })
})
