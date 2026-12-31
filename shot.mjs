// Capture both aspect ratios at the requested race distances.
import puppeteer from 'puppeteer-core';
import { mkdir } from 'node:fs/promises';
const out='shots'; await mkdir(out,{recursive:true});
const browser=await puppeteer.launch({headless:true,executablePath:process.env.CHROME_PATH||'/usr/bin/chromium',args:['--no-sandbox','--enable-webgl','--use-gl=angle','--use-angle=gl']});
const page=await browser.newPage();
page.on('console',m=>{if(m.type()==='error')console.error('[console]',m.text());});
page.on('pageerror',e=>console.error('[pageerror]',e.message));
await page.setViewport({width:1280,height:720,deviceScaleFactor:1});
await page.goto(process.env.GAME_URL||'http://127.0.0.1:5173',{waitUntil:'domcontentloaded'});
await page.waitForFunction(()=>!!window.__raceDebug,{timeout:30000});
await page.click('#start');
for(const distance of [150,700,860,1150,1800]){
 for(const size of [{width:1280,height:720,name:'landscape'},{width:390,height:844,name:'portrait'}]){
  await page.setViewport({width:size.width,height:size.height,deviceScaleFactor:1});
  await page.evaluate(d=>window.__raceDebug.setDistance(d),distance);
  await page.waitForTimeout(250);
  await page.screenshot({path:`${out}/${distance}m-${size.name}.png`});
 }
}
console.log('Captured 10 screenshots. HUD FPS sample:',await page.$eval('#fps',e=>e.textContent));
await browser.close();
