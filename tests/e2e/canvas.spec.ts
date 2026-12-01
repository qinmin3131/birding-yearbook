import { expect, test } from '@playwright/test';
import { unzipSync, strFromU8 } from 'fflate';
import { readFile } from 'node:fs/promises';
test('local synthetic photo renders and exports a real PNG', async ({page}) => {
  await page.goto('/');
  const canvas = page.getByLabel('Canvas 验证预览',{exact:true});
  await expect(canvas).toHaveAttribute('width','600');
  const photo = await page.evaluate(() => { const c=document.createElement('canvas'); c.width=100;c.height=50;const ctx=c.getContext('2d')!;ctx.fillStyle='#ff0000';ctx.fillRect(0,0,100,50);return c.toDataURL().split(',')[1]; });
  await page.getByLabel('加载本地照片').setInputFiles({name:'synthetic.png',mimeType:'image/png',buffer:Buffer.from(photo,'base64')});
  await expect(page.getByRole('status')).toContainText('照片已加载');await expect(page.getByRole('note')).toContainText('已保存到本机');await page.reload();await expect(page.getByLabel('标题',{exact:true})).toBeVisible();await expect.poll(()=>page.getByLabel('Canvas 验证预览',{exact:true}).evaluate((c:HTMLCanvasElement)=>c.getContext('2d')!.getImageData(100,100,1,1).data[0])).toBe(255);
  const downloadPromise=page.waitForEvent('download');
  await page.getByRole('button',{name:'导出 PNG',exact:true}).click();
  const download=await downloadPromise; const bytes=await readFile((await download.path())!);
  expect(bytes.subarray(1,4).toString()).toBe('PNG');
  expect(bytes.readUInt32BE(16)).toBe(1800);expect(bytes.readUInt32BE(20)).toBe(2400);
  expect(bytes.includes(Buffer.from('eXIf'))).toBe(false);
  await page.screenshot({path:'test-results/m0-preview.png',fullPage:true});
});

test('no-photo cover exports and overflowing title blocks export', async ({page}) => {
 await page.goto('/');
 const downloading=page.waitForEvent('download');
 await page.getByRole('button',{name:'导出 PNG',exact:true}).click();
 const bytes=await readFile((await (await downloading).path())!);
 expect(bytes.readUInt32BE(16)).toBe(1800);
 await page.getByLabel('标题',{exact:true}).fill('观鸟'.repeat(200));
 await expect(page.getByRole('alert')).toContainText('title 文字超出区域');
 await expect(page.getByRole('button',{name:'导出 PNG',exact:true})).toBeDisabled();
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
  const downloading=page.waitForEvent('download');await page.getByRole('button',{name:'导出 PNG',exact:true}).click();
  const bytes=await readFile((await(await downloading).path())!);expect(bytes.readUInt32BE(16)).toBe(1800);expect(bytes.readUInt32BE(20)).toBe(2400);
 }
});

test('page copy, history, reordering and element geometry remain independent',async({page})=>{
 await page.goto('/');
 await page.getByRole('button',{name:'复制页面'}).click();
 await page.getByLabel('标题',{exact:true}).fill('独立副本');
 await page.getByLabel('当前页面').selectOption('0');
 await expect(page.getByLabel('标题',{exact:true})).toHaveValue('我的年度\n观鸟报告');
 await page.getByLabel('当前页面').selectOption('1');
 await expect(page.getByLabel('标题',{exact:true})).toHaveValue('独立副本');
 await page.getByLabel('元素 x',{exact:true}).fill('0.2');
 await expect(page.getByLabel('元素 x',{exact:true})).toHaveValue('0.2');
 await page.getByRole('button',{name:'撤销',exact:true}).click();
 await page.getByLabel('当前页面').selectOption('1');
 await expect(page.getByLabel('元素 x',{exact:true})).toHaveValue('0.06');
 await page.getByRole('button',{name:'重做',exact:true}).click();
 await page.getByLabel('当前页面').selectOption('1');
 await expect(page.getByLabel('元素 x',{exact:true})).toHaveValue('0.2');
 await page.getByRole('button',{name:'隐藏页面',exact:true}).click();
 await expect(page.getByRole('button',{name:'导出 PNG',exact:true})).toBeDisabled();
 await page.getByRole('button',{name:'显示页面',exact:true}).click();
 await page.getByRole('button',{name:'页面上移',exact:true}).click();
 await expect(page.getByLabel('标题',{exact:true})).toHaveValue('独立副本');
 await page.getByRole('button',{name:'删除页面',exact:true}).click();
 await expect(page.getByLabel('标题',{exact:true})).toHaveValue('我的年度\n观鸟报告');
});

