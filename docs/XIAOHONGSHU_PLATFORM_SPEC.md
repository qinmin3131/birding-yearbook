# 年度观鸟报告：双平台兼容规范

版本：0.3.0（设计基线，待真机验证）
日期：2026-11-30
适用：独立 Web、小红书小工具、后续本地开发 Agent。

## 1. 已确认决策
- 单一 Git 工程，双平台构建，共享业务模型、主题、模板、编辑器与 Canvas 2D 渲染。
- 纯前端、本地处理、无账号、无业务后端、无内置 AI/Agent。
- Web 支持表格分析、手填及结构化文本粘贴；小红书不实现原始表格分析，仅支持手填和用户主动粘贴标准数据文本。
- 3:4 画布，600×800 逻辑尺寸，默认 1800×2400 PNG 逐页导出；允许预设布局内移动、缩放、裁切图片、编辑文字。
- 数据驱动基础报告，用户可增删排序、添加故事/摄影/自由页面；不固定为 18 页。
- 一份报告统一主题；纪录片、摄影展、自然笔记（原插画风格）、杂志、极简海报。只允许用户有权使用的照片、文字、许可明确的字体、Canvas 通用几何图形/色块/渐变/程序图表。禁止外部照片、插画、AI 图片、纹理贴纸及仿真自然物装饰。缺图用纯文字或色块。

## 2. 用户流程
Web：导入表格或手填/粘贴 → 检查统计 → 选择主题 → 基础报告 → 添加故事及照片 → 编辑 → PNG 下载。
小红书：手填或粘贴 → 检查统计 → 同一报告流程 → 保存相册（若平台允许，可调起发布）。不要求跳转外部网站或调用 Agent。提供可手动复制的外部 Agent 提示词；不在应用中调用模型。
无数据也可以从封面、结语和自由页面开始；所有主观故事为可选填空，可重复添加。不得将缺失值当作零。

## 3. 统一数据协议 v1（设计基线）
所有输入经校验转换为 AnnualData；以下 JSON 是演示数据，非真实用户数据。

```json
{
  "schemaVersion": 1,
  "year": 2026,
  "coverage": {"start": "2026-01-01", "end": "2026-10-31"},
  "overview": {"reportCount": 80, "observationDays": 62, "speciesCount": 210, "provinceCount": 4},
  "monthly": [{"month": 1, "reportCount": 7}],
  "mostFrequentSpecies": {"name": "麻雀", "reportCount": 45, "months": [1,2,3]},
  "singleReportSpeciesCount": 30
}
```
除 schemaVersion 和 year 外均可省略。overview 内字段亦可独立缺失。其他可选字段：individualCount（已知记录只次）、cityCount、locationCount、firstEncounter（日期/地点/鸟种数）、peakMonth（月/报告数/鸟种数/当年首次出现数）、regularSpecies（鸟名/月份）、lifeSpeciesCount（必须有历史基线）、largestChecklist（日期/地点/鸟种数/只次）、favoriteLocationByVisits（标准地点/到访次数/鸟种数）、uniqueSpeciesLocation（地点/独有鸟种数/到访次数/鸟种数）、conservation（一级/二级/IUCN NT及以上数量与名录版本）。字段名及统计口径以 ANNUAL_DATA_SCHEMA.json 与 METRIC_DEFINITIONS.md v1 为准。地图使用用户截图，默认不公开精确位置。
- 数量非负整数，月份 1–12 且唯一，日期 ISO YYYY-MM-DD；空缺省略而非编造。零为有效值。覆盖期不完整时展示截至日期；月份缺失不等于零。
- 来源元数据由导入器记录（table/manual/paste），可按字段保留来源；手填和粘贴数值为用户提供、非系统核验。用户确认后才提交；冲突或格式错误给出字段级错误，不静默覆盖。
- JSON.parse + 白名单 schema 验证，限制文本大小与嵌套；不执行粘贴代码/HTML，不允许原始照片、坐标或任意资源 URL 进入协议。未来版本迁移显式处理，未知字段提示。
- 客观统计不得由 Agent 随意推断。按报告去重计算报告数、高频物种与一期一会；生命鸟必须有历史名录；保护等级须注明版本。真实表格字段和去重键尚待验证。

