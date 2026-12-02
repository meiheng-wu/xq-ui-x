import { describe, it, expect } from 'vitest'
import { mountXq, classesOf, flush } from '../helpers'
import XqCollapse from '../../uni_modules/xq-ui/components/xq-collapse/xq-collapse.uvue'
import XqCollapseItem from '../../uni_modules/xq-ui/components/xq-collapse-item/xq-collapse-item.uvue'

/** 容器 + 3 个面板的宿主组件 */
const Host = {
  components: { XqCollapse, XqCollapseItem },
  props: {
    modelValue: { type: Array, default: null },
    accordion: { type: Boolean, default: false },
    arrow: { type: Boolean, default: true },
    iconPosition: { type: String, default: 'right' },
  },
  emits: ['update:modelValue', 'change'],
  template: `<xq-collapse :model-value="modelValue" :accordion="accordion" :arrow="arrow" :expand-icon-position="iconPosition"
               @update:model-value="(v) => $emit('update:modelValue', v)"
               @change="(v) => $emit('change', v)">
               <xq-collapse-item title="面板一" name="a" />
               <xq-collapse-item title="面板二" name="b" />
               <xq-collapse-item title="面板三" name="c" />
             </xq-collapse>`,
}

const mountHost = (options = {}) => mountXq(Host as any, options)

describe('xq-collapse 状态机', () => {
  it('未传 modelValue 时初始全部收起，点击展开', async () => {
    const w = mountHost()
    await flush()
    expect(w.findAll('.xq-collapse-item__head').length).toBe(3)
    // body 高度为 0 表示未展开
    expect(w.findAll('.xq-collapse-item__body')[0].attributes('style')).toContain('height: 0')
    await w.findAll('.xq-collapse-item__head')[0].trigger('click')
    await flush()
    expect(w.findAll('.xq-collapse-item__body')[0].attributes('style')).not.toContain('height: 0')
    w.unmount()
  })

  it('点击派发 update:modelValue 与 change', async () => {
    const w = mountHost()
    await flush()
    await w.findAll('.xq-collapse-item__head')[1].trigger('click')
    await flush()
    expect(w.emitted('update:modelValue')?.[0]).toEqual([['b']])
    expect(w.emitted('change')?.[0]).toEqual([['b']])
    w.unmount()
  })

  it('非手风琴：再次点击收起，集合取反', async () => {
    const w = mountHost({ props: { modelValue: ['a', 'b'] } })
    await flush()
    await w.findAll('.xq-collapse-item__head')[0].trigger('click')
    await flush()
    expect(w.emitted('update:modelValue')?.[0]).toEqual([['b']])
    await w.findAll('.xq-collapse-item__head')[2].trigger('click')
    await flush()
    expect(w.emitted('update:modelValue')?.[1]).toEqual([['b', 'c']])
    w.unmount()
  })

  it('手风琴：同时只展开一个，再点收起为空', async () => {
    const w = mountHost({ props: { accordion: true, modelValue: ['a'] } })
    await flush()
    await w.findAll('.xq-collapse-item__head')[1].trigger('click')
    await flush()
    expect(w.emitted('update:modelValue')?.[0]).toEqual([['b']])
    await w.findAll('.xq-collapse-item__head')[1].trigger('click')
    await flush()
    expect(w.emitted('update:modelValue')?.[1]).toEqual([[]])
    w.unmount()
  })

  it('外部 modelValue 变化同步展开状态', async () => {
    const w = mountHost({ props: { modelValue: [] } })
    await flush()
    await w.setProps({ modelValue: ['c'] })
    await flush()
    // 面板 c 的内容高度已展开（jsdom 中 getRect 桩返回高度 40 → '40px'）
    expect(w.findAll('.xq-collapse-item__body')[2].attributes('style')).toContain('height: 40px')
    w.unmount()
  })

  it('open 属性挂载时初始展开（未受控）', async () => {
    const HostOpen = {
      components: { XqCollapse, XqCollapseItem },
      template: `<xq-collapse>
                 <xq-collapse-item title="A" name="a" />
                 <xq-collapse-item title="B" name="b" open />
               </xq-collapse>`,
    }
    const w = mountXq(HostOpen as any)
    await flush()
    expect(w.findAll('.xq-collapse-item__body')[1].attributes('style')).not.toContain('height: 0')
    expect(w.findAll('.xq-collapse-item__body')[0].attributes('style')).toContain('height: 0')
    w.unmount()
  })

  it('手风琴下多个 open 只有第一个生效', async () => {
    const HostOpen = {
      components: { XqCollapse, XqCollapseItem },
      template: `<xq-collapse accordion>
                 <xq-collapse-item title="A" name="a" open />
                 <xq-collapse-item title="B" name="b" open />
               </xq-collapse>`,
    }
    const w = mountXq(HostOpen as any)
    await flush()
    // applyInitialOpen 依次并入，容器裁决在切换时才做，挂载时以登记顺序为准（首个保留）
    const styles = w.findAll('.xq-collapse-item__body').map((n) => n.attributes('style') ?? '')
    expect(styles.filter((s) => !s.includes('height: 0')).length).toBe(1)
    w.unmount()
  })
})

