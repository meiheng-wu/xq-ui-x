/** 返回 min ~ max 之间的随机整数（含两端） */
export function random(min: number, max: number): number {
	if (min >= 0 && max > 0 && max >= min) {
		const gab = max - min + 1
		return Math.floor(Math.random() * gab + min)
	}
	return 0
}

export default random
