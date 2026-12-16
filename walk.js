window.walking=false
const feet=new T.Vector3(),held=new Set(),walkCam=new T.PerspectiveCamera(76,1,1,9500)
let flight=null
let yaw=0,pitch=0,story=0,lastFrame=0,walkWorld,rooms3=[],limits=[],streetParts,activeTour,phase=0
const walkNames=['Ground floor','First floor','Second floor','Roof terrace']
function batch(root){
 root.updateMatrixWorld(true)
 const batches=new Map(),out=new T.Group(),inverse=root.matrixWorld.clone().invert()
 root.traverseVisible(o=>{
  if(o===root||!o.isMesh&&!o.isSprite&&!o.isLine)return
  let transform=new T.Matrix4().multiplyMatrices(inverse,o.matrixWorld)
  if(o.isLine||o.isInstancedMesh||o.isSprite||o.material.transparent){
   let copy=o.clone();transform.decompose(copy.position,copy.quaternion,copy.scale);out.add(copy);return
  }
  let id=o.geometry.uuid+o.material.uuid
  if(!batches.has(id))batches.set(id,{o,list:[]})
  batches.get(id).list.push(transform)
 })
 for(let {o,list} of batches.values()){
  let mesh=new T.InstancedMesh(o.geometry,o.material,list.length)
  list.forEach((m,i)=>mesh.setMatrixAt(i,m))
  mesh.castShadow=o.castShadow;mesh.receiveShadow=true;out.add(mesh)
 }
 return out
}
function prepareWalk(){
 const previous=level,prevParent=parent,oldTitle=document.title
 const grain=texture(c=>{
  c.fillStyle='#fff';c.fillRect(0,0,512,512)
  for(let i=0;i<2200;i++){
   let x=rand()*512,y=rand()*512
   c.strokeStyle='rgba(91,54,28,'+rand()*.16+')';c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+48,y+rand()*6,x+rand()*220,y);c.stroke()
  }
 })
 const finishes=new Map()
 function finish(o){
  if(!o.material||o.material.transparent)return
  const original=o.material
  if(!finishes.has(original)){
   const m=original.clone()
   m.map=[oak,tan,'#d4ae87','#dfbc97','#d9b48e','#d0aa85'].some(k=>mats[k]===original)?grain:roughPlaster
   finishes.set(original,m)
  }
  o.material=finishes.get(original)
 }
 walkWorld=new T.Scene();walkWorld.fog=new T.FogExp2(0xe2dcd2,.00034)
 const sunlight=new T.DirectionalLight(0xffedce,1.7)
 sunlight.position.set(790,1600,880);sunlight.castShadow=true
 Object.assign(sunlight.shadow.camera,{left:-1350,right:1350,top:1350,bottom:-1350,far:3800})
 sunlight.shadow.mapSize.set(2048,2048);sunlight.shadow.normalBias=.55;sunlight.shadow.bias=-.00012
 walkWorld.add(sunlight,new T.HemisphereLight(0xfff8ec,0xcebcad,1.86))
 const env=shell.clone()
 env.visible=true
 env.traverse(o=>{if(o.isGroup)o.visible=true;if(o.userData.openGate||o.userData.groundSkin)o.visible=false})
 // Keep the upper exterior while walking at street height.
 for(let o of env.children)if(o.userData.core&&o.position.y<150)o.visible=false
 const surround=new T.Group(),skin=new T.Group()
 for(let o of [...env.children]){
  if(o.isGroup&&o.children.length>0&&!o.children.some(c=>c.userData.groundSkin)||o.position.y<0&&!o.userData.core||o.isMesh&&o.position.y<60&&o.scale.y<140)surround.add(o)
  else skin.add(o)
 }
 // Steps and open gate leaves
 parent=surround
 for(let [x,z] of [[-202,470],[485,128]]){
  let side=x>0
  block(x,49,z,side?76:5,138,side?5:103,ink)
  for(let k=0;k<16;k++)block(x+(side?0:3),-11+k*8,z,side?69:3,6,side?3:96,bronze)
 }
 walkWorld.add(batch(surround));streetParts=batch(skin);walkWorld.add(streetParts)
 for(let n=0;n<4;n++){
  build(n)
  const model=new T.Group(),walls=[]
  for(let src of [base,upper,furn]){
   let copy=src.clone();copy.visible=true;model.add(copy)
   for(let o of [...copy.children]){
    if(o.userData.stair){
     if(n===3)copy.remove(o)
     continue
    }
    // Replace each slab and clip the floorboards to the stair opening.
    if(n>0&&src===base){
     let {x,z}=o.position,w=o.scale.x
     if(w===740&&o.scale.y===13){copy.remove(o);continue}
     if(o.scale.y===.6&&z>=132&&z<337&&x+w/2>455&&x-w/2<641){
      copy.remove(o)
      for(let [l,h] of [[x-w/2,455],[641,x+w/2]])if(h>l){
       let piece=o.clone();piece.scale.x=h-l;piece.position.x=(h+l)/2;finish(piece);copy.add(piece)
      }
      continue
     }
    }
    finish(o)
    const {x,y,z}=o.position
    if(src===upper||y+o.scale.y/2<14||y-o.scale.y/2>116)continue
    const bounds=new T.Box3().setFromObject(o)
    if(bounds.max.y<15||bounds.min.y>114)continue
    walls.push([bounds.min.x-537,bounds.max.x-537,bounds.min.z-432,bounds.max.z-432])
   }
  }
  parent=model
  function openSlab(y,h){
   for(let [l,t,r,b] of [[167,114,455,750],[641,114,907,750],[455,114,641,132],[455,337,641,750]])
    block((l+r)/2,y,(t+b)/2,r-l,h,b-t,ivory)
  }
  if(n)openSlab(-6.5,13)
  if(n<3){
   openSlab(191,5)
   if(n)block(923,191,270,36,5,310,ivory)
  }else{
   block(308,191,432,284,5,636,ivory);block(548,191,275,200,5,322,ivory)
  }
  if(n>0)block(547,23,337,40,46,3,ink)
  if(n===3)block(491,23,337,75,46,3,ink)
  for(let [x,z] of [[300,218],[547,383],[306,556],[784,577],[784,238],[548,571]]){
   if(n===3&&(x>650||x>450&&z>435))continue
   block(x,186,z,36,3,36,ink);block(x,184,z,32,2,32,lit)
  }
  for(let o of base.children){
   let {x,y,z}=o.position,{x:w,y:h,z:d}=o.scale
   if(h===64&&o.material===mats[wall])block(x,4,z,w+1,7,d+1,'#846955')
  }
  if(n===0){
   block(378,168,742,44,42,16,wall)
   for(let x of [357,399])block(x,75,742,3,150,18,oak)
   block(378,149,742,44,4,18,oak)
   block(398,74,722,4,147,38,woodM)
  }
  // Timber window sills and soft linen panels on the room side.
  for(let o of base.children){
   if(o.material!==mats['#a4cccb'])continue
   const {x,z}=o.position,w=o.scale.x
   if(z>725&&w>65){
    block(x,41,z-9,w+10,3,17,oak)
    block(x,166,z-14,w+36,2,2,ink)
    for(let sign of [-1,1])for(let i=0;i<7;i++){
     block(x+sign*(w/2+13-i*4),90,z-15-Math.sin(i*2)*2,4.5,148,3,i%2?'#cebeaa':'#e0d3be')
    }
   }
  }
  const room=batch(model);
  for(let [x,z] of [[299,224],[330,552],[752,570],[574,365]]){
   if(n===3&&x>650)continue
   let light=new T.PointLight(0xffe1b7,5400,272,2);light.position.set(x,161,z);room.add(light)
  }
  room.position.set(-537,n*202,-432);rooms3.push(room);limits.push(walls);walkWorld.add(room)
 }
 parent=prevParent;build(previous);document.title=oldTitle
}
function jump(n){
 flight=null
 held.clear()
 story=Math.max(0,n)
 if(n===-2){feet.set(-45,0,-50);yaw=0;pitch=.19}
 else if(n===-1){feet.set(-157,0,835);yaw=0;pitch=.035}
 else if(n===0){feet.set(-155,0,120);yaw=.78;pitch=-.1}
 else{feet.set(n===3?49:8,0,-55);yaw=Math.PI;pitch=-.11}
 lastFrame=0;syncFloor()
}
function syncFloor(){
 rooms3.forEach(g=>g.visible=true)
 streetParts.visible=false
 r.shadowMap.needsUpdate=true;update()
}
function startWalk(){
 if(!walkWorld)prepareWalk()
 window.walking=true;document.body.classList.add('walking');held.clear()
 r.shadowMap.autoUpdate=false
 jump(-1)
}
function endWalk(){
 window.walking=false;held.clear();document.body.classList.remove('walking')
 r.shadowMap.autoUpdate=true;lastFrame=0;update()
}
$('walk').onclick=startWalk
bind('tourFloor',i=>i===6?endWalk():jump(i===5?-2:i-1))
function allowed(x,z){
 if(story===0){
  const yard=x>=-352&&x<=517&&z>=-294&&z<=506
  const west=x>=-2115&&x<=832&&z>=565&&z<=973
  const north=z>=-2100&&z<=832&&x>=565&&x<=973
  const corner=x>=832&&z>=832&&Math.hypot(x-832,z-832)<=141
  const branch=x>=962&&x<=2280&&z>=-751&&z<=-437
  const lane=west||north||corner||branch
  const gate=(x>-188&&x<-111&&z>490&&z<579)||(z>65&&z<113&&x>490&&x<580)
  if(!(yard||lane||gate))return false
  if((x>530&&x<581&&z>167&&z<370)||(z>517&&z<576&&((x>-18&&x<187)||(x>290&&x<498))))return false
  if(x>430&&x<540&&z>115&&z<148)return false
  if(z>318&&z<380&&Math.abs(x)>294&&Math.abs(x)<351)return false
 }else{
  if(x< -354||z< -302||z>342||x>413)return false
  if(story!==3&&z>315&&(x< -78||x>103))return false
  if(story===3&&z>307)return false
 }
 if(x> -83&&x<105&&z< -95){
  if(x< -72||x>94||z< -290)return false
  if(z< -240)return flight!==null
  if(x> -20&&x<41)return false
  if(flight===null&&((x<0&&story===3)||(x>0&&story===0)))return false
  return true
 }
 if(flight!==null&&z< -95)return false
 if(z>=-95&&z< -84&&x> -20&&x<41)return false
 if(flight===null&&story===3&&z>=-95&&z< -84&&x> -84&&x<=-20)return false
 return !limits[story].some(([l,h,t,b])=>x>l-9&&x<h+9&&z>t-9&&z<b+9)
}
function atStairs(){return feet.x> -87&&feet.x<109&&feet.z> -111&&feet.z< -15}
// Latch the lower floor at the entry. Both runs share the same landing.
function walkStep(x,z){
 if(!allowed(x,z))return
 if(flight===null&&z< -95&&x>=-72&&x<=94){
  flight=x<0?story:story-1
 }else if(flight!==null&&z>=-95){
  story=flight+(x>0?1:0)
  flight=null
 }
 feet.x=x;feet.z=z
}
function stairHeight(){
 const distance=Math.min(1,(-95-feet.z)/133)
 return flight*202+101*(feet.x<0?distance:2-distance)
}
function lookWalk(dx,dy){
 yaw-=dx*.004;pitch=Math.max(-1.35,Math.min(1.35,pitch-dy*.004));update()
}
const walkKeys=['KeyW','KeyA','KeyS','KeyD','ArrowLeft','ArrowRight','ArrowUp','ArrowDown','ShiftLeft','ShiftRight','Escape']
addEventListener('keydown',e=>{
 if(!window.walking||!walkKeys.includes(e.code)||e.metaKey||e.ctrlKey||e.altKey)return
 e.preventDefault()
 if(e.code==='Escape')return endWalk()
 held.add(e.code);update()
})
addEventListener('keyup',e=>held.delete(e.code))
addEventListener('blur',()=>held.clear())
for(let btn of $('pad').children){
 btn.onpointerdown=e=>{btn.setPointerCapture(e.pointerId);held.add(btn.dataset.key);update()}
 btn.onlostpointercapture=()=>held.delete(btn.dataset.key)
}
function walkFrame(){
 const now=performance.now(),dt=lastFrame?Math.min(.08,(now-lastFrame)/1000):.016
 lastFrame=now
 let forward=Number(held.has('KeyW'))-Number(held.has('KeyS')),right=Number(held.has('KeyD'))-Number(held.has('KeyA'))
 yaw+=dt*1.7*(held.has('ArrowLeft')-held.has('ArrowRight'))
 pitch=Math.max(-1.35,Math.min(1.35,pitch+dt*(held.has('ArrowUp')-held.has('ArrowDown'))))
 let step=dt*(held.has('ShiftLeft')||held.has('ShiftRight')?194:102)/Math.max(1,Math.hypot(forward,right))
 let dx=step*(Math.cos(yaw)*right-Math.sin(yaw)*forward),dz=step*(-Math.cos(yaw)*forward-Math.sin(yaw)*right)
 for(let i=0;i<5;i++){
  walkStep(feet.x+dx/5,feet.z)
  walkStep(feet.x,feet.z+dz/5)
 }
 phase+=Math.hypot(dx,dz)*.095
 let {x,z}=feet,streetView=story===0&&(z>525||x>535)
 let floorY=story*202
 const skinVisible=story===0&&flight===null&&(z>320||x>395)
 if(streetParts.visible!==skinVisible){streetParts.visible=skinVisible;r.shadowMap.needsUpdate=true}
 if(flight!==null)floorY=stairHeight()
 else if(!story)floorY=-21*Math.min(1,Math.max(0,(z-323)/80,(x-362)/80))
 walkCam.position.set(x,floorY+112+Math.sin(phase)*.85,z)
 walkCam.rotation.set(pitch,yaw,0,'YXZ')
 walkCam.aspect=innerWidth/innerHeight;walkCam.updateProjectionMatrix()
 let label=streetView?'Front gate · Home   /   Side gate · Stairs':walkNames[story]
 if(streetView){
  if(x< -2070||z< -2050||x>2230)label='End of modeled lane · Turn around or select Street'
  else if(x>980)label='East lane · Return west to the junction'
  else if(z< -768)label='North lane · Return south to the house'
  else if(z< -410)label='Junction · North ahead, east to the right when facing north'
  else if(x< -425)label='West lane · Return east to the house'
  else if(x>550&&z>540)label='Corner · North to the junction · West past the front gate'
 }
 if(flight!==null){
  label=z< -240?'Half landing · Cross to the other flight and turn back':walkNames[flight]+' ↔ '+walkNames[flight+1]+' · Walk along the steps'
 }else if(atStairs())label+=story===0?' · Walk up the left flight':story===3?' · Walk down the right flight':' · Facing stairs · Left up · Right down'
 else if(!story&&z>310&&!streetView)label='Courtyard · Front door ahead'
 if(activeTour!==label){activeTour=label;$('where').textContent=label;mark('tourFloor',streetView?0:story+1)}
 r.render(walkWorld,walkCam)
 if(held.size)update()
}
