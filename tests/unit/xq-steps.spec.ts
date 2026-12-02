import { describe, it, expect } from 'vitest'
import { mountXq, classesOf, flush } from '../helpers'
import XqSteps from '../../uni_modules/xq-ui/components/xq-steps/xq-steps.uvue'
import XqStep from '../../uni_modules/xq-ui/components/xq-step/xq-step.uvue'

/** 挂载容器 + 3 个子步骤的宿主 */
const Host = {
  components: { XqSteps, XqStep },
  props: {
    modelValue: { type: Number, default: 0 },
    mode: { type: String, default: 'number' },
    direction: { type: String, default: 'horizontal' },
    space: { type: [String, Number], default: '' },
    alignCenter: { type: Boolean, default: false },
    simple: { type: Boolean, default: false },
    processStatus: { type: String, default: 'process' },
    finishStatus: { type: String, default: 'finish' },
    activeColor: { type: String, default: '' },
    inactiveColor: { type: String, default: '' },
  },
  template: `<xq-steps :model-value="modelValue" :mode="mode" :direction="direction"
               :space="space" :align-center="alignCenter" :simple="simple"
               :process-status="processStatus" :finish-status="finishStatus"
               :active-color="activeColor" :inactive-color="inactiveColor"
               @update:model-value="(v) => $emit('update:modelValue', v)"
               @change="(i) => $emit('change', i)">
               <xq-step title="步骤一" description="描述一" />
               <xq-step title="步骤二" description="描述二" />
               <xq-step title="步骤三" description="描述三" />
             </xq-steps>`,
}

/** 等待子步骤 onMounted 注册索引 */
const mountHost = (options = {}) => mountXq(Host as any, options)

describe('xq-steps 状态机', () => {
  it('active=0：第一步 process，其余 wait', async () => {
    const w = mountHost({ props: { modelValue: 0 } })
    await flush()
    expect(w.findAll('.xq-step__head--process').length).toBe(1)
    expect(w.findAll('.xq-step__head--wait').length).toBe(2)
    w.unmount()
  })

  it('active=1：首步 finish，第二步 process，末步 wait', async () => {
    const w = mountHost({ props: { modelValue: 1 } })
    await flush()
    expect(w.findAll('.xq-step__head--finish').length).toBe(1)
    expect(w.findAll('.xq-step__head--process').length).toBe(1)
    expect(w.findAll('.xq-step__head--wait').length).toBe(1)
    w.unmount()
  })

  it('finish-status=success：完成步走 success 状态与色板', async () => {
    const w = mountHost({ props: { modelValue: 1, finishStatus: 'success' } })
    await flush()
    expect(w.findAll('.xq-step__head--success').length).toBe(1)
    expect(w.find('.xq-step__icon').attributes('style')).toContain('--xq-color-success')
    w.unmount()
  })

  it('process-status 可改为 error', async () => {
    const w = mountHost({ props: { modelValue: 1, processStatus: 'error' } })
    await flush()
    expect(w.findAll('.xq-step__head--error').length).toBe(1)
    // error 态显示叉，finish / wait 态显示数字
    expect(w.findAll('.xq-step__icon-inner').length).toBe(1)
    w.unmount()
  })

  it('step 的 status 属性覆盖推导（error 不随 active 变化）', async () => {
    const HostOverride = {
      components: { XqSteps, XqStep },
      props: { modelValue: { type: Number, default: 0 } },
      template: `<xq-steps :model-value="modelValue" mode="number">
                 <xq-step title="A" />
                 <xq-step title="B" />
                 <xq-step title="C" status="error" />
                 <xq-step title="D" />
               </xq-steps>`,
    }
    const w = mountXq(HostOverride as any, { props: { modelValue: 3 } })
    await flush()
    expect(w.findAll('.xq-step__head--error').length).toBe(1)
    expect(w.findAll('.xq-step__head--finish').length).toBe(2)
    expect(w.findAll('.xq-step__head--process').length).toBe(1)
    w.unmount()
  })
})

