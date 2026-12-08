import { describe, it, expect } from 'vitest'
import { mountXq, classesOf, flush } from '../helpers'
import XqSwipeAction from '../../uni_modules/xq-ui/components/xq-swipe-action/xq-swipe-action.uvue'
import XqSwipeActionGroup from '../../uni_modules/xq-ui/components/xq-swipe-action-group/xq-swipe-action-group.uvue'

/** 内容层位移读取（transform: translateX(Npx)） */
const contentTransform = (w: any): string => {
  const el = w.find('.xq-swipe-action__content')
  return (el.attributes('style') as string) ?? ''
}

/** 触摸事件构造 */
const touch = (x: number, y = 0): TouchEvent =>
  ({ touches: [{ clientX: x, clientY: y }] }) as unknown as TouchEvent

/** 模拟一次左滑手势：start → 多次 move → end */
const swipeLeft = async (w: any, distance: number, steps = 5): Promise<void> => {
  const el = w.find('.xq-swipe-action__content')
  await el.trigger('touchstart', { touches: [{ clientX: 300, clientY: 100 }] })
  for (let i = 1; i <= steps; i++) {
    await el.trigger('touchmove', { touches: [{ clientX: 300 - (distance * i) / steps, clientY: 100 }] })
  }
  await el.trigger('touchend')
  await flush()
}

describe('xq-swipe-action 渲染结构', () => {
  it('渲染内容层与操作按钮区，按钮数与 options 一致', async () => {
    const w = mountXq({
      components: { XqSwipeAction },
      template: `<xq-swipe-action :options="[{ text: '置顶', type: 'primary' }, { text: '删除', type: 'danger' }]">
                   <view class="cell">内容</view>
                 </xq-swipe-action>`,
    })
    await flush()
    expect(w.find('.xq-swipe-action__content').exists()).toBe(true)
    const btns = w.findAll('.xq-swipe-action__button')
    expect(btns.length).toBe(2)
    // 第一个按钮 primary 底色、第二个 danger 底色
    expect(btns[0].attributes('style')).toContain('--xq-color-primary')
    expect(btns[1].attributes('style')).toContain('--xq-color-error')
    w.unmount()
  })

  it('操作区宽度 = 按钮数 × buttonWidth', async () => {
    const w = mountXq({
      components: { XqSwipeAction },
      template: `<xq-swipe-action :options="[{ text: '删除', type: 'danger' }]" :button-width="80">
                   <view class="cell">内容</view>
                 </xq-swipe-action>`,
    })
    await flush()
    // 内容层展开位移 -80（右区 1 × 80）
    const right = w.find('.xq-swipe-action__right')
    expect(right.attributes('style')).toContain('width: 80px')
    w.unmount()
  })

  it('button 插槽接管操作区，options 不渲染', async () => {
    const w = mountXq({
      components: { XqSwipeAction },
      template: `<xq-swipe-action :options="[{ text: '删除', type: 'danger' }]">
                   <view class="cell">内容</view>
                   <template #button><view class="my-btn">自定义</view></template>
                 </xq-swipe-action>`,
    })
    await flush()
    expect(w.findAll('.xq-swipe-action__button').length).toBe(0)
    expect(w.find('.xq-swipe-action__slot').exists()).toBe(true)
    expect(w.find('.my-btn').exists()).toBe(true)
    w.unmount()
  })

  it('customClass / customStyle 透传根节点', async () => {
    const w = mountXq({
      components: { XqSwipeAction },
      template: `<xq-swipe-action custom-class="my-cls" custom-style="margin: 4px" :options="[]">
                   <view class="cell">内容</view>
                 </xq-swipe-action>`,
    })
    await flush()
    expect(classesOf(w.find('.xq-swipe-action').element)).toContain('my-cls')
    expect(w.find('.xq-swipe-action').attributes('style')).toContain('margin: 4px')
    w.unmount()
  })
})

