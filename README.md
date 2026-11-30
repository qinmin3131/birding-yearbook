# Birding Yearbook — Project Specification Pack

这是 `qinmin3131/birding-yearbook` 项目的产品与工程规范包，供 Codex / 本地开发 Agent 阅读并据此实施。

> 当前压缩包包含项目规范，不包含可运行的应用源代码。应用工程将在 M0 阶段初始化。

## 放入 GitHub 仓库

将压缩包解压后，把其中的 `AGENTS.md` 和 `docs/` 复制到仓库根目录：

```text
birding-yearbook/
├── AGENTS.md
├── README.md          # 可将本包 README 内容合并到现有 README
└── docs/
    └── ...规范文件
```

如果仓库已经有 `README.md`、`LICENSE` 或其他文件，请先保留现有内容，不要直接覆盖。此包不附带 LICENSE 文件；仓库若已选择 MIT，请保留 GitHub 上已有的 MIT LICENSE。

## 建议 Codex 首轮任务

先阅读根目录 `AGENTS.md` 和 `docs/` 下所有规范，再执行 `docs/IMPLEMENTATION_PLAN.md` 中的 M0。不要跳过小红书官方文档核验与真机能力验证。

## 规范目录

- `BIRDING_YEARBOOK_SPEC.md`：产品总规范
- `XIAOHONGSHU_PLATFORM_SPEC.md`：小红书平台规范
- `ARCHITECTURE.md`、`PLATFORM_ADAPTER_SPEC.md`：工程架构与平台适配
- `ANNUAL_DATA_SCHEMA.json`、`ANNUAL_DATA_EXAMPLE.json`、`METRIC_DEFINITIONS.md`：年度数据协议与统计口径
- `DESIGN_TOKENS.json`、`ELEMENT_SCHEMA.json`、`LAYOUT_SCHEMA.json`、`LAYOUT_CATALOG.json`：视觉主题、元素与布局
- `TEMPLATE_SCHEMA.json`、`TEMPLATE_CATALOG.json`、`TEMPLATE_CATALOG.md`：模板协议与首批模板
- `PROJECT_SCHEMA.json`、`PROJECT_STORAGE.md`：项目数据结构与本地存储
- `EXTERNAL_AGENT_PROMPT.md`：外部数据整理 Agent 提示词
- `IMPLEMENTATION_PLAN.md`：开发里程碑与验收计划

## 重要产品边界

- 单一代码工程，共享核心，独立 Web 与小红书构建入口。
- 纯前端、本地处理；产品本身不包含 Agent、AI、账号系统或业务后端。
- 仅使用用户有权使用的照片、许可明确的字体，以及 Canvas 程序绘制的形状、颜色、渐变和图表。
- 画布比例 3:4，600×800 逻辑尺寸，目标导出 1800×2400 PNG。
- 小红书版本不做原始观鸟表格分析，支持手动填写和标准 JSON 粘贴。
- 平台 API 能力必须依据最新官方文档并实测，不得猜测或虚构。