describe('xq-steps 模式与节点', () => {
  it('number 模式默认：finish / wait 态显示序号，success 态显示勾', async () => {
    const w = mountHost({ props: { modelValue: 1, finishStatus: 'success' } })
    await flush()
    // success 态显示勾（icon-inner），process / wait 态显示数字
    expect(w.findAll('.xq-step__icon-inner').length).toBe(1)
    const nums = w.findAll('.xq-step__num')
    expect(nums.length).toBe(2)
    expect(nums[0].text()).toBe('2')
    expect(nums[1].text()).toBe('3')
    w.unmount()
  })

  it('dot 模式：节点为小圆点且不带序号文字', async () => {
    const w = mountHost({ props: { modelValue: 1, mode: 'dot' } })
    await flush()
    expect(w.findAll('.xq-step__icon--dot').length).toBe(3)
    expect(w.find('.xq-step__num').exists()).toBe(false)
    w.unmount()
  })

  it('dot 模式连线着色：越过激活步的段为激活色', async () => {
    const w = mountHost({ props: { modelValue: 1, mode: 'dot' } })
    await flush()
    const lines = w.findAll('.xq-step__line')
    expect(lines.length).toBeGreaterThanOrEqual(2)
    expect(lines[0].attributes('style')).toContain('--xq-color-primary')
    expect(lines[2] ? lines[2].attributes('style') : lines[1].attributes('style')).toContain(
      '--xq-border-color, #dcdfe6',
    )
    w.unmount()
  })

  it('icon 属性替换数字（含完成步的状态图标）', async () => {
    const HostIcon = {
      components: { XqSteps, XqStep },
      template: `<xq-steps :model-value="1" mode="number">
                 <xq-step title="A" icon="edit" />
                 <xq-step title="B" icon="star" />
                 <xq-step title="C" />
               </xq-steps>`,
    }
    const w = mountXq(HostIcon as any)
    await flush()
    // icon 属性覆盖 icon-inner（含 finish 态）；无 icon 的步骤走数字
    expect(w.findAll('.xq-step__icon-inner').length).toBe(2)
    expect(w.find('.xq-step__num').exists()).toBe(true)
    w.unmount()
  })
})

describe('xq-steps 布局', () => {
  it('horizontal：子项横排，basis 按公式均分', async () => {
    const w = mountHost({ props: { modelValue: 1 } })
    await flush()
    expect(classesOf(w.find('.xq-step').element)).toContain('xq-step--horizontal')
    // 非末步：basis=100/(n-1)=50%，无 max-width（max-width 仅末步）
    expect(w.find('.xq-step').attributes('style')).toContain('flex-basis: 50%')
    expect(w.find('.xq-step').attributes('style')).not.toContain('max-width')
    w.unmount()
  })

  it('space=120：定宽且不收缩', async () => {
    const w = mountHost({ props: { modelValue: 1, space: 120 } })
    await flush()
    expect(w.find('.xq-step').attributes('style')).toContain('flex-basis: 120px')
    expect(w.find('.xq-step').attributes('style')).toContain('flex-shrink: 0')
    w.unmount()
  })

  it('space=25%：百分比原样透传', async () => {
    const w = mountHost({ props: { modelValue: 1, space: '25%' } })
    await flush()
    expect(w.find('.xq-step').attributes('style')).toContain('flex-basis: 25%')
    w.unmount()
  })

  it('align-center：子项追加居中类', async () => {
    const w = mountHost({ props: { modelValue: 1, alignCenter: true } })
    await flush()
    expect(classesOf(w.find('.xq-step').element)).toContain('xq-step--center')
    w.unmount()
  })

  it('simple：子项走 simple 布局并渲染箭头', async () => {
    const w = mountHost({ props: { modelValue: 1, simple: true } })
    await flush()
    expect(classesOf(w.find('.xq-step').element)).toContain('xq-step--simple')
    expect(w.findAll('.xq-step__arrow').length).toBe(2)
    expect(w.findAll('.xq-step__line').length).toBe(0)
    w.unmount()
  })

  it('simple：节点文字用状态色而非实底白字（process 序号可见）', async () => {
    const w = mountHost({ props: { modelValue: 0, simple: true } })
    await flush()
    const num = w.find('.xq-step__simple-num')
    expect(num.exists()).toBe(true)
    expect(num.attributes('style')).toContain('--xq-color-primary')
    // 无实底 / 描边圆圈
    expect(classesOf(w.find('.xq-step__icon').element)).not.toContain('xq-step__icon--solid')
    expect(classesOf(w.find('.xq-step__icon').element)).not.toContain('xq-step__icon--outline')
    w.unmount()
  })

  it('vertical：子项竖排，最后一步不画连接线', async () => {
    const w = mountHost({ props: { modelValue: 1, direction: 'vertical' } })
    await flush()
    expect(classesOf(w.find('.xq-step').element)).toContain('xq-step--vertical')
    const lines = w.findAll('.xq-step__line--vertical')
    expect(lines.length).toBe(2)
    w.unmount()
  })
})

