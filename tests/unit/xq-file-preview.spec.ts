import { describe, it, expect, vi, afterEach, beforeAll } from 'vitest'
import { getFileExt, getFileNameFromUrl, getFileInfo, resolveFileExt, extFromDataUrl, isOverSizeLimit } from '../../uni_modules/xq-ui/libs/function/file-type'
import { parseDataUrl, looksLikeBase64, base64ToBytes, bytesToBase64, utf8Decode, utf8Encode } from '../../uni_modules/xq-ui/libs/function/base64'
import { parseMarkdown, parseInline, inlineToPlainText } from '../../uni_modules/xq-ui/libs/function/markdown'
import { parseCsv, detectDelimiter, toCsv } from '../../uni_modules/xq-ui/libs/function/csv'
import {
	resolveFileSource, guessFileName, guessFileExt, guessFileSize, isBase64Source, isRemoteUrl,
	base64SourceToBytes, extToMime, XqFileResolveError, releaseTempResources, releaseTempPath,
} from '../../uni_modules/xq-ui/libs/function/file-source'

describe('file-type 扩展名识别', () => {
	it('从文件名解析，统一小写', () => {
		expect(getFileExt('a.png')).toBe('png')
		expect(getFileExt('Report.PDF')).toBe('pdf')
		expect(getFileExt('readme.MD')).toBe('md')
	})

	it('去掉 query / hash，多级扩展取末级', () => {
		expect(getFileExt('https://x.com/a/b.xlsx?token=abc#frag')).toBe('xlsx')
		expect(getFileExt('archive.tar.gz')).toBe('gz')
		expect(getFileExt('index.d.ts')).toBe('ts')
	})

	it('无扩展名 / 隐藏文件 / 空串返回空', () => {
		expect(getFileExt('noext')).toBe('')
		expect(getFileExt('.gitignore')).toBe('')
		expect(getFileExt('')).toBe('')
		expect(getFileExt('https://x.com/path/')).toBe('')
	})

	it('中文文件名与本地路径', () => {
		expect(getFileExt('合同终稿.docx')).toBe('docx')
		expect(getFileExt('file:///sdcard/Download/照片.JPG')).toBe('jpg')
		expect(getFileExt('wxfile://tmp_123.jpeg')).toBe('jpeg')
	})

	it('getFileNameFromUrl 取末段，data: 返回空', () => {
		expect(getFileNameFromUrl('https://x.com/a/b/c.pdf?x=1')).toBe('c.pdf')
		expect(getFileNameFromUrl('data:image/png;base64,AAAA')).toBe('')
	})

	it('resolveFileExt 优先级 type > name > url，data URL 走 mime', () => {
		expect(resolveFileExt('.PDF', '', '')).toBe('pdf')
		expect(resolveFileExt('', 'a.docx', 'https://x.com/b.xlsx')).toBe('docx')
		expect(resolveFileExt('', '', 'https://x.com/b.xlsx')).toBe('xlsx')
		expect(resolveFileExt('', '', 'data:image/png;base64,AAAA')).toBe('png')
		expect(extFromDataUrl('data:application/pdf;base64,AAAA')).toBe('pdf')
	})
})

describe('file-type 类型元数据', () => {
	it('大类映射', () => {
		expect(getFileInfo('png').kind).toBe('image')
		expect(getFileInfo('svg').kind).toBe('image')
		expect(getFileInfo('pdf')).toMatchObject({ kind: 'document', doc: 'pdf' })
		expect(getFileInfo('docx')).toMatchObject({ kind: 'document', doc: 'word' })
		expect(getFileInfo('xlsx')).toMatchObject({ kind: 'document', doc: 'excel' })
		expect(getFileInfo('pptx')).toMatchObject({ kind: 'document', doc: 'ppt' })
		expect(getFileInfo('md')).toMatchObject({ kind: 'markdown', isText: true })
		expect(getFileInfo('csv')).toMatchObject({ kind: 'csv', isText: true })
		expect(getFileInfo('json')).toMatchObject({ kind: 'text', isText: true })
		expect(getFileInfo('log')).toMatchObject({ kind: 'text', isText: true })
		expect(getFileInfo('xyz')).toMatchObject({ kind: 'unknown', isText: false })
	})

	it('isOverSizeLimit 16MB 边界', () => {
		const limit = 16 * 1024 * 1024
		expect(isOverSizeLimit(limit)).toBe(false)
		expect(isOverSizeLimit(limit + 1)).toBe(true)
	})
})

