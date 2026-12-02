import { describe, it, expect } from 'vitest'
import { mountXq, classesOf, flush } from '../helpers'
import XqPopconfirm from '../../uni_modules/xq-ui/components/xq-popconfirm/xq-popconfirm.uvue'
import XqTooltip from '../../uni_modules/xq-ui/components/xq-tooltip/xq-tooltip.uvue'

/**
 * 单测环境说明：
 * - jsdom 里 getRect mock 返回 100×40、左上角 (0,0) 的矩形，浮层定位可用。
 * - popconfirm 复用 xq-tooltip 渲染，浮层结构与类名沿 tooltip 的 __popper / __content。
 */
const mountPopconfirm = (props: Record<string, any> = {}, slots: Record<string, any> = {}) =>
  mountXq(XqPopconfirm, {
    props,
    slots: { default: '<view class="target">触发</view>', ...slots },
    global: {
      components: { 'xq-tooltip': XqTooltip },
    },
  })

const triggerOf = (w: any) => w.findAll('.xq-tooltip__trigger')[0]

const popperOf = (w: any) => w.find('.xq-tooltip__popper')

/** 默认操作区的两个按钮（取消在前、确认在后）。
 *  tooltip 模板里 WEB / 非 WEB 两份浮层在 vitest 条件编译不处理时都会渲染，取第一份。 */
const defaultButtons = (w: any) => w.findAll('.xq-tooltip__popper')[0].findAll('.xq-popconfirm__actions .xq-button')

const openPop = async (w: any) => {
  await triggerOf(w).trigger('click')
  await flush(40)
}

describe('xq-popconfirm 基础渲染', () => {
  it('默认插槽渲染为触发元素，未点击时无浮层', () => {
    const w = mountPopconfirm({ title: '确认删除？' })
    expect(triggerOf(w).text()).toContain('触发')
    expect(popperOf(w).exists()).toBe(false)
  })

  it('点击触发元素弹出气泡并渲染 title 与默认按钮文字', async () => {
    const w = mountPopconfirm({ title: '确认删除？' })
    await openPop(w)
    expect(popperOf(w).exists()).toBe(true)
    expect(w.find('.xq-popconfirm__title').text()).toBe('确认删除？')
    const buttons = defaultButtons(w)
    expect(buttons).toHaveLength(2)
    // xq-button 对两个中文字符自动插入空格，断言去掉空白后比较
    expect(buttons[0].text().replace(/\s+/g, '')).toBe('取消')
    expect(buttons[1].text().replace(/\s+/g, '')).toBe('确定')
    // 默认显示图标
    expect(w.find('.xq-popconfirm__icon').exists()).toBe(true)
  })

  it('confirm-button-text / cancel-button-text 覆盖按钮文字', async () => {
    const w = mountPopconfirm({ title: 'x', confirmButtonText: 'Yes', cancelButtonText: 'No' })
    await openPop(w)
    const buttons = defaultButtons(w)
    expect(buttons[0].text().replace(/\s+/g, '')).toBe('No')
    expect(buttons[1].text().replace(/\s+/g, '')).toBe('Yes')
  })

  it('hide-icon 隐藏图标', async () => {
    const w = mountPopconfirm({ title: 'x', hideIcon: true })
    await openPop(w)
    expect(w.find('.xq-popconfirm__icon').exists()).toBe(false)
  })

  it('width 换算为弹层内层宽度（150 - 16 = 134）', async () => {
    const w = mountPopconfirm({ title: 'x' })
    await openPop(w)
    expect(w.find('.xq-popconfirm__body').attributes('style')).toContain('width: 134px')
  })

  it('disabled 时不弹出', async () => {
    const w = mountPopconfirm({ title: 'x', disabled: true })
    await openPop(w)
    expect(popperOf(w).exists()).toBe(false)
  })
})

describe('xq-popconfirm 事件与收起', () => {
  it('点击确认按钮派发 confirm 并收起气泡', async () => {
    const w = mountPopconfirm({ title: 'x' })
    await openPop(w)
    await defaultButtons(w)[1].trigger('click')
    await flush(10)
    expect(w.emitted('confirm')).toHaveLength(1)
    expect(popperOf(w).exists()).toBe(false)
  })

  it('点击取消按钮派发 cancel 并收起气泡', async () => {
    const w = mountPopconfirm({ title: 'x' })
    await openPop(w)
    await defaultButtons(w)[0].trigger('click')
    await flush(10)
    expect(w.emitted('cancel')).toHaveLength(1)
    expect(popperOf(w).exists()).toBe(false)
  })

  it('#actions 插槽替换默认按钮，ref.confirm / ref.cancel 派发事件并收起', async () => {
    const w = mountPopconfirm(
      { title: 'x' },
      { actions: '<view class="custom-actions"><view class="slot-cancel">No</view><view class="slot-confirm">Yes</view></view>' },
    )
    await openPop(w)
    expect(defaultButtons(w)).toHaveLength(0)
    expect(w.find('.custom-actions').exists()).toBe(true)
    // 确认：通过 ref 调用
    w.vm.confirm()
    await flush(10)
    expect(w.emitted('confirm')).toHaveLength(1)
    expect(popperOf(w).exists()).toBe(false)
    // 取消：重新打开后通过 ref 调用
    await openPop(w)
    w.vm.cancel()
    await flush(10)
    expect(w.emitted('cancel')).toHaveLength(1)
    expect(popperOf(w).exists()).toBe(false)
  })

  it('hide 方法立即收起且不派发事件', async () => {
    const w = mountPopconfirm({ title: 'x' })
    await openPop(w)
    w.vm.hide()
    await flush(10)
    expect(popperOf(w).exists()).toBe(false)
    expect(w.emitted('confirm')).toBeUndefined()
    expect(w.emitted('cancel')).toBeUndefined()
  })
})

describe('xq-popconfirm 按钮类型映射', () => {
  it('confirm-button-type danger 映射到 xq-button 的 danger（error）形态', async () => {
    const w = mountPopconfirm({ title: 'x', confirmButtonType: 'danger', cancelButtonType: 'default' })
    await openPop(w)
    // defaultButtons 选中的即 xq-button 根节点；xq-button 内部把 danger 归一为 error
    expect(classesOf(defaultButtons(w)[1].element).join(' ')).toContain('xq-button--error')
  })

  it('cancel-button-type link 映射到链接按钮形态', async () => {
    const w = mountPopconfirm({ title: 'x', cancelButtonType: 'link' })
    await openPop(w)
    expect(classesOf(defaultButtons(w)[0].element).join(' ')).toContain('xq-button--link')
  })
})