describe('xq-steps 交互与插槽', () => {
  it('点击步骤派发 change 与 update:modelValue', async () => {
    const w = mountHost({ props: { modelValue: 0 } })
    await flush()
    const titles = w.findAll('.xq-step__title')
    await titles[2].trigger('click')
    await flush()
    expect(w.emitted('change')?.[0]).toEqual([2])
    expect(w.emitted('update:modelValue')?.[0]).toEqual([2])
    w.unmount()
  })

  it('点击当前激活步不派发事件', async () => {
    const w = mountHost({ props: { modelValue: 1 } })
    await flush()
    await w.findAll('.xq-step__title')[1].trigger('click')
    await flush()
    expect(w.emitted('change')).toBeUndefined()
    w.unmount()
  })

  it('title / description 属性渲染文本', async () => {
    const w = mountHost({ props: { modelValue: 0 } })
    await flush()
    const titles = w.findAll('.xq-step__title')
    expect(titles[0].text()).toBe('步骤一')
    expect(w.findAll('.xq-step__description')[0].text()).toBe('描述一')
    w.unmount()
  })

  it('title / description / icon 插槽可替换内容', async () => {
    const HostSlots = {
      components: { XqSteps, XqStep },
      template: `<xq-steps :model-value="0" mode="number">
                 <xq-step title="x">
                   <template #title><text class="my-title">标题覆盖</text></template>
                   <template #description><text class="my-desc">描述覆盖</text></template>
                   <template #icon><text class="my-icon">星</text></template>
                 </xq-step>
                 <xq-step title="y" />
                 <xq-step title="z" />
               </xq-steps>`,
    }
    const w = mountXq(HostSlots as any)
    await flush()
    expect(w.find('.my-title').text()).toBe('标题覆盖')
    expect(w.find('.my-desc').exists()).toBe(true)
    expect(w.find('.my-icon').exists()).toBe(true)
    w.unmount()
  })

  it('list 自动渲染：name/desc/icon/status 映射', async () => {
    const w = mountXq(XqSteps, {
      props: {
        modelValue: 1,
        list: [
          { name: '下单', desc: '10:00' },
          { name: '支付', desc: '10:05', icon: 'wallet' },
          { name: '发货', desc: '等待中', status: 'error' },
        ],
      },
    })
    await flush()
    const titles = w.findAll('.xq-step__title')
    expect(titles.length).toBe(3)
    expect(titles[0].text()).toBe('下单')
    expect(w.findAll('.xq-step__description')[0].text()).toBe('10:00')
    expect(w.findAll('.xq-step__head--error').length).toBe(1)
    w.unmount()
  })

  it('items/descriptions 旧 API 兼容', async () => {
    const w = mountXq(XqSteps, {
      props: { modelValue: 1, items: ['一', '二', '三'], descriptions: ['d1', '', 'd3'] },
    })
    await flush()
    const titles = w.findAll('.xq-step__title')
    expect(titles.length).toBe(3)
    expect(titles[2].text()).toBe('三')
    const descs = w.findAll('.xq-step__description')
    expect(descs.length).toBe(2)
    expect(descs[1].text()).toBe('d3')
    w.unmount()
  })

  it('customClass / customStyle 合并到根节点', () => {
    const w = mountXq(XqSteps, { props: { customClass: 'my-steps', customStyle: 'padding: 4px;' } })
    expect(classesOf(w.element)).toContain('my-steps')
    expect(w.attributes('style')).toContain('padding: 4px')
    w.unmount()
  })
})
