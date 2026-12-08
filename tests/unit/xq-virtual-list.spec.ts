import { describe, it, expect, vi } from 'vitest'
import { nextTick } from 'vue'
import { mountXq, classesOf } from '../helpers'
import XqVirtualList from '../../uni_modules/xq-ui/components/xq-virtual-list/xq-virtual-list.uvue'
import {
	buildGroups,
	computeWindow,
	countGroupsBefore,
	findGroupIndex,
	indexAtLayoutOffset,
	indexAtScroll,
	layoutOffset,
	readGroupValue,
	readItemKey,
	scrollAtIndex,
	totalHeightWithGroups,
	visibleGroups,
} from '../../uni_modules/xq-ui/components/xq-virtual-list/utils'

type W = ReturnType<typeof mountXq>

const makeItems = (n: number, groupOf?: (i: number) => string) =>
	Array.from({ length: n }, (_, i) => ({ id: i, name: `item-${i}`, group: groupOf ? groupOf(i) : undefined }))

const itemsOf = (w: W) => w.findAll('.xq-virtual-list__item')
const spacerHeights = (w: W) =>
	w
		.findAll('.xq-virtual-list__spacer')
		.map((s) => ((s.attributes('style') ?? '').match(/height:\s*([\d.]+)px/) ?? ['', ''])[1])

/** 让 jsdom 里的 scroll-view 容器报告指定可视高度；其它元素高度为 0（不干扰行高校正） */
const mockViewport = (height: number) => {
	Object.defineProperty(window.HTMLElement.prototype, 'getBoundingClientRect', {
		configurable: true,
		value: function (this: HTMLElement) {
			const h = this.tagName === 'SCROLL-VIEW' ? height : 0
			return { x: 0, y: 0, top: 0, left: 0, right: 375, bottom: h, width: 375, height: h }
		},
	})
}

/** 让条目 / 组头报告指定高度，用于验证行高自动校正（容器按 600 计） */
const mockRowHeights = (row: number, head: number) => {
	Object.defineProperty(window.HTMLElement.prototype, 'getBoundingClientRect', {
		configurable: true,
		value: function (this: HTMLElement) {
			const cls = this.className || ''
			let h = 0
			if (this.tagName === 'SCROLL-VIEW') h = 600
			else if (cls.includes('xq-virtual-list__item')) h = row
			else if (cls.includes('xq-virtual-list__group')) h = head
			return { x: 0, y: 0, top: 0, left: 0, right: 375, bottom: h, width: 375, height: h }
		},
	})
}

/** 模拟 scroll-view 的 scroll 事件（直接派发带 detail 的事件对象，避免 trigger 的 init 合并丢字段） */
const fireScroll = async (w: W, scrollTop: number) => {
	const ev = new Event('scroll') as Event & { detail: Record<string, number> }
	ev.detail = { scrollTop, scrollLeft: 0, scrollHeight: 4800, scrollWidth: 375 }
	w.find('scroll-view').element.dispatchEvent(ev)
	await nextTick()
}

describe('xq-virtual-list utils：窗口算法', () => {
	it('computeWindow：零条目返回空窗口', () => {
		expect(computeWindow(0, 48, 0, 600, 2)).toEqual({ start: 0, end: 0, headOffset: 0 })
	})

	it('computeWindow：顶部时从 0 开始，按 buffer 向下扩展', () => {
		// 可视 600、行高 48、buffer 2：向下渲染 600 + 1200 = 1800 → ceil(1800/48) = 38
		expect(computeWindow(1000, 48, 0, 600, 2)).toEqual({ start: 0, end: 38, headOffset: 0 })
	})

	it('computeWindow：滚动到中部时上下各扩 buffer 屏', () => {
		// top = 2400 - 1200 = 1200 → floor(1200/48) = 25；bottom = 2400 + 600 + 1200 = 4200 → ceil = 88
		expect(computeWindow(1000, 48, 2400, 600, 2)).toEqual({ start: 25, end: 88, headOffset: 25 * 48 })
	})

	it('computeWindow：尾部钳制，end 不超过总数且窗口非空', () => {
		const win = computeWindow(100, 48, 99999, 600, 2)
		expect(win.end).toBe(100)
		// start 钳到最后一条，保证滚动到底部时仍有条目渲染
		expect(win.start).toBe(99)
	})

	it('computeWindow：buffer=0 只渲染可视区，且至少一条', () => {
		expect(computeWindow(1000, 50, 0, 500, 0)).toEqual({ start: 0, end: 10, headOffset: 0 })
		expect(computeWindow(1000, 50, 100, 0, 0).end).toBeGreaterThan(0)
	})

	it('computeWindow：非法行高 / 可视高按安全值处理，不产生 NaN', () => {
		const win = computeWindow(10, 0, 0, 0, 1)
		expect(Number.isNaN(win.start)).toBe(false)
		expect(Number.isNaN(win.end)).toBe(false)
		expect(win.end).toBeGreaterThan(win.start)
	})
})

