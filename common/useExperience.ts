/**
 * 演示应用的体验记录（对齐 uView 的 useExperience）：
 * 记录用户在每个组件页的互动（点赞 / 收藏 / 评分），并给出体验等级。
 */

const LOG_KEY = 'xq-demo-experience-logs'
const STATE_KEY = 'xq-demo-experience-state'
const FAV_KEY = 'xq-demo-favorites'

interface LogItem {
	key: string
	title: string
	action: string
	time: number
}

interface PageState {
	liked: boolean
	bookmarked: boolean
	rating: number
	interactions: number
}

const EMPTY: PageState = { liked: false, bookmarked: false, rating: 0, interactions: 0 }

function read<T>(key: string, fallback: T): T {
	try {
		const v = uni.getStorageSync(key)
		return v === '' || v == null ? fallback : (v as T)
	} catch (e) {
		return fallback
	}
}

function write(key: string, value: unknown) {
	try {
		uni.setStorageSync(key, value)
	} catch (e) {
		// ignore
	}
}

export function getPageState(key: string): PageState {
	const all = read<Record<string, PageState>>(STATE_KEY, {})
	return { ...EMPTY, ...(all[key] || {}) }
}

export function setPageState(key: string, state: PageState) {
	const all = read<Record<string, PageState>>(STATE_KEY, {})
	all[key] = state
	write(STATE_KEY, all)
}

export function recordAction(key: string, title: string, action: string): LogItem[] {
	const logs = read<LogItem[]>(LOG_KEY, [])
	logs.unshift({ key, title, action, time: Date.now() })
	const trimmed = logs.slice(0, 50)
	write(LOG_KEY, trimmed)
	return trimmed
}

export function getLogs(): LogItem[] {
	return read<LogItem[]>(LOG_KEY, [])
}

/** 体验等级：按互动过的不同页面数计算 */
export function getExperienceLevel(): { level: number; pages: number; next: number; percent: number } {
	const all = read<Record<string, PageState>>(STATE_KEY, {})
	const pages = Object.keys(all).length
	const level = Math.min(5, Math.floor(pages / 8) + 1)
	const base = (level - 1) * 8
	const next = level >= 5 ? pages : level * 8
	const percent = level >= 5 ? 100 : Math.round(((pages - base) / (next - base)) * 100)
	return { level, pages, next, percent }
}

/** 收藏列表 */
export interface FavoriteItem {
	path: string
	title: string
	desc: string
	time: number
}

export function getFavorites(): FavoriteItem[] {
	return read<FavoriteItem[]>(FAV_KEY, [])
}

/** 幂等：把某项设为收藏 / 取消收藏 */
export function setFavorite(item: FavoriteItem, on: boolean): void {
	const list = getFavorites().filter((f) => f.path !== item.path)
	if (on) {
		list.unshift({ ...item, time: Date.now() })
	}
	write(FAV_KEY, list)
}

export function isFavorite(path: string): boolean {
	return getFavorites().some((f) => f.path === path)
}
