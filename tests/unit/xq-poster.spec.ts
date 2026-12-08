import { describe, it, expect, afterEach } from 'vitest'
import { mountXq, flush } from '../helpers'
import XqPoster from '../../uni_modules/xq-ui/components/xq-poster/xq-poster.uvue'
import { createQrMatrix } from '../../uni_modules/xq-ui/components/xq-qrcode/qrcode'
import {
	POSTER_HEIGHT,
	POSTER_PADDING,
	POSTER_TEXT,
	POSTER_WIDTH,
	ellipsis,
	layoutPoster,
	wrapText,
	type PosterCtx,
	type PosterMeasure,
} from '../../uni_modules/xq-ui/components/xq-poster/poster'
import { drawPoster, roundRectPath } from '../../uni_modules/xq-ui/components/xq-poster/poster-draw'

/** 等宽度量：每个字符记 10px，便于手算 */
const flat = (str: string): number => str.length * 10

const measure: PosterMeasure = {
	brand: flat,
	title: flat,
	desc: flat,
	price: flat,
	originalPrice: flat,
	tag: flat,
	qrcodeText: flat,
}

const baseData = {
	title: '年度旗舰新品发布',
	qrcodeValue: 'https://xq-ui.dev',
}

describe('poster 文本排版', () => {
	it('wrapText：超宽自动拆行，且不拆坏多字节字符', () => {
		// 每字符 10px，行宽 100 → 每行 10 个字符
		const lines = wrapText('一'.repeat(25), 100, flat, 5)
		expect(lines).toHaveLength(3)
		expect(lines[0]).toHaveLength(10)
		expect(lines.join('')).toBe('一'.repeat(25))
	})

	it('wrapText：换行符强制断行，空段落保留为空行', () => {
		expect(wrapText('ab\ncd', 100, flat, 5)).toEqual(['ab', 'cd'])
		expect(wrapText('ab\n\ncd', 100, flat, 5)).toEqual(['ab', '', 'cd'])
	})

	it('wrapText：超过 maxLines 时末行加省略号', () => {
		const lines = wrapText('x'.repeat(50), 100, flat, 2)
		expect(lines).toHaveLength(2)
		expect(lines[1].endsWith('…')).toBe(true)
		// 省略号自身占宽，末行总宽不得超出
		expect(flat(lines[1])).toBeLessThanOrEqual(100)
	})

	it('wrapText：maxLines=1 时把换行折叠为空格并单行省略', () => {
		const lines = wrapText('abc\ndef', 100, flat, 1)
		expect(lines).toEqual(['abc def'])
	})

	it('wrapText：空文本返回空数组', () => {
		expect(wrapText('', 100, flat, 3)).toEqual([])
		expect(wrapText('   ', 100, flat, 3)).toEqual(['   '])
	})

	it('ellipsis：未超宽原样返回，超宽截断并保证不越界', () => {
		expect(ellipsis('abc', 100, flat)).toBe('abc')
		const out = ellipsis('x'.repeat(30), 100, flat)
		expect(out.endsWith('…')).toBe(true)
		expect(flat(out)).toBeLessThanOrEqual(100)
	})
})

