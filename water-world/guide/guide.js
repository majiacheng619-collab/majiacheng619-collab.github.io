'use strict';
(() => {
  const byId = id => document.getElementById(id);
  const select = (buttons, target) => {
    for (const b of buttons) b.setAttribute('aria-pressed', String(b === target));
  };
  const chapters = [...document.querySelectorAll('.guide-index a')].map(a=>[a,byId(a.hash.slice(1))]);
  let readingFrame=0;
  function followReading(){
    readingFrame=0;
    const atBottom=scrollY+innerHeight>=document.documentElement.scrollHeight-3;
    const current=atBottom?chapters.at(-1):chapters.filter(([,el])=>el.getBoundingClientRect().top<=innerHeight*.39).at(-1)||chapters[0];
    for(const pair of chapters){
      if(pair===current)pair[0].setAttribute('aria-current','location');
      else pair[0].removeAttribute('aria-current');
    }
  }
  function scheduleReading(){
    if(!readingFrame)readingFrame=requestAnimationFrame(followReading);
  }
  for(const type of ['resize','scroll','pageshow'])addEventListener(type,scheduleReading,{passive:true});
  followReading();
  const stages = byId('stages').querySelectorAll('button');
  for (const button of stages) button.onclick = () => {
    select(stages, button);
    for (const b of stages) byId(b.getAttribute('aria-controls')).hidden = b !== button;
  };

  // Independent trial inventory. All placements, including reserve magazines,
  // pass through the same functions as the warehouse in the live game.
  const L = Loadout;
  let trial = Raid.profile();
  const rows = new Map();
  const photo = k => Frontier.armIndex(k)
    ? 'assets/profile' + Frontier.armIndex(k) + '.webp' : 'assets/cache10/' + k + '.webp';
  function refresh(message = '试试带两块金砖，再加一把长枪。') {
    const view = L.snapshot(trial);
    byId('weight').textContent = L.fmt(view.g / 1000, 3) + ' / ' + view.max / 1000 + ' kg';
    byId('space').textContent = L.fmt(view.used.bag / 1000, 3) + ' / ' + view.cap.bag / 1000 + ' L';
    byId('pace').textContent = L.pace(trial, view) + '%';
    for (const [id, value, max] of [['kg', view.g, view.max], ['litres', view.used.bag, view.cap.bag]]) {
      const meter = byId(id);
      meter.max = max / 1000;
      meter.value = value / 1000;
      meter.classList.toggle('near-limit', value > max * .85);
    }
    for (const [k, row] of rows) {
      const count = trial.pack.filter(x => x === k).length;
      row.querySelector('.minus').disabled = !count;
      row.querySelector('output').textContent = String(count);
      row.classList.toggle('filled', count > 0);
    }
    byId('limit').textContent = message;
  }
  for (const k of [Frontier.ak, Frontier.m4, 18, 17, 28, 8]) {
    const d = L.describe(k);
    const row = document.createElement('div');
    const detail = (d.a ? '枪身 ' : '') + L.weight(d.w) + '，' + (d.a ? '长枪挂点' : L.volume(d.v));
    row.innerHTML = '<img loading="lazy" width="55" height="40" alt="" src="' + photo(k) + '">' +
      '<div><b>' + d.title + '</b><small>' + detail + '</small></div>' +
      '<button type="button" class="minus" aria-label="取下' + d.title + '">−</button>' +
      '<output aria-label="' + d.title + '数量"></output>' +
      '<button type="button" class="plus" aria-label="装入' + d.title + '">+</button>';
    row.querySelector('.minus').onclick = () => {
      const i = trial.pack.lastIndexOf(k);
      if (i >= 0) L.remove(trial, i);
      refresh('已取下' + d.title + '。');
    };
    row.querySelector('.plus').onclick = () => {
      const before = L.snapshot(trial).g;
      const result = L.add(trial, k);
      if (result.error) return refresh(result.error + '，没有装入' + d.title + '。');
      const delta = L.snapshot(trial).g - before;
      refresh(d.title + ' → ' + L.names[result.z] + '，负重增加 ' + L.weight(delta) +
        (d.a && delta !== d.w ? '（含弹药）。' : '。'));
    };
    byId('packing').append(row);
    rows.set(k, row);
  }
  byId('reset-kit').onclick = () => { trial = Raid.profile(); refresh(); };
  refresh();

  const atlas = byId('district-map');
  const anchors = [[50, 84], [21, 23], [76, 76], [83, 41], [16, 52], [56, 18]];
  function showArea(i) {
    const [name, risk, , note] = Coast.areas[i];
    select(atlas.children, atlas.children[i]);
    byId('area-title').textContent = name + '，' + risk;
    byId('area-instruction').textContent = note;
    const sites = Coast.sites.filter(site => site.area === i);
    if (i === 5) sites.push({ name: Raid.maps[0][1], always: [6], pool: [] });
    const goods = k => {
      const d = L.describe(k);
      return '<div class="goods"><img loading="lazy" width="46" height="35" alt="" src="' + photo(k) +
        '"><div>' + d.title + '<small>' + L.weight(d.w) + '，' + Coast.goods[k][1] + ' 币</small></div></div>';
    };
    byId('manifest').innerHTML = sites.map(site =>
      '<article><h4>' + site.name + '</h4><div class="inventory">' +
      [...new Set([...site.always, ...site.pool])].map(goods).join('') + '</div></article>'
    ).join('');
  }
  anchors.forEach(([x,y], i) => {
    const button = document.createElement('button');
    button.textContent = Coast.areas[i][0];
    button.style.left = x + '%';
    button.style.top = y + '%';
    button.onclick = () => showArea(i);
    atlas.append(button);
  });
  showArea(2);

  byId('designs').innerHTML = Raid.designs.map(d =>
    '<p><b>' + d.name + '，' + d.cost + ' 币</b><br>' +
    d.parts.map(k => Coast.goods[k][0]).join('、') + '。' + d.note + '</p>').join('');
  function settlement(transfer) {
    const p = Raid.profile();
    p.cash += Raid.ships[0].price;
    if (!Raid.fit(p, 'ship', 0)) throw new Error('未能购入示例船只');
    const r = Raid.launch(p, 13);
    if (L.add(r, 1).error) throw new Error('未能放入潜水表');
    Raid.settle(p, true, '西堤');
    const base = p.cash;
    if (transfer) {
      if (!Raid.transfer(p, 42)) throw new Error('未能接下转运');
      Raid.settle(p, true, '雾角');
    } else Raid.sellAll(p);
    select([byId('sell'), byId('ship')], byId(transfer ? 'ship' : 'sell'));
    byId('balance').textContent = (transfer ? '送达后有 ' : '卖完有 ') + p.cash + ' 币';
    byId('reason').textContent = transfer
      ? '比直接卖多赚 ' + (p.cash - base - Coast.goods[1][1]) + ' 币。若没能送达，货物也会丢失，只剩原来的 ' + base + ' 币。'
      : '现在就能花 ' + Raid.guns[1].price + ' 币换上双联机炮，还剩 ' + (p.cash - Raid.guns[1].price) + ' 币。';
  }
  byId('sell').onclick = () => settlement(false);
  byId('ship').onclick = () => settlement(true);
  settlement(false);

  // Keep the simulated kit in this history entry only. A visit to a full
  // screenshot must not clear the current route or write to a game save.
  const active=group=>Array.from(group).findIndex(b=>b.getAttribute('aria-pressed')==='true');
  function remember(link){
    const guide={name:link.dataset.shot,pack:trial.pack.slice(),message:byId('limit').textContent,
      stage:active(stages),area:active(atlas.children),
      transfer:byId('ship').getAttribute('aria-pressed')==='true',y:scrollY};
    try{ history.replaceState({...history.state,guide},''); }catch{}
  }
  for (const a of document.querySelectorAll('a[data-shot]'))a.addEventListener('click',e=>{
    if(!e.defaultPrevented&&!e.metaKey&&!e.altKey&&!e.shiftKey&&!e.ctrlKey&&!e.button)remember(a);
  });
  const old=history.state?.guide;
  const navigationType=performance.getEntriesByType?.('navigation')?.[0]?.type;
  const returning=navigationType==='back_forward'||(!navigationType&&!!old?.name);
  if(old && returning){
    if(Array.isArray(old.pack)){
      for(const k of old.pack.slice(0,100))if(rows.has(k))L.add(trial,k);
      if(old.pack.length)refresh(typeof old.message==='string'?old.message.slice(0,120):'已保留刚才的试装。');
    }
    if(stages[old.stage])stages[old.stage].click();
    if(atlas.children[old.area])showArea(old.area);
    settlement(old.transfer===true);
  }
  window.addEventListener('pageshow',event=>{
    const state=history.state?.guide;
    if(!state||(!event.persisted&&!returning))return;
    const link=[...document.querySelectorAll('a[data-shot]')].find(a=>a.dataset.shot===state.name);
    if(link)requestAnimationFrame(()=>{
      if(Number.isFinite(state.y))window.scrollTo({top:state.y,behavior:'instant'});
      link.focus({preventScroll:true});
      const rect=link.getBoundingClientRect();
      if(rect.bottom<54||rect.top>innerHeight-8)link.scrollIntoView({block:'center',behavior:'instant'});
    });
  });
})();
