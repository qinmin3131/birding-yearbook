import type { Draft } from './web/drafts';
export interface ProbeAdapter {
  readonly platform: 'web' | 'xiaohongshu';
  readonly pngExport: boolean;
  saveDraft?(draft:Draft,expected:number):Promise<void>;
  loadDraft?():Promise<Draft|undefined>;
  listProjects?():Promise<string[]>;
  saveProject?(draft:Draft,name:string):Promise<void>;
  openProject?(key:string):Promise<Draft|undefined>;
  deleteProject?(key:string):Promise<void>;
  exportPng(blob: Blob): Promise<void>;
}
