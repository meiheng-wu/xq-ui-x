# 规划：xq-table 声明式列改造 + 迁移旧 xq-table 增强能力

> 更新：2026-11-29
> 状态：**架构变更已落地**（2026-11-29 二次更新：应需求要求改为「组合式基础组件 + 二次封装」双层架构，本文件 §0/§2.1/§4 中「不做 tr/th/td 组合式」的旧决策作废；P0+P1 代码已迁移至新架构，P2 固定列 / 筛选 / 列显隐持久化 / 合计行未做）
>
> **架构变更说明（2026-11-29）**：调整为两层：
> 1. **基础组合组件**：`xq-table`（根容器：border/stripe/type=selection/loading/empty/height 固定表头 + 多选与排序状态中心）、`xq-tr`（head / keyValue / disabled，selection 时自动渲染复选框列）、`xq-th`（width/align/sortable/sortName 排序三态）、`xq-td`（width/align/lines）。**不使用 `$parent` 实例链**（蒸汽模式无 `$options.name` 可靠判名），改用 `provide/inject`（'xqTable'）+ 注册数组（registerTr/registerTh）通信，与库内 xq-collapse 模式一致。
> 2. **`xq-table-plus`**（原 `xq-table` 数据驱动实现升级更名）：columns/data 驱动，内部以基础组件渲染；多选/排序状态委托基础组件（th 的 sortName + 程序化 sort），对外 API（6 事件 / 3 插槽 / 7 expose）与原 xq-table 完全一致，业务无感迁移。
> 基础组件多选/排序事件链：`xq-tr` 复选框 → provide.setRowChecked → 根 emit `selection-change/select/select-all`；`xq-th` 点击 → 根 emit `sort-change` → plus 在 `onBaseSortChange` 落本地排序状态并转发。

> 实现备注：横向滚动必须用 `direction="horizontal"`（`scroll-x` 在 uni-app x 已废弃，Web 运行时只认 direction）；表头/表体滚动同步依赖 `scroll-left`（仅整数生效）；App 端 CSS 不支持 `display: block` 与 `max-width: 100%`，Web 专用样式需 `#ifndef APP`

> 需求来源：把旧 xq-table 的多选 / 列显隐 / 排序筛选等能力迁移到 uni-app x 组件库，API 语义统一规范

## 0. 结论先行：是否可行

| 旧插件能力 | 可行性 | 说明 |
|---|---|---|
| 数据驱动列配置（columns + data） | ✅ 已有 | 现有 `xq-table` 就是此模型，保留 |
| 单元格 / 表头作用域插槽 | ✅ 可行（有约束） | 蒸汽模式 + 微信小程序对**动态具名插槽**支持不稳 → 沿用旧插件 v1.0.1 的教训：统一静态 `#cell` / `#header` 插槽，按 `column.prop` 分支（见 §2.3） |
| 多选（全选 / 半选 / 行选） | ✅ 可行 | 自绘复选框（旧插件已验证半选交互），选中态存**内部数组 by rowKey**，不污染源数据（修正旧版直接改 `row[selectionKey]` 的副作用） |
| 序号列 / 自定义索引 | ✅ 可行 | `column.type: 'index'`，支持 `index` 函数格式化 |
| 排序（本地 + 事件透传） | ✅ 可行 | 表头自绘三态箭头（`arrow-up/down/sort` 图标已内置），纯 TS；远端排序只发 `sort-change` 事件 |
| 表头筛选 | ✅ 可行 | `filter` 图标 + `xq-popup` + `xq-checkbox-group`，P2 |
| 列显示 / 隐藏 + 本地持久化 | ✅ 可行 | `uni.getStorageSync` 全端支持，`setting` 图标已内置 |
| 边框 / 斑马纹 / 空态 / 加载 | ✅ 可行 | `xq-empty` / `xq-loading` 直接复用 |
| 横向滚动（列超宽） | ✅ 可行 | `scroll-view` `scroll-x`，列宽改 px 体系（符合项目 §5 尺寸约束） |
| 固定表头（height 内滚动） | ✅ 可行 | 表头区块 + `scroll-view scroll-y` 表体双区块布局，不依赖 `position: sticky`（蒸汽模式支持不确定，规避） |
| **固定列（fixed left/right）** | ⚠️ 可行但复杂 | 左右固定区块 + 中间 `scroll-x` 区块，`@scroll` 事件同步 `scrollLeft` 状态驱动固定区横向位移；蒸汽模式字节码端表现需实测 → P2 |
| 合计行 summary | ✅ 可行 | 纯计算 + `summary-method` 插口，P2 |
| 展开行 / 树形数据 | ❌ v1 不做 | 移动端收益低 + 蒸汽模式模板分支成本高，不迁移 |
| 多级表头 / 合并单元格 | ❌ 不做 | 依赖 CSS 表格结构或绝对定位矩阵，跨五端风险高 |
| 虚拟滚动 | ❌ 不做 | 大数据走**分页**（库内已有 `xq-pagination`，旧插件示例即 table+pagination 模式）；P3 再评估 `list-view` |

