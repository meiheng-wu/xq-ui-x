import { describe, it, expect } from 'vitest'
import { mountXq, classesOf, flush } from '../helpers'
import XqCheckboxGroup from '../../uni_modules/xq-ui/components/xq-checkbox-group/xq-checkbox-group.uvue'
import XqCheckbox from '../../uni_modules/xq-ui/components/xq-checkbox/xq-checkbox.uvue'
import XqRadioGroup from '../../uni_modules/xq-ui/components/xq-radio-group/xq-radio-group.uvue'
import XqRadio from '../../uni_modules/xq-ui/components/xq-radio/xq-radio.uvue'

describe('xq-checkbox-group', () => {
  const Host = {
    components: { XqCheckboxGroup, XqCheckbox },
    props: { modelValue: { type: Array, default: () => [] }, min: Number, max: Number },
    template: `<xq-checkbox-group :model-value="modelValue" :min="min" :max="max"
                 @update:model-value="(v) => $emit('update:modelValue', v)">
                 <xq-checkbox name="a" label="A" />
                 <xq-checkbox name="b" label="B" />
               </xq-checkbox-group>`,
  }

  it('点击子项后回传新增的 name 数组', async () => {
    const w = mountXq(Host as any, { props: { modelValue: [] } })
    await w.findAll('.xq-checkbox__box')[0].trigger('click')
    await flush()
    expect(w.emitted('update:modelValue')?.[0]).toEqual([['a']])
  })

  it('已选中的 name 再次点击会从数组移除', async () => {
    const w = mountXq(Host as any, { props: { modelValue: ['a'] } })
    await w.findAll('.xq-checkbox__box')[0].trigger('click')
    await flush()
    expect(w.emitted('update:modelValue')?.[0]).toEqual([[]])
  })

  it('max 达到上限时拦截新增', async () => {
    const w = mountXq(Host as any, { props: { modelValue: ['a'], max: 1 } })
    await w.findAll('.xq-checkbox__box')[1].trigger('click')
    await flush()
    expect(w.emitted('update:modelValue')).toBeUndefined()
  })

  it('min 达到下限时拦截移除', async () => {
    const w = mountXq(Host as any, { props: { modelValue: ['a'], min: 1 } })
    await w.findAll('.xq-checkbox__box')[0].trigger('click')
    await flush()
    expect(w.emitted('update:modelValue')).toBeUndefined()
  })

  it('wrap 生成换行类，方向默认纵向', () => {
    const w = mountXq(XqCheckboxGroup, { props: { wrap: true } })
    expect(classesOf(w.element)).toEqual(expect.arrayContaining(['xq-checkbox-group', 'xq-checkbox-group--wrap']))
  })
})

describe('xq-radio-group', () => {
  const Host = {
    components: { XqRadioGroup, XqRadio },
    props: { modelValue: { type: String, default: '' } },
    template: `<xq-radio-group :model-value="modelValue"
                 @update:model-value="(v) => $emit('update:modelValue', v)">
                 <xq-radio value="a" label="A" />
                 <xq-radio value="b" label="B" />
               </xq-radio-group>`,
  }

  it('子项互斥：选中 b 后 a 不再选中', async () => {
    const w = mountXq(Host as any, { props: { modelValue: 'a' } })
    expect(w.findAll('.xq-radio__dot')).toHaveLength(1)
    await w.findAll('.xq-radio__box')[1].trigger('click')
    await flush()
    expect(w.emitted('update:modelValue')?.[0]).toEqual(['b'])
  })

  it('组 disabled 时子项点击无效', async () => {
    const Host2 = {
      components: { XqRadioGroup, XqRadio },
      template: `<xq-radio-group model-value="" disabled><xq-radio value="a" label="A" /></xq-radio-group>`,
    }
    const w = mountXq(Host2 as any)
    await w.find('.xq-radio__box').trigger('click')
    expect(w.emitted('update:modelValue')).toBeUndefined()
  })
})
