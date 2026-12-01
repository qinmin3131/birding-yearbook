import templates from '../../../docs/TEMPLATE_CATALOG.json';
import layouts from '../../../docs/LAYOUT_CATALOG.json';
import tokens from '../../../docs/DESIGN_TOKENS.json';
import type { Data } from '../validation/annual';
import { coverCrop, wrapText } from './cover';
export interface ElementEdit { rect?: {x:number;y:number;width:number;height:number}; locked?:boolean; fontSize?:number; color?:string; fit?:'cover'|'contain'; focusX?:number; focusY?:number }
export interface ReportPage { templateId: string; layoutId?:string; content: Record<string, unknown>; unbound?:Record<string,unknown>; hidden?:boolean; photo?:HTMLImageElement; edits?:Record<string,ElementEdit>; order?:string[] }
export function copyPage(page:ReportPage):ReportPage { return {...page,unbound:page.unbound?JSON.parse(JSON.stringify(page.unbound)):undefined,content:JSON.parse(JSON.stringify(page.content)),edits:JSON.parse(JSON.stringify(page.edits??{})),order:page.order?.slice()}; }
export function pageSlots(page:ReportPage) { const template=templates.templates.find(t=>t.id===page.templateId)!;const layout=layouts.layouts.find(l=>l.id===(page.layoutId??template.layoutId))!;return [...layout.slots].sort((a,b)=>(page.order?.indexOf(a.id)??0)-(page.order?.indexOf(b.id)??0)).map(slot=>({...slot,...page.edits?.[slot.id],rect:page.edits?.[slot.id]?.rect??slot.rect})); }

