# 本地安装

推荐 Node.js 24 LTS、pnpm 11.25.0、Git。开发依赖需联网安装，应用运行不请求外部素材。

## macOS
从 nodejs.org 安装 Node.js 24；安装 Xcode Command Line Tools（`xcode-select --install`）以提供 Git。

## Windows
安装 Node.js 24 Windows 安装包和 Git for Windows，重开 PowerShell。若脚本执行策略阻止 pnpm，使用 `pnpm.cmd`。

## Linux
从 nodejs.org 安装 Node.js 24 对应架构发行包；通过发行版包管理器安装 Git。Playwright 系统依赖使用下列命令安装。

## 各平台共同步骤

```sh
npm install -g pnpm@11.25.0
git clone https://github.com/qinmin3131/birding-yearbook.git
cd birding-yearbook
pnpm install --frozen-lockfile
pnpm dev
```

打开终端显示的本地地址。选择授权照片后导出，检查 PNG 为 1800×2400。无照片同样可导出。

```sh
pnpm typecheck
pnpm lint
pnpm test
pnpm build:web
pnpm build:xiaohongshu
pnpm exec playwright install chromium
pnpm test:e2e
```

Linux CI 可执行 `pnpm exec playwright install --with-deps chromium`。浏览器下载失败时检查网络，不将未执行的测试视为通过。