test('template preview requires confirmation and layer controls keep text',async({page})=>{
 await page.goto('/');
 await page.getByRole('button',{name:'添加封面',exact:true}).click();
 await expect(page.getByRole('dialog')).toBeVisible();
 await page.getByRole('button',{name:'取消添加'}).click();
 await expect(page.getByLabel('当前页面').locator('option')).toHaveCount(2);
 await page.getByRole('button',{name:'添加封面',exact:true}).click();
 await page.getByRole('button',{name:'确认添加',exact:true}).click();
 await expect(page.getByLabel('当前页面').locator('option')).toHaveCount(3);
 await page.getByRole('button',{name:'图层上移',exact:true}).click();
 await page.getByRole('button',{name:'图层下移',exact:true}).click();
 await page.getByRole('button',{name:'置于底层',exact:true}).click();
 await expect(page.getByLabel('标题',{exact:true})).toHaveValue('我的年度\n观鸟报告');
 const canvas=page.getByLabel('Canvas 验证预览',{exact:true});await canvas.scrollIntoViewIfNeeded();const box=(await canvas.boundingBox())!;
 await page.mouse.move(box.x+100,box.y+100);await page.mouse.down();await page.mouse.move(box.x+140,box.y+120);
 await expect(page.getByLabel('元素 x',{exact:true})).not.toHaveValue('0.06');
 await page.mouse.up();
 await expect(page.getByLabel('元素 x',{exact:true})).not.toHaveValue('0.06');
});

test('template library, binding restoration and story node editing',async({page})=>{
 await page.goto('/');
 await expect(page.getByRole('button',{name:'预览模板：年度总览',exact:true})).toBeDisabled();
 await page.getByLabel('选中元素').selectOption('eyebrow');
 await page.getByRole('button',{name:'解除数据绑定',exact:true}).click();
 await page.getByLabel('eyebrow',{exact:true}).fill('自定义');
 await page.getByRole('button',{name:'恢复数据绑定',exact:true}).click();
 await expect(page.getByLabel('eyebrow',{exact:true})).toHaveCount(0);
 await page.getByRole('button',{name:'预览模板：特别故事',exact:true}).click();
 await page.getByRole('button',{name:'确认添加',exact:true}).click();
 await page.getByRole('button',{name:'添加时间节点',exact:true}).click();
 await page.getByLabel('节点日期 0',{exact:true}).fill('2026-05-01');
 await page.getByLabel('节点内容 0',{exact:true}).fill('用户主动填写的测试故事');
 await expect(page.getByLabel('节点内容 0',{exact:true})).toHaveValue('用户主动填写的测试故事');
 await page.getByRole('button',{name:'删除节点 1',exact:true}).click();
 await expect(page.getByLabel('节点内容 0',{exact:true})).toHaveCount(0);
});

test('draft survives reload with edited title and geometry',async({page})=>{
 await page.goto('/');
 await page.getByLabel('标题',{exact:true}).fill('刷新恢复测试');
 await page.getByLabel('元素 x',{exact:true}).fill('0.12');
 await expect(page.getByRole('note')).toContainText('已保存到本机');
 await page.reload();
 await expect(page.getByLabel('标题',{exact:true})).toHaveValue('刷新恢复测试');
 await expect(page.getByLabel('元素 x',{exact:true})).toHaveValue('0.12');
});

test('draft archive roundtrip restores title',async({page})=>{
 await page.goto('/');await page.getByLabel('标题',{exact:true}).fill('归档往返');
 const waiting=page.waitForEvent('download');await page.getByRole('button',{name:'导出草稿备份',exact:true}).click();const path=(await(await waiting).path())!;
 const archive=unzipSync(new Uint8Array(await readFile(path)));expect(JSON.parse(strFromU8(archive['manifest.json'])).schemaVersion).toBe(1);await page.getByLabel('标题',{exact:true}).fill('临时修改');await page.getByLabel('导入草稿备份',{exact:true}).setInputFiles(path);
 await expect(page.getByLabel('标题',{exact:true})).toHaveValue('归档往返');
});

test('named project snapshots stay independent',async({page})=>{
 await page.goto('/');await page.getByLabel('标题',{exact:true}).fill('项目甲');await page.getByLabel('项目名称',{exact:true}).fill('项目甲');await page.getByRole('button',{name:'另存项目',exact:true}).click();
 await expect(page.getByLabel('本机项目').locator('option')).toHaveCount(2);
 await page.getByLabel('标题',{exact:true}).fill('项目乙');await page.getByLabel('本机项目').selectOption({label:'项目甲'});await page.getByRole('button',{name:'打开项目',exact:true}).click();await expect(page.getByLabel('标题',{exact:true})).toHaveValue('项目甲');
 await page.getByRole('button',{name:'撤销',exact:true}).click();await expect(page.getByLabel('标题',{exact:true})).toHaveValue('项目乙');
});

test('complete manual form validates minimal year and rejects invalid year',async({page})=>{
 await page.goto('/');await page.getByText('完整年度数据手填',{exact:true}).click();
 await page.getByLabel('完整手填 annual.year',{exact:true}).fill('1800');await page.getByRole('button',{name:'检查完整手填数据',exact:true}).click();await expect(page.getByRole('alert')).toContainText('整数范围不合法');
 await page.getByLabel('完整手填 annual.year',{exact:true}).fill('2025');await page.getByRole('button',{name:'检查完整手填数据',exact:true}).click();await page.getByRole('button',{name:'确认生成新预览',exact:true}).click();await expect(page.getByLabel('年度 JSON',{exact:true})).toHaveValue(/2025/);
});
