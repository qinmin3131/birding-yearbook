import tokens from '../../../docs/DESIGN_TOKENS.json';
export const { width: WIDTH, height: HEIGHT, exportScale: EXPORT_SCALE } = tokens.canvas;
export interface CoverScene { year: string; title: string; subtitle: string }
export function coverCrop(iw: number, ih: number, w: number, h: number) {
  if (![iw, ih, w, h].every(n => Number.isFinite(n) && n > 0)) throw new Error('图片尺寸无效');
  const scale = Math.max(w / iw, h / ih);
  return { x: (iw - w / scale) / 2, y: (ih - h / scale) / 2, width: w / scale, height: h / scale };
}
export function wrapText(text: string, width: number, measure: (s: string) => number) {
  const lines: string[] = [];
  for (const paragraph of text.split('\n')) {
    let line = '';
    for (const char of Array.from(paragraph)) {
      if (line && measure(line + char) > width) { lines.push(line); line = char; } else line += char;
    }
    lines.push(line);
  }
  return lines;
}
export function drawCover(ctx: CanvasRenderingContext2D, scale: number, scene: CoverScene, photo?: HTMLImageElement): string[] {
  const theme = tokens.themes[0]; const warnings: string[] = [];
  ctx.save();
  try {
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    ctx.fillStyle = theme.colors.background; ctx.fillRect(0, 0, WIDTH, HEIGHT);
    if (photo) {
      const r = coverCrop(photo.naturalWidth, photo.naturalHeight, WIDTH, HEIGHT);
      ctx.drawImage(photo, r.x, r.y, r.width, r.height, 0, 0, WIDTH, HEIGHT);
      const gradient = ctx.createLinearGradient(0, 360, 0, HEIGHT);
      gradient.addColorStop(0, 'rgba(0,0,0,0)'); gradient.addColorStop(1, 'rgba(0,0,0,0.85)');
      ctx.fillStyle = gradient; ctx.fillRect(0, 360, WIDTH, 440);
    }
    const drawText = (text: string, y: number, height: number, size: number, weight: number, label: string) => {
      let lines: string[] = []; let fontSize = size;
      for (; fontSize >= size * .75; fontSize -= 1) {
        ctx.font = `${weight} ${fontSize}px ${theme.typography.fontFamily}`;
        lines = wrapText(text, 528, s => ctx.measureText(s).width);
        if (lines.length * fontSize * 1.15 <= height && lines.every(s => ctx.measureText(s).width <= 528)) break;
      }
      if (fontSize < size * .75) { warnings.push(`${label}文字超出区域，请缩短后导出`); return; }
      ctx.fillStyle = photo ? '#F5F0E7' : theme.colors.textPrimary;
      ctx.textBaseline = 'top'; lines.forEach((line, i) => ctx.fillText(line, 36, y + i * fontSize * 1.15));
    };
    drawText(scene.year, 480, 48, 28, 600, '年份');
    drawText(scene.title, 544, 136, 56, 700, '标题');
    drawText(scene.subtitle, 696, 56, 20, 400, '短句');
  } finally { ctx.restore(); }
  return warnings;
}
