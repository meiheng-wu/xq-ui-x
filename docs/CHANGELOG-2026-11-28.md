# 改动记录：2026-11-28

> 本轮改动主题：**样式全面迁移 SCSS + 演示应用重构为三页签结构 + 主题系统落地 + 文档补全**。
> 组件库 API 无破坏性变更，新增内容详见下文。

## 0. 样式全面迁移 SCSS

- 主题文件：`theme/index.css` 删除，改为 `theme/index.scss`。亮色 / 暗色 token 各放一个 SCSS map（键同名、值不同），`xq-theme-vars` mixin 用 `@each` 展开为 `--xq-*` 声明；值用插值输出避免编译器改写颜色格式；Web 强制块由 `$important` 参数追加 `!important`。增删主题变量只需改两个 map。
- 全部含样式块的 `.uvue`（共 21 个：`App.uvue`、13 个示例组件、1 个页面、6 个库组件）的 style 块改为 `<style lang="scss">`；另有 5 个纯挂载的详情页没有 style 块。目前只是加了语言标记，样式内容未改，后续可逐步改写为 BEM 嵌套（`&--primary` 等）。
- 注意：SCSS 的块注释里不能出现字面 `#{}`（会被求值导致 `Expected expression` 错误），注释需写成"插值输出"。
- 引入方式同步更新：`<style lang="scss">` + `@import '@/uni_modules/xq-ui/theme/index.scss';`
- 验证状态：已用独立 sass 编译器校验全部 21 个样式块与主题文件（退出码 0，主题产物含 152 个 `--xq-*` 声明、暗黑媒体查询、Web 强制块）。**HBuilderX 的 Web / Android 真实编译尚未通过验证**，需在正常打开的 HBuilderX 中重新执行。

## 1. 演示应用：三页签结构

`pages/index/index.uvue` 改造为三页签容器页，底部导航由 `demo-tabbar` 组件承担（不再使用 `pages.json` 的原生 tabBar），页面只负责挂载页签内容与页面跳转。

| 页签 | 内容组件 | 说明 |
|---|---|---|
| 组件 Components | `components/demo-home/` | 分类导航列表，点击后 emit `select`，页面调 `uni.navigateTo` 跳详情 |
| 工具 Utils | `components/demo-utils/` | Composable 与工具函数清单，列表项可点开可运行示例 |
| 设置 Settings | `components/demo-settings/` | 主题模式 / 自定义主题色 / 语言 / 导航样式 |

配套改动：

- **删除**：`pages/theme/theme`、`pages/feedback/toast`、`demo-theme`、`demo-toast`、`demo-home/types.ts`（主题与 Toast 能力并入「设置」与「工具」页签，不再单开页面）。`pages.json` 剩 6 个页面。
- **新增**：`components/demo-tabbar/`（底部导航，支持 `classic` 经典 / `float` 悬浮两种形态）、`components/demo-tabs/`（分段选择器）、`components/demo-list/`（演示列表条目）、`components/demo-page/` + `components/demo-section/`（演示外壳）。
- **页面与组件解耦规则**（`docs/PLAN.md` 第 2 节）：页面只挂载示例组件与处理跳转；示例内容全在 `demo-` 组件里；组件只 `emit` 不跳转；示例登记表集中在 `demo-home` 的 `groups`。
- **演示偏好集中管理**：`utils/demo-prefs.ts`，含 zh-CN / en-US 双语文案（`t()` / `setLocale()`）、tabbar 样式（`setTabbarMode()`）、自定义主题色（`setPrimaryColor()`，Web 专属）、响应式 `useDemoPrefs()`。

## 2. 主题系统落地

本轮补齐了主题在 **Web 端** 的实现，App 端逻辑不变（真机验证待做）。

### 行为

| 模式 | App 端 | Web 端 |
|---|---|---|
| `auto` | `uni.setAppTheme('theme')` 联动系统，媒体查询自动切换 | `@media (prefers-color-scheme)` 自动切换，`uni.onHostThemeChange` 同步状态 |
| `light` / `dark` 强制 | `uni.setAppTheme` 强制 | 给 `body` 与所有 `uni-page-body` 追加 `xq-theme-light` / `xq-theme-dark` 类覆盖 |

### 关键实现（踩坑记录）

