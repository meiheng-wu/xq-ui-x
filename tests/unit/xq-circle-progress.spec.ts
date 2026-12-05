import { describe, it, expect } from 'vitest'
import { mountXq } from '../helpers'
import XqCircleProgress from '../../uni_modules/xq-ui/components/xq-circle-progress/xq-circle-progress.uvue'

/**
 * P1 补底 spec — xq-circle-progress
 * 机器生成骨架 + 关键行为断言。
 * 目标: 能挂载 + catch 回归，不追求全路径。
 */
describe('xq-circle-progress', () => {
  it('能挂载渲染根节点', () => {
    const wrapper = mountXq(XqCircleProgress)
    expect(wrapper.exists()).toBe(true)
    expect(wrapper.element).toBeTruthy()
  })

  it('根节点带 xq-circle-progress 类名', () => {
    const wrapper = mountXq(XqCircleProgress)
    const cls = (wrapper.element as Element).getAttribute('class') ?? ''
    expect(cls).toContain('xq-circle-progress')
  })

  it('默认 Props 不抛错', () => {
    expect(() => mountXq(XqCircleProgress)).not.toThrow()
  })
})
