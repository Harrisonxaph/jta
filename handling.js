const {abs,sign,min,max,exp,ceil,sin,cos}=Math

// Integrate the tyres and steering at most 1/120 s at a time. Return the
// mean velocity over the frame for the world's separate collision checks.
export function handle(dt,model,power,throttle,steer,handbrake,v,turn,slide,heading,suspension=0){
 const count=max(1,ceil(dt*120-1e-8)),step=dt/count
 let dx=0,dz=0,yaw=0
 const grip=model.grip*(suspension===1?1.15:suspension===2?.88:1)
 const brake=throttle*v<0
 const limit=(model.maxSpeed||31)+(power>1.45?10:0)
 // Give the thumb fine control near neutral, with full lock at the rim.
 const target=steer*(.64+.36*abs(steer))
 for(let i=0;i<count;i++){
  const previous=v
  const force=throttle*v<0?22:throttle<0?8:model.power*power
  v+=force*throttle*step
  v*=exp(-step*((handbrake?1.32:throttle?.11:.75)+abs(v)*.011))
  // Let a boosted car coast back to its ordinary top speed.
  v=max(-10,min(max(limit,previous-7*step),v))
  // Return to centre faster than turn-in, including a change of direction.
  const rate=turn*target<0||abs(target)<abs(turn)?15:9
  turn+=(target-turn)*(1-exp(-rate*step))
  yaw=model.steer*turn*sign(v)*min(abs(v)*.46,2.36)/(1+abs(v)*.035)*(handbrake?1.52:1)
  heading+=yaw*step
  slide=(slide+v*yaw*step)*exp(-step*(handbrake?2:grip))
  dx+=-sin(heading)*v+cos(heading)*slide
  dz+=-cos(heading)*v-sin(heading)*slide
 }
 return {v,turn,slide,heading,brake,yaw,dx:dx/count,dz:dz/count}
}
