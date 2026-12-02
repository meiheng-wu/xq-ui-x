import { describe, it, expect, vi } from 'vitest'
import { mountXq, flush, classesOf } from '../helpers'
import XqTour from '../../uni_modules/xq-ui/components/xq-tour/xq-tour.uvue'
import XqTourStep from '../../uni_modules/xq-ui/components/xq-tour-step/xq-tour-step.uvue'
import XqButton from '../../uni_modules/xq-ui/components/xq-button/xq-button.uvue'

/** jsdom 会重新序列化 style 属性，比较前统一去掉空格 */
const styleOf = (el: { attributes: (name: string) => string | undefined }): string =>
	(el.attributes('style') ?? '').replace(/\s/g, '')

const steps = [
	{ title: '上传文件', description: '把文件拖到这里' },
	{ title: '保存', description: '保存你的改动' },
	{ title: '更多操作', description: '点击查看更多' },
]

/** 子组件模式的宿主：两步 */
const ChildHost = {
	components: { XqTour, XqTourStep },
	props: { modelValue: { type: Boolean, default: true } },
	template: `<xq-tour :model-value="modelValue" @close="$emit('close', $event)">
		<xq-tour-step title="子步骤一" description="子描述一" />
		<xq-tour-step title="子步骤二" description="子描述二" />
	</xq-tour>`,
}

const mountTour = async (props: Record<string, unknown> = {}) => {
	const w = mountXq(XqTour as any, { props: { modelValue: true, steps, ...props } })
	await flush(30)
	return w
}

