export interface ProbeAdapter {
  readonly platform: 'web' | 'xiaohongshu';
  readonly pngExport: boolean;
  exportPng(blob: Blob): Promise<void>;
}
