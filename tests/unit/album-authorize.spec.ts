import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import {
	saveImageToAlbum,
	saveVideoToAlbum,
	getAlbumAuthState,
	openAlbumSetting,
	hasAlbumPermission,
	__setAlbumAuthorizeForTest,
} from '../../uni_modules/xq-ui/libs/function/album-authorize'

/**
 * 微信相册授权三态（对应官方文档 authorize）：
 *   - authSetting 无该 key（undefined）：未询问过 → 直接调接口，由接口拉起授权弹窗；
 *   - true：已授权 → 直接保存；
 *   - false：已拒绝 → 不再弹授权窗，必须引导用户去 openSetting 勾选。
 */
describe('album-authorize', () => {
  const g = globalThis as any
  const calls: string[] = []
  let authSetting: Record<string, boolean | undefined>

  const install = (opts: {
    setting?: Record<string, boolean | undefined>
    openSettingResult?: Record<string, boolean | undefined>
    modalConfirm?: boolean
    saveFail?: string
    videoSaveFail?: string
  } = {}) => {
    authSetting = opts.setting ?? {}
    calls.length = 0
    g.uni.getSetting = (o: any) => {
      calls.push('getSetting')
      o.success({ authSetting })
    }
    g.uni.showModal = (o: any) => {
      calls.push('modal')
      o.success({ confirm: opts.modalConfirm ?? true, cancel: !(opts.modalConfirm ?? true) })
    }
    g.uni.openSetting = (o: any) => {
      calls.push('openSetting')
      o.success({ authSetting: opts.openSettingResult ?? { 'scope.writePhotosAlbum': true } })
    }
    g.uni.saveImageToPhotosAlbum = (o: any) => {
      calls.push('saveImage')
      if (opts.saveFail) o.fail({ errMsg: opts.saveFail })
      else o.success({})
    }
    g.uni.saveVideoToPhotosAlbum = (o: any) => {
      calls.push('saveVideo')
      if (opts.videoSaveFail) o.fail({ errMsg: opts.videoSaveFail })
      else o.success({})
    }
  }

  beforeEach(() => {
    __setAlbumAuthorizeForTest(true)
    install()
  })
  afterEach(() => {
    __setAlbumAuthorizeForTest(false)
  })

  it('已授权（true）：直接保存，不弹任何引导', async () => {
    install({ setting: { 'scope.writePhotosAlbum': true } })
    const res = await saveImageToAlbum({ filePath: '/tmp/a.png' })
    expect(res).toEqual({ ok: true, reason: 'saved' })
    expect(calls).toEqual(['getSetting', 'saveImage'])
  })

  it('未询问过（undefined）：不弹引导，直接调接口由其拉起系统授权弹窗', async () => {
    install({ setting: {} })
    const res = await saveImageToAlbum({ filePath: '/tmp/a.png' })
    expect(res.ok).toBe(true)
    expect(calls).toEqual(['getSetting', 'saveImage'])
    expect(calls).not.toContain('modal')
  })

  it('未询问过时用户在授权弹窗点取消 → reason=cancel', async () => {
    install({ setting: {}, saveFail: 'saveImageToPhotosAlbum:fail auth cancel' })
    const res = await saveImageToAlbum({ filePath: '/tmp/a.png' })
    expect(res.ok).toBe(false)
    expect(res.reason).toBe('cancel')
  })

  it('已拒绝（false）：弹窗引导 → 去设置页开启 → 自动续存成功', async () => {
    install({
      setting: { 'scope.writePhotosAlbum': false },
      openSettingResult: { 'scope.writePhotosAlbum': true },
    })
    const res = await saveImageToAlbum({ filePath: '/tmp/a.png', denyText: '需要相册权限' })
    expect(res).toEqual({ ok: true, reason: 'saved' })
    // 关键链路：查设置 → 弹引导 → 打开设置页 → 续存
    expect(calls).toEqual(['getSetting', 'modal', 'openSetting', 'saveImage'])
  })

  it('已拒绝且用户点「暂不」：不打开设置页，也不调保存接口，reason=denied', async () => {
    install({ setting: { 'scope.writePhotosAlbum': false }, modalConfirm: false })
    const res = await saveImageToAlbum({ filePath: '/tmp/a.png' })
    expect(res.ok).toBe(false)
    expect(res.reason).toBe('denied')
    expect(calls).toEqual(['getSetting', 'modal'])
  })

  it('已拒绝、去了设置页但仍未开启：不再保存，reason=denied', async () => {
    install({
      setting: { 'scope.writePhotosAlbum': false },
      openSettingResult: { 'scope.writePhotosAlbum': false },
    })
    const res = await saveImageToAlbum({ filePath: '/tmp/a.png' })
    expect(res.ok).toBe(false)
    expect(res.reason).toBe('denied')
    expect(calls).toEqual(['getSetting', 'modal', 'openSetting'])
  })

  it('已授权但保存因其它原因失败 → reason=error，不误判为授权问题', async () => {
    install({ setting: { 'scope.writePhotosAlbum': true }, saveFail: 'saveImageToPhotosAlbum:fail file not found' })
    const res = await saveImageToAlbum({ filePath: '/tmp/a.png' })
    expect(res.ok).toBe(false)
    expect(res.reason).toBe('error')
    expect(calls).not.toContain('modal')
  })

  it('getSetting 失败时按未询问过处理：仍尝试保存，不堵死可用路径', async () => {
    g.uni.getSetting = (o: any) => o.fail({ errMsg: 'getSetting:fail' })
    const res = await saveImageToAlbum({ filePath: '/tmp/a.png' })
    expect(res.ok).toBe(true)
    expect(calls).toEqual(['saveImage'])
  })

  it('saveVideoToAlbum 走同一授权三态（同为 scope.writePhotosAlbum）', async () => {
    install({
      setting: { 'scope.writePhotosAlbum': false },
      openSettingResult: { 'scope.writePhotosAlbum': true },
    })
    const res = await saveVideoToAlbum({ filePath: '/tmp/a.mp4' })
    expect(res).toEqual({ ok: true, reason: 'saved' })
    expect(calls).toEqual(['getSetting', 'modal', 'openSetting', 'saveVideo'])
  })

  it('getAlbumAuthState 区分三态', async () => {
    install({ setting: { 'scope.writePhotosAlbum': true } })
    expect(await getAlbumAuthState()).toBe('granted')
    install({ setting: { 'scope.writePhotosAlbum': false } })
    expect(await getAlbumAuthState()).toBe('denied')
    install({ setting: {} })
    expect(await getAlbumAuthState()).toBe('undefined')
  })

  it('openAlbumSetting 返回设置页的最新状态', async () => {
    install({ openSettingResult: { 'scope.writePhotosAlbum': true } })
    expect(await openAlbumSetting()).toBe('granted')
    install({ openSettingResult: { 'scope.writePhotosAlbum': false } })
    expect(await openAlbumSetting()).toBe('denied')
    install({ modalConfirm: false })
    expect(await openAlbumSetting()).toBeNull()
  })

  it('hasAlbumPermission 只读查询', async () => {
    install({ setting: { 'scope.writePhotosAlbum': true } })
    expect(await hasAlbumPermission()).toBe(true)
    install({ setting: { 'scope.writePhotosAlbum': false } })
    expect(await hasAlbumPermission()).toBe(false)
  })

  it('非 MP 平台（关闭小程序流程）：不查授权，直接保存', async () => {
    __setAlbumAuthorizeForTest(false)
    const res = await saveImageToAlbum({ filePath: '/tmp/a.png' })
    expect(res).toEqual({ ok: true, reason: 'saved' })
    expect(calls).toEqual(['saveImage'])
  })
})
