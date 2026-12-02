import { describe, it, expect } from 'vitest'
import { mountXq, classesOf, flush } from '../helpers'
import { buildWatermarkTiles } from '../../uni_modules/xq-ui/components/xq-watermark/watermark'
import XqWatermark from '../../uni_modules/xq-ui/components/xq-watermark/xq-watermark.uvue'

describe('buildWatermarkTiles 平铺布局', () => {
  const base = {
    containerWidth: 300,
    containerHeight: 200,
    textWidth: 60,
    textHeight: 20,
    gapX: 100,
    gapY: 100,
    offsetX: 50,
    offsetY: 50,
  }

  it('零尺寸 / 非法入参返回空数组', () => {
    expect(buildWatermarkTiles({ ...base, containerWidth: 0 })).toEqual([])
    expect(buildWatermarkTiles({ ...base, containerHeight: -1 })).toEqual([])
    expect(buildWatermarkTiles({ ...base, textWidth: 0, textHeight: 0 })).toEqual([])
    expect(buildWatermarkTiles({ ...base, textWidth: 0, textHeight: 20 })).toEqual([])
    expect(buildWatermarkTiles({ ...base, textWidth: 60, textHeight: 0 })).toEqual([])
  })

  it('负间距按 0 处理后正常铺满', () => {
    const tiles = buildWatermarkTiles({ ...base, gapX: -50, gapY: -50 })
    // cellW = 60, cellH = 20，至少覆盖容器
    expect(tiles.length).toBeGreaterThan(0)
    expect(Math.min(...tiles.map((t) => t.x))).toBeLessThanOrEqual(0)
    expect(Math.min(...tiles.map((t) => t.y))).toBeLessThanOrEqual(0)
  })

  it('瓦片步长 = 文本块 + 间距，且覆盖容器四个角', () => {
    const tiles = buildWatermarkTiles(base)
    const xs = [...new Set(tiles.map((t) => t.x))].sort((a, b) => a - b)
    const ys = [...new Set(tiles.map((t) => t.y))].sort((a, b) => a - b)
    // 步长 = 文本块 + 间距：x 轴 60+100=160，y 轴 20+100=120
    for (let i = 1; i < xs.length; i++) expect(xs[i] - xs[i - 1]).toBe(base.textWidth + base.gapX)
    for (let i = 1; i < ys.length; i++) expect(ys[i] - ys[i - 1]).toBe(base.textHeight + base.gapY)
    // 左上：最小 x/y ≤ 0；右下：最大 x + 文本宽 ≥ 容器宽
    expect(xs[0]).toBeLessThanOrEqual(0)
    expect(ys[0]).toBeLessThanOrEqual(0)
    expect(Math.max(...xs) + base.textWidth).toBeGreaterThanOrEqual(base.containerWidth)
    expect(Math.max(...ys) + base.textHeight).toBeGreaterThanOrEqual(base.containerHeight)
  })

  it('offset 越大网格整体右移', () => {
    const a = buildWatermarkTiles({ ...base, offsetX: 10 })
    const b = buildWatermarkTiles({ ...base, offsetX: 90 })
    const ax = Math.max(...a.map((t) => t.x))
    const bx = Math.max(...b.map((t) => t.x))
    expect(bx).toBeGreaterThanOrEqual(ax)
  })

  it('容器小于一格时该轴退化为文本块居中，保证水印可见', () => {
    // 容器 100x40，文本 60x20 + gap 100 → cell 160x120，两个轴都小于一格
    const tiles = buildWatermarkTiles({
      containerWidth: 100,
      containerHeight: 40,
      textWidth: 60,
      textHeight: 20,
      gapX: 100,
      gapY: 100,
      offsetX: 50,
      offsetY: 50,
    })
    expect(tiles.length).toBe(1)
    // 文本块本身居中：(100-60)/2=20，(40-20)/2=10
    expect(tiles[0].x).toBe(20)
    expect(tiles[0].y).toBe(10)
  })

  it('极端小间距受瓦片总量上限保护', () => {
    const tiles = buildWatermarkTiles({
      ...base,
      containerWidth: 100000,
      containerHeight: 100000,
      textWidth: 10,
      textHeight: 10,
      gapX: 1,
      gapY: 1,
    })
    expect(tiles.length).toBeLessThanOrEqual(400)
  })
})

