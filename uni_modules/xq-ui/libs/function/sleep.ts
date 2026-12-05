/** 延时，用于 `await sleep(20)` 简写 */
export function sleep(value: number = 30): Promise<boolean> {
	return new Promise((resolve) => {
		setTimeout(() => {
			resolve(true)
		}, value)
	})
}

export default sleep