describe('xq-tour 数据驱动模式', () => {
	it('打开后渲染当前步骤标题 / 描述与遮罩', async () => {
		const w = await mountTour()
		expect(w.find('.xq-tour__title').text()).toBe('上传文件')
		expect(w.find('.xq-tour__desc').text()).toBe('把文件拖到这里')
		expect(w.find('.xq-tour__indicator').text()).toBe('1 / 3')
		expect(w.findAll('.xq-tour__mask').length).toBeGreaterThan(0)
		w.unmount()
	})

	it('未打开时不渲染气泡', async () => {
		const w = await mountTour({ modelValue: false })
		expect(w.find('.xq-tour__bubble').exists()).toBe(false)
		w.unmount()
	})

	it('mask=false 不渲染遮罩，且整层点击穿透', async () => {
		const w = await mountTour({ mask: false })
		expect(w.findAll('.xq-tour__mask').length).toBe(0)
		expect(classesOf(w.find('.xq-tour').element)).toContain('xq-tour--passthrough')
		w.unmount()
	})

	it('点击下一步派发 change，并切到第二步', async () => {
		const w = await mountTour()
		const buttons = w.find('.xq-tour__actions').findAllComponents(XqButton as any)
		await buttons[buttons.length - 1].trigger('click')
		await flush(30)
		expect(w.emitted('change')?.[0]).toEqual([1])
		expect(w.emitted('update:current')?.[0]).toEqual([1])
		expect(w.find('.xq-tour__title').text()).toBe('保存')
		w.unmount()
	})

	it('末步点完成：派发 finish、close 并回写 modelValue=false', async () => {
		const w = await mountTour({ current: 2 })
		const buttons = w.find('.xq-tour__actions').findAllComponents(XqButton as any)
		await buttons[buttons.length - 1].trigger('click')
		await flush(30)
		expect(w.emitted('finish')).toBeTruthy()
		expect(w.emitted('close')?.[0]).toEqual([2])
		expect(w.emitted('update:modelValue')?.[0]).toEqual([false])
		w.unmount()
	})

	it('点击关闭按钮派发 close', async () => {
		const w = await mountTour()
		await w.find('.xq-tour__close').trigger('click')
		expect(w.emitted('close')?.[0]).toEqual([0])
		expect(w.emitted('update:modelValue')?.[0]).toEqual([false])
		w.unmount()
	})

	it('底部定位：气泡落在目标下方（gap + offset）', async () => {
		const w = await mountTour({ steps: [{ target: '#save', title: '保存' }] })
		const style = styleOf(w.find('.xq-tour__bubble'))
		// 单测桩的 rect 固定为 left:0 top:0 100x40；gap 6 + offset 8 = 14 → top = 54
		expect(style).toContain('top:54px')
		expect(style).toContain('left:12px')
		expect(w.find('.xq-tour__arrow').exists()).toBe(true)
		w.unmount()
	})

	it('指定 placement=top 时气泡在目标上方', async () => {
		const w = await mountTour({
			steps: [{ target: '#save', title: '保存', placement: 'top' }],
		})
		const style = styleOf(w.find('.xq-tour__bubble'))
		// 目标上方空间不足（top=0），翻转到下方 → top = 54
		expect(style).toContain('top:54px')
		w.unmount()
	})

	it('center 无目标：气泡水平居中', async () => {
		const w = await mountTour({ steps: [{ title: '居中' }] })
		const style = styleOf(w.find('.xq-tour__bubble'))
		// (375 - 280) / 2 = 47.5
		expect(style).toContain('left:47.5px')
		expect(w.find('.xq-tour__arrow').exists()).toBe(false)
		w.unmount()
	})

	it('type=primary 使用主色气泡并隐藏自定义箭头颜色分支', async () => {
		const w = await mountTour({ type: 'primary' })
		expect(classesOf(w.find('.xq-tour__bubble').element)).toContain('xq-tour__bubble--primary')
		w.unmount()
	})

	it('showClose/showArrow/showPrev=false 时不渲染对应节点', async () => {
		const w = await mountTour({
			showClose: false,
			showArrow: false,
			showPrev: false,
			steps: [{ target: '#save', title: '保存' }],
		})
		expect(w.find('.xq-tour__close').exists()).toBe(false)
		expect(w.find('.xq-tour__arrow').exists()).toBe(false)
		expect(w.find('.xq-tour__actions').findAllComponents(XqButton as any).length).toBe(1)
		w.unmount()
	})

	it('step / indicators 插槽替换正文与指示器', async () => {
		const SlotHost = {
			components: { XqTour },
			template: `<xq-tour :model-value="true" :steps="[{ title: '插槽步骤', description: '默认描述' }]">
				<template #step><text class="custom-body">自定义正文</text></template>
				<template #indicators="{ current, total }"><text class="custom-indicator">第 {{ current + 1 }} / {{ total }}</text></template>
			</xq-tour>`,
		}
		const w = mountXq(SlotHost as any)
		await flush(30)
		expect(w.find('.custom-body').text()).toBe('自定义正文')
		expect(w.find('.xq-tour__desc').exists()).toBe(false)
		expect(w.find('.custom-indicator').text()).toBe('第 1 / 1')
		w.unmount()
	})

	it('mask.clickable 为 true 时点击遮罩关闭', async () => {
		const w = await mountTour({ mask: { color: 'rgba(0,0,0,0.6)', clickable: true } })
		const mask = w.find('.xq-tour__mask')
		expect(styleOf(mask)).toContain('rgba(0,0,0,0.6)')
		await mask.trigger('click')
		expect(w.emitted('close')?.[0]).toEqual([0])
		w.unmount()
	})

	it('有目标时遮罩渲染完整四块（不按窗口尺寸裁剪，防止过期 windowWidth 留缝）', async () => {
		const w = await mountTour({ steps: [{ target: '#save', title: '保存' }] })
		// 四块恒渲染：上下横向贯通、左右夹在中间；其中两块高度可能为 0 但节点仍在
		expect(w.findAll('.xq-tour__mask').length).toBe(4)
		w.unmount()
	})

	it('上 / 下遮罩横向贯通：用 right:0 锚定视口右缘而非窗口宽度值', async () => {
		const w = await mountTour({ steps: [{ target: '#save', title: '保存' }] })
		const masks = w.findAll('.xq-tour__mask')
		// 上块：left:0 + right:0 + height；不写 width（width 依赖可能过期的 windowWidth）
		const topStyle = styleOf(masks[0])
		expect(topStyle).toContain('left:0px')
		expect(topStyle).toContain('right:0px')
		expect(topStyle).not.toContain('width:')
		// 下块同理
		const bottomStyle = styleOf(masks[1])
		expect(bottomStyle).toContain('left:0px')
		expect(bottomStyle).toContain('right:0px')
		expect(bottomStyle).toContain('bottom:0px')
		w.unmount()
	})

	it('右遮罩用 right:0 锚定右缘，宽度自动延伸到视口边界', async () => {
		const w = await mountTour({ steps: [{ target: '#save', title: '保存' }] })
		const masks = w.findAll('.xq-tour__mask')
		// 桩 rect 100x40 + gap 6 → hole.right = 106；右块 left:106px + right:0
		const rightStyle = styleOf(masks[3])
		expect(rightStyle).toContain('left:106px')
		expect(rightStyle).toContain('right:0px')
		expect(rightStyle).not.toContain('width:')
		w.unmount()
	})

	it('无目标整屏遮罩用四边锚定，不依赖 windowWidth/Height 数值', async () => {
		const w = await mountTour({ steps: [{ title: '居中' }] })
		const style = styleOf(w.find('.xq-tour__mask'))
		expect(style).toContain('left:0px')
		expect(style).toContain('top:0px')
		expect(style).toContain('right:0px')
		expect(style).toContain('bottom:0px')
		expect(style).not.toContain('width:')
		expect(style).not.toContain('height:')
		w.unmount()
	})
})

describe('xq-tour 子组件模式', () => {
	it('子步骤注册后渲染第一步，指示器显示 1 / 2', async () => {
		const w = mountXq(ChildHost as any, { props: { modelValue: true } })
		await flush(30)
		expect(w.find('.xq-tour__title').text()).toBe('子步骤一')
		expect(w.find('.xq-tour__indicator').text()).toBe('1 / 2')
		w.unmount()
	})

	it('子步骤默认插槽渲染为气泡正文', async () => {
		const SlotHost = {
			components: { XqTour, XqTourStep },
			template: `<xq-tour :model-value="true">
				<xq-tour-step title="带内容"><text class="child-body">子组件正文</text></xq-tour-step>
			</xq-tour>`,
		}
		const w = mountXq(SlotHost as any)
		await flush(30)
		expect(w.find('.child-body').text()).toBe('子组件正文')
		expect(w.find('.xq-tour__desc').exists()).toBe(false)
		w.unmount()
	})

	it('父级未打开时不渲染任何气泡', async () => {
		const w = mountXq(ChildHost as any, { props: { modelValue: false } })
		await flush(30)
		expect(w.find('.xq-tour__bubble').exists()).toBe(false)
		w.unmount()
	})
})
