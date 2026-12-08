import { describe, it, expect, vi } from 'vitest'
import { mountXq, classesOf } from '../helpers'
import XqAutoComplete from '../../uni_modules/xq-ui/components/xq-auto-complete/xq-auto-complete.uvue'
import type { XqAutoCompleteOption } from '../../uni_modules/xq-ui/components/xq-auto-complete/types'

/**
 * P1 补底 spec — xq-auto-complete
 * 能挂载 + 关键行为断言：取数 / 过滤 / 选中回填 / 事件派发。
 */
describe('xq-auto-complete', () => {
  const staticOptions: XqAutoCompleteOption[] = [
    { label: 'Apple', value: 'apple' },
    { label: 'Banana', value: 'banana' },
    { label: 'Cherry', value: 'cherry' },
  ]

  /** jsdom 没有 uni 的 input 事件结构，统一用 { detail: { value } } 触发 */
  const typeInput = async (w: any, value: string) => {
    await w.find('.xq-auto-complete__input').trigger('input', { detail: { value } })
    await w.vm.$nextTick()
  }

  /** 统一挂载入口：props 放进 mounting options */
  const xqMount = (props: Record<string, unknown>) => mountXq(XqAutoComplete, { props })

  it('能挂载渲染根节点', () => {
    const wrapper = mountXq(XqAutoComplete)
    expect(wrapper.exists()).toBe(true)
    expect(wrapper.element).toBeTruthy()
  })

  it('根节点带 xq-auto-complete 类名', () => {
    const wrapper = mountXq(XqAutoComplete)
    const cls = (wrapper.element as Element).getAttribute('class') ?? ''
    expect(cls).toContain('xq-auto-complete')
  })

  it('默认 Props 不抛错', () => {
    expect(() => mountXq(XqAutoComplete)).not.toThrow()
  })

  it('触发框带默认边框与尺寸修饰类', () => {
    const wrapper = mountXq(XqAutoComplete)
    const cls = classesOf(wrapper.find('.xq-auto-complete__trigger').element)
    expect(cls).toContain('xq-auto-complete__trigger--normal')
    expect(cls).toContain('xq-auto-complete__trigger--default')
  })

  it('size / border 修饰类跟随 props', () => {
    const wrapper = xqMount({ size: 'small', border: 'underline' })
    const cls = classesOf(wrapper.find('.xq-auto-complete__trigger').element)
    expect(cls).toContain('xq-auto-complete__trigger--small')
    expect(cls).toContain('xq-auto-complete__trigger--underline')
  })

  it('disabled 时根节点带禁用类且 input 禁用', () => {
    const wrapper = xqMount({ disabled: true })
    expect(classesOf(wrapper.element)).toContain('xq-auto-complete--disabled')
    expect(wrapper.find('.xq-auto-complete__input').attributes('disabled')).toBeDefined()
  })

  it('输入派发 update:modelValue / input 并弹面板取数', async () => {
    const fetcher = vi.fn(() => staticOptions)
    const wrapper = xqMount({ fetchSuggestions: fetcher })
    await typeInput(wrapper, 'a')
    expect(fetcher).toHaveBeenCalledWith('a')
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual(['a'])
    expect(wrapper.emitted('input')?.[0]).toEqual(['a'])
    expect(wrapper.emitted('open')).toBeTruthy()
    expect(wrapper.emitted('fetchStart')?.[0]).toEqual(['a'])
  })

  it('输入回写后 fetchComplete 携带结果列表', async () => {
    const wrapper = xqMount({ fetchSuggestions: () => staticOptions })
    await typeInput(wrapper, 'a')
    // 面板 measure 里 getRect 是异步的，等待宏任务
    await new Promise((r) => setTimeout(r, 30))
    const emitted = wrapper.emitted('fetchComplete')
    expect(emitted).toBeTruthy()
    expect(emitted![0][0]).toBe('a')
    expect((emitted![0][1] as XqAutoCompleteOption[]).length).toBe(3)
  })

  it('filter-locally 时静态列表按输入过滤', async () => {
    const wrapper = xqMount({ fetchSuggestions: staticOptions, filterLocally: true })
    await typeInput(wrapper, 'ba')
    await new Promise((r) => setTimeout(r, 30))
    // 静态过滤不派发 fetchComplete（那是远程取数事件），断言面板渲染结果
    const items = wrapper.findAll('.xq-auto-complete__option')
    expect(items.length).toBe(1)
    expect(items[0].text()).toContain('Banana')
  })

  it('debounce 延迟取数', async () => {
    const fetcher = vi.fn(() => staticOptions)
    const wrapper = xqMount({ fetchSuggestions: fetcher, debounce: 50 })
    await typeInput(wrapper, 'a')
    expect(fetcher).not.toHaveBeenCalled()
    await new Promise((r) => setTimeout(r, 80))
    expect(fetcher).toHaveBeenCalledTimes(1)
    expect(fetcher).toHaveBeenCalledWith('a')
  })

  it('Promise 取数成功回写列表，失败置空并派发 error', async () => {
    const okFetcher = vi.fn(() => Promise.resolve(staticOptions))
    const wrapper = xqMount({ fetchSuggestions: okFetcher })
    await typeInput(wrapper, 'k')
    await new Promise((r) => setTimeout(r, 20))
    expect(wrapper.emitted('fetchComplete')![0][1]).toEqual(staticOptions)

    const wrapper2 = xqMount({ fetchSuggestions: () => Promise.reject(new Error('network')) })
    await typeInput(wrapper2, 'k')
    await new Promise((r) => setTimeout(r, 20))
    expect(wrapper2.emitted('error')).toBeTruthy()
    expect(wrapper2.emitted('error')![0][0]).toBe('k')
  })

  it('stale 竞态：慢的旧请求不覆盖新结果', async () => {
    let resolveSlow: ((v: XqAutoCompleteOption[]) => void) | null = null
    const fetcher = (kw: string) => {
      if (kw === 'slow') {
        return new Promise<XqAutoCompleteOption[]>((resolve) => {
          resolveSlow = resolve
        })
      }
      return Promise.resolve([{ label: 'fast', value: 'fast' }])
    }
    const wrapper = xqMount({ fetchSuggestions: fetcher })
    await typeInput(wrapper, 'slow')
    await typeInput(wrapper, 'fast')
    await new Promise((r) => setTimeout(r, 20))
    // 旧请求此时才返回，不应覆盖
    resolveSlow!([{ label: 'stale', value: 'stale' }])
    await new Promise((r) => setTimeout(r, 20))
    const emitted = wrapper.emitted('fetchComplete')
    const last = emitted![emitted!.length - 1]
    expect((last[1] as XqAutoCompleteOption[]).map((o: XqAutoCompleteOption) => o.label)).toEqual(['fast'])
  })

  it('点击建议项回填输入框并派发 select / change', async () => {
    const wrapper = xqMount({ fetchSuggestions: staticOptions })
    await typeInput(wrapper, 'a')
    await new Promise((r) => setTimeout(r, 30))
    const option = wrapper.find('.xq-auto-complete__option')
    expect(option.exists()).toBe(true)
    await option.trigger('click')
    expect(wrapper.emitted('select')?.[0][0]).toEqual({ item: staticOptions[0], value: 'apple' })
    expect(wrapper.emitted('update:modelValue')?.slice(-1)[0]).toEqual(['apple'])
    expect(wrapper.emitted('change')).toBeTruthy()
  })

  it('禁用项点击不回填', async () => {
    const options: XqAutoCompleteOption[] = [
      { label: 'Paris', value: 'paris', disabled: true },
      { label: 'London', value: 'london' },
    ]
    const wrapper = xqMount({ fetchSuggestions: options })
    await typeInput(wrapper, 'p')
    await new Promise((r) => setTimeout(r, 30))
    const option = wrapper.find('.xq-auto-complete__option')
    expect(classesOf(option.element)).toContain('xq-auto-complete__option--disabled')
    await option.trigger('click')
    expect(wrapper.emitted('select')).toBeFalsy()
    expect(wrapper.emitted('update:modelValue')?.slice(-1)[0]).toEqual(['p'])
  })

  it('value 缺省回退 label', async () => {
    const options: XqAutoCompleteOption[] = [{ label: 'Only' }]
    const wrapper = xqMount({ fetchSuggestions: options })
    await typeInput(wrapper, 'o')
    await new Promise((r) => setTimeout(r, 30))
    await wrapper.find('.xq-auto-complete__option').trigger('click')
    expect(wrapper.emitted('select')?.[0][0]).toEqual({ item: options[0], value: 'Only' })
  })

  it('清除按钮有内容时显示，点击清空并派发 clear', async () => {
    const wrapper = xqMount({ fetchSuggestions: staticOptions, modelValue: 'abc' })
    expect(wrapper.find('.xq-auto-complete__clear').exists()).toBe(true)
    await wrapper.find('.xq-auto-complete__clear').trigger('click')
    expect(wrapper.emitted('update:modelValue')?.slice(-1)[0]).toEqual([''])
    expect(wrapper.emitted('clear')).toBeTruthy()
  })

  it('空值不显示清除按钮', () => {
    const wrapper = xqMount({ fetchSuggestions: staticOptions })
    expect(wrapper.find('.xq-auto-complete__clear').exists()).toBe(false)
  })

  it('confirm 收起面板并派发 confirm', async () => {
    const wrapper = xqMount({ fetchSuggestions: staticOptions })
    await typeInput(wrapper, 'a')
    await new Promise((r) => setTimeout(r, 30))
    expect(wrapper.find('.xq-auto-complete__panel').exists()).toBe(true)
    await wrapper.find('.xq-auto-complete__input').trigger('confirm', { detail: { value: 'a' } })
    expect(wrapper.emitted('confirm')).toBeTruthy()
  })

  it('blur 派发 blur 事件', async () => {
    const wrapper = xqMount({ fetchSuggestions: staticOptions })
    await wrapper.find('.xq-auto-complete__input').trigger('blur')
    expect(wrapper.emitted('blur')).toBeTruthy()
  })
})