describe('xq-virtual-list utils：分组与偏移', () => {
	const items = makeItems(10, (i) => (i < 3 ? 'A' : i < 7 ? 'B' : 'C'))

	it('buildGroups：按相邻相同值切段，记录起点与数量', () => {
		expect(buildGroups(items, 'group')).toEqual([
			{ group: 'A', startIndex: 0, count: 3 },
			{ group: 'B', startIndex: 3, count: 4 },
			{ group: 'C', startIndex: 7, count: 3 },
		])
	})

	it('buildGroups：不传 key 或空数据返回空数组', () => {
		expect(buildGroups(items, '')).toEqual([])
		expect(buildGroups([], 'group')).toEqual([])
	})

	it('buildGroups：相同值不相邻时分为多组（保持顺序）', () => {
		const g = buildGroups(makeItems(5, (i) => (i % 2 === 0 ? 'X' : 'Y')), 'group')
		expect(g.map((x) => x.group)).toEqual(['X', 'Y', 'X', 'Y', 'X'])
	})

	it('readGroupValue：字符串 / 数字 / 布尔 / 对象 / 缺失统一成字符串', () => {
		expect(readGroupValue({ g: 'a' }, 'g')).toBe('a')
		expect(readGroupValue({ g: 1 }, 'g')).toBe('1')
		expect(readGroupValue({ g: true }, 'g')).toBe('true')
		expect(readGroupValue({ g: { a: 1 } }, 'g')).toBe('{"a":1}')
		expect(readGroupValue({ g: null }, 'g')).toBe('')
		expect(readGroupValue(null, 'g')).toBe('')
	})

	it('readItemKey：有字段取字段，缺失回落下标', () => {
		expect(readItemKey({ id: 7 }, 'id', 0)).toBe('7')
		expect(readItemKey({}, 'id', 3)).toBe('__idx_3')
		expect(readItemKey({ id: '' }, 'id', 1)).toBe('__idx_1')
		expect(readItemKey({ a: 1 }, '', 2)).toBe('__idx_2')
	})

	it('visibleGroups：列出与窗口相交的分组并带序号', () => {
		const groups = buildGroups(items, 'group')
		expect(visibleGroups(groups, 0, 3).map((g) => g.index)).toEqual([0])
		// 窗口 [2,8) 与 A(0-3) B(3-7) C(7-10) 都相交
		expect(visibleGroups(groups, 2, 8).map((g) => g.index)).toEqual([0, 1, 2])
		expect(visibleGroups(groups, 3, 7).map((g) => g.index)).toEqual([1])
		expect(visibleGroups(groups, 10, 20)).toEqual([])
	})

	it('findGroupIndex：返回覆盖该下标的分组下标', () => {
		const groups = buildGroups(items, 'group')
		expect(findGroupIndex(groups, 0)).toBe(0)
		expect(findGroupIndex(groups, 6)).toBe(1)
		expect(findGroupIndex(groups, 9)).toBe(2)
	})

	it('countGroupsBefore：下标之前出现的组头数', () => {
		const groups = buildGroups(items, 'group')
		expect(countGroupsBefore(groups, 0)).toBe(0)
		expect(countGroupsBefore(groups, 1)).toBe(1)
		expect(countGroupsBefore(groups, 3)).toBe(1)
		expect(countGroupsBefore(groups, 4)).toBe(2)
		expect(countGroupsBefore(groups, 8)).toBe(3)
	})

	it('layoutOffset / totalHeightWithGroups：条目与组头累加高度', () => {
		const groups = buildGroups(items, 'group')
		// 第 4 条：4*48 + 之前 2 个组头*32
		expect(layoutOffset(4, groups, 48, 32)).toBe(4 * 48 + 2 * 32)
		// 第 0 条：0
		expect(layoutOffset(0, groups, 48, 32)).toBe(0)
		// 总高：10*48 + 3*32
		expect(totalHeightWithGroups(10, groups, 48, 32)).toBe(10 * 48 + 3 * 32)
	})

	it('indexAtLayoutOffset：偏移量反查条目下标（二分）', () => {
		const groups = buildGroups(items, 'group')
		// 偏移 0 → 第 0 条
		expect(indexAtLayoutOffset(0, 10, groups, 48, 32)).toBe(0)
		// 第 4 条顶部偏移为 256，正好落在其顶部
		expect(indexAtLayoutOffset(256, 10, groups, 48, 32)).toBe(4)
		// 超出总高钳制到最后一条
		expect(indexAtLayoutOffset(99999, 10, groups, 48, 32)).toBe(9)
		// 空数据返回 0
		expect(indexAtLayoutOffset(100, 0, [], 48, 32)).toBe(0)
	})

	it('indexAtScroll / scrollAtIndex：固定行高的下标与偏移互转', () => {
		expect(indexAtScroll(0, 50, 100)).toBe(0)
		expect(indexAtScroll(149, 50, 100)).toBe(2)
		expect(indexAtScroll(99999, 50, 100)).toBe(99)
		expect(indexAtScroll(-5, 50, 100)).toBe(0)
		expect(scrollAtIndex(3, 50)).toBe(150)
		expect(scrollAtIndex(-1, 50)).toBe(0)
	})
})

