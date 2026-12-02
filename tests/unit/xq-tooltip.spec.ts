import { describe, it, expect } from 'vitest'
import { mountXq, classesOf, flush } from '../helpers'
import XqTooltip from '../../uni_modules/xq-ui/components/xq-tooltip/xq-tooltip.uvue'

/**
 * 单测环境说明：
 * - `#ifdef WEB` / `#ifndef WEB` 是 uni-app 编译期的条件编译，vitest 不处理，模板里两份触发元素都会渲染，
 *   统一取第一个（与 xq-popup / xq-root-portal 的测试做法一致）。
 * - jsdom 里 getRect 的 mock 返回 100×40、左上角在 (0, 0) 的矩形，窗口 375×667。
 */
const mountTooltip = (props: Record<string, any> = {}, slots: Record<string, any> = {}) =>
	mountXq(XqTooltip, {
		props,
		slots: { default: '<view class="target">触发</view>', ...slots },
	})

const triggerOf = (w: any) => w.findAll('.xq-tooltip__trigger')[0]

const popperOf = (w: any) => w.find('.xq-tooltip__popper')

const styleOf = (w: any, selector: string) => w.find(selector).attributes('style') ?? ''

describe('xq-tooltip 基础渲染', () => {
	it('默认插槽渲染为触发元素，未显示时无浮层', () => {
		const w = mountTooltip({ content: '提示文字' })
		expect(triggerOf(w).text()).toContain('触发')
		expect(popperOf(w).exists()).toBe(false)
	})

	it('content 为空且无 #content 插槽时不渲染浮层', async () => {
		const w = mountTooltip({ content: '' })
		w.vm.onOpen()
		await flush(40)
		expect(popperOf(w).exists()).toBe(false)
	})

	it('显示后浮层渲染 content 文字', async () => {
		const w = mountTooltip({ content: '提示文字' })
		w.vm.onOpen()
		await flush(40)
		expect(popperOf(w).exists()).toBe(true)
		expect(w.find('.xq-tooltip__text').text()).toBe('提示文字')
	})

	it('#content 插槽覆盖 content 属性', async () => {
		const w = mountTooltip({ content: '被覆盖' }, { content: '<view class="custom">多行内容</view>' })
		w.vm.onOpen()
		await flush(40)
		expect(w.find('.xq-tooltip__text').exists()).toBe(false)
		expect(w.find('.custom').text()).toBe('多行内容')
	})

	it('customClass / popperClass / popperStyle 透传', async () => {
		const w = mountTooltip({ content: 'x', customClass: 'root-extra', popperClass: 'popper-extra', popperStyle: 'padding: 1px;' })
		expect(classesOf(w.find('.xq-tooltip').element)).toContain('root-extra')
		w.vm.onOpen()
		await flush(40)
		expect(classesOf(popperOf(w).element)).toContain('popper-extra')
		expect(popperOf(w).attributes('style')).toContain('padding: 1px;')
	})
})

