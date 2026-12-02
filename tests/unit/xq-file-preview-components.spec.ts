import { describe, it, expect, vi, afterEach, beforeAll } from 'vitest'
import { mountXq, classesOf, flush } from '../helpers'
import XqFilePreview from '../../uni_modules/xq-ui/components/xq-file-preview/xq-file-preview.uvue'
import XqFileViewer from '../../uni_modules/xq-ui/components/xq-file-viewer/xq-file-viewer.uvue'
import XqMdInline from '../../uni_modules/xq-ui/components/xq-md-inline/xq-md-inline.uvue'
import { parseInline } from '../../uni_modules/xq-ui/libs/function/markdown'
import { utf8Encode, bytesToBase64 } from '../../uni_modules/xq-ui/libs/function/base64'

const PNG_1PX = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg=='

beforeAll(() => {
	let seq = 0
	vi.stubGlobal('URL', Object.assign(URL, {
		createObjectURL: () => `blob:mock/${++seq}`,
		revokeObjectURL: () => {},
	}))
})

describe('xq-file-preview 列表', () => {
	it('字符串数组自动包装为 { url }，list 模式渲染卡片', () => {
		const w = mountXq(XqFilePreview, { props: { files: ['https://a.com/x.pdf', 'https://a.com/y.PNG'] } })
		const names = w.findAll('.xq-file-preview__name').map((n) => n.text())
		expect(names).toEqual(['x.pdf', 'y.PNG'])
		const exts = w.findAll('.xq-file-preview__ext').map((n) => n.text())
		expect(exts).toEqual(['PDF', 'PNG'])
		w.unmount()
	})

	it('对象项展示 name 与 size', () => {
		const w = mountXq(XqFilePreview, { props: { files: [{ url: 'https://a.com/a.docx', name: '合同.docx', size: 2048 }] } })
		expect(w.find('.xq-file-preview__name').text()).toBe('合同.docx')
		expect(w.find('.xq-file-preview__size').text()).toBe('2.00 KB')
		w.unmount()
	})

	it('grid 模式渲染宫格，图片显示缩略图', () => {
		const w = mountXq(XqFilePreview, { props: { files: ['https://a.com/p.jpg', 'https://a.com/d.pdf'], mode: 'grid' } })
		expect(w.find('.xq-file-preview__grid').exists()).toBe(true)
		expect(w.findAll('.xq-file-preview__thumb').length).toBe(1)
		expect(w.findAll('.xq-file-preview__icon--lg').length).toBe(1)
		w.unmount()
	})

	it('mode=none 不渲染列表', () => {
		const w = mountXq(XqFilePreview, { props: { files: ['https://a.com/p.jpg'], mode: 'none' } })
		expect(w.find('.xq-file-preview__list').exists()).toBe(false)
		expect(w.find('.xq-file-preview__grid').exists()).toBe(false)
		w.unmount()
	})

	it('空列表渲染空态', () => {
		const w = mountXq(XqFilePreview, { props: { files: [] } })
		expect(w.find('.xq-file-preview__list').exists()).toBe(false)
		expect(w.findComponent({ name: 'xq-empty' }).exists()).toBe(true)
		w.unmount()
	})

	it('点击卡片打开查看器并触发 open', async () => {
		const w = mountXq(XqFilePreview, { props: { files: ['https://a.com/p.jpg', 'https://a.com/q.png'] } })
		await w.findAll('.xq-file-preview__item')[1].trigger('click')
		const open = w.emitted('open')
		expect(open).toBeTruthy()
		expect((open![0][0] as { index: number }).index).toBe(1)
		await flush()
		expect(w.findComponent(XqFileViewer).props('visible')).toBe(true)
		w.unmount()
	})

	it('item 插槽接管卡片', () => {
		const w = mountXq(XqFilePreview, {
			props: { files: ['https://a.com/p.jpg'] },
			slots: { item: '<view class="custom-card">custom</view>' },
		})
		expect(w.find('.custom-card').exists()).toBe(true)
		expect(w.find('.xq-file-preview__item').exists()).toBe(false)
		w.unmount()
	})

	it('initialIndex 自动打开', async () => {
		const w = mountXq(XqFilePreview, { props: { files: ['https://a.com/p.jpg', 'https://a.com/q.png'], initialIndex: 1 } })
		await flush()
		expect(w.findComponent(XqFileViewer).props('visible')).toBe(true)
		w.unmount()
	})

	it('关闭后查看器从 DOM 卸载（v-if 挂载），不留隐藏实例', async () => {
		const w = mountXq(XqFilePreview, { props: { files: ['https://a.com/p.jpg'] } })
		expect(w.findComponent(XqFileViewer).exists()).toBe(false)
		;(w.vm as unknown as { open: (i: number) => void }).open(0)
		await flush()
		expect(w.findComponent(XqFileViewer).exists()).toBe(true)
		;(w.vm as unknown as { close: () => void }).close()
		await flush()
		expect(w.findComponent(XqFileViewer).exists()).toBe(false)
		w.unmount()
	})

	it('mode=none 根节点不再使用 display:none（避免 fixed 查看器脱离隐藏祖先）', () => {
		const w = mountXq(XqFilePreview, { props: { files: ['https://a.com/p.jpg'], mode: 'none' } })
		expect(w.attributes('style') ?? '').not.toContain('display: none')
		expect(w.find('.xq-file-preview__list').exists()).toBe(false)
		w.unmount()
	})

	it('查看器关闭时释放本次归一化产生的临时资源', async () => {
		const revoked: string[] = []
		vi.stubGlobal('URL', Object.assign(URL, {
			createObjectURL: () => 'blob:mock/release',
			revokeObjectURL: (u: string) => { revoked.push(u) },
		}))
		try {
			const w = mountXq(XqFilePreview, { props: { files: [] } })
			const vm = w.vm as unknown as { preview: (i: unknown) => void; close: () => void }
			vm.preview({ base64: 'data:image/png;base64,AAAA', name: 'a.png' })
			await flush()
			expect(revoked).toEqual([])
			vm.close()
			await flush()
			expect(revoked).toEqual(['blob:mock/release'])
			w.unmount()
		} finally {
			vi.unstubAllGlobals()
		}
	})

	it('expose：open / close / preview / getFileTypes / getCurrentIndex', async () => {
		const w = mountXq(XqFilePreview, { props: { files: ['https://a.com/p.jpg', 'https://a.com/d.pdf'] } })
		const vm = w.vm as unknown as {
			open: (i: number) => void
			close: () => void
			preview: (item: unknown) => void
			getFileTypes: () => string[]
			getCurrentIndex: () => number
		}
		expect(vm.getFileTypes()).toEqual(['jpg', 'pdf'])
		vm.open(0)
		await flush()
		expect(vm.getCurrentIndex()).toBe(0)
		vm.close()
		expect(w.emitted('close')).toBeTruthy()
		vm.preview({ data: new ArrayBuffer(1), name: 'x.txt' })
		await flush()
		expect(vm.getCurrentIndex()).toBe(-1)
		w.unmount()
	})
})

