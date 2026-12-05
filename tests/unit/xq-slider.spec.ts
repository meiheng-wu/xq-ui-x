import { describe, it, expect } from 'vitest'
import { mountXq } from '../helpers'
import XqSlider from '../../uni_modules/xq-ui/components/xq-slider/xq-slider.uvue'

/**
 * P1 补底 spec — xq-slider
 * 机器生成骨架 + 关键行为断言。
 * 目标: 能挂载 + catch 回归，不追求全路径。
 */
describe('xq-slider', () => {
  it('能挂载渲染根节点', () => {
    const wrapper = mountXq(XqSlider)
    expect(wrapper.exists()).toBe(true)
    expect(wrapper.element).toBeTruthy()
  })

  it('根节点带 xq-slider 类名', () => {
    const wrapper = mountXq(XqSlider)
    const cls = (wrapper.element as Element).getAttribute('class') ?? ''
    expect(cls).toContain('xq-slider')
  })

  it('默认 Props 不抛错', () => {
    expect(() => mountXq(XqSlider)).not.toThrow()
  })
})
