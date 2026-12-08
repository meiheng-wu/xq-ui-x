import { describe, it, expect } from 'vitest'
import { nextTick } from 'vue'
import { mountXq, classesOf } from '../helpers'
import XqLoadmore from '../../uni_modules/xq-ui/components/xq-loadmore/xq-loadmore.uvue'

const bodyOf = (w: ReturnType<typeof mountXq>) => w.find('.xq-loadmore__body')
const textOf = (w: ReturnType<typeof mountXq>) => w.find('.xq-loadmore__text')

describe('xq-loadmore 渲染结构', () => {
  it('未传 status 时默认 loadmore 状态，文案走内置 i18n', () => {
    const w = mountXq(XqLoadmore)
    expect(classesOf(w.element)).toContain('xq-loadmore')
    expect(classesOf(bodyOf(w).element)).toContain('xq-loadmore__body--loadmore')
    expect(classesOf(bodyOf(w).element)).toContain('xq-loadmore__body--clickable')
    expect(textOf(w).text()).toBe('加载更多')
  })

  it('三种状态各自渲染对应修饰类', () => {
    const a = mountXq(XqLoadmore, { props: { status: 'loading' } })
    expect(classesOf(bodyOf(a).element)).toContain('xq-loadmore__body--loading')
    const b = mountXq(XqLoadmore, { props: { status: 'nomore' } })
    expect(classesOf(bodyOf(b).element)).toContain('xq-loadmore__body--nomore')
  })

  it('仅 loading 状态渲染指示器', () => {
    const loading = mountXq(XqLoadmore, { props: { status: 'loading' } })
    expect(loading.find('.xq-loadmore__indicator').exists()).toBe(true)

    const more = mountXq(XqLoadmore, { props: { status: 'loadmore' } })
    expect(more.find('.xq-loadmore__indicator').exists()).toBe(false)

    const nomore = mountXq(XqLoadmore, { props: { status: 'nomore' } })
    expect(nomore.find('.xq-loadmore__indicator').exists()).toBe(false)
  })

  it('loading / nomore 状态不带可点修饰类', () => {
    const a = mountXq(XqLoadmore, { props: { status: 'loading' } })
    expect(classesOf(bodyOf(a).element)).not.toContain('xq-loadmore__body--clickable')
    const b = mountXq(XqLoadmore, { props: { status: 'nomore' } })
    expect(classesOf(bodyOf(b).element)).not.toContain('xq-loadmore__body--clickable')
  })

  it('defaultStatus 决定非受控起始状态', () => {
    const w = mountXq(XqLoadmore, { props: { defaultStatus: 'nomore' } })
    expect(textOf(w).text()).toBe('没有更多了')
  })
})

describe('xq-loadmore 文案', () => {
  it('三态内置 i18n 文案', () => {
    expect(textOf(mountXq(XqLoadmore, { props: { status: 'loadmore' } })).text()).toBe('加载更多')
    expect(textOf(mountXq(XqLoadmore, { props: { status: 'loading' } })).text()).toBe('正在加载...')
    expect(textOf(mountXq(XqLoadmore, { props: { status: 'nomore' } })).text()).toBe('没有更多了')
  })

  it('各状态文案 prop 非空时优先于内置 i18n', () => {
    const w = mountXq(XqLoadmore, {
      props: { status: 'loadmore', loadmoreText: '点击查看更多', loadingText: '不应出现', nomoreText: '不应出现' },
    })
    expect(textOf(w).text()).toBe('点击查看更多')
  })

  it('切换 status 后文案跟随对应 prop / i18n', async () => {
    const w = mountXq(XqLoadmore, { props: { status: 'loadmore', nomoreText: '已经到底啦' } })
    await w.setProps({ status: 'nomore' })
    expect(textOf(w).text()).toBe('已经到底啦')
    await w.setProps({ status: 'loading' })
    expect(textOf(w).text()).toBe('正在加载...')
  })

  it('default 插槽替代状态文案', () => {
    const w = mountXq(XqLoadmore, { props: { status: 'nomore' }, slots: { default: '自定义到底' } })
    expect(w.find('.xq-loadmore__slot').exists()).toBe(true)
    expect(w.find('.xq-loadmore__slot').text()).toBe('自定义到底')
    expect(w.find('.xq-loadmore__text').exists()).toBe(false)
  })
})

