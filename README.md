# Birding Yearbook

纯前端年度观鸟报告编辑器，当前完成 M0 工程初始化及 M1 纪录片封面渲染纵切。无账号、后端、模型调用或外部素材。

```sh
npm install -g pnpm@11.25.0
pnpm install --frozen-lockfile
pnpm dev
```

验证页支持本地授权照片、中文、几何、渐变及 1800×2400 PNG 下载。照片仅在内存中处理。小红书独立构建已建立；相册、存储和正式打包待开发口令与真机验证，保持禁用。

- [三平台安装指南](docs/LOCAL_SETUP.md)
- [架构、平台矩阵、限制与 M1 计划](docs/DEVELOPMENT.md)
- [M0 实测记录](docs/M0_VALIDATION.md)
- [实施计划](docs/IMPLEMENTATION_PLAN.md)
- [产品规范](docs/BIRDING_YEARBOOK_SPEC.md)

检查：`pnpm typecheck`、`pnpm lint`、`pnpm test`、`pnpm test:e2e`。
构建：`pnpm build:web`、`pnpm build:xiaohongshu`，分别输出 dist/web 和 dist/xiaohongshu。

M1 支持封面文字、照片裁切、渐变、中文换行与溢出提示；详见 [M1 实测记录](docs/M1_VALIDATION.md)。

M2 已加入年度 JSON 校验、确认生成预览及纪录片六页渲染，详见 [M2 验证记录](docs/M2_VALIDATION.md)。当前内容仅存会话，刷新即清空。

M3 首轮编辑能力及未完成项见 [M3 验证记录](docs/M3_VALIDATION.md)。

Web 已加入本机草稿自动保存及刷新恢复；请以界面保存状态为准，完整备份尚未实现。见 [M4 验证记录](docs/M4_VALIDATION.md)。
