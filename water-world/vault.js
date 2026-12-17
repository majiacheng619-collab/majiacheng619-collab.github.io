'use strict';
// One local vault per username. The device stores ciphertext and public KDF inputs only.
// Player identity and the format version are authenticated along with the game state.
const Vault = (() => {
  const prefix = 'undertow.v2.',
    guestKey = prefix + 'guest',
    rounds = 600000;
  const bytes = (s) => new TextEncoder().encode(s);
  const random = (n) => crypto.getRandomValues(new Uint8Array(n));
  const base64 = (b) => {
    const a = new Uint8Array(b);
    let out = '';
    for (let i = 0; i < a.length; i += 16384) out += String.fromCharCode(...a.subarray(i, i + 16384));
    return btoa(out);
  };
  function normalize(name) {
    const value = name.trim().normalize('NFKC').toLowerCase();
    if (!/^[\p{L}\p{N}_.-]{2,24}$/u.test(value))
      throw Error('账号用 2 至 24 个文字、数字、点、横线或下划线。');
    return value;
  }
  function strength(password) {
    if (password.length < 10 || password.length > 128 || !password.trim())
      throw Error('请使用 10 至 128 位的独立密码。');
  }
  function decode(s) {
    return Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
  }
  function check() {
    if (!globalThis.crypto?.subtle) throw Error('当前环境无法使用加密功能。请在 HTTPS 页面打开。');
  }
  async function identity(name) {
    check();
    return base64(await crypto.subtle.digest('SHA-256', bytes(prefix + normalize(name))));
  }
  async function keyOf(password, salt) {
    const b = await crypto.subtle.importKey('raw', bytes(password), 'PBKDF2', false, ['deriveKey']);
    return crypto.subtle.deriveKey(
      { name: 'PBKDF2', salt, iterations: rounds, hash: 'SHA-256' },
      b,
      { name: 'AES-GCM', length: 256 },
      false,
      ['encrypt', 'decrypt'],
    );
  }
  function params(id, iv) {
    return { name: 'AES-GCM', iv, additionalData: bytes(prefix + id), tagLength: 128 };
  }
  async function encode(key, id, salt, plain) {
    const iv = random(12);
    const buffer = await crypto.subtle.encrypt(params(id, iv), key, bytes(plain));
    return JSON.stringify({
      format: 'undertow-2',
      id,
      salt: base64(salt),
      iv: base64(iv),
      rounds,
      data: base64(buffer),
    });
  }
  async function open(raw, id, password, validate) {
    try {
      if (typeof raw !== 'string' || raw.length > 6500000) throw Error();
      const a = JSON.parse(raw);
      if (
        !a ||
        a.format !== 'undertow-2' ||
        a.rounds !== rounds ||
        a.id !== id ||
        typeof a.data !== 'string'
      )
        throw Error();
      const salt = decode(a.salt),
        iv = decode(a.iv);
      if (salt.length !== 16 || iv.length !== 12) throw Error();
      const key = await keyOf(password, salt);
      const buffer = await crypto.subtle.decrypt(params(id, iv), key, decode(a.data));
      const state = JSON.parse(new TextDecoder().decode(buffer));
      if (!validate(state)) throw Error();
      return { key, salt, state };
    } catch {
      throw Error('账号、密码或存档不匹配。原进度未改变。');
    }
  }
  function create(storage, validate) {
    let session = null,
      writing = Promise.resolve(),
      revision = null;
    const slot = (id) => prefix + 'save.' + id;
    const available = () => !!session;
    const label = () => session?.name || '访客';
    function guest() {
      if (session) throw Error('请先锁定当前档案。');
      const raw = storage.getItem(guestKey);
      revision = raw;
      if (!raw) return null;
      const data = JSON.parse(raw);
      if (!validate(data)) throw Error('访客存档无法读取，已保留原始数据。');
      return data;
    }
    function guard(k, prev, next) {
      if (storage.getItem(k) !== prev) throw Error('另一个标签页已更新进度。请重新载入以免覆盖。');
      storage.setItem(k, next);
      revision = next;
    }
    function save(state) {
      const text = JSON.stringify(state),
        current = session;
      if (!current) {
        guard(guestKey, revision, text);
        return Promise.resolve();
      }
      const task = writing.then(async () => {
        if (session !== current) return;
        const encrypted = await encode(current.key, current.id, current.salt, text);
        guard(slot(current.id), revision, encrypted);
      });
      writing = task.catch(() => {});
      return task;
    }
    async function register(name, password, state) {
      if (session) throw Error('请先锁定当前档案。');
      const id = await identity(name);
      strength(password);
      if (storage.getItem(slot(id)) !== null) throw Error('本机已有同名档案。请登录或更换账号。');
      if (!validate(state)) throw Error('存档格式不正确。');
      const salt = random(16),
        key = await keyOf(password, salt);
      const out = await encode(key, id, salt, JSON.stringify(state)),
        previous = revision;
      guard(slot(id), null, out);
      session = { id, name: normalize(name), key, salt };
      if (previous && storage.getItem(guestKey) === previous) storage.removeItem(guestKey);
    }
    async function login(name, password, backup = null, overwrite = false) {
      if (session) throw Error('请先锁定当前档案。');
      const id = await identity(name);
      const old = storage.getItem(slot(id)),
        raw = backup ?? old;
      const { key, salt, state } = await open(raw, id, password, validate);
      if (backup !== null) {
        if (old !== null && !overwrite) throw Error('本机已有同名存档。确认替换后再导入，建议先备份。');
        guard(slot(id), old, raw);
      } else revision = old;
      session = { id, name: normalize(name), key, salt };
      return state;
    }
    async function change(old, next) {
      strength(next);
      await writing;
      const cur = session;
      const { state } = await open(revision, cur.id, old, validate);
      const salt = random(16),
        key = await keyOf(next, salt);
      guard(slot(cur.id), revision, await encode(key, cur.id, salt, JSON.stringify(state)));
      session = { ...cur, key, salt };
    }
    async function lock() {
      await writing;
      session = null;
      revision = null;
    }
    async function backup() {
      await writing;
      if (!session) throw Error('请先建立加密档案。');
      return revision;
    }
    return { save, register, login, backup, lock, guest, label, available, change };
  }
  return { create, normalize };
})();
if (typeof module !== 'undefined') module.exports = Vault;
