import { describe, it, expect, beforeEach } from 'vitest'
import { mountXq } from '../helpers'
import XqConfigProvider from '../../uni_modules/xq-ui/components/xq-config-provider/xq-config-provider.uvue'
import configProvider from '../../uni_modules/xq-ui/libs/util/config-provider'
import { config } from '../../uni_modules/xq-ui/libs/config/config'
import { zIndexBaseRef, zIndexFor, setZIndexBase } from '../../uni_modules/xq-ui/libs/config/zIndex'

// initTheme 需要至少一个主题；每次用前重置
configProvider.initTheme(
  [
    {
      name: 'xq',
      label: '默认蓝',
      description: '',
      color: {},
    },
    {
      name: 'purple',
      label: '霞光紫',
      description: '',
      color: {},
    },
  ],
  { defaultTheme: 'xq' },
  true,
)

describe('xq-config-provider', () => {
  beforeEach(() => {
    // 每个用例回到已知状态：主题 xq、亮色、无 size、基准 1000
    configProvider.setTheme('xq')
    configProvider.setDarkMode('light')
    setZIndexBase(1000)
    config.zIndexBase = 1000
    setConfigSize('')
  })

  const setConfigSize = (v: '' | 'small' | 'normal' | 'large') => {
    ;(config as any).size = v
  }

  const mountProvider = (props: Record<string, any> = {}, slots: Record<string, any> = {}) =>
    mountXq(XqConfigProvider, { props, slots: slots as any })

  it('根节点下发主题类名与 CSS 变量内联样式', () => {
    const w = mountProvider()
    const cls = w.find('.xq-config-provider').attributes('class') || ''
    expect(cls).toContain('xq-theme-xq')
    expect(cls).toContain('xq-theme-mode-light')
    const style = w.find('.xq-config-provider').attributes('style') || ''
    expect(style).toContain('--xq-color-primary')
  })

  it('darkMode=dark 切换全局模式并更新类名', async () => {
    const w = mountProvider({ darkMode: 'dark' })
    expect(configProvider.getDarkMode()).toBe('dark')
    await w.vm.$nextTick()
    const cls = w.find('.xq-config-provider').attributes('class') || ''
    expect(cls).toContain('xq-theme-mode-dark')
  })

  it('darkMode 非法值被忽略', () => {
    mountProvider({ darkMode: 'blue' })
    expect(configProvider.getDarkMode()).toBe('light')
  })

  it('darkMode 空串不干预当前模式', () => {
    mountProvider({ darkMode: '' })
    expect(configProvider.getDarkMode()).toBe('light')
  })

  it('currentTheme 变化调用全局 setTheme 并派发 theme-change', async () => {
    const w = mountProvider({ currentTheme: 'xq' })
    const names: string[] = []
    w.wrappers // noop
    ;(w.getCurrentComponent?.() as any)
    w.vm.$on?.('themeChange', (n: string) => names.push(n))
    await w.setProps({ currentTheme: 'purple' })
    expect(configProvider.getCurrentTheme()?.name).toBe('purple')
    // 快照机制：挂载时记了 xq，切换 purple 应派发
    expect(w.emitted('themeChange')).toBeTruthy()
  })

  it('挂载即应用 currentTheme 与 currentLocale（先比对再写入）', () => {
    configProvider.setTheme('purple')
    const w = mountProvider({ currentTheme: 'purple', currentLocale: 'zh-CN' })
    expect(configProvider.getCurrentTheme()?.name).toBe('purple')
    expect(configProvider.getCurrentLocale()?.name).toBe('zh-CN')
    w.unmount()
  })

  it('仅修改 currentLocale 不触发 theme/mode 事件', () => {
    const w = mountProvider({ currentLocale: 'zh-CN' })
    expect(w.emitted('themeChange')).toBeFalsy()
    expect(w.emitted('modeChange')).toBeFalsy()
    w.unmount()
  })

  it('default 插槽正常渲染', () => {
    const w = mountProvider({}, { default: '<view class="inner-slot">内容</view>' })
    expect(w.find('.inner-slot').exists()).toBe(true)
  })

  it('size 写入全局 config.size', async () => {
    const w = mountProvider({ size: 'large' })
    expect(config.size).toBe('large')
    await w.setProps({ size: 'small' })
    expect(config.size).toBe('small')
    await w.setProps({ size: '' })
    expect(config.size).toBe('small') // 空串不干预
    w.unmount()
  })

  it('zIndex 写入全局基准，弹层按差值平移', async () => {
    // 默认基准 1000：popup 默认 10075
    expect(zIndexFor('popup')).toBe(10075)
    const w = mountProvider({ zIndex: 2000 })
    expect(zIndexBaseRef.value).toBe(2000)
    expect(zIndexFor('popup')).toBe(11075)
    await w.setProps({ zIndex: 500 })
    // 10075 - 1000 + 500 = 9575：相对基准 1000 的 +75 偏移保持不变
    expect(zIndexFor('popup')).toBe(9575)
    // 非法值忽略
    await w.setProps({ zIndex: -5 })
    expect(zIndexBaseRef.value).toBe(500)
    w.unmount()
  })
})
