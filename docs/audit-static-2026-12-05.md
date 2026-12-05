# Xq UI 静态体检报告 — 2026-12-05

> 机器扫描 · 118 组件 · 8 维 · 自动生成，人工复核

## 总览

| 表 | 命中数 | 说明 |
|---|---|---|
| 缺 types.ts | 1 | D1 类型完备 |
| types/index.ts 未重导出 | 5 | D2 命名一致 |
| any 泄漏 | 3 | D1 类型完备 |
| Props 无 required/default | 0 | D3 Props 契约 |
| 定时器未清理 | 0 | D4 生命周期 |
| 监听未清理 | 0 | D4 生命周期 |
| #ifdef 不对称 | 0 | D6 条件编译 |
| 硬编码密钥 | 0 | D7 安全 |

## D1 缺 types.ts（1）

- xq-form-control

## D2 types/index.ts 未重导出（5）

- xq-form-control (types/index.ts 无 components/xq-form-control/types 重导出，且组件缺 types.ts)
- xq-form-item (types/index.ts 无 components/xq-form-item/types 重导出)
- xq-form-render (types/index.ts 无 components/xq-form-render/types 重导出)
- xq-modal (types/index.ts 无 components/xq-modal/types 重导出)
- xq-tree-table (types/index.ts 无 components/xq-tree-table/types 重导出)

## D1 any 泄漏（3）

- xq-form-control (9 处)
- xq-form-render (7 处)
- xq-tooltip (1 处)

## D3 Props 无 required/default（0）

✅ 无

## D4 定时器未清理（0）

✅ 无

## D4 监听未清理（0）

✅ 无

## D6 #ifdef 不对称（0）

✅ 无

## D7 硬编码密钥（0）

✅ 无
