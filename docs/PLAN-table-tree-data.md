# 规划：xq-tree-table 树形表格（树形数据与懒加载）+ table-plus 命名评估

> 创建：2026-12-04　|　状态：**方案已确认（v2），待开工 P0**
> 决策记录（2026-12-04 用户拍板）：
> 1. `xq-table-plus` **保持现名不改**（命名评估见 §1，欠账记入 §1.4，后续如出变体再议）
> 2. 树形表格做**独立组件 `xq-tree-table`**（不做进 table-plus，理由与边界见 §2.1）
> 3. 多选**支持级联**（加 `cascade` prop，半选态自绘，见 §2.5）
> 4. `indent` 默认 **24px**
> 关联：`docs/PLAN-table.md`（2026-11-29 双层架构；其中"树形数据 ❌ v1 不做"的决策由本文推翻）

## 0. 结论先行

1. 树形表格用**数据展平（flatten）**实现：行结构仍是平铺列表，不触碰表格布局骨架，与 fixed / sticky / height 三种滚动模式天然兼容。旧决策"模板分支成本高"就此推翻。
2. 独立组件 `xq-tree-table` 基于**基础组合组件层**（xq-table / xq-tr / xq-th / xq-td）二次封装，与 xq-table-plus 同模式——复用基础层的滚动三模式 / 排序三态 / 空态加载，**不复制 table-plus 的筛选面板**；列宽计算提取为共享函数避免双份维护。
3. 多选不使用基础层 selection 模式（级联 + 半选需要自己的状态模型），**自绘复选框列**（table-plus 筛选面板已有自绘先例，xq-checkbox 无半选态）。

## 1. table-plus 命名评估（已决策：保持现状）

### 1.1 依据

`uni_modules/xq-ui/components/` 全库 90+ 组件中，`xq-table-plus` 是唯一 `-plus` 后缀，其余均为语义化 kebab 命名。名字源自 2026-11-29 架构变更（原数据驱动实现让名给基础组合组件）。

### 1.2 利弊与候选（存档备查）

| | 内容 |
|---|---|
| ✅ 合理 | 避免与基础 xq-table 重名；"plus=增强封装"直觉可读；demo / docs.ts（key=tablePlus）/ 路由已接线 |
| ❌ 欠账 | 库内命名一致性孤例；语义不达意（核心差异是 columns 数据驱动 vs 组合式拼装）；Vue 生态 "Plus" 常指 ElementPlus 库名易误读；后续变体命名会乱 |
| 候选 | `xq-data-table`（语义最准，推荐备选）> xq-columns-table > xq-table-pro；本次不改，**若未来出 Pro / 长列表变体，建议一并重整** |

## 2. xq-tree-table 方案（独立组件）

### 2.1 为什么独立组件（决策依据 + 边界）

| 方案 | 结论 |
|---|---|
| **B. 独立组件 xq-tree-table（✅ 用户决策）** | 风险隔离、不动现有组件；树表有自己的级联多选/懒加载状态模型，独立演进更干净 |
| A. 做进 table-plus（原推荐） | 存档：优点是复用度高，缺点是 table-plus 复杂度持续膨胀 |
| C. 组合式扩展 xq-tr | 否决：列显隐/列宽增强做不了，业务成本高 |

**边界约定（防重复建设）**：
- xq-tree-table **不复制** table-plus 的筛选面板、列显隐持久化——树表 v1 不带筛选（树形+筛选的祖先链语义放 P3 评估）。
- 列宽计算逻辑从 table-plus 提取到 `libs/function/` 共享（`calcColumnWidths(columns, containerWidth)`），两边共用同源函数（对齐 PLAN-table §6.3"同源计算"原则）。
- columns 类型复用 `XqTableColumn`（从 xq-table-plus/types 导出共享，不另立一套）。

### 2.2 架构与状态模型

```
xq-tree-table（columns/data 驱动 + 树状态）
 ├─ 内部渲染 xq-table（基础层：border/loading/empty/height+sticky 三模式滚动骨架）
 │   ├─ 表头：xq-tr(head) + xq-th（排序三态复用基础层）
 │   └─ 表体：xq-tr + xq-td（展平后的平铺行列表）
 ├─ 树状态（自持）
 │   ├─ expandedKeys: string[]        // 响应式数组，蒸汽模式安全，不用 Set
 │   ├─ loadedKeys / loadingKeys      // 懒加载状态，按 rowKey 记录
 │   └─ checkedKeys: string[]         // 自绘多选，级联在组件内完成
 └─ 展平：computed displayRows → RowMeta{ row, key, level, parentKey, leaf, loaded, loading, checked, indeterminate }
```

- RowMeta 内部包装，**不污染源数据**（同 table-plus selection 不写回 props.data 的既有决策）。
- 无 rowKey 时降级索引键并 console.warn（与 table-plus 一致）。
- 排序：**层内排序**——兄弟节点间比较（sortMethod/formatter 兼容 XqTableColumn 语义），保持层级，对齐 ElementPlus 行为。

### 2.3 API 设计

**Props**：

