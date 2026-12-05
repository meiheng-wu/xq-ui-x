import { describe, it, expect } from 'vitest'
import { mountXq } from '../helpers'
import XqNumberBox from '../../uni_modules/xq-ui/components/xq-number-box/xq-number-box.uvue'

/**
 * P1 补底 spec — xq-number-box
 * 机器生成骨架 + 关键行为断言。
 * 目标: 能挂载 + catch 回归，不追求全路径。
 */
describe('xq-number-box', () => {
  it('能挂载渲染根节点', () => {
    const wrapper = mountXq(XqNumberBox)
    expect(wrapper.exists()).toBe(true)
    expect(wrapper.element).toBeTruthy()
  })

  it('根节点带 xq-number-box 类名', () => {
    const wrapper = mountXq(XqNumberBox)
    const cls = (wrapper.element as Element).getAttribute('class') ?? ''
    expect(cls).toContain('xq-number-box')
  })

  it('默认 Props 不抛错', () => {
    expect(() => mountXq(XqNumberBox)).not.toThrow()
  })
})