describe('xq-virtual-list 渲染结构', () => {
	it('未传 items 时显示空态文案', () => {
		const w = mountXq(XqVirtualList)
		expect(classesOf(w.element)).toContain('xq-virtual-list')
		expect(classesOf(w.element)).toContain('xq-virtual-list--flat')
		expect(w.find('.xq-virtual-list__empty').exists()).toBe(true)
		expect(w.find('.xq-virtual-list__empty-text').text()).toBe('暂无数据')
		expect(itemsOf(w).length).toBe(0)
	})

	it('emptyText 覆盖空态文案，empty 插槽完全自定义', () => {
		const a = mountXq(XqVirtualList, { props: { emptyText: '这里什么都没有' } })
		expect(a.find('.xq-virtual-list__empty-text').text()).toBe('这里什么都没有')
		const b = mountXq(XqVirtualList, { slots: { empty: '自定义空态' } })
		expect(b.find('.xq-virtual-list__empty').text()).toBe('自定义空态')
		expect(b.find('.xq-virtual-list__empty-text').exists()).toBe(false)
	})

	it('未测量到可视高度前渲染首屏估算量，不显示空态', () => {
		const w = mountXq(XqVirtualList, { props: { items: makeItems(500) } })
		expect(w.find('.xq-virtual-list__empty').exists()).toBe(false)
		const count = itemsOf(w).length
		expect(count).toBeGreaterThan(10)
		expect(count).toBeLessThan(500)
	})

	it('item 插槽拿到 item 与全量下标', () => {
		const w = mountXq(XqVirtualList, {
			props: { items: makeItems(3) },
			slots: { item: '<template #item="{ item, index }"><text class="row">{{ index }}:{{ item.name }}</text></template>' },
		})
		const texts = w.findAll('.row').map((r) => r.text())
		expect(texts).toEqual(['0:item-0', '1:item-1', '2:item-2'])
	})

	it('条目数少于首屏估算量时全部渲染且无占位', () => {
		const w = mountXq(XqVirtualList, { props: { items: makeItems(5) } })
		expect(itemsOf(w).length).toBe(5)
		expect(w.find('.xq-virtual-list__spacer').exists()).toBe(false)
	})

	it('测量到可视高度后按窗口渲染，头尾占位高度正确', async () => {
		mockViewport(600)
		const w = mountXq(XqVirtualList, { props: { items: makeItems(1000), itemHeight: 50, buffer: 1 } })
		await nextTick()
		// 可视 600 + buffer 600 = 1200 → 24 条（onMounted 同步测量，一拍即可）
		expect(itemsOf(w).length).toBe(24)
		// 顶部无头部占位，尾部占位 = (1000-24)*50
		const spacers = spacerHeights(w)
		expect(spacers).toEqual([String((1000 - 24) * 50)])
	})

	it('滚动后窗口滑动：头尾占位同步更新，首条为正确全量下标', async () => {
		mockViewport(600)
		const w = mountXq(XqVirtualList, {
			props: { items: makeItems(1000), itemHeight: 50, buffer: 1 },
			slots: { item: '<template #item="{ item, index }"><text class="row">{{ index }}:{{ item.name }}</text></template>' },
		})
		await nextTick()
		await fireScroll(w, 5000)
		// top = 5000-600 = 4400 → 88；bottom = 5000+600+600 = 6200 → 124
		expect(itemsOf(w).length).toBe(36)
		expect(spacerHeights(w)).toEqual([String(88 * 50), String((1000 - 124) * 50)])
		expect(w.find('.row').text()).toBe('88:item-88')
		expect(w.findAll('.row')[35].text()).toBe('123:item-123')
	})

	it('滚动事件派发 scroll 并带滚动信息', async () => {
		mockViewport(600)
		const w = mountXq(XqVirtualList, { props: { items: makeItems(100) } })
		await fireScroll(w, 120)
		expect(w.emitted('scroll')?.[0]).toEqual([
			{ scrollTop: 120, scrollLeft: 0, scrollHeight: 4800, scrollWidth: 375 },
		])
	})

	it('触底 / 触顶事件透传', async () => {
		const w = mountXq(XqVirtualList, { props: { items: makeItems(10) } })
		await w.find('scroll-view').trigger('scrolltolower')
		await w.find('scroll-view').trigger('scrolltoupper')
		expect(w.emitted('scrolltolower')?.length).toBe(1)
		expect(w.emitted('scrolltoupper')?.length).toBe(1)
	})

	it('点击条目派发 item-click，带条目与全量下标', async () => {
		mockViewport(600)
		const w = mountXq(XqVirtualList, { props: { items: makeItems(1000), itemHeight: 50, buffer: 0 } })
		await nextTick()
		await fireScroll(w, 500)
		// buffer=0：窗口 [10, 22)，点击第一条是下标 10
		await itemsOf(w)[0].find('.xq-virtual-list__item-inner').trigger('click')
		expect(w.emitted('item-click')?.[0]).toEqual([{ item: { id: 10, name: 'item-10', group: undefined }, index: 10 }])
	})

	it('itemKey 指定唯一 key 字段', () => {
		const w = mountXq(XqVirtualList, { props: { items: [{ code: 'a' }, { code: 'b' }] } })
		expect(itemsOf(w).length).toBe(2)
	})

	it('行高自动校正：实测高度与声明只差几像素时采纳实测值', async () => {
		// 声明 50、实测 53（字体 / 内边距造成的细微偏差），窗口与占位按 53 计算
		mockRowHeights(53, 0)
		const w = mountXq(XqVirtualList, { props: { items: makeItems(1000), itemHeight: 50, buffer: 0 } })
		await nextTick()
		// 可视 600 / 53 → 12 条（按 50 算也是 12，用占位区分：1000-12=988 条 * 53）
		expect(itemsOf(w).length).toBe(12)
		expect(spacerHeights(w)).toEqual([String((1000 - 12) * 53)])
	})

	it('行高自动校正：实测值与声明相差过大时忽略，沿用声明值并告警', async () => {
		const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
		// 声明 50、实测 400（偏差 700%，超出 25% 容差）→ 不能让一个异常高的首行带偏整张表
		mockRowHeights(400, 0)
		try {
			const w = mountXq(XqVirtualList, { props: { items: makeItems(1000), itemHeight: 50, buffer: 0 } })
			await nextTick()
			expect(itemsOf(w).length).toBe(12)
			expect(spacerHeights(w)).toEqual([String((1000 - 12) * 50)])
			expect(warn.mock.calls.some((c) => String(c[0]).includes('相差过大'))).toBe(true)
		} finally {
			warn.mockRestore()
		}
	})
})