describe('xq-collapse 禁用与 name', () => {
  it('disabled 面板点击不切换、不派发事件', async () => {
    const HostDisabled = {
      components: { XqCollapse, XqCollapseItem },
      template: `<xq-collapse>
                 <xq-collapse-item title="A" name="a" />
                 <xq-collapse-item title="锁定" name="lock" disabled />
               </xq-collapse>`,
    }
    const w = mountXq(HostDisabled as any)
    await flush()
    await w.findAll('.xq-collapse-item__head')[1].trigger('click')
    await flush()
    expect(w.emitted('update:modelValue')).toBeUndefined()
    expect(w.findAll('.xq-collapse-item__body')[1].attributes('style')).toContain('height: 0')
    w.unmount()
  })

  it('disabled 标题置灰且按压态关闭', async () => {
    const HostDisabled = {
      components: { XqCollapse, XqCollapseItem },
      template: `<xq-collapse>
                 <xq-collapse-item title="锁定" name="lock" disabled />
               </xq-collapse>`,
    }
    const w = mountXq(HostDisabled as any)
    await flush()
    expect(classesOf(w.find('.xq-collapse-item__title').element)).toContain('xq-collapse-item__title--disabled')
    const head = w.find('.xq-collapse-item__head')
    expect(head.attributes('hover-class')).toBe('none')
    w.unmount()
  })

  it('name 不传时按挂载顺序自动编号', async () => {
    const HostNoName = {
      components: { XqCollapse, XqCollapseItem },
      emits: ['update:modelValue'],
      template: `<xq-collapse @update:model-value="(v) => $emit('update:modelValue', v)">
                 <xq-collapse-item title="A" />
                 <xq-collapse-item title="B" />
               </xq-collapse>`,
    }
    const w = mountXq(HostNoName as any)
    await flush()
    await w.findAll('.xq-collapse-item__head')[1].trigger('click')
    await flush()
    expect(w.emitted('update:modelValue')?.[0]).toEqual([[1]])
    w.unmount()
  })

  it('index 优先级低于 name，高于顺序编号', async () => {
    const HostIndex = {
      components: { XqCollapse, XqCollapseItem },
      emits: ['update:modelValue'],
      template: `<xq-collapse @update:model-value="(v) => $emit('update:modelValue', v)">
                 <xq-collapse-item title="A" name="a" />
                 <xq-collapse-item title="B" :index="7" />
               </xq-collapse>`,
    }
    const w = mountXq(HostIndex as any)
    await flush()
    await w.findAll('.xq-collapse-item__head')[1].trigger('click')
    await flush()
    expect(w.emitted('update:modelValue')?.[0]).toEqual([[7]])
    w.unmount()
  })
})

