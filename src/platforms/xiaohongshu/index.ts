import type { ProbeAdapter } from '../contracts';
// Native saving and persistence remain blocked until authorized device verification.
export const xiaohongshuAdapter: ProbeAdapter = {
  platform: 'xiaohongshu', pngExport: false,
  async exportPng() { throw new Error('相册保存待真机验证'); },
};