| Prop | 类型 | 默认 | 说明 |
|---|---|---|---|
| `columns` | `XqTableColumn[]` | `[]` | 列定义（复用 table-plus 类型） |
| `data` | `XqTableRow[]` | `[]` | 树形行数据（children 字段表达层级） |
| `rowKey` | `string` | `''` | 行唯一键字段，多选/展开必传 |
| `cascade` | `boolean` | `true` | 多选级联：勾父带子、子全勾父自动勾、部分勾父半选 |
| `defaultExpandAll` | `boolean` | `false` | 默认展开全部（懒加载节点除外） |
| `defaultExpandedRowKeys` | `(string\|number)[]` | `[]` | 默认展开行键 |
| `expandedRowKeys` | `(string\|number)[]` | — | 受控展开（P2，`v-model:expanded-row-keys`） |
| `indent` | `number` | `24` | 每级缩进 px |
| `lazy` | `boolean` | `false` | 懒加载开关 |
| `load` | `(row, resolve: (children: XqTableRow[]) => void) => void` | — | 展开未加载节点时调用；`resolve([])` 自动变叶子 |
| `childrenKey` | `string` | `'children'` | 子节点字段名 |
| `hasChildrenKey` | `string` | `'hasChildren'` | 「有子节点待加载」标记（配合 lazy） |
| `stripe` / `border` / `loading` / `height` / `fixedHeader` / `stickyTop` / `showHeader` / `emptyText` / `customClass` / `customStyle` | — | — | 与 table-plus 同义透传基础层 |

**Events**：

| 事件 | 载荷 | 说明 |
|---|---|---|
| `expand-change` | `(row, expandedRows: XqTableRow[])` | 行展开/收起 |
| `lazy-load` | `(row, children)` | 懒加载完成 |
| `selection-change` | `(rows: XqTableRow[])` | 选中行集合（含级联自动勾选的行） |
| `select` | `(row, checked)` | 单行勾选变化 |
| `sort-change` | `({ prop, order })` | 排序（层内排序结果） |
| `row-click` / `cell-click` | 同 table-plus | 行/单元格点击 |

**Slots**：`#cell{ row, column, rowIndex, level }`（静态具名插槽，跨端约束同 table-plus §2.3）、`#header{ column, columnIndex }`、`#empty`。

**expose**：`toggleRowExpansion(row, expanded?)`、`expandAll()`、`collapseAll()`、`toggleRowSelection(row, selected?)`、`clearSelection()`、`getSelectionRows()`、`sort(prop, order)`、`clearSort()`。

**模板分支**：首个内容列（selection 列之后）单元格 = `缩进占位（width = level*indent）` + 展开箭头（CSS 自绘双三角先例；旋转动画降级为方向切换）+ 文本；叶子节点占等宽空位对齐。

### 2.4 懒加载模型（对齐 xq-tree 已验证实现）

1. `lazy && row[hasChildrenKey] === true` → 该行显示展开箭头但未加载；
2. 首次展开 → 箭头转 loading 态 → 调 `load(row, resolve)`；
3. `resolve(children)` → 写入内部子缓存、`loadedKeys` 记录；`resolve([])` → 变叶子、隐藏箭头；
4. **级联边界**：懒加载完成后新载入的子节点若父已勾选，自动继承勾选态（B 端预期）；文档明确标注。

### 2.5 级联多选（本次决策新增）

- `cascade = true`（默认）：勾父 → 全部**已加载**后代勾选；子全勾 → 父自动勾；部分勾 → 父 `indeterminate` 半选（自绘复选框三态，先例：table-plus 筛选面板自绘）。
- `cascade = false`：各行独立勾选，无半选联动（父半选仅在自身被直接勾选语义下不存在，与 ElementPlus 默认一致）。
- 状态源：`checkedKeys: string[]`，级联计算在勾选动作内一次完成（批量写数组，不逐行触发事件；`selection-change` 整批后发一次）。

### 2.6 分期计划

| 期 | 内容 | 验证 |
|---|---|---|
| **P0 静态树** | 组件骨架（基础层封装 + 列宽共享函数提取）+ 展平/展开 + 箭头缩进 + defaultExpandAll / defaultExpandedRowKeys + expand-change + toggleRowExpansion / expandAll / collapseAll | 单测（展平、展开态、键生成、层内排序）+ 五端编译 + 390px 视口截图 |
| **P1 多选级联** | 自绘三态复选框列 + cascade 级联/半选 + selection-change / select / toggleRowSelection / clearSelection / getSelectionRows | 单测（级联、半选、无 rowKey 降级）+ 五端编译 |
| **P2 懒加载** | lazy / load / hasChildrenKey / loading 态 / 变叶子 / 级联继承新载入子节点 | 单测（对齐 xq-tree.spec 懒加载用例）+ 五端编译 |
| **P3 打磨** | v-model:expandedRowKeys 受控 + docs.ts 全量 + demo 页「树形数据 / 懒加载 / 级联多选」三节 + components.config.ts / pages 路由接入 | 真机三滚动模式回归 |

### 2.7 风险

1. **UTS 空值**：`row[childrenKey]` 为 null/undefined 兜底空数组（PLAN-table §8.4 惯例）。
2. **旋转动画**：App 端 transform rotate 需实测，降级无动画切换方向。
3. **级联批量写**：勾父带大量后代时一次写入 checkedKeys，避免逐行 toggle 的事件风暴。
4. **展平性能**：展开态变更重算 computed；移动端数据量可接受，万级节点走分页（虚拟滚动维持不做清单）。
5. **共享函数提取回归**：列宽计算抽共享后，table-plus 需回归横向滚动 / 固定表头列对齐（P0 内完成）。

### 2.8 遗留待定（不阻塞 P0）

1. 树形 + 筛选（祖先链保留语义）是否进 P3。
2. table-plus 命名欠账：未来出变体时是否统一重整为 xq-data-table。
