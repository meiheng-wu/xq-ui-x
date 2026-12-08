import { describe, it, expect, afterEach } from 'vitest'
import { mountXq, classesOf } from '../helpers'
import XqIcon from '../../uni_modules/xq-ui/components/xq-icon/xq-icon.uvue'
import {
	registerIcons, resetIcons, getIconCode, getIconFontFamily, getAllIconNames,
	registerSvgIcons, registerIconFont, resolveIcon, getSvgIconDataUrl, isSvgIconCustomizable,
	getSvgIconNames, getIconFontFaceCss, resolveIconColor,
} from '../../uni_modules/xq-ui/libs/icon/codes'

/** Data URL → 解码后的 SVG 源码 */
const decodeSvg = (url: string): string => Buffer.from(url.split(',')[1] || '', 'base64').toString('utf8')

describe('xq-icon', () => {
  it('内置图标名渲染为字体图标（text + unicode 字符）', () => {
    const w = mountXq(XqIcon, { props: { name: 'home' } })
    expect(w.element.tagName.toLowerCase()).toBe('text')
    expect(classesOf(w.element)).toContain('xq-icon--text')
    expect(w.text()).toBe('\ue9b2')
  })

  it('含 / 的 name 判定为图片并渲染 image', () => {
    const w = mountXq(XqIcon, { props: { name: '/static/logo.png' } })
    expect(w.element.tagName.toLowerCase()).toBe('image')
    expect(classesOf(w.element)).toContain('xq-icon--image')
    expect(w.attributes('src')).toBe('/static/logo.png')
  })

  it('data: 前缀的 name 也判定为图片', () => {
    const w = mountXq(XqIcon, { props: { name: 'data:image/png;base64,AAA' } })
    expect(w.element.tagName.toLowerCase()).toBe('image')
  })

  // 契约确认：getIconCode 对未收录名称返回原字符串，因此未知图标名会把名字当字符渲染。
  // 好处是可以直接传单个 unicode 字符；风险是拼错图标名时不会报错，而是渲染出可见文本。
  it('未知图标名按原字符串渲染（getIconCode 的兜底行为）', () => {
    const w = mountXq(XqIcon, { props: { name: 'not-an-icon' } })
    expect(w.text()).toBe('not-an-icon')
  })

  it('unicode 属性优先于 name 的码点查找', () => {
    const w = mountXq(XqIcon, { props: { name: 'home', unicode: 'X' } })
    expect(w.text()).toBe('X')
  })

  it('type 解析为主题色变量，color 优先级更高', () => {
    const a = mountXq(XqIcon, { props: { name: 'home', type: 'primary' } })
    expect(a.attributes('style')).toContain('--xq-color-primary')

    const b = mountXq(XqIcon, { props: { name: 'home', type: 'primary', color: '#ff0000' } })
    // jsdom 会把 hex 归一化为 rgb()，这里读 style 对象避免字符串格式差异
    expect((b.element as HTMLElement).style.color).toBe('rgb(255, 0, 0)')
    expect(b.attributes('style')).not.toContain('--xq-color-primary')
  })

  it('size 数字按全局单位补 px', () => {
    const w = mountXq(XqIcon, { props: { name: 'home', size: 20 } })
    expect(w.attributes('style')).toContain('font-size: 20px')
  })

  it('click / touchstart 事件正常派发', async () => {
    const w = mountXq(XqIcon, { props: { name: 'home' } })
    await w.trigger('click')
    await w.trigger('touchstart')
    expect(w.emitted('click')).toHaveLength(1)
    expect(w.emitted('touchstart')).toHaveLength(1)
  })

  it('customPrefix 覆盖内置字体族', () => {
    const w = mountXq(XqIcon, { props: { unicode: '\ue001', customPrefix: 'myicon' } })
    expect(w.attributes('style')).toContain('font-family: myicon')
    expect(w.attributes('style')).not.toContain('xq-iconfont')
  })

  it('默认插槽自定义字符时不注入内置字体族', () => {
    const w = mountXq(XqIcon, { slots: { default: '★' } })
    expect(w.text()).toBe('★')
    expect(w.attributes('style') || '').not.toContain('xq-iconfont')
  })
})

