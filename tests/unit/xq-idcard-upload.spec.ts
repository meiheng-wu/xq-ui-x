import { describe, it, expect, vi } from 'vitest'
import { mountXq, flush } from '../helpers'
import XqIdcardUpload from '../../uni_modules/xq-ui/components/xq-idcard-upload/xq-idcard-upload.uvue'

/** 记录最近一次 chooseImage 的 sourceType，供断言 */
let lastSource: string[] = []
/** 记录最近一次 previewImage 的 urls */
let lastPreview: string[] = []
/** previewImage 被调用的次数 */
let previewCount = 0
/** 记录最近一次 uploadFile 的 url */
let lastUploadUrl = ''
/** abort 被调用的次数 */
let abortCount = 0

const optSource = (): string[] => lastSource
const optPreview = (): string[] => lastPreview
const optUrl = (): string => lastUploadUrl
const aborted = (): number => abortCount

const baseProps = {
	action: '',
	autoUpload: true,
	maxSize: 0,
	beforeUpload: null,
	beforeRemove: null,
	httpRequest: null,
	onPreview: null,
	onChange: null,
	onSuccess: null,
	onError: null,
	onRemove: null,
	onProgress: null,
	onOversize: null,
}

/** 模拟 uni.chooseImage / uploadFile / previewImage */
const mockUni = (path: string, size = 1000, uploadImpl?: (opt: any) => void) => {
	;(globalThis as any).uni = {
		chooseImage: (opt: any) => {
			lastSource = opt.sourceType
			opt.success({ tempFilePaths: [path], tempFiles: [{ path, size }] })
			if (opt.complete) opt.complete()
		},
		previewImage: (opt: any) => {
			previewCount += 1
			lastPreview = opt.urls
		},
		uploadFile: (opt: any) => {
			lastUploadUrl = opt.url
			if (uploadImpl) uploadImpl(opt)
			return {
				onProgressUpdate: vi.fn(),
				abort: () => {
					abortCount += 1
				},
			}
		},
	}
}

const lastEmitted = (w: any, name: string): any => {
	const emitted = w.emitted(name)
	expect(emitted).toBeTruthy()
	return emitted[emitted.length - 1]
}

/** 取第 n 张卡片（0 正面，1 反面） */
const card = (w: any, n: number): any => w.findAll('.xq-idcard-upload__card')[n]

