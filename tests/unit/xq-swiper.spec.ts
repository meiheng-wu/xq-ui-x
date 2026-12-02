import { describe, it, expect } from 'vitest'
import { mountXq, classesOf, flush } from '../helpers'
import XqSwiper from '../../uni_modules/xq-ui/components/xq-swiper/xq-swiper.uvue'
import type { XqSwiperItem } from '../../uni_modules/xq-ui/components/xq-swiper/types'

const banners: XqSwiperItem[] = [
  { image: '/static/a.png', title: '风景一', text: '新品首发' },
  { image: '/static/b.png', title: '风景二', text: '限时折扣' },
  { image: '/static/c.png', title: '风景三', text: '会员专享' },
]

const mountSwiper = (props: Record<string, any> = {}) => mountXq(XqSwiper, { props })

const cellEls = (w: any) => w.findAll('.xq-swiper__cell')
const dotEls = (w: any) => w.findAll('.xq-swiper__dot')

describe('xq-swiper', () => {
  it('渲染所有轮播项', () => {
    const w = mountSwiper({ modelValue: 0, list: banners })
    expect(cellEls(w)).toHaveLength(3)
  })

  it('兼容旧 API：items 传数据；list 优先于 items', () => {
    const w1 = mountSwiper({ modelValue: 0, items: banners })
    expect(cellEls(w1)).toHaveLength(3)
    const w2 = mountSwiper({ modelValue: 0, list: [{ text: '新' }], items: banners })
    expect(cellEls(w2)).toHaveLength(1)
  })

  it('字符串数组转文本面板', () => {
    const w = mountSwiper({ modelValue: 0, list: ['第一张', '第二张'] })
    expect(cellEls(w)).toHaveLength(2)
    expect(w.findAll('.xq-swiper__panel-text')[1].text()).toBe('第二张')
    expect(w.find('.xq-swiper__image').exists()).toBe(false)
  })

  it('图片项渲染 image 并透传 imgMode', () => {
    const w = mountSwiper({ modelValue: 0, list: banners, imgMode: 'aspectFit' })
    const img = w.find('.xq-swiper__image')
    expect(img.exists()).toBe(true)
    expect(img.attributes('mode')).toBe('aspectFit')
  })

  it('name 自定义图片字段名', () => {
    const w = mountSwiper({ modelValue: 0, list: [{ url: '/static/x.png' } as any], name: 'url' })
    expect(w.find('.xq-swiper__image').exists()).toBe(true)
    expect(w.find('.xq-swiper__image').attributes('src')).toBe('/static/x.png')
  })

  it('title=true 显示标题叠加（默认固定 1 个）', () => {
    const w = mountSwiper({ modelValue: 0, list: banners, title: true })
    const titles = w.findAll('.xq-swiper__title-text')
    expect(titles).toHaveLength(1)
    expect(titles[0].text()).toBe('风景一')
    const w2 = mountSwiper({ modelValue: 0, list: banners })
    expect(w2.find('.xq-swiper__title-text').exists()).toBe(false)
  })

  it('titleStyle 写入标题内联样式', () => {
    const w = mountSwiper({ modelValue: 0, list: banners, title: true, titleStyle: { color: '#ff0000' } })
    expect((w.find('.xq-swiper__title-text').element as HTMLElement).style.color).toBe('rgb(255, 0, 0)')
  })

  it('mode 四种形态：rect/dot/round/none', async () => {
    const wRect = mountSwiper({ modelValue: 0, list: banners, mode: 'rect' })
    await flush()
    expect(classesOf(dotEls(wRect)[0].element).join(' ')).toContain('xq-swiper__dot--rect')
    const wDot = mountSwiper({ modelValue: 0, list: banners, mode: 'dot' })
    expect(dotEls(wDot)).toHaveLength(3)
    const wRound = mountSwiper({ modelValue: 0, list: banners })
    await flush()
    expect(classesOf(dotEls(wRound)[0].element).join(' ')).toContain('xq-swiper__dot--round')
    const wNone = mountSwiper({ modelValue: 0, list: banners, mode: 'none' })
    expect(wNone.find('.xq-swiper__indicator').exists()).toBe(false)
  })

  it('showNumber 独立控制数字：与任意形态组合、mode=none 时单独出现', async () => {
    // 数字与点共存
    const wBoth = mountSwiper({ modelValue: 1, list: banners, showNumber: true })
    await flush()
    expect(dotEls(wBoth)).toHaveLength(3)
    expect(wBoth.find('.xq-swiper__number-text').text()).toBe('2/3')
    // mode=none + showNumber：数字单独出现
    const wOnly = mountSwiper({ modelValue: 2, list: banners, mode: 'none', showNumber: true })
    await flush()
    expect(wOnly.find('.xq-swiper__indicator').exists()).toBe(true)
    expect(dotEls(wOnly)).toHaveLength(0)
    expect(wOnly.find('.xq-swiper__number-text').text()).toBe('3/3')
    // 不开启时不渲染数字
    const wPlain = mountSwiper({ modelValue: 0, list: banners })
    expect(wPlain.find('.xq-swiper__number').exists()).toBe(false)
  })

  it('指示器位置写入对应类名，out 为外部渲染', async () => {
    const wTop = mountSwiper({ modelValue: 0, list: banners, indicatorPos: 'topCenter' })
    await flush()
    expect(classesOf(wTop.find(".xq-swiper__indicator").element).join(' ')).toContain('xq-swiper__indicator--top')
    const wOut = mountSwiper({ modelValue: 0, list: banners, indicatorPos: 'out' })
    await flush()
    expect(classesOf(wOut.find(".xq-swiper__indicator").element).join(' ')).toContain('xq-swiper__indicator--out')
    const wBottom = mountSwiper({ modelValue: 0, list: banners })
    await flush()
    expect(classesOf(wBottom.find(".xq-swiper__indicator").element).join(' ')).not.toContain('--top')
  })

  it('激活/非激活指示器着色：默认主题变量与半透明白，传入色值生效', () => {
    const w = mountSwiper({ modelValue: 1, list: banners, indicatorColor: '#ff0000' })
    const styles = dotEls(w).map((d: any) => (d.element as HTMLElement).style)
    expect(styles[1].backgroundColor).toBe('rgb(255, 0, 0)')
    expect(styles[0].backgroundColor).toBe('rgba(255, 255, 255, 0.6)')
    const wCustom = mountSwiper({
      modelValue: 1,
      list: banners,
      indicatorColor: '#ff0000',
      indicatorInactiveColor: '#303133',
    })
    const customStyles = dotEls(wCustom).map((d: any) => (d.element as HTMLElement).style)
    expect(customStyles[1].backgroundColor).toBe('rgb(255, 0, 0)')
    expect(customStyles[0].backgroundColor).toBe('rgb(48, 49, 51)')
  })

  it('showNumber 底部带半透明底、外部不带，numberStyle 对象接管样式', () => {
    const wBottom = mountSwiper({ modelValue: 0, list: banners, showNumber: true })
    expect(dotEls(wBottom)).toHaveLength(3)
    expect(wBottom.find('.xq-swiper__number-text').text()).toBe('1/3')
    expect((wBottom.find('.xq-swiper__number').element as HTMLElement).style.backgroundColor).toBe('rgba(0, 0, 0, 0.35)')
    const wOut = mountSwiper({ modelValue: 0, list: banners, showNumber: true, indicatorPos: 'out' })
    expect((wOut.find('.xq-swiper__number').element as HTMLElement).style.backgroundColor).toBe('')
    // numberStyle 对象接管：背景 + 文字色
    const wCustom = mountSwiper({
      modelValue: 0,
      list: banners,
      showNumber: true,
      numberStyle: { backgroundColor: '#ff0000', color: '#ffff00', border: '1px solid #00ff00' },
    })
    const capsule = wCustom.find('.xq-swiper__number').element as HTMLElement
    expect(capsule.style.backgroundColor).toBe('rgb(255, 0, 0)')
    expect(capsule.style.border).toContain('rgb(0, 255, 0)')
    expect((wCustom.find('.xq-swiper__number-text').element as HTMLElement).style.color).toBe('rgb(255, 255, 0)')
  })

  it('numberPos 独立定位：数字脱离指示器单独渲染', async () => {
    const w = mountSwiper({ modelValue: 0, list: banners, showNumber: true, numberPos: 'topRight', indicatorPos: 'bottomCenter' })
    await flush()
    // 两个容器：指示器（含点）+ 数字层
    const layers = w.findAll('.xq-swiper__indicator')
    expect(layers).toHaveLength(2)
    // bottomCenter 是默认方位，无修饰类；数字层带独立方位与 number-layer 类
    expect(classesOf(layers[0].element).join(' ')).not.toContain('xq-swiper__number-layer')
    expect(dotEls(layers[0])).toHaveLength(3)
    expect(classesOf(layers[1].element).join(' ')).toContain('xq-swiper__indicator--top-right')
    expect(classesOf(layers[1].element).join(' ')).toContain('xq-swiper__number-layer')
    // 数字层里有点无、指示器层里有点无数字
    expect(dotEls(w)).toHaveLength(3)
    expect(w.find('.xq-swiper__number-text').text()).toBe('1/3')
  })

  it('height/borderRadius/bgColor 写入根节点样式', () => {
    const w = mountSwiper({ modelValue: 0, list: banners, height: 200, borderRadius: 12, bgColor: '#303133' })
    const root = w.find('.xq-swiper').element as HTMLElement
    expect(root.style.height).toBe('200px')
    expect(root.style.borderRadius).toBe('12px')
    expect(root.style.backgroundColor).toBe('rgb(48, 49, 51)')
  })

  it('effect3d 设置 previous/next-margin 并压缩非激活项', async () => {
    const w = mountSwiper({ modelValue: 0, list: banners, effect3d: true, effect3dPreviousMargin: 30 })
    await flush()
    const inner = w.find('.xq-swiper__inner').element as HTMLElement
    expect(inner.getAttribute('previous-margin')).toBe('30px')
    expect(inner.getAttribute('next-margin')).toBe('30px')
    expect(classesOf(cellEls(w)[1].element).join(' ')).toContain('xq-swiper__cell--scaled-3d')
    const wOff = mountSwiper({ modelValue: 0, list: banners })
    expect((wOff.find('.xq-swiper__inner').element as HTMLElement).getAttribute('previous-margin')).toBe('0px')
  })

  it('type=card：非激活项缩小，cardScale 覆盖默认比例', async () => {
    const w = mountSwiper({ modelValue: 0, list: banners, type: 'card', cardScale: 0.7 })
    await flush()
    expect((cellEls(w)[1].element as HTMLElement).style.transform).toBe('scale(0.7)')
    expect((cellEls(w)[0].element as HTMLElement).style.transform).toBe('')
  })

  it('direction=vertical 映射到 swiper vertical', () => {
    const w = mountSwiper({ modelValue: 0, list: banners, direction: 'vertical' })
    expect((w.find('.xq-swiper__inner').element as HTMLElement).getAttribute('vertical')).toBe('true')
  })

  it('用户滑动（change 事件）回写 v-model 并派发 change', async () => {
    const w = mountSwiper({ modelValue: 0, list: banners })
    const innerStub = w.find('.xq-swiper__inner')
    await innerStub.trigger('change', { detail: { current: 2 } })
    expect(w.emitted('update:modelValue')![0]).toEqual([2])
    expect(w.emitted('change')![0]).toEqual([2])
  })

  it('点击轮播项派发 click（携带索引）', async () => {
    const w = mountSwiper({ modelValue: 0, list: banners })
    await cellEls(w)[2].trigger('click')
    expect(w.emitted('click')![0]).toEqual([2])
  })

  it('点击指示器切换（trigger=click），hover 不切换', async () => {
    const w = mountSwiper({ modelValue: 0, list: banners })
    await dotEls(w)[2].trigger('click')
    expect(w.emitted('update:modelValue')!.some((e) => e[0] === 2)).toBe(true)
    const wHover = mountSwiper({ modelValue: 0, list: banners, trigger: 'hover' })
    await dotEls(wHover)[2].trigger('click')
    expect(wHover.emitted('update:modelValue')).toBeUndefined()
  })

  it('箭头 arrow=always 固定渲染在容器层；never 不渲染', async () => {
    const w = mountSwiper({ modelValue: 1, list: banners, arrow: 'always' })
    const arrows = w.findAll('.xq-swiper__arrow')
    expect(arrows).toHaveLength(2)
    // 箭头是容器层绝对定位（不随 swiper-item 滑动）
    expect(classesOf(arrows[0].element).join(' ')).toContain('xq-swiper__arrow--left')
    expect(classesOf(arrows[1].element).join(' ')).toContain('xq-swiper__arrow--right')
    await arrows[0].trigger('click')
    expect(w.emitted('update:modelValue')!.some((e) => e[0] === 0)).toBe(true)
    const wNever = mountSwiper({ modelValue: 0, list: banners })
    expect(wNever.find('.xq-swiper__arrow').exists()).toBe(false)
  })

  it('prevIcon/nextIcon 替换默认 chevron 图形', async () => {
    const w = mountSwiper({ modelValue: 0, list: banners, arrow: 'always', prevIcon: 'arrow-left', nextIcon: 'arrow-right' })
    await flush()
    // 传图标时无默认 chevron，渲染 xq-icon
    expect(w.find('.xq-swiper__chevron').exists()).toBe(false)
    const wDefault = mountSwiper({ modelValue: 0, list: banners, arrow: 'always' })
    await flush()
    expect(wDefault.findAll('.xq-swiper__chevron')).toHaveLength(2)
  })

  it('vertical 方向箭头位于上/下', async () => {
    const w = mountSwiper({ modelValue: 0, list: banners, arrow: 'always', direction: 'vertical' })
    await flush()
    const arrows = w.findAll('.xq-swiper__arrow')
    expect(classesOf(arrows[0].element).join(' ')).toContain('xq-swiper__arrow--top')
    expect(classesOf(arrows[1].element).join(' ')).toContain('xq-swiper__arrow--bottom')
  })

  it('titleFixed 默认固定：标题渲染在容器层不随图片滑动', async () => {
    const w = mountSwiper({ modelValue: 0, list: banners, title: true })
    await flush()
    // 固定标题只有一个，跟随模式每个 item 内各一个
    expect(w.findAll('.xq-swiper__title')).toHaveLength(1)
    expect(w.find('.xq-swiper__title-text').text()).toBe('风景一')
    // 切换后标题跟随更新
    ;(w.vm.$ as any).exposed.setActiveItem(1)
    await flush()
    expect(w.find('.xq-swiper__title-text').text()).toBe('风景二')
  })

  it('titleFixed=false 标题跟随每张图片', async () => {
    const w = mountSwiper({ modelValue: 0, list: banners, title: true, titleFixed: false })
    await flush()
    expect(w.findAll('.xq-swiper__title')).toHaveLength(3)
  })

  it('indicator 插槽自定义指示器', async () => {
    const w = mountXq(XqSwiper, {
      props: { modelValue: 0, list: banners },
      slots: { indicator: '<view class="my-indicator">自定义 {{ current + 1 }}/{{ count }}</view>' },
    })
    await flush()
    expect(w.find('.my-indicator').exists()).toBe(true)
    expect(w.find('.my-indicator').text()).toContain('1/3')
    expect(w.find('.xq-swiper__dot').exists()).toBe(false)
  })

  it('number 插槽自定义数字胶囊内容', async () => {
    const w = mountXq(XqSwiper, {
      props: { modelValue: 1, list: banners, showNumber: true, numberPos: 'topCenter' },
      slots: { number: '<view class="my-number">第 {{ current + 1 }} 页，共 {{ count }} 页</view>' },
    })
    await flush()
    expect(w.find('.my-number').exists()).toBe(true)
    expect(w.find('.my-number').text()).toContain('第 2 页，共 3 页')
    // 插槽完全接管：默认胶囊外壳不渲染，避免双层胶囊重影
    expect(w.find('.xq-swiper__number').exists()).toBe(false)
    expect(w.find('.xq-swiper__number-text').exists()).toBe(false)
  })

  it('number 插槽内联时替换默认数字文本', async () => {
    const w = mountXq(XqSwiper, {
      props: { modelValue: 0, list: banners, showNumber: true },
      slots: { number: '<text class="my-number-inline">PAGE {{ current + 1 }}</text>' },
    })
    await flush()
    expect(w.find('.my-number-inline').exists()).toBe(true)
    expect(w.find('.my-number-inline').text()).toBe('PAGE 1')
    expect(w.find('.xq-swiper__number').exists()).toBe(false)
    expect(w.find('.xq-swiper__number-text').exists()).toBe(false)
  })

  it('非循环态边缘箭头弱化（arrow--hidden）', async () => {
    const w = mountSwiper({ modelValue: 0, list: banners, arrow: 'always', circular: false })
    await flush()
    const arrows = w.findAll('.xq-swiper__arrow')
    expect(classesOf(arrows[0].element).join(' ')).toContain('xq-swiper__arrow--hidden')
    expect(classesOf(arrows[1].element).join(' ')).not.toContain('xq-swiper__arrow--hidden')
  })

  it('expose：setActiveItem 跳转并通知外部', async () => {
    const w = mountSwiper({ modelValue: 0, list: banners, autoplay: false })
    await flush()
    ;(w.vm.$ as any).exposed.setActiveItem(2)
    expect(w.emitted('update:modelValue')![0]).toEqual([2])
    expect(w.emitted('change')![0]).toEqual([2])
  })

  it('expose：prev/next 循环取模', async () => {
    const w = mountSwiper({ modelValue: 0, list: banners, autoplay: false })
    await flush()
    const exposed = (w.vm.$ as any).exposed
    exposed.prev()
    expect(w.emitted('update:modelValue')![0]).toEqual([2])
    exposed.next()
    expect(w.emitted('update:modelValue')![1]).toEqual([0])
  })

  it('autoplay/interval/duration 透传到 swiper 节点', () => {
    const w = mountSwiper({ modelValue: 0, list: banners, autoplay: false, interval: '4000', duration: '800' })
    const inner = w.find('.xq-swiper__inner').element as HTMLElement
    expect(inner.getAttribute('autoplay')).toBe('false')
    expect(inner.getAttribute('interval')).toBe('4000')
    expect(inner.getAttribute('duration')).toBe('800')
  })

  it('customClass/customStyle 追加到根节点', async () => {
    const w = mountSwiper({ modelValue: 0, list: banners, customClass: 'my-swiper', customStyle: 'margin: 8px;' })
    await flush()
    expect(classesOf(w.find(".xq-swiper").element).join(' ')).toContain('my-swiper')
    expect((w.find('.xq-swiper').element as HTMLElement).style.margin).toBe('8px')
  })
})
