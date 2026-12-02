import { describe, it, expect } from 'vitest'
import { mountXq, classesOf, flush } from '../helpers'
import XqDropdown from '../../uni_modules/xq-ui/components/xq-dropdown/xq-dropdown.uvue'
import XqDropdownMenu from '../../uni_modules/xq-ui/components/xq-dropdown-menu/xq-dropdown-menu.uvue'
import XqDropdownItem from '../../uni_modules/xq-ui/components/xq-dropdown-item/xq-dropdown-item.uvue'

const menuTemplate = `
	<xq-dropdown-menu>
		<xq-dropdown-item command="a">选项一</xq-dropdown-item>
		<xq-dropdown-item command="b">选项二</xq-dropdown-item>
		<xq-dropdown-item command="c" disabled>禁用项</xq-dropdown-item>
	</xq-dropdown-menu>
`

const mountDropdown = (props: Record<string, any> = {}, slots: Record<string, any> = {}) =>
  mountXq(XqDropdown, {
    props,
    slots: { default: '<view class="trigger">触发</view>', dropdown: menuTemplate, ...slots },
    global: {
      components: { 'xq-dropdown-menu': XqDropdownMenu, 'xq-dropdown-item': XqDropdownItem },
    },
  })

const openMenu = async (w: any) => {
  await w.find('.xq-dropdown__trigger').trigger('click')
  await flush(40)
}

