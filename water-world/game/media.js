'use strict';
// HTTP builds use ordinary relative paths. A portable build contains one packed local library.
// Each referenced image, font or radio clip is decoded only on first use.
const mediaURL=(()=>{
 const tag=document.getElementById('packedMedia');
 if(!tag)return key=>key;
 const entries=JSON.parse(tag.textContent);
 tag.remove();
 const urls=new Map();
 return key=>{
  if(!Object.hasOwn(entries,key))return key;
  if(!urls.has(key)){
   const [mime,data]=entries[key],input=atob(data),copy=new Uint8Array(input.length);
   for(let i=0;i<copy.length;i++)copy[i]=input.charCodeAt(i);
   urls.set(key,URL.createObjectURL(new Blob([copy],{type:mime})));
   entries[key]=null;
  }
  return urls.get(key);
 };
})();
