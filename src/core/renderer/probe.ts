import tokens from '../../../docs/DESIGN_TOKENS.json';
export const { width: WIDTH, height: HEIGHT, exportScale: EXPORT_SCALE } = tokens.canvas;
export function contain(iw: number, ih: number, w: number, h: number) {
  if (![iw, ih, w, h].every(n => Number.isFinite(n) && n > 0)) throw new Error('图片尺寸无效');
  const scale = Math.min(w / iw, h / ih);
  return { x: (w - iw * scale) / 2, y: (h - ih * scale) / 2, width: iw * scale, height: ih * scale };
}
export function drawProbe(ctx: CanvasRenderingContext2D, scale: number, photo?: HTMLImageElement) {
  const theme = tokens.themes[0];
  ctx.save();
  try {
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    ctx.fillStyle = theme.colors.background; ctx.fillRect(0, 0, WIDTH, HEIGHT);
    const gradient = ctx.createLinearGradient(0, 0, WIDTH, HEIGHT);
    gradient.addColorStop(0, theme.colors.surface); gradient.addColorStop(1, theme.colors.background);
    ctx.fillStyle = gradient; ctx.fillRect(36, 160, 528, 420);
    if (photo) { const r = contain(photo.naturalWidth, photo.naturalHeight, 528, 420); ctx.drawImage(photo, 36 + r.x, 160 + r.y, r.width, r.height); }
    ctx.fillStyle = theme.colors.accent; ctx.fillRect(36, 100, 72, 4);
    ctx.beginPath(); ctx.arc(520, 90, 18, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = theme.colors.textPrimary; ctx.font = `700 38px ${theme.typography.fontFamily}`;
    ctx.fillText('观鸟年度图鉴', 36, 76);
    ctx.font = `20px ${theme.typography.fontFamily}`;
    ctx.fillText('中文文字 · 基础图形 · 本地照片', 36, 640);
    ctx.fillText('M0 技术验证 / 非正式报告模板', 36, 680);
  } finally { ctx.restore(); }
}