describe('xq-collapse 图标与样式下发', () => {
  it('arrow=false 不渲染箭头；展开标题叠加 activeStyle', async () => {
    const HostArrow = {
      components: { XqCollapse, XqCollapseItem },
      props: { arrow: { type: Boolean, default: true } },
      template: `<xq-collapse :arrow="arrow">
                 <xq-collapse-item title="A" name="a" :active-style="{ color: '#2979ff' }" />
                 <xq-collapse-item title="B" name="b" />
               </xq-collapse>`,
    }
    const w = mountXq(HostArrow as any, { props: { arrow: false } })
    await flush()
    expect(w.find('.xq-collapse-item__arrow-box').exists()).toBe(false)
    await w.findAll('.xq-collapse-item__head')[0].trigger('click')
    await flush()
    // jsdom 会把颜色序列化为 rgb 格式（#2979ff → rgb(41, 121, 255)）
    expect(w.findAll('.xq-collapse-item__head')[0].attributes('style')).toContain('rgb(41, 121, 255)')
    w.unmount()
  })

  it('icon 属性替换内置箭头', async () => {
    const HostIcon = {
      components: { XqCollapse, XqCollapseItem },
      template: `<xq-collapse>
                 <xq-collapse-item title="A" name="a" icon="plus" />
               </xq-collapse>`,
    }
    const w = mountXq(HostIcon as any)
    await flush()
    // 自定义图标渲染在图标区内（含旋转过渡类），展开时叠加 --open 旋转 180°
    const icon = w.find('.xq-collapse-item__arrow-inner')
    expect(icon.exists()).toBe(true)
    expect(icon.classes()).not.toContain('xq-collapse-item__arrow-inner--open')
    await w.findAll('.xq-collapse-item__head')[0].trigger('click')
    await flush()
    expect(icon.classes()).toContain('xq-collapse-item__arrow-inner--open')
    w.unmount()
  })

  it('expand-icon-position=left 时箭头在标题前', async () => {
    const w = mountHost({ props: { iconPosition: 'left' } })
    await flush()
    const head = w.findAll('.xq-collapse-item__head')[0]
    const first = head.element.children[0]
    expect(classesOf(first as HTMLElement)).toContain('xq-collapse-item__arrow-box--left')
    w.unmount()
  })

  it('expand-icon-position 动态切换实时生效（left ↔ right）', async () => {
    const w = mountHost({ props: { iconPosition: 'left' } })
    await flush()
    const head = () => w.findAll('.xq-collapse-item__head')[0]
    expect(classesOf(head().element.children[0] as HTMLElement)).toContain('xq-collapse-item__arrow-box--left')
    await w.setProps({ iconPosition: 'right' })
    await flush()
    // 切到 right：图标区移到末尾且带 --right 修饰类
    const last = head().element.children[head().element.children.length - 1]
    expect(classesOf(last as HTMLElement)).toContain('xq-collapse-item__arrow-box--right')
    w.unmount()
  })

  it('容器下发 headStyle / bodyStyle / itemStyle', async () => {
    const HostStyle = {
      components: { XqCollapse, XqCollapseItem },
      template: `<xq-collapse :head-style="{ 'background-color': '#f8f9fb' }"
                 :body-style="{ 'padding-left': '12px' }"
                 :item-style="{ 'margin-bottom': '8px' }">
                 <xq-collapse-item title="A" name="a" open />
               </xq-collapse>`,
    }
    const w = mountXq(HostStyle as any)
    await flush()
    expect(w.find('.xq-collapse-item__head').attributes('style')).toContain('rgb(248, 249, 251)')
    expect(w.find('.xq-collapse-item__content').attributes('style')).toContain('padding-left: 12px')
    expect(w.find('.xq-collapse-item').attributes('style')).toContain('margin-bottom: 8px')
    w.unmount()
  })

  it('arrow-color 支持主题色名解析', async () => {
    const HostColor = {
      components: { XqCollapse, XqCollapseItem },
      template: `<xq-collapse arrow-color="primary">
                 <xq-collapse-item title="A" name="a" />
               </xq-collapse>`,
    }
    const w = mountXq(HostColor as any)
    await flush()
    expect(w.find('.xq-icon').attributes('style')).toContain('--xq-color-primary')
    w.unmount()
  })

  it('border=false 去掉外边框类', () => {
    const HostBorder = {
      components: { XqCollapse, XqCollapseItem },
      props: { border: { type: Boolean, default: true } },
      template: `<xq-collapse :border="border"><xq-collapse-item title="A" name="a" /></xq-collapse>`,
    }
    const w = mountXq(HostBorder as any, { props: { border: false } })
    expect(classesOf(w.find('.xq-collapse').element)).not.toContain('xq-collapse--border')
    w.unmount()
  })
})

