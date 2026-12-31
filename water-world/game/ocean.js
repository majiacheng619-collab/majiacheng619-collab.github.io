'use strict';
// Arbitrary outer sectors are reconstructed from the chart address. Only the current sector is resident.
const Ocean = (() => {
  const F = typeof module !== 'undefined' ? require('./frontier.js') : Frontier;
  const C = typeof module !== 'undefined' ? require('./coast.js') : Coast;
  const sitesFor = (r) => r.places || (r.zone ? [] : C.sites);
  const bay = (r) => r.sector == null && !r.zone;
  const sectorType = (z, id) => (F.seedOf(id, z) >>> 22) % 8;
  // Each address owns a separate block of samples. Rejected positions in one sector
  // cannot put its next reef on the same random sequence as a neighbouring sector.
  function terrainRandom(zone, sector) {
    const old=sector<10000,prefix=old?(zone*10000+sector)<<16:F.seedOf(sector,zone);
    let n = 0;
    return () => {
      let v=old?prefix|++n:prefix+Math.imul(++n,0x1b873593);
      v = Math.imul(v ^ (v >>> 16), 0x7feb352d);
      v = Math.imul(v ^ (v >>> 15), 0x846ca68b);
      return ((v ^ (v >>> 16)) >>> 0) / 4294967296;
    };
  }
  function populate(r, A) {
    const z = r.zone,
      sea = r.sector,
      abroad = sea != null;
    const seed = F.seedOf(sea ?? 3900 + z, z);
    const rnd = abroad ? terrainRandom(z, sea) : A.random(seed),
      loot = A.random(r.seed ^ seed);
    if (abroad) {
      r.gates = [
        { x: -1340, y: 1270, time: r.lighthouse?4:5, name: '西南浮台' },
        { x: 1290, y: -1360, time: r.lighthouse?3:4, name: '东北浮台' },
      ];
      r.rocks = [];
      r.enemies = [];
      r.loot = [];
      r.mines = [];
      r.holds = [];
      r.rooms = {};
      r.shots = [];
      r.fish = [];
      r.exit = -1;
      r.hold = 0;
      r.lock = -1;
      if (!r.visited.includes(sea)) r.visited.push(sea);
    }
    const ports = ['拆解厂', '修船厂', '客运栈桥', '燃料库', '缉私站', '通信基地', '检疫所', '打捞船'];
    const kind = sectorType(z, sea ?? 0);
    const occupied = [...r.rocks, ...r.gates, ...r.enemies, ...r.loot, ...r.mines];
    const free = (x, y, size) => occupied.every((o) => Math.hypot(o.x - x, o.y - y) > size + (o.size || 125));
    const push = (arr, o) => {
      arr.push(o);
      occupied.push(o);
    };
    if (abroad) {
      const boss = A.makeEnemy(r, 3, rnd() * 620 - 310, -1160 + rnd() * 312, 1.5);
      occupied.push(boss);
      for (let i = 0; i < z; i++)
        occupied.push(A.makeEnemy(r, 2, boss.x + (i ? 247 : -247), boss.y + 183, rnd() * 6));
      const first = A.makeEnemy(r, 0, rnd() * 326 - 163, 735, 1.6);
      occupied.push(first);
    }
    r.places = [];
    const place = (x, y, i) => {
      const theme = i ? (kind + i * 3) % 8 : r.landingPad?(z===1?4:6):kind;
      const site = { id: i, x, y, area: i ? Math.min(5, i + z) : z, theme, name: ports[theme], lock: false };
      push(r.places, site);
      const pool = [
        [21, 0, 11, 13],
        [9, 4, 20, 2],
        [1, 14, 15, 19],
        [7, 5, 10, 22],
        [3, 8, 16, 18],
        [8, 12, 13, 19],
        [17, 21, 22, 17],
        [13, 1, 10, 9],
      ][theme];
      r.holds.push({ opened: false, items: [pool[0], pool[Math.floor(loot() * 4)]] });
    };
    if (abroad) place(rnd() > 0.5 ? 155 : -155, 1065, 0);
    else {
      occupied.push(r);
      if(r.landingPad){
        place(r.landingPad.x,r.landingPad.y,0);
        r.places[0].name=z===1?'断桥缉私站':'冰架检疫所';
      }
    }
    const count = abroad ? 6 : 5;
    for (let j = 0; j < 500 && r.places.length < count; j++) {
      const x = rnd() * 2900 - 1450,
        y = rnd() * 2800 - 1400;
      if (free(x, y, 306)) place(x, y, r.places.length);
    }
    if (!abroad) return;
    // Open approaches around all four chart seams allow reliable crossings.
    const lanes = kind % 3;
    for (let i = 0; i < 300 && r.rocks.length < 15 + kind; i++) {
      const x = rnd() * 3240 - 1620,
        y = rnd() * 3240 - 1620,
        size = 83 + rnd() * 66;
      if ((Math.abs(x) < 290 && y > 470) || !free(x, y, size + 104)) continue;
      if ((lanes === 0 && Math.abs(y) < 205) || (lanes === 1 && Math.abs(x - y) < 242)) continue;
      push(r.rocks, { x, y, size, k: Math.floor(rnd() * 9) });
    }
    for (let i = 0, n = 0; i < 150 && n < 5 + z * 2; i++) {
      const x = rnd() * 3030 - 1515,
        y = rnd() * 2280 - 1550;
      if (!free(x, y, 144)) continue;
      occupied.push(A.makeEnemy(r, n % 3 ? 1 : 0, x, y, rnd() * 6));
      n++;
    }
    for (let i = 0; i < 100 && r.mines.length < (z === 1 ? 8 : kind === 3 ? 4 : 0); i++) {
      const x = rnd() * 2970 - 1485,
        y = rnd() * 1490 - 745;
      if (free(x, y, 98)) push(r.mines, { x, y });
    }
    for (const s of r.places)
      A.drop(r, { x: s.x + 82, y: s.y - 71 }, [0, 2, 10, 13, 21][Math.floor(loot() * 5)]);
    r.operation = 3;
    r.mark = 0;
  }
  // Each sea is a 400 x 400 nautical chart. Its canonical port occupies the central cell.
  const home=5050, half=1900, span=half*2;
  const open=r=>r.legacyChart===true&&r.operation===3&&!r.fleet;
  function neighbour(r,dx,dy){
    const [x,y]=F.xy(r.sector??home),col=x+dx,row=y+dy;
    return col<0||col>=F.width||row<0||row>=F.width?-1:F.address(col,row);
  }
  function seam(r){
    if(!open(r))return null;
    const dx=Math.abs(r.x)>=half?Math.sign(r.x):0,dy=Math.abs(r.y)>=half?Math.sign(r.y):0;
    if(!dx&&!dy)return null;
    const id=neighbour(r,dx,dy);
    return id<0?null:{id,x:r.x-dx*span,y:r.y-dy*span};
  }
  const fields=['rocks','gates','mines','places','holds','rooms','loot','enemies','radioGate','mark','lock'];
  function cross(p,A){
    const r=p.run,o=seam(r);
    if(!o||r.foot!=null)return false;
    const archive=r.charts??={},id=r.sector??home;
    archive[id]=Object.fromEntries(fields.map(k=>[k,r[k]]));
    const resume=archive[o.id];
    r.sector=o.id===home&&r.nativeChart?null:o.id;
    r.x=Math.max(-1899.95,Math.min(1899.95,o.x));
    r.y=Math.max(-1899.95,Math.min(1899.95,o.y));
    r.path=[];r.marks=[];r.exit=-1;r.hold=0;r.shots=[];r.fish=[];r.lock=-1;
    delete r.hook;delete r.radioGate;
    if(resume){
      for(const f of fields)r[f]=resume[f];
      delete archive[o.id];
    }else populate(r,A);
    if(p.flags.includes(F.key(r,0)))r.scan=Math.max(r.scan,45);
    if(r.fx)r.fx.push({type:'ping',msg:r.sector==null?'返回港区':'驶入 '+F.code(o.id),x:r.x,y:r.y,val:0});
    return true;
  }
  // The same concrete footprint is used by steering, shots and the rendered pier.
  function quay(s){return [s.x-124,s.y-260,s.x+124,s.y-36]}
  function collide(r,o,rad){
    for(const s of sitesFor(r)){
      const [x,z,X,Z]=quay(s);
      if(o.x<x-rad||o.x>X+rad||o.y<z-rad||o.y>Z+rad)continue;
      const ds=[o.x-x,X-o.x,o.y-z,Z-o.y],k=ds.indexOf(Math.min(...ds));
      if(k<2)o.x=k?X+rad:x-rad;else o.y=k===2?z-rad:Z+rad;
    }
  }
  function hits(r,a,b){
    for(const s of sitesFor(r)){
      const [x,z,X,Z]=quay(s),dx=b.x-a.x||1e-8,dz=b.y-a.y||1e-8;
      const u=(x-a.x)/dx,v=(X-a.x)/dx,w=(z-a.y)/dz,q=(Z-a.y)/dz;
      if(Math.max(0,Math.min(u,v),Math.min(w,q))<=Math.min(1,Math.max(u,v),Math.max(w,q)))return true;
    }
    return false;
  }
  return {bay,sitesFor,populate,seam,cross,sectorType,open,neighbour,collide,hits,quay,span};
})();
if (typeof module !== 'undefined') module.exports = Ocean;
