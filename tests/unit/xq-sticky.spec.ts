import { describe, it, expect, beforeEach } from 'vitest'
import { mountXq, classesOf, flush } from '../helpers'
import XqSticky from '../../uni_modules/xq-ui/components/xq-sticky/xq-sticky.uvue'

/** 占位节点几何：位置 100、高 40，用于验证吸顶线与锁高 */
let box = { width: 200, height: 40, left: 10, top: 100, right: 210, bottom: 140, dataset: {} }

const makeQuery = () => {
  const q: any = {
    in: () => q,
    select: () => q,
    selectAll: () => q,
    boundingClientRect: (cb: (r: unknown) => void) => {
      cb({ ...box })
      return q
    },
    exec: () => q,
  }
  return q
}

describe('xq-sticky', () => {
  beforeEach(() => {
    box = { width: 200, height: 40, left: 10, top: 100, right: 210, bottom: 140, dataset: {} }
    ;(globalThis as any).uni.createSelectorQuery = makeQuery
  })

  const mountSticky = (props: Record<string, any> = {}, slots: Record<string, any> = {}) =>
    mountXq(XqSticky, { props: { scrollTop: 0, ...props }, slots })

  it('未达吸顶线不吸顶，无 fixed 类也不锁高', async () => {
    const w = mountSticky()
    await flush(10)
    expect(w.emitted('fixed')).toBeUndefined()
    expect(classesOf(w.find('.xq-sticky__inner').element)).not.toContain('xq-sticky__inner--fixed')
    expect(w.find('.xq-sticky').attributes('style') ?? '').not.toContain('height')
  })

  it('滚过吸顶线派发 fixed，内层转 fixed，根节点锁住原高度', async () => {
    const w = mountSticky()
    await flush(10)
    await w.setProps({ scrollTop: 150 })
    expect(w.emitted('fixed')).toHaveLength(1)
    expect(classesOf(w.find('.xq-sticky__inner').element)).toContain('xq-sticky__inner--fixed')
    expect(w.find('.xq-sticky').attributes('style')).toContain('height: 40px')
  })

  it('吸顶后继续下滚不再重复派发（测外层占位，不存在自测自抖）', async () => {
    const w = mountSticky()
    await flush(10)
    await w.setProps({ scrollTop: 150 })
    for (const top of [160, 200, 500, 900]) {
      await w.setProps({ scrollTop: top })
    }
    expect(w.emitted('fixed')).toHaveLength(1)
    expect(w.emitted('unfixed')).toBeUndefined()
  })

  it('回滚到吸顶线以上派发 unfixed 并解除锁高', async () => {
    const w = mountSticky()
    await flush(10)
    await w.setProps({ scrollTop: 150 })
    await w.setProps({ scrollTop: 60 })
    expect(w.emitted('unfixed')).toHaveLength(1)
    expect(w.emitted('stick')).toEqual([[true], [false]])
    expect(classesOf(w.find('.xq-sticky__inner').element)).not.toContain('xq-sticky__inner--fixed')
    expect(w.find('.xq-sticky').attributes('style') ?? '').not.toContain('height')
  })

  it('offsetTop 参与吸顶线：offsetTop=44 时吸顶层 top 为 44px', async () => {
    const w = mountSticky({ offsetTop: 44 })
    await flush(10)
    await w.setProps({ scrollTop: 200 })
    expect(w.find('.xq-sticky__inner').attributes('style')).toContain('top: 44px')
  })

  it('offsetTop 平移吸顶阈值：占位顶部 100、offsetTop=44 时滚动 50 不吸顶，60 吸顶', async () => {
    const w = mountSticky({ offsetTop: 44 })
    await flush(10)
    await w.setProps({ scrollTop: 50 })
    expect(w.emitted('fixed')).toBeUndefined()
    await w.setProps({ scrollTop: 60 })
    expect(w.emitted('fixed')).toHaveLength(1)
  })

  // 注意：单测环境里 libs/function/sys 的 #ifdef 条件编译行是注释，getPlatform() 落到 App/小程序分支，
  // 因此 navbar 避让按「状态栏 20（setup 桩）+ 导航栏」计算，H5 分支仅真机 H5 构建生效。
  it('navbar=default 不让出导航栏（内容区原点已在导航栏下方）', async () => {
    const w = mountSticky()
    await flush(10)
    await w.setProps({ scrollTop: 200 })
    expect(w.find('.xq-sticky__inner').attributes('style')).toContain('top: 0px')
  })

  it('navbar=custom 让出状态栏 + 导航栏（20 + 44）', async () => {
    const w = mountSticky({ navbar: 'custom' })
    await flush(10)
    await w.setProps({ scrollTop: 200 })
    expect(w.find('.xq-sticky__inner').attributes('style')).toContain('top: 64px')
  })

  it('navbar=none 只让出状态栏', async () => {
    const w = mountSticky({ navbar: 'none' })
    await flush(10)
    await w.setProps({ scrollTop: 200 })
    expect(w.find('.xq-sticky__inner').attributes('style')).toContain('top: 20px')
  })

  it('navbar 传数值时为状态栏 + 该值', async () => {
    const w = mountSticky({ navbar: 56 })
    await flush(10)
    await w.setProps({ scrollTop: 200 })
    expect(w.find('.xq-sticky__inner').attributes('style')).toContain('top: 76px')
  })

  it('bgColor 主题色名解析为 CSS 变量，zIndex 缺省 970', async () => {
    const w = mountSticky({ bgColor: 'primary' })
    await flush(10)
    await w.setProps({ scrollTop: 200 })
    const style = w.find('.xq-sticky__inner').attributes('style')
    expect(style).toContain('var(--xq-color-primary')
    expect(style).toContain('z-index: 970')
  })

  it('zIndex 可覆盖缺省值', async () => {
    const w = mountSticky({ zIndex: 1200 })
    await flush(10)
    await w.setProps({ scrollTop: 200 })
    expect(w.find('.xq-sticky__inner').attributes('style')).toContain('z-index: 1200')
  })

  it('enable=false 立即复位，重新开启后按当前滚动位置恢复', async () => {
    const w = mountSticky()
    await flush(10)
    await w.setProps({ scrollTop: 200 })
    expect(w.emitted('fixed')).toHaveLength(1)

    await w.setProps({ enable: false })
    expect(w.emitted('unfixed')).toHaveLength(1)

    await w.setProps({ scrollTop: 400 })
    expect(w.emitted('fixed')).toHaveLength(1)

    await w.setProps({ enable: true })
    expect(w.emitted('fixed')).toHaveLength(2)
  })

  it('disabled 作为旧写法等价于 enable=false', async () => {
    const w = mountSticky()
    await flush(10)
    await w.setProps({ scrollTop: 200 })
    await w.setProps({ disabled: true })
    expect(w.emitted('unfixed')).toHaveLength(1)
  })

  it('不传 scrollTop 时用 touchScroll 转发兜底', async () => {
    const w = mountXq(XqSticky, { props: {} })
    await flush(10)
    ;(w.vm as any).touchScroll(150)
    await flush(0)
    expect(w.emitted('fixed')).toHaveLength(1)
    w.unmount()
  })

  it('customClass 透传根节点，default 插槽渲染内容', () => {
    const w = mountSticky({ customClass: 'my-sticky' }, { default: '吸顶内容' })
    expect(classesOf(w.find('.xq-sticky').element)).toContain('my-sticky')
    expect(w.find('.xq-sticky__inner').text()).toBe('吸顶内容')
  })
})
