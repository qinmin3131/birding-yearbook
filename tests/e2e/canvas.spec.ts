import { expect, test } from '@playwright/test';
import { readFile } from 'node:fs/promises';
test('local synthetic photo renders and exports a real PNG', async ({page}) => {
  await page.goto('/');
  const canvas = page.locator('canvas');
  await expect(canvas).toHaveAttribute('width','600');
  const photo = await page.evaluate(() => { const c=document.createElement('canvas'); c.width=100;c.height=50;const ctx=c.getContext('2d')!;ctx.fillStyle='#ff0000';ctx.fillRect(0,0,100,50);return c.toDataURL().split(',')[1]; });
  await page.getByLabel('加载本地照片').setInputFiles({name:'synthetic.png',mimeType:'image/png',buffer:Buffer.from(photo,'base64')});
  await expect(page.getByRole('status')).toContainText('照片已加载');
  const downloadPromise=page.waitForEvent('download');
  await page.getByRole('button',{name:'导出 PNG'}).click();
  const download=await downloadPromise; const bytes=await readFile((await download.path())!);
  expect(bytes.subarray(1,4).toString()).toBe('PNG');
  expect(bytes.readUInt32BE(16)).toBe(1800);expect(bytes.readUInt32BE(20)).toBe(2400);
  expect(bytes.includes(Buffer.from('eXIf'))).toBe(false);
  await page.screenshot({path:'test-results/m0-preview.png',fullPage:true});
});

test('no-photo cover exports and overflowing title blocks export', async ({page}) => {
 await page.goto('/');
 const downloading=page.waitForEvent('download');
 await page.getByRole('button',{name:'导出 PNG'}).click();
 const bytes=await readFile((await (await downloading).path())!);
 expect(bytes.readUInt32BE(16)).toBe(1800);
 await page.getByLabel('标题',{exact:true}).fill('观鸟'.repeat(200));
 await expect(page.getByRole('alert')).toContainText('title 文字超出区域');
 await expect(page.getByRole('button',{name:'导出 PNG'})).toBeDisabled();
});

test('five generated pages and user story export independently',async({page})=>{
 await page.goto('/');
 await page.getByLabel('年度 JSON').fill(JSON.stringify({schemaVersion:1,year:2026,overview:{reportCount:0},monthly:[{month:1,reportCount:0}],mostFrequentSpecies:{name:'测试鸟',reportCount:1}}));
 await page.getByRole('button',{name:'校验数据',exact:true}).click();
 await expect(page.getByRole('status')).toContainText('超过对应总量');
 await page.getByLabel('年度 JSON').fill(JSON.stringify({schemaVersion:1,year:2026,overview:{reportCount:1},monthly:[{month:1,reportCount:0}],mostFrequentSpecies:{name:'测试鸟',reportCount:1}}));
 await page.getByRole('button',{name:'校验数据',exact:true}).click();
 await page.getByRole('button',{name:'确认生成新预览'}).click();
 await page.getByLabel('故事 title',{exact:true}).fill('自制测试故事');
 await page.getByRole('button',{name:'添加故事页'}).click();
 for(let i=0;i<6;i++){
  await page.getByLabel('当前页面').selectOption(String(i));
  await expect(page.getByRole('alert')).toHaveCount(0);
  const downloading=page.waitForEvent('download');await page.getByRole('button',{name:'导出 PNG'}).click();
  const bytes=await readFile((await(await downloading).path())!);expect(bytes.readUInt32BE(16)).toBe(1800);expect(bytes.readUInt32BE(20)).toBe(2400);
 }
});