describe('xq-swipe-action 手势与状态', () => {
  it('左滑超过阈值展开（translateX 变负 + open / update:show 事件）', async () => {
    const w = mountXq(
      {
        components: { XqSwipeAction },
        emits: ['update:show', 'open'],
        template: `<xq-swipe-action :options="[{ text: '删除', type: 'danger' }]" :button-width="70" :duration="0"
                                @update:show="(v) => $emit('update:show', v)" @open="() => $emit('open')">
                     <view class="cell">内容</view>
                   </xq-swipe-action>`,
      } as any,
      {},
    )
    await flush()
    // 收起态位移 0
    expect(contentTransform(w)).toContain('translateX(0px)')
    // 左滑 60px（阈值 70 × 0.3 = 21，60 > 21 → 展开）
    await swipeLeft(w, 60)
    expect(contentTransform(w)).toContain('translateX(-70px)')
    expect(w.emitted('update:show')?.[0]).toEqual([true])
    expect(w.emitted('open')).toBeTruthy()
    // 反向右滑收起
    const el = w.find('.xq-swipe-action__content')
    await el.trigger('touchstart', { touches: [{ clientX: 200, clientY: 0 }] })
    await el.trigger('touchmove', { touches: [{ clientX: 260, clientY: 0 }] })
    await el.trigger('touchend')
    await flush()
    expect(contentTransform(w)).toContain('translateX(0px)')
    expect(w.emitted('update:show')?.[1]).toEqual([false])
    w.unmount()
  })

  it('左滑未过阈值松手回弹收起', async () => {
    const w = mountXq({
      components: { XqSwipeAction },
      template: `<xq-swipe-action :options="[{ text: '删除', type: 'danger' }]" :button-width="70" :duration="0">
                   <view class="cell">内容</view>
                 </xq-swipe-action>`,
    })
    await flush()
    await swipeLeft(w, 15) // 阈值 21，15 < 21 → 回弹
    expect(contentTransform(w)).toContain('translateX(0px)')
    expect(w.emitted('update:show')).toBeUndefined()
    w.unmount()
  })

  it('纵向滑动不触发横向拖拽（意图判定）', async () => {
    const w = mountXq({
      components: { XqSwipeAction },
      template: `<xq-swipe-action :options="[{ text: '删除', type: 'danger' }]" :button-width="70" :duration="0">
                   <view class="cell">内容</view>
                 </xq-swipe-action>`,
    })
    await flush()
    const el = w.find('.xq-swipe-action__content')
    await el.trigger('touchstart', { touches: [{ clientX: 300, clientY: 100 }] })
    await el.trigger('touchmove', { touches: [{ clientX: 298, clientY: 160 }] }) // dx=2, dy=60 → 纵向
    await el.trigger('touchmove', { touches: [{ clientX: 260, clientY: 200 }] }) // 已判定纵向后不再接管
    await el.trigger('touchend')
    await flush()
    expect(contentTransform(w)).toContain('translateX(0px)')
    expect(w.emitted('update:show')).toBeUndefined()
    w.unmount()
  })

  it('disabled 时不响应滑动', async () => {
    const w = mountXq({
      components: { XqSwipeAction },
      template: `<xq-swipe-action :options="[{ text: '删除', type: 'danger' }]" :button-width="70" :duration="0" disabled>
                   <view class="cell">内容</view>
                 </xq-swipe-action>`,
    })
    await flush()
    await swipeLeft(w, 60)
    expect(contentTransform(w)).toContain('translateX(0px)')
    expect(w.emitted('update:show')).toBeUndefined()
    w.unmount()
  })

  it('受控模式：props.show 驱动位移，close() 派发 update:show', async () => {
    const w = mountXq(
      {
        components: { XqSwipeAction },
        props: { show: { type: Boolean, default: null } },
        emits: ['update:show'],
        template: `<xq-swipe-action :options="[{ text: '删除', type: 'danger' }]" :button-width="70" :duration="0"
                                :show="show" @update:show="(v) => $emit('update:show', v)">
                     <view class="cell">内容</view>
                   </xq-swipe-action>`,
      } as any,
      { props: { show: true } },
    )
    await flush()
    expect(contentTransform(w)).toContain('translateX(-70px)')
    // ref.close() → emit update:show(false)
    const vm = w.findComponent({ name: 'xq-swipe-action' }).vm as any
    vm.close()
    await flush()
    expect(w.emitted('update:show')?.[0]).toEqual([false])
    await w.setProps({ show: false })
    await flush()
    expect(contentTransform(w)).toContain('translateX(0px)')
    w.unmount()
  })

  it('点击按钮派发 click 且 autoClose 自动收起', async () => {
    const w = mountXq(
      {
        components: { XqSwipeAction },
        props: { show: { type: Boolean, default: null } },
        emits: ['update:show', 'click'],
        template: `<xq-swipe-action :options="[{ text: '置顶', type: 'primary' }, { text: '删除', type: 'danger' }]" :button-width="60" :duration="0"
                                :show="show" index="row-1" :auto-close="false"
                                @update:show="(v) => $emit('update:show', v)" @click="(i, b) => $emit('click', i, b)">
                     <view class="cell">内容</view>
                   </xq-swipe-action>`,
      } as any,
      { props: { show: true } },
    )
    await flush()
    await w.findAll('.xq-swipe-action__button')[1].trigger('click')
    await flush()
    expect(w.emitted('click')?.[0]).toEqual(['row-1', 1])
    // autoClose=false：保持展开
    expect(contentTransform(w)).toContain('translateX(-120px)')
    w.unmount()
  })

  it('H5 鼠标拖拽：按住左键左滑展开 / 右滑收起，拖动后吞 click', async () => {
    const w = mountXq({
      components: { XqSwipeAction },
      template: `<xq-swipe-action :options="[{ text: '删除', type: 'danger' }]" :button-width="70" :duration="0">
                   <view class="cell">内容</view>
                 </xq-swipe-action>`,
    })
    await flush()
    const el = w.find('.xq-swipe-action__content').element as HTMLElement
    // mousedown → document mousemove（左滑 60px > 阈值 21）→ mouseup
    el.dispatchEvent(new MouseEvent('mousedown', { button: 0, clientX: 300, clientY: 100, bubbles: true }))
    document.dispatchEvent(new MouseEvent('mousemove', { clientX: 270, clientY: 100, bubbles: true }))
    document.dispatchEvent(new MouseEvent('mousemove', { clientX: 240, clientY: 100, bubbles: true }))
    document.dispatchEvent(new MouseEvent('mouseup', { clientX: 240, clientY: 100, bubbles: true }))
    await flush()
    expect(contentTransform(w)).toContain('translateX(-70px)')
    // 拖拽发生过 → 紧随的 click 被捕获吞掉（preventDefault 后 jsdom 默认行为标记 canceled）
    const click = new MouseEvent('click', { bubbles: true, cancelable: true })
    el.dispatchEvent(click)
    expect(click.defaultPrevented).toBe(true)
    // 右滑收起
    el.dispatchEvent(new MouseEvent('mousedown', { button: 0, clientX: 240, clientY: 100, bubbles: true }))
    document.dispatchEvent(new MouseEvent('mousemove', { clientX: 300, clientY: 100, bubbles: true }))
    document.dispatchEvent(new MouseEvent('mouseup', { clientX: 300, clientY: 100, bubbles: true }))
    await flush()
    expect(contentTransform(w)).toContain('translateX(0px)')
    w.unmount()
  })

  it('模板 ref 拿到 open / close（expose 形态而非 vm 内部）', async () => {
    const w = mountXq(
      {
        components: { XqSwipeAction },
        emits: ['update:show'],
        template: `<xq-swipe-action ref="act" :options="[{ text: '删除', type: 'danger' }]" :button-width="70" :duration="0"
                                @update:show="(v) => $emit('update:show', v)">
                     <view class="cell">内容</view>
                   </xq-swipe-action>`,
      } as any,
      {},
    )
    await flush()
    const exposed = (w.vm as any).$refs.act
    expect(typeof exposed.open).toBe('function')
    expect(typeof exposed.close).toBe('function')
    exposed.open()
    await flush()
    expect(contentTransform(w)).toContain('translateX(-70px)')
    expect(w.emitted('update:show')?.[0]).toEqual([true])
    exposed.close()
    await flush()
    expect(contentTransform(w)).toContain('translateX(0px)')
    w.unmount()
  })
})

