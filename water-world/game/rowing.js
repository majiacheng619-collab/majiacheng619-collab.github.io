'use strict';
// Separate, unsaved dock exercise. Motion uses the same seconds and sea units as Raid.
const Rowing=(()=>{
 const pi=Math.PI,tau=2*pi;
 const course=[[0,-67],[48,-137],[3,-207],[-54,-158],[-56,-71],[0,0]];
 function start(r){
  Object.assign(r,{dir:-pi/2,gunDir:-pi/2,x:0,y:0,vx:0,vy:0,seconds:0,
   operation:0,rocks:[],mines:[],enemies:[],loot:[],gates:[],row:{phase:0,force:0,n:0}});
 }
 function step(r,input,dt){
  const a=r.row;if(a.n>=course.length)return;
  const speed=Math.min(1,Math.hypot(input.x,input.y));
  if(speed>.03){
   const angle=Math.atan2(input.y,input.x)-r.dir;
   r.dir+=Math.max(-1.61*dt,Math.min(1.61*dt,Math.atan2(Math.sin(angle),Math.cos(angle))));
  }
  a.force+=(speed-a.force)*(1-Math.exp(-dt*5));
  a.phase=(a.phase+dt*3.44*(.51+.49*a.force))%tau;
  const pull=51*a.force*Math.max(0,Math.sin(a.phase)),drag=Math.exp(-dt*.98);
  r.vx=(r.vx+Math.cos(r.dir)*pull*dt)*drag;
  r.vy=(r.vy+Math.sin(r.dir)*pull*dt)*drag;
  r.seconds+=dt;
  for(let k of ['x','y']){
   r[k]+=r['v'+k]*dt;
   const min=k==='x'?-131:-268,max=k==='x'?131:68;
   if(r[k]<min||r[k]>max){r[k]=Math.max(min,Math.min(max,r[k]));r['v'+k]=0;}
  }
  const [x,y]=course[a.n];
  if(Math.hypot(r.x-x,r.y-y)<16){a.n++;if(a.n===course.length)a.force=0;}
 }
 function status(r){
  const q=course[r.row.n];
  if(!q)return '完成一圈　'+r.seconds.toFixed(1)+' 秒';
  const x=q[0]-r.x,y=q[1]-r.y,angle=Math.atan2(y,x);
  return '浮标 '+(r.row.n+1)+' / 6　'+'→↘↓↙←↖↑↗'[(Math.round(angle*4/pi)+8)%8]+' '+Math.round(Math.hypot(x,y)*.23)+' 米　'+r.seconds.toFixed(1)+' 秒';
 }
 return {start,step,status,course};
})();
if(typeof module!=='undefined')module.exports=Rowing;
