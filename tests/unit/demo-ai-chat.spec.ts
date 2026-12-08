import { describe, it, expect, vi, afterEach } from 'vitest'
import { nextTick } from 'vue'
import { mountXq, flush } from '../helpers'
import DemoAiChat from '../../components/demo-ai-chat/demo-ai-chat.uvue'

/**
 * AI 对话模板冒烟测试：验证整页能挂载，以及核心交互链路（发送 → 流式输出 → 操作栏 → 会话切换）。
 * 流式输出用假定时器驱动，不依赖真实延时。
 */
const mountChat = () => mountXq(DemoAiChat)

const text = (wrapper: any, selector: string) => (wrapper.find(selector).text() as string).trim()

const clickPrompt = async (wrapper: any, index = 0) => {
	await wrapper.findAll('.ai-chat__prompt')[index].trigger('click')
}

/**
 * 通过输入框输入文字并点击发送按钮（贴近真实用户操作）。
 * 注意：uni-app x 的 textarea @input 事件带 detail.value，jsdom 里是原生 textarea，
 * 需要手动构造同样结构的事件，xq-textarea 才能读到输入值。
 */
const sendByInput = async (wrapper: any, value: string) => {
	const textarea = wrapper.find('textarea')
	expect(textarea.exists()).toBe(true)
	const el = textarea.element as HTMLTextAreaElement
	el.value = value
	await textarea.trigger('input', { detail: { value } })
	await nextTick()
	const send = wrapper.find('.ai-chat__send')
	expect(send.exists()).toBe(true)
	await send.trigger('click')
	await nextTick()
}

/** 只输入不发送，用于断言发送按钮状态 */
const typeIntoInput = async (wrapper: any, value: string) => {
	const textarea = wrapper.find('textarea')
	const el = textarea.element as HTMLTextAreaElement
	el.value = value
	await textarea.trigger('input', { detail: { value } })
	await nextTick()
}

/**
 * 推进定时器直到流式输出结束。
 * 注意：假定时器会劫持 setTimeout，所以这里不能用 flush()（它内部是 setTimeout），
 * 改用 nextTick 让 Vue 完成渲染。最多 600 个 tick（最长回复约 380 字符 / 每帧 3 字符）。
 */
const finishStream = async () => {
	for (let i = 0; i < 600; i++) {
		await vi.advanceTimersByTimeAsync(24)
		await nextTick()
	}
}

afterEach(() => {
	vi.useRealTimers()
})

