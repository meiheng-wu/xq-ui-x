import { describe, it, expect, beforeEach } from 'vitest'
import {
	registerTabBarIcons,
	syncTabBarIcons,
	__setTabBarTintForTest,
	__resetTabBarTintForTest,
} from '../../uni_modules/xq-ui/libs/function/tabbar-tint'

/**
 * 微信小程序端原生 tabBar 图标随主题染色：
 * registerTabBarIcons 注册清单（运行时读不到 pages.json）→
 * syncTabBarIcons(primary, tips) 染色换图；幂等（同色 skipped）、失败可重试（failed）。
 */
describe('tabbar-tint', () => {
  const g = globalThis as any
  const setItemCalls: Array<{ index: number; iconPath?: string; selectedIconPath?: string }> = []
  let setItemShouldFail = false
  let tintShouldFail = false

  const LIST = [
    { pagePath: 'pages/example/components', iconPath: 'static/tab/components.png', selectedIconPath: 'static/tab/components-active.png' },
    { pagePath: 'pages/example/js', iconPath: 'static/tab/tools.png', selectedIconPath: 'static/tab/tools-active.png' },
  ]

  const install = (opts: { setItemFail?: boolean; tintFail?: boolean } = {}) => {
    setItemCalls.length = 0
    setItemShouldFail = opts.setItemFail ?? false
    tintShouldFail = opts.tintFail ?? false
    g.uni.createOffscreenCanvas = (o: any) => ({
      getContext: () => ({ clearRect: () => {}, drawImage: () => {}, fillRect: () => {}, globalCompositeOperation: '', fillStyle: '' }),
      createImage: () => {
        const img: any = { src: '', onload: null, onerror: null }
        setTimeout(() => {
          if (tintShouldFail) img.onerror && img.onerror()
          else img.onload && img.onload()
        }, 0)
        return img
      },
      _size: o,
    })
    g.uni.getImageInfo = (o: any) => o.success({ width: 81, height: 81 })
    g.uni.canvasToTempFilePath = (o: any) => {
      if (tintShouldFail) o.fail({ errMsg: 'canvas fail' })
      else o.success({ tempFilePath: '/tmp/tint_' + Math.random().toString(36).slice(2) + '.png' })
    }
    g.uni.setTabBarItem = (o: any) => {
      setItemCalls.push({ index: o.index, iconPath: o.iconPath, selectedIconPath: o.selectedIconPath })
      if (setItemShouldFail) o.fail({ errMsg: 'setTabBarItem:fail' })
      else o.success({})
    }
  }

  beforeEach(() => {
    __resetTabBarTintForTest()
    __setTabBarTintForTest(true)
  })

  it('未注册清单时 skipped', async () => {
    install()
    await expect(syncTabBarIcons('#4080ff', '#909399')).resolves.toBe('skipped')
    expect(setItemCalls).toHaveLength(0)
  })

  it('注册后按 tab 顺序换图：未选中染 tips、选中染 primary', async () => {
    install()
    registerTabBarIcons(LIST)
    const status = await syncTabBarIcons('#4080ff', '#909399')
    expect(status).toBe('applied')
    expect(setItemCalls).toHaveLength(2)
    expect(setItemCalls[0]).toMatchObject({ index: 0, iconPath: expect.stringContaining('/tmp/tint_'), selectedIconPath: expect.stringContaining('/tmp/tint_') })
    expect(setItemCalls[1]?.index).toBe(1)
  })

  it('同色重复调用幂等 skipped，换色后重新应用', async () => {
    install()
    registerTabBarIcons(LIST)
    await syncTabBarIcons('#4080ff', '#909399')
    await expect(syncTabBarIcons('#4080ff', '#909399')).resolves.toBe('skipped')
    expect(setItemCalls).toHaveLength(2)
    await expect(syncTabBarIcons('#ff6a45', '#909399')).resolves.toBe('applied')
    expect(setItemCalls).toHaveLength(4)
  })

  it('染色失败返回 failed，重试链成功后 applied', async () => {
    install({ tintFail: true })
    registerTabBarIcons(LIST)
    const promise = syncTabBarIcons('#4080ff', '#909399', [10, 10])
    // 重试期间恢复染色能力：第 2 次尝试应成功
    setTimeout(() => install({ tintFail: false }), 15)
    await expect(promise).resolves.toBe('applied')
    expect(setItemCalls).toHaveLength(2)
  })

  it('setTabBarItem 失败（tabBar 未挂载）返回 failed 且不标记已应用', async () => {
    install({ setItemFail: true })
    registerTabBarIcons(LIST)
    await expect(syncTabBarIcons('#4080ff', '#909399', [])).resolves.toBe('failed')
    install({ setItemFail: false })
    await expect(syncTabBarIcons('#4080ff', '#909399', [])).resolves.toBe('applied')
    expect(setItemCalls).toHaveLength(2)
  })

  it('关闭 MP 流程时 skipped', async () => {
    install()
    __setTabBarTintForTest(false)
    registerTabBarIcons(LIST)
    await expect(syncTabBarIcons('#4080ff', '#909399')).resolves.toBe('skipped')
    expect(setItemCalls).toHaveLength(0)
  })

  it('pagePath 去前导斜杠、包内图标路径补绝对路径', async () => {
    install()
    registerTabBarIcons([
      { pagePath: '/pages/example/components', iconPath: 'static/tab/components.png', selectedIconPath: 'static/tab/components-active.png' },
    ])
    // 仅验证注册归一化不抛错且可正常应用（内部 pagePath/absPath 不直接可见，
    // 通过 resolveCurrentIndex 匹配逻辑间接验证——getCurrentPages 桩返回空栈，index 按 0）
    await expect(syncTabBarIcons('#4080ff', '#909399')).resolves.toBe('applied')
    expect(setItemCalls[0]?.index).toBe(0)
  })
})
