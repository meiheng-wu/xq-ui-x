import { describe, it, expect } from 'vitest'
import { mountXq } from '../helpers'
import XqCountDown from '../../uni_modules/xq-ui/components/xq-count-down/xq-count-down.uvue'

/**
 * P1 补底 spec — xq-count-down
 * 机器生成骨架 + 关键行为断言。
 * 目标: 能挂载 + catch 回归，不追求全路径。
 */
describe('xq-count-down', () => {
  it('能挂载渲染根节点', () => {
    const wrapper = mountXq(XqCountDown)
    expect(wrapper.exists()).toBe(true)
    expect(wrapper.element).toBeTruthy()
  })

  it('根节点带 xq-count-down 类名', () => {
    const wrapper = mountXq(XqCountDown)
    const cls = (wrapper.element as Element).getAttribute('class') ?? ''
    expect(cls).toContain('xq-count-down')
  })

  it('默认 Props 不抛错', () => {
    expect(() => mountXq(XqCountDown)).not.toThrow()
  })
})