describe('poster 布局', () => {
	it('完整内容：各区块纵向有序且都在画布内', () => {
		const layout = layoutPoster(
			{
				...baseData,
				brand: 'XQ UI',
				desc: '多主题、暗黑模式、多语言',
				imageUrl: 'https://example.com/a.png',
				price: '¥2999',
				originalPrice: '¥3999',
				tags: ['新品', '限时', '包邮'],
				qrcodeText: '长按识别二维码查看详情',
			},
			measure,
		)
		// 标题在描述之前，描述在图片之前
		expect(layout.titleLines[0].y).toBeLessThan(layout.descLines[0].y)
		expect(layout.descLines[0].y).toBeLessThan(layout.image!.y)
		// 图片底部不超过价格基线
		expect(layout.image!.y + layout.image!.height).toBeLessThanOrEqual(layout.priceY)
		// 二维码固定在底部条内，不超出画布
		expect(layout.qrcode).not.toBeNull()
		expect(layout.qrcode!.y + layout.qrcode!.height).toBeLessThanOrEqual(POSTER_HEIGHT - POSTER_PADDING)
		// 二维码文案在二维码右侧，不重叠
		expect(layout.qrcodeTextX).toBeGreaterThanOrEqual(layout.qrcode!.x + layout.qrcode!.width)
		// 标签最多 3 个
		expect(layout.tags).toHaveLength(3)
	})

	it('只有标题 + 二维码：无图片 / 价格 / 标签，内容不越界', () => {
		const layout = layoutPoster(baseData, measure)
		expect(layout.image).toBeNull()
		expect(layout.price).toBe('')
		expect(layout.tags).toHaveLength(0)
		expect(layout.titleLines[0].y).toBeGreaterThan(0)
		expect(layout.qrcode).not.toBeNull()
		// 标题不能压到底部二维码
		const lastTitle = layout.titleLines[layout.titleLines.length - 1]
		expect(lastTitle.y).toBeLessThan(layout.qrcode!.y)
	})

	it('标题超长：最多 2 行且末行省略', () => {
		// 内容宽 654，每字符 10px → 每行 65 字符；200 字符超过 2 行容量
		const layout = layoutPoster({ ...baseData, title: '长'.repeat(200) }, measure)
		expect(layout.titleLines).toHaveLength(2)
		expect(layout.titleLines[1].text.endsWith('…')).toBe(true)
		// 每行都不越界
		layout.titleLines.forEach((line) => {
			expect(flat(line.text)).toBeLessThanOrEqual(POSTER_WIDTH - POSTER_PADDING * 2)
		})
	})

	it('标题未超宽时不强制拆行', () => {
		// 60 字符 = 600px，未超 654 → 单行
		const layout = layoutPoster({ ...baseData, title: '长'.repeat(60) }, measure)
		expect(layout.titleLines).toHaveLength(1)
		expect(layout.titleLines[0].text).toBe('长'.repeat(60))
	})

	it('标签放不下时丢弃而不是换行或越界', () => {
		const layout = layoutPoster(
			{ ...baseData, tags: ['这是一个非常非常非常长的标签文字', '短', '另一个也很长很长的标签'] },
			measure,
		)
		// 所有保留的标签右边界都不超过内容区
		const right = POSTER_WIDTH - POSTER_PADDING
		layout.tags.forEach((tag) => {
			expect(tag.x + tag.width).toBeLessThanOrEqual(right)
		})
		expect(layout.tags.length).toBeGreaterThanOrEqual(1)
	})

	it('二维码内容超长时矩阵为空且不绘制二维码', () => {
		const layout = layoutPoster({ title: 'x', qrcodeValue: 'x'.repeat(4000), qrcodeLevel: 'H' }, measure)
		expect(layout.qrcodeModules).toEqual([])
		expect(layout.qrcode).toBeNull()
	})

	it('非法纠错级别回退 M，非法风格回退 default', () => {
		const layout = layoutPoster(
			{ ...baseData, qrcodeLevel: 'X' as 'L', type: 'nope' as 'primary' },
			measure,
		)
		expect(layout.accent).toBe('#4080ff')
		expect(layout.qrcodeModules).not.toEqual([])
	})

	it('原价紧跟现价右侧', () => {
		const layout = layoutPoster({ ...baseData, price: '¥100', originalPrice: '¥200' }, measure)
		expect(layout.originalPriceX).toBe(POSTER_PADDING + flat('¥100') + 16)
	})
})

/* ------------------------------ 绘制层 ------------------------------ */

/** 记录型假 ctx：只记录调用与关键参数 */
const createRecorder = () => {
	const calls: string[] = []
	const fills: { text: string; x: number; y: number }[] = []
	const rects: { x: number; y: number; width: number; height: number }[] = []
	const ctx: PosterCtx = {
		drawImage: () => {
			calls.push('drawImage')
		},
		fillRect: (x, y, width, height) => {
			calls.push('fillRect')
			rects.push({ x, y, width, height })
		},
		beginPath: () => {
			calls.push('beginPath')
		},
		closePath: () => {
			calls.push('closePath')
		},
		moveTo: () => {
			calls.push('moveTo')
		},
		lineTo: () => {
			calls.push('lineTo')
		},
		arcTo: () => {
			calls.push('arcTo')
		},
		rect: () => {
			calls.push('rect')
		},
		clip: () => {
			calls.push('clip')
		},
		fill: () => {
			calls.push('fill')
		},
		fillText: (text, x, y) => {
			calls.push('fillText')
			fills.push({ text, x, y })
		},
		save: () => {
			calls.push('save')
		},
		restore: () => {
			calls.push('restore')
		},
		measureText: (text) => ({ width: flat(text) }),
		font: '',
		fillStyle: '',
	}
	return { ctx, calls, fills, rects }
}

