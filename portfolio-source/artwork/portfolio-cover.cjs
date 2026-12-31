/* Render the share header. Its content stays inside the center 630px when
   messaging clients use a square thumbnail instead of the full-width cover. */
'use strict';
const {chromium}=require('playwright');
const fs=require('node:fs'),path=require('node:path');
const folder=path.resolve(__dirname,'../assets-overrides');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined,headless:true});
 try{
  const page=await browser.newPage({viewport:{width:1200,height:630},locale:'zh-CN'});
  const art=fs.readFileSync(path.join(folder,'story-course.webp')).toString('base64');
  const source=fs.readFileSync(path.join(__dirname,'../build_site.py'),'utf8');
  const [name,headline]=source.match(/render\('index\.html','([^']+)'/)[1].split(' - ');
  if(!name||!headline||/[<>&]/.test(name+headline))throw Error('Invalid page title');
  await page.setContent('<!doctype html><html lang="zh-CN"><meta charset="utf-8"><style>'+
   '*{box-sizing:border-box;margin:0}body{background:#f5f5f7;color:#1d1d1f;text-align:center;'+
   'font:500 39px/1.25 system-ui,"Noto Sans CJK SC",sans-serif;letter-spacing:-.016em}'+
   'main{width:630px;height:630px;margin:auto;overflow:hidden;padding-top:40px}'+
   'h1{font-weight:700;font-size:90px;line-height:112px;letter-spacing:-.044em}p{margin-top:9px}'+
   'img{display:block;width:584px;height:auto;mix-blend-mode:multiply;margin:17px auto 0}'+
   '</style><body><main><h1>'+name+'</h1><p>'+headline+'</p><img src="data:image/webp;base64,'+art+'" alt=""></main></body></html>');
  await page.evaluate(async()=>{await document.fonts.ready;await document.querySelector('img').decode();});
  if(!await page.evaluate(()=>{
   const rail=document.querySelector('main').getBoundingClientRect();
   return [...document.querySelectorAll('main>*')].every(el=>{
    const b=el.getBoundingClientRect();
    return b.left>=rail.left && b.right<=rail.right && b.top>=0 && b.bottom<=rail.bottom && el.scrollWidth<=el.clientWidth+1;
   });
  }))
   throw Error('Preview layout exceeds the safe area');
  await page.screenshot({path:path.join(folder,'story-profile.jpg'),quality:93});
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exit(1);});
