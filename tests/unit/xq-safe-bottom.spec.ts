import { describe, it, expect, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import XqSafeBottom from '../../uni_modules/xq-ui/components/xq-safe-bottom/xq-safe-bottom.uvue'

const mountSafeBottom = (props: Record<string, unknown> = {}) => {
  return mount(XqSafeBottom, { props, attachTo: document.body })
}

describe('xq-safe-bottom', () => {
  it('高度 = 底部安全区插入距离（测试桩 0 → 高度 0）', () => {
    const wrapper = mountSafeBottom()
    expect(wrapper.attributes('style')).toContain('height: 0px;')
  })

  it('默认透明背景，未传 bgColor 时不重复输出 background-color', () => {
    const wrapper = mountSafeBottom()
    const style = wrapper.attributes('style') ?? ''
    expect(style).not.toContain('background-color')
  })

  it('bgColor 输出背景色', () => {
    const wrapper = mountSafeBottom({ bgColor: '#ffffff' })
    expect(wrapper.attributes('style')).toContain('background-color: rgb(255, 255, 255);')
  })

  it('customClass 追加到根节点类名', () => {
    const wrapper = mountSafeBottom({ customClass: 'my-safe-bottom' })
    expect(wrapper.classes()).toContain('xq-safe-bottom')
    expect(wrapper.classes()).toContain('my-safe-bottom')
  })

  it('customStyle 字符串追加到根节点样式', () => {
    const wrapper = mountSafeBottom({ customStyle: 'border-top: 1px solid #eee;' })
    expect(wrapper.attributes('style')).toContain('border-top: 1px solid rgb(238, 238, 238);')
  })

  it('customStyle 支持 键值对对象', () => {
    const wrapper = mountSafeBottom({
      customStyle: { 'background-color': '#f56c6c' },
    })
    expect(wrapper.attributes('style')).toContain('background-color: rgb(245, 108, 108);')
  })

  it('onMounted 后延迟刷新一次安全区', async () => {
    vi.useFakeTimers()
    const wrapper = mountSafeBottom()
    // 刷新前桩数据 bottom = 0；把窗口信息换成非零安全区后推进定时器
    const spy = vi.spyOn(uni, 'getWindowInfo').mockReturnValue({
      ...(uni.getWindowInfo as any),
      safeAreaInsets: { top: 0, bottom: 34, left: 0, right: 0 },
    } as any)
    vi.advanceTimersByTime(60)
    await wrapper.vm.$nextTick()
    expect(wrapper.attributes('style')).toContain('height: 34px;')
    spy.mockRestore()
    vi.useRealTimers()
    wrapper.unmount()
  })
})
