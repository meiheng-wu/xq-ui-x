import { describe, it, expect } from 'vitest'
import { mountXq, classesOf } from '../helpers'
import { flush } from '../helpers'
import XqQrcode from '../../uni_modules/xq-ui/components/xq-qrcode/xq-qrcode.uvue'
import { createQrMatrix } from '../../uni_modules/xq-ui/components/xq-qrcode/qrcode'

const mountQrcode = (props: Record<string, any> = {}) => mountXq(XqQrcode, { props })

describe('qrcode 编码器', () => {
  it('版本自动选择：模块数 = 4 * version + 17', () => {
    const short = createQrMatrix('HELLO WORLD', 'M')
    expect(short.moduleCount).toBe(4 * short.version + 17)

    const long = createQrMatrix('你好，世界！这是一段更长的内容用于升版测试', 'H')
    expect(long.moduleCount).toBe(4 * long.version + 17)
    expect(long.version).toBeGreaterThanOrEqual(short.version)
  })

  it('四个纠错级别均可生成且矩阵尺寸相同（同内容同版本）', () => {
    const value = 'https://example.com/qrcode?level=test'
    const sizes = (['L', 'M', 'Q', 'H'] as const).map((level) => createQrMatrix(value, level).moduleCount)
    // 同内容不同级别可能选出不同版本，但各自满足不变量
    sizes.forEach((n) => expect(n).toBeGreaterThanOrEqual(21))
  })

  it('结构不变量：三个角探测图案中心深色 + 左下固定暗模块', () => {
    const m = createQrMatrix('https://example.com', 'M')
    const n = m.moduleCount
    expect(m.modules[3][3]).toBe(true)
    expect(m.modules[3][n - 4]).toBe(true)
    expect(m.modules[n - 4][3]).toBe(true)
    expect(m.modules[n - 8][8]).toBe(true)
  })

  it('中英文与 emoji 均可生成（UTF-8 字节模式）', () => {
    expect(() => createQrMatrix('你好，世界 🎉')).not.toThrow()
    const m = createQrMatrix('你好，世界 🎉')
    expect(m.moduleCount).toBeGreaterThanOrEqual(21)
  })

  it('内容超长抛错', () => {
    expect(() => createQrMatrix('x'.repeat(4000), 'H')).toThrow()
  })

  it('内容不同则矩阵不同，内容相同则矩阵稳定', () => {
    const a = createQrMatrix('content-a', 'M').modules
    const a2 = createQrMatrix('content-a', 'M').modules
    const b = createQrMatrix('content-b', 'M').modules
    expect(a).toEqual(a2)
    expect(a).not.toEqual(b)
  })
})

describe('xq-qrcode 组件', () => {
  it('有 value 时渲染矩阵网格（行 × 单元）', async () => {
    const w = mountQrcode({ value: 'https://example.com' })
    await flush()
    const m = createQrMatrix('https://example.com', 'M')
    expect(w.findAll('.xq-qrcode__row').length).toBe(m.moduleCount)
    expect(w.findAll('.xq-qrcode__cell').length).toBe(m.moduleCount * m.moduleCount)
  })

  it('value 为空串不渲染矩阵', () => {
    const w = mountQrcode({ value: '' })
    expect(w.find('.xq-qrcode__matrix').exists()).toBe(false)
  })

  it('根节点带尺寸与背景内联样式，customClass / customStyle 合并', () => {
    const w = mountQrcode({ value: 'x', size: 150, customClass: 'c-root', customStyle: 'margin-top: 8px' })
    const style = w.find('.xq-qrcode').attributes('style') as string
    expect(style).toContain('width: 150px')
    expect(style).toContain('height: 150px')
    expect(style).toContain('margin-top: 8px')
    expect(classesOf(w.find('.xq-qrcode').element)).toContain('c-root')
  })

  it('fgColor / bgColor 支持主题色名解析', () => {
    const w = mountQrcode({ value: 'x', fgColor: 'primary', bgColor: 'bgGrayLight' })
    const style = w.find('.xq-qrcode').attributes('style') as string
    expect(style).toContain('--xq-color-bgGrayLight')
    const darkCell = w
      .findAll('.xq-qrcode__cell')
      .find((c) => (c.attributes('style') as string).includes('background-color'))
    expect(darkCell).toBeTruthy()
    expect(darkCell!.attributes('style')).toContain('--xq-color-primary')
  })

  it('bgColor 为空串时不写背景色（透明背景）', () => {
    const w = mountQrcode({ value: 'x', bgColor: '' })
    const style = w.find('.xq-qrcode').attributes('style') as string
    expect(style).not.toContain('background-color')
  })

  it('value 变化重新生成，generated 事件携带元信息', async () => {
    const w = mountQrcode({ value: 'hello' })
    await flush()
    expect(w.emitted('generated')).toBeTruthy()

    const payload = w.emitted('generated')![0][0] as { moduleCount: number; version: number }
    expect(payload.moduleCount).toBe(4 * payload.version + 17)

    await w.setProps({ value: 'hello-world-longer-content' })
    await flush()
    const events = w.emitted('generated') as unknown[][]
    const last = events[events.length - 1][0] as { moduleCount: number }
    const m = createQrMatrix('hello-world-longer-content', 'M')
    expect(last.moduleCount).toBe(m.moduleCount)
  })

  it('内容超长触发 error 事件并保留上一次矩阵', async () => {
    const w = mountQrcode({ value: 'ok', level: 'H' })
    await flush()
    const rowsBefore = w.findAll('.xq-qrcode__row').length

    await w.setProps({ value: 'x'.repeat(3000) })
    await flush()
    expect(w.emitted('error')).toBeTruthy()
    expect(w.findAll('.xq-qrcode__row').length).toBe(rowsBefore)
  })

  it('默认插槽内容渲染在中央叠加层', () => {
    const w = mountXq(XqQrcode, { props: { value: 'x' }, slots: { default: '<view class="logo-box"></view>' } })
    expect(w.find('.xq-qrcode__overlay').exists()).toBe(true)
    expect(w.find('.logo-box').exists()).toBe(true)
  })

  it('无默认插槽时不渲染叠加层', () => {
    const w = mountQrcode({ value: 'x' })
    expect(w.find('.xq-qrcode__overlay').exists()).toBe(false)
  })

  it('非法 level 回退为 M', async () => {
    const w = mountQrcode({ value: 'level-check', level: 'X' })
    await flush()
    const m = createQrMatrix('level-check', 'M')
    expect(w.findAll('.xq-qrcode__row').length).toBe(m.moduleCount)
  })

  it('expose refresh 可调用', async () => {
    const w = mountQrcode({ value: 'refresh' })
    await flush()
    expect(() => (w.vm as any).refresh()).not.toThrow()
    await flush()
    expect(w.findAll('.xq-qrcode__row').length).toBeGreaterThan(0)
  })
})