describe('xq-loadmore 交互与状态', () => {
  it('loadmore 状态点击：autoLoading 默认开启，切到 loading 并派发 loadmore', async () => {
    const w = mountXq(XqLoadmore)
    await bodyOf(w).trigger('click')
    expect(textOf(w).text()).toBe('正在加载...')
    expect(w.emitted('loadmore')?.length).toBe(1)
    // 非受控也会上报 v-model，供父层按需接管
    expect(w.emitted('update:status')?.[0]).toEqual(['loading'])
  })

  it('loading / nomore 状态点击不触发任何事件', async () => {
    const loading = mountXq(XqLoadmore, { props: { status: 'loading' } })
    await bodyOf(loading).trigger('click')
    expect(loading.emitted('loadmore')).toBeUndefined()
    expect(loading.emitted('update:status')).toBeUndefined()

    const nomore = mountXq(XqLoadmore, { props: { status: 'nomore' } })
    await bodyOf(nomore).trigger('click')
    expect(nomore.emitted('loadmore')).toBeUndefined()
  })

  it('auto-loading=false 时不改状态，只派发 loadmore', async () => {
    const w = mountXq(XqLoadmore, { props: { autoLoading: false } })
    await bodyOf(w).trigger('click')
    expect(textOf(w).text()).toBe('加载更多')
    expect(w.emitted('loadmore')?.length).toBe(1)
    expect(w.emitted('update:status')).toBeUndefined()
  })

  it('受控模式：点击只上报，真实状态以 props.status 为准，父层回写后生效', async () => {
    const w = mountXq(XqLoadmore, { props: { status: 'loadmore' } })
    await bodyOf(w).trigger('click')
    // 已 emit 但父层未回写：仍显示 loadmore
    expect(w.emitted('update:status')?.[0]).toEqual(['loading'])
    expect(textOf(w).text()).toBe('加载更多')
    // 父层回写
    await w.setProps({ status: 'loading' })
    expect(textOf(w).text()).toBe('正在加载...')
  })

  it('受控回写到 loadmore 后可再次点击加载', async () => {
    const w = mountXq(XqLoadmore, { props: { status: 'loading' } })
    await bodyOf(w).trigger('click')
    expect(w.emitted('loadmore')).toBeUndefined()
    await w.setProps({ status: 'loadmore' })
    await bodyOf(w).trigger('click')
    expect(w.emitted('loadmore')?.length).toBe(1)
  })

  it('expose：load() 等价点击，setStatus() 更新并上报', async () => {
    const w = mountXq(XqLoadmore, { props: { defaultStatus: 'nomore' } })
    const vm = w.vm as unknown as {
      load: () => void
      setStatus: (s: 'loadmore' | 'loading' | 'nomore') => void
    }
    vm.load()
    expect(w.emitted('loadmore')).toBeUndefined()

    vm.setStatus('loadmore')
    await nextTick()
    expect(textOf(w).text()).toBe('加载更多')
    expect(w.emitted('update:status')?.[0]).toEqual(['loadmore'])

    vm.load()
    await nextTick()
    expect(w.emitted('loadmore')?.length).toBe(1)
    expect(textOf(w).text()).toBe('正在加载...')
  })
})

describe('xq-loadmore 样式', () => {
  it('height 数字按 px 写入上下内边距', () => {
    const w = mountXq(XqLoadmore, { props: { height: 30 } })
    const style = bodyOf(w).attributes('style') ?? ''
    expect(style).toContain('padding-top: 30px')
    expect(style).toContain('padding-bottom: 30px')
  })

  it('fontSize / textColor 写入文字节点，主题色名解析为变量', () => {
    const w = mountXq(XqLoadmore, { props: { fontSize: 16, textColor: 'primary' } })
    const style = textOf(w).attributes('style') ?? ''
    expect(style).toContain('font-size: 16px')
    expect(style).toContain('--xq-color-primary')
  })

  it('iconColor / iconSize 写入指示器，留空跟随主题主色变量', () => {
    const custom = mountXq(XqLoadmore, { props: { status: 'loading', iconColor: 'error', iconSize: 20 } })
    const cs = custom.find('.xq-loadmore__indicator').attributes('style') ?? ''
    expect(cs).toContain('width: 20px')
    expect(cs).toContain('height: 20px')
    expect(cs).toContain('--xq-color-error')

    const dflt = mountXq(XqLoadmore, { props: { status: 'loading' } })
    const ds = dflt.find('.xq-loadmore__indicator').attributes('style') ?? ''
    expect(ds).toContain('width: 16px')
    expect(ds).toContain('--xq-color-primary')
  })

  it('customClass / customStyle 追加到根节点', () => {
    const w = mountXq(XqLoadmore, { props: { customClass: 'my-loadmore', customStyle: 'margin: 4px' } })
    expect(classesOf(w.element)).toContain('my-loadmore')
    expect(w.element.getAttribute('style')).toContain('margin: 4px')
  })
})
