/** 打乱数组顺序（返回新数组，不修改原数组） */
function randomArray<T>(arr: T[]): T[] {
	const list = arr.slice()
	for (let i = list.length - 1; i > 0; i--) {
		const j = Math.floor(Math.random() * (i + 1))
		;[list[i], list[j]] = [list[j], list[i]]
	}
	return list
}

export default randomArray
