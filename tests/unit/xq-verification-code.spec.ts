import { describe, it, expect } from 'vitest'
import { mountXq } from '../helpers'
import XqVerificationCode from '../../uni_modules/xq-ui/components/xq-verification-code/xq-verification-code.uvue'

/**
 * P1 补底 spec — xq-verification-code
 * 机器生成骨架 + 关键行为断言。
 * 目标: 能挂载 + catch 回归，不追求全路径。
 */
describe('xq-verification-code', () => {
  it('能挂载渲染根节点', () => {
    const wrapper = mountXq(XqVerificationCode)
    expect(wrapper.exists()).toBe(true)
    expect(wrapper.element).toBeTruthy()
  })

  it('根节点带 xq-verification-code 类名', () => {
    const wrapper = mountXq(XqVerificationCode)
    const cls = (wrapper.element as Element).getAttribute('class') ?? ''
    expect(cls).toContain('xq-verification-code')
  })

  it('默认 Props 不抛错', () => {
    expect(() => mountXq(XqVerificationCode)).not.toThrow()
  })
})
