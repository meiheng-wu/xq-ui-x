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
 * 说明：uni-app x 内置 pinia 3.0.4，项目未安装 pinia 依赖时
 * `import { createPinia } from 'pinia'` 由编译器自动指向内置运行时。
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
