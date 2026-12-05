import { describe, it, expect } from 'vitest'
import { mountXq } from '../helpers'
import XqTimeLine from '../../uni_modules/xq-ui/components/xq-time-line/xq-time-line.uvue'

/**
 * P1 补底 spec — xq-time-line
 * 机器生成骨架 + 关键行为断言。
 * 目标: 能挂载 + catch 回归，不追求全路径。
 */
describe('xq-time-line', () => {
  it('能挂载渲染根节点', () => {
    const wrapper = mountXq(XqTimeLine)
    expect(wrapper.exists()).toBe(true)
    expect(wrapper.element).toBeTruthy()
  })

  it('根节点带 xq-time-line 类名', () => {
    const wrapper = mountXq(XqTimeLine)
    const cls = (wrapper.element as Element).getAttribute('class') ?? ''
    expect(cls).toContain('xq-time-line')
  })

  it('默认 Props 不抛错', () => {
    expect(() => mountXq(XqTimeLine)).not.toThrow()
  })
})