describe('xq-tooltip 显隐与事件', () => {
	it('onOpen 派发 before-show 与 show，onClose 派发 before-hide 与 hide', async () => {
		const w = mountTooltip({ content: 'x' })
		w.vm.onOpen()
		await flush(40)
		expect(w.emitted('before-show')?.[0]).toEqual(['manual'])
		expect(w.emitted('show')?.[0]).toEqual(['manual'])
		w.vm.onClose()
		await flush(300)
		expect(w.emitted('before-hide')?.[0]).toEqual(['manual'])
		expect(w.emitted('hide')?.[0]).toEqual(['manual'])
		expect(popperOf(w).exists()).toBe(false)
	})

	it('hide() 立即隐藏，不走 hide-after 延时', async () => {
		const w = mountTooltip({ content: 'x', hideAfter: 5000 })
		w.vm.onOpen()
		await flush(40)
		expect(popperOf(w).exists()).toBe(true)
		w.vm.hide()
		await flush(10)
		expect(popperOf(w).exists()).toBe(false)
	})

	it('show-after 延迟显示：延时内不渲染，到点后渲染', async () => {
		const w = mountTooltip({ content: 'x', showAfter: 100 })
		w.vm.onOpen()
		await flush(30)
		expect(popperOf(w).exists()).toBe(false)
		await flush(100)
		expect(popperOf(w).exists()).toBe(true)
	})

	it('hide-after 延迟隐藏：延时内仍显示，到点后收起', async () => {
		const w = mountTooltip({ content: 'x', hideAfter: 100 })
		w.vm.onOpen()
		await flush(40)
		w.vm.onClose()
		await flush(30)
		expect(popperOf(w).exists()).toBe(true)
		await flush(100)
		expect(popperOf(w).exists()).toBe(false)
	})

	it('hide-after=0 时立即隐藏', async () => {
		const w = mountTooltip({ content: 'x', hideAfter: 0 })
		w.vm.onOpen()
		await flush(40)
		w.vm.onClose()
		await flush(10)
		expect(popperOf(w).exists()).toBe(false)
	})

	it('auto-close 到点自动收起并带 auto-close 原因', async () => {
		const w = mountTooltip({ content: 'x', hideAfter: 0, autoClose: 80 })
		w.vm.onOpen()
		await flush(40)
		expect(popperOf(w).exists()).toBe(true)
		await flush(80)
		expect(popperOf(w).exists()).toBe(false)
		expect(w.emitted('before-hide')?.[0]).toEqual(['auto-close'])
	})

	it('disabled 时不显示；显示中变 disabled 立即收起', async () => {
		const w = mountTooltip({ content: 'x', disabled: true })
		w.vm.onOpen()
		await flush(40)
		expect(popperOf(w).exists()).toBe(false)

		const w2 = mountTooltip({ content: 'x' })
		w2.vm.onOpen()
		await flush(40)
		expect(popperOf(w2).exists()).toBe(true)
		await w2.setProps({ disabled: true })
		await flush(10)
		expect(popperOf(w2).exists()).toBe(false)
		expect(w2.emitted('before-hide')?.[0]).toEqual(['disabled'])
	})

	it('内容清空时收起', async () => {
		const w = mountTooltip({ content: 'x' })
		w.vm.onOpen()
		await flush(40)
		await w.setProps({ content: '' })
		await flush(10)
		expect(popperOf(w).exists()).toBe(false)
	})
})

describe('xq-tooltip 受控模式', () => {
	it('visible 受控时 onOpen / onClose 只派发 update:visible，不直接显隐', async () => {
		const w = mountTooltip({ content: 'x', visible: false })
		w.vm.onOpen()
		await flush(40)
		expect(w.emitted('update:visible')?.[0]).toEqual([true])
		expect(popperOf(w).exists()).toBe(false)
	})

	it('visible 变 true 显示、变 false 隐藏', async () => {
		const w = mountTooltip({ content: 'x', visible: false })
		await w.setProps({ visible: true })
		await flush(40)
		expect(popperOf(w).exists()).toBe(true)
		expect(w.emitted('show')?.[0]).toEqual(['manual'])
		await w.setProps({ visible: false })
		await flush(10)
		expect(popperOf(w).exists()).toBe(false)
		expect(w.emitted('before-hide')?.[0]).toEqual(['visible-prop'])
	})

	it('受控模式下 hide() 仍可直接隐藏', async () => {
		const w = mountTooltip({ content: 'x', visible: true })
		await flush(40)
		expect(popperOf(w).exists()).toBe(true)
		w.vm.hide()
		await flush(10)
		expect(popperOf(w).exists()).toBe(false)
	})

	it('受控模式下 disabled 恢复为 false 且 visible 仍为 true 时重新显示', async () => {
		const w = mountTooltip({ content: 'x', visible: true })
		await flush(40)
		await w.setProps({ disabled: true })
		await flush(10)
		expect(popperOf(w).exists()).toBe(false)
		await w.setProps({ disabled: false })
		await flush(40)
		expect(popperOf(w).exists()).toBe(true)
	})

	it('受控模式下 disabled 或无内容时不派发 update:visible', async () => {
		const w = mountTooltip({ content: 'x', visible: false, disabled: true })
		w.vm.onOpen()
		await flush(40)
		expect(w.emitted('update:visible')).toBeUndefined()

		const w2 = mountTooltip({ content: '', visible: false })
		w2.vm.onOpen()
		await flush(40)
		expect(w2.emitted('update:visible')).toBeUndefined()
	})

	it('show-after 延时等待中再次 onOpen 不重复计时', async () => {
		const w = mountTooltip({ content: 'x', showAfter: 100 })
		w.vm.onOpen()
		await flush(30)
		w.vm.onOpen()
		await flush(80)
		// 第一次 100ms 到点已显示，第二次若重新计时则此时仍未显示
		expect(popperOf(w).exists()).toBe(true)
		expect(w.emitted('show')).toHaveLength(1)
	})
})

