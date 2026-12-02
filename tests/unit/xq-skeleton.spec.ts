import { describe, it, expect } from 'vitest'
import { mountXq, classesOf } from '../helpers'
import XqSkeleton from '../../uni_modules/xq-ui/components/xq-skeleton/xq-skeleton.uvue'

describe('xq-skeleton', () => {
  it('loading=true 渲染骨架，false 渲染插槽内容', () => {
    const skeleton = (loading: boolean) =>
      mountXq(XqSkeleton, { props: { loading }, slots: { default: '<view class="real-content"></view>' } })
    expect(skeleton(true).find('.xq-skeleton').exists()).toBe(true)
    const w = skeleton(false)
    expect(w.find('.xq-skeleton__content').exists()).toBe(true)
    expect(w.find('.real-content').exists()).toBe(true)
  })

  it('默认 title 展示、rows=0 无段落行；rows=N 渲染 N 行', () => {
    expect(mountXq(XqSkeleton).find('.xq-skeleton__title').exists()).toBe(true)
    expect(mountXq(XqSkeleton).findAll('.xq-skeleton__row')).toHaveLength(0)
    expect(mountXq(XqSkeleton, { props: { rows: 3 } }).findAll('.xq-skeleton__row')).toHaveLength(3)
    expect(mountXq(XqSkeleton, { props: { title: false, rows: 2 } }).find('.xq-skeleton__title').exists()).toBe(false)
  })

  it('rowsWidth 单值通用，数组按行取值，越界回退', () => {
    const single = mountXq(XqSkeleton, { props: { rows: 2, rowsWidth: '80%' } })
    expect((single.findAll('.xq-skeleton__row')[0].element as HTMLElement).style.width).toBe('80%')

    const arr = mountXq(XqSkeleton, { props: { rows: 3, rowsWidth: ['100%', '80%'] } })
    const rows = arr.findAll('.xq-skeleton__row')
    expect((rows[0].element as HTMLElement).style.width).toBe('100%')
    expect((rows[1].element as HTMLElement).style.width).toBe('80%')
    expect((rows[2].element as HTMLElement).style.width).toBe('70%')
  })

  it('rowsHeight 数组越界回退 18px，数字补 px', () => {
    const w = mountXq(XqSkeleton, { props: { rows: 2, rowsHeight: ['30'] } })
    const rows = w.findAll('.xq-skeleton__row')
    expect((rows[0].element as HTMLElement).style.height).toBe('30px')
    expect((rows[1].element as HTMLElement).style.height).toBe('18px')
  })

  it('avatar 控制头像块，size 补 px，shape 切换类名', () => {
    expect(mountXq(XqSkeleton).find('.xq-skeleton__avatar').exists()).toBe(false)
    const w = mountXq(XqSkeleton, { props: { avatar: true, avatarSize: 20, avatarShape: 'square' } })
    expect(w.find('.xq-skeleton__avatar').exists()).toBe(true)
    expect(classesOf(w.find('.xq-skeleton__avatar').element)).toContain('xq-skeleton__avatar--square')
    expect((w.find('.xq-skeleton__avatar').element as HTMLElement).style.width).toBe('20px')
  })

  it('titleWidth/titleHeight 写入标题样式', () => {
    const w = mountXq(XqSkeleton, { props: { titleWidth: '40%', titleHeight: 30 } })
    const title = w.find('.xq-skeleton__title').element as HTMLElement
    expect(title.style.width).toBe('40%')
    expect(title.style.height).toBe('30px')
  })

  it('animate=false 时占位块无动画类', () => {
    expect(classesOf(mountXq(XqSkeleton, { props: { rows: 1 } }).find('.xq-skeleton__row').element)).toContain(
      'xq-skeleton__item--animate'
    )
    expect(
      classesOf(mountXq(XqSkeleton, { props: { rows: 1, animate: false } }).find('.xq-skeleton__row').element)
    ).not.toContain('xq-skeleton__item--animate')
  })

  it('customClass 合并到根节点', () => {
    expect(classesOf(mountXq(XqSkeleton, { props: { customClass: 'x' } }).element)).toContain('x')
  })
})
