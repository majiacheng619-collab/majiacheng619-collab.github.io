'use strict';
// Optical centre stays pinned. Only the spread marks and hit confirmation animate.
const Sight=(()=>{
 function draw(c,x,y,scale,bloom=0,confirm=0,progress=0){
   c.save();c.translate(x,y);c.scale(scale,scale);
   c.lineCap='round';c.lineJoin='round';
   const gap=6+Math.min(8,bloom);
   c.beginPath();
   for(let i=0;i<4;i++){c.moveTo(gap,0);c.lineTo(gap+7,0);c.rotate(Math.PI/2);}
   c.strokeStyle='#021016d6';c.lineWidth=3.75;c.stroke();
   c.strokeStyle='#effffb';c.lineWidth=1.42;c.stroke();
   c.beginPath();c.arc(0,0,2.1,0,2*Math.PI);c.fillStyle='#f74916';c.fill();c.strokeStyle='#fff7d5';c.lineWidth=.95;c.stroke();
   if(confirm>0){
     c.rotate(Math.PI/4);c.beginPath();
     for(let i=0;i<4;i++){c.moveTo(6,0);c.lineTo(12,0);c.rotate(Math.PI/2);}
     c.strokeStyle='#ffad4e';c.lineWidth=2.4;c.stroke();
   }else if(progress>0){
     c.beginPath();c.arc(0,0,19,-Math.PI/2,-Math.PI/2+Math.PI*2*progress);
     c.strokeStyle='#ffca75';c.lineWidth=2.2;c.stroke();
   }
   c.restore();
 }
 return {draw};
})();
