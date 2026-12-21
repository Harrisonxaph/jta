export function pedestrians({batch,S,group,box,cyl,white,dark,colors,P,car}){
 const crowd=[]
 function walker(x,z,horizontal,range,offset,rival,weapon=0,role=null){
  const n=crowd.length,root=group(S,x,0,z),body=group(root,0,.91,0)
  const skin=[0xb86c43,0xf4bc8b,0x844932,0xe29d6b][n%4],shirt=role==='tactical'?0x233143:weapon===3?0x173b68:rival||colors[n%6],limbs=[]
  if(role==='K9'){
   root.name='K9'
   box(body,0xb58044,0,-.38,0,.38,.44,.89,.09)
   box(body,dark,0,-.3,0,.41,.39,.54,.06)
   box(body,0xffbb27,0,-.3,.19,.422,.37,.085)
   box(body,0xb58044,0,-.08,.38,.38,.43,.43,.08)
   box(body,dark,0,-.13,.64,.27,.16,.2,.05)
   box(body,dark,0,-.22,-.58,.084,.1,.49).rotation.x=.5
   for(const i of [-1,1]){
    box(body,dark,i*.126,.157,.33,.103,.22,.13).rotation.z=-i*.16
    box(body,dark,i*.105,-.032,.595,.055,.055,.035)
    for(const j of [-1,1]){
     const leg=group(root,i*.125,.44,j*.3)
     box(leg,0xb58044,0,-.18,0,.125,.39,.127)
     box(leg,dark,0,-.38,.025,.13,.12,.18)
     batch?.(leg,true);limbs.push(leg)
    }
   }
   batch?.(body,true)
  }else{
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
    if(role==='tactical'){
     box(body,dark,0,.956,0,.47,.245,.47,.045)
     box(body,0x73bdef,0,.802,.2,.37,.122,.058)
     box(body,dark,0,.27,0,.535,.48,.36)
     for(const i of [-1,0,1])box(body,0x54617a,i*.155,.2,.202,.132,.14,.064)
     box(body,white,0,.41,.185,.34,.077,.025)
    }
   }else if(role==='hunter'){
    box(body,0x532a20,0,1.01,0,.415,.25,.45)
    box(body,0x532a20,0,.932,0,.683,.046,.64)
    box(body,0xffb629,0,.354,.16,.27,.14,.047)
    box(body,dark,0,.13,0,.53,.19,.32)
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
  }
  crowd.push({role,weapon,rival,root,body,limbs,x,z,horizontal,range,t:offset,down:0,speed:1.04+(n%5)*.167})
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
 // The north side of Timber Pass is a mountain trail, away from the grid.
 for(let x=575;x<850;x+=50)for(let z=-100;z<150;z+=50){
  if(x>700&&z< -50)continue
  walker(x,z+5.34,true,16,x+z)
 }
 for(let x=975;x<1350;x+=50)for(const z of [-100,0,100])walker(x,z+5.34,true,15,x+z)
 for(const x of [38,87,189,233,260,315])walker(x,-223,true,18,x*.36)
 // Foot patrols and crew lookouts remain available after turf is claimed.
 for(const [x,z] of [[5.6,-19],[-5.75,42],[55.5,73],[155.6,27],[305.5,18],[405.5,72],[505.5,-71],[605.5,33],[755.5,84],[185,-222]]){
  walker(x,z,z===-222,6,6,0,3)
 }
 for(const [x,z,weapon] of [[-5.6,-34,1],[5.65,33,2],[55.5,23,1],[205.5,74,2],[355.5,-76,1],[455.5,26,2],[655.5,-24,2],[805.5,116,1]]){
  const w=walker(x,z,false,5,5,weapon===1?0xc33256:0x8032ab,weapon)
  w.lookout=true
 }
 function knock(w,heading,force){
  if(w.down||w.defeated)return
  if(w.shield&&force<4){w.shield=false;w.stun=.35;return}
  if(w.weapon)update.onDrop?.(w)
  w.down=2.8
  update.onInjury?.(w)
  w.spin=Math.sin(heading*3+w.x)*Math.min(1,force*.29)
  w.joints=w.limbs.map((limb,i)=>({
   angle:limb.rotation.x,velocity:(i%2?-1:1)*force*(2.5+i*.4),
   roll:0,spin:(i<2?1:-1)*force*2
  }))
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
   if(w.transit>0){
    w.transit=Math.max(0,w.transit-dt)
    root.visible=false
    if(!w.transit&&p.distanceTo(player)<43)w.transit=1
    continue
   }
   if(w.defeated||w.inside){root.visible=false;continue}
   let dx=p.x-car.position.x,dz=p.z-car.position.z
   const near=Math.abs(c*dx-s*dz)<1.29&&Math.abs(s*dx+c*dz)<2.49
   if(near&&drive&&Math.abs(speed)>2&&!w.down){
    update.onCollision?.()
    knock(w,h+(speed>0?P:0),Math.min(5,Math.abs(speed)*.35))
   }
   if(w.down){
    w.down=Math.max(w.waiting?1:0,w.down-dt)
    const age=2.8-w.down,u=Math.min(1,age/.56),tilt=Math.min(u,w.down/.55)
    body.rotation.x=tilt*P/2
    const tumble=(w.spin||0)*tilt*Math.exp(-age*2.7)
    body.rotation.z=tumble*Math.sin(age*12)*1.65
    body.position.y=.91-.7*tilt+(1.6+Math.min(4,w.force))*u*(1-u)
    body.position.z=w.force*(1-(1-u)**2)*Math.min(1,w.down/.88)
    limbs.forEach((l,i)=>{
     const joint=w.joints?.[i]
     if(!joint)return
     const count=Math.ceil(dt*120),h=dt/count
     // Spring each joint toward its resting pose and damp it on impact.
     const drag=u>=1?13:4
     for(let k=0;k<count;k++){
      joint.velocity+=((i%2?-1.6:.4)-joint.angle)*52*h-joint.velocity*drag*h
      joint.spin-=joint.roll*46*h+joint.spin*drag*h
      joint.angle=Math.max(-2.2,Math.min(1.7,joint.angle+joint.velocity*h))
      joint.roll=Math.max(-.95,Math.min(.95,joint.roll+joint.spin*h))
     }
     l.rotation.x=joint.angle*Math.min(1,w.down/.55)
     l.rotation.z=joint.roll*Math.min(1,w.down/.55)
    })
    if((w.role||w.rival&&!w.lookout)&&!w.down)w.defeated=true
    if(near&&w.down<.85)w.down=.85
   }else if(!w.role){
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
 // Reuse the same bodies for successive pursuits. Retired actors remain
 // in the crowd but are excluded from targeting, collisions and animation.
 function deploy(role,x,z){
  let w=crowd.find(o=>o.role===role&&o.retired)
  if(!w)w=walker(x,z,false,0,0,role==='hunter'?0x9f3c20:role==='bandit'?0xbc2552:0,role==='K9'||role==='local'?0:role==='hunter'||role==='bandit'?1:3,role)
  Object.assign(w,{x,z,inside:false,retired:false,defeated:false,down:0,shield:role==='tactical',stun:0,t:0})
  w.root.name=role;w.root.visible=true;w.root.position.set(x,.09,z)
  w.body.rotation.x=0;w.body.position.set(0,.91,0)
  w.body.rotation.z=0;w.limbs.forEach(l=>l.rotation.x=l.rotation.z=0)
  return w
 }
 function retire(w){w.retired=w.defeated=true;w.root.visible=false}
 function chase(w,target,dt,blocked,stop=.85){
  if(w.down||w.defeated)return Infinity
  const p=w.root.position,x=target.x-p.x,z=target.z-p.z,d=Math.hypot(x,z)
  const a=Math.atan2(x,z),dog=w.role==='K9'
  w.root.rotation.y=a
  if((w.stun-=dt)>0){w.body.rotation.x=-.38;return Infinity}
  w.body.rotation.x=0
  const speed=dog?7.6:w.role==='tactical'?5.35:w.role==='hunter'?5:4.5
  const stride=Math.min(d-stop,dt*speed)
  if(stride>0){
   for(const offset of [0,.57,-.57,1.1,-1.1,1.56,-1.56]){
    const nx=p.x+Math.sin(a+offset)*stride,nz=p.z+Math.cos(a+offset)*stride
    if(blocked(nx,nz,.3))continue
    p.set(nx,.09,nz);w.root.rotation.y=a+offset;w.t+=stride
    break
   }
  }
  w.body.position.y=.91+.057*Math.abs(Math.sin(w.t*4))
  w.limbs.forEach((l,i)=>l.rotation.x=stride>0?Math.sin(w.t*4)*(i===0||i===3?.65:-.65):0)
  return d
 }
 function scatter(origin){
  for(const w of crowd){
   const p=w.root.position
   if(w.weapon||w.role||w.rival||w.down||w.inside||(p.x-origin.x)**2+(p.z-origin.z)**2>18**2)continue
   const offset=w.horizontal?p.x-w.x:p.z-w.z
   const away=w.horizontal?p.x-origin.x:p.z-origin.z
   w.t=away<0?3*w.range-offset:w.range+offset
   w.panic=3
  }
 }
 return Object.assign(update,{scatter,crowd,knock,deploy,retire,chase,recruit:(x,z,color)=>walker(x,z,true,1,0,color)})
}
