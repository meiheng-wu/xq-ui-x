import { describe, it, expect } from 'vitest'
import { mountXq } from '../helpers'
import XqTextarea from '../../uni_modules/xq-ui/components/xq-textarea/xq-textarea.uvue'

/**
 * P1 补底 spec — xq-textarea
 * 机器生成骨架 + 关键行为断言。
 * 目标: 能挂载 + catch 回归，不追求全路径。
 */
describe('xq-textarea', () => {
  it('能挂载渲染根节点', () => {
    const wrapper = mountXq(XqTextarea)
    expect(wrapper.exists()).toBe(true)
    expect(wrapper.element).toBeTruthy()
  })

  it('根节点带 xq-textarea 类名', () => {
    const wrapper = mountXq(XqTextarea)
    const cls = (wrapper.element as Element).getAttribute('class') ?? ''
    expect(cls).toContain('xq-textarea')
  })

  it('默认 Props 不抛错', () => {
    expect(() => mountXq(XqTextarea)).not.toThrow()
  })
})