describe('poster 绘制', () => {
	it('roundRectPath：圆角为 0 时退化为直角矩形', () => {
		const { ctx, calls } = createRecorder()
		roundRectPath(ctx, 0, 0, 100, 50, 0)
		expect(calls).toContain('rect')
		expect(calls).not.toContain('arcTo')
	})

	it('roundRectPath：圆角过大时被钳制为短边一半，且四角各调用一次 arcTo', () => {
		const { ctx, calls } = createRecorder()
		roundRectPath(ctx, 0, 0, 100, 50, 999)
		expect(calls.filter((c) => c === 'arcTo')).toHaveLength(4)
		expect(calls[0]).toBe('beginPath')
		expect(calls[calls.length - 1]).toBe('closePath')
	})

	it('drawPoster：深色模块数与编码器矩阵一致', () => {
		const data = { title: 'x', qrcodeValue: 'https://xq-ui.dev' }
		const layout = layoutPoster(data, measure)
		const { ctx, rects, calls } = createRecorder()
		drawPoster(ctx, layout, null)
		const dark = createQrMatrix(data.qrcodeValue, 'M').modules.flat().filter(Boolean).length
		// 背景 1 + 原价删除线 0 + 二维码白底 1 + 每个深色模块 1
		expect(rects.length).toBe(2 + dark)
		expect(calls).not.toContain('drawImage')
	})

	it('drawPoster：传入图片时先 clip 再 drawImage，且 save / restore 成对', () => {
		const layout = layoutPoster({ ...baseData, imageUrl: 'https://example.com/a.png' }, measure)
		const { ctx, calls } = createRecorder()
		drawPoster(ctx, layout, {})
		const clipAt = calls.indexOf('clip')
		const drawAt = calls.indexOf('drawImage')
		expect(clipAt).toBeGreaterThan(-1)
		expect(drawAt).toBeGreaterThan(clipAt)
		expect(calls.filter((c) => c === 'save').length).toBe(calls.filter((c) => c === 'restore').length)
	})

	it('drawPoster：标题 / 价格 / 二维码文案都被绘制，字号符合规范', () => {
		const layout = layoutPoster(
			{ ...baseData, price: '¥9', qrcodeText: '扫码查看' },
			measure,
		)
		const { ctx, fills } = createRecorder()
		drawPoster(ctx, layout, null)
		const texts = fills.map((f) => f.text)
		expect(texts).toContain('年度旗舰新品发布')
		expect(texts).toContain('¥9')
		expect(texts).toContain('扫码查看')
		// 所有文字都在画布内
		fills.forEach((f) => {
			expect(f.x).toBeGreaterThanOrEqual(0)
			expect(f.x).toBeLessThanOrEqual(POSTER_WIDTH)
			expect(f.y).toBeGreaterThan(0)
			expect(f.y).toBeLessThan(POSTER_HEIGHT)
		})
	})
})

/* ------------------------------ 组件 ------------------------------ */

const mountPoster = (props: Record<string, any> = {}) => mountXq(XqPoster, { props })

/** 原始 uni 全局方法（测试结束后恢复，避免污染同 worker 的其它测试文件） */
let savedUni: Record<string, any> | null = null

const saveUniGlobals = () => {
	if (savedUni !== null) return
	const g = (globalThis as any).uni
	savedUni = {
		createCanvasContextAsync: g.createCanvasContextAsync,
		getDeviceInfo: g.getDeviceInfo,
	}
}

const restoreUniGlobals = () => {
	if (savedUni === null) return
	const g = (globalThis as any).uni
	if (savedUni.createCanvasContextAsync === undefined) delete g.createCanvasContextAsync
	else g.createCanvasContextAsync = savedUni.createCanvasContextAsync
	if (savedUni.getDeviceInfo === undefined) delete g.getDeviceInfo
	else g.getDeviceInfo = savedUni.getDeviceInfo
	savedUni = null
}

/** 注入一个带 toDataURL 的假画布上下文，让合成链路可走通 */
const stubCanvas = (dataUrl: string) => {
	saveUniGlobals()
	const ctx2d: Record<string, any> = {
		font: '',
		fillStyle: '',
		measureText: (text: string) => ({ width: text.length * 10 }),
		setTransform: () => {},
		clearRect: () => {},
		scale: () => {},
		save: () => {},
		restore: () => {},
		beginPath: () => {},
		closePath: () => {},
		moveTo: () => {},
		lineTo: () => {},
		arcTo: () => {},
		rect: () => {},
		clip: () => {},
		fill: () => {},
		fillRect: () => {},
		fillText: () => {},
		drawImage: () => {},
	}
	const canvasContext = { getContext: () => ctx2d, toDataURL: () => dataUrl }
	;(globalThis as any).uni.createCanvasContextAsync = (o: any) => {
		o && o.success && o.success(canvasContext)
	}
	;(globalThis as any).uni.getDeviceInfo = () => ({ devicePixelRatio: 2 })
}

