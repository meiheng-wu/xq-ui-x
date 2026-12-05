#!/usr/bin/env node

/**
 * 安装 git 钩子
 *
 * git 钩子位于 .git/hooks 下，不随仓库版本管理，换机器 / 重新 clone 后需执行一次：
 *   npm run hooks:install
 *
 * 当前钩子：
 *   pre-commit —— 根目录 CHANGELOG.md 进了暂存区时，自动同步到
 *                 uni_modules/xq-ui/changelog.md 并把结果一并加入暂存区，
 *                 保证两份日志永远在同一次提交内一致。
 */

const fs = require('fs');
const os = require('os');
const path = require('path');

const rootDir = path.resolve(__dirname, '..');
const hooksDir = path.join(rootDir, '.git', 'hooks');
const hookName = 'pre-commit';
const hookPath = path.join(hooksDir, hookName);

const hookScript = `#!/bin/sh
# 由 scripts/install-hooks.js 生成，请勿手改；更新请重新执行 npm run hooks:install
node scripts/sync-changelog.js --staged
`;

if (!fs.existsSync(path.join(rootDir, '.git'))) {
  console.error('❌ 未找到 .git 目录，请确认在仓库根目录执行');
  process.exit(1);
}

fs.mkdirSync(hooksDir, { recursive: true });

// 先写临时文件再重命名，避免编辑器/杀软占用导致半截钩子
const tmpPath = path.join(hooksDir, `.${hookName}.${process.pid}.tmp`);
fs.writeFileSync(tmpPath, hookScript);
fs.renameSync(tmpPath, hookPath);
fs.chmodSync(hookPath, 0o755);

console.log(`✅ 已安装 ${hookName} 钩子（${os.platform()}）：提交含 CHANGELOG.md 时自动同步插件根目录 changelog.md`);
