import { expect, test } from 'vitest';
import { contain } from '../../src/core/renderer/probe';
test('landscape and portrait images preserve ratio and remain centered', () => {
  expect(contain(400, 200, 300, 300)).toEqual({x:0,y:75,width:300,height:150});
  expect(contain(200, 400, 300, 300)).toEqual({x:75,y:0,width:150,height:300});
});
test('invalid dimensions fail before rendering', () => {
  for (const value of [0, -1, Infinity, NaN]) expect(() => contain(value, 100, 300, 300)).toThrow();
});
