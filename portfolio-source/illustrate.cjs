// Render the two original landscapes with Canvas, offline at design time.
// Run with NODE_PATH and CHROME_PATH as in the browser tests.
const {chromium}=require('playwright'),fs=require('node:fs'),path=require('node:path');
function draw(day) {
 const canvas=document.createElement('canvas'),w=1800,h=1080;
 canvas.width=2700;canvas.height=1620;
 const c=canvas.getContext('2d');c.scale(1.5,1.5);
 let state=day?42141:11293;
 const r=()=>((state=(state*1664525+1013904223)>>>0)/4294967296);
 const tau=Math.PI*2,s=Math.sin,f=Math.cos;
 function colors(g,stops){stops.forEach((col,i)=>g.addColorStop(i/(stops.length-1),col));return g}
 const vert=(a,b,...stops)=>colors(c.createLinearGradient(0,a,0,b),stops);
 const glow=(x,y,a,...stops)=>colors(c.createRadialGradient(x,y,0,x,y,a),stops);
 function disc(x,y,rx,ry,col,t=0){c.fillStyle=col;c.beginPath();c.ellipse(x,y,rx,ry,t,0,tau);c.fill()}
 function rect(x,y,a,b,col){c.fillStyle=col;c.fillRect(x,y,a,b)}
 function path(d,col,line,width=1){const p=new Path2D(d);if(col){c.fillStyle=col;c.fill(p)}if(line){c.lineWidth=width;c.strokeStyle=line;c.stroke(p)}}
 function at(x,y,a,t,fn){c.save();c.translate(x,y);c.rotate(t);c.scale(a,a);fn();c.restore()}
 function noise(x){
  let v=0;
  for(let i=1;i<=256;i*=2)v+=(s(x*i*1.74+i*151)+.65*f(x*i*2.92+i*34))/i**.82;
  return v
 }
 function ridge(fn,col){
  c.fillStyle=col;c.beginPath();c.moveTo(-2,h);for(let x=0;x<w+5;x+=2)c.lineTo(x,fn(x));c.lineTo(w+2,h);c.fill()
 }
 if(!day){
  const mx=1292,my=367,sea=722;
  rect(0,0,w,h,vert(0,sea,'#050d24','#112763','#28518b','#766898','#f9aca0'));
  rect(0,0,w,h,glow(mx,my+210,810,'#ffd6a7ac','#b6b3f45a','#819bff22','#6d8dfa00'));
  for(let i=0;i<2450;i++){
   const a=r()*w,b=r()*610,z=r()**6*1.7+.22;
   c.globalAlpha=r()*.75*(1-b/760);disc(a,b,z,z,'#fcf3d8');
   if(z>1.6){disc(a,b,.52,z*4,'white');disc(a,b,z*4,.5,'white');disc(a,b,12,12,glow(a,b,12,'#fff8ca94','#d2f5ff00'))}
  }
  c.globalAlpha=1;
  for(const a of [620,310,204])disc(mx,my,a,a,glow(mx,my,a,'#ffebbc9e','#fff9e147','#ffc7a100'));
  disc(mx,my,128,128,vert(my-130,my+128,'#fffdea','#ffedcf','#ffc398'));
  c.save();c.clip();
  for(let i=0;i<700;i++)disc(mx+r()*270-135,my+r()*270-135,1+r()**4*30,r()*9,'#ffb89212');
  c.restore();
  for(let i=0;i<48;i++){
   const a=r()*w,b=r()*242+352,k=r()*200+12;
   c.globalAlpha=r()*.4;disc(a,b,k,1+r()**3*9,'#ffe0c3',-.045)
  }
  c.globalAlpha=1;
  for(let j=0;j<6;j++){
   const y=580+26*j;
   const ht=x=>y+(36+j*3)*noise(x/265+j*7)+52*f(x/185-.18*j)-Math.abs(x-mx)*.21-170*Math.exp(-(((x-1740)/242)**2))+.92*noise(x/11+j*15);
   const a=['#90779f','#645b90','#454e85','#283f71','#132d55','#081d39'][j];
   const b=['#ffb9aa','#f0a6a0','#9b85ba','#7074a5','#37507a','#1e355b'][j];
   ridge(ht,vert(y-106,y+25,a,b));
   if(j>2)for(let x=0;x<w;x+=2+r()*2){const k=r()*(j-1)**2*.87;path('M'+[x-2,ht(x)+6]+'l2,-'+(6+k)+' 2,'+(6+k)+'Z',a)}
  }
  rect(0,sea,w,h-sea,vert(sea,h,'#a4819f','#435a8c','#253963','#0c203e','#07162a'));
  rect(0,sea,w,h-sea,glow(mx,sea,420,'#ffd499','#ef989544','#df85b100'));
  for(let i=0;i<3400;i++){
   const y=r()**2*350,x=r()*w,k=1+r()*(6+y/5);
   c.globalAlpha=r()*.38;disc(x,sea+y,k,.35+r()*1.2,y<90?'#ffe7c5':'#739fce')
  }
  for(let i=0;i<540;i++){
   const y=r()**1.6*300,x=mx+(r()-r())*(45+y*.8);
   c.globalAlpha=r()*(1-y/330);disc(x,sea+y,1+r()*(10+y*.12),.6+r()*1.6,'#fff2c1')
  }
  c.globalAlpha=1;
  function pine(x,y,a){
   at(x,y,a,0,()=>{
    rect(-1,-100,2,105,'#08192e');
    for(let i=0;i<52;i++){
     const j=i%2?-1:1,top=2+i*1.72;
     path('M0 '+(top-101)+'l'+[j*(3+top*(.06+r()*.17)),4+top*.11]+'L0 '+(top-86)+'Z','#08192e')
    }
   })
  }
  for(const [a,b,k] of [[320,748,870],[1880,790,410],[520,893,640],[1800,994,497]]){
   const y=x=>b-50*(1-((x-a)/k)**2)+noise(x/120)*6;
   for(let x=a-k*.94;x<a+k*.94;x+=3+r()*8)pine(x,y(x)+8,Math.max(0,(1-((x-a)/k)**2))*(.23+r()**2*1.78));
   disc(a,b,k,36,'#08192e');disc(a,b-20,k*.86,32,'#08192e')
  }
  // A late crossing, two lanterns, and the broken reflection of the sail.
  at(1256,817,1.28,0,()=>{
   path('M-51 -10 Q-6 -1 56 -13 L39 -1 Q7 6 -36 1Z','#0c1b38');
   path('M-7 -4L-7 -115M-40 -11L-5 -106L42 -13',null,'#102747',1.4);
   path('M-5 -108Q13 -69 40 -23L-5 -15Z',vert(-110,-15,'#fff5c5','#d68764','#563957'),'#432c48',1);
   path('M-10 -91L-36 -20L-10 -17Z','#412f54');
   path('M-7 -114q-10 -5 -25 5l10 2 15 -3','#e87551');
   for(let i=0;i<28;i++)disc(4+r()*12,i*2+5,r()*35,.85,i%2?'#19213b92':'#f79d6744');
   disc(-23,-11,19,19,glow(-23,-11,19,'#ffce61','#fa6e2200'));disc(-23,-11,3,3,'#fffcbb')
  });
  for(let i=0;i<8;i++)at(950+i*32,401+s(i*.94)*31-i*7,.42+r()*.7,-.2+r()*.35,()=>path('M-15 -6Q-4 -5 0 0 Q7 -9 16 -8 Q7 -5 1 4Z','#212e54'));
  rect(0,0,w,h,colors(c.createLinearGradient(0,0,1200,0),['#040d1b99','#08172b85','#0c16382b','#09192d00']));
 } else {
  rect(0,0,w,h,vert(0,735,'#39accf','#79d8e9','#e2f6dc','#ffe6a9'));
  disc(475,287,470,470,glow(475,287,470,'#fffacd','#fffcc56e','#fffab700'));
  for(let j=0;j<19;j++){
   let x=r()*2000-150,y=r()*304+110,a=40+r()*125;
   for(let i=0;i<9;i++)disc(x+(r()-.5)*a*3,y-a*r()*.45,a*(.5+r()*.45),a*r()*.48,'#fffef0a1')
  }
  for(let j=0;j<3;j++)ridge(x=>400+j*86+118*s(x/210+j*16)+noise(x/370)*16,vert(260,694,...[['#69bba9','#d7edb7'],['#5daa80','#bbe58c'],['#6bba51','#b1e759']][j]));
  // White timber mill above the flower field.
  at(475,436,1.18,0,()=>{
   path('M-45 110L-26 -51L26 -51L45 110Z',vert(-30,100,'#ffdf9f','#fff9d6','#e2a251'));
   path('M-42 -37Q0 -120 42 -37Z','#c55533');
   for(const i of [-1,1])rect(i*17-6,24,12,23,'#563730');
   for(let j=0;j<4;j++)at(0,-44,1,j*Math.PI/2+.6,()=>{rect(-3,-126,6,125,'#704031');rect(0,-125,22,95,'#fff6c8');for(let a=0;a<5;a++)rect(0,-125+a*20,22,3,'#ded096')});
   disc(0,-44,11,11,'#994c2b')
  });
  for(let i=0;i<180;i++){
   let x=r()*w,y=600+73*s(x/150)-r()*85,a=13+r()*67;
   disc(x,y,a*.69,a,vert(y-a,y+a,'#bbdd55','#5d9e3f','#247355'))
  }
  ridge(x=>610+82*s(x/230+.46),vert(510,1080,'#c2e76c','#7cbe47','#368046'));
  for(let i=0;i<3400;i++){
   const x=r()*w,y=r()*527+560,a=(y-530)*.022*r()+.8;
   disc(x,y,a*.4,a,i%2?'#fcf89562':'#39894b6b',r()-.5);
   if(i%10===0)disc(x,y,a,a,['#fffcce','#ff993c','#ffe054'][i%3])
  }
  function petal(x,y,a,t,ink,mid,shadow){
   at(x,y,a,t,()=>{
    disc(0,0,32,57,vert(-55,47,ink,mid,shadow));
    disc(-13,-21,5,15,'#fffada67',.28)
   })
  }
  function friend(x,y,a,t,bud){
   at(x,y,a,t,()=>{
    disc(0,163,127,20,'#2e683d66');
    path('M0 155 Q-22 73 0 0',null,'#346929',25);
    for(const d of [-1,1])petal(d*52,135,1.17,d*1.16,'#d1e957','#7dbc36','#317637');
    if(!bud){
     for(let j=0;j<13;j++){let angle=tau*j/13;petal(s(angle)*100,-f(angle)*100,1,angle,'#fff594','#ffc21d','#df6115')}
    }else{
     for(const d of [-1,1])petal(d*42,-85,.96,d*.99,'#dbef4c','#6ec531','#268249');
    }
    disc(0,0,96,94,bud?'#287645':'#c66519');
    disc(0,-5,94,90,glow(-34,-52,160,...(bud?['#eaff9a','#a7e549','#46a746']:['#fff6a2','#ffcf46','#ed7a1c'])));
    for(const d of [-1,1]){
     disc(d*35,-5,10,15,'#402323');disc(d*35-3,-11,3.8,4,'#fff9db');
     disc(d*56,17,14,8,bud?'#fa9e68':'#ff8250');
    }
    path('M-16 13Q0 19 16 13Q13 35 0 35Q-13 36 -16 13Z','#532522');
    disc(0,29,9,5,'#ff9482');
    disc(-39,-59,19,8,'#fffdd27f',-.48)
   })
  }
  friend(397,710,1.62,-.13,false);friend(726,817,1.19,.13,true);
  for(let i=0;i<115;i++){
   const x=r()*w,y=1020+r()*106,a=40+85*r();
   petal(x,y,a/55,r()*2-1,'#a3d847','#459440','#194e37');
   if(i%5===0){
    for(let j=0;j<6;j++)disc(x+s(j*tau/6)*21,y-f(j*tau/6)*21,11,16,i%2?'#fff8d2':'#ff9649',j*tau/6);
    disc(x,y,13,13,'#ffbf1d')
   }
  }
 }
 const pixels=c.getImageData(0,0,canvas.width,canvas.height),d=pixels.data;
 for(let i=0;i<d.length;i+=4){const n=(r()+r()-1)*(day?4:6);for(let j=0;j<3;j++)d[i+j]+=n}
 c.putImageData(pixels,0,0);
 return canvas.toDataURL('image/webp',.85).split(',')[1];
}
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME_PATH,args:['--no-sandbox']});
 try{for(const [day,name] of [[false,'assets-overrides/lake.webp'],[true,'game-overrides/meadow.webp']]){
   const page=await b.newPage();
   fs.writeFileSync(path.join(__dirname,name),Buffer.from(await page.evaluate(draw,day),'base64'));
   await page.close()
 }}finally{await b.close()}
})();
