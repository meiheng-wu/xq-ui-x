/**
 * 去除空格。
 * @param str 字符串
 * @param pos both（默认，两端）| left | right | all
 */
export function trim(str: string, pos: 'both' | 'left' | 'right' | 'all' = 'both'): string {
	if (!str) return ''
	const re = /\s+/g
	switch (pos) {
		case 'left':
			return str.replace(/^\s+/, '')
		case 'right':
			return str.replace(/\s+$/, '')
		case 'all':
			return str.replace(re, '')
		default:
			return str.replace(/^\s+|\s+$/g, '')
	}
}

export default trim