describe('xq-icon 外部图标注册（registerIcons）', () => {
  afterEach(() => resetIcons())

  it('注册后按 name 渲染注册字符并注入注册字体族', () => {
    registerIcons([{ name: 'my-star', unicode: '\ue601', fontFamily: 'myicon' }])
    const w = mountXq(XqIcon, { props: { name: 'my-star' } })
    expect(classesOf(w.element)).toContain('xq-icon--text')
    expect(w.text()).toBe('\ue601')
    expect(w.attributes('style')).toContain('font-family: myicon')
  })

  it('批量注册时 options.fontFamily 作为缺省字体族', () => {
    registerIcons([
      { name: 'a-one', unicode: 'A' },
      { name: 'b-two', unicode: 'B' },
    ], { fontFamily: 'batch-font' })
    const a = mountXq(XqIcon, { props: { name: 'a-one' } })
    const b = mountXq(XqIcon, { props: { name: 'b-two' } })
    expect(a.text()).toBe('A')
    expect(a.attributes('style')).toContain('font-family: batch-font')
    expect(b.text()).toBe('B')
  })

  it('未指定字体族时注册图标回退内置字体族', () => {
    registerIcons([{ name: 'alias-check', unicode: '\ue668' }])
    const w = mountXq(XqIcon, { props: { name: 'alias-check' } })
    expect(w.attributes('style')).toContain('font-family: xq-iconfont')
  })

  it('注册覆盖同名内置图标', () => {
    registerIcons([{ name: 'home', unicode: 'H' }])
    const w = mountXq(XqIcon, { props: { name: 'home' } })
    expect(w.text()).toBe('H')
  })

  it('customPrefix 优先于注册字体族', () => {
    registerIcons([{ name: 'ico-x', unicode: 'X', fontFamily: 'reg-font' }])
    const w = mountXq(XqIcon, { props: { name: 'ico-x', customPrefix: 'prefix-font' } })
    expect(w.attributes('style')).toContain('font-family: prefix-font')
  })

  it('getIconCode / getIconFontFamily / getAllIconNames 反映注册结果', () => {
    expect(getIconCode('my-ico')).toBe('my-ico')
    expect(getIconFontFamily('my-ico')).toBe('')
    registerIcons([{ name: 'my-ico', unicode: '\ue610', fontFamily: 'f1' }])
    expect(getIconCode('my-ico')).toBe('\ue610')
    expect(getIconFontFamily('my-ico')).toBe('f1')
    expect(getIconFontFamily('home')).toBe('xq-iconfont')
    expect(getIconFontFamily('not-an-icon')).toBe('')
    expect(getAllIconNames()).toContain('my-ico')
    // 内置清单不受注册影响
    expect(getAllIconNames()).toContain('home')
  })

  it('空 name 项被跳过，不污染注册表', () => {
    registerIcons([{ name: '', unicode: 'X' }])
    expect(getAllIconNames()).not.toContain('')
  })

  it('resetIcons 清空注册，内置码点表不受影响', () => {
    registerIcons([{ name: 'tmp', unicode: 'T' }])
    resetIcons()
    const w = mountXq(XqIcon, { props: { name: 'tmp' } })
    expect(w.text()).toBe('tmp')
    expect(getAllIconNames()).not.toContain('tmp')
    expect(getIconCode('home')).toBe('\ue9b2')
  })
})

