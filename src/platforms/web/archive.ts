import { validatePages } from '../../core/storage/validateDraft';
import { projectManifest } from '../../core/storage/project';
import { zipSync, unzipSync, strToU8, strFromU8 } from 'fflate';
import { pageSlots, type ReportPage } from '../../core/renderer/report';
import { parseAnnual } from '../../core/validation/annual';
import type { Draft } from './drafts';
export function download(blob:Blob,name:string){const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);}
export async function backup(draft:Draft):Promise<Blob>{
 const files:Record<string,Uint8Array>={};const pages=[];const assets=[];
 for(let i=0;i<draft.pages.length;i++){const {photo,...rest}=draft.pages[i];let asset:string|undefined;
 if(photo){const c=document.createElement('canvas');const scale=Math.min(1,2400/Math.max(photo.naturalWidth,photo.naturalHeight));c.width=Math.round(photo.naturalWidth*scale);c.height=Math.round(photo.naturalHeight*scale);c.getContext('2d')!.drawImage(photo,0,0,c.width,c.height);const blob=await new Promise<Blob>((resolve,reject)=>c.toBlob(b=>b?resolve(b):reject(new Error('照片编码失败')),'image/png'));c.width=0;c.height=0;asset='assets/photo-'+i+'.png';files[asset]=new Uint8Array(await blob.arrayBuffer());assets.push({id:'photo-'+i,mime:'image/png',width:Math.round(photo.naturalWidth*scale),height:Math.round(photo.naturalHeight*scale),byteLength:blob.size});}
 pages.push({...rest,asset});}
 files['manifest.json']=strToU8(JSON.stringify(projectManifest(draft.annual,draft.pages,draft.revision,assets,'project-'+Date.now(),new Date().toISOString())));files['draft.json']=strToU8(JSON.stringify({...draft,pages}));return new Blob([zipSync(files,{level:0}) as Uint8Array<ArrayBuffer>],{type:'application/zip'});
}
export async function restore(file:File):Promise<Draft>{
 if(file.size>100*1024*1024)throw new Error('备份超过100 MiB');let total=0;
 const files=unzipSync(new Uint8Array(await file.arrayBuffer()),{filter:entry=>{if(!/^((?:draft|manifest)\.json|assets\/photo-\d+\.png)$/.test(entry.name))throw new Error('非法归档路径');total+=entry.originalSize;if(total>150*1024*1024||entry.originalSize>30*1024*1024)throw new Error('解压大小超限');return true;}});
 if(!files['draft.json']||files['draft.json'].length>2*1024*1024)throw new Error('缺少草稿清单或清单过大');
 const d=JSON.parse(strFromU8(files['draft.json']));if(files['manifest.json']){const m=JSON.parse(strFromU8(files['manifest.json']));if(m.schemaVersion!==1||m.themeId!=='documentary'||m.themeVersion!==1||JSON.stringify(m.annualData)!==JSON.stringify(parseAnnual(d.annual))||!Array.isArray(m.pages)||m.pages.length!==d.pages?.length)throw new Error('项目清单版本或内容不一致');}if(d.version!==1||!Array.isArray(d.pages)||d.pages.length<1||d.pages.length>100)throw new Error('备份版本或页面数无效');parseAnnual(d.annual);validatePages(d.pages);
 const pages:ReportPage[]=[];for(const p of d.pages){pageSlots(p);for(const e of Object.values(p.edits??{}) as {rect?:Record<string,number>}[]){if(e.rect&&Object.values(e.rect).some(v=>!Number.isFinite(v)||Math.abs(v)>3))throw new Error('非法几何');}const {asset,...rest}=p;let photo:HTMLImageElement|undefined;if(asset){const bytes=files[asset];if(!bytes)throw new Error('照片缺失');const url=URL.createObjectURL(new Blob([bytes as Uint8Array<ArrayBuffer>],{type:'image/png'}));try{photo=new Image();await new Promise<void>((resolve,reject)=>{photo!.onload=()=>resolve();photo!.onerror=()=>reject(new Error('照片损坏'));photo!.src=url;});if(photo.naturalWidth*photo.naturalHeight>40000000)throw new Error('照片像素超限');}finally{URL.revokeObjectURL(url);}}pages.push({...rest,photo});}return {...d,pages};
}