## 4. 外部 Agent 提示词（产品内置纯文本）
请根据我提供的观鸟记录计算年度统计，输出符合本工具所附 AnnualData v1 JSON Schema 的单个 JSON 对象，不输出 Markdown、说明或代码围栏。只填写能由原始记录及明确统计口径验证的字段，缺失字段省略，不填猜测值。报告数按唯一报告 ID 去重，观鸟日按本地日期去重，鸟种数按标准物种 ID 去重；高频物种按包含该物种的不同报告数计算；一期一会按仅出现于一份报告的物种计算。无完整历史名录不填写生命鸟数。不输出具体巢址、精确坐标、个人身份、原始报告全文。若数据覆盖期不足全年，填写实际 coverage。输出前自行校验字段类型及统计口径。

实现时必须将完整机器可读 JSON Schema 和口径说明一并提供给用户复制，不能只提供上述提示词。用户自行决定是否将数据交给外部 Agent；提醒先脱敏并检查其输出。

## 5. 工程组织
```
src/
  core/{domain,validation,composer,themes,layouts,templates,renderer}/
  analytics/               # 仅 Web 入口加载
  editor/                  # 共享编辑交互，响应式 UI
  platforms/{web,xiaohongshu}/
  app/
  entries/{web,xiaohongshu}.ts
```
PlatformAdapter 提供 pickPhotos、readAsset、saveProject、loadProject、exportPng、capabilities；原始表格导入为可选 Web 专属能力。通过构建入口隔离平台专有 API 和 analytics，核心禁止直接引用平台 API。平台图片和存储接口细节待官方文档与真机验证。小红书构建不包含 Excel 解析器或外部网络依赖。

## 6. 渲染与性能
Canvas 2D 共用 drawPage(scene, context, scale)；预览与导出使用同一字体、换行、裁切、坐标规则。缩略图按需生成，高清页串行渲染、编码、保存、释放；不得同时创建整套高清 Canvas。单张 1800×2400 RGBA 缓冲约 16.48 MiB，不含解码和编码开销。字体许可与加载、中文换行、照片方向、内存、失败重试均需测试。

## 7. 平台边界与验证
此前能力清单讨论中提出的小红书约束（文件选择、网络、存储、Worker、脚本构建目标、相册和发布接口）均须在开发前重新读取官方文档并真机验证；不把未经验证的 API 签名写进核心规范。暂按无任意外网、无外部 CDN、无普通表格选择、核心不依赖 Worker 的保守方案设计。构建兼容目标待确认。官方入口：https://miniapp-sandbox.xiaohongshu.com/minitool/doc

## 8. 实现顺序与验收
1. 冻结 AnnualData JSON Schema、字段口径、三类来源适配及错误提示。
2. 实现纪录片主题六张代表页：封面、总览、主角、时间足迹、个人故事、结语。
3. 验证同一项目在两平台预览及 PNG 输出；字体和裁切差异在容许范围内。
4. 完成移动端照片导入、保存相册、草稿恢复；Web 文件下载及表格分析独立接入。
5. 扩充模板和主题，加入隐私预检、版本迁移、项目备份（平台能力允许时）。
验收：缺失字段不产生虚假统计；零值正确显示；手填与粘贴相同数据生成相同统计页面；无照片可正常导出；用户内容不被主题切换覆盖；无外部视觉素材；小红书包不依赖 Web 专有导入能力；批量导出失败可恢复，不丢项目。

## 9. 开放问题
实际导出表格样例、数据字段最终定义、小红书最新 SDK/打包规则、存储配额、相册权限、图片输出上限、发布能力、字体与依赖许可均待验证。本规范中的技术建议不是已经完成的代码或平台测试结果。与 [BIRDING_YEARBOOK_SPEC.md](./BIRDING_YEARBOOK_SPEC.md) v0.2.0 配套使用；主 Spec 定义产品边界，本文件细化平台与输入协议。

## 10. 官方参考链接
- [小红书小工具开发文档 / 容器能力清单](https://miniapp-sandbox.xiaohongshu.com/minitool/doc)
- [小红书创作服务平台](https://creator.xiaohongshu.com)：获取当前开发口令、SDK 和打包要求。

## AnnualData v1 配套契约（v0.3.0）
- [ANNUAL_DATA_SCHEMA.json](./ANNUAL_DATA_SCHEMA.json)：机器可读结构契约；优先于本文早期示例。
- [METRIC_DEFINITIONS.md](./METRIC_DEFINITIONS.md)：语义校验、统计口径、页面启用规则。
- [ANNUAL_DATA_EXAMPLE.json](./ANNUAL_DATA_EXAMPLE.json)：虚构测试示例。
- [EXTERNAL_AGENT_PROMPT.md](./EXTERNAL_AGENT_PROMPT.md)：外部 Agent 转换提示词及导入交互。
- 本版本冻结建议的数据交换协议，真实表格映射及平台真机验证仍未完成。
