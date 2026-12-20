export function pedestrians({batch,S,group,box,cyl,white,dark,colors,P,car}){
 const crowd=[]
 function walker(x,z,horizontal,range,offset,rival,weapon=0){
  const n=crowd.length,root=group(S,x,0,z),body=group(root,0,.91,0)
  const skin=[0xb86c43,0xf4bc8b,0x844932,0xe29d6b][n%4],shirt=weapon===3?0x173b68:rival||colors[n%6],limbs=[]
  box(body,shirt,0,.24,0,.48,.61,.29)
  box(body,skin,0,.76,0,.344,.4,.35)
  box(body,n%2?dark:0x64371c,0,.955,-.03,.389,.15,.41)
  box(body,dark,0,.802,.18,.36,.078,.036)
  if(weapon===3){
   box(body,shirt,0,1.015,0,.42,.156,.45)
   box(body,dark,0,.944,.182,.46,.04,.26)
   box(body,0xffcf52,0,1.016,.232,.091,.102,.03)
   box(body,0xffcf52,.125,.373,.154,.101,.122,.025)
   box(body,dark,0,.057,0,.49,.094,.3)
   box(body,0xffcf52,0,.05,.158,.116,.072,.037)
  }else if(rival){
   box(body,shirt,0,1.022,0,.42,.14,.44)
   box(body,dark,0,.69,.17,.37,.15,.05)
   box(body,white,0,.32,.152,.32,.064,.02)
  }else if(n%3===0){
   cyl(body,0xffc951,0,1.05,0,.325,.075)
   cyl(body,0xf39530,0,1.13,0,.206,.115,.16,10)
   box(body,white,0,.29,0,.492,.087,.302)
  }else if(n%3===1){
   box(body,shirt,0,1.01,0,.398,.125,.41)
   box(body,shirt,0,.963,.205,.41,.035,.23)
  }else{
   box(body,0x784520,0,.782,-.173,.37,.31,.11)
   box(body,0xea473d,0,.188,-.19,.41,.48,.18)
  }
  box(body,0x642e22,0,.673,.177,.084,.025,.02)
  batch?.(body,true)
  for(let i of [-1,1]){
   let leg=group(body,i*.126,-.035,0),arm=group(body,i*.31,.47,0)
   limbs.push(leg,arm)
   box(leg,0x254967,0,-.214,0,.209,.48,.244)
   box(leg,skin,0,-.603,0,.16,.34,.17)
   box(leg,white,0,-.796,.04,.205,.15,.326)
   box(arm,shirt,0,-.115,0,.154,.26,.218)
   box(arm,skin,0,-.413,0,.142,.368,.166)
   batch?.(arm,true);batch?.(leg,true)
  }
  crowd.push({weapon,rival,root,body,limbs,x,z,horizontal,range,t:offset,down:0,speed:1.04+(n%5)*.167})
  return crowd.at(-1)
 }
 for(let z of [-100,-50,0,50,100])for(let x of [0,50,100]){
  walker(x,z+(z===100?-7:7),true,6.6,x===0&&z===0?3.7:((x+z+200)*.173)%22)
  walker(x===100?94.6:x-5.64,z===100?81:z===-100?-81:z,false,19,(z+x+110)*.32)
  if(x!==100)walker(x+25,z+(z===100?-5.14:5.14),true,23,(z+125)*.51)
 }
 for(let x=150;x<=300;x+=50)for(let z=-150;z<150;z+=50){
  walker(x+25,z+5.25,true,22,(x+z)*.7)
  walker(x+5.22,z+25,false,21,x*.41)
  if(x>150)walker(x,z+7,true,6.25,(x-z)*.43)
 }
 for(let x=375;x<550;x+=50)for(let z=-150;z<150;z+=50)walker(x,z+5.4,true,17,x+z)
 for(const x of [38,87,189,233,260,315])walker(x,-223,true,18,x*.36)
 // Foot patrols and crew lookouts remain available after turf is claimed.
 for(const [x,z] of [[5.6,-19],[-5.75,42],[55.5,73],[155.6,27],[305.5,18],[405.5,72],[505.5,-71],[185,-222]]){
  walker(x,z,z===-222,6,6,0,3)
 }
 for(const [x,z,weapon] of [[-5.6,-34,1],[5.65,33,2],[55.5,23,1],[205.5,74,2],[355.5,-76,1],[455.5,26,2]]){
  const w=walker(x,z,false,5,5,weapon===1?0xc33256:0x8032ab,weapon)
  w.lookout=true
 }
 function knock(w,heading,force){
  if(w.down||w.defeated)return
  if(w.weapon)update.onDrop?.(w)
  w.down=2.8
  w.root.rotation.y=heading
  w.force=force
  for(const other of crowd){
   if(other.root.position.distanceTo(w.root.position)<13)other.panic=3
  }
 }
 function update(dt,player,drive,speed,wanted=false){
  update.officerDistance=Infinity
  const h=car.rotation.y,s=Math.sin(h),c=Math.cos(h)
  for(let w of crowd){
   const {root,body,limbs,x,z,horizontal,range}=w,p=root.position
   if(w.defeated){root.visible=false;continue}
   let dx=p.x-car.position.x,dz=p.z-car.position.z
   const near=Math.abs(c*dx-s*dz)<1.29&&Math.abs(s*dx+c*dz)<2.49
   if(near&&drive&&Math.abs(speed)>2&&!w.down){
    update.onCollision?.()
    knock(w,h+(speed>0?P:0),Math.min(5,Math.abs(speed)*.35))
   }
   if(w.down){
    w.down=Math.max(0,w.down-dt)
    const age=2.8-w.down,u=Math.min(1,age/.56),tilt=Math.min(u,w.down/.55)
    body.rotation.x=tilt*P/2
    body.position.y=.91-.7*tilt+3.8*u*(1-u)
    body.position.z=w.force*(1-(1-u)**2)*Math.min(1,w.down/.88)
    limbs.forEach((l,i)=>l.rotation.x=(i%2?-1.8:.35)*tilt)
    if(w.rival&&!w.lookout&&!w.down)w.defeated=true
    if(near&&w.down<.85)w.down=.85
   }else{
    // Officers pursue along their beat, then resume the same patrol.
    if(w.weapon===3&&wanted&&!drive&&p.distanceTo(player)<12&&!near){
     const delta=horizontal?player.x-p.x:player.z-p.z
     const travel=Math.sign(delta)*Math.min(Math.abs(delta),dt*3.8)
     const offset=Math.max(-range,Math.min(range,(horizontal?p.x-x:p.z-z)+travel))
     w.t=delta<0?range*3-offset:range+offset
     update.officerDistance=Math.min(update.officerDistance,p.distanceTo(player))
    }else if(!near||Math.abs(speed)>2)w.t+=dt*w.speed*(w.panic>0?2.6:1)
    else continue
    if(w.panic>0)w.panic-=dt
    const phase=w.t%(range*4),d=range-Math.abs(phase-2*range)
    if(!w.rival||w.lookout)p.set(x+(horizontal?d:0),.09,z+(horizontal?0:d))
    if(!w.rival||w.lookout)root.rotation.y=(horizontal?P/2:0)+(phase>range*2?P:0)
    body.position.y=.91+.037*Math.abs(Math.sin(w.t*4))
    limbs.forEach((l,i)=>l.rotation.x=Math.sin(w.t*4)*(i===0||i===3?.46:-.46))
   }
   root.visible=(p.x-player.x)**2+(p.z-player.z)**2<43**2
  }
 }
 return Object.assign(update,{crowd,knock,recruit:(x,z,color)=>walker(x,z,true,1,0,color)})
}