describe('xq-collapse 插槽与 before-change', () => {
  it('title 插槽替换标题文字，箭头仍显示', async () => {
    const HostSlot = {
      components: { XqCollapse, XqCollapseItem },
      template: `<xq-collapse>
                 <xq-collapse-item title="prop-title" name="a">
                   <template #title><text class="my-title">插槽标题</text></template>
                 </xq-collapse-item>
               </xq-collapse>`,
    }
    const w = mountXq(HostSlot as any)
    await flush()
    expect(w.find('.my-title').text()).toBe('插槽标题')
    expect(w.find('.xq-collapse-item__title').exists()).toBe(false)
    expect(w.find('.xq-collapse-item__arrow-box').exists()).toBe(true)
    w.unmount()
  })

  it('title-all 插槽接管整个头部（无箭头）', async () => {
    const HostSlot = {
      components: { XqCollapse, XqCollapseItem },
      template: `<xq-collapse>
                 <xq-collapse-item title="x" name="a">
                   <template #title-all><text class="my-head">整个头部</text></template>
                 </xq-collapse-item>
               </xq-collapse>`,
    }
    const w = mountXq(HostSlot as any)
    await flush()
    expect(w.find('.my-head').exists()).toBe(true)
    expect(w.find('.xq-collapse-item__arrow-box').exists()).toBe(false)
    w.unmount()
  })

  it('icon 插槽替换箭头', async () => {
    const HostSlot = {
      components: { XqCollapse, XqCollapseItem },
      template: `<xq-collapse>
                 <xq-collapse-item title="x" name="a">
                   <template #icon><text class="my-icon">★</text></template>
                 </xq-collapse-item>
               </xq-collapse>`,
    }
    const w = mountXq(HostSlot as any)
    await flush()
    expect(w.find('.my-icon').exists()).toBe(true)
    expect(w.find('.xq-collapse-item__arrow-inner').exists()).toBe(false)
    w.unmount()
  })

  it('before-change 返回 false 阻止切换', async () => {
    const HostGuard = {
      components: { XqCollapse, XqCollapseItem },
      props: { result: { type: Boolean, default: true } },
      template: `<xq-collapse :before-change="() => result">
                 <xq-collapse-item title="A" name="a" />
               </xq-collapse>`,
    }
    const w = mountXq(HostGuard as any, { props: { result: false } })
    await flush()
    await w.findAll('.xq-collapse-item__head')[0].trigger('click')
    await flush()
    expect(w.emitted('update:modelValue')).toBeUndefined()
    w.unmount()
  })

  it('before-change Promise.reject 阻止切换', async () => {
    const HostGuard = {
      components: { XqCollapse, XqCollapseItem },
      template: `<xq-collapse :before-change="() => Promise.reject(new Error('no'))">
                 <xq-collapse-item title="A" name="a" />
               </xq-collapse>`,
    }
    const w = mountXq(HostGuard as any)
    await flush()
    await w.findAll('.xq-collapse-item__head')[0].trigger('click')
    await flush(20)
    expect(w.emitted('update:modelValue')).toBeUndefined()
    w.unmount()
  })

  it('面板项 change 回传 index / name / show', async () => {
    const HostItemChange = {
      components: { XqCollapse, XqCollapseItem },
      emits: ['item-change'],
      template: `<xq-collapse>
                 <xq-collapse-item title="A" name="a" :index="0" @change="(v) => $emit('item-change', v)" />
               </xq-collapse>`,
    }
    const w = mountXq(HostItemChange as any)
    await flush()
    await w.findAll('.xq-collapse-item__head')[0].trigger('click')
    await flush()
    expect(w.emitted('item-change')?.[0]).toEqual([{ index: 0, name: 'a', show: true }])
    w.unmount()
  })

  it('面板项内容走 default 插槽', async () => {
    const HostSlot = {
      components: { XqCollapse, XqCollapseItem },
      template: `<xq-collapse>
                 <xq-collapse-item title="A" name="a"><text class="my-body">内容</text></xq-collapse-item>
               </xq-collapse>`,
    }
    const w = mountXq(HostSlot as any)
    await flush()
    expect(w.find('.my-body').text()).toBe('内容')
    w.unmount()
  })

  it('customClass / customStyle 合并到面板根节点', () => {
    const w = mountXq(XqCollapseItem as any, { props: { title: 'A', customClass: 'my-item', customStyle: 'padding: 4px;' } })
    expect(classesOf(w.element)).toContain('my-item')
    expect(w.attributes('style')).toContain('padding: 4px')
    w.unmount()
  })
})