describe('xq-idcard-upload', () => {
	it('默认渲染正反面两张模板卡片', () => {
		mockUni('blob://a.png')
		const w = mountXq(XqIdcardUpload, { props: { ...baseProps } })
		expect(w.findAll('.xq-idcard-upload__card').length).toBe(2)
		expect(w.findAll('.xq-idcard-upload__corner').length).toBe(8) // 每面四个取景角
		expect(w.find('.xq-idcard-upload__thumb-photo').exists()).toBe(true) // 正面：人像示意
		expect(w.find('.xq-idcard-upload__thumb-emblem').exists()).toBe(true) // 反面：国徽示意
		expect(w.text()).toContain('人像面')
		expect(w.text()).toContain('国徽面')
		w.unmount()
	})

	it('点击空卡片选图（无 action）本地预览直接成功并回写 update:modelValue', async () => {
		mockUni('blob://front.png')
		const w = mountXq(XqIdcardUpload, { props: { ...baseProps } })
		await card(w, 0).trigger('click')
		await flush()
		const last = lastEmitted(w, 'update:modelValue')[0]
		expect(last.front.status).toBe('success')
		expect(last.front.url).toBe('blob://front.png')
		expect(last.back).toBeUndefined()
		expect(w.find('.xq-idcard-upload__img').exists()).toBe(true)
		w.unmount()
	})

	it('反面独立选图，两面互不影响', async () => {
		mockUni('blob://back.png')
		const w = mountXq(XqIdcardUpload, { props: { ...baseProps } })
		await card(w, 1).trigger('click')
		await flush()
		const last = lastEmitted(w, 'update:modelValue')[0]
		expect(last.front).toBeUndefined()
		expect(last.back.status).toBe('success')
		expect(w.findAll('.xq-idcard-upload__img').length).toBe(1)
		w.unmount()
	})

	it('change / success 事件负载带 side', async () => {
		mockUni('blob://a.png')
		const w = mountXq(XqIdcardUpload, { props: { ...baseProps } })
		await card(w, 1).trigger('click')
		await flush()
		expect(lastEmitted(w, 'change')[0].side).toBe('back')
		expect(lastEmitted(w, 'success')[0].side).toBe('back')
		w.unmount()
	})

	it('maxSize 超限：不入列并触发 oversize', async () => {
		mockUni('blob://big.png', 5000)
		const w = mountXq(XqIdcardUpload, { props: { ...baseProps, maxSize: 1000 } })
		await card(w, 0).trigger('click')
		await flush()
		expect(w.find('.xq-idcard-upload__img').exists()).toBe(false)
		const payload = lastEmitted(w, 'oversize')[0]
		expect(payload.side).toBe('front')
		expect(payload.file.size).toBe(5000)
		w.unmount()
	})

	it('source 控制选图来源：camera / album / both', async () => {
		mockUni('blob://a.png')
		const w = mountXq(XqIdcardUpload, { props: { ...baseProps, source: 'camera' } })
		await card(w, 0).trigger('click')
		await flush()
		expect(optSource()).toEqual(['camera'])

		const w2 = mountXq(XqIdcardUpload, { props: { ...baseProps, source: 'album' } })
		await card(w2, 0).trigger('click')
		await flush()
		expect(optSource()).toEqual(['album'])
		w.unmount()
		w2.unmount()
	})

	it('beforeUpload 返回 false 阻止该面入列', async () => {
		mockUni('blob://a.png')
		const w = mountXq(XqIdcardUpload, {
			props: { ...baseProps, beforeUpload: () => false },
		})
		await card(w, 0).trigger('click')
		await flush()
		expect(w.find('.xq-idcard-upload__img').exists()).toBe(false)
		w.unmount()
	})

	it('beforeUpload 异步放行后才入列', async () => {
		mockUni('blob://a.png')
		const w = mountXq(XqIdcardUpload, {
			props: { ...baseProps, beforeUpload: () => new Promise<boolean>((r) => setTimeout(() => r(true), 30)) },
		})
		await card(w, 0).trigger('click')
		await flush(5)
		expect(w.find('.xq-idcard-upload__img').exists()).toBe(false)
		await flush(60)
		expect(w.find('.xq-idcard-upload__img').exists()).toBe(true)
		w.unmount()
	})

	it('beforeRemove 返回 false 阻止删除', async () => {
		mockUni('blob://a.png')
		const w = mountXq(XqIdcardUpload, {
			props: { ...baseProps, modelValue: { front: { name: 'a.png', url: '/static/logo.png' } }, beforeRemove: () => false },
		})
		await w.find('.xq-idcard-upload__remove').trigger('click')
		await flush()
		expect(w.find('.xq-idcard-upload__img').exists()).toBe(true)
		w.unmount()
	})

	it('有 action 时走 uni.uploadFile，2xx 标成功并带 response', async () => {
		mockUni('blob://a.png', 1000, (opt: any) => opt.success({ statusCode: 200, data: 'ok' }))
		const w = mountXq(XqIdcardUpload, { props: { ...baseProps, action: 'https://example.com/upload' } })
		await card(w, 0).trigger('click')
		await flush()
		expect(optUrl()).toBe('https://example.com/upload')
		const last = lastEmitted(w, 'update:modelValue')[0]
		expect(last.front.status).toBe('success')
		expect(last.front.response).toBe('ok')
		w.unmount()
	})

	it('非 2xx 响应标失败，点击遮罩重试', async () => {
		let calls = 0
		mockUni('blob://a.png', 1000, (opt: any) => {
			calls += 1
			opt.success({ statusCode: calls === 1 ? 500 : 200, data: 'x' })
		})
		const w = mountXq(XqIdcardUpload, { props: { ...baseProps, action: 'https://example.com/upload' } })
		await card(w, 0).trigger('click')
		await flush()
		expect(w.find('.xq-idcard-upload__card--fail').exists()).toBe(true)
		expect(w.find('.xq-idcard-upload__mask-text--fail').text()).toContain('重试')
		expect(w.emitted('error')).toBeTruthy()

		await w.find('.xq-idcard-upload__mask').trigger('click')
		await flush()
		expect(w.find('.xq-idcard-upload__card--fail').exists()).toBe(false)
		expect(lastEmitted(w, 'update:modelValue')[0].front.status).toBe('success')
		w.unmount()
	})

	it('httpRequest 覆盖默认上传：能拿到 side，onSuccess 后标成功', async () => {
		mockUni('blob://a.png')
		const seenSides: string[] = []
		const w = mountXq(XqIdcardUpload, {
			props: {
				...baseProps,
				httpRequest: (side: any, _file: any, options: any) => {
					seenSides.push(side)
					options.onProgress(50)
					options.onSuccess({ url: 'https://cdn/x.png' })
				},
			},
		})
		await card(w, 1).trigger('click')
		await flush()
		expect(seenSides).toEqual(['back'])
		const last = lastEmitted(w, 'update:modelValue')[0]
		expect(last.back.status).toBe('success')
		expect(last.back.response).toEqual({ url: 'https://cdn/x.png' })
		expect(w.emitted('progress')).toBeTruthy()
		w.unmount()
	})

	it('autoUpload=false 停在待上传，submit() 手动上传，clear() 清空', async () => {
		mockUni('blob://a.png')
		const w = mountXq(XqIdcardUpload, { props: { ...baseProps, autoUpload: false } })
		await card(w, 0).trigger('click')
		await flush()
		expect(w.find('.xq-idcard-upload__mask-text').text()).toContain('待上传')

		;(w.vm as any).submit()
		await flush()
		expect(lastEmitted(w, 'update:modelValue')[0].front.status).toBe('success')

		;(w.vm as any).clear()
		await flush()
		expect(lastEmitted(w, 'update:modelValue')[0]).toEqual({})
		expect(w.emitted('remove')).toBeTruthy()
		w.unmount()
	})

	it('点击已成功的图片预览，onPreview 返回 false 阻止内置预览', async () => {
		mockUni('blob://a.png')
		const preset = { front: { name: 'a.png', url: '/static/logo.png' } }
		const w = mountXq(XqIdcardUpload, { props: { ...baseProps, modelValue: preset } })
		await card(w, 0).trigger('click')
		await flush()
		expect(optPreview()).toEqual(['/static/logo.png'])
		const args = lastEmitted(w, 'preview')
		expect(args[0]).toBe('front')
		expect(args[1].url).toBe('/static/logo.png')
		w.unmount()

		const w2 = mountXq(XqIdcardUpload, { props: { ...baseProps, modelValue: preset, onPreview: () => false } })
		const before = previewCount
		await card(w2, 0).trigger('click')
		await flush()
		expect(previewCount).toBe(before) // 被阻止，未再调用内置预览
		w2.unmount()
	})

	it('删除触发 remove 并中止进行中的任务', async () => {
		abortCount = 0
		mockUni('blob://a.png', 1000, () => {
			// 挂起不回调，保持 uploading
		})
		const w = mountXq(XqIdcardUpload, { props: { ...baseProps, action: 'https://example.com/upload' } })
		await card(w, 0).trigger('click')
		await flush()
		expect(w.find('.xq-idcard-upload__mask-text').text()).toContain('上传中')

		await w.find('.xq-idcard-upload__remove').trigger('click')
		await flush()
		expect(aborted()).toBe(1)
		const payload = lastEmitted(w, 'remove')[0]
		expect(payload.side).toBe('front')
		expect(lastEmitted(w, 'update:modelValue')[0]).toEqual({})
		w.unmount()
	})

	it('abort() 取消进行中的上传并标失败，abort(side) 只取消对应面', async () => {
		abortCount = 0
		mockUni('blob://a.png', 1000, () => {
			// 挂起不回调
		})
		const w = mountXq(XqIdcardUpload, { props: { ...baseProps, action: 'https://example.com/upload' } })
		await card(w, 0).trigger('click')
		await flush()
		;(w.vm as any).abort('front')
		await flush()
		expect(aborted()).toBe(1)
		const front = lastEmitted(w, 'update:modelValue')[0].front
		expect(front.status).toBe('fail')
		expect(front.error).toContain('已取消')
		w.unmount()
	})

	it('disabled：隐藏删除入口，点击卡片无效', async () => {
		mockUni('blob://a.png')
		const w = mountXq(XqIdcardUpload, {
			props: { ...baseProps, disabled: true, modelValue: { front: { name: 'a.png', url: '/static/logo.png' } } },
		})
		expect(w.find('.xq-idcard-upload__remove').exists()).toBe(false)
		expect(w.find('.xq-idcard-upload__card--disabled').exists()).toBe(true)
		await card(w, 1).trigger('click')
		await flush()
		expect(w.find('.xq-idcard-upload__img').exists()).toBe(true) // 只有预置那张，反面未选
		expect(w.findAll('.xq-idcard-upload__img').length).toBe(1)
		w.unmount()
	})

	it('外部 modelValue 变化同步到内部（受控）', async () => {
		mockUni('blob://a.png')
		const w = mountXq(XqIdcardUpload, { props: { ...baseProps, modelValue: {} } })
		expect(w.find('.xq-idcard-upload__img').exists()).toBe(false)
		await w.setProps({ modelValue: { back: { name: 'b.png', url: '/static/logo.png' } } })
		await flush()
		expect(w.findAll('.xq-idcard-upload__img').length).toBe(1)
		expect(card(w, 1).find('.xq-idcard-upload__img').exists()).toBe(true)
		w.unmount()
	})

	it('choose(side) 手动唤起选图；front-text / back-text 自定义面名', async () => {
		mockUni('blob://a.png')
		const w = mountXq(XqIdcardUpload, {
			props: { ...baseProps, frontText: '身份证正面', backText: '身份证反面' },
		})
		expect(w.text()).toContain('身份证正面')
		expect(w.text()).toContain('身份证反面')
		;(w.vm as any).choose('back')
		await flush()
		expect(lastEmitted(w, 'update:modelValue')[0].back.url).toBe('blob://a.png')
		w.unmount()
	})

	it('tips 为空不渲染提示，非空渲染', () => {
		mockUni('blob://a.png')
		const w = mountXq(XqIdcardUpload, { props: { ...baseProps } })
		expect(w.find('.xq-idcard-upload__tips').exists()).toBe(false)
		w.unmount()
		const w2 = mountXq(XqIdcardUpload, { props: { ...baseProps, tips: '请保持清晰' } })
		expect(w2.find('.xq-idcard-upload__tips').text()).toBe('请保持清晰')
		w2.unmount()
	})
})