export function compose(data: Data, includeOptional=false): ReportPage[] {
 const get=(path:string):unknown => path.split('.').reduce<unknown>((v,k)=>v && typeof v==='object' ? (v as Record<string,unknown>)[k] : undefined,data);
 const pages:ReportPage[]=[];
 for(const id of ['cover','opening','annual-overview','monthly-footprint','peak-month','first-encounter','bird-of-year','regular-species','life-species','single-report','largest-checklist','favorite-location','annual-map','unique-location','conservation','annual-photo','free-page','closing']) {
  const t=templates.templates.find(t=>t.id===id)!;
  if(!t.autoAdd&&!includeOptional)continue;
  if(id==='single-report'&&data.singleReportSpeciesCount===0)continue;
  if(!t.requiredPaths.every(p=>get(p)!==undefined)) continue;
  const content:Record<string,unknown>={};
  for(const f of t.fields) {
   if(!f.binding) { if(f.defaultText) content[f.slotId]=f.defaultText; continue; }
   const v=get(f.binding.path); if(v===undefined && f.binding.format!=='coverage') continue;
   switch(f.binding.format) {
    case 'count': content[f.slotId]=`${v} ${f.binding.label}`; break;
    case 'coverage': {const c=data.coverage as {start:string;end:string}|undefined;content[f.slotId]=c?`${c.start} — ${c.end}`:'基于已提供记录';break;}
    case 'months':content[f.slotId]=`出现月份：${(v as number[]).join('、')}`;break;
    case 'monthlyReports': {const months=v as Record<string,number>[];const key=months.some(m=>m.reportCount!==undefined)?'reportCount':'observationDays';if(!months.some(m=>m[key]!==undefined)) continue;content.chart=Array.from({length:12},(_,i)=>({label:String(i+1),value:months.find(m=>m.month===i+1)?.[key]??null}));content.unit=key==='reportCount'?'份报告':'个观鸟日';break;}
    default: {
 if(f.binding.path==='regularSpecies')content[f.slotId]=(v as {name:string;months:number[]}[]).map(x=>x.name+'：'+x.months.join('、')+'月').join('\n');
 else if(f.binding.path==='conservation'){const x=v as Record<string,unknown>;const names:Record<string,string>={nationalClass1:'国家一级',nationalClass2:'国家二级',iucnNTOrAbove:'IUCN NT及以上'};content[f.slotId]=Object.entries(names).filter(([k])=>x[k]!==undefined).map(([k,label])=>label+' '+x[k]+' 种').join('\n')+'\n'+[x.nationalListVersion,x.iucnVersion].filter(Boolean).join(' / ');}
 else content[f.slotId]=String(v)+(f.binding.label??'');break;
 }
   }
  }
  if(id==='annual-overview') {
   const labels:Record<string,string>={reportCount:'份报告',observationDays:'个观鸟日',speciesCount:'种鸟',provinceCount:'个省级地区',individualCount:'记录只次',cityCount:'个城市',locationCount:'个地点'};
   const o=data.overview as Record<string,number>;const values=Object.entries(labels).filter(([k])=>o[k]!==undefined).map(([k,label])=>`${o[k]} ${label}`);
   if(!values.length) continue;
   for(let i=1;i<=4;i++) delete content[`metric${i}`];values.slice(0,4).forEach((v,i)=>content[`metric${i+1}`]=v);
  }
  if(id==='monthly-footprint' && !content.chart) continue;
  pages.push({templateId:id,content});
 }
 return pages;
}
export function storyPage(title:string,body:string,timeline:{label:string;text:string}[]): ReportPage {
 return {templateId:'special-story',content:{title,body,timeline:timeline.filter(x=>x.label.trim() && x.text.trim())}};
}
export function drawReport(ctx:CanvasRenderingContext2D,scale:number,page:ReportPage,photo?:HTMLImageElement):string[] {
 const t=templates.templates.find(t=>t.id===page.templateId);if(!t) throw new Error('未知模板');
 const theme=tokens.themes[0];const warnings:string[]=[];
 ctx.save();ctx.setTransform(scale,0,0,scale,0,0);ctx.fillStyle=theme.colors.background;ctx.fillRect(0,0,600,800);
 try {
  for(const slot of pageSlots(page)) {
   const x=slot.rect.x*600,y=slot.rect.y*800,w=slot.rect.width*600,h=slot.rect.height*800;
   if(slot.type==='image' && photo) {const r=coverCrop(photo.naturalWidth,photo.naturalHeight,w,h);if(slot.fit==='contain'){const ratio=Math.min(w/photo.naturalWidth,h/photo.naturalHeight);const dw=photo.naturalWidth*ratio,dh=photo.naturalHeight*ratio;ctx.drawImage(photo,x+(w-dw)/2,y+(h-dh)/2,dw,dh);}else{ctx.drawImage(photo,(photo.naturalWidth-r.width)*(slot.focusX??.5),(photo.naturalHeight-r.height)*(slot.focusY??.5),r.width,r.height,x,y,w,h);}continue;}
   if(slot.type==='gradient' && photo) {const g=ctx.createLinearGradient(x,y,x,y+h);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,.85)');ctx.fillStyle=g;ctx.fillRect(x,y,w,h);continue;}
   const value=page.content[slot.id];if(value===undefined || value==='') continue;
   ctx.fillStyle=theme.colors.textPrimary;ctx.textBaseline='top';
   if(slot.type==='chart') {
    const series=value as {label:string;value:number|null}[];const max=Math.max(1,...series.map(s=>s.value??0));ctx.font='12px system-ui';
    series.forEach((s,i)=>{const bx=x+i*w/12;ctx.fillStyle=theme.colors.accent;if(s.value!==null)ctx.fillRect(bx,y+h-40-(s.value/max)*(h-80),w/12-8,(s.value/max)*(h-80));ctx.fillStyle=theme.colors.textPrimary;ctx.fillText(s.label,bx,y+h-28);ctx.fillText(s.value===null?'—':String(s.value),bx,y+h-48-(s.value??0)/max*(h-80));});ctx.fillText(String(page.content.unit),x,y);continue;
   }
   let text=String(value);if(slot.type==='timeline')text=(value as {label:string;text:string}[]).filter(v=>v.label.trim()&&v.text.trim()).map(v=>`${v.label}  ${v.text}`).join('\n');
   const role=(slot.role??'body') as keyof typeof theme.typography.roles;const style=theme.typography.roles[role];let size=slot.fontSize??style.size;const initialSize=size;let lines:string[]=[];
   for(;size>=initialSize*.75;size--) {ctx.font=`${style.weight} ${size}px ${theme.typography.fontFamily}`;lines=wrapText(text,w,s=>ctx.measureText(s).width);if(lines.length*size*style.lineHeight<=h && lines.every(l=>ctx.measureText(l).width<=w))break;}
   if(size<initialSize*.75){warnings.push(`${slot.id} 文字超出区域，请缩短`);continue;}
   ctx.fillStyle=slot.color?.startsWith('#')?slot.color:photo && (slot.color==='overlayText'||slot.color==='accent')?'#F5F0E7':slot.color==='accent'?theme.colors.accent:theme.colors.textPrimary;
   lines.forEach((l,i)=>ctx.fillText(l,x,y+i*size*style.lineHeight));
  }
 }finally{ctx.restore();}
 return warnings;
}

export function boundSlot(page:ReportPage,id:string) {
 return !!templates.templates.find(t=>t.id===page.templateId)?.fields.find(f=>f.slotId===id)?.binding && !(id in (page.unbound??{}));
}
export function toggleBinding(page:ReportPage,id:string):ReportPage {
 if(boundSlot(page,id)) return {...page,unbound:{...page.unbound,[id]:page.content[id]}};
 if(id in (page.unbound??{})){const unbound={...page.unbound};const value=unbound[id];delete unbound[id];return {...page,unbound,content:{...page.content,[id]:value}};}
 return page;
}
