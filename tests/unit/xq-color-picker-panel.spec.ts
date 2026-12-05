import { describe, it, expect } from 'vitest'
import { mountXq } from '../helpers'
import XqColorPickerPanel from '../../uni_modules/xq-ui/components/xq-color-picker-panel/xq-color-picker-panel.uvue'

/**
 * P1 补底 spec — xq-color-picker-panel
 * 机器生成骨架 + 关键行为断言。
 * 目标: 能挂载 + catch 回归，不追求全路径。
 */
describe('xq-color-picker-panel', () => {
  it('能挂载渲染根节点', () => {
    const wrapper = mountXq(XqColorPickerPanel)
    expect(wrapper.exists()).toBe(true)
    expect(wrapper.element).toBeTruthy()
  })

  it('根节点带 xq-color-picker-panel 类名', () => {
    const wrapper = mountXq(XqColorPickerPanel)
    const cls = (wrapper.element as Element).getAttribute('class') ?? ''
    expect(cls).toContain('xq-color-picker-panel')
  })

  it('默认 Props 不抛错', () => {
    expect(() => mountXq(XqColorPickerPanel)).not.toThrow()
  })
})