describe('xq-tooltip 触发方式', () => {
	it('trigger=hover：Web 端 mouseenter 显示、mouseleave 延时收起', async () => {
		const w = mountTooltip({ content: 'x', hideAfter: 50 })
		await triggerOf(w).trigger('mouseenter')
		await flush(40)
		expect(popperOf(w).exists()).toBe(true)
		expect(w.emitted('show')?.[0]).toEqual(['hover'])
		await triggerOf(w).trigger('mouseleave')
		await flush(80)
		expect(popperOf(w).exists()).toBe(false)
		expect(w.emitted('before-hide')?.[0]).toEqual(['hover'])
	})

	it('trigger=hover 且 enterable：鼠标移入气泡取消隐藏', async () => {
		const w = mountTooltip({ content: 'x', hideAfter: 50 })
		await triggerOf(w).trigger('mouseenter')
		await flush(40)
		await triggerOf(w).trigger('mouseleave')
		await popperOf(w).trigger('mouseenter')
		await flush(80)
		expect(popperOf(w).exists()).toBe(true)
		await popperOf(w).trigger('mouseleave')
		await flush(80)
		expect(popperOf(w).exists()).toBe(false)
	})

	it('trigger=hover 且 enterable=false：鼠标移入气泡不取消隐藏', async () => {
		const w = mountTooltip({ content: 'x', hideAfter: 50, enterable: false })
		await triggerOf(w).trigger('mouseenter')
		await flush(40)
		await triggerOf(w).trigger('mouseleave')
		await popperOf(w).trigger('mouseenter')
		await flush(80)
		expect(popperOf(w).exists()).toBe(false)
	})

	it('trigger=click：点击切换显示 / 隐藏，并渲染透明遮罩', async () => {
		const w = mountTooltip({ content: 'x', hideAfter: 0, trigger: 'click' })
		await triggerOf(w).trigger('click')
		await flush(40)
		expect(popperOf(w).exists()).toBe(true)
		expect(w.find('.xq-tooltip__mask').exists()).toBe(true)
		expect(w.emitted('show')?.[0]).toEqual(['click'])
		await triggerOf(w).trigger('click')
		await flush(10)
		expect(popperOf(w).exists()).toBe(false)
	})

	it('mask=false 时不渲染遮罩', async () => {
		const w = mountTooltip({ content: 'x', trigger: 'click', mask: false })
		await triggerOf(w).trigger('click')
		await flush(40)
		expect(popperOf(w).exists()).toBe(true)
		expect(w.find('.xq-tooltip__mask').exists()).toBe(false)
	})

	it('点击遮罩收起并带 outside 原因', async () => {
		const w = mountTooltip({ content: 'x', trigger: 'click', hideAfter: 0 })
		await triggerOf(w).trigger('click')
		await flush(40)
		await w.find('.xq-tooltip__mask').trigger('click')
		await flush(10)
		expect(popperOf(w).exists()).toBe(false)
		expect(w.emitted('before-hide')?.[0]).toEqual(['outside'])
	})

	it('trigger=contextmenu：点击不触发；触屏按住 350ms 显示、松手收起', async () => {
		const w = mountTooltip({ content: 'x', trigger: 'contextmenu', hideAfter: 0 })
		await triggerOf(w).trigger('click')
		await flush(40)
		expect(popperOf(w).exists()).toBe(false)
		// 非 WEB 触发节点（jsdom 下两份节点都渲染，取第二个）
		const touchTrigger = w.findAll('.xq-tooltip__trigger')[1]
		await touchTrigger.trigger('touchstart')
		await flush(100)
		// 长按未到 350ms 不显示
		expect(popperOf(w).exists()).toBe(false)
		await flush(350)
		expect(popperOf(w).exists()).toBe(true)
		expect(w.emitted('show')?.[0]).toEqual(['contextmenu'])
		// 手移开（松手）立即收起
		await touchTrigger.trigger('touchend')
		await flush(10)
		expect(popperOf(w).exists()).toBe(false)
	})

	it('触屏 hover：长按 350ms 显示、松手收起（点一下不再闪出气泡）', async () => {
		const w = mountTooltip({ content: 'x', trigger: 'hover', hideAfter: 0 })
		const touchTrigger = w.findAll('.xq-tooltip__trigger')[1]
		await touchTrigger.trigger('touchstart')
		await flush(100)
		// 未达长按时长不显示
		expect(popperOf(w).exists()).toBe(false)
		await flush(350)
		expect(popperOf(w).exists()).toBe(true)
		expect(w.emitted('show')?.[0]).toEqual(['hover'])
		await touchTrigger.trigger('touchend')
		await flush(10)
		expect(popperOf(w).exists()).toBe(false)
		// 松手派生的 click 不得重新打开
		await touchTrigger.trigger('click')
		await flush(40)
		expect(popperOf(w).exists()).toBe(false)
	})

	it('触屏短按不显示：click 默认关闭，只有 trigger="click" 才点按切换', async () => {
		const w = mountTooltip({ content: 'x', trigger: 'hover', hideAfter: 0 })
		const touchTrigger = w.findAll('.xq-tooltip__trigger')[1]
		await touchTrigger.trigger('touchstart')
		await flush(120)
		await touchTrigger.trigger('touchend')
		await flush(60)
		expect(popperOf(w).exists()).toBe(false)
		expect(w.emitted('show')).toBeUndefined()
	})

	it('触屏 hover 长按显示后松手走 hide-after 延时收起', async () => {
		const w = mountTooltip({ content: 'x', trigger: 'hover', hideAfter: 100 })
		const touchTrigger = w.findAll('.xq-tooltip__trigger')[1]
		await touchTrigger.trigger('touchstart')
		await flush(400)
		expect(popperOf(w).exists()).toBe(true)
		await touchTrigger.trigger('touchend')
		await flush(30)
		expect(popperOf(w).exists()).toBe(true)
		await flush(100)
		expect(popperOf(w).exists()).toBe(false)
	})

	it('trigger=focus：touchstart 显示、touchend 收起', async () => {
		const w = mountTooltip({ content: 'x', trigger: 'focus', hideAfter: 0 })
		await triggerOf(w).trigger('touchstart')
		await flush(40)
		expect(popperOf(w).exists()).toBe(true)
		expect(w.emitted('show')?.[0]).toEqual(['focus'])
		await triggerOf(w).trigger('touchend')
		await flush(10)
		expect(popperOf(w).exists()).toBe(false)
	})

	it('桌面兼容：右键（contextmenu 事件）切换 contextmenu 触发', async () => {
		const w = mountTooltip({ content: 'x', trigger: 'contextmenu', hideAfter: 0 })
		await flush(20)
		triggerOf(w).element.dispatchEvent(new Event('contextmenu', { cancelable: true }))
		await flush(40)
		expect(popperOf(w).exists()).toBe(true)
		expect(w.emitted('show')?.[0]).toEqual(['contextmenu'])
		triggerOf(w).element.dispatchEvent(new Event('contextmenu', { cancelable: true }))
		await flush(10)
		expect(popperOf(w).exists()).toBe(false)
	})

	it('桌面兼容：鼠标按住 350ms 映射长按，松手前不触发', async () => {
		const w = mountTooltip({ content: 'x', trigger: 'contextmenu', hideAfter: 0 })
		await flush(20)
		await triggerOf(w).trigger('mousedown', { button: 0 })
		await flush(100)
		expect(popperOf(w).exists()).toBe(false)
		await flush(300)
		expect(popperOf(w).exists()).toBe(true)
		expect(w.emitted('show')?.[0]).toEqual(['contextmenu'])
	})

	it('桌面兼容：鼠标按住不足 350ms 松手不触发长按', async () => {
		const w = mountTooltip({ content: 'x', trigger: 'contextmenu', hideAfter: 0 })
		await flush(20)
		await triggerOf(w).trigger('mousedown', { button: 0 })
		await flush(50)
		await triggerOf(w).trigger('mouseup')
		await flush(400)
		expect(popperOf(w).exists()).toBe(false)
	})

	it('桌面兼容：focus 触发用鼠标按下 / 松手驱动', async () => {
		const w = mountTooltip({ content: 'x', trigger: 'focus', hideAfter: 0 })
		await flush(20)
		await triggerOf(w).trigger('mousedown', { button: 0 })
		await flush(40)
		expect(popperOf(w).exists()).toBe(true)
		expect(w.emitted('show')?.[0]).toEqual(['focus'])
		await triggerOf(w).trigger('mouseup')
		await flush(10)
		expect(popperOf(w).exists()).toBe(false)
	})
})

