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
    return { read, write };
  }
  return { create };
})();
if (typeof module !== 'undefined') module.exports = Mooring;
