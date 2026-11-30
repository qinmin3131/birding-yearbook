import { expect, test } from 'vitest';
import { coverCrop, wrapText } from '../../src/core/renderer/cover';
test('cover crops landscape and portrait without stretching', () => {
 expect(coverCrop(1200,800,600,800)).toEqual({x:300,y:0,width:600,height:800});
 expect(coverCrop(600,1200,600,800)).toEqual({x:0,y:200,width:600,height:800});
});
test('Chinese wrapping retains characters and explicit newlines', () => {
 expect(wrapText('观鸟年度\n报告',2,s => Array.from(s).length)).toEqual(['观鸟','年度','报告']);
});
