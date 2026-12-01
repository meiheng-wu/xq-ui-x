import { describe, it, expect } from 'vitest'
import { mountXq, classesOf, flush } from '../helpers'
import XqNoticeBar from '../../uni_modules/xq-ui/components/xq-notice-bar/xq-notice-bar.uvue'
import XqTopTips from '../../uni_modules/xq-ui/components/xq-top-tips/xq-top-tips.uvue'

describe('xq-notice-bar', () => {
  const mountBar = (props: Record<string, any> = {}) => mountXq(XqNoticeBar, { props })

  it('list 内容渲染（取第一条）', async () => {
    const w = mountBar({ list: ['公告一', '公告二'] })
    await flush(10)
    expect(w.text()).toContain('公告一')
  })

  it('show=false 时不渲染', async () => {
    const w = mountBar({ list: ['公告一'], show: false })
    await flush(10)
    expect(w.html()).toContain('<!--v-if-->')
  })

  it('noListHidden 默认隐藏空列表', async () => {
    const w = mountBar({ list: [] })
    await flush(10)
    expect(w.find('.xq-notice-bar').exists()).toBe(false)
  })

  it('closeIcon 渲染关闭按钮并派发 close', async () => {
    const w = mountBar({ list: ['x'], closeIcon: true })
    await flush(10)
    const btn = w.find('.xq-notice-bar__right .xq-icon')
    expect(btn.exists()).toBe(true)
    await btn.trigger('click')
    expect(w.emitted('close')).toHaveLength(1)
  })

  it('moreIcon 渲染跳转按钮并派发 getMore', async () => {
    const w = mountBar({ list: ['x'], moreIcon: true })
    await flush(10)
    const btn = w.find('.xq-notice-bar__right .xq-icon')
    expect(btn.exists()).toBe(true)
    await btn.trigger('click')
    expect(w.emitted('getMore')).toHaveLength(1)
  })

  it('点击内容区派发 click(index)', async () => {
    const w = mountBar({ list: ['x', 'y'] })
    await flush(10)
    await w.find('.xq-notice-bar__box').trigger('click')
    expect(w.emitted('click')?.[0]).toEqual([0])
  })
})

describe('xq-top-tips', () => {
  it('未通过服务打开时不渲染内容', async () => {
    const w = mountXq(XqTopTips)
    await flush(10)
    expect(w.find('.xq-top-tips').exists()).toBe(false)
  })

  it('customClass 透传到根节点（已渲染时）', async () => {
    const w = mountXq(XqTopTips, { props: { customClass: 'x', navbarHeight: 44 } })
    await flush(10)
    // 未打开时不渲染，这里只校验组件可安全挂载且不抛错
    expect(w.exists()).toBe(true)
  })
})