**总判断：可行，建议做。** 旧插件能力约 90% 可迁移；组合式行拆分写法**不采用**（组合式在移动端无法支持列显隐/列宽计算，数据驱动才是表格的标准模型）。

## 1. 现状与差距

### 1.1 三个参照系

| 参照 | 模型 | 关键能力 | 对本库的用处 |
|---|---|---|---|
| 旧 xq-table 插件 | 表格封装 | 列配置全量字段、自绘全选半选、列显隐+持久化、tooltip 省略号、事件代理 | **功能迁移清单**；旧实现的省略号方案、`#cell` 静态插槽的跨端结论直接复用 |

| 成熟 Web 表格范式 | columns 数据驱动 | selection/index/expand 列、fixed、sortable、formatter、summary、作用域插槽、`toggleRowSelection` 等方法 | **API 语义标准**：props/events/methods 命名统一规范，移动端裁剪见 §4 |

### 1.2 现有 `xq-table`（`uni_modules/xq-ui/components/xq-table/`）

- 已有：`columns`（title/key/width 百分比/align）、`data`、`stripe`、空态文案、主题 token。
- 缺：插槽（完全无）、多选、序号列、排序、筛选、列显隐、border、loading、横向滚动、固定表头/列、行点击事件、formatter。
- 现有 `XqTableRow = Record<string, string | number>` 类型过窄（旧插件 slot 行里放 tag/button 的场景进不来），需放宽并让单元格渲染走插槽。
- 演示页 `components/demo-table/demo-table.uvue` 仅 3 节示例，`common/docs.ts` 的 `table` 条目仅 3 个 props，需同步扩。

## 2. 技术路线

### 2.1 总体：双层架构（基础组合组件 + 数据驱动封装）

~~保持 `xq-table` 单组件消费 `columns` 数组（旧决策，已作废）~~ 现行为：