describe('base64 工具', () => {
	it('parseDataUrl 识别 mime / ext / base64 标记', () => {
		const p = parseDataUrl('data:image/png;base64,iVBORw0KGgo=')
		expect(p.isDataUrl).toBe(true)
		expect(p.mime).toBe('image/png')
		expect(p.ext).toBe('png')
		expect(p.isBase64).toBe(true)
		expect(p.payload).toBe('iVBORw0KGgo=')
		expect(parseDataUrl('https://x.com/a.png').isDataUrl).toBe(false)
	})

	it('looksLikeBase64 排除普通 URL', () => {
		expect(looksLikeBase64('iVBORw0KGgo=')).toBe(true)
		expect(looksLikeBase64('https://example.com/a.png')).toBe(false)
		expect(looksLikeBase64('abc')).toBe(false)
	})

	it('base64 编解码往返（含 UTF-8 中文）', () => {
		const text = '你好，世界 Hello 🎉'
		const bytes = utf8Encode(text)
		const b64 = bytesToBase64(bytes)
		expect(base64ToBytes(b64)).toEqual(bytes)
		expect(utf8Decode(base64ToBytes(b64))).toBe(text)
	})

	it('base64ToBytes 对标准样例解码正确', () => {
		// "Hello" → SGVsbG8=
		expect(utf8Decode(base64ToBytes('SGVsbG8='))).toBe('Hello')
		// 空串
		expect(base64ToBytes('')).toHaveLength(0)
	})
})

describe('markdown 行内语法', () => {
	const types = (text: string) => parseInline(text).map((n) => n.type)

	it('粗体 / 斜体 / 删除线 / 行内代码', () => {
		expect(parseInline('**粗**')[0]).toMatchObject({ type: 'bold', children: [{ type: 'text', text: '粗' }] })
		expect(parseInline('*斜*')[0]).toMatchObject({ type: 'italic' })
		expect(parseInline('~~删~~')[0]).toMatchObject({ type: 'strike' })
		expect(parseInline('`code`')[0]).toMatchObject({ type: 'inlineCode', text: 'code' })
	})

	it('链接与图片', () => {
		expect(parseInline('[文字](https://a.com)')[0]).toMatchObject({ type: 'link', url: 'https://a.com' })
		expect(parseInline('![alt](https://a.com/x.png)')[0]).toMatchObject({ type: 'image', alt: 'alt', url: 'https://a.com/x.png' })
	})

	it('自动链接与转义', () => {
		expect(parseInline('<https://a.com>')[0]).toMatchObject({ type: 'link', url: 'https://a.com' })
		// 相邻文本会合并为一个 text 节点
		expect(parseInline('\\*不是斜体\\*')).toEqual([{ type: 'text', text: '*不是斜体*' }])
		expect(parseInline('a\\*b')).toEqual([{ type: 'text', text: 'a*b' }])
	})

	it('未闭合标记按普通文本处理', () => {
		expect(types('**未闭合')).toEqual(['text'])
		expect(parseInline('**未闭合')[0].text).toBe('**未闭合')
	})

	it('inlineToPlainText', () => {
		expect(inlineToPlainText(parseInline('**a** *b* `c` [d](https://e)'))).toBe('a b c d')
	})
})

