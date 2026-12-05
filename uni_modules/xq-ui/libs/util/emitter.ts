/**
 * 轻量事件总线。
 * 零依赖，支持命名空间、一次性监听、返回解绑函数。
 *
 * 说明：事件总线承载异构 payload（toast / modal / 业务自定义事件），
 * 回调签名必须是 `(...args: any[]) => void` 才能让 `(payload: XqToastPayload) => void`
 * 这类具体签名的监听器直接注册（strictFunctionTypes 逆变规则）。
 * 这是 TS 社区公认的 any 例外（同 mitt / EventEmitter 的类型设计），并已加注释说明。
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Handler = (...args: any[]) => void

export class Emitter {
	private events: Map<string, Set<Handler>> = new Map()

	/** 监听事件，返回解绑函数 */
	on(event: string, handler: Handler): () => void {
		if (!this.events.has(event)) {
			this.events.set(event, new Set())
		}
		this.events.get(event)!.add(handler)
		return () => this.off(event, handler)
	}

	/** 监听一次 */
	once(event: string, handler: Handler): () => void {
		const wrapper: Handler = (...args) => {
			this.off(event, wrapper)
			handler(...args)
		}
		return this.on(event, wrapper)
	}

	/** 触发事件 */
	emit(event: string, ...args: unknown[]): void {
		const set = this.events.get(event)
		if (!set) {
			return
		}
		Array.from(set).forEach((handler) => {
			try {
				handler(...args)
			} catch (e) {
				console.error('[xq-ui] emitter handler error:', e)
			}
		})
	}

	/** 解绑事件；不传 handler 则解绑该事件全部监听 */
	off(event: string, handler?: Handler): void {
		if (!handler) {
			this.events.delete(event)
			return
		}
		this.events.get(event)?.delete(handler)
	}

	/** 清空所有监听 */
	clear(): void {
		this.events.clear()
	}
}

let emitter: Emitter | null = null

/** 获取全局单例事件总线 */
export function mitt(): Emitter {
	if (emitter === null) {
		emitter = new Emitter()
	}
	return emitter
}

export default mitt
