import templates from '../../../docs/TEMPLATE_CATALOG.json';
import layouts from '../../../docs/LAYOUT_CATALOG.json';
import tokens from '../../../docs/DESIGN_TOKENS.json';
import { pageSlots, boundSlot, type ReportPage } from '../renderer/report';
import { parseAnnual } from '../validation/annual';
export function projectManifest(annual:string,pages:ReportPage[],revision:number,assets:{id:string;mime:string;width:number;height:number;byteLength:number}[],id:string,createdAt:string){
 const data=parseAnnual(annual);
 return {schemaVersion:1,id,title:String(data.year)+' 观鸟年鉴',revision,createdAt,updatedAt:createdAt,annualData:data,dataSource:'paste',themeId:'documentary',themeVersion:1,assets,pages:pages.map((page,i)=>{const template=templates.templates.find(t=>t.id===page.templateId)!;return {id:'page-'+i,templateId:page.templateId,templateVersion:1,layoutId:page.layoutId??template.layoutId,layoutVersion:1,visible:!page.hidden,elements:pageSlots(page).map((slot,j)=>{
 const field=template.fields.find(f=>f.slotId===slot.id);let content=page.content[slot.id];if(slot.type==='timeline'&&Array.isArray(content))content=content.filter(v=>v.label&&v.text);
 if(slot.type==='image'&&assets.some(a=>a.id==='photo-'+i))content={assetId:'photo-'+i,focusX:slot.focusX??.5,focusY:slot.focusY??.5};
 const role=slot.role;const color=slot.color&&!slot.color.startsWith('#')?slot.color:undefined;
 return {id:'element-'+i+'-'+j,slotId:slot.id,type:slot.type,rect:slot.rect,visible:true,locked:slot.locked??false,...(content===undefined?{}:{content}),...(field?.binding&&boundSlot(page,slot.id)?{binding:field.binding.path}:{}),style:{...(role?{role}:{}),...(color?{color}:{}),...(slot.fontSize?{fontSize:slot.fontSize}:{})}};})};}),configSnapshot:{theme:tokens.themes[0],layouts:layouts.layouts,templates:templates.templates}};
}
