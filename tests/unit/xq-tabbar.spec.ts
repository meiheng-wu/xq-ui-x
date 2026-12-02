import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mountXq, classesOf, flush } from '../helpers'
import XqTabbar from '../../uni_modules/xq-ui/components/xq-tabbar/xq-tabbar.uvue'

const list = [
  { text: '首页', icon: 'home' },
  { text: '发现', icon: 'search' },
  { text: '消息', icon: 'message' },
  { text: '我的', icon: 'user' },
]

const getUni = () => (globalThis as any).uni
const setPages = (route: string) => {
  ;(globalThis as any).getCurrentPages = () => [{ route }]
}

describe('xq-tabbar', () => {
  beforeEach(() => {
    setPages('pages/componentsB/tabbar/index')
    getUni().hideTabBar = vi.fn()
    getUni().switchTab = vi.fn()
  })

  it('渲染 list 各项文字', () => {
    const w = mountXq(XqTabbar, { props: { list } })
    expect(w.findAll('.xq-tabbar__text').length).toBe(4)
    expect(w.text()).toContain('首页')
    expect(w.text()).toContain('我的')
  })

  it('show=false 不渲染（含占位）', () => {
    const w = mountXq(XqTabbar, { props: { list, show: false } })
    expect(w.find('.xq-tabbar').exists()).toBe(false)
    expect(w.find('.xq-tabbar__placeholder').exists()).toBe(false)
  })

  it('fixed 默认 true：渲染占位且挂 fixed 类', () => {
    const w = mountXq(XqTabbar, { props: { list } })
    expect(w.find('.xq-tabbar__placeholder').exists()).toBe(true)
    expect(w.find('.xq-tabbar').classes()).toContain('xq-tabbar--fixed')
  })

  it('fixed=false 内联渲染：无占位、无 fixed 定位', () => {
    const w = mountXq(XqTabbar, { props: { list, fixed: false } })
    expect(w.find('.xq-tabbar__placeholder').exists()).toBe(false)
    expect(w.html()).not.toContain('position: fixed')
    expect(w.findAll('.xq-tabbar__text').length).toBe(4)
  })

  it('borderTop=false 移除顶部边框类', () => {
    const w = mountXq(XqTabbar, { props: { list, borderTop: false } })
    expect(w.find('.xq-tabbar__content').classes()).not.toContain('xq-tabbar__content--border')
  })

  it('点击触发 change 与 update:modelValue', async () => {
    const w = mountXq(XqTabbar, { props: { list, modelValue: 0 } })
    await w.findAll('.xq-tabbar__item')[2].trigger('click')
    expect(w.emitted('change')![0]).toEqual([2])
    expect(w.emitted('update:modelValue')![0]).toEqual([2])
  })

  it('disabled 项点击无事件', async () => {
    const disabledList = list.map((it, i) => (i === 1 ? { ...it, disabled: true } : it))
    const w = mountXq(XqTabbar, { props: { list: disabledList } })
    await w.findAll('.xq-tabbar__item')[1].trigger('click')
    expect(w.emitted('change')).toBeUndefined()
  })

  it('beforeSwitch 返回 false 阻止切换', async () => {
    const w = mountXq(XqTabbar, { props: { list, beforeSwitch: () => false } })
    await w.findAll('.xq-tabbar__item')[1].trigger('click')
    expect(w.emitted('change')).toBeUndefined()
  })

  it('beforeSwitch 同步 true 放行', async () => {
    const w = mountXq(XqTabbar, { props: { list, beforeSwitch: () => true } })
    await w.findAll('.xq-tabbar__item')[1].trigger('click')
    expect(w.emitted('change')![0]).toEqual([1])
  })

  it('beforeSwitch Promise resolve false 阻止，resolve true 放行', async () => {
    const w = mountXq(XqTabbar, {
      props: { list, beforeSwitch: (i: number) => Promise.resolve(i === 1) },
    })
    await w.findAll('.xq-tabbar__item')[1].trigger('click')
    await flush(0)
    expect(w.emitted('change')![0]).toEqual([1])
    await w.findAll('.xq-tabbar__item')[2].trigger('click')
    await flush(0)
    expect((w.emitted('change') ?? []).length).toBe(1)
  })

  it('count/isDot 渲染徽标，badge 超过 max 显示 max+', () => {
    const badgeList = [
      { text: 'a', icon: 'home', count: 6 },
      { text: 'b', icon: 'search', count: 120 },
      { text: 'c', icon: 'message', isDot: true },
    ]
    const w = mountXq(XqTabbar, { props: { list: badgeList } })
    const html = w.html()
    expect(html).toContain('6')
    expect(html).toContain('99+')
    expect(w.findAll('.xq-tabbar__icon .xq-badge').length).toBe(3)
  })

  it('mid-button 渲染凸起图标容器', () => {
    const midList = [
      { text: '首页', icon: 'home' },
      { text: '发布', icon: 'plus', midButton: true },
      { text: '我的', icon: 'user' },
    ]
    const w = mountXq(XqTabbar, { props: { list: midList, midButton: true } })
    expect(w.find('.xq-tabbar__icon--mid').exists()).toBe(true)
    expect(w.find('.xq-tabbar__mid-border').exists()).toBe(true)
  })

  it('midButton=true 但组件未开 mid-button 时按普通项渲染', () => {
    const midList = [
      { text: '首页', icon: 'home' },
      { text: '发布', icon: 'plus', midButton: true },
    ]
    const w = mountXq(XqTabbar, { props: { list: midList, midButton: false } })
    expect(w.find('.xq-tabbar__icon--mid').exists()).toBe(false)
  })

  it('pagePath 模式点击走 uni.switchTab 且不更新 v-model', async () => {
    const tabList = [
      { text: '首页', icon: 'home', pagePath: '/pages/componentsA/index/index' },
      { text: '我的', icon: 'user', pagePath: '/pages/other/about/about' },
    ]
    const w = mountXq(XqTabbar, { props: { list: tabList, modelValue: 0 } })
    await w.findAll('.xq-tabbar__item')[1].trigger('click')
    expect(getUni().switchTab).toHaveBeenCalledWith({ url: '/pages/other/about/about' })
    expect(w.emitted('update:modelValue')).toBeUndefined()
    expect(w.emitted('change')![0]).toEqual([1])
  })

  it('pagePath 命中当前路由时该项激活（不依赖 v-model）', async () => {
    setPages('pages/other/about/about')
    const tabList = [
      { text: '首页', icon: 'home', pagePath: '/pages/componentsA/index/index' },
      { text: '我的', icon: 'user', pagePath: '/pages/other/about/about' },
    ]
    const w = mountXq(XqTabbar, { props: { list: tabList, modelValue: 0 } })
    await flush(0) // 等待 onMounted 读取页面路由
    // 第二项 pagePath 与 mock 路由一致 → 激活色为主题蓝
    const styles = w.findAll('.xq-tabbar__text')[1].attributes('style')
    expect(styles).toContain('#4080ff')
  })

  it('iconPath/selectedIconPath 按激活态切换图标名', async () => {
    const imgList = [
      { text: '首页', iconPath: '/static/a.png', selectedIconPath: '/static/a-active.png' },
      { text: '我的', iconPath: '/static/b.png', selectedIconPath: '/static/b-active.png' },
    ]
    let w: any
    w = mountXq(XqTabbar, {
      props: {
        list: imgList,
        modelValue: 0,
        'onUpdate:modelValue': (v: number) => w.setProps({ modelValue: v }),
      },
    })
    expect(w.html()).toContain('/static/a-active.png')
    expect(w.html()).toContain('/static/b.png')
    await w.findAll('.xq-tabbar__item')[1].trigger('click')
    await flush(0)
    expect(w.html()).toContain('/static/b-active.png')
    expect(w.html()).not.toContain('/static/a-active.png')
  })

  it('单项 width 后其余项 flex:auto 填充', () => {
    const widthList = [
      { text: 'a', icon: 'home' },
      { text: 'b', icon: 'search', width: '120px' },
    ]
    const w = mountXq(XqTabbar, { props: { list: widthList } })
    const styles = w.findAll('.xq-tabbar__item')[0].attributes('style')
    expect(styles).toContain('flex: 1 1 auto')
    expect(w.findAll('.xq-tabbar__item')[1].attributes('style')).toContain('120px')
  })

  it('height / zIndex / textSize 反映到内联样式', () => {
    const w = mountXq(XqTabbar, { props: { list, height: 60, zIndex: '9', textSize: 12 } })
    const content = w.find('.xq-tabbar__content').attributes('style')
    expect(content).toContain('height: 60px')
    expect(content).toContain('z-index: 9')
    expect(w.find('.xq-tabbar__text').attributes('style')).toContain('font-size: 12px')
  })

  it('bgColor 应用到内容区与各项背景', () => {
    const w = mountXq(XqTabbar, { props: { list, bgColor: '#f5f5f5' } })
    // jsdom 会把颜色归一化为 rgb() 格式
    expect(w.find('.xq-tabbar__content').attributes('style')).toContain('background-color: rgb(245, 245, 245)')
    expect(w.findAll('.xq-tabbar__item')[0].attributes('style')).toContain('rgb(245, 245, 245)')
  })

  it('hideTabBar=true 挂载时调用 uni.hideTabBar', async () => {
    mountXq(XqTabbar, { props: { list, hideTabBar: true } })
    await flush(0)
    expect(getUni().hideTabBar).toHaveBeenCalled()
  })

  it('纯文字项（无 icon）渲染居中文本', () => {
    const textList = [{ text: 'a' }, { text: 'b' }]
    const w = mountXq(XqTabbar, { props: { list: textList } })
    expect(w.find('.xq-tabbar__text--center').exists()).toBe(true)
    expect(w.find('.xq-tabbar__icon').exists()).toBe(false)
  })

  it('customClass / customStyle 透传', () => {
    const w = mountXq(XqTabbar, { props: { list, customClass: 'my-bar', customStyle: 'padding: 4px;' } })
    expect(classesOf(w.find('.xq-tabbar').element)).toContain('my-bar')
    expect(w.find('.xq-tabbar__content').attributes('style')).toContain('padding: 4px')
  })
})