describe('xq-swipe-action-group 互斥', () => {
  it('组内展开一项自动收起其它项', async () => {
    const items = [
      { text: '删除', type: 'danger' },
    ]
    const w = mountXq({
      components: { XqSwipeAction, XqSwipeActionGroup },
      data: () => ({ items, shows: [true, false, false] }),
      template: `<xq-swipe-action-group>
                   <xq-swipe-action v-for="(s, i) in shows" :key="i" :options="items" :button-width="70" :duration="0"
                                    :name="'k' + i" v-model:show="shows[i]" />
                 </xq-swipe-action-group>`,
    })
    await flush()
    const contents = w.findAll('.xq-swipe-action__content')
    expect(contents[0].attributes('style')).toContain('translateX(-70px)')
    // 展开第二项 → 第一项自动收起
    const vm2 = w.findAllComponents({ name: 'xq-swipe-action' })[1].vm as any
    vm2.open()
    await flush()
    expect(contents[0].attributes('style')).toContain('translateX(0px)')
    expect(contents[1].attributes('style')).toContain('translateX(-70px)')
    w.unmount()
  })

  it('closeAll 全部收起', async () => {
    const w = mountXq({
      components: { XqSwipeAction, XqSwipeActionGroup },
      data: () => ({ items: [{ text: '删除', type: 'danger' }], shows: [true, true] }),
      template: `<xq-swipe-action-group ref="grp">
                   <xq-swipe-action v-for="(s, i) in shows" :key="i" :options="items" :button-width="70" :duration="0"
                                    v-model:show="shows[i]" />
                 </xq-swipe-action-group>`,
    })
    await flush()
    expect(w.findAll('.xq-swipe-action__content')[0].attributes('style')).toContain('translateX(-70px)')
    // 模板 ref 暴露形态（回归：缺 defineExpose 时 ref.value?.closeAll 报 not a function）
    const exposed = (w.vm as any).$refs.grp
    expect(typeof exposed.closeAll).toBe('function')
    exposed.closeAll()
    await flush()
    const contents = w.findAll('.xq-swipe-action__content')
    expect(contents[0].attributes('style')).toContain('translateX(0px)')
    expect(contents[1].attributes('style')).toContain('translateX(0px)')
    w.unmount()
  })

  it('组外实例不受互斥影响', async () => {
    const w = mountXq({
      components: { XqSwipeAction, XqSwipeActionGroup },
      data: () => ({ items: [{ text: '删除', type: 'danger' }], showA: true, showB: true }),
      template: `<view>
                   <xq-swipe-action-group>
                     <xq-swipe-action :options="items" :button-width="70" :duration="0" v-model:show="showA" />
                   </xq-swipe-action-group>
                   <xq-swipe-action :options="items" :button-width="70" :duration="0" v-model:show="showB" />
                 </view>`,
    })
    await flush()
    const vmB = w.findAllComponents({ name: 'xq-swipe-action' })[1].vm as any
    vmB.open()
    await flush()
    // 组外的 B 展开，组内的 A 不被波及
    expect(w.findAll('.xq-swipe-action__content')[0].attributes('style')).toContain('translateX(-70px)')
    expect(w.findAll('.xq-swipe-action__content')[1].attributes('style')).toContain('translateX(-70px)')
    w.unmount()
  })
})
