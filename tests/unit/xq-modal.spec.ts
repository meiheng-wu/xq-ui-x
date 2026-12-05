import { describe, it, expect } from 'vitest'
import { mountXq, classesOf } from '../helpers'
import XqModal from '../../uni_modules/xq-ui/components/xq-modal/xq-modal.uvue'

/**
 * P1 补底 spec — xq-modal
 * 机器生成骨架 + 关键行为断言。
 * 目标: 能挂载 + catch 回归，不追求全路径。
 *
 * 注意: xq-modal 根节点有 v-if="visible" 守卫，默认 visible=false 时根节点不渲染，
 * 必须传 modelValue=true 才能渲染根节点。
 */
describe('xq-modal', () => {
  const props = { modelValue: true }

  it('能挂载渲染根节点', () => {
    const wrapper = mountXq(XqModal, { props })
    expect(wrapper.exists()).toBe(true)
    expect(wrapper.element).toBeTruthy()
  })

  it('根节点带 xq-modal 类名', () => {
    const wrapper = mountXq(XqModal, { props })
    const cls = classesOf(wrapper.element)
    const ok = cls.includes('xq-modal') || cls.some((c) => c.startsWith('xq-modal'))
    expect(ok).toBe(true)
  })

  it('默认 Props 不抛错', () => {
    expect(() => mountXq(XqModal, { props })).not.toThrow()
  })
})