describe('xq-tooltip 全局单开', () => {
	it('一个实例打开时，已打开的其它实例自动收起', async () => {
		const w1 = mountTooltip({ content: '第一个', trigger: 'click', hideAfter: 0 })
		const w2 = mountTooltip({ content: '第二个', trigger: 'click', hideAfter: 0 })
		await triggerOf(w1).trigger('click')
		await flush(40)
		expect(popperOf(w1).exists()).toBe(true)
		await triggerOf(w2).trigger('click')
		await flush(40)
		expect(popperOf(w2).exists()).toBe(true)
		expect(popperOf(w1).exists()).toBe(false)
		expect(w1.emitted('before-hide')?.[0]).toEqual(['outside'])
		w1.unmount()
		w2.unmount()
	})

	it('show-after 等待中被其它实例打断，不再弹出', async () => {
		const w1 = mountTooltip({ content: '第一个', showAfter: 100 })
		const w2 = mountTooltip({ content: '第二个', trigger: 'click', hideAfter: 0 })
		w1.vm.onOpen()
		await flush(20)
		await triggerOf(w2).trigger('click')
		await flush(40)
		await flush(100)
		expect(popperOf(w1).exists()).toBe(false)
		w1.unmount()
		w2.unmount()
	})

	it('自己再次打开不触发自收起', async () => {
		const w = mountTooltip({ content: 'x', trigger: 'click', hideAfter: 0 })
		await triggerOf(w).trigger('click')
		await flush(40)
		await triggerOf(w).trigger('click')
		await flush(10)
		await triggerOf(w).trigger('click')
		await flush(40)
		expect(popperOf(w).exists()).toBe(true)
		w.unmount()
	})
})

