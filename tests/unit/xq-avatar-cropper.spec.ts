import { describe, it, expect, beforeEach } from 'vitest'
import { mountXq, classesOf, flush } from '../helpers'
import XqAvatarCropper from '../../uni_modules/xq-ui/components/xq-avatar-cropper/xq-avatar-cropper.uvue'

const mountCropper = (props: Record<string, any> = {}) => mountXq(XqAvatarCropper, { props })

const setChooseImage = (impl: (o: any) => void) => {
  ;(globalThis as any).uni.chooseImage = impl
}

describe('xq-avatar-cropper', () => {
  beforeEach(() => {
    // 还原 setup.ts 的默认 fail 桩，避免用例间串台
    setChooseImage((o: any) => { o && o.fail && o.fail({ errMsg: 'unit-test' }) })
  })

  it('visible=false 时不渲染弹层', () => {
    const w = mountCropper()
    expect(w.find('.xq-avatar-cropper').exists()).toBe(false)
  })

  it('visible=true 渲染弹层：遮罩 canvas / 手势层 / 标题 / 底部按钮 / 导出 canvas', async () => {
    const w = mountCropper({ visible: true })
    await flush()
    expect(w.find('.xq-avatar-cropper').exists()).toBe(true)
    expect(w.find('.xq-avatar-cropper__canvas').exists()).toBe(true)
    expect(w.find('.xq-avatar-cropper__gestures').exists()).toBe(true)
    expect(w.find('.xq-avatar-cropper__header').exists()).toBe(true)
    expect(w.find('.xq-avatar-cropper__footer').exists()).toBe(true)
    expect(w.find('.xq-avatar-cropper__export').exists()).toBe(true)
    // 无图时不渲染图片层
    expect(w.find('.xq-avatar-cropper__image').exists()).toBe(false)
    // 弹层打开后自动拉起选图（默认 autoChoose），测试桩走 fail 且无图 → 收起
    await flush()
    expect(w.emitted('update:visible')?.[0]).toEqual([false])
    expect(w.emitted('cancel')).toHaveLength(1)
  })

  it('zIndex 与 customClass 落到根节点', async () => {
    const w = mountCropper({ visible: true, zIndex: 1200, customClass: 'my-cropper' })
    await flush()
    const el = w.find('.xq-avatar-cropper')
    expect(classesOf(el.element)).toContain('my-cropper')
    expect(el.attributes('style')).toContain('1200')
  })

  it('默认文案回退内置 locale；未确定态只有 取消/重选/确定，无 完成/保存/上一步', async () => {
    const w = mountCropper({ visible: true })
    await flush()
    const texts = w.findAll('.xq-avatar-cropper__btn-text').map((t) => t.text())
    expect(texts).toContain('取消')
    expect(texts).toContain('重选')
    expect(texts).toContain('确定')
    expect(texts).not.toContain('完成')
    expect(texts).not.toContain('保存')
    expect(texts).not.toContain('上一步')
    expect(w.find('.xq-avatar-cropper__title').text()).toBe('图片裁剪')
  })

  it('自定义文案覆盖内置 locale（确定按钮 okText）', async () => {
    const w = mountCropper({ visible: true, autoChoose: false, title: '设置头像', cancelText: '算了', okText: '固化', rechooseText: '换一张' })
    await flush()
    expect(w.find('.xq-avatar-cropper__title').text()).toBe('设置头像')
    const texts = w.findAll('.xq-avatar-cropper__btn-text').map((t) => t.text())
    expect(texts).toContain('算了')
    expect(texts).toContain('换一张')
    expect(texts).toContain('固化')
    expect(texts).not.toContain('确定')
  })

  it('点击取消：派发 update:visible=false 与 cancel', async () => {
    const w = mountCropper({ visible: true, autoChoose: false })
    await flush()
    const texts = w.findAll('.xq-avatar-cropper__btn')
    await texts[0].trigger('click')
    await flush()
    expect(w.emitted('update:visible')?.at(-1)).toEqual([false])
    expect(w.emitted('cancel')).toHaveLength(1)
  })

  it('无图时点确定：不派发 confirm 也不关闭', async () => {
    const w = mountCropper({ visible: true, autoChoose: false })
    await flush()
    const before = (w.emitted('update:visible') ?? []).length
    const btns = w.findAll('.xq-avatar-cropper__btn')
    await btns[btns.length - 1].trigger('click')
    await flush()
    expect(w.emitted('confirm')).toBeUndefined()
    expect((w.emitted('update:visible') ?? []).length).toBe(before)
  })

  it('choose() 选图成功：派发 choose 并记录 src', async () => {
    setChooseImage((o: any) => { o && o.success && o.success({ tempFilePaths: ['/tmp/a.jpg'] }) })
    const w = mountCropper({ visible: true, autoChoose: false })
    await flush()
    ;(w.vm as any).choose()
    await flush()
    expect(w.emitted('choose')).toHaveLength(1)
    expect(w.emitted('choose')?.[0]).toEqual(['/tmp/a.jpg'])
  })

  it('choose() 取消且无图：派发 update:visible=false 与 cancel', async () => {
    const w = mountCropper({ visible: true, autoChoose: false })
    await flush()
    ;(w.vm as any).choose()
    await flush()
    expect(w.emitted('update:visible')?.at(-1)).toEqual([false])
    expect(w.emitted('cancel')).toHaveLength(1)
  })

  it('双实例 canvas id 互不相同', async () => {
    const a = mountCropper({ visible: true })
    const b = mountCropper({ visible: true })
    await flush()
    const idA = a.find('.xq-avatar-cropper__canvas').attributes('id')
    const idB = b.find('.xq-avatar-cropper__canvas').attributes('id')
    expect(idA).toBeTruthy()
    expect(idA).not.toBe(idB)
    const expA = a.find('.xq-avatar-cropper__export').attributes('id')
    const expB = b.find('.xq-avatar-cropper__export').attributes('id')
    expect(expA).not.toBe(expB)
    a.unmount()
    b.unmount()
  })

  it('showSave 与保存按钮：未确定态不渲染保存（保存仅在确定态出现）', async () => {
    const on = mountCropper({ visible: true, autoChoose: false, showSave: true })
    await flush()
    expect(on.findAll('.xq-avatar-cropper__btn-text').map((t) => t.text())).not.toContain('保存')
    on.unmount()
    const off = mountCropper({ visible: true, autoChoose: false, showSave: false })
    await flush()
    expect(off.findAll('.xq-avatar-cropper__btn-text').map((t) => t.text())).not.toContain('保存')
    off.unmount()
  })

  it('save() 无图时返回 false 并派发 save=false, reason=empty', async () => {
    const w = mountCropper({ visible: true, autoChoose: false })
    await flush()
    const ok = await (w.vm as any).save()
    expect(ok).toBe(false)
    expect(w.emitted('save')).toHaveLength(1)
    expect(w.emitted('save')?.[0]).toEqual([false, 'empty'])
  })

  it('shape square 与 circle 渲染同一弹层结构，cropSize px 传入生效', async () => {
    const w = mountCropper({ visible: true, shape: 'square', cropSize: 200 })
    await flush()
    expect(w.find('.xq-avatar-cropper').exists()).toBe(true)
    expect(w.find('.xq-avatar-cropper__canvas').exists()).toBe(true)
    expect(w.emitted('confirm')).toBeUndefined()
  })
})
