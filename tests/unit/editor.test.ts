import { expect,test } from 'vitest';
import { compose,copyPage,pageSlots,boundSlot,toggleBinding } from '../../src/core/renderer/report';
test('copy isolates content and geometry from original and catalog',()=>{
 const page=compose({schemaVersion:1,year:2026})[0];const copy=copyPage(page);copy.content.title='副本';copy.edits={title:{rect:{x:.1,y:.2,width:.3,height:.4}}};
 expect(page.content.title).not.toBe('副本');expect(pageSlots(page).find(s=>s.id==='title')!.rect.x).toBe(.06);expect(pageSlots(copy).find(s=>s.id==='title')!.rect.x).toBe(.1);
});

test('binding detach preserves source and restores it without changing original',()=>{
 const page=compose({schemaVersion:1,year:2026})[0];
 expect(boundSlot(page,'eyebrow')).toBe(true);
 const detached=toggleBinding(page,'eyebrow');detached.content={...detached.content,eyebrow:'手写年份'};
 expect(boundSlot(detached,'eyebrow')).toBe(false);
 expect(toggleBinding(detached,'eyebrow').content.eyebrow).toBe('2026');
 expect(page.content.eyebrow).toBe('2026');
});
