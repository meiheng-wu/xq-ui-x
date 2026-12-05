import { describe, it, expect } from 'vitest'
import { mountXq } from '../helpers'
import XqTimeLineItem from '../../uni_modules/xq-ui/components/xq-time-line-item/xq-time-line-item.uvue'

/**
 * P1 补底 spec — xq-time-line-item
 * 机器生成骨架 + 关键行为断言。
 * 目标: 能挂载 + catch 回归，不追求全路径。
 */
describe('xq-time-line-item', () => {
  it('能挂载渲染根节点', () => {
    const wrapper = mountXq(XqTimeLineItem)
    expect(wrapper.exists()).toBe(true)
    expect(wrapper.element).toBeTruthy()
  })

  it('根节点带 xq-time-line-item 类名', () => {
    const wrapper = mountXq(XqTimeLineItem)
    const cls = (wrapper.element as Element).getAttribute('class') ?? ''
    expect(cls).toContain('xq-time-line-item')
  })

  it('默认 Props 不抛错', () => {
    expect(() => mountXq(XqTimeLineItem)).not.toThrow()
  })
})
