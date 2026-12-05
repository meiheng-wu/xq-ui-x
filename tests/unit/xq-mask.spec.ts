import { describe, it, expect } from 'vitest'
import { mountXq } from '../helpers'
import XqMask from '../../uni_modules/xq-ui/components/xq-mask/xq-mask.uvue'

/**
 * P1 补底 spec — xq-mask
 * 机器生成骨架 + 关键行为断言。
 * 目标: 能挂载 + catch 回归，不追求全路径。
 */
describe('xq-mask', () => {
  it('能挂载渲染根节点', () => {
    const wrapper = mountXq(XqMask)
    expect(wrapper.exists()).toBe(true)
    expect(wrapper.element).toBeTruthy()
  })

  it('根节点带 xq-mask 类名', () => {
    const wrapper = mountXq(XqMask)
    const cls = (wrapper.element as Element).getAttribute('class') ?? ''
    expect(cls).toContain('xq-mask')
  })

  it('默认 Props 不抛错', () => {
    expect(() => mountXq(XqMask)).not.toThrow()
  })
})
