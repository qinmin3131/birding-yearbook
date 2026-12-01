import type { ReportPage } from '../../core/renderer/report';
import { pageSlots } from '../../core/renderer/report';
import { parseAnnual } from '../../core/validation/annual';
export interface Draft { version:1; revision:number; annual:string; pages:ReportPage[] }
interface StoredDraft { version:1;revision:number;annual:string;pages:(Omit<ReportPage,'photo'> & {image?:Blob})[] }
function database():Promise<IDBDatabase> {return new Promise((resolve,reject)=>{const r=indexedDB.open('birding-yearbook-drafts',1);r.onupgradeneeded=()=>r.result.createObjectStore('drafts');r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);r.onblocked=()=>reject(new Error('本地数据库被其他标签页阻塞'));});}
async function normalize(photo:HTMLImageElement):Promise<Blob>{const c=document.createElement('canvas');const ratio=Math.min(1,2400/Math.max(photo.naturalWidth,photo.naturalHeight));c.width=Math.round(photo.naturalWidth*ratio);c.height=Math.round(photo.naturalHeight*ratio);try{const ctx=c.getContext('2d');if(!ctx)throw new Error('无法规范化照片');ctx.drawImage(photo,0,0,c.width,c.height);return await new Promise((resolve,reject)=>c.toBlob(b=>b?resolve(b):reject(new Error('图片编码失败')),'image/png'));}finally{c.width=0;c.height=0;}}
export async function saveDraft(draft:Draft,expected:number):Promise<void>{
 const stored:StoredDraft={...draft,pages:[]};for(const page of draft.pages){const {photo,...rest}=page;stored.pages.push({...rest,image:photo?await normalize(photo):undefined});}
 const db=await database();try{await new Promise<void>((resolve,reject)=>{const tx=db.transaction('drafts','readwrite');const store=tx.objectStore('drafts');const r=store.get('current');r.onsuccess=()=>{if((r.result?.revision??0)!==expected){tx.abort();return;}store.put(stored,'current');};tx.oncomplete=()=>resolve();tx.onabort=()=>reject(new Error('草稿保存冲突或事务失败；当前编辑仍在内存，请勿刷新'));tx.onerror=()=>reject(tx.error);});}finally{db.close();}
}
export async function loadDraft():Promise<Draft|undefined>{const db=await database();try{const stored=await new Promise<StoredDraft|undefined>((resolve,reject)=>{const tx=db.transaction('drafts','readonly');const r=tx.objectStore('drafts').get('current');r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);});if(!stored)return;
 if(stored.version!==1)throw new Error('未知草稿版本，保留原件');parseAnnual(stored.annual);if(!Array.isArray(stored.pages)||!stored.pages.length||stored.pages.length>100)throw new Error('草稿页面数量无效');
 const pages:ReportPage[]=[];for(const p of stored.pages){pageSlots(p);const {image,...rest}=p;let photo:HTMLImageElement|undefined;if(image){const url=URL.createObjectURL(image);try{photo=new Image();await new Promise<void>((resolve,reject)=>{photo!.onload=()=>resolve();photo!.onerror=()=>reject(new Error('草稿图片损坏'));photo!.src=url;});}finally{URL.revokeObjectURL(url);}}pages.push({...rest,photo});}return {...stored,pages};
 }finally{db.close();}}
