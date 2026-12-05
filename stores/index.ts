/**
 * Pinia 装配入口：createPinia + 持久化插件。
 *
 * ```ts
 * // main.ts
 * import { createPinia } from 'pinia'
 * import pinia from './stores'
 * app.use(pinia)
 * ```
 *
 * 说明：uni-app x 内置 pinia，项目无需 npm 安装；
 * `import { createPinia } from 'pinia'` 由 HBuilderX 编译器自动指向内置运行时
 * （`@dcloudio/uni-cli-shared/lib/dom2/pinia`，本机 HBuilderX 5.x 为 3.0.4；
 * 一旦项目自己 npm 安装 pinia，编译器会优先用项目依赖）。
 * persistPlugin 只用 pinia.use / $state / $patch / $id 等稳定 API，2.x 与 3.x 通用。
 */
import { createPinia } from 'pinia'
import { persistPlugin } from './persist'

const pinia = createPinia()
pinia.use(persistPlugin)

export default pinia
export { persistPlugin }
export * from './persist'
export { useCounterStore } from './counter'
export { useUserStore } from './user'
