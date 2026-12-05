/** 生成全局唯一 id（36 进制时间戳 + 随机串） */
export function guid(len: number = 32, firstU: boolean = true, radix: number = 0): string {
	const chars = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz'.split('')
	const uuid: string[] = []
	radix = radix || chars.length
	if (len) {
		for (let i = 0; i < len; i++) uuid[i] = chars[0 | (Math.random() * radix)]
	} else {
		let r: number
		uuid[8] = uuid[13] = uuid[18] = uuid[23] = '-'
		uuid[14] = '4'
		for (let i = 0; i < 36; i++) {
			if (!uuid[i]) {
				r = 0 | (Math.random() * 16)
				uuid[i] = chars[i === 19 ? (r & 0x3) | 0x8 : r]
			}
		}
	}
	if (firstU) {
		uuid.shift()
		return `u${uuid.join('')}`
	}
	return uuid.join('')
}

export default guid