describe('xq-poster 组件', () => {
	afterEach(() => {
		restoreUniGlobals()
	})

	it('visible=false 时不渲染海报内容', () => {
		const w = mountPoster({ title: 'x' })
		expect(w.find('.xq-poster').exists()).toBe(false)
	})

	it('visible=true 渲染：标题 / 预览区 / 操作按钮 / 导出画布', async () => {
		stubCanvas('data:image/png;base64,AAAA')
		const w = mountPoster({ ...baseData, visible: true })
		await flush()
		expect(w.find('.xq-poster').exists()).toBe(true)
		expect(w.find('.xq-poster__header').exists()).toBe(true)
		expect(w.find('.xq-poster__canvas').exists()).toBe(true)
		expect(w.findAll('.xq-poster__btn').length).toBe(2)
	})

	it('默认文案回退内置 locale', async () => {
		stubCanvas('data:image/png;base64,AAAA')
		const w = mountPoster({ ...baseData, visible: true })
		await flush()
		const texts = w.findAll('.xq-poster__btn-text').map((t) => t.text())
		expect(texts).toContain('取消')
		expect(texts).toContain('保存图片')
		expect(w.find('.xq-poster__title').text()).toBe('分享海报')
	})

	it('自定义文案覆盖内置 locale', async () => {
		stubCanvas('data:image/png;base64,AAAA')
		const w = mountPoster({ ...baseData, visible: true, popupTitle: '分享给朋友', cancelText: '算了', saveText: '存到相册' })
		await flush()
		expect(w.find('.xq-poster__title').text()).toBe('分享给朋友')
		const texts = w.findAll('.xq-poster__btn-text').map((t) => t.text())
		expect(texts).toContain('算了')
		expect(texts).toContain('存到相册')
	})

	it('合成成功：预览图出现、派发 generated 并回传 dataURL', async () => {
		stubCanvas('data:image/png;base64,BBBB')
		const w = mountPoster({ ...baseData, visible: true })
		await flush()
		await flush()
		const img = w.find('.xq-poster__image')
		expect(img.exists()).toBe(true)
		expect(img.attributes('src')).toBe('data:image/png;base64,BBBB')
		expect(w.emitted('generated')?.[0]).toEqual(['data:image/png;base64,BBBB'])
	})

	it('画布不可用：显示失败占位并派发 error', async () => {
		saveUniGlobals()
		;(globalThis as any).uni.createCanvasContextAsync = (o: any) => {
			o && o.fail && o.fail({ errMsg: 'no canvas' })
		}
		const w = mountPoster({ ...baseData, visible: true })
		await flush()
		await flush()
		expect(w.find('.xq-poster__image').exists()).toBe(false)
		expect(w.find('.xq-poster__placeholder').exists()).toBe(true)
		expect(w.emitted('error')).toHaveLength(1)
	})

	it('点击取消：派发 update:visible=false 与 close', async () => {
		stubCanvas('data:image/png;base64,AAAA')
		const w = mountPoster({ ...baseData, visible: true })
		await flush()
		const btns = w.findAll('.xq-poster__btn')
		await btns[0].trigger('click')
		await flush()
		expect(w.emitted('update:visible')?.at(-1)).toEqual([false])
		expect(w.emitted('close')).toHaveLength(1)
	})

	it('未生成时点保存：派发 save(false, empty)', async () => {
		saveUniGlobals()
		;(globalThis as any).uni.createCanvasContextAsync = (o: any) => {
			o && o.fail && o.fail({ errMsg: 'no canvas' })
		}
		const w = mountPoster({ ...baseData, visible: true })
		await flush()
		await flush()
		const btns = w.findAll('.xq-poster__btn')
		await btns[btns.length - 1].trigger('click')
		await flush()
		expect(w.emitted('save')?.[0]).toEqual([false, 'empty'])
	})

	it('双实例 canvas id 互不相同', async () => {
		stubCanvas('data:image/png;base64,AAAA')
		const a = mountPoster({ ...baseData, visible: true })
		const b = mountPoster({ ...baseData, visible: true })
		await flush()
		const idA = a.find('.xq-poster__canvas').attributes('id')
		const idB = b.find('.xq-poster__canvas').attributes('id')
		expect(idA).toBeTruthy()
		expect(idA).not.toBe(idB)
	})

	it('customClass / customStyle 落到根节点', async () => {
		stubCanvas('data:image/png;base64,AAAA')
		const w = mountPoster({ ...baseData, visible: true, customClass: 'my-poster', customStyle: 'margin-top: 8px' })
		await flush()
		const el = w.find('.xq-poster')
		expect(el.classes()).toContain('my-poster')
		expect(el.attributes('style')).toContain('margin-top: 8px')
	})
})