describe('xq-virtual-list 分组吸顶', () => {
	const grouped = () => makeItems(60, (i) => (i < 20 ? 'A' : i < 45 ? 'B' : 'C'))
	/** 每 5 条一组：首屏即跨多组，便于验证多 section 结构 */
	const fine = () => makeItems(30, (i) => String.fromCharCode(65 + Math.floor(i / 5)))

	it('groupKey 触发分组模式：每组一个吸顶组头，带分组与 sticky 修饰类', () => {
		mockViewport(600)
		const w = mountXq(XqVirtualList, { props: { items: fine(), groupKey: 'group', headerHeight: 30 } })
		expect(classesOf(w.element)).toContain('xq-virtual-list--group')
		// 首屏按布局偏移：第 10 条偏移 10*48+2*30=540 ≤ 600，第 11 条 588 ≤ 600，第 12 条 636 > 600 → 窗口 [0,12) 跨 A/B/C
		expect(w.findAll('.xq-virtual-list__group--sticky').length).toBe(3)
	})

	it('header 插槽拿到 group / index / count', () => {
		mockViewport(600)
		const w = mountXq(XqVirtualList, {
			props: { items: fine(), groupKey: 'group', itemHeight: 50, headerHeight: 30 },
			slots: { header: '<template #header="{ group, index, count }"><text class="hd">{{ index }}-{{ group }}-{{ count }}</text></template>' },
		})
		// 行高 50：第 10 条 560 ≤ 600，第 11 条 610 > 600 → 窗口 [0,11) 跨 A/B/C
		expect(w.findAll('.hd').map((h) => h.text())).toEqual(['0-A-5', '1-B-5', '2-C-5'])
	})
	it('分组模式：测量后窗口按布局偏移定位，头尾占位含组头高度', async () => {
		mockViewport(600)
		const w = mountXq(XqVirtualList, { props: { items: grouped(), groupKey: 'group', itemHeight: 50, headerHeight: 30, buffer: 0 } })
		await nextTick()
		// 顶部：窗口覆盖 [0, 12)（600/50），跨 A；A 头渲染
		expect(itemsOf(w).length).toBe(12)
		expect(w.findAll('.xq-virtual-list__group--sticky').length).toBe(1)
		// 尾部占位 = 总高(60*50+3*30) - offset(12) = 3090 - (12*50+30)
		expect(spacerHeights(w)).toEqual([String(3090 - 630)])
	})

	it('分组模式：滚动后窗口落在单组内时只有一个 section', async () => {
		mockViewport(600)
		const w = mountXq(XqVirtualList, { props: { items: grouped(), groupKey: 'group', itemHeight: 50, headerHeight: 30, buffer: 0 } })
		await nextTick()
		// 滚到偏移 1040：B 组首条（第 20 条）顶部偏移 = 20*50 + 30 = 1030 ≤ 1040 → 起点 20，窗口 [20,32) 全在 B 组
		await fireScroll(w, 1040)
		expect(w.findAll('.xq-virtual-list__group--sticky').length).toBe(1)
		expect(w.findAll('.xq-virtual-list__group-text').length).toBe(1)
		expect(itemsOf(w).length).toBe(12)
		expect(w.find('.xq-virtual-list__group-text').text()).toBe('B')
	})

	it('分组模式：窗口跨组时两个组头同屏，条目按组切块', async () => {
		mockViewport(600)
		const w = mountXq(XqVirtualList, { props: { items: grouped(), groupKey: 'group', itemHeight: 50, headerHeight: 30, buffer: 0 } })
		await nextTick()
		// 滚到偏移 2200：第 42 条偏移 42*50+60=2160 ≤ 2200，第 43 条 2210 > 2200 → 起点 42
		// 终点：第 54 条偏移 54*50+90=2790 ≤ 2800，第 55 条 2840 > 2800 → 窗口 [42,55)
		// B 组为 20-45、C 组为 45-60：窗口含 B 尾部 3 条 + C 头部 10 条
		await fireScroll(w, 2200)
		const heads = w.findAll('.xq-virtual-list__group--sticky')
		expect(heads.length).toBe(2)
		// 降级实现组头与条目平级平铺：按文档序应为 占位 → B头 → B尾3条 → C头 → C头10条 → 占位
		const seq = Array.from(w.find('.xq-virtual-list__content').element.children).map((el) => {
			const cls = el.className
			return cls.includes('__group') ? 'head' : cls.includes('__item') ? 'item' : 'spacer'
		})
		expect(seq).toEqual(['spacer', 'head', ...Array(3).fill('item'), 'head', ...Array(10).fill('item'), 'spacer'])
		expect(w.findAll('.xq-virtual-list__group-text').map((g) => g.text())).toEqual(['B', 'C'])
		// 起点 42 落在 B 组中间：sticky 组头仍渲染在占位之后，头部占位需扣除该组头高（42*50+2*30-30）
		expect(spacerHeights(w)).toEqual([String(42 * 50 + 2 * 30 - 30), String(3090 - (55 * 50 + 3 * 30))])
	})

	it('未提供 header 插槽时默认显示分组值', () => {
		mockViewport(600)
		const w = mountXq(XqVirtualList, { props: { items: fine(), groupKey: 'group', itemHeight: 50, headerHeight: 30 } })
		expect(w.findAll('.xq-virtual-list__group-text').map((g) => g.text())).toEqual(['A', 'B', 'C'])
	})

	it('groupKey 指向不存在的字段时所有条目归为同一组，条目齐全', () => {
		const w = mountXq(XqVirtualList, { props: { items: makeItems(5), groupKey: 'nope' } })
		expect(w.findAll('.xq-virtual-list__group--sticky').length).toBe(1)
		expect(itemsOf(w).length).toBe(5)
	})
})

