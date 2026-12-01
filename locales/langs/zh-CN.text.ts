/**
 * 原文直译语言包（中文原文做 key）。
 *
 * 用法：模板中 `$tt('提交')`，切到英文显示 "Submit"。
 * 规则：中文原文即 key，这里只登记「中文 → 其他语言」的映射，
 *      未登记的原文原样返回，所以漏翻不会显示 key，开发期零成本。
 */
export default {
	// ---- 通用动作 ----
	'提交': 'Submit',
	'保存': 'Save',
	'取消': 'Cancel',
	'确定': 'Confirm',
	'确认': 'Confirm',
	'删除': 'Delete',
	'编辑': 'Edit',
	'返回': 'Back',
	'下一步': 'Next',
	'上一步': 'Prev',
	'搜索': 'Search',
	'重置': 'Reset',
	'添加': 'Add',
	'复制': 'Copy',
	'复制链接': 'Copy link',
	'关闭': 'Close',
	'展开': 'Expand',
	'收起': 'Collapse',
	'刷新': 'Refresh',
	'刷新页面': 'Refresh page',
	'更多': 'More',
	'加载中...': 'Loading...',
	'没有更多了': 'No more',
	'暂无数据': 'No data',
	'请输入内容': 'Please enter content',
	'提交成功': 'Submitted',
	'保存成功': 'Saved',
	'删除成功': 'Deleted',
	'操作成功': 'Success',
	'提交失败': 'Submit failed',
	'保存失败': 'Save failed',
	'删除失败': 'Delete failed',
	'操作失败': 'Operation failed',
} as const