describe('xq-icon SVG 图标（registerSvgIcons）', () => {
  const SUN = '<svg class="icon" viewBox="0 0 1024 1024" width="24" height="24" xmlns="http://www.w3.org/2000/svg"><path d="M512 0a512 512 0 1 0 0 1024A512 512 0 0 0 512 0z" fill="currentColor"/></svg>'

  afterEach(() => resetIcons())

  it('注册后渲染为 image + SVG Data URL，并补齐 xq-icon--svg 类', () => {
    registerSvgIcons([{ name: 'sun', svg: SUN }])
    const w = mountXq(XqIcon, { props: { name: 'sun', size: 24 } })
    expect(w.element.tagName.toLowerCase()).toBe('image')
    expect(classesOf(w.element)).toContain('xq-icon--svg')
    const src = String(w.attributes('src'))
    expect(src.startsWith('data:image/svg+xml;base64,')).toBe(true)
    // 固定宽高被移除，交给 size 控制
    expect(decodeSvg(src)).not.toContain('width=')
    expect(w.attributes('style')).toContain('width: 24px')
  })

  it('color 为具体色值时重写 SVG 填充色', () => {
    registerSvgIcons([{ name: 'sun', svg: SUN }])
    const w = mountXq(XqIcon, { props: { name: 'sun', color: '#ff0000' } })
    expect(decodeSvg(String(w.attributes('src')))).toContain('fill="#ff0000"')
  })

  it('color 为主题色名时解析为当前主题色值', () => {
    registerSvgIcons([{ name: 'sun', svg: SUN }])
    const w = mountXq(XqIcon, { props: { name: 'sun', color: 'primary' } })
    expect(decodeSvg(String(w.attributes('src')))).toContain('fill="#4080ff"')
  })

  it('type 主题色类型同样生效', () => {
    registerSvgIcons([{ name: 'sun', svg: SUN }])
    const w = mountXq(XqIcon, { props: { name: 'sun', type: 'success' } })
    expect(decodeSvg(String(w.attributes('src')))).toContain('fill="#18b668"')
  })

  it('未指定颜色时跟随主题文字色 mainColor', () => {
    registerSvgIcons([{ name: 'sun', svg: SUN }])
    const w = mountXq(XqIcon, { props: { name: 'sun' } })
    expect(decodeSvg(String(w.attributes('src')))).toContain('fill="#303133"')
  })

  it('品牌色 SVG（固定填充色）不被换色', () => {
    registerSvgIcons([{ name: 'brand', svg: '<svg viewBox="0 0 10 10"><path fill="#1DA1F2" d="M0 0h10v10z"/></svg>' }])
    expect(isSvgIconCustomizable('brand')).toBe(false)
    const w = mountXq(XqIcon, { props: { name: 'brand', color: '#ff0000' } })
    expect(decodeSvg(String(w.attributes('src')))).toContain('fill="#1DA1F2"')
    expect(decodeSvg(String(w.attributes('src')))).not.toContain('#ff0000')
  })

  it('customizableColors 可指定哪些填充色视为跟随文字色', () => {
    registerSvgIcons([{ name: 'tinted', svg: '<svg viewBox="0 0 10 10"><path fill="#333" d="M0 0"/></svg>' }], { customizableColors: ['#333'] })
    expect(isSvgIconCustomizable('tinted')).toBe(true)
    expect(decodeSvg(getSvgIconDataUrl('tinted', '#00ff00'))).toContain('fill="#00ff00"')
  })

  it('仅传 path 片段时自动包装 svg 并补 viewBox / xmlns', () => {
    registerSvgIcons([{ name: 'frag', svg: '<path d="M0 0h10v10z"/>' }])
    const svg = decodeSvg(String(mountXq(XqIcon, { props: { name: 'frag' } }).attributes('src')))
    expect(svg.startsWith('<svg')).toBe(true)
    expect(svg).toContain('xmlns="http://www.w3.org/2000/svg"')
    expect(svg).toContain('viewBox="0 0 1024 1024"')
  })

  it('iconfont.cn 下载的 SVG（带 xml 声明 / doctype / 注释）可正常注册', () => {
    const raw = '<?xml version="1.0" encoding="UTF-8"?>\n<!DOCTYPE svg PUBLIC "-//W3C//DTD SVG 1.1//EN" "http://www.w3.org/Graphics/SVG/1.1/DTD/svg11.dtd">\n<!-- Generated by iconfont -->\n<svg class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg"><path d="M0 0" /></svg>'
    registerSvgIcons([{ name: 'downloaded', svg: raw }])
    const svg = decodeSvg(String(mountXq(XqIcon, { props: { name: 'downloaded' } }).attributes('src')))
    expect(svg).not.toContain('<?xml')
    expect(svg).not.toContain('DOCTYPE')
    expect(svg).not.toContain('<!--')
    // 未声明 fill 的 SVG 默认黑色 → 视为跟随文字色
    expect(isSvgIconCustomizable('downloaded')).toBe(true)
  })

  it('未注册的名称不会误判为 SVG', () => {
    expect(resolveIcon('nope')).toBe(null)
    expect(getSvgIconDataUrl('nope', '#fff')).toBe('')
    expect(mountXq(XqIcon, { props: { name: 'nope' } }).element.tagName.toLowerCase()).toBe('text')
  })

  it('resetIcons 清空 SVG 注册', () => {
    registerSvgIcons([{ name: 'sun', svg: SUN }])
    resetIcons()
    expect(getSvgIconNames()).toHaveLength(0)
    expect(mountXq(XqIcon, { props: { name: 'sun' } }).element.tagName.toLowerCase()).toBe('text')
  })
})

