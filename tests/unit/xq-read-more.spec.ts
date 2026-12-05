import { describe, it, expect } from 'vitest'
import { mountXq } from '../helpers'
import XqReadMore from '../../uni_modules/xq-ui/components/xq-read-more/xq-read-more.uvue'

/**
 * P1 补底 spec — xq-read-more
 * 机器生成骨架 + 关键行为断言。
 * 目标: 能挂载 + catch 回归，不追求全路径。
 */
describe('xq-read-more', () => {
  it('能挂载渲染根节点', () => {
    const wrapper = mountXq(XqReadMore)
    expect(wrapper.exists()).toBe(true)
    expect(wrapper.element).toBeTruthy()
  })

  it('根节点带 xq-read-more 类名', () => {
    const wrapper = mountXq(XqReadMore)
    const cls = (wrapper.element as Element).getAttribute('class') ?? ''
    expect(cls).toContain('xq-read-more')
  })

  it('默认 Props 不抛错', () => {
    expect(() => mountXq(XqReadMore)).not.toThrow()
  })
})