1. **App 端只支持 class 选择器**：`body.xq-theme-light` 这类「元素+类」选择器在 uvue 编译报错 `Selector body.xq-theme-light is not supported`。解决：Web 专属样式全部用 `/* #ifdef WEB */ ... /* #endif */` 条件编译隔离，App 编译器不处理。
2. **强制类必须打在 `body` / `uni-page-body` 上**：Web 编译后 `page` 选择器变为这两个元素，且变量定义在元素自身；类打在 `html` 上不生效。
3. **覆盖需要 `!important`**：强制块的变量声明同时要压过亮色默认块与暗色媒体查询块。
4. **页面跳转会新建 `uni-page-body`**：`initTheme()` 里用 `MutationObserver` 观察 `document.body`，发现未带主题类的新页面节点后补上类。

### 持久化与初始化

- 用户手动切换后 `uni.setStorageSync('xq-ui-theme-mode', mode)`；默认值不落库。
- `initTheme()` 只在 `App.uvue` 的 `onLaunch` 调一次；`config.theme.force = true` 时每次启动强制 `defaultMode`。

### 自定义主题色（Web 专属）

设置页提供 5 个预设色 + 恢复默认。实现为把 `--xq-color-primary` 及其 `-dark` / `-disabled` / `-light` 派生色以内联样式写到页面节点上，暗黑下派生色也随媒体查询覆盖。**App 端暂不支持**，规划后续版本处理。

## 3. 预览服务器

Web 产物编译后（`Xq UI X/unpackage/dist/build/web`）用静态服务器预览：

```bash
cd "c:\Users\admin\Desktop\xq\xq-uniappx-ui\Xq UI X\unpackage\dist\build\web"
npx --yes serve -l 5173 .
```

外部浏览器访问 `http://localhost:5173/`。

注意事项：

- **不要把命令接管道**（如 `| head -10`），会截断进程导致 assets 404。
- 修改源码后需重新编译 Web 产物再刷新：`"D:\dev\HBuilderX\cli.exe" publish web --project "c:\Users\admin\Desktop\xq\xq-uniappx-ui\Xq UI X"`。

## 4. 浏览器实测结论（端口 4173 期间验证）

| 项目 | 结果 |
|---|---|
| 三页签切换 | 通过 |
| 经典 / 悬浮底部导航即时切换 | 通过（`--classic` → `--float`） |
| 中英文切换 | 通过（页签变 Components / Utils / Settings） |
| 首页点「Button 按钮」跳详情 | 通过（渲染 22 个按钮） |
| 亮 / 暗 / 跟随系统切换与持久化 | 通过（背景变量 `#111827` ↔ `#f3f4f6`） |

## 5. 文档（本次新增）

| 文件 | 内容 |
|---|---|
| `docs/CHANGELOG-2026-11-28.md` | 本文档：改动记录与踩坑说明 |
| `docs/COMPONENTS.md` | 组件使用文档：安装、主题、6 个组件与 3 个 Composable、10 个工具函数的 API 表与示例 |
| `README.md`（根） | 补文档索引与 5173 预览说明 |

## 6. 未验证 / 待办

- Android / iOS 真机运行未做（暗黑联动 `uni.setAppTheme` 未实测）。
- 自定义主题色 App 端实现（标注"规划中"）。
- `xq-icon` 内置图标字体（`.ttf` + 码点表）未接入。
- 云打包预校验被 DCloud 账号手机号验证阻塞。
- **Web 预览产物当前为空**：`Xq UI X/unpackage/dist/build/web` 在 SCSS 迁移后的失败编译中被清空，`http://localhost:5173/` 暂无内容，需重新编译 Web 产物后恢复。
- SCSS 迁移后的 HBuilderX 真实编译（Web / Android）尚未验证通过。

## 7. 事故记录：HBuilderX 无法打开（2026-11-28 11:19 – 14:40）

**现象**：双击 HBuilderX 图标，程序闪退、窗口不出现。

**原因**：自动化脚本在命令行沙箱内执行了 `cli open`，拉起一个 HBuilderX 实例（PID 29224）。该实例的窗口不会显示在用户桌面上，但进程一直存活。之后用户正常双击时，新进程检测到已有实例（日志 `isSecondary: true`），把启动指令转发给它后自行退出，并记录 `Cannt find HX Window to activate`——表现为"打不开"。

**处理**：确认该实例无未保存内容后结束进程，用户重新双击即可正常打开。

**连带影响**：
- `cli project open --path` 把项目重复导入了一次，IDE 项目列表里出现两个 `Xq UI X`，需在界面中删除多余的一个。
- 该后台实例的编译服务未正常工作，所有 `publish` 在 0.3 秒内失败且无报错，并清空了 Web 输出目录。

