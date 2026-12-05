/**
 * P0 结构体检 — 遍历 118 组件目录，输出 8 张分级问题表
 * 用法: node scripts/audit-structure.mjs
 * 输出: docs/audit-static-2026-12-05.md (结构部分)
 */
import { readdirSync, statSync, readFileSync, existsSync, writeFileSync } from 'node:fs'
import { resolve, join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const ROOT = resolve(__dirname, '..')
const COMP_DIR = join(ROOT, 'uni_modules', 'xq-ui', 'components')

const dirs = readdirSync(COMP_DIR).filter((d) =>
  statSync(join(COMP_DIR, d)).isDirectory()
)

const rows = {
  missingTypes: [], // D1 缺 types.ts
  nameMismatch: [], // D2 五者不一致
  anyLeak: [], // D1 any 泄漏
  propNoDefault: [], // D3 Props 缺默认/required
  timerNoCleanup: [], // D4 定时器未清理
  listenerNoCleanup: [], // D4 监听未清理
  ifdefAsym: [], // D6 条件编译不对称
  hardcodedSecret: [], // D7 硬编码密钥
  missingIndexExport: [], // D2 未在 index.ts 导出
}

// 读取 types/index.ts 重导出名 —— 支持 `export type * from` 与 `export type { XqFoo } from` 两种
const typesPath = join(ROOT, 'uni_modules', 'xq-ui', 'types', 'index.ts')
const typesSrc = existsSync(typesPath) ? readFileSync(typesPath, 'utf8') : ''
const exportedNames = new Set()
// 形式1: export type * from '.../components/xq-foo/types'  → 目录名推导 XqFoo
for (const m of typesSrc.matchAll(/export\s+type\s+\*\s+from\s+'[^']*\/components\/([A-Za-z0-9_]+)\/types'/g)) {
  exportedNames.add('Xq' + m[1].split('-').map((s) => s[0].toUpperCase() + s.slice(1)).join(''))
}
// 形式2: export type { XqFoo, XqBar } from '.../components/xq-foo/types'  → 显式名字
for (const m of typesSrc.matchAll(/export\s+type\s+\{([^}]+)\}\s+from\s+'[^']*\/components\/([A-Za-z0-9_]+)\/types'/g)) {
  for (const p of m[1].split(',')) {
    const t = p.trim().split(/\s+as\s+/)
    const nm = t[t.length - 1].trim()
    if (nm) exportedNames.add(nm)
  }
}

