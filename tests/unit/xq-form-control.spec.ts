import { describe, it, expect } from 'vitest'
import { mountXq } from '../helpers'
import XqFormControl from '../../uni_modules/xq-ui/components/xq-form-control/xq-form-control.uvue'

/**
 * P1 补底 spec — xq-form-control
 * 机器生成骨架 + 关键行为断言。
 * 目标: 能挂载 + catch 回归，不追求全路径。
 */
describe('xq-form-control', () => {
  it('能挂载渲染根节点', () => {
    const wrapper = mountXq(XqFormControl)
    expect(wrapper.exists()).toBe(true)
    expect(wrapper.element).toBeTruthy()
  })

  it('根节点带 xq-form-control 类名', () => {
    const wrapper = mountXq(XqFormControl)
    const cls = (wrapper.element as Element).getAttribute('class') ?? ''
    expect(cls).toContain('xq-form-control')
  })

  it('默认 Props 不抛错', () => {
    expect(() => mountXq(XqFormControl)).not.toThrow()
  })
})
