import type { Draft } from './web/drafts';
export interface ProbeAdapter {
  readonly platform: 'web' | 'xiaohongshu';
  readonly pngExport: boolean;
  saveDraft?(draft:Draft,expected:number):Promise<void>;
  loadDraft?():Promise<Draft|undefined>;
  exportPng(blob: Blob): Promise<void>;
}
