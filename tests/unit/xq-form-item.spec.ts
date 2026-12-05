import { describe, it, expect } from 'vitest'
import { mountXq } from '../helpers'
import XqFormItem from '../../uni_modules/xq-ui/components/xq-form-item/xq-form-item.uvue'

/**
 * P1 补底 spec — xq-form-item
 * 机器生成骨架 + 关键行为断言。
 * 目标: 能挂载 + catch 回归，不追求全路径。
 */
describe('xq-form-item', () => {
  it('能挂载渲染根节点', () => {
    const wrapper = mountXq(XqFormItem)
    expect(wrapper.exists()).toBe(true)
    expect(wrapper.element).toBeTruthy()
  })

  it('根节点带 xq-form-item 类名', () => {
    const wrapper = mountXq(XqFormItem)
    const cls = (wrapper.element as Element).getAttribute('class') ?? ''
    expect(cls).toContain('xq-form-item')
  })

  it('默认 Props 不抛错', () => {
    expect(() => mountXq(XqFormItem)).not.toThrow()
  })
})