1. 基础组合组件 `xq-table/xq-tr/xq-th/xq-td`：承担组合式语义（自由拼装），根组件 provide 下发上下文（border/type/rowKey/rowDisabled + 注册表 + 多选/排序方法），tr/th 注入后注册自身；固定表头时表头行放 `#thead` 插槽渲染进独立滚动区。
2. `xq-table-plus`：columns 数据驱动（列宽计算、本地排序、`#cell/#header/#empty` 桥接、事件透传），内部模板即「xq-table + xq-tr(head #thead) + xq-th / xq-tr(keyValue) + xq-td」。
3. 列显隐、列宽计算、固定列等增强仍只能在 plus 层做（数据驱动才有列配置可遍历）；基础层保持「使用者自己拼行」的最小语义。

原「不做组合式」的三条理由（无官方基础 / 列管理做不到 / 迁移成本）现回应：分层与事件语义自定；列管理收进 plus 层；API 由 plus 层保持不变，迁移成本由架构吸收。

### 2.2 布局与滚动

- 行 = `flex row`；单元格宽度：显式 `width`（px，符合项目 px 约束）或 flex:1 均分；`minWidth` 保底。
- 横向滚动：列总宽超容器时表头+表体同包在 `scroll-view scroll-x` 内（P0 不做列固定，整表滚动即可）。
- 固定表头：`height` 传入时拆「表头 view 区块 + scroll-view scroll-y 表体」，表头列宽与表体列宽用同一计算函数保证像素对齐（不用 sticky）。
- 固定列（P2）：结构 = `[左固定列区块] [scroll-view scroll-x 中间区块] [右固定列区块]`，监听中间区 `@scroll` 把 `scrollLeft` 写状态，`transform: translateX(-offset)` 反向移动固定区块内容。首版先只支持「最左 1~2 列 / 最右操作列」这种常见组合，任意列固定不做。

### 2.3 插槽（关键约束）

统一**静态具名插槽 + prop 分支**，不提供每列动态插槽：

```html
<xq-table :columns="columns" :data="data">
  <template #header="{ column }">…</template>
  <template #cell="{ row, column, rowIndex }">
    <template v-if="column.prop === 'status'">
      <xq-tag … />
    </template>
  </template>
  <template #empty>…</template>
</xq-table>
```

依据：旧插件 1.0.1 更新日志——微信小程序动态具名插槽不显示，改静态 cell 插槽解决；蒸汽模式对动态 slot name 同样不支持。列配置里的 `slot` 字段仅作为「该列内容走插槽」的开关与匹配标识（兼容旧插件习惯），渲染统一进 `#cell`。

**2026-12-04 增补（动态插槽开关）**：新增 `dynamicSlot` prop（默认 `false`，保持上述默认行为不变）。开启后列的 `slot` 可写字符串作为插槽名（`slot: 'action'` → 父组件 `#action`），单元格按 `<slot :name="column.slot">` 分发。

- **平台边界**：动态插槽名仅在 Web 端（真实 Vue 运行时）生效；小程序 / App（蒸汽模式）原生不支持，由模板条件编译 `#ifdef WEB` 隔离，这些端自动回落到静态 `#cell`，并在控制台 `console.warn` 提示一次（非 Web 端编译进包，Web 端零开销）。
- **两层转发**：`xq-table-plus` tree 模式把插槽转给 `xq-tree-table`，用 `v-for` + 动态插槽名 `#[name]` 透传（仅 Web 分支）；非 Web 端仍只能拿到静态 `#cell`。
- **布尔语义不变**：`slot: true` / `slot="true"` 不产生动态插槽名，始终走 `#cell`；只有非布尔字符串才按名分发。
- **测试**：`tests/unit/xq-table-dynamic-slot.spec.ts`（jsdom 即 Web 分支，`vitest.config.ts` 已补 `#ifdef WEB` 的模板与脚本条件编译处理）。

### 2.4 选中状态模型（修正旧版缺陷）

- 内部维护 `checkedRowKeys: string[]`（响应式数组，蒸汽模式安全；不用 Set）。
- 行选中 = `checkedRowKeys.includes(rowKeyOf(row))`；`rowKey` 必传（无 rowKey 降级用索引字符串，并在控制台 warn）。
- 全选/半选/清空等方法只改内部数组，**不写回 props.data**（旧版 `row[selectionKey] = true` 直接改源数据，跨页面复用数据源时互相污染）。
- 半选判断：`checkedRowKeys.length > 0 && < data.length`（空数据不算半选，修正旧版 `indeterminate = some()` 在 0 选中时误判的边界——旧版 noChecked/indeterminate 优先级靠 class 组合，迁移时直接用三态函数收紧）。

### 2.5 依赖复用

| 能力 | 复用 | 状态 |
|---|---|---|
| 复选框 | 自绘（同旧插件，半选需要自绘；`xq-checkbox` 无半选态） | 样式 token 化 `--xq-*` |
| 排序箭头 | `xq-icon`：`sort`（无序）/ `arrow-up` / `arrow-down` | ✅ 已内置 |
| 筛选/列设置图标 | `xq-icon`：`filter` / `setting` | ✅ 已内置 |
| 筛选弹层 / 列显隐弹层 | `xq-popup`（bottom） | ✅ |
| 空态 / 加载 | `xq-empty` / `xq-loading` | ✅ |
| 文本省略 | 自建 `xq-line-clamp-1~3`（旧实现的 SCSS 循环去掉 nvue 分支，uni-app x 全端 `-webkit-line-clamp` 可用） | 新增几行样式 |
| tooltip | 不做气泡（uni-tooltip 不可用），溢出省略 + `showOverflowTooltip` 降级为点击单元格 emit `cell-click` 由业务处理 | 取舍 |

## 3. API 设计

### 3.1 `xq-table` Props（兼容旧插件）

| Prop | 类型 | 默认 | 说明 |
|---|---|---|---|
| `data` | `XqTableRow[]` | `[]` | 行数据（旧插件 `tableData` 保留别名） |
| `columns` | `XqTableColumn[]` | `[]` | 列定义，见 3.2（支持 `v-model:columns` 双向绑定供列显隐用） |
| `stripe` | `boolean` | `true` | 斑马纹 |
| `border` | `boolean` | `false` | 纵向边框 |
| `loading` | `boolean` | `false` | 加载中 |
| `height` | `number` | `-1` | 表体高度，传入则固定表头内部滚动 |
| `rowKey` | `string` | `''` | 行唯一键字段，selection 必需 |
| `emptyText` | `string` | i18n 暂无数据 | 走 `useLocale` 文案通道 |
| `showHeader` | `boolean` | `true` | 隐藏表头 |
| `defaultSort` | `{ prop: string, order: 'asc' \| 'desc' }` | — | 初始排序 |
| `showColumnSetting` | `boolean` | `false` | 右上角列设置入口（旧插件齿轮默认常驻 → 改为显式开启） |
| `storageKey` | `string` | `''` | 列显隐持久化 key（原 `localCloumnKeys` 改正拼写），空则不持久化 |
| `customClass` / `customStyle` | `string` | `''` | 通用扩展位 |

### 3.2 `XqTableColumn`

| 字段 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `prop` / `title` | `string` | — | 字段名 / 表头文案（兼容旧 `key`/`label` 读取） |
| `type` | `'index' \| 'selection'` | — | 特殊列（`expand` 不做） |
| `width` / `minWidth` | `number`（px） | — | 列宽 / 最小宽；都不传 flex:1 均分 |
| `align` / `thAlign` / `tdAlign` | `'left' \| 'center' \| 'right'` | `'left'` | 对齐 |
| `sortable` | `boolean \| 'custom'` | `false` | 本地排序；`'custom'` 只发事件 |
| `formatter` | `(row, rowIndex) => string` | — | 优先于直接取值 |
| `fixed` | `'left' \| 'right'` | — | P2 固定列 |
| `showOverflowTooltip` | `boolean` | `false` | 溢出单行省略（多行走插槽自控） |
| `visible` / `disabled` | `boolean` | `true` / `false` | 列显隐 / 显隐弹窗中锁定 |
| `slot` | `boolean` | `false` | 该列内容走 `#cell` 插槽（按 `prop` 匹配） |
| `filters` / `filterMethod` | `FilterItem[]` / `(value, row) => boolean` | — | P2 表头筛选 |
| `sortMethod` | `(a, b) => number` | — | 自定义比较函数 |

### 3.3 Events / Methods / Slots

**Events**：
`selection-change(rows)`、`select(row, index)`、`select-all(rows)`、`sort-change({ prop, order })`、`filter-change({ prop, values })`、`row-click(row, index)`、`cell-click({ row, prop, index })`、`update:columns(columns)`。

**defineExpose**：`toggleRowSelection(row, selected?)`、`clearSelection()`、`toggleAllSelection()`、`getSelectionRows()`、`sort(prop, order)`、`clearSort()`。（旧插件五件套 + sort/clearSort；旧版 `toggleRowSelection` 收数组索引，现收行对象。）

**Slots**：`#cell{ row, column, rowIndex }`、`#header{ column, columnIndex }`、`#empty`、`#footer`（合计行/分页挂载位）。

### 3.4 文档与演示接入

- `common/docs.ts` 的 `table` 条目扩全 props/events/slots。
- `demo-table.uvue` 按项目规范扩：每属性一节（stripe/border/loading/height/selection/slot/排序/列显隐），最后一节 table + `xq-pagination` 组合示例（对齐旧插件演示场景）。

## 4. 关键取舍（不做清单）

| 砍掉项 | 理由 |
|---|---|
| ~~uni-tr/th/td 组合式 API~~（旧决策已作废：基础组合组件已实现，见 §2.1） | — |
| 树形数据 / 展开行 / 多级表头 / 合并单元格 / span-method | 移动端场景少 + 蒸汽模式模板分支与布局成本高 |
| 虚拟滚动 | 大数据用分页；后续如需可基于 uni-app x `list-view` 另做「长列表表格」变体，不复用本组件 |
| 溢出 tooltip 气泡 | uni-tooltip 不可用；降级为省略 + `cell-click` |
| 旧插件 `events` 列级回调（在列配置里写函数） | 与 `@sort-change` 全局监听重复，且函数进列配置会让 types.ts 不可序列化（持久化场景冲突），删除；旧用户迁移成本低（改名挂到组件事件即可） |
| 旧插件齿轮常驻 | 改 `showColumnSetting` 显式开启，默认不入侵外观 |

## 5. 分期计划

| 期 | 内容 | 规模 |
|---|---|---|
| **P0 地基** | ~~已完成（单组件实现）~~ → 已迁移到双层架构 | — |
| **P1 交互核心** | ~~已完成（单组件实现）~~ → 已迁移到双层架构 | — |
| **架构重构（已完成）** | `xq-table/xq-tr/xq-th/xq-td` 基础组合组件（provide/inject 替代 `$parent` 实例链）；原数据驱动实现更名 `xq-table-plus` 二次封装基础组件；demo 增组合式示例；docs.ts 拆 table（基础）/ tablePlus（封装）条目 | 5 组件 |
| **P2 增强** | `fixed` 固定列（左右区块 + scroll 同步）、表头筛选、列显隐弹层 + 持久化（`v-model:columns`）、`#footer` 合计行 | 需实测滚动同步 |
| **P3 评估后再定** | 展开行、`list-view` 长列表表格变体 | — |

P0+P1 完成 demo 扩展与 docs.ts 全量补录，五端编译验证（`cli.exe publish web|mp-weixin` + 三端 appResource，命令见项目约束）。

## 6. 风险与待确认

1. **固定列滚动同步（P2 最大风险）**：蒸汽模式 `scroll-view` `@scroll` 高频改状态驱动 transform 的帧率需真机验证；不行则降级「固定列不随动，仅首屏固定」或砍掉 fixed。
2. **插槽作用域类型**：蒸汽模式 slot props 需为可静态推断类型，`{ row, column, rowIndex }` 中 row 为 `XqTableRow`（放宽为 `Record<string, any>` 后 UTS 端类型推断）需编译验证；不行则 slot 只传 `rowIndex`，row 由业务从 data 自取。
3. **列宽像素对齐**：固定表头双区块方案中表头/表体列宽必须同源计算（同一函数产出），否则滚动错位；百分比与 px 混用要统一为 px 优先。
4. **`Record<string, any>` 在 App 端 UTS 的空值表现**：单元格 `row[prop]` 为 null/undefined 的渲染分支要兜底为空串。
5. **待用户确认**：
   - 列显隐 + 持久化是否进首版（P2 默认保留旧插件能力，但它让组件耦合 storage）；
   - `border` 默认值（false）；
   - 旧 API 别名（`tableData`/`label`/`key`）保留到哪个版本。

## 7. 验证记录（2026-11-29）

**五端编译**（临时副本 `C:\Users\admin\AppData\Local\Temp\xq-ui-verify`，xq-ui 全量同步）：Web、mp-weixin、app-android、app-ios、app-harmony 全部编译成功，无新增错误。

**真实工程 dev 服务器验证**（`http://localhost:5173/#/pages/componentsC/table/index`，390px 移动视口）：

- 页面完整渲染：基础用法（斑马纹）、组合式基础表格（排序图标/状态标签）、边框与对齐等全部示例正常，控制台 0 错误（xq-popup 在真实工程编译正常）。
- 固定表头横向滚动同步双向验证通过：表头滚 60 → 表体 60（两侧 scroll 事件各 1 次，`:scroll-left` 属性同步为 60）；表体滚 120 → 表头 120；复位 0 → 两侧 0。
- **环境注意事项**：内置浏览器标签页在后台时渲染管线冻结（`requestAnimationFrame` 不触发），程序化 `scrollLeft` 赋值不派发 scroll 事件——此前多次"同步失败"均为此环境伪影。用 CDP 验证滚动行为前必须先把标签切到前台（`BrowserTabs` select + position active），并以 rAF 是否触发作为渲染管线健康探针。
- `content-width`（列宽和）撑开横向滚动在真实工程同样生效：326px 容器内 scrollWidth 550。

## 8. 第二轮：用户反馈修复（2026-11-30）

用户反馈 6 条：文档没了 / 左右滑不动内容被截断 / 滑动时表头抖动 / 排序图标换双三角且支持外部传入 / 表头筛选面板未实现 / 可配置固定表头。

### 8.1 修复清单

| 反馈 | 根因 | 修复 |
|---|---|---|
| 文档没了 | demo 用 `name="table-plus"` 查文档，`docs.ts` 的 key 是 `tablePlus`，`getDoc` 返回 null 整块不渲染 | demo 改 `tablePlus`，并补 `table` / `tr` / `th` / `td` 四个文档表 |
| 左右滑不动 | 固定表头模式是 `vertical scroll-view > horizontal scroll-view` 嵌套，外层裁切、手势被吞 | 见 8.2 架构调整 |
| 表头抖动 | 表头 / 表体两个 scroll-view 靠 `scroll-left` 同步；uni Web 端 `scroll-left` 用 `transform` 过渡 300ms，`transitionend` 后才落位 | 见 8.2 架构调整 |
| 排序图标 | 原用 `sort` / `arrow-up` / `arrow-down` 三个字体图标 | CSS border 自绘上下双实心三角，激活方向高亮主题色；`xq-th` 新增 `sortAscIcon` / `sortDescIcon` / `sortIconSize`，列定义同名透传 |
| 筛选面板 | 未实现 | `xq-table-plus` 新增列字段 `filters` / `filteredValue` / `filterMultiple` / `filterMethod`，props `filterWidth` / `filterMaxHeight` / `confirmText` / `resetText`，事件 `filter-change`，expose `getFilters` / `clearFilters`；面板按参考图还原（复选列表 + 分隔线 + 确定 / 重置，无遮罩，锚定表头下方） |
| 可配置固定表头 | 只有 `height`（表体内部滚动） | 新增 `fixedHeader`（表头吸到外层滚动容器）+ `stickyTop` |

### 8.2 固定表头架构调整（按平台条件编译）

**Web / 小程序（`#ifndef APP`）**：表头与表体放在**同一个容器**内，表头 `position: sticky`。
- `plain`：自身是 `direction="horizontal"` 的 scroll-view，高度随内容，纵向随页面。
- `fixed`（`height > 0`）：自身是 `direction="all"` 的 scroll-view，高度 = height，表头吸在容器顶部。**单容器横向天然同步，不存在两个滚动区、零延迟、零抖动**，彻底替代原「双 scroll-view + scroll-left 同步」。
- `sticky`（`fixedHeader`）：自身是纯 view 不滚动，表头吸到外层滚动容器；横向 / 纵向由外层 `direction="all"` 的 scroll-view 提供。
- 三个必须显式放开的 overflow（Web 端 `uni-app uni-view { overflow: hidden }` 是全局默认，会截断 sticky 的滚动参照）：`.xq-table__inner` / `.xq-table--sticky` / `.xq-table-plus` 根节点。

**App 端（`#ifdef APP`）**：App 不支持 `position: sticky`（编译报 `property value sticky is not supported`，文档建议用 sticky 组件）。
- `plain`：单个横向 scroll-view。
- `fixed`：保留「双 scroll-view + scroll-left 同步」（App 原生 scroll-view 响应 scroll-left 变化，不走 Web 的 transform 过渡）。
- `sticky`：表头用 `xq-sticky` 包裹。

### 8.3 验证

- 五端编译全部成功：Web、mp-weixin、app-android、app-ios、app-harmony。
- 真实工程（5173，390px 视口）数据验证：文档 5 个 API 表；排序双三角 8 个、激活上三角 `rgb(64,128,255)`；筛选图标 2 个；`fixed` 与 `sticky` 两种模式纵向吸顶 + 横向表头表体同步均通过；控制台 0 warn 0 error。
- 视觉模型截图确认：排序双三角与激活态、自定义单箭头图标、筛选面板位置与内容、两种固定表头表头吸顶且列对齐，全部符合预期。
- 筛选交互：勾选「旗舰店」→ 确定 → 表格剩 3 行、tip「当前筛选：shop=旗舰店」、图标变蓝；重置 → 恢复 5 行。

### 8.4 已知限制与注意事项

- **Web 端 `fixedHeader` 需要外层滚动容器**，且从 sticky 表头到该滚动容器之间不能再有 `overflow: hidden` 的 view（Web 端 view 默认 hidden）；组件自身已放开，但业务侧中间若再包 view 需自行设 `overflow: visible`。
- **App 端 `fixed` 模式仍是双 scroll-view 同步**，理论上有 1 帧延迟，需真机确认是否可感知。
- `scroll-x` / `scroll-y` 属性在 uni-app x 已废弃，统一用 `direction`（`none | all | horizontal | vertical`）。
- 真实触摸手势无法在 IDE 内置浏览器验证（`Input.*` 被宿主禁用），横向滑动 / 吸顶均为程序化滚动 + 视觉截图验证。