describe('xq-tooltip 位置漂移守护（非 WEB 分支逻辑，jsdom 下以收起路径为准）', () => {
	it('hide() 后漂移计时不再触发隐藏事件', async () => {
		const w = mountTooltip({ content: 'x', hideAfter: 0 })
		w.vm.onOpen()
		await flush(40)
		w.vm.hide()
		await flush(300)
		// hide 后守护已解绑：除 hide 这一次外不应再有 before-hide
		const hides = w.emitted('before-hide') ?? []
		expect(hides).toHaveLength(1)
		w.unmount()
	})
})

describe('xq-tooltip 定位', () => {
	// mock：触发元素 (0,0)-(100,40)，气泡内容 100×40，窗口 375×667
	it('默认 placement=top：始终在上方，上方空间不足时贴边显示（不翻转到下方）', async () => {
		const w = mountTooltip({ content: 'x' })
		w.vm.onOpen()
		await flush(40)
		const popper = popperOf(w)
		expect(classesOf(popper.element)).toContain('xq-tooltip__popper--top')
		// 触发元素顶边 0 - gap 12 - 高 40 = -52，夹回 EDGE=8
		expect(popper.attributes('style')).toContain('top: 8px')
		expect(popper.attributes('style')).toContain('width: 100px')
		expect(popper.attributes('style')).toContain('height: 40px')
		// 气泡在上方时尖角贴底边朝下
		expect(classesOf(w.find('.xq-tooltip__arrow').element)).toContain('xq-tooltip__arrow--down')
	})

	it('placement=bottom-start 左对齐、bottom-end 右对齐、bottom 居中（触发元素贴左边缘时统一夹回 8px 安全距离）', async () => {
		const cases: Array<[string, string]> = [
			['bottom-start', 'left: 8px'],
			['bottom-end', 'left: 8px'],
			['bottom', 'left: 8px'],
		]
		for (const [placement, expected] of cases) {
			const w = mountTooltip({ content: 'x', placement })
			w.vm.onOpen()
			await flush(40)
			expect(popperOf(w).attributes('style')).toContain(expected)
		}
	})

	it('placement=left：不翻转到右侧，左侧空间不足时收窄成一行一个字', async () => {
		const w = mountTooltip({ content: 'x', placement: 'left' })
		w.vm.onOpen()
		await flush(60)
		const popper = popperOf(w)
		expect(classesOf(popper.element)).toContain('xq-tooltip__popper--left')
		// 触发元素贴在左边缘（left=0），可用空间为负 → 收窄到最小宽度 30
		expect(popper.attributes('style')).toContain('width: 30px')
		expect(classesOf(w.find('.xq-tooltip__arrow').element)).toContain('xq-tooltip__arrow--right')
	})

	it('placement=right 不翻转，尖角贴左边朝左', async () => {
		const w = mountTooltip({ content: 'x', placement: 'right' })
		w.vm.onOpen()
		await flush(40)
		expect(classesOf(popperOf(w).element)).toContain('xq-tooltip__popper--right')
		expect(classesOf(w.find('.xq-tooltip__arrow').element)).toContain('xq-tooltip__arrow--left')
	})

	it('offset 影响与触发元素的距离', async () => {
		const w = mountTooltip({ content: 'x', placement: 'bottom', offset: 30 })
		w.vm.onOpen()
		await flush(40)
		expect(popperOf(w).attributes('style')).toContain('top: 70px')
	})

	it('尖角为双层实心三角：外层描边 + 内层填充（气泡在下方时尖角朝上，由 border-bottom 撑出）', async () => {
		const w = mountTooltip({ content: 'x', placement: 'bottom' })
		w.vm.onOpen()
		await flush(40)
		const edge = styleOf(w, '.xq-tooltip__arrow-edge')
		const fill = styleOf(w, '.xq-tooltip__arrow-fill')
		expect(edge).toContain('border-bottom-width: 7px')
		expect(fill).toContain('border-bottom-width: 6px')
	})

	it('show-arrow=false 不渲染箭头', async () => {
		const w = mountTooltip({ content: 'x', showArrow: false })
		w.vm.onOpen()
		await flush(40)
		expect(popperOf(w).exists()).toBe(true)
		expect(w.find('.xq-tooltip__arrow').exists()).toBe(false)
	})

	it('updatePopper 重新测量', async () => {
		const w = mountTooltip({ content: 'x' })
		w.vm.onOpen()
		await flush(40)
		expect(popperOf(w).attributes('style')).toContain('width: 100px')
		w.vm.updatePopper()
		await flush(40)
		expect(popperOf(w).attributes('style')).toContain('width: 100px')
	})
})

