'use strict';
// The active voyage lives in a single browser slot. Keep the established key for existing players.
const Mooring = (() => {
  const key = 'undertow.v2.guest';
  function create(storage, valid) {
    let revision;
    function read() {
      const raw = storage.getItem(key);
      const state = raw === null ? null : JSON.parse(raw);
      if (raw !== null && !valid(state)) throw Error('存档损坏，已保留原始数据。');
      revision = raw;
      return state;
    }
    function write(data) {
      if (revision === undefined || storage.getItem(key) !== revision)
        throw Error('其他窗口的进度已更新，请刷新页面。');
      const next = JSON.stringify(data);
      if (next !== revision) {
        storage.setItem(key, next);
        revision = next;
      }
    }
    // One reversible swap. A stale tab or full quota cannot erase the current progress.
    const backup=key+'.beforeTransfer';
    function previous(){
      const raw=storage.getItem(backup);
      if(raw===null)return null;
      const p=JSON.parse(raw);
      return p?.version===3&&p.run===null&&valid(p)?p:null;
    }
    function replace(current,next){
      if(revision===undefined||storage.getItem(key)!==revision)
        throw Error('其他窗口的进度已更新，请刷新页面。');
      if([current,next].some(p=>p?.version!==3||p.run!==null||!valid(p)))
        throw Error('请检查回港进度或备份文件。');
      const before=storage.getItem(backup);
      storage.setItem(backup,JSON.stringify(current));
      try{write(next)}
      catch(error){
        if(before===null)storage.removeItem(backup);
        else storage.setItem(backup,before);
        throw error;
      }
    }
    return { read, write, previous, replace };
  }
  // Some in-app browsers deny all web storage. Keep manual imports and
  // their one-step undo in this document, isolated from the real save.
  function temporary(valid) {
    const values = new Map();
    const slot = create({
      getItem: k => values.get(k) ?? null,
      setItem: (k, v) => values.set(k, v),
      removeItem: k => values.delete(k),
    }, valid);
    slot.read();
    return slot;
  }
  return { create, temporary };
})();
if (typeof module !== 'undefined') module.exports = Mooring;