**教训**：
1. 不要用命令行/沙箱启动 GUI 程序；需要 HBuilderX 时请用户自己打开。
2. 编译失败且无错误输出时，先怀疑环境（实例状态、窗口是否可见），不要反复重试，更不要用 `git stash` 回滚用户工作区去"二分"——未跟踪的改动（如被 gitignore 的 `uni_modules`）不会被 stash 还原，容易造成状态不一致。
3. 排查结论要有日志证据。此前"编译器版本 5.02 与 IDE 不匹配"的判断是看错了包（`uniapp-cli-vite` 实际为 `5.34.2026102821`，与 IDE 5.34 匹配），属于误判。

---

# 第二轮改动（2026-11-29）：图标集 + 按钮并集

## 8. xq-icon 内置图标集

- 图标源：[Material Symbols Rounded](https://fonts.google.com/icons)（Apache License 2.0），fonttools 可变字体实例化（FILL=0 / wght=400 / GRAD=0 / opsz=24）后子集裁剪，产物 `uni_modules/xq-ui/static/font/xq-icons.ttf`（116 glyphs，含 `loading` / `refresh-loading` 旋转字形，码点 e9d0 / e863）。
- 码点表：`uni_modules/xq-ui/libs/icon/codes.ts`，导出 `iconNames` / `iconCodes` / `getIconCode` / `ICON_FONT_FAMILY`；`libs/index.ts` 统一导出。
- `xq-icon` 改造：`name` 传内置图标名渲染字体图标（含 `/` 或 `data:` 前缀仍走图片分支）；`imgMode` 默认改 `widthFix`；补 `touchstart` 事件。`@font-face` 注册在 `theme/index.scss`。
- demo：图标列表页展示全部 116 个图标（分类 + 名称）。

## 9. xq-button API 并集 + xq-button-group

- 目标：完善按钮 API。`type`/`plain`/`hairline`/`loading`/`block` 等为基础语义；`text`/`bg`/`link`/`dashed`/`color`/`autoInsertSpace`/`nativeType` 为扩展语义；`textValue`/`icon`/`loadingText`/`throttleTime`/`hover*` 为扩展语义。
- 新增 `XqButtonType` 的 `danger` 别名与 `XqButtonNativeType`（`button`/`submit`/`reset`）。
- 文字按钮三形态用类名 `xq-button__text--{plain|textbtn|link}-` 前缀；`color` 传主色时各形态自动派生文字/边框色。
- 图标：`icon` 属性接内置图标集（`iconSize`/`iconColor`/`iconTop` 可调），loading 时自动隐藏；loading 图标用 `loading` 旋转字形渲染（静态字形，无动画，见已知限制）。
- `autoInsertSpace`：两个中文字符间自动插空格（仅对 `textValue` 生效）。
- 插槽：`default`（纯文本）/ `content`（富内容）/ `icon`。**蒸汽模式运行时读不到插槽文本内容**，故提供 `textValue` 属性 + `slotHasText` 存在性判断（`!!slots.default`）替代，富文本内容用 `content` 插槽。
- 新组件 `xq-button-group`：`size`/`type`/`disabled` 统一下发（provide/inject），相邻按钮自动贴合（非 App 端用相邻选择器）。
- 已知限制：小程序开放能力 `open-type`（分享/授权/客服）必须由原生 `<button>` 承载，uni-app x 组件根节点是 `view`，无法直接透传；`openType` 属性仅参数保留，已写入文档注意事项。`dashed` 在 APP-ANDROID / APP-HARMONY 条件编译退化实线。

## 10. 演示与文档同步

- `demo-button.uvue` 重写：覆盖 text/link/plain/dashed 形态、danger/自定义主色、尺寸/高度/字号、图标与 loading、自动插空格、节流、两组按钮组。浏览器 CDP 实测 44 个按钮渲染与样式全部正常（danger 红色、紫 #7c3aed、高 56/字 18、图标、空格插入）。
- `common/docs.ts` 更新 button 条目并新增 buttonGroup 条目；`docs/COMPONENTS.md` 按钮章节替换为并集版（含小程序开放能力说明）；`uni_modules/xq-ui/README.md` 按钮章节替换为并集版 + 新增 xq-button-group 章节，图标数量 114 → 116。
- H5 tabbar 修复：`App.uvue` 全局样式新增 `#ifdef H5` 块移除 `.uni-app--showtabbar uni-page-body::after` 占位块（根因：uni-app H5 为 tabbar 页追加 50px 占位与 flex scroll-view 叠加产生空隙）；`pages.json` 原生 tabBar 补齐 `static/tab/*.png` 图标（81×81，灰 #909399 / 蓝 #4080ff）。

## 11. 第二轮待办状态

| 事项 | 状态 |
|---|---|
| Web 编译 + 浏览器实测（button 并集） | 通过（44 个按钮渲染与样式全部正常） |
| Android 资源编译（蒸汽模式字节码） | 通过（29s，产物 `unpackage\resources\app-android`；仅历史警告 `xq-dropdown-item` 的 `overflow-y`，与本次无关） |
| 微信小程序编译（VDOM 模式） | 通过（25s，产物 `unpackage\dist\build\mp-weixin`，首次验证；开发者工具服务端口未开启仅影响自动拉起，不影响编译） |
| 支付宝小程序编译（VDOM 模式） | 通过（18s，产物 `unpackage\dist\build\mp-alipay`，首次验证；本机未配置支付宝开发者工具路径，仅影响 IDE 拉起） |
| 小程序真机 / 开发者工具内运行验证 | 未做（编译产物已生成，可在开发者工具中打开预览） |
| iOS 编译、真机验证 | 未做 |
| ripple 水波纹、`open-type` 全家桶 | 分析后明确不做（架构限制或收益低） |

> 备注：小程序端编译为 **VDOM 模式**（蒸汽模式仅 App/鸿蒙启用），`xq-button` 的 `slots.default` 存在性判断在两种模式下均兼容。

## 12. 第三轮改动（2026-11-29）：截图反馈修复

| 问题 | 根因 | 修复 |
|---|---|---|
| circle 圆形图标按钮图标不居中 | `.xq-button__icon` / `.xq-button__loading` 固定 `margin-right: 4px`，纯图标按钮被推向左侧 | 尾随间距改为 `--tail` 修饰类，仅在其后有文字/内容时生效；纯图标 / 纯加载按钮零偏移居中 |
| 点击按钮 toast 不居中 | `xq-toast` 组件本体从未实现（目录只有 service.ts），`useToast` 走 `uni.showToast` 兜底（位置固定底部/中上） | 新实现 `xq-toast.uvue`：fixed 全屏层默认居中，支持 `position`（top/center/bottom）、内置图标类型（success/error/warning/info/loading 旋转）、自定义图片、遮罩 mask、duration=0 常驻；`demo-page` 演示容器内置 `<xq-toast global />`；未挂载实例仍回退官方 API |
| 节流按钮看不到触发效果 | demo 只弹固定文案，无计数；组件无防抖 | `xq-button` 新增 `debounceTime` 防抖；demo「节流与按压」区新增防抖按钮与实时触发计数文本；「点击事件」toast 显示累计次数 |

涉及文件：`xq-button.uvue`（图标容器类 + debounce）、`xq-toast/xq-toast.uvue`（新增）+ `types.ts`、`demo-page.uvue`（挂 toast 实例）、`demo-button.uvue`、`demo-toast.uvue`（占位页改为真演示）、`docs/COMPONENTS.md`、`uni_modules/xq-ui/README.md`。

## 13. 第四轮改动（2026-11-29）：预览页标注跟进

| 问题 | 根因 | 修复 |
|---|---|---|
| 圆按钮 + 号图标垂直仍不居中 | 图标字体基线贴行盒底（ascent 1.11em / descent 0.11em），墨迹中心比几何中心高 0.5px@18px | 纯图标按钮加 `ICON_VERTICAL_OFFSET_EM = 0.028` 向下补偿（canvas 像素扫描实测校准；水平居中已由 margin 修复达成，dx=0） |
| loading 图标不转动 | 之前用内置 `loading` 字体字形（静态，无动画） | 按用户方案改为 **view + 单边 border + 圆角 50% 旋转**：`.xq-button__loading` 渲染为 ring 圆环（`@keyframes xq-button-spin` 0.8s），`loadingSize` 定尺寸、颜色自动跟随文字色/类型色；`xq-toast` 的 loading 同步改为同款 ring（28px） |

浏览器 CDP 实证：ring transform 处于旋转矩阵状态（动画 running）；纯图标按钮墨迹中心与按钮中心重合（806.8 = 806.8）。涉及文件：`xq-button.uvue`、`xq-toast.uvue`、`docs/COMPONENTS.md`（已知限制改为补偿系数说明）。

## 14. 第五轮改动（2026-11-29）：按钮组边框修复

| 问题 | 根因 | 修复 |
|---|---|---|
| 按钮组第一个按钮（左）左边框丢失 | `.xq-button--in-group` 对组内所有按钮一刀切去掉左边框与全部圆角，未区分首/中/尾 | 改为 **JS 注册制**：`xq-button-group` 通过 provide 暴露 `register/unregister`，子按钮 setup 时按插槽顺序注册并拿到 `first / middle / last / single` 位置修饰符类；圆角与边框取舍按位置分配（first 保左侧圆角与左边框、只去右侧；middle 全去；last 反之） |

层叠注意：组位置规则必须放在 `xq-button` 样式表**末尾**——同名优先级按样式表顺序取胜，需压过 `shape` 的 `border-radius` 简写。浏览器 CDP 实证：square 三连组 `6px 0 0 6px / 全直角 / 0 6px 6px 0`，round 两连组 `999px 0 0 999px / 0 999px 999px 0`，首按钮左边框 0.8px 恢复。涉及文件：`xq-button-group.uvue`（重写注入协议）、`xq-button.uvue`（消费位置类 + 样式迁移）。

## 15. 第六轮改动（2026-11-29）：xq-badge 能力增强

| 问题 | 根因 | 修复 |
|---|---|---|
| 徽标右上角圆角被切掉 | uni-app x 的 `view` 默认裁切溢出内容，凸出角外的徽标被父容器裁剪 | 根节点显式 `overflow: visible` |
| 无法指定徽标贴在哪个角 | 旧实现写死 top/right 定位 | 新增 `position`（top-right / top-left / bottom-right / bottom-left，默认 top-right） |

新增 API：

| Props | 说明 |
|---|---|
| `position` | 贴附角，四角任选 |
| `offset` | `[top, right]` px 偏移，未传项用内置基准 -8/-10 |
| `isCenter` | 徽标中心与角点重合，按角分支生成 `position/top/right/bottom/left` + `transform: translate(±50%, ±50%)`（translate-x/y 单属性 App 端不支持，故用标准 transform），生效时 offset 失效 |
| `hidden` | 隐藏，优先于 `show` |
| `showZero` | 值为 0 是否显示（默认 true） |
| `isDot` | dot 别名 |
| `bgColor` / `textColor` | 自定义颜色，bgColor 优先于 type |
| `badgeClass` / `badgeStyle` | 等价形式 |
| `content` 插槽 | 自定义徽标内容 |
| `size` 增加 `mini` | `scale(0.8)` |

浏览器 CDP 实证（badge 页 viewId c42625）：四角位置全部正确（top-right 凸出 8/10px、borderRadius 9px 完整无裁切）；旧 demo 兼容（value=6 top -8px right -10px、`:absolute=false` 并排 relative、dot 8x8 圆点）；`rootOverflow: "visible"` 确认。

文档同步：`uni_modules/xq-ui/README.md` 新增 badge 章节并集 props 表；`types.ts` 补齐 `XqBadgeSize` 的 `'mini'`（样式已有 `--mini` 类但类型缺失，此前永不生效）。

涉及文件：`xq-badge.uvue`（重写）、`types.ts`、`demo-badge.uvue`（新增贴附位置 / 偏移与中心重合 / 自定义颜色三 section）、`common/docs.ts`（badge 条目重写）、README.md。

## 16. 第六轮补充（2026-11-29）：徽标凸出仍被祖先容器裁切的修复

用户截图反馈「贴附位置」四角徽标凸出部分仍被切掉。根因不在组件：badge 根节点自身的 `overflow: visible` 生效（产物 CSS 与计算样式均确认），真正裁切源是**紧贴包裹徽标的 `.demo-badge__row`**——uni-app x Web 端框架基础样式含 `uni-app uni-view, ... { overflow: hidden }`（所有 view 默认裁切，与 App 端对齐），row 的上边缘与按钮上边缘重合（几何实测 327 = 327），凸出 8px 全部落进裁切区。

修复：`demo-badge.uvue` 的 `.demo-badge__row` 显式 `overflow: visible`（组件无法干预祖先容器）。其余 hidden 祖先（demo-section 等）均有 ≥16px 内边距，凸出量落在 padding box 内不受影响。

浏览器 CDP 实证（viewId c42625，重编译后）：四角凸出量 top 8 / left 10 / bottom 8 / right 10px 全部正确；`document.elementFromPoint` 对四个角凸出区域命中测试全部落在徽标子树内（证明可见可点）；row 计算值 `overflow: visible` 确认。

涉及文件：`demo-badge.uvue`（容器样式）、`docs/COMPONENTS.md` 与 `README.md`（裁切说明改为祖先链配合，附 Web 框架默认规则的出处）。

## 17. 第七轮改动（2026-11-29）：xq-tag 能力增强

实现模式与 `xq-button` 一致：颜色派生走 `resolveThemeColor` 内联样式，避免 App 端同名选择器优先级陷阱；关闭图标改用内置 `xq-icon`（旧版为 `✕` 字符）。

新增 API：

| Props | 说明 |
|---|---|
| `effect` | light 浅色底（默认，原形态）/ dark 实底反白 / plain 白底描边；`plain` 属性保留，等价 `effect="plain"`，显式 `effect` 非 light 时优先 |
| `danger` 类型 | `type="danger"` 为 `error` 别名 |
| `size` 增加 `mini` | 高 16px |
| `shape` 增加 `roundLeft` / `roundRight` | 单侧胶囊 |
| `color` | 自定义主色作背景与描边，主题色名或色值 |
| `bgColor` / `borderColor` / `textColor` | 自定义背景/边框/文字色；`bgColor` 优先于 `color`，`borderColor` 优先于派生描边 |
| `fontSize` / `bold` | 字号精调与加粗 |
| `borderRadius` | 自定义圆角，优先于 shape 预设 |
| `disabled` | 半透明置灰，不派发 `click` / `close` |

行为说明：`dark` + `default` 类型底色取 info 灰；关闭图标颜色优先链 `textColor` > dark 反白 > 类型色 > 灰，dark + 自定义底色时内联白色；`close` 带 `.stop` 不冒泡到 `click`。默认尺寸高度保持 24px 与旧版一致，无破坏性变更。

涉及文件：`xq-tag.uvue`（重写）、`types.ts`（`XqTagType` 增 `danger`、`XqTagSize` 增 `mini`、新增 `XqTagEffect`、`XqTagShape` 增单侧胶囊）、`demo-tag.uvue`（新增主题 / 单侧胶囊 / 自定义颜色 / 禁用与移除示例）、`common/docs.ts`、`docs/COMPONENTS.md`、`uni_modules/xq-ui/README.md`。

## 18. 第八轮改动（2026-11-29）：xq-image 预览改造（预览走官方接口）

决策：**不做自定义图片预览组件**（原 `docs/PLAN-image-preview.md` 规划留档，后期有需求再做）；预览统一用官方 `uni.previewImage`。修复旧实现的两个问题：多图预览没传 `current` 索引（永远从第一张开始）；`preview` 点击在失败态分支之后，失败时无法预览（保持现状：失败重试优先）。

`xq-image` 新增 API（与 uni 原生并集）：

| 类别 | 内容 |
|---|---|
| `fit` | 五值（fill/contain/cover/none/scale-down），内部映射 uni `mode`；`scale-down`/`none` 以 contain 近似；`fit` 优先于 `mode`，原生 `mode` 原样保留 |
| `lazy` | 透传原生 `lazy-load` |
| `showMenuByLongpress` | 透传原生 |
| `previewSrcList` | 优先于 `previews` |
| `initialIndex` | 初始预览索引，`-1` 时自动取 `src` 在列表中的位置 |
| `previewOptions` | `indicator` / `loop` / `longPressActions` 透传官方接口（仅 App 端生效，Web 不支持 loop） |
| `placeholder` / `error` 插槽 | 自定义加载占位与失败态（蒸汽模式下模板 `$slots` 判定不可靠，用 `useSlots()`） |
| `showPreview(index?)` / `closePreview()` expose | `uni.closePreviewImage` |
| `load` 事件 | （`loaded` 保留为兼容别名，两者同时触发） |
| `show` 事件 | 预览层打开 |

涉及文件：`xq-image.uvue`、`types.ts`（`fitToMode` 映射 + `XqImagePreviewOptions`）、`demo-image.uvue`（fit 四格 / 插槽 / 多图预览定位 / showPreview 示例）、`common/docs.ts`、`docs/COMPONENTS.md`。

## 19. 第九轮改动（2026-11-29）：xq-checkbox / xq-checkbox-group 重写

重写 API，并修复两个既有问题：

1. **`change` 载荷反向**：旧实现先 `toggle` 再 `emit('change', !isChecked)`，发出的是切换前状态；现改为发出切换后的新状态。
2. **独立使用无 v-model**：旧实现只有内部 `localChecked`，外部不可控；现在单项支持 `v-model`（`modelValue` + `trueValue` / `falseValue`），组内仍由 group 的数组驱动。
3. 勾选标记由 `✓` 文本字符改为内置 `xq-icon name="check"`，避免多端字体差异。

新增 API：

| 类别 | 内容 |
|---|---|
| 独立 v-model | `modelValue` + `trueValue` / `falseValue`（支持 boolean / string / number）；`checked` 非受控初始值 |
| 组内标识 | 新增 `value`，匹配优先级 `value ?? name` |
| 形状/颜色 | `shape`、`activeColor` 提升到 group 下发，子项可覆盖 |
| 尺寸 | `size` 支持 `small / default / large` 与数值（px）；数值档勾选框取 0.6、文字取 0.8 并 clamp；`iconSize` / `labelSize` 精调 |
| 文字 | `labelColor`、`labelDisabled`（只点勾选框切换） |
| 状态 | `indeterminate` 半选态（仅样式）、`border` 带边框（选中态主题浅底） |
| 数量限制 | group `min` / `max`（0 不限制），超限拦截并通过 `useToast` 提示（`tip` 默认 true） |
| 布局 | group `width` 下发每项宽度、`wrap` 横向换行 |
| 文档表 | `common/docs.ts` 拆成 `checkbox`（19 条 props）与 `checkbox-group`（15 条 props）两个条目，属性名去掉组件前缀；`demo-api` 新增 `title` 属性，演示页分别渲染「Checkbox API（单项）」与「CheckboxGroup API（分组）」两张表 |

涉及文件：`xq-checkbox.uvue`（重写）、`xq-checkbox/types.ts`（新增 `XqCheckboxSize`）、`xq-checkbox-group.uvue`（重写，provide 扩展 + min/max 提示）、`demo-checkbox.uvue`（新增独立 v-model / 尺寸 / 形状颜色 / 半选全选 / 边框与 labelDisabled / 数量限制 / 宽度换行示例）、`common/docs.ts`。

## 20. 第十轮改动（2026-11-29）：xq-radio / xq-radio-group 重写

重写 API，与第 19 节 checkbox 同一套模式：

| 类别 | 内容 |
|---|---|
| 独立 v-model | `modelValue` + `update:modelValue`（string / number / boolean），等于 `value` / `name` 即选中；单选语义下已选中项重复点击不触发 `change` |
| 组内标识 | 新增 `value`（string / number），匹配优先级 `value ?? name`；布尔值走 `name`（规避 Vue Boolean 类型转换把缺省值变成 `false`） |
| 形状/颜色 | `shape`（circle 默认 / square）、`activeColor` 提升到 group 下发，子项可覆盖 |
| 尺寸 | `size` 支持 `small / default / large` 与数值（px）；数值档圆框取 0.6、文字取 0.8 并 clamp；`iconSize` / `labelSize` 精调，圆点直径取圆框 0.55 |
| 文字 | `labelColor`、`labelDisabled`（只点圆框切换） |
| 状态 | `border` 带边框（选中态主题浅底） |
| 布局 | group `width` 下发每项宽度、`wrap` 横向换行 |
| 文档表 | `common/docs.ts` 拆成 `radio`（15 条 props）与 `radio-group`（12 条 props）两个条目，属性名去掉组件前缀；演示页分别渲染「Radio API（单项）」与「RadioGroup API（分组）」两张表 |

涉及文件：`xq-radio.uvue`（重写）、`xq-radio/types.ts`（新增 `XqRadioSize`）、`xq-radio-group.uvue`（重写，provide 扩展）、`demo-radio.uvue`（新增独立使用 / 尺寸 / 形状颜色 / 边框与 labelDisabled / 宽度换行示例）、`common/docs.ts`。

## 21. 第十一轮改动（2026-11-29）：xq-popup 全面重写

本轮重写 `xq-popup`。旧版是 `v-if` 直出直消的简化层（无过渡、关闭按钮是字符 `✕`、无 inline / 下拉关闭 / 拦截 / 顶部安全区），本轮补齐全部能力，同时保留本项目旧属性作为兼容别名（库内 action-sheet / calendar / keyboard / loading-popup / picker 与场景页 notes 仍在消费旧写法，不能断）。

| 类别 | 内容 |
|---|---|
| 方向 | `mode` 新增 `inline`（不进浮层、直接嵌入页面流）；`position` 保留为兼容别名，显式传值时优先 |
| 尺寸 | `length`（left/right 宽、top/bottom 高，支持 auto / 百分比）、`width` / `height`（优先于 length）；`maxHeight` 保留兼容 |
| 过渡 | 新增进场 / 退场动画：先绘制起始态一帧再切终态，关闭播完 `duration` 再卸载；`zoom` 仅 center 生效；`duration=0` 无过渡 |
| 事件 | 新增 `open` / `opened` / `close` / `closed` 时序事件；`maskClick` 改为 `click-mask`（无消费方） |
| 遮罩 | `maskCloseAble`（`maskClosable` 别名）、`maskCustomStyle`（连字符键）、遮罩淡入淡出 |
| 外观 | `borderRadius` 只加在朝向屏幕内侧的边、`bgColor`、`marginTop`（仅 center）、`zIndex` 默认走全局 `zIndex.popup`；`round` 保留为兼容开关（默认 `true` 取 12，保持旧消费方视觉；显式 `borderRadius` 优先） |
| 关闭图标 | 改用 `xq-icon` 字体图标；新增 `closeIcon` / `closeIconPosition`（`closeIconPos` 别名）/ `closeIconColor` / `closeIconSize`，四角位置，自带 32px 命中区 |
| 安全区 | 新增 `safeAreaInsetTop`（取 `statusBarHeight`，top/left/right 生效）；`safeAreaInsetBottom` 改为取真实 `useSafeArea().bottom`，bottom/left/right 生效 |
| 下拉关闭 | 新增 `showDragBar`（把手恒可下拉）/ `closeOnSlideDown`（内容区）/ `slideDownThreshold` / `scrollId` + `setScrollTop()` expose |
| 拦截 | 新增 `beforeClose`（同步 / Promise，返回 false 取消；拦截期间加锁防重入） |
| 受控 | 新增 `popup` prop：`false` 时只派发 `close` 不回写 v-model |
| 插槽 | 新增 `drag` 插槽自定义拖拽条 |
| 挂载 | App 端改走 `root-portal` 挂到窗口根节点，脱离页面 `scroll-view` 裁剪；VDOM 端 `position: fixed` 兜底 |
| 演示页 | `demo-popup` 从 3 节扩到 14 节，对齐参考文档示例结构（弹出方向 / inline / 尺寸 / 外观 / 遮罩显隐 / 遮罩样式与层级 / 关闭图标 / 安全区 / 过渡 / 下拉关闭 / before-close / 受控关闭 / 事件计数） |
| 文档 | `common/docs.ts` popup 记录补齐 36 条 props / 6 个事件 / 2 个插槽 / 1 个 expose；`COMPONENTS.md` 新增「反馈组件 → xq-popup」章节 |

涉及文件：`xq-popup.uvue`（重写）、`xq-popup/types.ts`（新增 `XqPopupMode` / `XqPopupCloseIconPos` / `XqPopupBeforeClose`）、`demo-popup.uvue`（重写）、`common/docs.ts`、`docs/COMPONENTS.md`。

## 21. 第十一轮改动（2026-11-29）：xq-action-sheet 重写并修复遮罩关闭 bug

重写组件，并修复一个既有 bug：

1. **遮罩点击关闭不回写 v-model（bug 修复）**：旧实现把 `xq-popup` 的 `@update:show` 只用来发 `close` 事件，不回写 `show`，点遮罩后外层 `show` 仍为 `true`，面板收起后无法再次打开。现在遮罩 / 下拉手势触发的关闭统一走 `requestClose`，发一次 `close(source)` 并回写 `show=false`。
2. **模板缩进错乱修复**：旧文件选项列表一段缩进层级错位（内容仍能渲染，但破坏可读性）。

新增 API（对齐参考文档）：

| 类别 | 内容 |
|---|---|
| 顶部提示 | `tips`（文字）/ `tipsColor` / `tipsFontSize`（默认 13px） |
| 取消按钮 | `cancelBtn`（false 连同分隔条一起隐藏）/ `cancelText`（留空走内置 i18n `xqActionSheet.cancelText`）/ `cancelColor` |
| 选项增强 | `subText` 副标题（旧 `description` 兼容别名）/ `fontSize`（单项），`color` / `fontSize` 也可组件级下发、单项覆盖 |
| 关闭控制 | `asyncClose`（点击选项不自动收起，由调用方回写 show）/ `maskCloseAble` / `borderRadius` / `zIndex` / `length` / `customClass` / `customStyle` |
| 事件 | 新增 `click(index)`（对齐参考文档语义）、`close(source)` 携带来源 `'select' \| 'cancel' \| 'mask' \| 'slide-down' \| 'programmatic'`；移除旧 `title` / `description` props（由 `tips` 与副标题承接） |
| 插槽 | `default`：items 为空时承载自定义菜单内容 |
| Expose | `close()` |

语义对齐说明：一轮收起只派发一次 `close`；点击选项关闭只派发 `select` / `click`、不派发 `close`；父层直接置 `show=false` 时组件兜底补发 `close('programmatic')`。`asyncClose` 只作用于「点击选项」，取消 / 遮罩 / 下拉始终立即收起。

涉及文件：`xq-action-sheet.uvue`（重写）、`xq-action-sheet/types.ts`（新增 `XqActionSheetTips` / `XqActionSheetCloseSource`，item 增加 `subText` / `fontSize`）、`demo-action-sheet.uvue`（重写为六个示例：基础 / 提示 / 副标题 / 禁用与危险项 / 异步关闭 / 无取消按钮）、`common/docs.ts`（action-sheet 条目补齐 18 条 props / 5 个事件 / 1 个插槽 / 1 个 expose）、`docs/COMPONENTS.md`（新增「反馈组件 → xq-action-sheet」章节）。
