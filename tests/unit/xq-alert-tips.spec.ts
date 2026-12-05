import { describe, it, expect } from 'vitest'
import { mountXq } from '../helpers'
import XqAlertTips from '../../uni_modules/xq-ui/components/xq-alert-tips/xq-alert-tips.uvue'

/**
 * P1 补底 spec — xq-alert-tips
 * 机器生成骨架 + 关键行为断言。
 * 目标: 能挂载 + catch 回归，不追求全路径。
 */
describe('xq-alert-tips', () => {
  it('能挂载渲染根节点', () => {
    const wrapper = mountXq(XqAlertTips, { props: { title: '提示' } })
    expect(wrapper.exists()).toBe(true)
    expect(wrapper.element).toBeTruthy()
  })

  it('根节点带 xq-alert-tips 类名', () => {
    const wrapper = mountXq(XqAlertTips, { props: { title: '提示' } })
    const cls = (wrapper.element as Element).getAttribute('class') ?? ''
    expect(cls).toContain('xq-alert-tips')
  })

  it('默认 Props 不抛错', () => {
    expect(() => mountXq(XqAlertTips, { props: { title: '提示' } })).not.toThrow()
  })
})
