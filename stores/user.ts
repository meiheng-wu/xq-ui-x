/**
 * 用户 Store：演示 pick 定向持久化（token 持久化，草稿不持久化）。
 */
import { computed, ref } from 'vue'
import { defineStore } from 'pinia'

export interface UserProfile {
	id: string
	name: string
	avatar: string
}

export const useUserStore = defineStore(
	'user',
	() => {
		// state
		const token = ref<string>('')
		const profile = ref<UserProfile>({ id: '', name: '', avatar: '' })
		/** 未持久化字段：仅本次会话有效 */
		const draft = ref<string>('')

		// getters
		const isLogin = computed((): boolean => token.value.length > 0)
		const displayName = computed((): string => profile.value.name || '未登录')

		// actions
		function login(name: string): void {
			token.value = `token-${Date.now()}`
			profile.value = {
				id: '1001',
				name,
				avatar: '',
			}
		}

		function logout(): void {
			token.value = ''
			profile.value = { id: '', name: '', avatar: '' }
		}

		function setDraft(text: string): void {
			draft.value = text
		}

		return { token, profile, draft, isLogin, displayName, login, logout, setDraft }
	},
	{
		// 只持久化 token 与 profile，draft 不落盘
		persist: {
			pick: ['token', 'profile'],
		},
	}
)
