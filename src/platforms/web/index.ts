import { saveDraft,loadDraft,listProjects,saveProject,deleteProject } from './drafts';
import type { ProbeAdapter } from '../contracts';
export const webAdapter: ProbeAdapter = {
  platform: 'web', listProjects,saveProject,deleteProject, pngExport: true, openProject:loadDraft, saveDraft,loadDraft,
  async exportPng(blob) {
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a'); link.href = url; link.download = 'm0-canvas.png';
    document.body.appendChild(link); link.click(); link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 60000);
  },
};
