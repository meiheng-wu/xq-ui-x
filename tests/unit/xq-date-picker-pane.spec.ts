import { describe, it, expect } from 'vitest'
import { mountXq } from '../helpers'
import XqDatePickerPane from '../../uni_modules/xq-ui/components/xq-date-picker-pane/xq-date-picker-pane.uvue'

/**
 * P1 补底 spec — xq-date-picker-pane
 * 机器生成骨架 + 关键行为断言。
 * 目标: 能挂载 + catch 回归，不追求全路径。
 */
describe('xq-date-picker-pane', () => {
  it('能挂载渲染根节点', () => {
    const wrapper = mountXq(XqDatePickerPane)
    expect(wrapper.exists()).toBe(true)
    expect(wrapper.element).toBeTruthy()
  })

  it('根节点带 xq-date-picker-pane 类名', () => {
    const wrapper = mountXq(XqDatePickerPane)
    const cls = (wrapper.element as Element).getAttribute('class') ?? ''
    expect(cls).toContain('xq-date-picker-pane')
  })

  it('默认 Props 不抛错', () => {
    expect(() => mountXq(XqDatePickerPane)).not.toThrow()
  })
})
