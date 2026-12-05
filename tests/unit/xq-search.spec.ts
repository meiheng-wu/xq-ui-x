import { describe, it, expect } from 'vitest'
import { mountXq } from '../helpers'
import XqSearch from '../../uni_modules/xq-ui/components/xq-search/xq-search.uvue'

/**
 * P1 补底 spec — xq-search
 * 机器生成骨架 + 关键行为断言。
 * 目标: 能挂载 + catch 回归，不追求全路径。
 */
describe('xq-search', () => {
  it('能挂载渲染根节点', () => {
    const wrapper = mountXq(XqSearch)
    expect(wrapper.exists()).toBe(true)
    expect(wrapper.element).toBeTruthy()
  })

  it('根节点带 xq-search 类名', () => {
    const wrapper = mountXq(XqSearch)
    const cls = (wrapper.element as Element).getAttribute('class') ?? ''
    expect(cls).toContain('xq-search')
  })

  it('默认 Props 不抛错', () => {
    expect(() => mountXq(XqSearch)).not.toThrow()
  })
})
