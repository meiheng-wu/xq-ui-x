import { describe, it, expect } from 'vitest'
import { mountXq } from '../helpers'
import XqDescriptionsItem from '../../uni_modules/xq-ui/components/xq-descriptions-item/xq-descriptions-item.uvue'

/**
 * P1 补底 spec — xq-descriptions-item
 * 机器生成骨架 + 关键行为断言。
 * 目标: 能挂载 + catch 回归，不追求全路径。
 *
 * 注意: xq-descriptions-item 的根节点实际类名不是 xq-<name>（是子结构类名或受 v-if 守卫），
 * P1 补底只验证「能挂载 + 不抛错」，根节点类名断言在 P2 深审时单独验证。
 */
describe('xq-descriptions-item', () => {
  it('能挂载渲染根节点', () => {
    const wrapper = mountXq(XqDescriptionsItem)
    expect(wrapper.exists()).toBe(true)
    expect(wrapper.element).toBeTruthy()
  })

  it('默认 Props 不抛错', () => {
    expect(() => mountXq(XqDescriptionsItem)).not.toThrow()
  })
})
