import { describe, it, expect } from 'vitest'
import { mountXq } from '../helpers'
import XqNoNetwork from '../../uni_modules/xq-ui/components/xq-no-network/xq-no-network.uvue'

/**
 * P1 补底 spec — xq-no-network
 * 机器生成骨架 + 关键行为断言。
 * 目标: 能挂载 + catch 回归，不追求全路径。
 */
describe('xq-no-network', () => {
  it('能挂载渲染根节点', () => {
    const wrapper = mountXq(XqNoNetwork)
    expect(wrapper.exists()).toBe(true)
    expect(wrapper.element).toBeTruthy()
  })

  it('根节点带 xq-no-network 类名', () => {
    const wrapper = mountXq(XqNoNetwork)
    const cls = (wrapper.element as Element).getAttribute('class') ?? ''
    expect(cls).toContain('xq-no-network')
  })

  it('默认 Props 不抛错', () => {
    expect(() => mountXq(XqNoNetwork)).not.toThrow()
  })
})
