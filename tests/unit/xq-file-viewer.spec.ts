import { describe, it, expect } from 'vitest'
import { mountXq, classesOf } from '../helpers'
import XqFileViewer from '../../uni_modules/xq-ui/components/xq-file-viewer/xq-file-viewer.uvue'

/**
 * P1 补底 spec — xq-file-viewer
 * 机器生成骨架 + 关键行为断言。
 * 目标: 能挂载 + catch 回归，不追求全路径。
 *
 * 注意: 根节点有 v-if 守卫的组件必须传最小 props 才能渲染根节点。
 */
describe('xq-file-viewer', () => {
  const props = {"visible":true}

  it('能挂载渲染根节点', () => {
    const wrapper = mountXq(XqFileViewer, { props })
    expect(wrapper.exists()).toBe(true)
    expect(wrapper.element).toBeTruthy()
  })

  it('根节点带 xq-file-viewer 类名', () => {
    const wrapper = mountXq(XqFileViewer, { props })
    const cls = classesOf(wrapper.element)
    const ok = cls.includes('xq-file-viewer') || cls.some((x) => x.startsWith('xq-file-viewer'))
    expect(ok).toBe(true)
  })

  it('默认 Props 不抛错', () => {
    expect(() => mountXq(XqFileViewer, { props })).not.toThrow()
  })
})