describe('demo-ai-chat', () => {
	it('能挂载并渲染整页骨架', () => {
		const wrapper = mountChat()
		expect(wrapper.find('.ai-chat').exists()).toBe(true)
		expect(wrapper.find('.ai-chat__nav').exists()).toBe(true)
		expect(wrapper.find('.ai-chat__footer').exists()).toBe(true)
		expect(wrapper.find('.ai-chat__input').exists()).toBe(true)
	})

	it('空会话显示欢迎语与 4 条推荐提问', () => {
		const wrapper = mountChat()
		expect(wrapper.findAll('.ai-chat__empty')).toHaveLength(1)
		expect(text(wrapper, '.ai-chat__empty-title')).toBe('你好，我是 AI 助手')
		expect(wrapper.findAll('.ai-chat__prompt')).toHaveLength(4)
		expect(wrapper.findAll('.ai-chat__row')).toHaveLength(0)
	})

	it('默认输入为空时发送按钮为禁用态', () => {
		const wrapper = mountChat()
		const cls = wrapper.find('.ai-chat__send').attributes('class') ?? ''
		expect(cls).toContain('ai-chat__send')
		expect(cls).not.toContain('ai-chat__send--on')
	})

	it('顶栏显示当前模型名', () => {
		const wrapper = mountChat()
		expect(text(wrapper, '.ai-chat__nav-title-text')).toBe('通用大模型')
	})

	it('点击推荐提问后追加用户消息与流式中的 AI 消息', async () => {
		vi.useFakeTimers()
		const wrapper = mountChat()
		await clickPrompt(wrapper)
		await nextTick()
		const rows = wrapper.findAll('.ai-chat__row')
		expect(rows).toHaveLength(2)
		// 空态消失
		expect(wrapper.findAll('.ai-chat__empty')).toHaveLength(0)
		// 用户气泡
		expect(wrapper.findAll('.ai-chat__row--user')).toHaveLength(1)
		// AI 消息正在输出，显示加载指示
		expect(wrapper.find('.ai-chat__cursor').exists()).toBe(true)
		// 输出中不显示操作栏
		expect(wrapper.findAll('.ai-chat__actions')).toHaveLength(0)
	})

	it('流式输出完成后渲染 Markdown 块与操作栏', async () => {
		vi.useFakeTimers()
		const wrapper = mountChat()
		await clickPrompt(wrapper)
		await finishStream()
		// 空态消失
		expect(wrapper.findAll('.ai-chat__empty')).toHaveLength(0)
		// 加载指示消失
		expect(wrapper.find('.ai-chat__cursor').exists()).toBe(false)
		// 操作栏出现，且最后一条 AI 消息有「重新生成」
		expect(wrapper.findAll('.ai-chat__actions')).toHaveLength(1)
		expect(wrapper.findAll('.ai-chat__action-text').some((w: any) => w.text().includes('重新生成'))).toBe(true)
		// Markdown：标题（按层级带修饰类）、引用、列表、代码块
		expect(wrapper.findAll('.ai-chat__md-h').length).toBeGreaterThan(0)
		expect(wrapper.findAll('.ai-chat__md-h--lg').length).toBeGreaterThan(0)
		expect(wrapper.findAll('.ai-chat__md-quote')).toHaveLength(1)
		expect(wrapper.findAll('.ai-chat__md-li').length).toBeGreaterThan(0)
		expect(wrapper.find('.ai-chat__md-code').exists()).toBe(true)
		expect(wrapper.find('.ai-chat__md-code-text').exists()).toBe(true)
	})

	it('Markdown 表格渲染为表头行 + 数据行，而不是退化成段落', async () => {
		vi.useFakeTimers()
		const wrapper = mountChat()
		// 第一条回复（含代码块）之后，第二条回复含表格
		await clickPrompt(wrapper)
		await finishStream()
		// 空态已消失，第二次通过输入框发送
		await sendByInput(wrapper, '再来一份周报模板')
		await finishStream()
		expect(wrapper.find('.ai-chat__md-table').exists()).toBe(true)
		// 表头 1 行 + 数据 4 行
		expect(wrapper.findAll('.ai-chat__md-tr')).toHaveLength(5)
		expect(wrapper.findAll('.ai-chat__md-tr--head')).toHaveLength(1)
		// 5 行 × 2 列
		expect(wrapper.findAll('.ai-chat__md-td')).toHaveLength(10)
		// 两条用户消息 + 两条 AI 消息
		expect(wrapper.findAll('.ai-chat__row')).toHaveLength(4)
		expect(wrapper.findAll('.ai-chat__row--user')).toHaveLength(2)
	})

	it('输入为空白时点击发送不产生消息', async () => {
		vi.useFakeTimers()
		const wrapper = mountChat()
		await sendByInput(wrapper, '   ')
		await nextTick()
		expect(wrapper.findAll('.ai-chat__row')).toHaveLength(0)
		expect(wrapper.findAll('.ai-chat__empty')).toHaveLength(1)
	})

	it('输入内容后发送按钮变为可用态', async () => {
		const wrapper = mountChat()
		await typeIntoInput(wrapper, '你好')
		const cls = wrapper.find('.ai-chat__send').attributes('class') ?? ''
		expect(cls).toContain('ai-chat__send--on')
		// 清空输入后回到禁用态
		await typeIntoInput(wrapper, '')
		const clsAfter = wrapper.find('.ai-chat__send').attributes('class') ?? ''
		expect(clsAfter).not.toContain('ai-chat__send--on')
	})

	it('输出过程中发送按钮保持禁用，不能重复发送', async () => {
		vi.useFakeTimers()
		const wrapper = mountChat()
		await sendByInput(wrapper, '第一条')
		await typeIntoInput(wrapper, '第二条')
		// 流式输出未结束，即使有输入也不能发送
		const cls = wrapper.find('.ai-chat__send').attributes('class') ?? ''
		expect(cls).not.toContain('ai-chat__send--on')
		await wrapper.find('.ai-chat__send').trigger('click')
		await nextTick()
		expect(wrapper.findAll('.ai-chat__row--user')).toHaveLength(1)
	})

	it('首条消息成为会话标题，超长时截断', async () => {
		vi.useFakeTimers()
		const wrapper = mountChat()
		const long = '这是一条非常非常非常非常长的首条消息标题'
		await sendByInput(wrapper, long)
		await finishStream()
		await wrapper.findAll('.ai-chat__nav-btn')[0].trigger('click')
		await nextTick()
		const title = text(wrapper, '.ai-chat__session-title')
		expect(title.endsWith('…')).toBe(true)
		expect(title.length).toBe(17)
	})

	it('关闭深度思考时 AI 消息不渲染思考块', async () => {
		vi.useFakeTimers()
		const wrapper = mountChat()
		await clickPrompt(wrapper)
		await finishStream()
		expect(wrapper.findAll('.ai-chat__thinking')).toHaveLength(0)
	})

	it('开启深度思考后 AI 消息渲染可折叠的思考块', async () => {
		vi.useFakeTimers()
		const wrapper = mountChat()
		// 打开深度思考开关（xq-switch 根节点点击切换）
		const switches = wrapper.findAll('.xq-switch')
		expect(switches.length).toBeGreaterThanOrEqual(2)
		await switches[0].trigger('click')
		await clickPrompt(wrapper)
		await finishStream()
		expect(wrapper.findAll('.ai-chat__thinking')).toHaveLength(1)
		// 默认折叠，展开后显示思考正文
		expect(wrapper.find('.ai-chat__thinking-body').exists()).toBe(false)
		await wrapper.find('.ai-chat__thinking').trigger('click')
		expect(text(wrapper, '.ai-chat__thinking-body').length).toBeGreaterThan(0)
	})

	it('开启联网搜索后 AI 消息渲染参考来源', async () => {
		vi.useFakeTimers()
		const wrapper = mountChat()
		const switches = wrapper.findAll('.xq-switch')
		await switches[1].trigger('click')
		await clickPrompt(wrapper)
		await finishStream()
		expect(wrapper.find('.ai-chat__sources').exists()).toBe(true)
		expect(wrapper.findAll('.ai-chat__source')).toHaveLength(3)
		expect(text(wrapper, '.ai-chat__label')).toBe('参考来源 · 3')
	})

	it('点击深度思考标题可切换折叠状态', async () => {
		vi.useFakeTimers()
		const wrapper = mountChat()
		await wrapper.findAll('.xq-switch')[0].trigger('click')
		await clickPrompt(wrapper)
		await finishStream()
		const thinking = wrapper.find('.ai-chat__thinking')
		await thinking.trigger('click')
		expect(wrapper.find('.ai-chat__thinking-body').exists()).toBe(true)
		await thinking.trigger('click')
		// 二次点击后应折叠
		expect(wrapper.find('.ai-chat__thinking-body').exists()).toBe(false)
	})

	it('切换到已有消息的会话后渲染其消息', async () => {
		const wrapper = mountChat()
		// 打开历史抽屉
		await wrapper.findAll('.ai-chat__nav-btn')[0].trigger('click')
		await nextTick()
		const sessions = wrapper.findAll('.ai-chat__session')
		expect(sessions.length).toBeGreaterThanOrEqual(2)
		// 第二个会话预置了一组对话
		await sessions[1].trigger('click')
		await nextTick()
		expect(wrapper.findAll('.ai-chat__row')).toHaveLength(2)
		expect(wrapper.findAll('.ai-chat__row--user')).toHaveLength(2 - 1)
	})

	it('卸载组件时清理流式定时器', async () => {
		vi.useFakeTimers()
		const wrapper = mountChat()
		await clickPrompt(wrapper)
		expect(vi.getTimerCount()).toBeGreaterThan(0)
		wrapper.unmount()
		expect(vi.getTimerCount()).toBe(0)
	})

	it('重新生成会替换最后一条 AI 消息', async () => {
		vi.useFakeTimers()
		const wrapper = mountChat()
		await clickPrompt(wrapper)
		await finishStream()
		expect(wrapper.findAll('.ai-chat__row')).toHaveLength(2)
		// 点击「重新生成」：撤回旧回复并开始新一轮流式输出
		const regen = wrapper.findAll('.ai-chat__action-text').find((w: any) => w.text().includes('重新生成'))
		expect(regen).toBeTruthy()
		await regen!.trigger('click')
		await nextTick()
		// 消息数不变（撤回一条、新增一条），新消息处于输出中
		expect(wrapper.findAll('.ai-chat__row')).toHaveLength(2)
		expect(wrapper.find('.ai-chat__cursor').exists()).toBe(true)
		await finishStream()
		expect(wrapper.find('.ai-chat__cursor').exists()).toBe(false)
	})
})