describe('markdown 块级语法', () => {
	const blockTypes = (src: string) => parseMarkdown(src).map((b) => b.type)

	it('标题 h1-h6', () => {
		const blocks = parseMarkdown('# 一\n## 二\n### 三\n#### 四\n##### 五\n###### 六')
		expect(blocks.map((b) => b.level)).toEqual([1, 2, 3, 4, 5, 6])
	})

	it('段落、分隔线、引用', () => {
		const blocks = parseMarkdown('段落一\n\n---\n\n> 引用内容')
		expect(blockTypes('段落一\n\n---\n\n> 引用内容')).toEqual(['paragraph', 'hr', 'quote'])
		expect(blocks[2].children?.[0].type).toBe('paragraph')
	})

	it('围栏代码块保留内容与语言', () => {
		const blocks = parseMarkdown('```ts\nconst a = 1\n```')
		expect(blocks[0]).toMatchObject({ type: 'code', lang: 'ts' })
		expect(blocks[0].body).toBe('const a = 1')
	})

	it('有序 / 无序 / 任务列表', () => {
		const ul = parseMarkdown('- a\n- b')[0]
		expect(ul.type).toBe('list')
		expect(ul.ordered).toBe(false)
		expect(ul.children?.length).toBe(2)
		const ol = parseMarkdown('1. 一\n2. 二\n3. 三')[0]
		expect(ol.ordered).toBe(true)
		expect(ol.start).toBe(1)
		const task = parseMarkdown('- [ ] 待办\n- [x] 完成')[0]
		expect(task.children?.[0]).toMatchObject({ type: 'listItem', task: true, checked: false })
		expect(task.children?.[1]).toMatchObject({ type: 'listItem', task: true, checked: true })
	})

	it('列表嵌套', () => {
		const list = parseMarkdown('- a\n  - a1\n  - a2\n- b')[0]
		const first = list.children?.[0] as { children?: unknown[] }
		expect(first.children?.length).toBe(1)
	})

	it('表格：表头 / 对齐 / 行', () => {
		const blocks = parseMarkdown('| 左 | 中 | 右 |\n|:--|:-:|--:|\n| 1 | 2 | 3 |\n| 4 | 5 | 6 |')
		expect(blockTypes('| a | b |\n|---|---|\n| 1 | 2 |')).toEqual(['table'])
		expect(blocks[0].head?.length).toBe(3)
		expect(blocks[0].aligns).toEqual(['left', 'center', 'right'])
		expect(blocks[0].rows?.length).toBe(2)
	})

	it('段落内换行合并为单段落', () => {
		expect(parseMarkdown('第一行\n第二行')).toHaveLength(1)
	})
})

describe('csv', () => {
	it('基础逗号分隔 + 表头', () => {
		const r = parseCsv('姓名,年龄\n张三,20\n李四,30')
		expect(r.head).toEqual(['姓名', '年龄'])
		expect(r.rows).toEqual([['张三', '20'], ['李四', '30']])
	})

	it('引号内逗号与转义引号', () => {
		const r = parseCsv('a,b\n"x,1","he said ""hi"""')
		expect(r.rows[0]).toEqual(['x,1', 'he said "hi"'])
	})

	it('引号内换行', () => {
		const r = parseCsv('a\n"line1\nline2"')
		expect(r.rows).toHaveLength(1)
		expect(r.rows[0][0]).toBe('line1\nline2')
	})

	it('自动识别分号 / 制表符', () => {
		expect(detectDelimiter('a;b;c;d')).toBe(';')
		expect(detectDelimiter('a\tb\tc\td')).toBe('\t')
		expect(detectDelimiter('a,b')).toBe(',')
	})

	it('toCsv 往返', () => {
		const rows = [['a,1', 'b"c'], ['d', 'e']]
		expect(parseCsv('h1,h2\n' + toCsv(rows)).rows).toEqual(rows)
	})
})

describe('file-source 判定与推断', () => {
	it('来源判定', () => {
		expect(isRemoteUrl('https://a.com/x.png')).toBe(true)
		expect(isRemoteUrl('file:///sdcard/a.png')).toBe(false)
		expect(isBase64Source('data:image/png;base64,AAAA')).toBe(true)
		expect(isBase64Source('iVBORw0KGgo=')).toBe(true)
		expect(isBase64Source('https://a.com/x.png')).toBe(false)
	})

	it('文件名 / 扩展名 / 大小推断', () => {
		expect(guessFileName({ name: '合同.pdf' })).toBe('合同.pdf')
		expect(guessFileName({ url: 'https://a.com/b/c.docx?x=1' })).toBe('c.docx')
		expect(guessFileName({ url: 'data:image/png;base64,AAAA' })).toBe('file.png')
		expect(guessFileExt({ url: 'https://a.com/c.docx' })).toBe('docx')
		expect(guessFileExt({ data: new ArrayBuffer(1), name: 'a.XLSX' })).toBe('xlsx')
		expect(guessFileExt({ data: new ArrayBuffer(1) })).toBe('')
		expect(guessFileSize({ size: 123 })).toBe(123)
		expect(guessFileSize({ data: new ArrayBuffer(10) })).toBe(10)
		expect(guessFileSize({ url: 'https://a.com/x.png' })).toBe(-1)
	})

	it('base64SourceToBytes 剥离 Data URL 前缀', () => {
		expect(Array.from(base64SourceToBytes('data:text/plain;base64,SGVsbG8='))).toEqual([72, 101, 108, 108, 111])
		expect(extToMime('png')).toBe('image/png')
		expect(extToMime('xyz')).toBe('application/octet-stream')
	})
})

