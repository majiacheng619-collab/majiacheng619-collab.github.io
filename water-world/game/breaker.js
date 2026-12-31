'use strict';
const Breaker = (() => {
  const cap=(n,a=0,b=1)=>Math.max(a,Math.min(b,n));
  const {PI,sin,cos,abs}=Math, tau=PI*2;
  const tex={};
  let loaded;
  function preload(){
    if(loaded)return loaded;
    loaded=Promise.all('bridge ice cutter home drive1 swell gear boat steel0 wave0 sos0 pilot0 hands0 hands1 pilot1 whale0 fold0 rush0 rush1 wave1 city0'.split(' ').map(name=>new Promise((ok)=>{
      const i=new Image();i.onload=()=>ok(true);i.onerror=()=>ok(false);
      i.src=mediaURL((name==='swell'?'assets/':'west/')+name+'.webp');tex[name]=i;
    }))).then(list=>{const good=list.every(Boolean);if(!good)loaded=null;return good;});
    return loaded;
  }
  function engine(canvas){
    const c=canvas.getContext('2d',{alpha:false});
    const random=Raid.random(88217);
    const reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const drops=Array.from({length:225},()=>[random(),random(),random(),random()]);
    let W=1280,H=720,M=W/2,R=1,F=720,horizon=273,cam=0,roll=0,shake=0,
        red=0,light=0,hit=0,damage=0,blink=0,boost=0,playerX=640,playerY=640,
        particles=[],bolts=[],projected=[],shade,frame=0;
    const fit=()=>{
      let w=canvas.clientWidth,h=canvas.clientHeight;
      if(!w||!h)return;
      const k=Math.min(devicePixelRatio || 1,1680/w,960/h);
      const width=Math.round(w*k),height=Math.round(h*k);
      if(canvas.width!==width||canvas.height!==height||!shade){
        canvas.width=width;canvas.height=height;
        R=height/H;W=width/R;M=W/2;F=Math.min(H*1.09,W*.69);
        c.setTransform(R,0,0,R,0,0);
        shade=c.createLinearGradient(0,0,0,H);
        for(const [r,a] of [[0,.61],[.22,0],[.74,0],[1,.6]])shade.addColorStop(r,'rgba(0,8,14,'+a+')');
      }
    };
    const stars=[];
    for(const rgb of ['255,129,39','230,247,255','255,30,11','66,252,211','135,207,255']){
      let sprite=document.createElement('canvas');sprite.width=sprite.height=100;
      let d=sprite.getContext('2d'),g=d.createRadialGradient(50,50,0,50,50,50);
      for(const [r,a] of [[0,1],[.055,.98],[.2,.4],[.5,.105],[1,0]])g.addColorStop(r,'rgba('+rgb+','+a+')');
      d.fillStyle=g;d.fillRect(0,0,100,100);stars.push(sprite);
    }
    function glow(x,y,r,i=0,h=r){
      c.globalCompositeOperation='lighter';c.drawImage(stars[i],x-r,y-h,r*2,h*2);
      c.globalCompositeOperation='source-over';
    }
    function circle(x,y,r,fill){c.fillStyle=fill;c.beginPath();c.arc(x,y,r,0,tau);c.fill();}
    function seg(x,y,a,b,t,col){c.strokeStyle=col;c.lineWidth=t;c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.stroke();}
    function sheet(t,strong=1){
      c.fillStyle=shade;c.fillRect(0,0,W,H);
      if(reduce)return;
      c.lineWidth=1.1;c.strokeStyle='rgba(214,241,248,'+(.18*strong)+')';c.beginPath();
      for(const [x,y,r,j] of drops){
        const f=(y+t*(1.14+r*1.7))%1,py=f*(H+90)-45,px=x*(W+165)-f*142;
        c.moveTo(px,py);c.lineTo(px-3-j*5,py+14+j*23);
      }c.stroke();
    }
    function cut(name,t,pan=0){
      fit();
      const im=tex[name];if(!im?.naturalWidth)return;
      const k=Math.max(W/im.width,H/im.height)*(reduce?1:1.035+Math.min(t*.034,.095));
      const w=im.width*k,h=im.height*k;
      const x=(W-w)*(.5+pan*.3),y=(H-h)*.5;
      c.drawImage(im,x,y,w,h);
      if(name==='sos0'){
        const fx=x+w*.481,fy=y+h*.48;
        glow(fx,fy,110+sin(t*20)*21,2);
        glow(fx,fy,310,2,5);
      }
      if(name==='whale0'){
        c.fillStyle='#cefcffbe';
        for(const [a,b,d] of drops)c.fillRect(a*W,(b+2-t*.058*d)%1*H,1+d*1.5,1+d*1.5);
      }
      sheet(t,name==='whale0'||name==='pilot0'||name==='pilot1'?0:.69);
    }
    const at=(x,z,y=0)=>{
      const sc=F/Math.max(2,z+22);
      return {x:M+(x-cam)*sc, y:horizon+(10.3-y)*sc,sc,z};
    };
    function env(s,t){
      // Project the water as successive depth strips. World-space wave phase moves
      // with the boat, whilst the sky follows the much slower camera heading.
      const outside=s.leg==='rescue', bg=s.route===1?tex.bridge:s.route===2?tex.ice:outside?tex.wave0:tex.drive1;
      const k=Math.max((W+110)/bg.width,(horizon+120)/(bg.height*.68)), w=bg.width*k,h=bg.height*k;
      const hSky=s.route?Math.min(h,H*.83):h;
      const skyX=M-w*.5-cam*5,skyY=horizon-hSky*(s.route===1?.739:s.route===2?.669:outside?.80:.68);
      c.fillStyle='#08212b';c.fillRect(-40,-40,W+80,H+80);
      c.drawImage(bg,skyX,skyY,w,hSky);
      const im=bg,ih=im.height,iw=im.width;
      const seam=s.route===1?.743:s.route===2?.674:outside?.809:.694;
      const inc=R<.9?3.25:2.65;
      const dist=H-horizon;
      // The strip boundaries lie on rays through the eye. Distances on the surface
      // use metres in both axes, even on ultra-wide screens.
      const map=tex.swell, size=map.width, widthM=136;
      // Keep a natural aspect ratio for the specular reflection along the upper swell.
      const waterHeight=outside?h*.31:h*.49;
      c.drawImage(im,0,ih*seam,iw,ih*(1-seam),skyX,horizon,w,waterHeight);
      const bottom=horizon+waterHeight;
      if(bottom<H+43) {
        c.save();c.translate(0,bottom);c.scale(1,-1);
        c.drawImage(im,0,ih*seam,iw,ih*(1-seam),skyX,-waterHeight*1.6,w,waterHeight*1.6);
        c.restore();
      }
      for(let y=13;y<dist+51;y+=inc) {
        const q=y/dist,depth=10.3*F/(y+5),depth2=10.3*F/(y+5+inc);
        const phase=(s.odo+depth)*.75+t*1.8;
        const swing=sin(phase*.53)*.55+sin(phase*1.7)*.12+cos(phase)*.19;
        const dz=1.25*sin(phase*.22)+.45*swing;
        const sy=(size*1024-(s.odo*.79+depth+dz+t*1.5)*size/widthM)%size;
        const sh=Math.min(size-sy,.5+size*(depth-depth2)/widthM);
        const scale=F/depth,ww=widthM*scale,dx=scale*(cam+.22*sin(t*3+depth*.51));
        const start=M-ww/2-dx;
        c.globalAlpha=cap((q-.025)*1.34+.084*swing,.026,.81);
        for(let x=start-Math.max(0,Math.ceil((start+36)/ww))*ww;x<W+40;x+=ww){
          c.drawImage(map,0,sy,size,sh,x,horizon+y,ww+.6,inc+.65);
        }
      }
      c.globalAlpha=1;
      const haze=c.createLinearGradient(0,horizon-44,0,horizon+157);
      haze.addColorStop(0,'#759baf00');haze.addColorStop(.23,'#9cdfda4a');haze.addColorStop(.92,'#09233013');haze.addColorStop(1,'#01233100');
      c.fillStyle=haze;c.fillRect(-45,horizon-44,W+90,202);
      // Foam streaks belong to the water, not the screen.
      c.lineWidth=1.9;c.strokeStyle=outside?'#c2e1e15f':'#c5d9d95a';c.beginPath();
      for(const [x,y,r,j] of drops){
        let z=((y*84+84000-s.odo-t*1.5)%84)-13;
        const a=at((x-.5)*48,z,sin(z*.82+t)*.17),v=a.sc*.031*(r+.35);
        c.moveTo(a.x,a.y);c.lineTo(a.x+(j-.5)*v*8+(a.x-M)*.018*v,a.y+v*3);
      }
      c.stroke();
      if(!reduce&&((t+.3)%8.2)<.125){c.fillStyle='#abe9ff49';c.fillRect(-45,-45,W+90,H+90);}
    }
    function beacon(x,z,kind,t){
      const a=at(x,z,sin(t*3+z*.27)*.17),k=a.sc;
      if(a.x<-3*k||a.x>W+3*k)return;
      c.save();c.translate(a.x,a.y);c.scale(k,k);
      c.rotate(sin(t*2.13+z*.32)*.09);
      c.fillStyle='#101d23';c.beginPath();c.ellipse(0,-.12,.88,.21,0,0,tau);c.fill();
      const hull=c.createLinearGradient(-.93,0,.91,0);
      for(const [n,rgb] of [[0,'#141e21'],[.19,'#69675e'],[.25,'#ccbca2'],[.38,'#534644'],[.75,'#1d2025'],[1,'#3c4745']])hull.addColorStop(n,rgb);
      c.fillStyle=hull;
      c.beginPath();c.moveTo(-.84,-.16);c.lineTo(-.81,-.51);c.lineTo(-.34,-.83);c.lineTo(-.19,-2);c.lineTo(.19,-2);c.lineTo(.34,-.83);c.lineTo(.84,-.51);c.lineTo(.83,-.16);c.closePath();c.fill();
      c.fillStyle=kind===2?'#992511':'#177c69';c.fillRect(-.27,-1.47,.54,.32);
      c.fillStyle='#bfc0bc';c.fillRect(-.26,-1.73,.52,.13);
      c.fillStyle='#b8dee25d';c.fillRect(-1.02,0,2.04,.065);
      c.restore();
      glow(a.x,a.y-2.07*k,Math.min(66,k*2.8)+6,kind);
      glow(a.x,a.y+.6*k,Math.min(13,k*.3),kind,k*1.36);
    }
    function gate(s,z,t){
      const closed=s.route===2&&s.lit<3;
      const a=at(0,z),g=tex.steel0;
      const gap=(closed?0:7.35+Math.min(3.6,s.time*.37))*a.sc;
      const h=a.sc*51,w=h*1.07;
      const x=a.x,y=a.y+.38*a.sc;
      // Receding sea walls, lamp gantry, dark service towers and the two
      // sliding gates share the same vanishing point and waterline.
      const city=tex.city0;
      const tower=w*.36;
      for(const side of [-1,1]){
        const edge=x+side*(gap+w*.88);
        const outward=side>0?edge:edge-w*2.5;
        c.drawImage(city,city.width*(side>0?.78:.005),city.height*.33,city.width*.21,city.height*.285,
          outward,y-h*.57,w*2.5,h*.57);
        const bx=x+side*gap;
        c.drawImage(g,side<0?0:g.width*.56,0,g.width*.44,g.height*.815,side<0?bx-w:bx,y-h,w,h);
        // The operator's tower hides the end joint of each sliding door.
        c.drawImage(city,city.width*(side>0?.584:.262),city.height*.061,city.width*.135,city.height*.572,
          edge-tower/2,y-h*1.165,tower,h*1.165);
        const shade=c.createLinearGradient(0,y-h*.14,0,y+3);
        shade.addColorStop(0,'#081e2600');shade.addColorStop(1,'#071923f2');
        c.fillStyle=shade;c.fillRect(bx,y-h*.14,side*w*3.3,h*.14+3);
        glow(edge,y-h*1.1,cap(a.sc*1.68,5,35),2);
        seg(bx,y-h,edge,y-h,Math.max(1,1.18*a.sc),'#15212a');
        seg(bx,y-h-1.26*a.sc,edge,y-h-1.26*a.sc,Math.max(.5,.21*a.sc),'#192634');
        for(let m=0;m<15;m++){
          let u=m/15,sx=bx+(edge-bx)*u;
          seg(sx,y-h,sx,y-h-1.32*a.sc,Math.max(.5,.16*a.sc),'#141721');
        }
      }
      for(const sign of [-1,1]){
        const bx=x+sign*gap;
        glow(bx,y-h*.34,Math.max(12,a.sc*4),closed?2:3);
        glow(bx,y-h*.34,a.sc*8,closed?2:3,a.sc*.34);
        glow(bx,y-a.sc*2.1,Math.max(10,2.25*a.sc),closed?2:3);
        const ref=c.createLinearGradient(0,y-2,0,y+8*a.sc);
        ref.addColorStop(0,'#060e16d9');ref.addColorStop(1,'#04121b00');
        c.fillStyle=ref;c.fillRect(bx,y-2,sign*w,8*a.sc);
      }
      for(const sign of [-1,1]){
        const bx=x+sign*gap;
        const size=Math.min(119,a.sc*2.4);
        if(size>0){
          for(let i=0;i<65;i++){
            const [r,j,b,l]=drops[i];
            const dx=bx+sign*(r*r*w*2.1),py=y+size*(b-.25+sin(t*2+j*8)*.37);
            if(dx< -size||dx>W+size)continue;
            c.globalAlpha=.12+j*.53;
            c.drawImage(stars[1],dx-size,py-size*.4,size*2.3,size*.84);
            c.fillStyle='#cfe3e8';c.fillRect(dx,py,size*.23,1+b*size*.04);
          }
        }
      }
      c.globalAlpha=1;
      if(closed)return;
      const marker=at(0,z,9.9);
      c.save();c.translate(marker.x,marker.y);
      c.strokeStyle=abs(s.x)<=4.6?'#89ffcb':'#ffbf63';c.lineWidth=4.3;
      c.beginPath();c.moveTo(-15,-15);c.lineTo(0,-3);c.lineTo(15,-15);c.stroke();
      c.restore();
    }
    // A marker's position is the same 3-D point used for hit testing.
    function pointer(label,a,color,warn=false){
      const size=clipSize(12.5),p=8;
      c.save();c.font='800 '+size+'px Deck, sans-serif';c.textBaseline='middle';c.textAlign='center';
      const w=c.measureText(label).width+p*2;
      c.fillStyle=warn?'#681c13df':'#02151ed9';c.fillRect(a.x-w/2,a.y-size*1.4,w,size*1.45);
      c.fillStyle=color;c.fillText(label,a.x,a.y-size*.7);c.restore();
    }
    const clipSize=n=>cap(n/R,16,27);
    function shipment(o,d,t){
      const signal=o.type==='signal',a=at(o.x,d,.14*sin(t*3.6+o.salt)),k=a.sc;
      const color=signal?'#57ffe4':'#ffd477';
      const x=a.x,y=a.y,u=signal?3.66:3;
      // Rings show the real collection radius at the waterline.
      c.save();
      c.beginPath();c.ellipse(x,y,4.6*k,.86*k,0,0,tau);c.fillStyle=signal?'#4affd92f':'#ffb21f3a';c.fill();
      c.strokeStyle=color;c.lineWidth=1.75;c.stroke();
      const g=c.createLinearGradient(0,y-18*k,0,y);
      g.addColorStop(0,'#ffffff00');g.addColorStop(.7,signal?'#04ffd452':'#ffb4115c');g.addColorStop(1,color);
      c.fillStyle=g;c.fillRect(x-k*.22,y-18*k,k*.44,18*k);
      c.translate(x,y);c.rotate(.054*sin(o.salt+3*t));c.scale(k,k);
      const metal=c.createLinearGradient(-2,0,1.9,0);
      metal.addColorStop(0,'#253038');metal.addColorStop(.2,'#859294');metal.addColorStop(.26,'#546369');metal.addColorStop(.49,'#283239');metal.addColorStop(.92,'#09181f');metal.addColorStop(1,'#455651');
      if(signal){
        c.fillStyle=metal;c.fillRect(-1.21,-2.1,2.42,1.93);c.fillRect(-1.66,-.57,3.32,.58);
        c.fillRect(-.32,-4,.64,2);
        c.fillStyle=color;c.fillRect(-1.21,-1.68,2.42,.45);
        c.fillRect(-.48,-4,.96,.83);c.fillStyle='#071a21';c.fillRect(-.52,-4.12,1.04,.24);
      }else{
        c.fillStyle=metal;c.fillRect(-1.83,-2.5,3.66,2.5);
        c.fillStyle='#eda62e';c.fillRect(-1.82,-2.54,3.64,.47);
        c.fillStyle='#15222e';c.fillRect(-1.82,-1.77,3.64,1.29);
        c.fillStyle=color;for(let j of [-1,1])c.fillRect(1.06*j-.11,-2.5,.22,2.5);
        c.strokeStyle=color;c.lineWidth=.14;c.strokeRect(-.45,-1.48,.9,.69);c.strokeRect(-.22,-1.75,.44,.24);
      }
      c.restore();
      glow(x,y-u*k,13+(2.1+sin(t*11)*.5)*k,signal?3:0);
      if(d>=2&&d<124)pointer((signal?'信标 ':'缴获 ')+Math.ceil(d)+' m',{x,y:y-k*(u+1.3)-6},color);
    }
    function raider(o,d,t){
      const a=at(o.x,d,Math.sin(o.salt+4*t)*.23),k=a.sc;
      const x=a.x,y=a.y,w=10.5*k,h=w*.64;
      if(o.shot>0){
        const end=at(o.lockedX,0,1.9),dx=end.x-x,dy=end.y-y+h*.26;
        const f=cap(1-o.shot/.088),a=cap(f*1.46-.37),b=cap(f*1.46+.14);
        seg(x+dx*a,y-h*.26+dy*a,x+dx*b,y-h*.26+dy*b,2.4,'#ffe198');
        if(f<.6)glow(x,y-h*.26,51,0); else glow(end.x,end.y,26,1);
      }
      c.save();c.translate(x,y);c.rotate(.046*sin(t*2+o.salt));c.scale(o.x<0?-1:1,1);
      c.globalAlpha=.25;c.save();c.scale(1,-.42);
      c.drawImage(tex.cutter,-w*.5,-h,w,h);c.restore();
      c.globalAlpha=1;c.drawImage(tex.cutter,-w*.5,-h,w,h);
      glow(w*.062,-h*.76,8+k*2.3,2);
      c.restore();
      for(let i=0;i<24;i++){
        const [j,b,r]=drops[i],q=(b+t*.95)%1;
        c.globalAlpha=.79*(1-q);
        c.fillStyle='#cdf5ed';
        c.fillRect(x+(j-.5)*w*(1.18+.29*q),y-h*(r*.1+.16*q)+3,k*(.47+j),k*.105);
      }
      c.globalAlpha=1;
      if(d<5||d>139)return;
      if(o.health/o.max<.45){
        for(let j=0;j<10;j++){
          let q=(j/10+t*.5)%1;c.globalAlpha=.55*(1-q);
          circle(x+w*(.21+q*.46),y-h*(.5+q),w*(.063+q*.16),'#221c19'); 
        }
        c.globalAlpha=1;glow(x+w*.21,y-h*.45,k*1.55,0);
      }
    }
    function shorePiece(s,z,n,t){
      const side=n%2?1:-1,ice=s.route===2,x=side*(21+4*sin(n*15.42));
      const a=at(x,z),k=a.sc;
      if(a.x<-k*14||a.x>W+k*14)return;
      const img=ice?tex.ice:tex.bridge;
      const w=(ice?24:7)*k,h=k*(ice?7+3*sin(n*12):21+6*cos(n));
      c.save();c.translate(a.x,a.y);c.scale(-side,1);
      if(ice){
        c.beginPath();c.moveTo(-w*.45,1);c.lineTo(-w*.45,-h*.94);c.lineTo(-w*.16,-h);c.lineTo(-w*.11,-h*.74);
        c.lineTo(w*.23,-h*.58);c.lineTo(w*.41,-h*.28);c.lineTo(w*.46,0);c.closePath();c.clip();
        c.drawImage(img,201,226,311,199,-w*.45,-h,w*.92,h);
      }else{
        c.rotate(.036*sin(n*12.28));
        c.drawImage(img,58,0,109,467,-w/2,-h,w,h);
        glow(0,-h*.93,2*k,0);
        seg(-w*.5,-h,w*.53,-h,1,'#755137');
      }
      c.restore();
      c.globalAlpha=.44;glow(a.x,a.y,w*.54,ice?4:1,2+k*.7);c.globalAlpha=1;
    }
    function portal(z){
      const a=at(0,z),sc=a.sc,h=sc*23,w=sc*2.2;
      for(const sign of [-1,1]){
        const x=a.x+sign*sc*16;
        if(x>-4*w&&x<W+4*w){
          c.fillStyle='#090f17be';c.fillRect(x-w*.9,a.y-h,1.85*w,h);
          c.drawImage(tex.drive1,163,83,56,315,x-w*.78,a.y-h,1.6*w,h);
          c.fillStyle='#331510bd';c.fillRect(x-w*.94,a.y-1.02*w,1.88*w,w);
          glow(x,a.y-h*.43,3*sc,0);
        }
      }
      c.drawImage(tex.drive1,379,139,514,73,a.x-sc*17,a.y-h,sc*34,sc*4.1);
      glow(a.x,a.y-h+3.82*sc,1.84*sc,2);
    }
    // Texture regions in the launch atlas, width in metres, waterline inset.
    const patches={
      mine:[20,2,401,434,3.35,.14],
      kit:[459,27,397,374,3.55,.1],
      raft:[439,433,441,444,6.3,.05],
      box:[6,525,427,304,9.2,.27],
    };
    function obstacle(o,depth,t){
      const [x,y,w,h,beam,sink]=patches[o.type];
      const a=at(o.x,depth,.18*sin(t*3.6+o.salt));
      const big=o.type==='raft',mine=o.type==='mine',kit=o.type==='kit';
      let width=a.sc*beam,height=width*h/w,ht=height*(1-sink);
      c.save();c.translate(a.x,a.y);
      c.rotate(sin(o.salt+t*2.45)*.052);
      c.fillStyle='#0410169c';c.beginPath();c.ellipse(0,0,width*.57,a.sc*.41,0,0,tau);c.fill();
      c.globalAlpha=.23;c.save();c.scale(1,-.52);
      c.drawImage(tex.gear,x,y,w,h*(1-sink),-width*.5,-ht,width,ht);
      c.restore();c.globalAlpha=1;
      c.drawImage(tex.gear,x,y,w,h*(1-sink),-width*.5,-ht,width,ht);
      seg(-width*.54,0,width*.54,1,1.38,'#a6e5e69c');
      const pulse=1+.13*sin(t*10);
      if(mine)glow(0,-ht*.837,pulse*(12+width*.39),2);
      if(kit)glow(0,-ht*.77,10+width*.72,3,1+.035*ht);
      if(big){
        glow(-width*.12,-ht*.9,pulse*(31+width*.92),2);
        glow(-width*.12,-ht*.9,pulse*(80+width*1.25),2,3.9);
        for(let n=0;n<14;n++){
          let q=(n/14+t*.92)%1;
          c.globalAlpha=.67*(1-q);
          glow(-width*.12-q*width*1.39,-ht*.91-ht*.71*q+sin(9*q+t)*7,16+q*19,2);
        }
        c.globalAlpha=1;
      }
      c.restore();
      if(depth<4 || depth>125)return;
      let dx=a.x,dy=a.y-ht-11;
      if(big||kit&&depth<53){
        const label=big?'接人  '+Math.ceil(depth)+' m':kit?'补给':mine?'水雷':'绕行';
        c.save();
        const size=Math.max(16,Math.min(26,13/R));
        c.font='800 '+size+'px Deck, sans-serif';c.textAlign='center';c.textBaseline='middle';
        const half=c.measureText(label).width*.5+size*.45;
        c.fillStyle=big?'#7d190ae8':'#04121ccc';c.fillRect(dx-half,dy-1.55*size,2*half,size*1.49);
        c.fillStyle=big?'#fff':kit?'#71ffe3':mine?'#ffae92':'#ffdc92';c.fillText(label,dx,dy-size*.84);
        c.restore();
      }
    }
    function spray(x,y,t,s,D){
      const push=s.using?1.25:1,life=s.odo*.039;
      c.save();
      for(const side of [-1,1]){
        let base=x+side*.42*D,top=y-.28*D;
        const grad=c.createRadialGradient(base,top,0,base,top,D*.52);
        grad.addColorStop(0,'#d5f3f48d');grad.addColorStop(.43,'#c3e6ea40');grad.addColorStop(1,'#78cae000');
        c.fillStyle=grad;
        c.fillRect(base-D,top-D,D*2,D*2);
        for(let i=0;i<218;i++){
          const [r,j,b,u]=drops[i],f=(r+life*(1.1+j*.39))%1;
          let px=base+side*(D*(f*(.25+u*1.45)*push-.14))-s.vx*f*4;
          let py=top+D*(f*f*.95+f*(.52-b*.99)+j*.26);
          c.globalAlpha=(1-f)*.98;
          c.fillStyle=i%3?'#efffff':'#84b8c5';
          const len=1.7+f*j*D*.068;
          c.fillRect(px,py,len*.83,len*.48+1);
          if(i%2===1)c.drawImage(stars[1],px-len*4,py-len*2,len*8,len*4);
          if(i%2===0){
            c.fillStyle='#d4ecf1';
            const tipx=base+side*(f*(.28+j*.48))*D*push;
            const tipy=y+D*(.04+(f*f-f*.9)*u*1.6+j*.1);
            c.fillRect(tipx,tipy,len,len*.57+1);
            c.fillRect(tipx+9*r,tipy-6*b,len*.43,1.53);
            c.fillRect(tipx+8*u,tipy+7*r,len*.81,1.52);
          }
        }
      }c.restore();
    }
    function player(s,t){
      const a=at(s.x,0);
      const rocking=sin(t*3.1)+.7*sin(t*5.2);
      const x=a.x,y=a.y+rocking*3.4-9;
      const width=a.sc*5.81*(1-.037*boost);
      const h=width*tex.boat.height/tex.boat.width;
      playerX=x;playerY=y;
      const wake=c.createRadialGradient(x,y,0,x,y,width*.91);
      wake.addColorStop(0,'#9dc9d6aa');wake.addColorStop(.42,'#85c5d665');wake.addColorStop(1,'#8bf7ff00');
      c.fillStyle=wake;c.fillRect(x-width,y-width,width*2,width*2);
      spray(x,y,t,s,width);
      c.save();c.translate(x,y);c.rotate(s.vx*.009+rocking*.031);
      c.drawImage(tex.boat,-width/2,-h,width,h*1.023);
      glow(0,-h*.967,14+11*Math.sin(t*5),2);
      for(let k of [-1,1])glow(k*width*.17,-h*.719,17+boost*7,0);
      if(blink>0)glow(0,-h*.8,51,0);
      c.restore();
      for(let i=0;i<68;i++){
        const [r,j,b,u]=drops[i],f=(r+s.odo*.076)%1;
        const px=x+(j-.5)*width*1.33-s.vx*f,py=y+width*(f*.86-b*.16);
        c.globalAlpha=1-f;
        c.fillStyle='#dcfaff';c.fillRect(px,py,u*10,2+4*r);
        if(i%3===0)c.drawImage(stars[1],px-21,py-11,42,22);
      }
      c.globalAlpha=1;
    }
    function burst(o,s,type){
      if(type==='gun'){
        blink=.09;
        bolts.push({life:.15,...o,side:s.shots%2?1:-1});
        return;
      }
      const bang=type==='blast'||type==='hit',a=at(o.x,o.z-s.z,1.4);
      if(type==='hit'){shake=15;red=.58;}
      else if(bang){shake=4.1;light=.21;}
      else hit=.18;
      const size=cap(a.sc*3,21,136);
      for(let i=0;i<(bang?44:26);i++){
        const n=Math.random()*tau,f=Math.random()*size*2.95;
        particles.push({x:a.x,y:a.y,vx:cos(n)*f,vy:sin(n)*f-size*.95,
          size:i<5?1.46*size:Math.random()*size*.28,age:0,life:.26+.55*Math.random(),type:bang?(i%3===1?1:0):3,heavy:i<5});
      }
    }
    function effects(dt,s){
      for(const p of particles){
        const f=p.age/p.life;
        p.age+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=220*dt;
        c.globalAlpha=cap((1-f)*(p.heavy?.81:1.4));
        let d=p.size*(1+.21*f);
        if(p.heavy){
          c.fillStyle='#372624ac';circle(p.x,p.y,d*.56,'#2318158a');
          glow(p.x,p.y,d,p.type);
        }else{
          seg(p.x,p.y,p.x-p.vx*.046,p.y-p.vy*.046,1+d*.14,p.type===0?'#ffb54b':'#dffffb');
          glow(p.x,p.y,d,p.type);
        }
      }
      c.globalAlpha=1;
      for(const b of bolts){
        const u=M+b.x,v=b.y;
        const f=cap(1-b.life/.15),x=playerX+b.side*36,y=playerY-106;
        const n=cap(f*2.35+.4),m=cap(f*2.45);
        if(m<1){
          seg(x+(u-x)*m,y+(v-y)*m,x+(u-x)*n,y+(v-y)*n,4,'#ff832d90');
          seg(x+(u-x)*m,y+(v-y)*m,x+(u-x)*n,y+(v-y)*n,1.8,'#fff3bc');
        }
        if(f>.18&&(b.solid||v>horizon+26)){
          c.globalAlpha=cap((1-f)*1.3);
          glow(u,v,b.solid?29:13,b.solid?0:1);
          for(let i=-2;i<=2;i++){
            const h=(22-5*abs(i))*f;
            seg(u+i*h*.32,v-h*.35,u+i*h*.48,v-h,1.85,b.solid?'#ffd68f':'#dcfbff');
          }
          c.globalAlpha=1;
        }
        b.life-=dt;
      }
      particles=particles.filter(p=>p.age<p.life);
      bolts=bolts.filter(p=>p.life>0);
    }
    function draw(model,t,dt){
      fit();const s=model.s;
      s.focal=F;s.limit=M-32;s.steady=reduce;
      const distance=s.toGo-s.z,final=s.route===2||s.leg!=='port';
      boost+=(Number(s.using)-boost)*Math.min(1,dt*5);
      const view=Voyage.camera(s);
      roll=view.roll;horizon=view.h;cam=view.cam;
      c.save();c.translate(M,H/2);c.rotate(roll);c.translate(-M,-H/2);
      env(s,t);
      projected.length=0;
      const add=(z,type,a)=>{if(z>-12 && z<255)projected.push({z,type,a});};
      if(final)add(distance,'gate');
      for(let j=1;j*28<s.toGo;j++)add(j*28-s.z,'float');
      if(s.route)for(let j=0;j*44<s.toGo;j++)add(21+j*44-s.z,"shoal",j);
      else if(!final)for(let j=0;j<4;j++)add(48+100*j-s.z,'portal');
      for(const o of s.objects)if(o.health>0 && o.z-s.z<146)add(o.z-s.z,'hazard',o);
      projected.sort((a,b)=>b.z-a.z);
      for(const v of projected){
        if(v.type==='float'){beacon(-13,v.z,2,t);beacon(13,v.z,3,t);}
        else if(v.type==='portal')portal(v.z);
        else if(v.type==='gate')gate(s,v.z,t);
        else if(v.type==='shoal')shorePiece(s,v.z,v.a,t);
        else if(v.a.type==='cutter')raider(v.a,v.z,s.clock);
        else if(v.a.type==='prize'||v.a.type==='signal')shipment(v.a,v.z,t);
        else obstacle(v.a,v.z,s.clock);
      }
      player(s,t);c.restore();effects(dt,s);
      sheet(t,s.route?0:1);
      if(s.route===2&&!reduce){
        c.fillStyle='#ceeaffb3';
        for(const [x,y,r,j] of drops){
          const a=((x+t*(.034+r*.05)+sin(t*.24)*.06)%1)*W,b=((y+t*(.08+j*.24))%1)*H;
          c.fillRect(a,b,1.5+2*r,1+2*r);
        }
      }
      shake*=Math.exp(-dt*7);red-=dt;hit-=dt;light-=dt;blink-=dt;
      if(red>0||hit>0||light>0){
        c.globalAlpha=cap(Math.max(red,hit,light)*.72);c.fillStyle=red>0?'#da351f':hit>0?'#3effd0':'#ffa230';c.fillRect(0,0,W,H);
        c.globalAlpha=1;
      }
      Sight.draw(c,M+s.ax,s.ay-s.kick,cap(640/canvas.clientHeight,.97,2.1),s.kick*.65+s.heat*3,s.confirm);
    }
    function clear(){particles=[];bolts=[];shake=red=hit=light=blink=boost=0;}
    return {draw,cut,burst,clear,fit};
  }
  return {engine,preload};
})();
