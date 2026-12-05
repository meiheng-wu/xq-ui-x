#!/usr/bin/env node

/**
 * 更新日志同步脚本
 *
 * 根目录 CHANGELOG.md 为唯一日志源，本脚本把其中的「组件库专属」段落同步到插件根目录
 * uni_modules/xq-ui/changelog.md（uni_modules 插件市场规范要求插件根目录带 changelog.md）。
 *
 * 只同步被以下标记包住的内容，标记外的内容属于演示工程自身、不进组件库日志：
 *   <!-- xq-ui:library-start -->
 *   <!-- xq-ui:library-end -->
 *
 * 用法:
 *   node scripts/sync-changelog.js          同步（内容一致时不写盘）
 *   node scripts/sync-changelog.js --check  只校验两份日志是否一致，不一致退出码 1（可用于 CI）
 *   node scripts/sync-changelog.js --staged git pre-commit 钩子入口（见 scripts/install-hooks.js）：
 *                                          仅当 CHANGELOG.md 在本次暂存区时触发；不一致则同步并把
 *                                          目标文件加入暂存区，保证两份日志同一次提交内一致
 */

const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const rootDir = path.resolve(__dirname, '..');
const sourcePath = path.join(rootDir, 'CHANGELOG.md');
const targetPath = path.join(rootDir, 'uni_modules', 'xq-ui', 'changelog.md');

const START_MARK = '<!-- xq-ui:library-start -->';
const END_MARK = '<!-- xq-ui:library-end -->';

const normalize = (text) => text.replace(/\r\n?/g, '\n');
const isCheckMode = process.argv.includes('--check');
const isStagedMode = process.argv.includes('--staged');

if (isStagedMode) {
  const staged = execFileSync('git', ['diff', '--cached', '--name-only', '-z', '--', 'CHANGELOG.md'], {
    cwd: rootDir,
    encoding: 'utf8',
  });
  // 没有暂存 CHANGELOG.md 时静默放行：只改代码的提交不应被日志同步打断
  if (staged.length === 0) process.exit(0);
}

if (!fs.existsSync(sourcePath)) {
  console.error(`❌ 找不到日志源文件：${path.relative(rootDir, sourcePath)}`);
  process.exit(1);
}

const raw = normalize(fs.readFileSync(sourcePath, 'utf8'));

/**
 * 从日志源中切出组件库专属内容：两个标记之间的部分。
 * 返回拼好文件头的完整 changelog 文本。
 */
function extractLibraryChangelog(text) {
  const startIdx = text.indexOf(START_MARK);
  const endIdx = text.indexOf(END_MARK);
  if (startIdx < 0 || endIdx < 0 || endIdx < startIdx) {
    console.error(`❌ CHANGELOG.md 缺少组件库标记：需要 ${START_MARK} … ${END_MARK}`);
    process.exit(1);
  }
  // 跳过标记所在行（含其后的换行），只取正文
  const bodyStart = text.indexOf('\n', startIdx) + 1;
  const body = text.slice(bodyStart, endIdx).replace(/\s+$/, '');
  return `# Changelog\n\n${body}\n`;
}

const source = extractLibraryChangelog(raw);
const targetExists = fs.existsSync(targetPath);
const target = targetExists ? normalize(fs.readFileSync(targetPath, 'utf8')) : '';

if (source === target) {
  console.log('✅ 两份更新日志已一致，无需同步');
  process.exit(0);
}

if (isCheckMode) {
  console.error(
    `❌ ${path.relative(rootDir, targetPath)} 与根目录 CHANGELOG.md 的组件库段落不一致，请运行 npm run changelog:sync`
  );
  process.exit(1);
}

fs.writeFileSync(targetPath, source);
console.log(`✅ 已同步到 ${path.relative(rootDir, targetPath)}（${source.length} 字符）`);

if (isStagedMode) {
  execFileSync('git', ['add', '--', path.relative(rootDir, targetPath)], { cwd: rootDir });
  console.log('✅ 已将同步结果加入暂存区，随本次提交一起入库');
}
