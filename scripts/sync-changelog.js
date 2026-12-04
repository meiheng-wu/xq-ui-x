#!/usr/bin/env node

/**
 * 更新日志同步脚本
 *
 * 根目录 CHANGELOG.md 为唯一日志源，本脚本将其同步到插件根目录
 * uni_modules/xq-ui/changelog.md（uni_modules 插件市场规范要求插件根目录带 changelog.md）。
 *
 * 用法:
 *   node scripts/sync-changelog.js          同步（内容一致时不写盘）
 *   node scripts/sync-changelog.js --check  只校验两份日志是否一致，不一致退出码 1（可用于 CI）
 */

const fs = require('fs');
const path = require('path');

const rootDir = path.resolve(__dirname, '..');
const sourcePath = path.join(rootDir, 'CHANGELOG.md');
const targetPath = path.join(rootDir, 'uni_modules', 'xq-ui', 'changelog.md');

const normalize = (text) => text.replace(/\r\n?/g, '\n');
const isCheckMode = process.argv.includes('--check');

if (!fs.existsSync(sourcePath)) {
    console.error(`❌ 找不到日志源文件：${path.relative(rootDir, sourcePath)}`);
    process.exit(1);
}

const source = normalize(fs.readFileSync(sourcePath, 'utf8'));
const targetExists = fs.existsSync(targetPath);
const target = targetExists ? normalize(fs.readFileSync(targetPath, 'utf8')) : '';

if (source === target) {
    console.log('✅ 两份更新日志已一致，无需同步');
    process.exit(0);
}

if (isCheckMode) {
    console.error(
        `❌ ${path.relative(rootDir, targetPath)} 与根目录 CHANGELOG.md 不一致，请运行 npm run changelog:sync`
    );
    process.exit(1);
}

fs.writeFileSync(targetPath, source);
console.log(`✅ 已同步到 ${path.relative(rootDir, targetPath)}（${source.length} 字符）`);
