'use strict';
// Details share the static port batches. No hit boxes are added outside the navigable quay.
const Wharf=(()=>{
 const T=THREE,pi=Math.PI,c=Math.cos,s=Math.sin;
 const tire=new T.TorusGeometry(1,.228,8,22);
 const collar=new T.TorusGeometry(1,.12,6,20);
 const ring=new T.TorusGeometry(1,.2,7,21);
 const slice=new T.TorusGeometry(1,.21,7,4,.34);
 const rubber=0x252526,iron=0x373e3d,rust=0x6f4330,rope=0xa89c74,ivory=0xcec9b5;
 function sag(b,x,y,z,X,Y,Z,depth,width,color,material='cloth'){
  let last=[x,y,z];
  for(let i=1;i<=8;i++){
   const f=i/8,pt=[x+(X-x)*f,y+(Y-y)*f-depth*4*f*(1-f),z+(Z-z)*f];
   b.L(...last,...pt,width,color,material);last=pt;
  }
 }
 function dressing(b,a,z,side,j){
  const {B,D,L,part}=b;
  // Rubber fenders suspended from chains. The treads sit below the roller doors.
  const height=.98+.11*s(a),p=z-7.84,sz=.6+.033*c(a*7);
  part(tire,a,height,p,sz,sz,sz,rubber,'rubber',[.09,-.073,.1]);
  part(collar,a,height,p+.093,sz*.879,sz*.879,sz*.69,0x1c1e1c,'rubber');
  for(const k of [-1,1]){
   L(a+.26*k,height+.37,p+.014,a+.48*k,2.37,p-.44,.033,iron);
   B(a+.48*k,2.4,p-.61,.2,.128,.32,rust,'rust');
  }
  // Ropes are led through a pair of bollards on the deck.
  D(a,2.43,z-9.5,.4,.1,iron);
  D(a,2.62,z-9.5,.226,.37,0x312a25,'rust');
  D(a,2.82,z-9.5,.294,.107,rust,'rust');
  for(let v=0;v<3;v++)part(collar,a,2.51+v*.058,z-9.5,.246,.246,.21,rope,'cloth',[pi/2,.05,.018*v]);
  if(j===1){
   for(let v=0;v<3;v++)part(collar,a+.85*side,2.462+.055*v,z-9.7,.49,.32,.21,rope,'cloth',[pi/2,0,.048*v]);
  }
 }
 function life(b,x,y,z,side){
  b.part(ring,x,y,z,.4,.4,.385,0xc43c17,'paint');
  for(let i=0;i<4;i++)b.part(slice,x,y,z,.403,.403,.393,ivory,'paint',[0,0,i*pi*.5+.58]);
  b.L(x-.44,y,z-.24,x+.44,y,z-.24,.056,iron);
  b.L(x,y-.86,z-.239,x,y+.58,z-.239,.053,iron);
  sag(b,x-.349,y+.26,z,x+.342,y+.257,z,.787,.016,rope);
 }
 function hanging(b,x,z,port){
  const {B,D,L}=b;
  const hand=port%2?-1:1;
  for(let k of [-1,1]){
   for(let j=0;j<3;j++)dressing(b,x+k*(4.88+j*6.52),z,k,j);
   life(b,x+9.04*k,3.398,z-8.63,k);
   // Sheltered pipe runs, loading lamps, storm runoff and an enamel pier number.
   B(x+5.66*k,4.13,z-10.787,.13,3.53,.163,0xb79960,'rust');
   for(let i=0;i<7;i++)B(x+5.66*k,2.812+i*.43,z-10.704,.146,.27,.019,iron,'rubber',[0,0,.09*k]);
   L(x+10.75*k,2.51,z-10.59,x+10.75*k,5.67,z-10.59,.089,0x606962);
   B(x+6.76*k,4.583,z-10.828,.76,1.12,.149,0x575f58,'paint');
   B(x+6.76*k,4.67,z-10.74,.56,.42,.057,iron,'rubber');
   B(x+6.76*k,4.716,z-10.692,.371,.124,.032,k===1?0x91d9b7:0xffbb4c,'glow');
   B(x+3.35*k,6.07,z-10.44,2.02,.11,.19,iron,'brushed');
   B(x+3.35*k,6.018,z-10.387,1.83,.061,.161,0xf8deab,'glow');
   B(x+3.17*k,2.62,z-10.76,1.54,.342,.044,0x615a4b,'rust');
   for(let j=0;j<2;j++){
    const a=x+k*(12.74+j*6.61);
    L(a,6.58,z-20.25,a,9.35,z-20.25,.051,0x373d3f);
    B(a,9.5,z-19.953,.49,.47,.57,0x303230,'rust');
    B(a,9.52,z-19.633,.39,.29,.099,0xffb960,'glow');
   }
   sag(b,x+k*11.85,7.89,z-20.15,x+k*26,9.72,z-11,.97,.053,0x171c1f,'rubber');
   sag(b,x+k*11.85,7.82,z-20.08,x+k*26,9.57,z-11,1.4,.038,0x151918,'rubber');
   // The coping dips just above the high-water stain, with fender strips at the corners.
   for(let j=0;j<13;j++){
    const a=x+k*(1+j*2.13);
    B(a,.697,z-8.182,1.99,.148+.08*s(j*66),.078,0x45544b,'wall');
    B(a,.531,z-8.19,2.12,.162+.09*s(j*43),.086,0x394239,'stone');
   }
  }
  const n=String(port+1).padStart(2,'0');
  B(x,4.9,z-10.703,2.96,.736,.035,0xffffff,Yard.label('PIER  '+n,'#465252','#d3c7a5'));
  B(x+5.61*hand,13.86,z-32,.106,6.41,.113,iron);
  L(x+4.59*hand,16.18,z-32,x+6.53*hand,16.18,z-32,.073,iron);
  D(x+5.61*hand,17.06,z-32,.116,.295,0xf32c21,'glow');
  for(let i=0;i<2;i++)sag(b,x+5.61*hand,15.18,z-32,x+(11+4*i)*hand,11.04,z-27,.47,.033,iron);
 }
 // A few variants of weathered layered stone. Displacement is evaluated on the original
 // direction so the coincident vertices of separate triangles remain watertight.
 const crags=Array.from({length:5},(_,seed)=>{
  const geo=new T.IcosahedronGeometry(1,seed===4?1:3),p=geo.attributes.position;
  for(let i=0;i<p.count;i++){
   const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
   const lift=y+.15*x-.096*z;
   const ledge=.044*Math.tanh(5.6*s(lift*13.77+seed));
   const n=.088*c(7.6*x+3.14*z+seed)*s(y*6.2)+.043*s(16.1*x+11*z)*s(y*13.7);
   const radius=1+ledge+n-.065*y;
   p.setXYZ(i,x*radius+.19*y,y*(1+n)-.105*x+.041*s(11*lift),z*(radius+n*.35));
  }
  geo.computeVertexNormals();return geo;
 });
 const tree=new T.IcosahedronGeometry(1,0);
 function pine(b,x,y,z,h,random){
  const sway=.09*h;
  b.L(x,y-1,z,x+sway,y+h*.93,z,.032*h,0x56463b);
  for(let i=0;i<17;i++){
   const f=i/17,a=2.4*i+random()*.48,d=h*(.134-.091*f),w=h*(.16-.103*f);
   b.part(tree,x+sway*(f*.69+.23)+c(a)*d*.7,y+h*(.26+f*.687),z+s(a)*d,
      w,w*(.45+random()*.31),w*.66,[0x354738,0x2d4433,0x20362b,0x3b4b35][i%4],'plain',[-.156,-a,.19]);
  }
 }
 return {hanging,crags,pine};
})();
