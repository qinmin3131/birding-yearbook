import { expect, test } from 'vitest';
import { parseAnnual } from '../../src/core/validation/annual';
import { compose, storyPage } from '../../src/core/renderer/report';
import example from '../../docs/ANNUAL_DATA_EXAMPLE.json';
test('minimal input skips statistics and preserves zero',()=>{
 expect(compose(parseAnnual('{"schemaVersion":1,"year":2026}')).map(p=>p.templateId)).toEqual(['cover','closing']);
 const p=compose(parseAnnual('{"schemaVersion":1,"year":2026,"overview":{"reportCount":0}}'));
 expect(p[1].content.metric1).toBe('0 份报告');expect(p[1].content.metric2).toBeUndefined();
});
test('example produces five automatic pages and explicit story is independent',()=>{
 expect(compose(parseAnnual(JSON.stringify(example))).map(p=>p.templateId)).toEqual(['cover','annual-overview','monthly-footprint','bird-of-year','single-report','closing']);
 expect(storyPage('我的故事','',[]).content.timeline).toEqual([]);
});
test('rejects unsafe structures and semantic conflicts',()=>{
 for(const extra of [{unknown:1},{overview:{reportCount:-1}},{coverage:{start:'2026-02-30',end:'2026-03-01'}},{overview:{observationDays:3,reportCount:1}},{monthly:[{month:1,reportCount:0},{month:1,reportCount:1}]},{lifeSpeciesCount:1},{mostFrequentSpecies:{name:'鸟',reportCount:1,months:[2,1]}}]) expect(()=>parseAnnual(JSON.stringify({schemaVersion:1,year:2026,...extra}))).toThrow();
});
test('monthly days fallback retains unknown months',()=>{
 const p=compose(parseAnnual('{"schemaVersion":1,"year":2026,"monthly":[{"month":2,"observationDays":0}]}')).find(p=>p.templateId==='monthly-footprint')!;
 expect(p.content.unit).toBe('个观鸟日');expect((p.content.chart as {value:number|null}[]).slice(0,2)).toEqual([{label:'1',value:null},{label:'2',value:0}]);
});
