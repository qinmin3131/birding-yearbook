import schema from '../../../docs/ANNUAL_DATA_SCHEMA.json';
export type Data = { schemaVersion: 1; year: number; [key: string]: unknown };
type Rule = { type?: string; const?: unknown; properties?: Record<string, Rule>; required?: string[]; additionalProperties?: boolean; minimum?: number; maximum?: number; minLength?: number; maxLength?: number; pattern?: string; format?: string; items?: Rule; minItems?: number; maxItems?: number; uniqueItems?: boolean; minProperties?: number; dependentRequired?: Record<string,string[]>; anyOf?: Rule[] };
export function parseAnnual(text: string): Data {
 if (new TextEncoder().encode(text).length > 65536) throw new Error('$: 超过 64 KiB');
 const value: unknown = JSON.parse(text); const errors: string[] = [];
 function check(v: unknown, rule: Rule, path: string, depth: number) {
  const fail = (s: string) => errors.push(`${path}: ${s}`);
  if (depth > 8) { fail('嵌套过深'); return; }
  if ('const' in rule && v !== rule.const) fail('版本或常量不匹配');
  if (rule.type === 'object') {
   if (!v || typeof v !== 'object' || Array.isArray(v)) { fail('必须为对象'); return; }
   const o = v as Record<string,unknown>;
   for (const key of rule.required ?? []) if (!(key in o)) fail(`缺少 ${key}`);
   if (Object.keys(o).length < (rule.minProperties ?? 0)) fail('字段不足');
   for (const [k,x] of Object.entries(o)) { if (!rule.properties?.[k]) fail(`未知字段 ${k}`); else check(x,rule.properties[k],`${path}.${k}`,depth+1); }
   for (const [k, required] of Object.entries(rule.dependentRequired ?? {})) if (k in o) for (const r of required) if (!(r in o)) fail(`${k} 需要 ${r}`);
   if (rule.anyOf && !rule.anyOf.some(r => (r.required ?? []).every(k => k in o))) fail('缺少必要指标');
  } else if (rule.type === 'array') {
   if (!Array.isArray(v)) { fail('必须为数组'); return; }
   if (v.length < (rule.minItems ?? 0) || v.length > (rule.maxItems ?? Infinity)) fail('数组长度不合法');
   if (rule.uniqueItems && new Set(v.map(x => JSON.stringify(x))).size !== v.length) fail('值重复');
   v.forEach((x,i) => check(x,rule.items!,`${path}[${i}]`,depth+1));
  } else if (rule.type === 'integer') {
   if (typeof v !== 'number' || !Number.isSafeInteger(v) || v < (rule.minimum ?? -Infinity) || v > (rule.maximum ?? Infinity)) fail('整数范围不合法');
  } else if (rule.type === 'string') {
   if (typeof v !== 'string') { fail('必须为文本'); return; }
   if (v.length < (rule.minLength ?? 0) || v.length > (rule.maxLength ?? Infinity) || (rule.pattern && !new RegExp(rule.pattern).test(v))) fail('文本格式不合法');
   if (/https?:\/\//i.test(v)) fail('不接受外部 URL');
   if (rule.format === 'date' && (!Number.isFinite(Date.parse(v)) || new Date(v).toISOString().slice(0,10) !== v)) fail('日期不合法');
  }
 }
 check(value,schema as Rule,'$',0);
 if (errors.length) throw new Error(errors.join('；'));
 const d=value as Data;
 const walk=(v: unknown,path: string) => {
  if (typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v)) {
   if (path.endsWith('through') ? v !== `${d.year-1}-12-31` : !v.startsWith(`${d.year}-`)) errors.push(`${path}: 日期与年份不符`);
  }
  if (v && typeof v === 'object') for (const [k,x] of Object.entries(v)) { if (k === 'months' && Array.isArray(x) && x.some((n,i) => i > 0 && n <= x[i-1])) errors.push(`${path}.months: 必须升序`); walk(x,`${path}.${k}`); }
 };
 walk(d,'$');
 const overview=(d.overview ?? {}) as Record<string,number>;
 const monthly=(d.monthly ?? []) as Record<string,number>[];
 const limit=(a: number|undefined,b: number|undefined,path: string) => { if (a !== undefined && b !== undefined && a>b) errors.push(`${path}: 超过对应总量`); };
 limit(overview.observationDays,overview.reportCount,'overview.observationDays');
 if (new Set(monthly.map(m=>m.month)).size !== monthly.length) errors.push('monthly: 月份重复');
 for (const m of monthly) { limit(m.speciesCount,overview.speciesCount,'monthly.speciesCount'); limit(m.observationDays,m.reportCount,'monthly.observationDays'); }
 for (const k of ['reportCount','observationDays','firstSeenThisYearCount']) { const total=k==='firstSeenThisYearCount'?overview.speciesCount:overview[k]; const sum=monthly.reduce((s,m)=>s+(m[k]??0),0); limit(sum,total,`monthly.${k}`); if (k!=='firstSeenThisYearCount' && monthly.length===12 && monthly.every(m=>m[k]!==undefined) && total!==undefined && sum!==total) errors.push(`monthly.${k}: 全年合计不一致`); }
 const coverage=d.coverage as {start:string;end:string}|undefined;
 if (coverage && coverage.start>coverage.end) errors.push('coverage: 起止日期倒置');
 for (const k of ['firstEncounter','largestChecklist']) { const item=d[k] as {date?:string;speciesCount?:number}|undefined; if(item) { limit(item.speciesCount,overview.speciesCount,k); if(coverage && item.date && (item.date<coverage.start || item.date>coverage.end)) errors.push(`${k}: 日期不在覆盖期`); } }
 for (const k of ['lifeSpeciesCount','singleReportSpeciesCount']) limit(d[k] as number|undefined,overview.speciesCount,k);
 for(const species of (d.regularSpecies??[]) as {months:number[]}[]) { const seasons=new Set(species.months.map(m=>m>=3&&m<=5?0:m>=6&&m<=8?1:m>=9&&m<=11?2:3));if(seasons.size<3) errors.push('regularSpecies: 至少跨三个季节'); }
 const bird=d.mostFrequentSpecies as {reportCount:number}|undefined; if(bird) limit(bird.reportCount,overview.reportCount,'mostFrequentSpecies');
 const peak=d.peakMonth as Record<string,number>|undefined;
 if(peak) for(const m of monthly) { limit(m.reportCount,peak.reportCount,'peakMonth'); if(m.month===peak.month) for(const k of ['reportCount','speciesCount','firstSeenThisYearCount']) if(m[k]!==undefined && peak[k]!==undefined && m[k]!==peak[k]) errors.push(`peakMonth.${k}: 与月数据冲突`); }
 for(const k of ['favoriteLocationByVisits','uniqueSpeciesLocation']) { const x=d[k] as Record<string,number>|undefined;if(x) {limit(x.speciesCount,overview.speciesCount,k);limit(x.uniqueSpeciesCount,x.speciesCount,k);limit(x.visitCount,overview.observationDays,k);} }
 for(const [k,v] of Object.entries((d.conservation??{}) as Record<string,unknown>)) if(typeof v==='number') limit(v,overview.speciesCount,`conservation.${k}`);
 if(errors.length) throw new Error(errors.join('；'));
 return d;
}
