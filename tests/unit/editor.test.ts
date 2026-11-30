import { expect,test } from 'vitest';
import { compose,copyPage,pageSlots } from '../../src/core/renderer/report';
test('copy isolates content and geometry from original and catalog',()=>{
 const page=compose({schemaVersion:1,year:2026})[0];const copy=copyPage(page);copy.content.title='副本';copy.edits={title:{rect:{x:.1,y:.2,width:.3,height:.4}}};
 expect(page.content.title).not.toBe('副本');expect(pageSlots(page).find(s=>s.id==='title')!.rect.x).toBe(.06);expect(pageSlots(copy).find(s=>s.id==='title')!.rect.x).toBe(.1);
});