describe('file-source 归一化（Web 分支）', () => {
	// jsdom 未实现 URL.createObjectURL / revokeObjectURL，打桩为 blob: 前缀伪 URL
	beforeAll(() => {
		let seq = 0
		vi.stubGlobal('URL', Object.assign(URL, {
			createObjectURL: () => `blob:mock/${++seq}`,
			revokeObjectURL: () => {},
		}))
	})
	afterEach(() => releaseTempResources())

	it('ArrayBuffer 来源 → Blob URL，文本类带 text', async () => {
		const bytes = utf8Encode('# 标题\n正文')
		const r = await resolveFileSource({ data: bytes.buffer as ArrayBuffer, name: 'a.md' }, true)
		expect(r.kind).toBe('markdown')
		expect(r.source).toBe('data')
		expect(r.isTemp).toBe(true)
		expect(r.path.startsWith('blob:')).toBe(true)
		expect(r.text).toBe('# 标题\n正文')
		expect(r.size).toBe(bytes.length)
	})

	it('base64 字段来源 → Blob URL', async () => {
		const r = await resolveFileSource({ base64: 'data:image/png;base64,iVBORw0KGgo=', name: 'x.png' })
		expect(r.kind).toBe('image')
		expect(r.source).toBe('base64')
		expect(r.path.startsWith('blob:')).toBe(true)
	})

	it('url 为 Data URL → 自动落盘为 Blob URL（小程序 image 不支持 data:）', async () => {
		const r = await resolveFileSource({ url: 'data:image/png;base64,iVBORw0KGgo=' })
		expect(r.name).toBe('file.png')
		expect(r.ext).toBe('png')
		expect(r.source).toBe('base64')
		expect(r.path.startsWith('blob:')).toBe(true)
	})

	it('远程文本类 URL → fetch 文本，不下载', async () => {
		const text = 'hello text'
		const fetchMock = vi.fn(async () => ({ ok: true, status: 200, text: async () => text }))
		vi.stubGlobal('fetch', fetchMock)
		try {
			const r = await resolveFileSource({ url: 'https://a.com/note.txt' }, true)
			expect(r.source).toBe('url')
			expect(r.isTemp).toBe(false)
			expect(r.text).toBe(text)
			expect(r.path).toBe('https://a.com/note.txt')
		} finally {
			vi.unstubAllGlobals()
		}
	})

	it('远程图片 URL 直接用 URL（image / previewImage 原生支持）', async () => {
		const r = await resolveFileSource({ url: 'https://a.com/p.jpg' })
		expect(r.kind).toBe('image')
		expect(r.path).toBe('https://a.com/p.jpg')
		expect(r.isTemp).toBe(false)
	})

	it('远程文档 URL（Web）→ 下载为 Blob URL', async () => {
		const fetchMock = vi.fn(async () => ({ ok: true, status: 200, blob: async () => new Blob(['%PDF-1.4'], { type: 'application/pdf' }), headers: { get: () => 'application/pdf' } }))
		vi.stubGlobal('fetch', fetchMock)
		try {
			const r = await resolveFileSource({ url: 'https://a.com/d.pdf' })
			expect(r.kind).toBe('document')
			expect(r.path.startsWith('blob:')).toBe(true)
			expect(r.isTemp).toBe(true)
		} finally {
			vi.unstubAllGlobals()
		}
	})

	it('本地路径文本类 → fetch 读取', async () => {
		const fetchMock = vi.fn(async () => ({ ok: true, status: 200, text: async () => 'local' }))
		vi.stubGlobal('fetch', fetchMock)
		try {
			const r = await resolveFileSource({ url: 'file:///sdcard/a.json', name: 'a.json' }, true)
			expect(r.source).toBe('local')
			expect(r.text).toBe('local')
		} finally {
			vi.unstubAllGlobals()
		}
	})

	it('缺来源 / 超限 → 抛 XqFileResolveError(stage=resolve)', async () => {
		await expect(resolveFileSource({})).rejects.toMatchObject({ stage: 'resolve' })
		await expect(resolveFileSource({ data: new ArrayBuffer(1), size: 20 * 1024 * 1024, name: 'a.pdf' })).rejects.toBeInstanceOf(XqFileResolveError)
	})

	it('下载失败 → stage=download', async () => {
		const fetchMock = vi.fn(async () => ({ ok: false, status: 404, text: async () => '' }))
		vi.stubGlobal('fetch', fetchMock)
		try {
			await expect(resolveFileSource({ url: 'https://a.com/x.txt' }, true)).rejects.toMatchObject({ stage: 'download' })
		} finally {
			vi.unstubAllGlobals()
		}
	})

	it('网络层异常（断网 / CORS）被包装为 download 阶段错误，不漏出浏览器原始报错', async () => {
		vi.stubGlobal('fetch', vi.fn(async () => { throw new TypeError('Failed to fetch') }))
		try {
			const err = await resolveFileSource({ url: 'https://a.com/d.pdf' }).catch((e) => e)
			expect(err).toBeInstanceOf(XqFileResolveError)
			expect(err.stage).toBe('download')
			expect(err.code).toBe('downloadFail')
			expect(err.message).toContain('Download failed')
			// 浏览器原始报错保留在 detail，便于排查，不作为用户可见文案
			expect(err.detail).toContain('Failed to fetch')
		} finally {
			vi.unstubAllGlobals()
		}
	})

	it('Web：HTTP 200 但返回的是 HTML 页面（SPA 兜底 / 网关登录页）→ 判定下载失败，不把网页当文件保存', async () => {
		const fetchMock = vi.fn(async () => ({ ok: true, status: 200, blob: async () => new Blob(['<!DOCTYPE html>'], { type: 'text/html' }), headers: { get: () => 'text/html; charset=utf-8' } }))
		vi.stubGlobal('fetch', fetchMock)
		try {
			const err = await resolveFileSource({ url: '/static/not-exists.pdf', name: 'a.pdf' }).catch((e) => e)
			expect(err).toBeInstanceOf(XqFileResolveError)
			expect(err.stage).toBe('download')
			expect(err.code).toBe('downloadHtml')
			expect(err.message).toContain('web page instead of a file')
		} finally {
			vi.unstubAllGlobals()
		}
	})

	it('releaseTempPath 精确释放：只 revoke 登记过的 Blob URL，不碰业务自己的 URL', async () => {
		const revoked: string[] = []
		vi.stubGlobal('URL', Object.assign(URL, {
			createObjectURL: () => `blob:mock/precise`,
			revokeObjectURL: (u: string) => { revoked.push(u) },
		}))
		try {
			const r = await resolveFileSource({ base64: 'data:image/png;base64,AAAA', name: 'a.png' })
			// 业务自己的远程 URL 不在登记表里：调用释放不应报错也不应 revoke
			releaseTempPath('https://a.com/mine.png')
			expect(revoked).toEqual([])
			// 登记过的 Blob URL：revoke 一次，再调第二次不重复
			releaseTempPath(r.path)
			releaseTempPath(r.path)
			expect(revoked).toEqual(['blob:mock/precise'])
			// 空路径安全
			releaseTempPath('')
		} finally {
			vi.unstubAllGlobals()
		}
	})
})

