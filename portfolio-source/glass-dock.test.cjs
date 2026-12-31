/* Navigation state is independent of the layout, CSS animation and event source. */
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const {navigate,step}=require('./glass-dock.js');
const groups=['work','water','garden','bread','journey','award','contact'];
for(const compact of [true,false]){
 const view=compact?'compact':'wide';
 test(view+' navigation opens and closes at each depth',()=>{
  const run=(state,kind,name)=>navigate(state,{kind,name},compact);
  assert.equal(run('','toggle'),compact?'main':'');
  assert.equal(run('main','toggle'),'');
  for(const from of ['', 'main',...groups]){
   assert.equal(run(from,'dismiss'),'');
   assert.equal(run(from,'back'),compact && groups.includes(from)?'main':'');
   assert.equal(run(from,'unhandled'),from);
   for(const to of groups)assert.equal(run(from,'open',to),to);
  }
 });
}
test('Keyboard traversal wraps for single links, groups, the whole header and small menus',()=>{
 for(const n of [1,2,3,4,5,6,7,8,10,12]){
  for(let i=0;i<n;i++){
   assert.equal(step(i,n,'Home'),0);
   assert.equal(step(i,n,'End'),n-1);
   for(const k of ['ArrowUp','ArrowLeft'])assert.equal(step(i,n,k),(i+n-1)%n);
   for(const k of ['ArrowDown','ArrowRight'])assert.equal(step(i,n,k),(i+1)%n);
   for(const k of ['Tab','Enter','Escape','a'])assert.equal(step(i,n,k),i);
  }
 }
});
