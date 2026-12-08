import { describe, it, expect } from 'vitest'
import {
	buildRegionColumns,
	findRegionIndices,
	findRegionPath,
	findRegionPathByNames,
	regionDataVersion,
} from '../../uni_modules/xq-ui/libs/region'

/**
 * 省市区数据包 + xq-picker 级联预设（libs/region）。
 * 纯函数测试：数据完整性 / 列构建 / 编码与名称路径回显。
 */
describe('region data', () => {
  it('数据版本非空', () => {
    expect(regionDataVersion()).toBeTruthy()
  })

  it('内置树为 34 个省级，含港澳台', () => {
    const [root] = buildRegionColumns()
    expect(root.length).toBe(34)
    const names = root.map((item) => item.text)
    expect(names).toContain('北京市')
    expect(names).toContain('广东省')
    expect(names).toContain('台湾省')
    expect(names).toContain('香港特别行政区')
    expect(names).toContain('澳门特别行政区')
  })

  it('三级列：根级无字段缺失，市级与区县级齐全', () => {
    const [root] = buildRegionColumns()
    for (const prov of root) {
      expect(typeof prov.text).toBe('string')
      expect(prov.text.length).toBeGreaterThan(0)
      expect(typeof prov.value).toBe('string')
      expect(prov.children!.length).toBeGreaterThan(0)
      for (const city of prov.children!) {
        expect(city.children!.length).toBeGreaterThan(0)
        for (const dist of city.children!) {
          expect(dist.text.length).toBeGreaterThan(0)
          expect(dist.children).toBeUndefined()
        }
      }
    }
  })

  it('北京结构：市辖区 / 东城区', () => {
    const [root] = buildRegionColumns()
    const bj = root.find((p) => p.text === '北京市')!
    expect(bj.value).toBe('11')
    expect(bj.children![0].text).toBe('市辖区')
    expect(bj.children![0].value).toBe('1101')
    expect(bj.children![0].children![0].text).toBe('东城区')
    expect(bj.children![0].children![0].value).toBe('110101')
  })
})

describe('buildRegionColumns options', () => {
  it('level=2 裁掉区县级', () => {
    const [root] = buildRegionColumns({ level: 2 })
    const gd = root.find((p) => p.text === '广东省')!
    expect(gd.children![0].text).toBe('广州市')
    expect(gd.children![0].children).toBeUndefined()
  })

  it('includeProvinces 白名单', () => {
    const [root] = buildRegionColumns({ includeProvinces: ['北京市', '上海市'] })
    expect(root.map((p) => p.text)).toEqual(['北京市', '上海市'])
  })

  it('excludeProvinces 黑名单优先于白名单', () => {
    const [root] = buildRegionColumns({
      includeProvinces: ['北京市', '上海市', '广东省'],
      excludeProvinces: ['广东省'],
    })
    expect(root.map((p) => p.text)).toEqual(['北京市', '上海市'])
  })

  it('黑名单排除港澳台', () => {
    const [root] = buildRegionColumns({
      excludeProvinces: ['台湾省', '香港特别行政区', '澳门特别行政区'],
    })
    expect(root.length).toBe(31)
  })
})

describe('findRegionIndices / findRegionPath', () => {
  it('按省市区编码取 defaultIndex', () => {
    const indices = findRegionIndices(['44', '4403', '440305'])
    expect(indices).toEqual([18, 2, 2]) // 广东省 / 深圳市 / 南山区（广东省内深圳下标 2，深圳区内南山下标 2）
    const [root] = buildRegionColumns()
    expect(root[18].text).toBe('广东省')
    expect(root[18].children![2].text).toBe('深圳市')
    expect(root[18].children![2].children![2].text).toBe('南山区')
  })

  it('只传省码时补 0 定位到首市首区', () => {
    expect(findRegionIndices(['44'])).toEqual([18, 0, 0])
    expect(findRegionIndices(['44', '4403'])).toEqual([18, 2, 0])
  })

  it('未命中编码回退 [0,0,0]', () => {
    expect(findRegionIndices(['99'])).toEqual([0, 0, 0])
    expect(findRegionIndices([])).toEqual([0, 0, 0])
  })

  it('findRegionPath 返回名称与下标', () => {
    const path = findRegionPath(['44', '4403', '440305'])
    expect(path.names).toEqual(['广东省', '深圳市', '南山区'])
    expect(path.indices).toEqual([18, 2, 2])
  })

  it('findRegionPath 前缀截断', () => {
    const path = findRegionPath(['11'])
    expect(path.names).toEqual(['北京市'])
    expect(path.indices).toEqual([0])
  })

  it('findRegionPath 未命中返回空', () => {
    const path = findRegionPath(['999999'])
    expect(path.names).toEqual([])
    expect(path.indices).toEqual([])
  })
})

describe('findRegionPathByNames', () => {
  it('按名称数组取路径', () => {
    const path = findRegionPathByNames(['广东省', '深圳市', '南山区'])
    expect(path.names).toEqual(['广东省', '深圳市', '南山区'])
    expect(path.indices).toEqual([18, 2, 2])
  })

  it('前缀截断：只传省名', () => {
    const path = findRegionPathByNames(['广东省'])
    expect(path.names).toEqual(['广东省'])
    expect(path.indices).toEqual([18])
  })

  it('市名重复时按省路径消歧（北京市/市辖区）', () => {
    const path = findRegionPathByNames(['北京市', '市辖区', '朝阳区'])
    expect(path.names).toEqual(['北京市', '市辖区', '朝阳区'])
    expect(path.indices).toEqual([0, 0, 2])
  })

  it('未知名称返回空', () => {
    const path = findRegionPathByNames(['不存在省'])
    expect(path.names).toEqual([])
    expect(path.indices).toEqual([])
  })
})
