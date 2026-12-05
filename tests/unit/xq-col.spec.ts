import { describe, it, expect } from 'vitest'
import { mountXq } from '../helpers'
import XqCol from '../../uni_modules/xq-ui/components/xq-col/xq-col.uvue'

/**
 * P1 补底 spec — xq-col
 * 机器生成骨架 + 关键行为断言。
 * 目标: 能挂载 + catch 回归，不追求全路径。
 */
describe('xq-col', () => {
  it('能挂载渲染根节点', () => {
    const wrapper = mountXq(XqCol)
    expect(wrapper.exists()).toBe(true)
    expect(wrapper.element).toBeTruthy()
  })

  it('根节点带 xq-col 类名', () => {
    const wrapper = mountXq(XqCol)
    const cls = (wrapper.element as Element).getAttribute('class') ?? ''
    expect(cls).toContain('xq-col')
  })

  it('默认 Props 不抛错', () => {
    expect(() => mountXq(XqCol)).not.toThrow()
  })
})