describe('xq-icon 字体包（registerIconFont）', () => {
  afterEach(() => resetIcons())

  // iconfont.cn「Font class」下载包里的 iconfont.css 中 .icon-xxx:before{content:"\e6f0"} 对应的码点表
  const CODES = { 'map-route': 'e660', 'compass': 'e731', 'guide': 'e617' }

  it('接入后按名渲染，字体族为返回的字体族名', () => {
    const family = registerIconFont({ src: '/static/iconfont.ttf', codes: CODES })
    expect(family).toBe('xq-icon-font-1')
    const w = mountXq(XqIcon, { props: { name: 'compass', size: 24 } })
    expect(w.element.tagName.toLowerCase()).toBe('text')
    expect(w.text()).toBe('\ue731')
    // jsdom 会丢弃含数字段的自定义 font-family，故断言组件计算结果而非 DOM style
    expect((w.vm.$.setupState as Record<string, unknown>).textStyle).toContain(`font-family: ${family}`)
    expect(getIconFontFamily('compass')).toBe(family)
  })

  it('兼容 iconfont.cn 的多种码点写法（e6f0 / \\ue6f0 / &#xe6f0;）', () => {
    registerIconFont({ src: '/static/a.ttf', codes: { a: 'e600', b: '\\ue601', c: '&#xe602;' } })
    expect(getIconCode('a')).toBe('\ue600')
    expect(getIconCode('b')).toBe('\ue601')
    expect(getIconCode('c')).toBe('\ue602')
  })

  it('自动生成 @font-face，格式按扩展名推断，可显式指定字体族名', () => {
    registerIconFont({ src: '/static/iconfont.ttf', codes: CODES })
    registerIconFont({ src: 'https://cdn.example.com/icons.woff2?x=1', codes: { x: 'e600' }, fontFamily: 'brand-icons' })
    const css = getIconFontFaceCss()
    expect(css).toContain('@font-face{font-family:"xq-icon-font-1";src:url("/static/iconfont.ttf") format("truetype");}')
    expect(css).toContain('font-family:"brand-icons"')
    expect(css).toContain('format("woff2")')
  })

  it('字体包图标进入 getAllIconNames，同名内置图标被覆盖', () => {
    registerIconFont({ src: '/static/iconfont.ttf', codes: { ...CODES, home: 'efff' } })
    expect(getAllIconNames()).toContain('map-route')
    expect(resolveIcon('home')!.kind).toBe('font')
    expect(mountXq(XqIcon, { props: { name: 'home' } }).text()).toBe('\uefff')
  })

  it('解析优先级：后注册者覆盖先注册者；内置码点为最后回退', () => {
    registerIconFont({ src: '/static/a.ttf', codes: { dup: 'e001', home: 'e009' } })
    expect(resolveIcon('dup')!.value).toBe('\ue001')
    // SVG 覆盖字体包
    registerSvgIcons([{ name: 'dup', svg: '<path d="M0 0"/>' }])
    expect(resolveIcon('dup')!.kind).toBe('svg')
    // 逐个登记覆盖字体包的同名图标
    registerIcons([{ name: 'home', unicode: 'H' }])
    expect(resolveIcon('home')!.value).toBe('H')
    // 字体包再次登记又覆盖回来
    registerIconFont({ src: '/static/b.ttf', codes: { home: 'e777' } })
    expect(resolveIcon('home')!.value).toBe('\ue777')
    // 未注册的内置图标不受影响
    expect(resolveIcon('search')!.kind).toBe('builtin')
  })

  it('resolveIconColor：主题色名 → 当前色板值，其它值原样返回', () => {
    expect(resolveIconColor('primary')).toBe('#4080ff')
    expect(resolveIconColor(' primary ')).toBe('#4080ff')
    expect(resolveIconColor('#123456')).toBe('#123456')
    expect(resolveIconColor('not-a-theme')).toBe('not-a-theme')
  })
})