describe('xq-virtual-list expose', () => {
	/** jsdom 的 HTMLElement.scrollTop 可读可写（默认 0），等价于真实 UniElement 在 scroll-view 上暴露的属性 */
	const containerScrollTop = (w: W) => (w.find('scroll-view').element as unknown as { scrollTop: number }).scrollTop

	const mountWithRows = (props: Record<string, unknown> = {}) =>
		mountXq(XqVirtualList, {
			props: { items: makeItems(1000), itemHeight: 50, buffer: 0, ...props },
			slots: { item: '<template #item="{ item, index }"><text class="row">{{ index }}</text></template>' },
		})

	it('scrollToIndex 推进窗口到目标下标并写入容器 scrollTop', async () => {
		mockViewport(600)
		const w = mountWithRows()
		await nextTick()
		const vm = w.vm as unknown as { scrollToIndex: (i: number) => void }
		vm.scrollToIndex(500)
		await nextTick()
		// 窗口 [500, 512)，不依赖 scroll 事件回写
		expect(itemsOf(w).length).toBe(12)
		expect(w.find('.row').text()).toBe('500')
		expect(containerScrollTop(w)).toBe(25000)
	})

	it('连续跳到同一下标、再跳其它下标都生效（无 -1 哨兵抖动）', async () => {
		mockViewport(600)
		const w = mountWithRows()
		await nextTick()
		const vm = w.vm as unknown as { scrollToIndex: (i: number) => void }
		vm.scrollToIndex(300)
		await nextTick()
		vm.scrollToIndex(300)
		await nextTick()
		expect(w.find('.row').text()).toBe('300')
		expect(containerScrollTop(w)).toBe(15000)
		vm.scrollToIndex(700)
		await nextTick()
		expect(w.find('.row').text()).toBe('700')
		expect(containerScrollTop(w)).toBe(35000)
	})

	it('scrollToIndex 钳制越界下标', async () => {
		mockViewport(600)
		const w = mountWithRows({ items: makeItems(10) })
		await nextTick()
		const vm = w.vm as unknown as { scrollToIndex: (i: number) => void }
		vm.scrollToIndex(999)
		await nextTick()
		expect(containerScrollTop(w)).toBe(450)
		vm.scrollToIndex(-3)
		await nextTick()
		expect(containerScrollTop(w)).toBe(0)
	})

	it('scrollToTop 等价 scrollToIndex(0)', async () => {
		mockViewport(600)
		const w = mountWithRows()
		await nextTick()
		const vm = w.vm as unknown as { scrollToIndex: (i: number) => void; scrollToTop: () => void }
		vm.scrollToIndex(400)
		await nextTick()
		vm.scrollToTop()
		await nextTick()
		expect(w.find('.row').text()).toBe('0')
		expect(containerScrollTop(w)).toBe(0)
	})

	it('空数据时 scrollToIndex 不滚动', () => {
		const w = mountXq(XqVirtualList)
		const vm = w.vm as unknown as { scrollToIndex: (i: number) => void }
		expect(() => vm.scrollToIndex(3)).not.toThrow()
		expect(containerScrollTop(w)).toBe(0)
	})

	it('分组模式 scrollToIndex 用布局偏移（含组头高度）', async () => {
		mockViewport(600)
		const w = mountWithRows({ items: makeItems(60, (i) => (i < 20 ? 'A' : 'B')), groupKey: 'group', headerHeight: 30 })
		await nextTick()
		const vm = w.vm as unknown as { scrollToIndex: (i: number) => void }
		vm.scrollToIndex(20)
		await nextTick()
		// B 组首条：20*50 + 1 个组头*30
		expect(containerScrollTop(w)).toBe(1030)
		expect(w.find('.row').text()).toBe('20')
	})

	it('refresh 重新测量可视高度并对齐容器滚动位置', async () => {
		mockViewport(600)
		const w = mountWithRows()
		await nextTick()
		mockViewport(400)
		const el = w.find('scroll-view').element as unknown as { scrollTop: number }
		Object.defineProperty(el, 'scrollTop', { configurable: true, get: () => 1000, set: () => {} })
		const vm = w.vm as unknown as { refresh: () => void }
		vm.refresh()
		await nextTick()
		// 可视 400 → 8 条；容器在 1000 → 窗口 [20, 28)
		expect(itemsOf(w).length).toBe(8)
		expect(w.find('.row').text()).toBe('20')
	})
})

