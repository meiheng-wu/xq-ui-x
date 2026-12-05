import { describe, it, expect } from 'vitest'
import { mountXq } from '../helpers'
import XqStatusBar from '../../uni_modules/xq-ui/components/xq-status-bar/xq-status-bar.uvue'

/**
 * P1 补底 spec — xq-status-bar
 * 机器生成骨架 + 关键行为断言。
 * 目标: 能挂载 + catch 回归，不追求全路径。
 */
describe('xq-status-bar', () => {
  it('能挂载渲染根节点', () => {
    const wrapper = mountXq(XqStatusBar)
    expect(wrapper.exists()).toBe(true)
    expect(wrapper.element).toBeTruthy()
  })

  it('根节点带 xq-status-bar 类名', () => {
    const wrapper = mountXq(XqStatusBar)
    const cls = (wrapper.element as Element).getAttribute('class') ?? ''
    expect(cls).toContain('xq-status-bar')
  })

  it('默认 Props 不抛错', () => {
    expect(() => mountXq(XqStatusBar)).not.toThrow()
  })
})
