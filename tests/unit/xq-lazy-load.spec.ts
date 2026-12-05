import { describe, it, expect } from 'vitest'
import { mountXq } from '../helpers'
import XqLazyLoad from '../../uni_modules/xq-ui/components/xq-lazy-load/xq-lazy-load.uvue'

/**
 * P1 补底 spec — xq-lazy-load
 * 机器生成骨架 + 关键行为断言。
 * 目标: 能挂载 + catch 回归，不追求全路径。
 */
describe('xq-lazy-load', () => {
  it('能挂载渲染根节点', () => {
    const wrapper = mountXq(XqLazyLoad)
    expect(wrapper.exists()).toBe(true)
    expect(wrapper.element).toBeTruthy()
  })

  it('根节点带 xq-lazy-load 类名', () => {
    const wrapper = mountXq(XqLazyLoad)
    const cls = (wrapper.element as Element).getAttribute('class') ?? ''
    expect(cls).toContain('xq-lazy-load')
  })

  it('默认 Props 不抛错', () => {
    expect(() => mountXq(XqLazyLoad)).not.toThrow()
  })
})
