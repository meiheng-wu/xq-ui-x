/**
 * 剪贴板。
 */
export function setClipboardData(data: string, showToast: boolean = true): Promise<void> {
	return new Promise((resolve, reject) => {
		uni.setClipboardData({
			data,
			showToast,
			success: () => resolve(),
			fail: (e) => reject(e),
		})
	})
}

export function getClipboardData(): Promise<string> {
	return new Promise((resolve, reject) => {
		uni.getClipboardData({
			success: (res) => resolve(res.data),
			fail: (e) => reject(e),
		})
	})
}

export const clipboard = {
	set: setClipboardData,
	get: getClipboardData,
}

export default clipboard