describe('xq-virtual-list 样式与属性透传', () => {
	it('height 写入根节点，数字按 px', () => {
		const w = mountXq(XqVirtualList, { props: { items: makeItems(3), height: 400 } })
		expect(w.element.getAttribute('style')).toContain('height: 400px')
	})

	it('未传 height 时不写高度（靠 flex:1 撑满）', () => {
		const w = mountXq(XqVirtualList, { props: { items: makeItems(3) } })
		expect(w.element.getAttribute('style') ?? '').not.toContain('height')
	})

	it('customClass / customStyle 追加到根节点', () => {
		const w = mountXq(XqVirtualList, { props: { items: makeItems(3), customClass: 'my-list', customStyle: 'margin: 4px' } })
		expect(classesOf(w.element)).toContain('my-list')
		expect(w.element.getAttribute('style')).toContain('margin: 4px')
	})

	it('lowerThreshold / upperThreshold / showScrollbar / bounces 透传到 scroll-view', () => {
		const w = mountXq(XqVirtualList, {
			props: { items: makeItems(3), lowerThreshold: 100, upperThreshold: 20, showScrollbar: true, bounces: false },
		})
		const sv = w.find('scroll-view').element
		expect(sv.getAttribute('lower-threshold')).toBe('100')
		expect(sv.getAttribute('upper-threshold')).toBe('20')
		expect(sv.getAttribute('show-scrollbar')).toBe('true')
		expect(sv.getAttribute('bounces')).toBe('false')
	})

	it('top / bottom 插槽渲染在列表首尾', () => {
		const w = mountXq(XqVirtualList, {
			props: { items: makeItems(3) },
			slots: { top: '<view class="hd">头部</view>', bottom: '<view class="ft">尾部</view>' },
		})
		const sv = w.find('scroll-view')
		expect(sv.find('.hd').exists()).toBe(true)
		expect(sv.find('.ft').exists()).toBe(true)
	})

	it('卸载后不抛错（清理定时器）', () => {
		const w = mountXq(XqVirtualList, { props: { items: makeItems(3) } })
		expect(() => w.unmount()).not.toThrow()
	})
})
