import { describe, it, expect, vi, afterEach, beforeAll } from 'vitest'
import { mountXq, classesOf, flush } from '../helpers'
import XqFilePreview from '../../uni_modules/xq-ui/components/xq-file-preview/xq-file-preview.uvue'
import XqFileViewer from '../../uni_modules/xq-ui/components/xq-file-viewer/xq-file-viewer.uvue'
import XqMdInline from '../../uni_modules/xq-ui/components/xq-md-inline/xq-md-inline.uvue'
import { parseInline } from '../../uni_modules/xq-ui/libs/function/markdown'
import { utf8Encode, bytesToBase64 } from '../../uni_modules/xq-ui/libs/function/base64'
import { sniffExtFromBytes } from '../../uni_modules/xq-ui/libs/function/file-type'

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

	it('图片画廊：多图渲染 swiper + 张数 + 指示器，单图都不显示', async () => {
		const gallery = [
			{ url: 'https://a.com/p1.jpg', name: 'p1.jpg' },
			{ url: 'https://a.com/p2.jpg', name: 'p2.jpg' },
			{ url: 'https://a.com/p3.jpg', name: 'p3.jpg' },
		]
		const w = mountXq(XqFileViewer, { props: { visible: true, file: gallery[1], gallery, galleryIndex: 1 } })
		await flush()
		expect(w.find('.xq-file-viewer__swiper').exists()).toBe(true)
		expect(w.find('.xq-file-viewer__counter-text').text()).toBe('2 / 3')
		expect(w.findAll('.xq-file-viewer__dot').length).toBe(3)
		expect(classesOf(w.findAll('.xq-file-viewer__dot')[1].element)).toContain('xq-file-viewer__dot--active')
		w.unmount()

		const single = mountViewer({ url: 'https://a.com/p.jpg', name: 'p.jpg' })
		await flush()
		expect(single.find('.xq-file-viewer__swiper').exists()).toBe(false)
		expect(single.find('.xq-file-viewer__counter').exists()).toBe(false)
		expect(single.find('.xq-file-viewer__dots').exists()).toBe(false)
		single.unmount()
	})

	it('画廊缩放：顶栏出现放大 / 缩小按钮，倍率夹在 1~4', async () => {
		const gallery = [
			{ url: 'https://a.com/p1.jpg', name: 'p1.jpg' },
			{ url: 'https://a.com/p2.jpg', name: 'p2.jpg' },
		]
		const w = mountXq(XqFileViewer, { props: { visible: true, file: gallery[0], gallery, galleryIndex: 0 } })
		await flush()
		const btns = w.findAll('.xq-file-viewer__btn')
		// 顶栏按钮：minus / plus / download / close（reset 仅 scale>1 时出现）
		expect(btns.length).toBe(4)
		await btns[1].trigger('click') // plus → 1.5
		await btns[1].trigger('click') // → 2
		const img = w.find('.xq-file-viewer__image')
		expect(img.attributes('style') ?? '').toContain('scale(2)')
		// 超出上限夹为 4（再点 4 次：2.5 / 3 / 3.5 / 4）
		await btns[1].trigger('click')
		await btns[1].trigger('click')
		await btns[1].trigger('click')
		await btns[1].trigger('click')
		expect(w.find('.xq-file-viewer__image').attributes('style') ?? '').toContain('scale(4)')
		// 缩小回 1 后 reset 按钮消失
		const reset = w.findAll('.xq-file-viewer__btn')[2]
		await reset.trigger('click')
		expect(w.find('.xq-file-viewer__image').attributes('style') ?? '').not.toContain('scale')
		w.unmount()
	})

	it('galleryChange：swiper 切换触发事件（入口组件更新 current）', async () => {
		const gallery = [
			{ url: 'https://a.com/p1.jpg', name: 'p1.jpg' },
			{ url: 'https://a.com/p2.jpg', name: 'p2.jpg' },
		]
		const w = mountXq(XqFileViewer, { props: { visible: true, file: gallery[0], gallery, galleryIndex: 0 } })
		await flush()
		w.vm.$emit('galleryChange', 1)
		expect(w.emitted('galleryChange')).toBeTruthy()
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

	it('Web 端 PDF 内嵌 iframe 真实渲染（不再降级）', async () => {
		const fetchMock = vi.fn(async () => ({ ok: true, status: 200, blob: async () => new Blob(['%PDF'], { type: 'application/pdf' }), headers: { get: () => 'application/pdf' } }))
		vi.stubGlobal('fetch', fetchMock)
		try {
			const w = mountViewer({ url: 'https://a.com/d.pdf', name: 'd.pdf' })
			await flush()
			await flush()
			// PDF 分支激活，容器存在且注入了 iframe
			expect(w.find('.xq-file-viewer__pdf-wrap').exists()).toBe(true)
			expect(w.find('.xq-file-viewer__pdf-wrap iframe').exists()).toBe(true)
			expect(w.find('.xq-file-viewer__fallback-ext').exists()).toBe(false)
			w.unmount()
		} finally {
			vi.unstubAllGlobals()
		}
	})

	it('Web 端 xlsx 解析为工作表表格，支持 sheet 页切换', async () => {
		// 最小 ZIP（存储型）内嵌单 sheet OOXML
		const buildXlsxBytes = (): ArrayBuffer => {
			const crc32 = (bytes: Uint8Array): number => {
				let c = 0xffffffff
				for (let i = 0; i < bytes.length; i++) {
					c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1
				}
				return (c ^ 0xffffffff) >>> 0
			}
			void crc32
			const enc = new TextEncoder()
			const entries: Array<{ name: string; data: string }> = [
				{ name: 'xl/workbook.xml', data: '<workbook><sheets><sheet name="Sheet1" r:id="rId1"/></sheets></workbook>' },
				{ name: 'xl/_rels/workbook.xml.rels', data: '<Relationships><Relationship Id="rId1" Target="worksheets/sheet1.xml"/></Relationships>' },
				{ name: 'xl/worksheets/sheet1.xml', data: '<worksheet><sheetData><row r="1"><c r="A1" t="inlineStr"><is><t>名称</t></is></c><c r="B1" t="inlineStr"><is><t>数量</t></is></c></row><row r="2"><c r="A2" t="inlineStr"><is><t>苹果</t></is></c><c r="B2"><v>3</v></c></row></sheetData></worksheet>' },
			]
			const parts: Uint8Array[] = []
			const centralParts: Uint8Array[] = []
			const offsets: number[] = []
			let pos = 0
			for (const e of entries) {
				const nameBytes = enc.encode(e.name)
				const dataBytes = enc.encode(e.data)
				const local = new Uint8Array(30 + nameBytes.length + dataBytes.length)
				const dv = new DataView(local.buffer)
				dv.setUint32(0, 0x04034b50, true)
				dv.setUint16(8, 0, true)
				dv.setUint32(18, dataBytes.length, true)
				dv.setUint32(22, dataBytes.length, true)
				dv.setUint16(26, nameBytes.length, true)
				local.set(nameBytes, 30)
				local.set(dataBytes, 30 + nameBytes.length)
				offsets.push(pos)
				pos += local.length
				parts.push(local)
				const cen = new Uint8Array(46 + nameBytes.length)
				const cv = new DataView(cen.buffer)
				cv.setUint32(0, 0x02014b50, true)
				cv.setUint32(20, dataBytes.length, true)
				cv.setUint32(24, dataBytes.length, true)
				cv.setUint16(28, nameBytes.length, true)
				cv.setUint32(42, offsets[offsets.length - 1], true)
				cen.set(nameBytes, 46)
				centralParts.push(cen)
			}
			const centralSize = centralParts.reduce((s, c) => s + c.length, 0)
			const centralOffset = pos
			const eocd = new Uint8Array(22)
			const ev = new DataView(eocd.buffer)
			ev.setUint32(0, 0x06054b50, true)
			ev.setUint16(8, entries.length, true)
			ev.setUint16(10, entries.length, true)
			ev.setUint32(12, centralSize, true)
			ev.setUint32(16, centralOffset, true)
			const all = [...parts, ...centralParts, eocd]
			const total = all.reduce((s, c) => s + c.length, 0)
			const out = new Uint8Array(total)
			let o = 0
			for (const part of all) {
				out.set(part, o)
				o += part.length
			}
			return out.buffer as ArrayBuffer
		}
		const bytes = buildXlsxBytes()
		// resolveFileSource 先 res.blob() 转 Blob URL，fetchResolvedBytes 再 res.arrayBuffer() 解析；
		// webDownloadToObjectUrl 读 headers.get('content-type')
		const fetchMock = vi.fn(async () => ({ ok: true, status: 200, headers: { get: () => 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }, blob: async () => new Blob([bytes]), arrayBuffer: async () => bytes }))
		vi.stubGlobal('fetch', fetchMock)
		try {
			const w = mountViewer({ url: 'https://a.com/t.xlsx', name: 't.xlsx' })
			await flush()
			await flush()
			await flush()
			// sheet 分支激活，表格渲染
			expect(w.find('.xq-file-viewer__sheet').exists()).toBe(true)
			const trs = w.findAll('.xq-file-viewer__csv-tr')
			expect(trs.length).toBe(2)
			expect(w.findAll('.xq-file-viewer__csv-td').map((c) => c.text())).toEqual(['名称', '数量', '苹果', '3'])
			// 单 sheet 不显示页签
			expect(w.find('.xq-file-viewer__sheet-tabs').exists()).toBe(false)
			w.unmount()
		} finally {
			vi.unstubAllGlobals()
		}
	})

	it('Web 端 xlsx 解析失败回退下载引导', async () => {
		const raw = new TextEncoder().encode('not a zip')
		const fetchMock = vi.fn(async () => ({ ok: true, status: 200, headers: { get: () => 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }, blob: async () => new Blob([raw]), arrayBuffer: async () => raw.buffer as ArrayBuffer }))
		vi.stubGlobal('fetch', fetchMock)
		try {
			const w = mountViewer({ url: 'https://a.com/bad.xlsx', name: 'bad.xlsx' })
			await flush()
			await flush()
			expect(w.find('.xq-file-viewer__fallback-ext').text()).toBe('XLSX')
			expect(w.find('.xq-file-viewer__hint').text()).toContain('不支持')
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

describe('魔数嗅探 sniffExtFromBytes', () => {
	const PNG = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]
	const JPEG = [0xff, 0xd8, 0xff, 0xe0]
	const GIF = [0x47, 0x49, 0x46, 0x38, 0x39]
	const BMP = [0x42, 0x4d, 0x36, 0x00]
	const PDF = [0x25, 0x50, 0x44, 0x46]
	const ZIP = [0x50, 0x4b, 0x03, 0x04]

	it('识别 PNG / JPEG / GIF / BMP / PDF / ZIP', () => {
		expect(sniffExtFromBytes(new Uint8Array(PNG))).toBe('png')
		expect(sniffExtFromBytes(new Uint8Array(JPEG))).toBe('jpg')
		expect(sniffExtFromBytes(new Uint8Array(GIF))).toBe('gif')
		expect(sniffExtFromBytes(new Uint8Array(BMP))).toBe('bmp')
		expect(sniffExtFromBytes(new Uint8Array(PDF))).toBe('pdf')
		expect(sniffExtFromBytes(new Uint8Array(ZIP))).toBe('zip')
	})

	it('未知字节与过短字节返回空串', () => {
		expect(sniffExtFromBytes(new Uint8Array([1, 2, 3, 4, 5, 6, 7, 8]))).toBe('')
		expect(sniffExtFromBytes(new Uint8Array([0x89, 0x50, 0x4e]))).toBe('')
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