describe('xq-tooltip 主题与层级', () => {
	it('默认 dark 主题：无 light 修饰类，文字白色（jsdom 序列化为 rgb）', async () => {
		const w = mountTooltip({ content: 'x' })
		w.vm.onOpen()
		await flush(40)
		expect(classesOf(w.find('.xq-tooltip__content').element)).not.toContain('xq-tooltip__content--light')
		expect(styleOf(w, '.xq-tooltip__text')).toContain('rgb(255, 255, 255)')
	})

	it('effect=light：浅色修饰类，文字取 regular 色，箭头填充白色', async () => {
		const w = mountTooltip({ content: 'x', effect: 'light' })
		w.vm.onOpen()
		await flush(40)
		expect(classesOf(w.find('.xq-tooltip__content').element)).toContain('xq-tooltip__content--light')
		expect(styleOf(w, '.xq-tooltip__text')).toContain('var(--xq-text-color-regular')
		expect(styleOf(w, '.xq-tooltip__arrow-fill')).toContain('var(--xq-bg-color-white')
	})

	it('zIndex 作用于浮层，遮罩为 zIndex - 1', async () => {
		const w = mountTooltip({ content: 'x', trigger: 'click', zIndex: 2000 })
		await triggerOf(w).trigger('click')
		await flush(40)
		expect(popperOf(w).attributes('style')).toContain('z-index: 2000')
		expect(w.find('.xq-tooltip__mask').attributes('style')).toContain('z-index: 1999')
	})
})