describe('xq-watermark 组件渲染', () => {
  it('根节点类名与默认内联 z-index', () => {
    const w = mountXq(XqWatermark, { props: { content: 'XQ' } })
    expect(classesOf(w.element)).toContain('xq-watermark')
    expect(w.element.getAttribute('style')).toContain('z-index: 9')
    w.unmount()
  })

  it('fullscreen 根节点切换 fixed 修饰类', () => {
    const w = mountXq(XqWatermark, { props: { content: 'XQ', fullscreen: true } })
    expect(classesOf(w.element)).toContain('xq-watermark--fullscreen')
    w.unmount()
  })

  it('空 content 不渲染探针与瓦片', async () => {
    const w = mountXq(XqWatermark, { props: { content: '' } })
    await flush(10)
    expect(w.find('.xq-watermark__probe').exists()).toBe(false)
    expect(w.findAll('.xq-watermark__tile').length).toBe(0)
    w.unmount()
  })

  it('字符串 content 单行渲染（测量桩返回 100x40）', async () => {
    const w = mountXq(XqWatermark, { props: { content: 'XQ UI X' } })
    await flush(10)
    const probe = w.find('.xq-watermark__probe')
    expect(probe.exists()).toBe(true)
    // 桩的容器与文本块均为 100x40 → cell 200x140 大于容器 → 两轴退化居中 → 1 瓦片在 (0, 0)
    expect(w.findAll('.xq-watermark__tile').length).toBe(1)
    expect(probe.text()).toContain('XQ UI X')
    w.unmount()
  })

  it('数组 content 逐行渲染', async () => {
    const w = mountXq(XqWatermark, { props: { content: ['XQ UI X', '内部资料'] } })
    await flush(10)
    const probeLines = w.findAll('.xq-watermark__probe .xq-watermark__line')
    expect(probeLines.length).toBe(2)
    expect(probeLines[0].text()).toBe('XQ UI X')
    expect(probeLines[1].text()).toBe('内部资料')
    w.unmount()
  })

  it('fontSize / color 写入行内样式', async () => {
    const w = mountXq(XqWatermark, { props: { content: 'XQ', fontSize: 20, color: 'primary' } })
    await flush(10)
    const line = w.find('.xq-watermark__probe .xq-watermark__line')
    expect(line.attributes('style')).toContain('font-size: 20px')
    // 主题色名解析为 CSS 变量
    expect(line.attributes('style')).toContain('var(--xq-color-primary')
    w.unmount()
  })

  it('默认 color 为空时使用主题变量，暗黑模式自动切换', async () => {
    const w = mountXq(XqWatermark, { props: { content: 'XQ' } })
    await flush(10)
    const line = w.find('.xq-watermark__probe .xq-watermark__line')
    expect(line.attributes('style')).toContain('var(--xq-text-color-light')
    expect(line.attributes('style')).not.toContain('rgba(0, 0, 0')
    w.unmount()
  })

  it('rotate 与 offset 写入瓦片内联样式', async () => {
    const w = mountXq(XqWatermark, { props: { content: 'XQ', rotate: -45, offset: [10, 20] } })
    await flush(10)
    expect(w.find('.xq-watermark__tile').attributes('style')).toContain('transform: rotate(-45deg)')
    // 容器小于一格（桩 100x40 < cell 200x140）→ 退化居中：唯一瓦片在 (0, 0)
    const tiles = w.findAll('.xq-watermark__tile')
    expect(tiles.length).toBe(1)
    expect(tiles[0].attributes('style')).toContain('left: 0px')
    expect(tiles[0].attributes('style')).toContain('top: 0px')
    w.unmount()
  })

  it('zIndex 自定义写入根节点', () => {
    const w = mountXq(XqWatermark, { props: { content: 'XQ', zIndex: 99 } })
    expect(w.element.getAttribute('style')).toContain('z-index: 99')
    w.unmount()
  })
})
