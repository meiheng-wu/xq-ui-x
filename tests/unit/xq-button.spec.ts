import { describe, it, expect } from 'vitest'
import { mountXq } from '../helpers'
import XqButton from '../../uni_modules/xq-ui/components/xq-button/xq-button.uvue'

/**
 * P1 补底 spec — xq-button
 * 机器生成骨架 + 关键行为断言。
 * 目标: 能挂载 + catch 回归，不追求全路径。
 */
describe('xq-button', () => {
  it('能挂载渲染根节点', () => {
    const wrapper = mountXq(XqButton)
    expect(wrapper.exists()).toBe(true)
    expect(wrapper.element).toBeTruthy()
  })

  it('根节点带 xq-button 类名', () => {
    const wrapper = mountXq(XqButton)
    const cls = (wrapper.element as Element).getAttribute('class') ?? ''
    expect(cls).toContain('xq-button')
  })

  it('默认 Props 不抛错', () => {
    expect(() => mountXq(XqButton)).not.toThrow()
  })
})
