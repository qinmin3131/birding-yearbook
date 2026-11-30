import { useEffect, useRef, useState } from 'react';
import type { ProbeAdapter } from '../platforms/contracts';
import { drawCover, WIDTH, HEIGHT, EXPORT_SCALE } from '../core/renderer/cover';
import './probe.css';
export function Probe({ adapter }: { adapter: ProbeAdapter }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [photo, setPhoto] = useState<HTMLImageElement>();
  const [status, setStatus] = useState('仅在本机处理；刷新后清空。');
  const [busy, setBusy] = useState(false);
  const [scene, setScene] = useState({year:'2026',title:'我的年度\n观鸟报告',subtitle:'这一年，与鸟相遇'});
  const [warnings, setWarnings] = useState<string[]>([]);
  useEffect(() => { let active = true; void (async () => { if (document.fonts) await document.fonts.ready; if (active && canvas.current) { const ctx = canvas.current.getContext('2d'); if (ctx) setWarnings(drawCover(ctx, 1, scene, photo)); else setStatus('Canvas 2D 不可用'); } })(); return () => { active = false; }; }, [photo, scene]);
  async function load(file?: File) {
    if (!file) return;
    setBusy(true); let url = '';
    try {
      if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 20 * 1024 * 1024) throw new Error('请选择 20 MiB 以内的 JPEG、PNG 或 WebP');
      url = URL.createObjectURL(file); const image = new Image();
      await new Promise<void>((resolve, reject) => { image.onload = () => resolve(); image.onerror = () => reject(new Error('照片解码失败')); image.src = url; });
      if (image.naturalWidth * image.naturalHeight > 40000000) throw new Error('验证页暂不支持超过 4000 万像素的图片');
      setPhoto(image); setStatus(image.naturalWidth < 1800 || image.naturalHeight < 2400 ? '照片已加载；输出区域分辨率可能不足。' : '照片已在本机加载。');
    } catch (error) { setStatus(String(error)); } finally { if (url) URL.revokeObjectURL(url); setBusy(false); }
  }
  async function exportPng() {
    setBusy(true); const output = document.createElement('canvas');
    try {
      if (document.fonts) await document.fonts.ready;
      output.width = WIDTH * EXPORT_SCALE; output.height = HEIGHT * EXPORT_SCALE;
      const ctx = output.getContext('2d'); if (!ctx) throw new Error('Canvas 2D 不可用');
      const errors = drawCover(ctx, EXPORT_SCALE, scene, photo); if (errors.length) throw new Error(errors.join('；'));
      const blob = await new Promise<Blob>((resolve, reject) => output.toBlob(b => b ? resolve(b) : reject(new Error('PNG 编码失败')), 'image/png'));
      await adapter.exportPng(blob); setStatus('1800×2400 PNG 已交给浏览器下载，请检查下载结果。');
    } catch (error) { setStatus(String(error)); } finally { output.width = 0; output.height = 0; setBusy(false); }
  }
  return <main><h1>观鸟年鉴 · 纪录片封面</h1><p>{adapter.platform} / 600×800 预览 / 1800×2400 PNG</p><p>仅选择您有权使用且已检查敏感信息的照片。导出重新绘制，不复制源 EXIF。照片署名和使用权由您保留。</p><section>{(['year','title','subtitle'] as const).map(key => <label key={key}>{({year:'年份',title:'标题',subtitle:'短句'})[key]}<textarea aria-label={({year:'年份',title:'标题',subtitle:'短句'})[key]} maxLength={key === 'year' ? 4 : 500} disabled={busy} value={scene[key]} onChange={e => setScene({...scene,[key]:e.target.value})} /></label>)}</section><label>加载本地照片 <input aria-label="加载本地照片" type="file" accept="image/jpeg,image/png,image/webp" disabled={busy} onChange={e => { void load(e.target.files?.[0]); e.target.value = ''; }} /></label><button disabled={busy || !adapter.pngExport || warnings.length > 0} onClick={() => void exportPng()}>导出 PNG</button><button disabled={busy} onClick={() => setPhoto(undefined)}>移除照片</button>{!adapter.pngExport && <p>相册保存、存储：blocked，等待小红书真机验证。</p>}{warnings.map(w => <p role="alert" key={w}>{w}</p>)}<p role="status">{status}</p><canvas ref={canvas} width={WIDTH} height={HEIGHT} aria-label="Canvas 验证预览" /></main>;
}
