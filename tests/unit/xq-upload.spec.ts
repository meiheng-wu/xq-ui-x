import { describe, it, expect, vi } from 'vitest'
import { mountXq, flush } from '../helpers'
import XqUpload from '../../uni_modules/xq-ui/components/xq-upload/xq-upload.uvue'

/** 记录最近一次 uploadFile 的 url，供断言 */
let lastUploadUrl = ''
const optUrl = (): string => lastUploadUrl

const baseProps = {
  action: '',
  limit: 0,
  maxSize: 0,
  beforeUpload: null,
  beforeRemove: null,
  httpRequest: null,
  onExceed: null,
  onChange: null,
  onSuccess: null,
  onError: null,
  onRemove: null,
}

/** 模拟 uni.chooseImage / uni.uploadFile / uni.previewImage */
const mockUni = (paths: string[], uploadImpl?: (opt: any) => void) => {
  ;(globalThis as any).uni = {
    chooseImage: (opt: any) => {
      opt.success({ tempFiles: paths.map((p, i) => ({ path: p, size: 1000 + i })) })
    },
    chooseFile: (opt: any) => {
      opt.success({ tempFiles: paths.map((p, i) => ({ path: p, size: 1000 + i, name: `n-${p}` })) })
    },
    previewImage: vi.fn(),
    uploadFile: (opt: any) => {
      lastUploadUrl = opt.url
      if (uploadImpl) uploadImpl(opt)
      return { onProgressUpdate: vi.fn(), abort: vi.fn() }
    },
  }
}

const lastEmitted = (w: any, name: string): any => {
  const emitted = w.emitted(name)
  expect(emitted).toBeTruthy()
  return emitted[emitted.length - 1]
}

