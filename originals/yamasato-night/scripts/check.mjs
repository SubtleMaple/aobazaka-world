import { chromium } from 'playwright';
import { mkdir, access } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const entry = new URL('../dist/index.html', import.meta.url);
const output = new URL('../work/qa/', import.meta.url);
await access(entry).catch(() => { throw Error('找不到 dist/index.html，请先构建项目。'); });
await mkdir(output, { recursive: true });
const errors = new Set();
const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || 'chrome' });

async function open(width, height, mobile = false) {
  const page = await browser.newPage({
    viewport: { width, height }, deviceScaleFactor: 1, offline: true,
    isMobile: mobile, hasTouch: mobile, serviceWorkers: 'block'
  });
  page.on('pageerror', e => errors.add(e.stack || e.message));
  page.on('console', msg => { if (msg.type() === 'error') errors.add(msg.text()); });
  page.on('request', r => { if (/^https?:/i.test(r.url())) errors.add('外部请求 ' + r.url()); });
  await page.addInitScript(() => {
    document.addEventListener('webglcontextlost', () => console.error('WebGL context lost'), true);
  });
  await page.goto(entry.href);
  await page.locator('canvas[data-ready="true"]').first().waitFor({ state: 'visible', timeout: 60000 });
  return page;
}

// 读取合成后的截图，兼容 preserveDrawingBuffer=false。缩小后比较可见变化。
async function shot(page, name, previous) {
  await page.waitForTimeout(900);
  const path = fileURLToPath(new URL(name + '.png', output));
  const png = await page.screenshot({ path });
  const pixels = await page.evaluate(async data => {
    const image = new Image();
    image.src = 'data:image/png;base64,' + data;
    await image.decode();
    const canvas = document.createElement('canvas');
    canvas.width = 96;
    canvas.height = 96;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(image, 0, 0, 96, 96);
    return Array.from(ctx.getImageData(0, 0, 96, 96).data);
  }, png.toString('base64'));
  let varied = 0, changed = 0;
  for (let i = 0; i < pixels.length; i += 4) {
    const differs = (a, j) => [0, 1, 2].some(c => Math.abs(pixels[i + c] - a[j + c]) > 10);
    if (differs(pixels, 0)) varied++;
    if (previous && differs(previous, i)) changed++;
  }
  if (varied < 45) errors.add('画面疑似空白 ' + path);
  if (previous && changed < 45) errors.add('操作后画面几乎未变 ' + path);
  return pixels;
}

try {
  const desktop = await open(1200, 800);
  const start = await shot(desktop, 'default');
  await desktop.mouse.move(600, 400);
  await desktop.mouse.down();
  await desktop.mouse.move(820, 435, { steps: 6 });
  await desktop.mouse.up();
  const rotated = await shot(desktop, 'rotated', start);
  await desktop.mouse.move(600, 400);
  await desktop.mouse.wheel(0, -360);
  const zoom = await shot(desktop, 'zoom', rotated);
  await desktop.mouse.dblclick(600, 400);
  const restored = await shot(desktop, 'reset', zoom);
  // 有持续动画时，在检查前将动画固定到同一时刻。
  const mismatch = restored.filter((v, i) => i % 4 !== 3 && Math.abs(v - start[i]) > 16).length;
  if (mismatch > start.length * .75 * .02) errors.add('复位与初始画面差异过大，请检查镜头或动画。');
  await desktop.mouse.move(550,390);
  await desktop.mouse.down({button:'right'});
  await desktop.mouse.move(450,480,{steps:3});
  await desktop.mouse.up({button:'right'});
  let prev=await shot(desktop,'pan',restored);
  for(const key of ['1','2','3','4','5','Home']){
    await desktop.keyboard.press(key);
    prev=await shot(desktop,'key-'+key,prev);
  }
  if(prev.filter((v,i)=>Math.abs(v-start[i])>16).length>start.length*.015)
    errors.add('特写之后按 Home 未回到全景。');
  await desktop.close();

  const phone = await open(390, 844, true);
  const initial = await shot(phone, 'phone');
  const cdp = await phone.context().newCDPSession(phone);
  const touch = (type, spread) => cdp.send('Input.dispatchTouchEvent', {
    type, touchPoints: spread ? [-1, 1].map((sign, id) => ({ id, x: 195 + sign * spread, y: 422 })) : []
  });
  await touch('touchStart', 65);
  for (const gap of [75, 85, 95, 105]) await touch('touchMove', gap);
  await touch('touchEnd');
  const pinch=await shot(phone, 'phone-pinch', initial);
  await phone.touchscreen.tap(193,405);
  await phone.touchscreen.tap(193,405);
  const home=await shot(phone,'phone-reset',pinch);
  if(home.filter((v,i)=>Math.abs(v-initial[i])>16).length>initial.length*.015)
    errors.add('触屏双击未回到全景。');
  if (await phone.evaluate(() => window.visualViewport.scale > 1.01))
    errors.add('双指操作缩放了网页，请检查画布的 touch-action。');
} finally {
  await browser.close();
  for (const error of errors) console.error(error);
}
if (errors.size) throw Error('离线检查失败，请对照 work/qa 中的截图排查。');
console.log('离线交互检查通过。请查看 work/qa 中的截图，核对构图、细节和复位视角。');
