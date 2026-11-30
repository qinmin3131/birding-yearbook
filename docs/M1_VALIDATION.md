# M1 渲染纵切

2026-11-30，Windows / Node 24.22.3 / Chromium。

已实现纪录片封面：600×800 逻辑尺寸、1800×2400 PNG，共享 drawCover；系统字体、中文逐字测量换行、字号最低 75%、溢出提示并阻止导出；照片居中 cover 裁切、底部透明至 85% 黑渐变，无照片为主题背景。标题、年份、短句可填写，仅保存在会话内。未改变产品协议。

实际运行：pnpm typecheck、pnpm lint、pnpm test（4 项）、pnpm test:e2e（2 项）、pnpm build:web、pnpm build:xiaohongshu 均通过。浏览器测试覆盖自制照片导入、PNG 尺寸/EXIF、无照片导出及长中文溢出；单元测试覆盖横竖图 cover 和中文换行。人工查看封面截图，文字和照片区域正常。

预览与导出调用同一 renderer 并按 1/3 倍绘制；尚未进行像素级一致性和跨设备字体验收。小红书相册、存储、正式打包和真机验证继续 blocked，见 DEVELOPMENT.md。图片方向与大图内存限制沿用 M0 未验证项。当前只完成封面，六页模板与数据校验属于 M2，未实现。