describe('xq-upload', () => {
  it('picture-card 模式：预置 fileList 渲染卡片', () => {
    mockUni([])
    const w = mountXq(XqUpload, {
      props: { ...baseProps, fileList: [{ name: 'a.png', url: '/static/logo.png' }] },
    })
    // 1 预置 + 1 添加卡片
    expect(w.findAll('.xq-upload__card').length).toBe(2)
    expect(w.find('.xq-upload__card-img').attributes('src')).toBe('/static/logo.png')
    w.unmount()
  })

  it('选图后（无 action）本地预览直接成功并回写 update:file-list', async () => {
    mockUni(['blob://a.png'])
    const w = mountXq(XqUpload, { props: { ...baseProps } })
    await w.find('.xq-upload__card--add').trigger('click')
    await flush()
    expect(w.find('.xq-upload__card-mask').exists()).toBe(false)
    const last = lastEmitted(w, 'update:fileList')[0] as any[]
    expect(last.length).toBe(1)
    expect(last[0].status).toBe('success')
    w.unmount()
  })

  it('maxSize 超限：文件入列标失败并触发 oversize', async () => {
    mockUni(['blob://big.png'])
    const w = mountXq(XqUpload, { props: { ...baseProps, maxSize: 500 } })
    await w.find('.xq-upload__card--add').trigger('click')
    await flush()
    expect(w.find('.xq-upload__card-mask').exists()).toBe(true)
    expect(w.find('.xq-upload__card-status--fail').exists()).toBe(true)
    expect(w.emitted('oversize')).toBeTruthy()
    w.unmount()
  })

  it('limit 限制：超出部分触发 exceed，选满后添加卡片隐藏', async () => {
    // mock 一次返回 2 个文件（真实 chooseImage 会按 count 截断），limit=1 只保留 1 个
    mockUni(['blob://1.png', 'blob://2.png'])
    const w = mountXq(XqUpload, { props: { ...baseProps, limit: 1 } })
    await w.find('.xq-upload__card--add').trigger('click')
    await flush()
    expect(w.emitted('exceed')).toBeTruthy()
    expect(w.findAll('.xq-upload__card').length).toBe(1)
    expect(w.find('.xq-upload__card--add').exists()).toBe(false)
    w.unmount()
  })

  it('beforeUpload 返回 false 阻止文件入列', async () => {
    mockUni(['blob://a.png'])
    const w = mountXq(XqUpload, {
      props: { ...baseProps, beforeUpload: () => false },
    })
    await w.find('.xq-upload__card--add').trigger('click')
    await flush()
    expect(w.findAll('.xq-upload__card').length).toBe(1) // 仅添加卡片
    w.unmount()
  })

  it('beforeUpload 异步放行后才入列', async () => {
    mockUni(['blob://a.png'])
    const w = mountXq(XqUpload, {
      props: { ...baseProps, beforeUpload: () => new Promise<boolean>((r) => setTimeout(() => r(true), 30)) },
    })
    await w.find('.xq-upload__card--add').trigger('click')
    // 5ms 时 Promise 仍未决，文件尚未入列
    await flush(5)
    expect(w.findAll('.xq-upload__card').length).toBe(1) // 仅添加卡片
    // 30ms 后放行入列
    await flush(60)
    expect(w.findAll('.xq-upload__card').length).toBe(2) // 入列成功
    w.unmount()
  })

  it('beforeRemove 返回 false 阻止删除', async () => {
    mockUni([])
    const w = mountXq(XqUpload, {
      props: {
        ...baseProps,
        fileList: [{ name: 'a.png', url: '/static/logo.png' }],
        beforeRemove: () => false,
      },
    })
    await w.find('.xq-upload__card-delete').trigger('click')
    await flush()
    expect(w.findAll('.xq-upload__card').length).toBe(2) // 文件仍在
    w.unmount()
  })

  it('有 action 时走 uni.uploadFile，statusCode 2xx 标成功', async () => {
    mockUni(['blob://a.png'], (opt: any) => opt.success({ statusCode: 200, data: 'ok' }))
    const w = mountXq(XqUpload, { props: { ...baseProps, action: 'https://example.com/upload' } })
    await w.find('.xq-upload__card--add').trigger('click')
    await flush()
    expect(optUrl()).toBe('https://example.com/upload')
    const last = lastEmitted(w, 'update:fileList')[0] as any[]
    expect(last[0].status).toBe('success')
    expect(last[0].response).toBe('ok')
    w.unmount()
  })

  it('非 2xx 响应标失败并触发 error', async () => {
    mockUni(['blob://a.png'], (opt: any) => opt.success({ statusCode: 500, data: 'err' }))
    const w = mountXq(XqUpload, { props: { ...baseProps, action: 'https://example.com/upload' } })
    await w.find('.xq-upload__card--add').trigger('click')
    await flush()
    expect(w.find('.xq-upload__card-status--fail').exists()).toBe(true)
    expect(w.emitted('error')).toBeTruthy()
    w.unmount()
  })

  it('httpRequest 覆盖默认上传：onSuccess 后标成功并带 response', async () => {
    mockUni(['blob://a.png'])
    const w = mountXq(XqUpload, {
      props: {
        ...baseProps,
        httpRequest: (file: any, options: any) => {
          options.onProgress(50)
          options.onSuccess({ url: 'https://cdn/x.png' })
        },
      },
    })
    await w.find('.xq-upload__card--add').trigger('click')
    await flush()
    const last = lastEmitted(w, 'update:fileList')[0] as any[]
    expect(last[0].status).toBe('success')
    expect(last[0].response).toEqual({ url: 'https://cdn/x.png' })
    expect(w.emitted('progress')).toBeTruthy()
    w.unmount()
  })

  it('autoUpload=false 时文件停留在待上传，submit() 手动上传', async () => {
    mockUni(['blob://a.png'])
    const w = mountXq(XqUpload, { props: { ...baseProps, autoUpload: false } })
    await w.find('.xq-upload__card--add').trigger('click')
    await flush()
    expect(w.find('.xq-upload__card-mask').exists()).toBe(true)
    expect(w.find('.xq-upload__card-status').text()).toContain('待上传')

    w.vm.submit()
    await flush()
    const last = lastEmitted(w, 'update:fileList')[0] as any[]
    expect(last[0].status).toBe('success')
    w.unmount()
  })

  it('删除文件触发 remove 并中止任务', async () => {
    mockUni(['blob://a.png'], (opt: any) => {
      // 挂起不回调，保持 uploading
    })
    const w = mountXq(XqUpload, { props: { ...baseProps, action: 'https://example.com/upload' } })
    await w.find('.xq-upload__card--add').trigger('click')
    await flush()
    expect(w.find('.xq-upload__card-status').text()).toContain('上传中')
    await w.find('.xq-upload__card-delete').trigger('click')
    await flush()
    expect(w.findAll('.xq-upload__card').length).toBe(1) // 仅添加卡片
    expect(w.emitted('remove')).toBeTruthy()
    w.unmount()
  })

  it('clearFiles 清空列表', async () => {
    mockUni(['blob://a.png'])
    const w = mountXq(XqUpload, { props: { ...baseProps } })
    await w.find('.xq-upload__card--add').trigger('click')
    await flush()
    w.vm.clearFiles()
    await flush()
    expect(w.findAll('.xq-upload__card').length).toBe(1) // 仅添加卡片
    w.unmount()
  })

  it('text 模式：渲染文件行与状态', async () => {
    mockUni(['blob://a.png'])
    const w = mountXq(XqUpload, { props: { ...baseProps, listType: 'text' } })
    await w.find('.xq-upload__trigger').trigger('click')
    await flush()
    expect(w.find('.xq-upload__item').exists()).toBe(true)
    expect(w.find('.xq-upload__file-name').text()).toBe('a.png')
    w.unmount()
  })

  it('点击成功文件触发 preview 并调用内置图片预览', async () => {
    mockUni(['blob://a.png'])
    const w = mountXq(XqUpload, { props: { ...baseProps } })
    await w.find('.xq-upload__card--add').trigger('click')
    await flush()
    await w.find('.xq-upload__card-img').trigger('click')
    await flush()
    expect(w.emitted('preview')).toBeTruthy()
    expect((globalThis as any).uni.previewImage).toHaveBeenCalled()
    w.unmount()
  })

  it('disabled 隐藏添加卡片与删除按钮', () => {
    mockUni([])
    const w = mountXq(XqUpload, {
      props: { ...baseProps, disabled: true, fileList: [{ name: 'a.png', url: '/static/logo.png' }] },
    })
    expect(w.find('.xq-upload__card--add').exists()).toBe(false)
    expect(w.find('.xq-upload__card-delete').exists()).toBe(false)
    w.unmount()
  })

  it('trigger / tip 插槽渲染', () => {
    mockUni([])
    const w = mountXq(XqUpload, {
      props: { ...baseProps },
      slots: { trigger: '<view class="my-trigger">上传</view>', tip: '<view class="my-tip">提示</view>' },
    })
    expect(w.find('.my-trigger').exists()).toBe(true)
    expect(w.find('.my-tip').exists()).toBe(true)
    w.unmount()
  })
})
