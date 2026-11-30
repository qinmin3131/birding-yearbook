# 开发 Agent 工作规范

## 任务目标
实现年度观鸟报告编辑器：同一代码工程的独立 Web 和小红书小工具。系统生成基础报告，用户自行编辑和添加模板；无 Agent/AI 产品功能。开发 Agent 仅用于工程实现。

## 阅读顺序
1. docs/BIRDING_YEARBOOK_SPEC.md 与 docs/XIAOHONGSHU_PLATFORM_SPEC.md
2. docs/ARCHITECTURE.md、PLATFORM_ADAPTER_SPEC.md、IMPLEMENTATION_PLAN.md
3. ANNUAL_DATA_SCHEMA.json、METRIC_DEFINITIONS.md、PROJECT_SCHEMA.json
4. DESIGN_TOKENS.json、ELEMENT_SCHEMA.json、LAYOUT_SCHEMA.json、LAYOUT_CATALOG.json、TEMPLATE_SCHEMA.json、TEMPLATE_CATALOG.json / .md
5. EXTERNAL_AGENT_PROMPT.md

本文件放仓库根目录，其他规范放 docs/。机器可读 Schema 与目录配置优先于早期示意代码；最新明确决策优先于旧建议。发现冲突记录在决策日志，不能静默猜测或扩大范围。

## 强制约束
- 纯前端、本地处理；无模型、无账号、无业务后端、无外部素材请求。
- 只允许用户有权使用的照片、许可明确字体、基础几何、颜色、渐变、程序图表；不生成或下载替代鸟图。测试使用自制色块占位，不带真实敏感地点。
- 统一 Canvas 2D；3:4；600×800 逻辑尺寸；1800×2400 PNG；逐页导出；同一主题多布局。
- 小红书无原始表格分析，双端手填/JSON；缺失不是零。计算与模板绑定不依赖 AI。
- 平台接口、兼容目标、存储配额、权限必须查当前官方文档并实测；不得发明 SDK。无法验证则标记 blocked，保持功能禁用。
- 不使用 eval/new Function 或不受信的任意表达式；校验所有导入。保留照片权利说明，导出不保留源 EXIF；敏感位置需用户确认并脱敏。

## 工作方式
逐里程碑实现，先最小纵向链路再扩展。开始时检查仓库状态，不覆盖用户未提交修改。每次提交范围小且可测试；新依赖说明理由、许可证、平台兼容。修改协议必须更新 Schema、fixture、迁移、测试和文档。不可将示意图当成生产素材，不得把 6 个样例误认为完整模板库。

完成任务需报告：变更、验证命令及实际结果、未验证项、已知问题、下一步。失败测试不得伪造通过。技术说明简洁，数据多用表格，复杂流程用流程图。遇到高风险或不可逆操作先确认，不自行发布小工具。禁止提交真实用户照片、记录、密钥。
