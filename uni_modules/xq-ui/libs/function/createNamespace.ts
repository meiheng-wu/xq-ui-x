/**
 * 生成 BEM 风格类名工具。
 *
 * App 端只支持 class 选择器、蒸汽模式不支持关系选择器，
 * 所以每个节点都必须带完整的类名，不能用 `.a .b` 或 `::before`。
 */
export function createNamespace(prefix: string) {
	const block = `xq-${prefix}`
	return {
		/** 块名：xq-button */
		block,
		/** 元素类名：xq-button__text */
		element(element: string): string {
			return `${block}__${element}`
		},
		/** 修饰符类名：xq-button--primary */
		modifier(modifier: string): string {
			return `${block}--${modifier}`
		},
	}
}
