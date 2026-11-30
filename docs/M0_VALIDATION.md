# M0 实测记录

日期：2026-11-30；环境 Windows，Node 24.22.3，pnpm 11.25.0。

| 命令 | 实际结果 |
|---|---|
| pnpm install | 通过；显式允许 esbuild 安装脚本，禁用 core-js 安装脚本 |
| pnpm typecheck | 通过 |
| pnpm lint | 通过 |
| pnpm test | 2 项通过，横竖图等比例居中及非法尺寸 |
| pnpm build:web | 通过 |
| pnpm build:xiaohongshu | 通过，classic bundle；引导脚本已外置 |
| pnpm test:e2e | Chromium 1 项通过：本地自制 PNG 加载、下载、PNG 文件头尺寸 1800×2400、无 eXIf 块 |
| git diff --check | 通过 |

初轮类型检查因缺 @types/node 失败，已补齐并通过；首次浏览器测试发生在浏览器安装完成前，失败后安装完成重跑通过。未把初次失败当作通过。

人工检查 test-results/m0-preview.png：中文显示、几何图形、渐变及红色自制色块正常。测试截图在本机生成，不提交用户照片。当前没有真实用户照片或敏感记录。

限制：测试只验证桌面 Chromium；未在 macOS/Linux 本机运行（CI 待运行），未验证 Chrome 61、Safari、小红书真机、相册、存储、配额、EXIF 方向样例、大图内存或跨设备字体。小红书产物尚需最新开发口令的官方 Skill 校验，不能直接作为已验收上传包。当前依赖含 ESLint 9 的上游弃用提示，升级工具链另行评估。详见 DEVELOPMENT.md；M1 尚未开始。