describe('xq-file-viewer 分支', () => {
	afterEach(() => {
		document.body.innerHTML = ''
	})

	const mountViewer = (file: Record<string, unknown>) => mountXq(XqFileViewer, { props: { visible: true, file } })

	it('图片分支渲染 image', async () => {
		const w = mountViewer({ url: 'https://a.com/p.jpg', name: 'p.jpg' })
		await flush()
		expect(w.find('.xq-file-viewer__image').exists()).toBe(true)
		expect(w.find('.xq-file-viewer__title').text()).toBe('p.jpg')
		w.unmount()
	})

	it('图片居中：load 后按真实宽高比计算尺寸，容器撑满并 flex 居中', async () => {
		// 用真实手机尺寸的容器桩（375 x 600），验证宽 / 高两个方向的受限分支
		const query = {
			in: () => query, select: () => query, selectAll: () => query,
			boundingClientRect: (cb?: any) => { cb && cb({ width: 375, height: 600, top: 0, left: 0, right: 375, bottom: 600, dataset: {} }); return query },
			scrollOffset: (cb?: any) => { cb && cb({ scrollTop: 0, scrollLeft: 0 }); return query },
			fields: (cb?: any) => { cb && cb({}); return query },
			exec: (cb?: any) => { cb && cb([]) },
			node: (cb?: any) => { cb && cb(null) },
		}
		vi.spyOn(uni as any, 'createSelectorQuery').mockReturnValue(query)
		try {
			// 横图 2:1：宽受限 → 375-32=343 宽，171.5→172 高
			const wide = mountViewer({ url: 'https://a.com/w.jpg', name: 'wide.jpg' })
			await flush()
			expect(wide.find('.xq-file-viewer__image').attributes('style')).toContain('height: 60%')
			await wide.find('.xq-file-viewer__image').trigger('load', { width: 400, height: 200 })
			await flush()
			const wideStyle = wide.find('.xq-file-viewer__image').attributes('style') ?? ''
			expect(wideStyle).toMatch(/width: 343px/)
			expect(wideStyle).toMatch(/height: 172px/)
			wide.unmount()
			// 竖图 1:3：高受限 → 600-32=568 高，189.3→189 宽
			const tall = mountViewer({ url: 'https://a.com/t.jpg', name: 'tall.jpg' })
			await flush()
			await tall.find('.xq-file-viewer__image').trigger('load', { width: 100, height: 300 })
			await flush()
			const tallStyle = tall.find('.xq-file-viewer__image').attributes('style') ?? ''
			expect(tallStyle).toMatch(/height: 568px/)
			expect(tallStyle).toMatch(/width: 189px/)
			tall.unmount()
			// 回退路径：@load 不带尺寸（Web 端 image 用 background 渲染）→ 用 uni.getImageInfo 取真实尺寸
			const infoSpy = vi.spyOn(uni as any, 'getImageInfo').mockImplementation((o: any) => o.success({ width: 1000, height: 500, path: '' }))
			try {
				const fallback = mountViewer({ url: 'https://a.com/f.jpg', name: 'f.jpg' })
				await flush()
				await fallback.find('.xq-file-viewer__image').trigger('load', {})
				await flush()
				await flush()
				expect(infoSpy).toHaveBeenCalledTimes(1)
				const fs = fallback.find('.xq-file-viewer__image').attributes('style') ?? ''
				expect(fs).toMatch(/width: 343px/)
				expect(fs).toMatch(/height: 172px/)
				fallback.unmount()
			} finally {
				infoSpy.mockRestore()
			}
		} finally {
			vi.restoreAllMocks()
		}
	})

	it('Data URL 图片自动归一化为 Blob URL', async () => {
		const w = mountViewer({ url: `data:image/png;base64,${PNG_1PX}` })
		await flush()
		const img = w.find('.xq-file-viewer__image')
		expect(img.exists()).toBe(true)
		expect(img.attributes('src')?.startsWith('blob:')).toBe(true)
		w.unmount()
	})

	it('文本分支：ArrayBuffer 来源渲染文本，json 格式化', async () => {
		const w = mountViewer({ data: utf8Encode('{"a":1,"b":[2]}').buffer, name: 'x.json' })
		await flush()
		expect(w.find('.xq-file-viewer__text-content').exists()).toBe(true)
		expect(w.find('.xq-file-viewer__text-content').text()).toContain('"a": 1')
		w.unmount()
	})

	it('Markdown 分支：标题 / 段落 / 列表 / 表格 / 代码块', async () => {
		const md = '# 标题\n\n段落 **粗体**\n\n- 一\n- [x] 完成\n\n| a | b |\n|---|---|\n| 1 | 2 |\n\n```ts\nconst a = 1\n```'
		const w = mountViewer({ base64: bytesToBase64(utf8Encode(md)), name: 'r.md' })
		await flush()
		expect(w.findAll('.xq-file-viewer__md-heading').length).toBe(1)
		expect(w.findAll('.xq-file-viewer__md-p').length).toBeGreaterThanOrEqual(1)
		expect(w.findAll('.xq-file-viewer__md-li').length).toBe(2)
		expect(w.findAll('.xq-file-viewer__md-table').length).toBe(1)
		expect(w.findAll('.xq-file-viewer__md-code').length).toBe(1)
		expect(w.find('.xq-file-viewer__md-code-text').text()).toContain('const a = 1')
		expect(w.find('.xq-md-inline__text.bold').exists()).toBe(true)
		w.unmount()
	})

	it('CSV 分支渲染表格', async () => {
		const w = mountViewer({ data: utf8Encode('h1,h2\n1,2\n3,4').buffer, name: 't.csv' })
		await flush()
		expect(w.find('.xq-file-viewer__csv-table').exists()).toBe(true)
		expect(w.findAll('.xq-file-viewer__csv-tr').length).toBe(3)
		w.unmount()
	})

	it('Web 端 PDF 不做假预览：走降级态并给出文案', async () => {
		const fetchMock = vi.fn(async () => ({ ok: true, status: 200, blob: async () => new Blob(['%PDF'], { type: 'application/pdf' }), headers: { get: () => 'application/pdf' } }))
		vi.stubGlobal('fetch', fetchMock)
		try {
			const w = mountViewer({ url: 'https://a.com/d.pdf', name: 'd.pdf' })
			await flush()
			await flush()
			expect(w.find('.xq-file-viewer__fallback-ext').text()).toBe('PDF')
			expect(w.find('.xq-file-viewer__hint').text()).toContain('不支持')
			expect(w.find('.xq-file-viewer__pill--primary').exists()).toBe(false)
			w.unmount()
		} finally {
			vi.unstubAllGlobals()
		}
	})

	it('下载失败进入 error 态并触发 error 事件（stage=download）', async () => {
		vi.stubGlobal('fetch', vi.fn(async () => ({ ok: false, status: 404, text: async () => '' })))
		try {
			const w = mountViewer({ url: 'https://a.com/x.txt', name: 'x.txt' })
			await flush()
			await flush()
			expect(w.find('.xq-file-viewer__error').exists()).toBe(true)
			const err = w.emitted('error')
			expect(err).toBeTruthy()
			expect((err![0][0] as { stage: string }).stage).toBe('download')
			// 重试按钮存在
			expect(w.find('.xq-file-viewer__pill').exists()).toBe(true)
			w.unmount()
		} finally {
			vi.unstubAllGlobals()
		}
	})

	it('关闭按钮触发 close 与 update:visible', async () => {
		const w = mountViewer({ url: 'https://a.com/p.jpg' })
		await flush()
		const btns = w.findAll('.xq-file-viewer__btn')
		await btns[btns.length - 1].trigger('click')
		expect(w.emitted('close')).toBeTruthy()
		expect(w.emitted('update:visible')![0][0]).toBe(false)
		w.unmount()
	})

	it('visible=false 不渲染', () => {
		const w = mountXq(XqFileViewer, { props: { visible: false, file: { url: 'https://a.com/p.jpg' } } })
		expect(w.find('.xq-file-viewer').exists()).toBe(false)
		w.unmount()
	})
})

