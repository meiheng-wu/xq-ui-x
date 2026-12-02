import { describe, it, expect } from 'vitest'
import { mountXq, classesOf } from '../helpers'
import XqCard from '../../uni_modules/xq-ui/components/xq-card/xq-card.uvue'

const styleOf = (w: any): string => (w.element as HTMLElement).getAttribute('style') ?? ''

describe('xq-card', () => {
  it('默认头部渲染 title / sub-title，无内容时不渲染头部', () => {
    const w = mountXq(XqCard, { props: { title: '标题', subTitle: '副标题' } })
    expect(w.find('.xq-card__title').text()).toBe('标题')
    expect(w.find('.xq-card__sub-title').text()).toBe('副标题')
    expect(w.find('.xq-card__head').exists()).toBe(true)

    expect(mountXq(XqCard).find('.xq-card__head').exists()).toBe(false)
    expect(mountXq(XqCard).find('.xq-card__body').exists()).toBe(true)
  })

  it('showHead=false 隐藏头部；底部需要 foot 插槽才渲染', () => {
    expect(mountXq(XqCard, { props: { title: '标题', showHead: false } }).find('.xq-card__head').exists()).toBe(false)
    expect(mountXq(XqCard).find('.xq-card__foot').exists()).toBe(false)

    const withFoot = mountXq(XqCard, { slots: { foot: '<view class="foot"></view>' } })
    expect(withFoot.find('.xq-card__foot').exists()).toBe(true)
    expect(withFoot.find('.foot').exists()).toBe(true)

    const hiddenFoot = mountXq(XqCard, { props: { showFoot: false }, slots: { foot: '<view class="foot"></view>' } })
    expect(hiddenFoot.find('.xq-card__foot').exists()).toBe(false)
  })

  it('thumb 渲染缩略图，宽高取 thumbWidth，thumbCircle 切换圆角', () => {
    const w = mountXq(XqCard, { props: { title: '标题', thumb: '/a.png', thumbWidth: 24 } })
    const img = w.find('.xq-card__thumb')
    expect(img.attributes('src')).toBe('/a.png')
    const el = img.element as HTMLElement
    expect(el.style.width).toBe('24px')
    expect(el.style.height).toBe('24px')
    expect(el.style.borderRadius).toBe('6px')

    const circle = mountXq(XqCard, { props: { title: '标题', thumb: '/a.png', thumbCircle: true } })
    expect((circle.find('.xq-card__thumb').element as HTMLElement).style.borderRadius).toBe('999px')

    // 缩略图依赖 title 显示，只有 thumb 不渲染头部
    expect(mountXq(XqCard, { props: { thumb: '/a.png' } }).find('.xq-card__head').exists()).toBe(false)
  })

  it('根节点圆角 / 外边距 / 阴影 / 边框', () => {
    const def = mountXq(XqCard)
    expect((def.element as HTMLElement).style.borderRadius).toBe('8px')
    expect(styleOf(def)).toContain('margin: 15px')
    expect(classesOf(def.element)).not.toContain('xq-card--border')

    const custom = mountXq(XqCard, {
      props: { borderRadius: 0, margin: '0px', boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)', border: true },
    })
    expect((custom.element as HTMLElement).style.borderRadius).toBe('0px')
    expect(styleOf(custom)).toContain('margin: 0px')
    expect(styleOf(custom)).toContain('box-shadow')
    expect(classesOf(custom.element)).toContain('xq-card--border')
  })

  it('full 归零外边距并占满父级，margin 不再生效', () => {
    const w = mountXq(XqCard, { props: { full: true, margin: '30px' } })
    expect(styleOf(w)).toContain('margin: 0')
    expect(styleOf(w)).not.toContain('30px')
    expect(styleOf(w)).toContain('width: 100%')
    expect(classesOf(w.element)).toContain('xq-card--full')
  })

  it('padding 作用于头部 / 主体 / 底部，false 等价 0', () => {
    const w = mountXq(XqCard, { props: { title: 't' }, slots: { foot: '<view class="f"></view>' } })
    expect((w.find('.xq-card__head').element as HTMLElement).style.padding).toBe('15px')
    expect((w.find('.xq-card__body').element as HTMLElement).style.padding).toBe('15px')
    expect((w.find('.xq-card__foot').element as HTMLElement).style.padding).toBe('15px')

    const compact = mountXq(XqCard, { props: { title: 't', padding: 8 } })
    expect((compact.find('.xq-card__body').element as HTMLElement).style.padding).toBe('8px')

    const flush = mountXq(XqCard, { props: { padding: false } })
    expect((flush.find('.xq-card__body').element as HTMLElement).style.padding).toBe('0px')
  })

  it('headBorderBottom / footBorderTop 控制分割线类名', () => {
    const def = mountXq(XqCard, { props: { title: 't' }, slots: { foot: '<view class="f"></view>' } })
    expect(classesOf(def.find('.xq-card__head').element)).toContain('xq-card__head--border')
    expect(classesOf(def.find('.xq-card__foot').element)).toContain('xq-card__foot--border')

    const noLine = mountXq(XqCard, {
      props: { title: 't', headBorderBottom: false, footBorderTop: false },
      slots: { foot: '<view class="f"></view>' },
    })
    expect(classesOf(noLine.find('.xq-card__head').element)).not.toContain('xq-card__head--border')
    expect(classesOf(noLine.find('.xq-card__foot').element)).not.toContain('xq-card__foot--border')
  })

  it('head 插槽整体替换默认头部，body 插槽追加在默认插槽之后', () => {
    const w = mountXq(XqCard, {
      props: { title: '默认标题' },
      slots: {
        head: '<view class="custom-head">H</view>',
        default: '<view class="main">M</view>',
        body: '<view class="extra">E</view>',
      },
    })
    expect(w.find('.custom-head').exists()).toBe(true)
    expect(w.find('.xq-card__title').exists()).toBe(false)

    const children = w.find('.xq-card__body').element.children
    expect(children[0].className).toContain('main')
    expect(children[1].className).toContain('extra')
  })

  it('点击整卡派发 click 并回传 index', async () => {
    const w = mountXq(XqCard, { props: { index: 3 } })
    await w.trigger('click')
    expect(w.emitted('click')?.[0]).toEqual([3])
  })

  it('头部 / 主体 / 底部点击分别派发区域事件，并冒泡触发 click', async () => {
    const w = mountXq(XqCard, { props: { title: '标题', index: 'a' }, slots: { foot: '<view class="f"></view>' } })

    await w.find('.xq-card__head').trigger('click')
    expect(w.emitted('head-click')?.[0]).toEqual(['a'])
    expect(w.emitted('click')).toHaveLength(1)

    await w.find('.xq-card__body').trigger('click')
    expect(w.emitted('body-click')?.[0]).toEqual(['a'])
    expect(w.emitted('click')).toHaveLength(2)

    await w.find('.xq-card__foot').trigger('click')
    expect(w.emitted('foot-click')?.[0]).toEqual(['a'])
    expect(w.emitted('click')).toHaveLength(3)
  })

  it('headStyle / bodyStyle 与内边距合并，customClass / customStyle 合并到根节点', () => {
    const w = mountXq(XqCard, {
      props: {
        title: 't',
        padding: 10,
        headStyle: { backgroundColor: 'rgb(238, 244, 255)' },
        bodyStyle: { paddingTop: '4px' },
        customClass: 'my-card',
        customStyle: 'overflow: visible;',
      },
      slots: { foot: '<view class="f"></view>' },
    })

    const head = w.find('.xq-card__head').element as HTMLElement
    expect(head.style.padding).toBe('10px')
    expect(head.style.backgroundColor).toBe('rgb(238, 244, 255)')

    const body = w.find('.xq-card__body').element as HTMLElement
    expect(body.style.paddingLeft).toBe('10px')
    expect(body.style.paddingTop).toBe('4px')

    expect(classesOf(w.element)).toContain('my-card')
    expect(styleOf(w)).toContain('overflow: visible')
  })

  it('titleColor 支持主题色名，subTitle 字号与颜色可覆盖', () => {
    const w = mountXq(XqCard, {
      props: { title: 't', titleColor: 'primary', subTitle: 's', subTitleColor: '#f00', subTitleSize: 12 },
    })
    const title = w.find('.xq-card__title').element as HTMLElement
    expect(title.getAttribute('style') ?? '').toContain('var(--xq-color-primary')
    expect(title.style.fontSize).toBe('15px')

    const sub = w.find('.xq-card__sub-title').element as HTMLElement
    expect(sub.style.fontSize).toBe('12px')
    expect(sub.style.color).toBe('rgb(255, 0, 0)')
  })
})
