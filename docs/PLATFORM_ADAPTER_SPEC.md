# 平台适配契约 v0.5.0

以下为应用内部接口，不是小红书官方 SDK 签名。实际桥接函数需从官方文档、开发口令和真机测试获得。

```ts
type Platform = 'web' | 'xiaohongshu';
type FailureCode = 'cancelled' | 'denied' | 'unsupported' | 'quota' | 'invalid' | 'io' | 'unknown';
type Result<T> = { ok: true; value: T } | { ok: false; code: FailureCode; message: string };
type Bytes = Uint8Array;
interface Capabilities {
  tableImport: boolean; photoPick: boolean; persistentStorage: boolean;
  pngExport: boolean; projectArchive: boolean; publishNote: boolean;
}
interface PickedPhoto { bytes: Bytes; name: string; mime: string }
interface PlatformAdapter {
  readonly platform: Platform;
  capabilities(): Promise<Capabilities>;
  pickPhotos(): Promise<Result<PickedPhoto[]>>;
  putAsset(projectId: string, assetId: string, bytes: Bytes): Promise<Result<void>>;
  readAsset(projectId: string, assetId: string): Promise<Result<Bytes>>;
  saveProject(project: Project, expectedRevision: number | null): Promise<Result<void>>;
  loadProject(id: string): Promise<Result<Project>>;
  listProjects(): Promise<Result<ProjectSummary[]>>;
  deleteProject(id: string): Promise<Result<void>>;
  exportPng(bytes: Bytes, filename: string): Promise<Result<void>>;
  pickTable?(): Promise<Result<{ bytes: Bytes; name: string }>>;
  importArchive?(): Promise<Result<Bytes>>;
  exportArchive?(bytes: Bytes, filename: string): Promise<Result<void>>;
}
```

Project 对应 PROJECT_SCHEMA.json；ProjectSummary 只包含 id/title/year/updatedAt/revision。所有桥接操作异步，取消不是异常，不显示成功直到真实返回。原生路径、URI、权限对象不写入可移植项目。图片选择后逐张处理，限制并发，校验格式、尺寸与解码结果；真实大小限制由实测确定。平台接口不保证事务时采用新快照写入、校验、更新指针、保留上次有效快照的提交策略。expectedRevision 防止旧草稿覆盖新草稿，冲突时返回 invalid 并提示。

| 能力 | Web | 小红书 |
|---|---|---|
| 表格选择 | 浏览器用户选取 | 禁用且不打包统计器 |
| 手填/粘贴 | 普通表单 | 普通表单，实际容器验证 |
| 照片 | 本地选择 | 官方图片接口 |
| 项目存储 | IndexedDB | 官方存储/文件系统，待验证 |
| PNG | 用户下载 | 官方相册接口，待验证 |
| 项目归档 | ZIP 本地文件 | 未验证前关闭 |
| 发布笔记 | 不做 | 可选后续能力，非 MVP |

存储失败不丢弃内存草稿；导出失败保留页面并提供单页重试。权限拒绝给出可理解说明；能力缺失隐藏对应入口，不模拟成功。不同平台都必须支持纯文字无图报告。禁止上传原始记录、照片、项目或调用模型。项目归档导入必须防路径穿越、过大解压、重复 ID 与未知版本，不执行内容。

官方文档：https://miniapp-sandbox.xiaohongshu.com/minitool/doc
创作平台：https://creator.xiaohongshu.com