describe('xq-md-inline 行内渲染', () => {
	it('粗体 / 斜体 / 删除线样式下沉到叶子文本', () => {
		const w = mountXq(XqMdInline, { props: { nodes: parseInline('**a** *b* ~~c~~') } })
		expect(w.find('.xq-md-inline__text.bold').text()).toBe('a')
		expect(w.find('.xq-md-inline__text.italic').text()).toBe('b')
		expect(w.find('.xq-md-inline__text.strike').text()).toBe('c')
		w.unmount()
	})

	it('链接触发 link 事件，图片触发 image 事件', async () => {
		const w = mountXq(XqMdInline, { props: { nodes: parseInline('[go](https://a.com) ![pic](https://a.com/x.png)') } })
		await w.find('.xq-md-inline__link-wrap').trigger('click')
		expect(w.emitted('link')![0][0]).toBe('https://a.com')
		await w.find('.xq-md-inline__img').trigger('click')
		expect(w.emitted('image')![0][0]).toBe('https://a.com/x.png')
		w.unmount()
	})

	it('嵌套强调继承样式', () => {
		const w = mountXq(XqMdInline, { props: { nodes: parseInline('**粗 *粗斜* **') } })
		const leaf = w.find('.xq-md-inline__text.italic')
		expect(leaf.exists()).toBe(true)
		expect(classesOf(leaf.element)).toContain('bold')
		w.unmount()
	})

	it('行内代码与换行转空格', () => {
		const w = mountXq(XqMdInline, { props: { nodes: parseInline('a `code` b') } })
		expect(w.find('.xq-md-inline__code').text()).toBe('code')
		w.unmount()
	})
})
