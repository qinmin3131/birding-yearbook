# 工程架构 v0.5.0

状态：实施基线，尚未实现。单 Git 仓库、两套构建产物、共享纯前端核心；不引入业务服务器、Agent 或模型 SDK。

## 目录与依赖

```text
AGENTS.md
docs/                         # 本规范包及 JSON 契约
src/
  core/
    domain/                   # AnnualData、Project、Element 类型
    validation/               # 结构校验、语义校验、版本迁移
    composer/                 # 确定性页面生成和插槽映射
    catalog/                  # 主题、布局、模板注册表
    editor/                   # 命令、选区、撤销重做、坐标转换
    renderer/                 # Canvas 2D 绘制与文本度量
    assets/                   # 资源索引、裁切和解码调度
  features/                   # 导入、主题选择、编辑器、导出 UI
  platforms/
    contracts.ts
    web/                      # 浏览器文件、IndexedDB、下载
    xiaohongshu/              # 平台图片、存储、相册接口
  analytics/                  # Web 专属：原始表格适配与统计
  entries/web.tsx
  entries/xiaohongshu.tsx
tests/{unit,contract,render,e2e,fixtures}/
```

依赖方向：入口 → features → core；入口注入平台实现；features 可依赖平台契约，不依赖具体平台。core 不引用 React、平台 SDK、存储全局对象或原始表格解析库；renderer 接收绘图上下文和已解析资产。analytics 仅 Web 入口加载，输出 AnnualData；小红书产物不得包含解析器。两端共享 UI 组件与领域逻辑，响应式适配桌面三栏、手机底部工具栏。平台专有 API 不得在模块顶层调用。

建议 React + TypeScript + Vite；具体依赖、构建目标和许可需实际确认。小红书构建前阅读官方文档并按当前 SDK 验证，不凭历史建议锁定版本。无远程 CDN、外网数据请求、运行时代码执行；Schema 校验器应使用构建期生成或解释式实现，不依赖 eval/new Function。核心不得依赖 Worker，Web 可选用 Worker 优化统计。

## 数据流与所有权

原始表格（Web）/手填/粘贴 → 校验 AnnualData → 用户确认 → composer → Project → editor commands → renderer → PNG → platform adapter。原始表格不进入跨平台项目；可移植项目仅保存必要统计、照片、页面与版本。源数据更新时只刷新仍绑定的字段，不覆盖用户文字或重建用户页面；手动解绑需明确提示。未知值不补零。用户可跳过数据直接开始。

## 渲染

画布逻辑 600×800，导出 1800×2400；坐标归一化，指针坐标按画布显示比例反算。预览与导出共享 drawPage；选框、辅助线、控件不进入输出。等待字体和图片完成解码，文本按实际度量换行，长文溢出提示；照片保持比例，裁切焦点归一化。逐页串行导出，失败页可重试，释放画布及解码对象。无图使用纯色或无图布局，不加载外部图片。

## 版本与契约

AnnualData、Project、模板、布局、主题分别版本化。项目保存解析后的页面元素以及使用的配置快照；旧版本通过显式迁移，未知版本拒绝覆盖。JSON Schema 管结构，业务校验管引用、绑定、统计一致性及资源完整性。契约变更同时更新样例、迁移、测试和文档。

## 未决事项

真实观鸟记录导出格式、平台 SDK/存储配额、字体与真机渲染一致性、项目备份文件是否可在小红书导入导出均待验证。禁止将未验证能力视为已支持。官方参考：https://miniapp-sandbox.xiaohongshu.com/minitool/doc