describe('xq-dropdown', () => {
  it('默认插槽渲染为触发元素，未展开时无浮层', () => {
    const w = mountDropdown()
    expect(w.find('.xq-dropdown__trigger').text()).toContain('触发')
    expect(w.find('.xq-dropdown__popper').exists()).toBe(false)
  })

  it('点击触发元素展开菜单并派发 visible-change', async () => {
    const w = mountDropdown()
    await openMenu(w)
    const popper = w.find('.xq-dropdown__popper')
    expect(popper.exists()).toBe(true)
    // 浮层显式宽度：触发元素宽 100px（mock）不足最小宽度 160px
    expect(popper.attributes('style')).toContain('width: 160px')
    expect(w.findAll('.xq-dropdown-item')).toHaveLength(3)
    expect(w.emitted('visible-change')?.[0]).toEqual([true])
  })

  it('点击菜单项派发 command 并按 hide-on-click 收起', async () => {
    const w = mountDropdown()
    await openMenu(w)
    await w.findAll('.xq-dropdown-item')[1].trigger('click')
    await flush(10)
    expect(w.emitted('command')?.[0]).toEqual(['b'])
    expect(w.find('.xq-dropdown__popper').exists()).toBe(false)
    expect(w.emitted('visible-change')?.[1]).toEqual([false])
  })

  it('hide-on-click=false 时点击菜单项不收起', async () => {
    const w = mountDropdown({ hideOnClick: false })
    await openMenu(w)
    await w.findAll('.xq-dropdown-item')[0].trigger('click')
    await flush(10)
    expect(w.emitted('command')?.[0]).toEqual(['a'])
    expect(w.find('.xq-dropdown__popper').exists()).toBe(true)
  })

  it('disabled 菜单项不派发 command', async () => {
    const w = mountDropdown()
    await openMenu(w)
    await w.findAll('.xq-dropdown-item')[2].trigger('click')
    await flush(10)
    expect(w.emitted('command')).toBeUndefined()
    expect(w.find('.xq-dropdown__popper').exists()).toBe(true)
  })

  it('容器 disabled 时点击不展开', async () => {
    const w = mountDropdown({ disabled: true })
    await openMenu(w)
    expect(w.find('.xq-dropdown__popper').exists()).toBe(false)
    expect(w.emitted('visible-change')).toBeUndefined()
  })

  it('点击遮罩收起菜单', async () => {
    const w = mountDropdown()
    await openMenu(w)
    await w.find('.xq-dropdown__mask').trigger('click')
    await flush(10)
    expect(w.find('.xq-dropdown__popper').exists()).toBe(false)
  })

  it('button 模式渲染单个按钮并带展开箭头', () => {
    const w = mountDropdown({ button: true, type: 'primary' })
    expect(w.find('.xq-dropdown__button').exists()).toBe(true)
    expect(w.find('.xq-dropdown__button-text').text()).toContain('触发')
    expect(w.find('.xq-dropdown__caret').text()).toBe('▾')
  })

  it('split-button 左侧派发 click，右侧展开菜单', async () => {
    const w = mountDropdown({ splitButton: true })
    expect(w.find('.xq-dropdown__split').exists()).toBe(true)
    await w.find('.xq-dropdown__split-main').trigger('click')
    expect(w.emitted('click')).toHaveLength(1)
    expect(w.find('.xq-dropdown__popper').exists()).toBe(false)
    await w.find('.xq-dropdown__split-caret').trigger('click')
    await flush(40)
    expect(w.find('.xq-dropdown__popper').exists()).toBe(true)
    expect(w.find('.xq-dropdown__caret').text()).toBe('▴')
  })

  it('split-button 右侧展开区为正方形，文字与分隔线之间留间距', () => {
    const w = mountDropdown({ splitButton: true })
    // 默认 size 高 32px，外框 1px 边框内的内容区高 30px，展开区同宽即正方形
    expect(w.find('.xq-dropdown__split-caret').attributes('style')).toContain('width: 30px')
    expect(w.find('.xq-dropdown__split-main').attributes('style')).toContain('padding-right: 10px')
    // 展开区内的箭头靠 flex 居中，必须去掉单按钮模式下用于拉开文字与箭头的 6px 左边距
    const caretText = w.find('.xq-dropdown__split-caret').find('.xq-dropdown__caret')
    expect(caretText.attributes('style')).toContain('margin-left: 0px')
  })

  it('尖角为双层实心三角：外层描边 + 内层面板底色，底部展开时朝上', async () => {
    const w = mountDropdown()
    await openMenu(w)
    const arrow = w.find('.xq-dropdown__arrow')
    expect(classesOf(arrow.element)).toContain('xq-dropdown__arrow--up')
    expect(arrow.attributes('style')).toContain('left:')
    const edge = w.find('.xq-dropdown__arrow-edge').attributes('style') ?? ''
    const fill = w.find('.xq-dropdown__arrow-fill').attributes('style') ?? ''
    // 朝上的三角靠 border-bottom 撑出，外层比内层高 1px 形成描边
    expect(edge).toContain('border-bottom-width: 7px')
    expect(fill).toContain('border-bottom-width: 6px')
    expect(fill).toContain('var(--xq-bg-color-white')
  })

  it('top 方向空间不足时自动翻转为 bottom', async () => {
    const w = mountDropdown({ placement: 'top-start' })
    await openMenu(w)
    const popper = w.find('.xq-dropdown__popper')
    expect(classesOf(popper.element)).toContain('xq-dropdown__popper--bottom')
    expect(popper.attributes('style')).toContain('top:')
  })

  it('effect=dark 时浮层与箭头切换深色', async () => {
    const w = mountDropdown({ effect: 'dark' })
    await openMenu(w)
    expect(classesOf(w.find('.xq-dropdown__panel').element)).toContain('xq-dropdown__panel--dark')
    // 尖角用外层描边三角 + 内层底色三角拼接，深色主题下内层填充为 #303133（序列化为 rgb）
    expect(w.find('.xq-dropdown__arrow-fill').attributes('style')).toContain('rgb(48, 49, 51)')
  })

  it('show-arrow=false 不渲染箭头', async () => {
    const w = mountDropdown({ showArrow: false })
    await openMenu(w)
    expect(w.find('.xq-dropdown__arrow').exists()).toBe(false)
  })

  it('max-height 限制滚动区高度并在内部滚动', async () => {
    const items = Array.from({ length: 12 }, (_, i) => `<xq-dropdown-item command="${i}">选项 ${i}</xq-dropdown-item>`).join('')
    const w = mountDropdown(
      { maxHeight: 160 },
      { dropdown: `<xq-dropdown-menu>${items}</xq-dropdown-menu>` },
    )
    await openMenu(w)
    const style = w.find('.xq-dropdown__scroll').attributes('style') ?? ''
    expect(style).toContain('height: 160px')
  })

  it('菜单项支持 icon / divided / 尺寸与暗色类名', async () => {
    const w = mountDropdown(
      {},
      {
        dropdown: `
					<xq-dropdown-menu custom-class="menu-extra">
						<xq-dropdown-item command="i" icon="plus">新增</xq-dropdown-item>
						<xq-dropdown-item command="d" divided>删除</xq-dropdown-item>
					</xq-dropdown-menu>
				`,
      },
    )
    await openMenu(w)
    expect(w.find('.xq-dropdown-item__icon').exists()).toBe(true)
    expect(classesOf(w.findAll('.xq-dropdown-item')[1].element)).toContain('xq-dropdown-item--divided')
    expect(classesOf(w.find('.xq-dropdown-menu').element)).toContain('menu-extra')
  })

  it('trigger=contextmenu 点击不展开、长按展开', async () => {
    const w = mountDropdown({ trigger: 'contextmenu' })
    await w.find('.xq-dropdown__trigger').trigger('click')
    await flush(20)
    expect(w.find('.xq-dropdown__popper').exists()).toBe(false)
    await w.find('.xq-dropdown__trigger').trigger('longpress')
    await flush(40)
    expect(w.find('.xq-dropdown__popper').exists()).toBe(true)
  })

  it('ref 暴露 handleOpen / handleClose', async () => {
    const w = mountDropdown()
    w.vm.handleOpen()
    await flush(40)
    expect(w.find('.xq-dropdown__popper').exists()).toBe(true)
    w.vm.handleClose()
    await flush(10)
    expect(w.find('.xq-dropdown__popper').exists()).toBe(false)
  })

  it('再次点击触发元素收起菜单', async () => {
    const w = mountDropdown({ trigger: 'click' })
    await openMenu(w)
    await w.find('.xq-dropdown__trigger').trigger('click')
    await flush(10)
    expect(w.find('.xq-dropdown__popper').exists()).toBe(false)
  })
})

describe('xq-dropdown-menu', () => {
  it('渲染默认插槽并支持 customClass', () => {
    const w = mountXq(XqDropdownMenu, {
      props: { customClass: 'my-menu' },
      slots: { default: '<view class="menu-child">内容</view>' },
    })
    expect(classesOf(w.find('.xq-dropdown-menu').element)).toContain('my-menu')
    expect(w.find('.menu-child').exists()).toBe(true)
  })
})
