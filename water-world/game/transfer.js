'use strict';
// A user-initiated transfer between the web game, the single HTML edition
// and other H5 hosts. No network, account, secrets or device preferences.
const PortSave=(()=>{
 const A=typeof module==='undefined'?Raid:require('./raid');
 const format='MadWater.Port/1',maxBytes=5*1024*1024;
 const fields=new Set([...Object.keys(A.profile()),'armory','beacon','bins','engineer','jobs','orders','pier',
   'plan','renown','stations','west','wreck','yard']);
 const natural=n=>Number.isSafeInteger(n)&&n>=0&&n<1e10;
 const unsafe=()=>new Error('备份内容不完整或版本不兼容，请重新选择。');
 function checked(tree,depth=0){
  if(tree===null||typeof tree==='boolean')return;
  if(depth>18)throw unsafe();
  if(typeof tree==='number'){
   if(!Number.isFinite(tree)||Math.abs(tree)>=1e14)throw unsafe();
  }else if(typeof tree==='string'){
   if(tree.length>256||/[<>&"'`\u0000-\u001f]/.test(tree))throw unsafe();
  }else if(Array.isArray(tree)){
   if(tree.length>480045)throw unsafe();
   for(const value of tree)checked(value,depth+1);
  }else if(typeof tree==='object'){
   const keys=Object.keys(tree);
   if(keys.length>150)throw unsafe();
   for(const k of keys){
    if(!/^[A-Za-z0-9_]{1,50}$/.test(k)||['__proto__','constructor','prototype'].includes(k))throw unsafe();
    checked(tree[k],depth+1);
   }
  }else throw unsafe();
 }
 function validate(p){
  checked(p);
  if(!p||p.version!==3||p.run!==null||Object.keys(p).some(k=>!fields.has(k))||
   !['wins','losses','cycle','kills','cash','best'].every(k=>natural(p[k]))||
   p.renown!=null&&!natural(p.renown)||typeof p.sound!=='boolean'||!A.valid(p))throw unsafe();
  const result=A.migrate(p);
  if(!A.valid(result))throw unsafe();
  return result;
 }
 function encode(state,now=Date.now()){
  if(state.run)throw Error('请先结束当前行动。');
  // Only the active game fields are portable. Legacy archives stay in their original browser.
  const portable=Object.fromEntries(Object.entries(state).filter(([k])=>fields.has(k)));
  const profile=validate(JSON.parse(JSON.stringify(portable)));
  const raw=JSON.stringify({format,when:now,profile});
  if(new TextEncoder().encode(raw).length>maxBytes)throw Error('备份超过 5 MB，请先整理仓库。');
  return raw;
 }
 function decode(text){
  if(typeof text!=='string'||!text.trim())throw Error('请先选择文件或粘贴备份。');
  if(text.length>maxBytes||new TextEncoder().encode(text).length>maxBytes)throw Error('备份超过 5 MB。');
  try{
   const saved=JSON.parse(text.trim());
   if(saved?.format!==format||!Number.isSafeInteger(saved.when)||Math.abs(saved.when)>8.64e15)throw unsafe();
   return {when:saved.when,profile:validate(saved.profile)};
  }catch{throw unsafe()}
 }
 // Stage a preview before any write. Only numbers and fixed UI labels are rendered.
 function panel(state,slot,ui){
  const {modal,button,pair,desc,apply,temporary,tip}=ui;
  const locked=!!state.run,canImport=!locked;
  const current=temporary?'临时进度':'本机进度';
  const note=locked?(temporary?'本页无法自动存档。行动还未结束，请先结算，再下载或复制备份。':'行动还未结束。回港结算后可以备份，也可以从其他设备导入。'):
   temporary?'刷新或离开此页会丢失进度。请先下载或复制备份，下次打开可在这里导入。':
   '网页版、离线版和其他设备的存档各自独立。备份只保存在你选择的位置。';
  let previous=null;
  if(canImport)try{previous=slot.previous()}catch{}
  function metrics(p,name){
   return '<section class="portFacts"><h3>'+name+'</h3><dl>'+
    [['等级','Lv. '+A.rank(p).level],['余额',p.cash+' 币'],['成功撤离',p.wins+' 次'],['仓库',p.stash.length+' 件']].map(
     ([k,v])=>'<div><dt>'+k+'</dt><dd>'+v+'</dd></div>').join('')+'</dl></section>';
  }
  const local=(id,label,style='',off=false)=>'<button type="button" id="port-'+id+'" class="'+style+'"'+(off?' disabled':'')+'>'+label+'</button>';
  const home=()=>{
   modal('portSave','进度备份',metrics(state,current)+desc(note)+(locked?'':(
    pair(local('export','下载备份','hot'),local('import','选择备份文件','',!canImport))+
    '<input type="file" id="port-file" accept=".json,.txt,application/json,text/plain" hidden>'+
    '<details class="portCopy"><summary>复制或粘贴存档</summary>'+
    '<textarea id="port-data" aria-label="存档文本" placeholder="粘贴其他设备上的存档文本" autocapitalize="off" autocomplete="off" spellcheck="false" maxlength="'+maxBytes+'"></textarea>'+
    pair(local('copy',temporary?'复制临时进度':'复制本机存档'),local('read','预览粘贴内容','',!canImport))+'</details>'+
    (previous?local('undo','找回上次导入前的进度','wide'):'')
   )),'仅限回港后操作','controls');
   if(locked)return;
   const get=id=>document.getElementById('port-'+id);
   const file=get('file'),area=get('data');
   const active=()=>file.isConnected;
   const read=text=>{
    if(!canImport||!active())return;
    try{const next=decode(text);preview(next.profile,new Date(next.when).toLocaleString('zh-CN',{hour12:false}))}
    catch(e){tip(e.message)}
   };
   get('export').onclick=()=>{
    try{
     const now=new Date(),part=n=>String(n).padStart(2,'0');
     const stamp=now.getFullYear()+part(now.getMonth()+1)+part(now.getDate())+'-'+part(now.getHours())+part(now.getMinutes())+part(now.getSeconds());
     const raw=encode(state,now.getTime()),a=document.createElement('a');
     const url=URL.createObjectURL(new Blob([raw],{type:'application/json'}));
     a.href=url;a.download='MadWater-'+stamp+'.json';a.hidden=true;
     file.parentElement.append(a);a.click();a.remove();
     setTimeout(()=>URL.revokeObjectURL(url),30000);
    }catch(e){tip(e.message)}
   };
   get('import').onclick=()=>{if(canImport)file.click()};
   file.onchange=async()=>{
    const f=file.files?.[0];file.value='';
    if(!f||!canImport)return;
    if(f.size>maxBytes){tip('备份超过 5 MB。');return}
    try{read(await f.text())}catch{if(active())tip('无法读取文件，请粘贴存档文本。')}
   };
   get('read').onclick=()=>read(area.value);
   get('copy').onclick=async()=>{
    try{area.value=encode(state)}catch(e){tip(e.message);return}
    try{await navigator.clipboard.writeText(area.value);if(active())tip(temporary?'已复制临时进度。':'已复制本机存档。')}
    catch{
     if(!active())return;
     area.focus();area.select();area.setSelectionRange(0,area.value.length);
     tip('已选中存档文本，请手动复制。');
    }
   };
   if(previous)get('undo').onclick=()=>preview(previous,'上次导入前');
  };
  function preview(next,label){
   if(!canImport||state.run)return;
   modal('portSave','核对进度',metrics(state,current)+metrics(next,'即将导入')+
    desc(temporary?'仅替换本页临时进度。离开前请重新备份。':'确认后将替换本机进度。当前进度会保留一份，下次导入时更新。')+
    pair(local('cancel','取消'),local('confirm',temporary?'临时载入':'确认替换','hot')),'备份  /  '+label,'portSave');
   document.getElementById('port-cancel').onclick=home;
   document.getElementById('port-confirm').onclick=()=>{
    if(state.run||!canImport)return;
    next.sound=state.sound;
    try{slot.replace(state,next)}
    catch(e){tip(e.name==='QuotaExceededError'?'存储空间不足，未替换进度。':e.message);return}
    apply(next);
   };
  }
  home();
 }
 return {encode,decode,panel};
})();
if(typeof module!=='undefined')module.exports=PortSave;
