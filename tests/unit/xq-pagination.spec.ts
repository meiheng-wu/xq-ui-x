import { describe, it, expect } from 'vitest'
import { mountXq, flush } from '../helpers'
import XqPagination from '../../uni_modules/xq-ui/components/xq-pagination/xq-pagination.uvue'

const mountPag = (props: Record<string, any> = {}) => mountXq(XqPagination, { props })

const pageEls = (w: any) => w.findAll('.xq-pagination__page')
const pageTexts = (w: any) => pageEls(w).map((el: any) => el.text())
const ellipsisEls = (w: any) => w.findAll('.xq-pagination__ellipsis')

const classesOf = (el: any): string[] => {
  const cls = el?.getAttribute?.('class') ?? ''
  return cls.split(/\s+/).filter(Boolean)
}

describe('xq-pagination', () => {
  it('layout 默认值：prev / 页码 / next / jumper / spacer / total', () => {
    const w = mountPag({ total: 1000, defaultCurrentPage: 1 })
    expect(w.find('.xq-pagination__nav').exists()).toBe(true)
    expect(ellipsisEls(w).length).toBeGreaterThanOrEqual(1)
    expect(w.find('.xq-pagination__jumper-input').exists()).toBe(true)
    expect(w.find('.xq-pagination__spacer').exists()).toBe(true)
    expect(w.find('.xq-pagination__total').text()).toContain('1000')
  })

  it('total 计算 pageCount：100 条 × 每页 10 条 → 折叠渲染', () => {
    const w = mountPag({ layout: 'pager', total: 100 })
    // 10 页 > pagerCount(7) → 1, …, 中段, …, 10
    expect(pageEls(w).length).toBe(7)
    expect(pageTexts(w)[0]).toBe('1')
    expect(pageTexts(w)[pageTexts(w).length - 1]).toBe('10')
    expect(ellipsisEls(w).length).toBe(1)
  })

  it('页数不超 pagerCount 时不折叠，全量渲染', () => {
    const w = mountPag({ layout: 'pager', total: 50 }) // 5 页
    expect(ellipsisEls(w).length).toBe(0)
    expect(pageEls(w).length).toBe(5)
    expect(pageTexts(w)).toEqual(['1', '2', '3', '4', '5'])
  })

  it('pageCount 模式（与 total 二选一）', () => {
    const w = mountPag({ layout: 'pager', pageCount: 3 })
    expect(pageEls(w).length).toBe(3)
  })

  it('折叠规则：currentPage=5 且 100 页 → 双省略号且当前页居中', () => {
    const w = mountPag({ layout: 'pager', total: 1000, defaultCurrentPage: 5, pagerCount: 7 })
    // offset = floor(7/2) - 1 = 2 → 3 4 5 6 7
    expect(pageTexts(w)).toEqual(['1', '3', '4', '5', '6', '7', '100'])
    expect(ellipsisEls(w).length).toBe(2)
  })

  it('折叠规则：currentPage 靠前 → 仅后省略号（2..pagerCount-1）', () => {
    const w = mountPag({ layout: 'pager', total: 1000, defaultCurrentPage: 1, pagerCount: 7 })
    expect(pageTexts(w)).toEqual(['1', '2', '3', '4', '5', '6', '100'])
    expect(ellipsisEls(w).length).toBe(1)
  })

  it('折叠规则：currentPage 靠后 → 仅前省略号', () => {
    const w = mountPag({ layout: 'pager', total: 1000, defaultCurrentPage: 100, pagerCount: 7 })
    // startPage = 100 - (7 - 2) = 95 → 95..99
    expect(pageTexts(w)).toEqual(['1', '95', '96', '97', '98', '99', '100'])
    expect(ellipsisEls(w).length).toBe(1)
  })

  it('pagerCount 规整：偶数 +1，范围外夹紧 5-21', () => {
    const w = mountPag({ layout: 'pager', total: 1000, defaultCurrentPage: 50, pagerCount: 8 })
    // 8 → 9：offset = 3 → 47..53，两端 + 2 省略号 = 9 个节点
    expect(pageTexts(w)).toEqual(['1', '47', '48', '49', '50', '51', '52', '53', '100'])
    const w2 = mountPag({ layout: 'pager', total: 1000, defaultCurrentPage: 50, pagerCount: 99 })
    // 99 → 21
    expect(pageTexts(w2).length).toBe(21)
  })

  it('点击页码派发 update:currentPage / current-change / change', async () => {
    const w = mountPag({ layout: 'pager', total: 1000, defaultCurrentPage: 1 })
    await pageEls(w)[2].trigger('click')
    expect(w.emitted('update:currentPage')).toEqual([[3]])
    expect(w.emitted('current-change')).toEqual([[3]])
    expect(w.emitted('change')).toEqual([[3, 10]])
  })

  it('点击当前页不重复派发', async () => {
    const w = mountPag({ layout: 'pager', total: 1000, defaultCurrentPage: 3 })
    const active = pageEls(w).find((el: any) => classesOf(el.element).includes('xq-pagination__page--active'))
      ?? pageEls(w)[2]
    await active.trigger('click')
    expect(w.emitted('update:currentPage')).toBeUndefined()
  })

  it('prev/next：正常翻页派发 prev-click / next-click，边界处禁用不发', async () => {
    const w = mountPag({ layout: 'prev, pager, next', total: 100, defaultCurrentPage: 2 })
    const navs = w.findAll('.xq-pagination__nav')
    await navs[1].trigger('click') // next: 2 → 3
    expect(w.emitted('next-click')).toHaveLength(1)
    expect(w.emitted('update:currentPage')).toEqual([[3]])
    await navs[0].trigger('click') // prev: 3 → 2
    expect(w.emitted('prev-click')).toHaveLength(1)
    expect(w.emitted('update:currentPage')).toEqual([[3], [2]])
    // 第 1 页时 prev 边界禁用
    const navsCls = classesOf(navs[0].element)
    void navsCls
    const w2 = mountPag({ layout: 'prev, pager, next', total: 100, defaultCurrentPage: 1 })
    expect(classesOf(w2.findAll('.xq-pagination__nav')[0].element)).toContain('xq-pagination__nav--disabled')
    await w2.findAll('.xq-pagination__nav')[0].trigger('click')
    expect(w2.emitted('prev-click')).toBeUndefined()
  })

  it('省略号点击快跳 ±(pagerCount-2)', async () => {
    const w = mountPag({ layout: 'pager', total: 1000, defaultCurrentPage: 10, pagerCount: 7 })
    const els = ellipsisEls(w)
    expect(els.length).toBe(2)
    await els[0].trigger('click') // prev-ellipsis：10 - 5 = 5
    expect(w.emitted('update:currentPage')).toEqual([[5]])
    // 点击后窗口移动：当前页 5 时 showPrevMore(5>4) 与 showNextMore(5<97) 同时成立 → 双省略号
    const els2 = ellipsisEls(w)
    expect(els2.length).toBe(2)
    await els2[1].trigger('click') // next-ellipsis：5 + 5 = 10
    expect(w.emitted('update:currentPage')).toEqual([[5], [10]])
  })

  it('v-model:current-page 受控更新', async () => {
    const w = mountPag({
      layout: 'pager',
      total: 1000,
      currentPage: 1,
      'onUpdate:currentPage': (v: number) => w.setProps({ currentPage: v }),
    })
    await pageEls(w)[1].trigger('click')
    expect(w.emitted('update:currentPage')).toEqual([[2]])
    // 受控回写后窗口以第 2 页为中心
    expect(pageTexts(w)).toEqual(['1', '2', '3', '4', '5', '6', '100'])
  })

  it('pageSize 变化驱动页数收缩并回正当前页', async () => {
    const w = mountPag({ layout: 'pager', total: 1000, pageSize: 10, defaultCurrentPage: 100 })
    expect(pageTexts(w)[pageTexts(w).length - 1]).toBe('100')
    w.setProps({ pageSize: 100 })
    // 1000 / 100 = 10 页，当前页 100 → 回正到 10
    await flush()
    expect(pageTexts(w)[pageTexts(w).length - 1]).toBe('10')
  })

  it('sizes 选择器：面板展开、选中派发 update:pageSize / size-change / change', async () => {
    const w = mountPag({ layout: 'sizes', total: 1000, pageSize: 10, pageSizes: [10, 20, 30] })
    expect(w.find('.xq-pagination__sizes-label').text()).toContain('10')
    await w.find('.xq-pagination__sizes-trigger').trigger('click')
    const options = w.findAll('.xq-pagination__sizes-option')
    expect(options.length).toBe(3)
    await options[2].trigger('click')
    expect(w.emitted('update:pageSize')).toEqual([[30]])
    expect(w.emitted('size-change')).toEqual([[30]])
    expect(w.emitted('change')).toEqual([[1, 30]])
    // 面板收起
    expect(w.findAll('.xq-pagination__sizes-option').length).toBe(0)
  })

  it('sizes 自定义文案 sizeLabels', async () => {
    const w = mountPag({ layout: 'sizes', total: 1000, pageSize: 20, pageSizes: [10, 20], sizeLabels: ['十', '二十'] })
    expect(w.find('.xq-pagination__sizes-label').text()).toBe('二十')
    await w.find('.xq-pagination__sizes-trigger').trigger('click')
    const options = w.findAll('.xq-pagination__sizes-option')
    expect(options[1].text()).toBe('二十')
  })

  it('jumper：确认跳页、越界夹紧、非法输入回显当前页', async () => {
    const w = mountPag({ layout: 'jumper', total: 100, defaultCurrentPage: 1 }) // 10 页
    const input = w.find('.xq-pagination__jumper-input')
    expect((input.element as HTMLInputElement).value).toBe('1')
    // uni 的 input 事件把值放在 event.detail.value，setValue 不带 detail
    await input.trigger('input', { detail: { value: '3' } })
    await input.trigger('confirm')
    expect(w.emitted('update:currentPage')).toEqual([[3]])
    expect((input.element as HTMLInputElement).value).toBe('3')
    await input.trigger('input', { detail: { value: '999' } })
    await input.trigger('confirm')
    expect(w.emitted('update:currentPage')).toEqual([[3], [10]])
    expect((input.element as HTMLInputElement).value).toBe('10')
    await input.trigger('input', { detail: { value: 'abc' } })
    await input.trigger('confirm')
    expect(w.emitted('update:currentPage')).toHaveLength(2)
    expect((input.element as HTMLInputElement).value).toBe('10')
  })

  it('disabled：全部交互拦截', async () => {
    const w = mountPag({ layout: 'prev, pager, next', total: 100, defaultCurrentPage: 2, disabled: true })
    expect(classesOf(w.find('.xq-pagination').element)).toContain('xq-pagination--disabled')
    await pageEls(w)[0].trigger('click')
    await w.findAll('.xq-pagination__nav')[0].trigger('click')
    expect(w.emitted('update:currentPage')).toBeUndefined()
    expect(pageEls(w)[1].text()).toBe('2')
  })

  it('非 background 模式：激活页无蓝底类（蓝底只在 background 模式，避免盖住主色数字）', () => {
    const w = mountPag({ layout: 'pager', total: 50, defaultCurrentPage: 2 })
    const active = pageEls(w)[1]
    expect(classesOf(active.element)).not.toContain('xq-pagination__page--active')
    expect((active.find('.xq-pagination__num').element as HTMLElement).getAttribute('style')).toContain('font-weight')
    // background 模式下才有蓝底类
    const w2 = mountPag({ layout: 'pager', total: 50, background: true, defaultCurrentPage: 2 })
    expect(classesOf(pageEls(w2)[1].element)).toContain('xq-pagination__page--active')
  })

  it('background：页码与导航按钮带背景类，激活页文字反白', () => {
    const w = mountPag({ layout: 'pager', total: 50, background: true })
    expect(classesOf(w.find('.xq-pagination__page').element)).toContain('xq-pagination__page--bg')
    const w2 = mountPag({ layout: 'pager', total: 50, background: true, defaultCurrentPage: 2 })
    expect((w2.find('.xq-pagination__page--active .xq-pagination__num').element as HTMLElement).getAttribute('style')).toContain(
      'rgb(255, 255, 255)',
    )
  })

  it('size：三档尺寸类名', () => {
    for (const size of ['large', 'default', 'small']) {
      const w = mountPag({ layout: 'pager', total: 50, size })
      expect(classesOf(w.find('.xq-pagination').element)).toContain(`xq-pagination--${size}`)
      expect(classesOf(w.find('.xq-pagination__page').element)).toContain(`xq-pagination__page--${size}`)
    }
  })

  it('hideOnSinglePage：单页隐藏、多页显示', () => {
    const w = mountPag({ layout: 'pager', total: 5, hideOnSinglePage: true })
    expect(w.find('.xq-pagination').exists()).toBe(false)
    const w2 = mountPag({ layout: 'pager', total: 50, hideOnSinglePage: true })
    expect(w2.find('.xq-pagination').exists()).toBe(true)
  })

  it('prevText / nextText：自定义文字替代图标', () => {
    const w = mountPag({ layout: 'prev, pager, next', total: 100, prevText: '上一页', nextText: '下一页' })
    const texts = w.findAll('.xq-pagination__nav-text')
    expect(texts.length).toBe(2)
    expect(texts[0].text()).toBe('上一页')
    expect(texts[1].text()).toBe('下一页')
    // 默认走内置 i18n 文案（zh-CN：上一页/下一页）
    const w2 = mountPag({ layout: 'prev, pager, next', total: 100 })
    const texts2 = w2.findAll('.xq-pagination__nav-text')
    expect(texts2.length).toBe(2)
  })

  it('slot 内容插入 layout 指定位置', () => {
    const w = mountXq(XqPagination, {
      props: { layout: 'prev, pager, next, slot', total: 100 },
      slots: { default: '<view class="custom-slot">自定义</view>' },
    })
    expect(w.find('.xq-pagination__slot').exists()).toBe(true)
    expect(w.find('.custom-slot').text()).toBe('自定义')
  })

  it('expose goTo 跳页并夹紧', async () => {
    const w = mountPag({ layout: 'pager', total: 100, defaultCurrentPage: 1 })
    ;(w.vm as any).goTo(5)
    await flush()
    expect(w.emitted('update:currentPage')).toEqual([[5]])
    ;(w.vm as any).goTo(999)
    await flush()
    expect(w.emitted('update:currentPage')).toEqual([[5], [10]])
  })

  // ---------------- 单行横向滚动 + layout 顺序 ----------------

  /** 内容行子节点的语义类型序列（按 DOM 顺序） */
  const innerKinds = (w: any): string[] => {
    const inner = w.find('.xq-pagination__inner').element
    return Array.from(inner.children).map((el: any) => {
      const cls = classesOf(el)
      if (cls.includes('xq-pagination__spacer')) return '->'
      if (cls.includes('xq-pagination__nav')) return cls.includes('xq-pagination__nav--prev') ? 'prev' : 'next'
      if (cls.includes('xq-pagination__page')) return 'page'
      if (cls.includes('xq-pagination__ellipsis')) return 'ellipsis'
      if (cls.includes('xq-pagination__total')) return 'total'
      if (cls.includes('xq-pagination__sizes')) return 'sizes'
      if (cls.includes('xq-pagination__jumper')) return 'jumper'
      if (cls.includes('xq-pagination__slot')) return 'slot'
      return 'unknown'
    })
  }

  it('单行横向滚动：内容包在 direction=horizontal 的 scroll-view 内，根节点不换行', () => {
    const w = mountPag({ layout: 'prev, pager, next', total: 1000 })
    const scroll = w.find('.xq-pagination__scroll')
    expect(scroll.exists()).toBe(true)
    expect(scroll.attributes('direction')).toBe('horizontal')
    // scroll-view 是根节点的直接子节点，内容行在其内部
    expect(w.find('.xq-pagination').element.firstElementChild).toBe(scroll.element)
    expect(w.find('.xq-pagination__inner').exists()).toBe(true)
  })

  it('layout 顺序即渲染顺序：任意排列各功能', () => {
    const w = mountPag({ layout: 'total, jumper, next, pager, prev, sizes', total: 100, pagerCount: 5 })
    // 10 页 > pagerCount(5)，当前页靠前 → 1, 2, 3, 4, …, 10
    expect(innerKinds(w)).toEqual([
      'total',
      'jumper',
      'next',
      'page',
      'page',
      'page',
      'page',
      'ellipsis',
      'page',
      'prev',
      'sizes',
    ])
  })

  it('layout 顺序：-> 后的功能排在占位之后', () => {
    const w = mountPag({ layout: 'prev, pager, ->, total, sizes', total: 100 })
    const kinds = innerKinds(w)
    expect(kinds.indexOf('->')).toBeGreaterThan(kinds.indexOf('prev'))
    expect(kinds.indexOf('->')).toBeLessThan(kinds.indexOf('total'))
    expect(kinds.indexOf('total')).toBeLessThan(kinds.indexOf('sizes'))
  })

  it('layout 顺序：缺省片段不渲染，未知片段忽略', () => {
    const w = mountPag({ layout: 'next, pager, prev', total: 50 })
    expect(innerKinds(w)).toEqual(['next', 'page', 'page', 'page', 'page', 'page', 'prev'])
    expect(w.find('.xq-pagination__spacer').exists()).toBe(false)
    const w2 = mountPag({ layout: 'pager, foo, total', total: 50 })
    expect(innerKinds(w2)).toEqual(['page', 'page', 'page', 'page', 'page', 'total'])
  })

  it('sizes 面板挂在滚动容器外部（fixed 定位，不被横向滚动裁剪）', async () => {
    const w = mountPag({ layout: 'sizes', total: 1000, pageSize: 10, pageSizes: [10, 20, 30] })
    await w.find('.xq-pagination__sizes-trigger').trigger('click')
    await flush()
    const panel = w.find('.xq-pagination__sizes-panel')
    expect(panel.exists()).toBe(true)
    // 面板在 scroll-view 之外、root 之下
    expect(w.find('.xq-pagination__scroll').element.contains(panel.element)).toBe(false)
    expect(w.find('.xq-pagination').element.contains(panel.element)).toBe(true)
    // 透明遮罩同步出现，点击遮罩关闭
    const mask = w.find('.xq-pagination__sizes-mask')
    expect(mask.exists()).toBe(true)
    await mask.trigger('click')
    expect(w.find('.xq-pagination__sizes-panel').exists()).toBe(false)
    expect(w.find('.xq-pagination__sizes-mask').exists()).toBe(false)
  })

  it('sizes 面板按触发器 rect 定位（fixed 坐标 = 页面坐标 + windowTop）', async () => {
    ;(uni as any).createSelectorQuery = () => {
      const rect = { left: 120, top: 300, right: 220, bottom: 332, width: 100, height: 32 }
      const node = {
        boundingClientRect: (cb: (r: any) => void) => {
          cb(rect)
          return node
        },
      }
      const query: any = {
        in: () => query,
        select: () => node,
        selectAll: () => node,
        exec: () => {},
      }
      return query
    }
    const w = mountPag({ layout: 'sizes', total: 1000, pageSize: 10, pageSizes: [10, 20, 30] })
    await w.find('.xq-pagination__sizes-trigger').trigger('click')
    await flush()
    const style = w.find('.xq-pagination__sizes-panel').element.getAttribute('style')
    // top = 300 + 32 + 4 = 336；left 与触发器左对齐 120；宽度 = max(120 下限, 触发器宽 100) = 120
    expect(style).toContain('left: 120px')
    expect(style).toContain('top: 336px')
    expect(style).toContain('width: 120px')
  })

  it('sizes 面板宽度：不窄于触发器；右侧空间不足时向左展开并夹在窗口内', async () => {
    const rect = { left: 300, top: 100, right: 440, bottom: 132, width: 140, height: 32 }
    ;(uni as any).createSelectorQuery = () => {
      const node = {
        boundingClientRect: (cb: (r: any) => void) => {
          cb(rect)
          return node
        },
      }
      const query: any = {
        in: () => query,
        select: () => node,
        selectAll: () => node,
        exec: () => {},
      }
      return query
    }
    // jsdom 下 uni.getWindowInfo 桩值 windowWidth = 375
    const w = mountPag({ layout: 'sizes', total: 1000, pageSize: 10, pageSizes: [10, 20, 30] })
    await w.find('.xq-pagination__sizes-trigger').trigger('click')
    await flush()
    const style = w.find('.xq-pagination__sizes-panel').element.getAttribute('style')
    // 宽度 = max(120, 140) = 140；maxLeft = 375 - 8 - 140 = 227 < left 300 → 向左展开到 227
    expect(style).toContain('width: 140px')
    expect(style).toContain('left: 227px')
  })

  it('sizes 触发器再次点击收起面板', async () => {
    const w = mountPag({ layout: 'sizes', total: 1000, pageSize: 10, pageSizes: [10, 20, 30] })
    await w.find('.xq-pagination__sizes-trigger').trigger('click')
    await flush()
    expect(w.find('.xq-pagination__sizes-panel').exists()).toBe(true)
    await w.find('.xq-pagination__sizes-trigger').trigger('click')
    expect(w.find('.xq-pagination__sizes-panel').exists()).toBe(false)
  })

  // ---------------- H5 桌面端拖拽滑动 ----------------

  const mouseSeq = async (w: any, from: number, to: number) => {
    const scroll = w.find('.xq-pagination__scroll')
    const mk = (type: string, x: number) =>
      new MouseEvent(type, { bubbles: true, cancelable: true, composed: true, clientX: x, clientY: 10, button: 0 })
    scroll.element.dispatchEvent(mk('mousedown', from))
    document.dispatchEvent(mk('mousemove', from + (to - from) / 2))
    document.dispatchEvent(mk('mousemove', to))
    document.dispatchEvent(mk('mouseup', to))
    await flush()
  }

  /** jsdom 无布局：在 scroll-view 根与内容行上桩出宽度与 scrollLeft */
  const stubOverflow = (w: any, clientWidth = 300, scrollWidth = 600) => {
    const root = w.find('.xq-pagination__scroll').element
    const inner = w.find('.xq-pagination__inner').element
    for (const el of [root, inner]) {
      Object.defineProperty(el, 'clientWidth', { value: clientWidth, configurable: true })
      Object.defineProperty(el, 'scrollWidth', { value: scrollWidth, configurable: true })
    }
    Object.defineProperty(root, 'scrollLeft', { value: 0, writable: true, configurable: true })
    return root
  }

  it('H5 拖拽：mousedown + mousemove 写入滚动层 scrollLeft', async () => {
    const w = mountPag({ layout: 'prev, pager, next', total: 1000 })
    const root = stubOverflow(w)
    const slSpy = vi.fn()
    Object.defineProperty(root, 'scrollLeft', {
      get: () => 0,
      set: (v: number) => slSpy(v),
      configurable: true,
    })
    await mouseSeq(w, 200, 100)
    expect(slSpy).toHaveBeenCalled()
    // 拖拽结束 dragging 复位，无 grabbing 类
    expect(classesOf(root)).not.toContain('xq-pagination__scroll--dragging')
  })

  it('H5 拖拽吞 click：拖动后 click 被拦截不误触页码', async () => {
    const w = mountPag({ layout: 'pager', total: 1000, defaultCurrentPage: 1 })
    stubOverflow(w)
    await mouseSeq(w, 200, 100)
    // 拖动位移 100px > 3px 阈值后，root 上的 click 应被捕获吞掉，不冒泡到根、不翻页
    const clickSpy = vi.fn()
    w.vm.$el.addEventListener('click', clickSpy)
    root_target(w).dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }))
    await flush()
    expect(clickSpy).not.toHaveBeenCalled()
    expect(w.emitted('update:currentPage')).toBeUndefined()
  })

  const root_target = (w: any) => w.find('.xq-pagination__scroll').element

  it('H5 内容不超宽时 mousedown 不进入拖拽态', async () => {
    const w = mountPag({ layout: 'prev, pager, next', total: 50 })
    const root = stubOverflow(w, 300, 300)
    await mouseSeq(w, 200, 100)
    expect(classesOf(root)).not.toContain('xq-pagination__scroll--dragging')
  })
})