describe('file-source 归一化（非 Web 分支：FileSystemManager 落盘）', () => {
	const savedDocument = globalThis.document
	afterEach(() => {
		releaseTempResources()
		Object.defineProperty(globalThis, 'document', { value: savedDocument, configurable: true, writable: true })
	})
	const withoutDom = () => {
		Object.defineProperty(globalThis, 'document', { value: undefined, configurable: true, writable: true })
	}

	it('ArrayBuffer → writeBytesToTempFile 落盘，路径在 USER_DATA_PATH 下', async () => {
		withoutDom()
		const writeSpy = vi.fn((o: any) => o.success({}))
		;(globalThis as any).uni.getFileSystemManager = () => ({ writeFile: writeSpy, readFile: (o: any) => o.success({ data: 'x' }), unlink: (o: any) => o.success({}) })
		const r = await resolveFileSource({ data: new ArrayBuffer(3), name: 'a.pdf' })
		expect(r.source).toBe('data')
		expect(r.isTemp).toBe(true)
		expect(r.path).toMatch(/^\/tmp\/xq_user_data\/xq_file_preview_\d+_\d+\.pdf$/)
		expect(writeSpy).toHaveBeenCalledTimes(1)
	})

	it('Data URL → 落盘', async () => {
		withoutDom()
		const writeSpy = vi.fn((o: any) => o.success({}))
		;(globalThis as any).uni.getFileSystemManager = () => ({ writeFile: writeSpy, readFile: (o: any) => o.success({ data: 'x' }), unlink: (o: any) => o.success({}) })
		const r = await resolveFileSource({ url: 'data:image/png;base64,iVBORw0KGgo=' })
		expect(r.ext).toBe('png')
		expect(r.path).toMatch(/\.png$/)
	})

	it('远程文档 → downloadFile 下载到临时路径', async () => {
		withoutDom()
		const dlSpy = vi.fn((o: any) => o.success({ statusCode: 200, tempFilePath: '/tmp/dl.pdf' }))
		;(globalThis as any).uni.downloadFile = dlSpy
		const r = await resolveFileSource({ url: 'https://a.com/d.pdf' })
		expect(r.path).toBe('/tmp/dl.pdf')
		expect(dlSpy).toHaveBeenCalledTimes(1)
	})

	it('远程文本 → downloadFile + readFile', async () => {
		withoutDom()
		;(globalThis as any).uni.downloadFile = (o: any) => o.success({ statusCode: 200, tempFilePath: '/tmp/dl.txt' })
		const readSpy = vi.fn((o: any) => o.success({ data: 'remote text' }))
		;(globalThis as any).uni.getFileSystemManager = () => ({ writeFile: (o: any) => o.success({}), readFile: readSpy, unlink: (o: any) => o.success({}) })
		const r = await resolveFileSource({ url: 'https://a.com/x.txt' }, true)
		expect(r.text).toBe('remote text')
		expect(readSpy).toHaveBeenCalledTimes(1)
	})

	it('落盘失败 → stage=resolve', async () => {
		withoutDom()
		;(globalThis as any).uni.getFileSystemManager = () => ({ writeFile: (o: any) => o.fail({ errMsg: 'disk full' }), readFile: (o: any) => o.success({ data: '' }), unlink: (o: any) => o.success({}) })
		await expect(resolveFileSource({ data: new ArrayBuffer(1), name: 'a.pdf' })).rejects.toMatchObject({ stage: 'resolve' })
	})

	it('非 Web：downloadFile 返回 200 但 Content-Type 为 HTML（网关登录页）→ 判定下载失败', async () => {
		withoutDom()
		;(globalThis as any).uni.downloadFile = (o: any) => o.success({ statusCode: 200, tempFilePath: '/tmp/login.html', header: { 'Content-Type': 'text/html' } })
		const err = await resolveFileSource({ url: 'https://a.com/d.pdf' }).catch((e) => e)
		expect(err).toBeInstanceOf(XqFileResolveError)
		expect(err.stage).toBe('download')
		expect(err.code).toBe('downloadHtml')
		expect(err.message).toContain('web page instead of a file')
	})

	it('非 Web：.html 文件本身返回 text/html 属正常，不误判', async () => {
		withoutDom()
		const readSpy = vi.fn((o: any) => o.success({ data: '<p>ok</p>' }))
		;(globalThis as any).uni.downloadFile = (o: any) => o.success({ statusCode: 200, tempFilePath: '/tmp/page.html', header: { 'Content-Type': 'text/html' } })
		;(globalThis as any).uni.getFileSystemManager = () => ({ writeFile: (o: any) => o.success({}), readFile: readSpy, unlink: (o: any) => o.success({}) })
		const r = await resolveFileSource({ url: 'https://a.com/page.html' }, true)
		expect(r.text).toBe('<p>ok</p>')
	})
})