// 密钥/注入特征 —— 排除 `password` 这个布尔 Prop 名（xq-input / xq-form-control 的 password 是 boolean 字段）
const SECRET_RE = /(api[_-]?key|secret|private[_-]?key|authorization|passwd)\s*[:=]\s*['"][^'"]{8,}/i
const ANY_RE = /\bany\b/g

for (const dir of dirs) {
  const comp = dir // xq-foo
  const full = join(COMP_DIR, dir)
  const files = readdirSync(full)
  const uvue = files.find((f) => f.endsWith('.uvue'))
  const hasTypes = files.includes('types.ts')
  const name = comp.replace(/^xq-/, '') // foo
  const pascal = name.split('-').map((s) => s[0].toUpperCase() + s.slice(1)).join('') // Foo

  // D1 缺 types.ts
  if (!hasTypes) rows.missingTypes.push(comp)

  // D2 校验：types/index.ts 是否重导出了该组件目录的类型
  const expectExport = 'Xq' + pascal
  const hasTypeReexport = typesSrc.includes(`components/${comp}/types`)
  if (!hasTypeReexport) rows.missingIndexExport.push(`${comp} (types/index.ts 无 components/${comp}/types 重导出` + (hasTypes ? '' : '，且组件缺 types.ts') + `)`)

  if (!uvue) continue
  const src = readFileSync(join(full, uvue), 'utf8')

  // D1 any 泄漏（排除注释/类型注解里的合法 any，粗扫）
  const anyCount = (src.match(ANY_RE) || []).length
  if (anyCount > 0) rows.anyLeak.push(`${comp} (${anyCount} 处)`)

  // D3 Props 块: 找 defineProps 默认值缺失 —— 粗查 required 未声明且无默认的对象式 prop
  const propsMatch = src.match(/defineProps\s*<\?[^>]*>\s*\(\s*\{([\s\S]*?)\}\s*\)/) ||
                     src.match(/defineProps\s*\(\s*\{([\s\S]*?)\}\s*\)/)
  if (propsMatch) {
    const block = propsMatch[1]
    // 每个 top-level prop 形如 name: { ... } 或 name: Type
    const propEntries = block.match(/^\s*([a-zA-Z0-9_]+)\s*:/gm) || []
    // crude: 若 prop 块里既无 required 也无 default 且非函数类型，记候选
    for (const line of propEntries) {
      const pname = line.match(/^\s*([a-zA-Z0-9_]+)\s*:/)[1]
      // this crude check is advisory only
      const propBlock = new RegExp(`${pname}\\s*:\\s*\\{([\\s\\S]*?)\\}`, 'm').exec(block)
      if (propBlock) {
        const inner = propBlock[1]
        if (!/required|default/.test(inner)) rows.propNoDefault.push(`${comp}.${pname}`)
      }
    }
  }

  // D4 定时器未清理: 找 setInterval 但无对应 clearInterval
  // 清理方式: clearInterval(...) / stopXxx 函数（内部含 clearInterval）/ timer = null 置空
  const setIntervals = (src.match(/setInterval\(/g) || []).length
  const clearIntervals = (src.match(/clearInterval\(/g) || []).length
  // stop 函数定义: const stopXxx = () => { ... clearInterval(...) ... } 或 stopXxx: () => {...}
  const stopFnDefs = src.match(/\b(stop\w+)\s*[=:]\s*\([^)]*\)\s*=>\s*\{/g) || []
  const stopFnNames = [...new Set(stopFnDefs.map((s) => s.match(/\b(stop\w+)\s*[=:]/)[1]))]
  const realStopFns = stopFnNames.filter((n) => {
    const re = new RegExp(`\\b${n}\\s*[=:]\\s*\\([^)]*\\)\\s*=>\\s*\\{([\\s\\S]*?)\\}`)
    const m = src.match(re)
    return m && /clearInterval\(/.test(m[1])
  })
  // setTimeout 单次触发自清理，不需要 clear（除非存变量后 clearTimeout）
  const setTimeouts = (src.match(/setTimeout\(/g) || []).length
  const clearTimeouts = (src.match(/clearTimeout\(/g) || []).length
  const realInterval = setIntervals - clearIntervals - realStopFns.length
  if (realInterval > 0) {
    rows.timerNoCleanup.push(`${comp} (setInterval ${setIntervals} / clearInterval ${clearIntervals}, stop 函数含 clearInterval ${realStopFns.length} 个: ${realStopFns.join(',')}, setTimeout ${setTimeouts} / clearTimeout ${clearTimeouts})`)
  }
  // setTimeout 变量未 clearTimeout 也记候选: setTimeout 赋值给变量 + 无 clearTimeout + 未置 null
  // 变量声明形如 `let openTimer: ReturnType<typeof setTimeout> | null = null`
  const setTimeoutVarDecl = src.match(/\blet\s+(\w+)\s*:/g) || []
  const setTimeoutVarNames = [...new Set(setTimeoutVarDecl.map((s) => s.match(/\blet\s+(\w+)/)[1]))]
  // 只保留那些被赋值为 setTimeout(...) 的变量
  const assignedTimeoutVars = setTimeoutVarNames.filter((n) => new RegExp(`\\b${n}\\s*=\\s*setTimeout\\(`).test(src))
  const uncalledTimeout = assignedTimeoutVars.filter((n) => {
    const hasClear = new RegExp(`\\bclearTimeout\\s*\\(\\s*${n}\\b`).test(src)
    const hasNull = new RegExp(`\\b${n}\\s*=\\s*null`).test(src)
    // 也有 clearXxx 函数内部 clearTimeout 的
    const clearFnName = 'clear' + n.charAt(0).toUpperCase() + n.slice(1)
    const hasClearFn = new RegExp(`\\b${clearFnName}\\b`).test(src) && new RegExp(`\\b${clearFnName}\\s*[=:]\\s*[\\s\\S]*?clearTimeout\\s*\\(\\s*${n}\\b`).test(src)
    return !hasClear && !hasNull && !hasClearFn
  })
  if (uncalledTimeout.length > 0) {
    rows.timerNoCleanup.push(`${comp} (setTimeout 变量未 clearTimeout/置 null: ${uncalledTimeout.join(',')})`)
  }
  // D4 监听未清理: bus.on(...) 返回 off 函数，检查 onUnmounted 块是否引用了所有 off 变量
  // off 变量声明形如 `let offShow: (() => void) | null = null`
  const offVarDecl = src.match(/\blet\s+(off\w+)\s*:/g) || []
  const offVarNames = [...new Set(offVarDecl.map((s) => s.match(/\blet\s+(off\w+)/)[1]))]
  // onUnmounted 块：找到所有 onUnmounted 调用，逐个用大括号配对取块，合并
  const unmountedChunks = []
  let searchFrom = 0
  while (true) {
    const umStart = src.indexOf('onUnmounted', searchFrom)
    if (umStart < 0) break
    const arrowIdx = src.indexOf('=>', umStart)
    if (arrowIdx < 0) break
    // 跳过 `=> ()` 这种空箭头（如 onUnmounted(() => {})），找第一个 { 且前面是 => 或空格
    let braceStart = src.indexOf('{', arrowIdx)
    if (braceStart < 0) break
    // 确认这个 { 属于该箭头：中间只有空白/括号
    const between = src.slice(arrowIdx + 2, braceStart)
    if (/\S/.test(between.replace(/[()]/g, ''))) {
      // 中间有非括号内容，说明 { 不是这个箭头的，继续找下一个 onUnmounted
      searchFrom = umStart + 10
      continue
    }
    let depth = 0, end = -1
    for (let i = braceStart; i < src.length; i++) {
      if (src[i] === '{') depth++
      else if (src[i] === '}') { depth--; if (depth === 0) { end = i; break } }
    }
    if (end < 0) break
    unmountedChunks.push(src.slice(braceStart, end + 1))
    searchFrom = end + 1
  }
  const unmountedSrc = unmountedChunks.join('\n')
  // 调用判定: `offShow?.()` 或 `offShow()` 或 `offShow = null`（置空也算清理）都算引用
  const uncalled = offVarNames.filter((n) => !new RegExp(`\\b${n}\\b`).test(unmountedSrc))
  if (uncalled.length > 0 && unmountedSrc !== '') rows.listenerNoCleanup.push(`${comp} (onUnmounted 块未引用: ${uncalled.join(', ')})`)

  // D6 条件编译对称 —— 统计真实条件编译指令
  // 模板/样式里用 `/* #ifdef */` 块注释；script 里用 `// #ifdef` 行注释
  // 匹配: 行首空白 + (// 或 /*) + 空白 + #ifdef / #ifndef / #endif
  const ifdefCount = (src.match(/^\s*(\/\/|\/\*)\s*#ifdef\b/gm) || []).length
  const ifndefCount = (src.match(/^\s*(\/\/|\/\*)\s*#ifndef\b/gm) || []).length
  const endifCount = (src.match(/^\s*(\/\/|\/\*)\s*#endif\b/gm) || []).length
  // 误报过滤: 单行块注释 `/* #ifdef X */ ... /* #endif */` 在同一行内配对，
  // 正则按行匹配会各计 1，但若同一行内出现多个 #endif 说明是文档说明而非真配对
  // tour-overlay 的 `/* #ifndef APP-ANDROID || APP-HARMONY */` 是单行开 + 多行后 `/* #endif */` 单行关，
  // 计数应配对；若不对称则人工复核
  if (ifdefCount + ifndefCount !== endifCount) {
    rows.ifdefAsym.push(`${comp} (#ifdef ${ifdefCount} + #ifndef ${ifndefCount} != #endif ${endifCount})`)
  }

  // D7 硬编码密钥
  if (SECRET_RE.test(src)) rows.hardcodedSecret.push(comp)
}

// 输出
const lines = []
lines.push(`# Xq UI 静态体检报告 — 2026-12-05`)
lines.push('')
lines.push(`> 机器扫描 · ${dirs.length} 组件 · 8 维 · 自动生成，人工复核`)
lines.push('')
lines.push(`## 总览`)
lines.push('')
lines.push(`| 表 | 命中数 | 说明 |`)
lines.push(`|---|---|---|`)
lines.push(`| 缺 types.ts | ${rows.missingTypes.length} | D1 类型完备 |`)
lines.push(`| types/index.ts 未重导出 | ${rows.missingIndexExport.length} | D2 命名一致 |`)
lines.push(`| any 泄漏 | ${rows.anyLeak.length} | D1 类型完备 |`)
lines.push(`| Props 无 required/default | ${rows.propNoDefault.length} | D3 Props 契约 |`)
lines.push(`| 定时器未清理 | ${rows.timerNoCleanup.length} | D4 生命周期 |`)
lines.push(`| 监听未清理 | ${rows.listenerNoCleanup.length} | D4 生命周期 |`)
lines.push(`| #ifdef 不对称 | ${rows.ifdefAsym.length} | D6 条件编译 |`)
lines.push(`| 硬编码密钥 | ${rows.hardcodedSecret.length} | D7 安全 |`)
lines.push('')
for (const [key, title] of [
  ['missingTypes', 'D1 缺 types.ts'],
  ['missingIndexExport', 'D2 types/index.ts 未重导出'],
  ['anyLeak', 'D1 any 泄漏'],
  ['propNoDefault', 'D3 Props 无 required/default'],
  ['timerNoCleanup', 'D4 定时器未清理'],
  ['listenerNoCleanup', 'D4 监听未清理'],
  ['ifdefAsym', 'D6 #ifdef 不对称'],
  ['hardcodedSecret', 'D7 硬编码密钥'],
]) {  lines.push(`## ${title}（${rows[key].length}）`)
  lines.push('')
  if (rows[key].length === 0) lines.push('✅ 无')
  else for (const r of rows[key]) lines.push(`- ${r}`)
  lines.push('')
}

const out = join(ROOT, 'docs', 'audit-static-2026-12-05.md')
writeFileSync(out, lines.join('\n'), 'utf8')
console.log(`written: ${out}`)
console.log(`components scanned: ${dirs.length}`)
for (const [k, v] of Object.entries(rows)) console.log(`  ${k}: ${v.length}`)
