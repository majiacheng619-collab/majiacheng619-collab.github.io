/* One time line for fingers, arrow keys, deck changes and resets.
   Read a pose at the browser's frame timestamp. A dropped frame cannot
   extend the turn or change the final angle. Angles are in radians. */
export function turntable(initial=2.19){
  let angle=initial, goal=initial, started=0, from=initial, duration=0, power=4;
  function hold(value){
    duration=0;
    angle=goal=value;
    return angle;
  }
  function move(value,time,ms=420,exponent=4){
    if(ms<=0 || Math.abs(value-angle)<.0001)return hold(value);
    goal=value;
    from=angle;
    started=time;
    duration=ms;
    power=exponent;
    return from;
  }
  function sample(time,reduce=false){
    if(!duration)return angle;
    if(reduce || time>=started+duration)return hold(goal);
    const t=Math.max(0,time-started)/duration;
    return angle=goal+(from-goal)*(1-t)**power;
  }
  function release(rate,time){
    // Integrate v(t) = v0 * (1 - t / 435ms)^2. Match the last finger
    // velocity at release, and come to rest without reversing direction.
    const speed=Math.max(-.008,Math.min(.008,rate));
    return move(angle+145*speed,time,435,3);
  }
  function nearest(value){
    const circle=2*Math.PI;
    return value+Math.round((angle-value)/circle)*circle;
  }
  return {hold,move,sample,release,nearest,get angle(){return angle;},
    get goal(){return goal;},get moving(){return duration>0;}};
}
