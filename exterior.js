let outside=false,spread=false
const site=new T.Scene(),eye=new T.PerspectiveCamera(32,1,2,18000),shell=new T.Group(),stack=new T.Group()
site.add(shell,stack,new T.HemisphereLight(0xfff7f2,0xb1a29c,1.65))
const key=new T.DirectionalLight(0xffebce,1.94)
key.position.set(700,1340,930);key.target.position.y=320;key.castShadow=true
Object.assign(key.shadow.camera,{left:-950,right:950,top:950,bottom:-950,far:3600})
key.shadow.mapSize.set(2048,2048);key.shadow.normalBias=.7;key.shadow.bias=-.00014
site.add(key,key.target)
const storeys=[]
for(let n=0;n<4;n++){
 build(n)
 let floor=new T.Group()
 for(let g of [base,furn]){let copy=g.clone();copy.position.set(-537,0,-432);floor.add(copy)}
 stack.add(floor);storeys.push(floor)
}
build(1)
const ivory='#f1ece4',ink='#25272a',stone='#bab3aa',bronze='#844625'
function texture(paint){
 let c=document.createElement('canvas');c.width=c.height=512;paint(c.getContext('2d'))
 let t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t
}
const timber=texture(c=>{
 for(let i=0;i<32;i++){
 let x=i*16;c.fillStyle=['#95502c','#a35a30','#97502b','#ab6436'][Math.floor(rand()*4)];c.fillRect(x,0,16,512)
 c.fillStyle='#4b2616';c.fillRect(x,0,2,512)
 c.fillStyle='#ffdb9966';c.fillRect(x+2,0,1,512)
 for(let k=0;k<100;k++){c.fillStyle=rand()<.5?'#38180016':'#ffdcc11a';c.fillRect(x+rand()*16,rand()*512,.8,rand()*120)}
 }
})
const drape=texture(c=>{
 let g=c.createLinearGradient(0,0,0,512)
 ;['#607183','#ae9282','#ffe3b8','#ffcb8a','#90684c'].forEach((v,i)=>g.addColorStop(i/4,v))
 c.fillStyle=g;c.fillRect(0,0,512,512)
 for(let x=0;x<512;x++){c.fillStyle='rgba(52,32,22,'+(.13+.09*Math.sin(x*.21)+.04*Math.sin(x*.49))+')';c.fillRect(x,0,1,512)}
 for(let i=0;i<90;i++){c.fillStyle='#35281826';c.beginPath();c.ellipse(rand()*512,515-rand()*60,8,24,rand()*3,0,7);c.fill()}
})
const glow=texture(c=>{let g=c.createRadialGradient(256,256,0,256,256,256);g.addColorStop(0,'#fff6c9');g.addColorStop(.25,'#ffaf5066');g.addColorStop(1,'#ff8a2000');c.fillStyle=g;c.fillRect(0,0,512,512)})
const woodM=new T.MeshStandardMaterial({map:timber}),curtain=new T.MeshBasicMaterial({map:drape}),lit=new T.MeshBasicMaterial({color:0xffe7ac}),glassM=new T.MeshPhysicalMaterial({color:0x63838a,transparent:true,opacity:.38,roughness:.12,depthWrite:false})
let parent=shell
function block(x,y,z,w,h,d,c){
 let mat=typeof c==='string'?(mats[c]??=new T.MeshStandardMaterial({color:c})):c
 let m=new T.Mesh(cube,mat);m.position.set(x,y,z);m.scale.set(w,h,d);m.receiveShadow=true;m.castShadow=mat!==glassM&&mat!==lit;parent.add(m);return m
}
function halo(x,y,z,w,h,opacity=.6){
 let m=new T.Sprite(new T.SpriteMaterial({map:glow,transparent:true,opacity,depthWrite:false,blending:T.AdditiveBlending}));m.position.set(x,y,z);m.scale.set(w,h,1);parent.add(m)
}
function led(x,y,z,w){
 block(x,y,z,w,1.7,2,lit)
 for(let i=0;i<w;i+=15)halo(x-w/2+i+7,y-3,z+2,93,52,.2)
}
function windowBay(x,y,z,w,h,trim=true,count=3){
 if(trim)block(x,y,z,w+24,h+24,11,ivory)
 block(x,y,z+6,w,h,7,'#18191b')
 block(x,y,z+10,w-10,h-10,1,curtain)
 for(let i=1;i<count;i++)block(x-w/2+i*w/count,y,z+12,4,h,4,ink)
 if(trim)block(x,y-h/2-9,z+6,w+25,3,12,ivory)
}
function rail(x,y,z,w,depth){
 block(x,y+32,z,w,62,2,glassM);block(x,y+64,z,w,2.5,3,ink)
 for(let i=0;i<=3;i++)block(x+w*(i/3-.5),y+32,z,1.5,64,2,ink)
 for(let sign of [-1,1]){block(x+sign*w/2,y+32,z-depth/2,2,62,depth,glassM);block(x+sign*w/2,y+64,z-depth/2,3,2,depth,ink)}
}
function planter(x,y,z,k=1){
 const pot=new T.Mesh(new T.CylinderGeometry(15*k,11*k,24*k,24),mats[ivory]);pot.position.set(x,y+12*k,z);parent.add(pot)
 let leaves=new T.InstancedMesh(sphere,new T.MeshStandardMaterial(),36),dummy=new T.Object3D()
 for(let i=0;i<36;i++){let t=i*2.4,s=rand(),l=14+rand()*14;dummy.position.set(x+Math.cos(t)*s*14*k,y+(53-s*19)*k,z+Math.sin(t)*s*14*k);dummy.rotation.set(Math.sin(t)*s*1.3,t*.03,-Math.cos(t)*s*1.3);dummy.scale.set(4*k,l*k,3*k);dummy.updateMatrix();leaves.setMatrixAt(i,dummy.matrix);leaves.setColorAt(i,new T.Color(['#424f20','#65752d','#97a63b','#273f24'][i%4]))}
 leaves.castShadow=true;parent.add(leaves)
}
function balconyFace(x,y,z,w,d){
 block(x,y-7,z+d/2,w,14,d,ivory);block(x,y-1,z+d,w+4,3,5,ivory)
 rail(x,y,z+d-3,w-8,d-3)
 for(let s of [-1,1]){let u=x+s*w*.25;block(u,y-15,z+d*.72,7,2,7,lit);halo(u,y-17,z+d*.72,62,44)}
 planter(x-w/2+25,y,z+d*.52,.96)
 if(w>240)planter(x+w/2-28,y,z+d*.55,.79)
}
function face(turn){parent=new T.Group();parent.rotation.y=turn;shell.add(parent)}
// Recess the parking bay below the upper bedrooms.
block(-149,-11,0,442,24,636,stone);block(221,-11,145,298,24,346,stone);block(290,-11,359,35,24,36,ink)
let coreStart=shell.children.length
block(-149,99,0,442,198,636,ivory);block(221,99,145,298,198,346,ivory)
block(0,403,0,740,404,636,ivory)
block(-228,707,0,284,204,636,ivory);block(20,707,-156,213,204,324,ivory)
shell.children.slice(coreStart).forEach(o=>o.userData.core=true)
for(let y of [202,606]){
 block(11,y-10,11,764,20,660,ivory);block(12,y,12,766,3,662,ivory)
}
block(-219,810,10,304,17,658,ivory);block(10,810,-150,258,17,338,ivory)
block(-227,837,0,284,43,636,ivory);block(-226,860,1,290,4,640,stone)
block(17,828,-155,208,21,318,stone)
face(0)
block(-360,430,322,21,856,20,ink)
block(-225,500,322,264,594,8,woodM);block(231,398,322,280,390,8,woodM)
block(-242,497,328,145,538,8,ivory);block(238,397,328,147,332,8,ivory)
for(let i=1;i<=3;i++){
 let y=i*202
 windowBay(-242,y+94,334,124,118,false)
 if(i<3){windowBay(238,y+94,334,124,118,false);windowBay(0,y+84,320,127,168,false,2);balconyFace(0,y,318,200,60)}
}
let frontStart=parent.children.length
for(let x of [-253,0,238])windowBay(x,91,319,122,107,false)
block(-151,75,325,68,150,8,ink);block(-151,74,330,60,146,4,woodM);block(-172,75,335,3,34,4,stone)
parent.children.slice(frontStart).forEach(o=>o.userData.groundSkin=true)
windowBay(12,688,12,129,163,false,2);planter(82,606,60,1.4)
block(234,633,320,290,53,11,ivory);rail(3,606,325,177,35)
planter(-55,606,296,1.16);led(-220,792,329,268);led(228,585,330,276);led(0,181,329,715)
for(let i=0;i<3;i++){block(0,-5-i*6,350+i*16,681,10,40,stone);led(0,-7-i*6,371+i*16,674)}
for(let x of [-328,321])planter(x,0,347,1.4)
face(Math.PI/2)
block(158,399,385,318,390,34,woodM)
block(-302,300,375,37,600,30,ink);block(290,94,359,35,188,36,ink)
for(let y of [202,404]){
 windowBay(149,y+96,405,135,122)
 windowBay(-142,y+83,371,179,166,false,3)
 balconyFace(-144,y,370,285,59)
}
windowBay(-153,90,371,156,112,false)
let carStart=parent.children.length
windowBay(166,93,73,130,102,false)
block(54,75,76,59,150,6,woodM)
block(54,75,81,3,28,4,ink)
parent.children.slice(carStart).forEach(o=>o.userData.groundSkin=true)
block(313,88,217,10,220,297,ivory)
block(171,186,212,289,6,301,woodM)
for(let x of [78,174,268])for(let z of [169,303]){block(x,182,z,9,2,9,lit);halo(x,180,z,64,64)}
windowBay(-152,696,-82,117,128,true)

for(let y of [202,606]){block(-11,y-10,404,658,19,66,ivory);led(145,y-21,406,305)}
rail(0,606,384,614,48)
for(let x=-260;x<300;x+=72)planter(x,606,346,.75+rand()*.5)
block(151,713,128,314,183,8,ink)
for(let y=651;y<801;y+=23){block(151,y,135,280,9,17,bronze);led(151,y-6,137,273)}
parent=shell
// Continuous party walls at the left and rear lot lines.
block(-369,417,0,4,878,636,ivory)
block(-120,397,-317,500,838,4,ivory)
block(258,316,-317,256,676,4,ivory)
block(462,42,-311,160,128,16,ivory)
block(-363,42,422,16,128,208,ivory)
const neighbours=new T.Group()
shell.add(neighbours);parent=neighbours
for(const [x,z,w,d,h] of [[-627,33,512,704,540],[55,-573,850,508,440]]){
 block(x,h/2-22,z,w,h,d,x<0?'#91af99':'#c9c4bf')
 block(x,h-18,z,w,9,d,'#ccc5b9')
 block(x,h-12,z,w-22,4,d,'#928e88')
}
parent=shell
block(0,-31,0,20000,10,20000,'#777674')
for(let i=-7;i<=7;i++)for(let j=-7;j<=7;j++)block(i*86,-24,j*86,85.2,5,85.2,['#999791','#aca69e','#a5a19b'][Math.floor(rand()*3)])
site.fog=new T.FogExp2(0xe7dcd5,.00012)
function mark(id,i){[...$(id).children].forEach((e,j)=>e.classList.toggle('on',i===j))}
let street=false
function angle(i){
 street=i===4
 document.body.classList.toggle('street',street)
 $('summary').textContent=street?'Butwal · Street study · Drag to look around':'Four floors · Drag to orbit'
 if(street){
  spread=false;mark('tools',0);neighbours.visible=true;$('nearby').hidden=false;$('nearby').classList.add('on')
  A=a=.79;B=b=.29;Z=zoom=1;mark('angles',4);return
 }
 A=[.64,0,Math.PI/2,.77][i];B=[.116,0,0,.89][i]+(spread?.33:0);Z=1;mark('angles',i)}
function showAll(){
 outside=true;spread=false;document.body.classList.remove('ref');document.body.classList.add('outside')
 $('tags').hidden=$('drawing').hidden=true;document.title='House 01 · All floors';$('summary').textContent='Four floors · Drag to orbit'
 mark('levels',4);mark('tools',0);$('nearby').classList.toggle("on",neighbours.visible);$('nearby').hidden=false;angle(0);a=A;b=B;zoom=1;update()
}
bind('tools',i=>{
 if(i===2){neighbours.visible=!neighbours.visible}
 else{spread=!!i;mark('tools',i);angle(0)}
 $('nearby').hidden=spread;$('nearby').classList.toggle('on',neighbours.visible)
})
bind('angles',angle)
function renderHouse(){
 let w=innerWidth,h=innerHeight
 let moving=false
 function ease(x,y){if(Math.abs(x-y)<.0003)return y;moving=true;return x+(y-x)*.18}
 a=ease(a,A);b=ease(b,B);zoom=ease(zoom,Z)
 shell.visible=!spread;stack.visible=spread
 storeys.forEach((g,i)=>g.position.y=i*315)
 let narrow=w<1101,mob=w<=760
 let avail=Math.max(200,h-(mob?275:narrow?221:173))
 let radius=Math.max((spread?1570:1110)*h/avail,1480*h/w)*1.78/zoom
 let target=spread?510:407
 eye.aspect=w/h;eye.position.set(radius*Math.sin(a)*Math.cos(b),target+radius*Math.sin(b),radius*Math.cos(a)*Math.cos(b))
 eye.lookAt(0,target,0);eye.setViewOffset(w,h,0,narrow?-24:0,w,h)
 district.visible=street||(!spread&&b>.78)
 eye.fov=street?Math.min(115,83/zoom):32
 if(street){
 eye.clearViewOffset();eye.aspect=w/h;eye.position.set(839,115,833)
 eye.lookAt(839-Math.sin(a)*Math.cos(b),115+Math.sin(b),833-Math.cos(a)*Math.cos(b))
 }
 eye.updateProjectionMatrix()
 r.render(site,eye);$('percent').textContent=Math.round(zoom*100)+'%'
 if(moving)update()
}
// Street edges. Local positive X follows each elevation from left to right.
function boundaryWall(left,right,z){
 const x=(left+right)/2,w=right-left
 block(x,42,z,w,128,14,ivory)
 block(x,107,z,w+1,4,19,ivory)
}
function sconce(x,z){
 block(x,68,z,7,14,5,ink)
 for(let sign of [-1,1]){
 block(x,68+sign*7,z,5,1,4,lit)
 halo(x,68+sign*12,z+2,24,30,.92)
 halo(x,68+sign*21,z+2,46,44,.46)
 }
}
function pier(x,z,high=false){
 block(x,53,z,32,150,25,'#484441')
 block(x,129,z,36,5,29,ivory)
 if(high)block(x,144,z,24,26,21,ivory)
 sconce(x,z+14)
}
function gateLeaf(left,right,z,double=false){
 const start=parent.children.length
 const width=right-left,mid=(left+right)/2
 for(let x of [left+3,right-3])block(x,51,z,6,140,6,ink)
 for(let y of [-15,117])block(mid,y,z,width,8,6,ink)
 for(let j=0;j<16;j++){
 let plank=block(mid,-7+j*7.75,z,width-11,6.7,3,['#9c5526','#ad622f','#915027','#aa5d2a'][Math.floor(rand()*4)])
 block(mid,plank.position.y+2.9,z+1.6,width-12,.65,.35,'#d89253')
 }
 if(double)block(mid,51,z,4,133,6,ink)
 else{
 block(right-8,49,z+5,2,24,3,'#d4c2a6')
 for(let y of [38,60])block(right-8,y,z+3,2,2,4,stone)
 }
 if(left===-204||left===-128)parent.children.slice(start).forEach(o=>o.userData.openGate=true)
}
function inset(x,z){
 block(x,47,z+8,68,116,2,ink)
 for(let i=-4;i<=4;i++)block(x+i*7.5,47,z+10,6.4,116,3,bronze)
 halo(x+14,95,z+12,74,52)
}
function bedBox(x,z){
 block(x,-7,z,179,30,27,ink);block(x,9,z,183,3,30,stone)
 for(let j=-2;j<=2;j++)planter(x+j*34,8,z,.44)
}
face(Math.PI/2)
boundaryWall(-526,-160,536);boundaryWall(307,318,536)
pier(-144,536);pier(-36,536,true);pier(291,536,true)
gateLeaf(-128,-52,536);gateLeaf(-20,275,536,true)
block(126,163,536,367,14,53,ivory);block(126,171,536,373,4,57,ivory)
for(let x of [-36,48,212,291]){block(x,155,553,8,2,8,lit);halo(x,154,554,56,33)}
inset(-434,536);bedBox(-266,558)
for(let x of [-330,-199])sconce(x,545)
block(127,-21,559,295,2,10,ink)
for(let i=0;i<59;i++)block(-18+i*5,-19.8,559,1,1,10,stone)
face(0)
boundaryWall(-370,-236,526);boundaryWall(-66,543,526)
pier(-220,526);pier(-82,526);gateLeaf(-204,-98,526)
for(let x of [-305,13,161,314,487])sconce(x,535)
bedBox(84,548);bedBox(395,548)
parent=shell

// Approximate streetscape from the May 2024 corner panorama.
const district=new T.Group()
neighbours.add(district)
parent=district
const gravel=texture(c=>{
 c.fillStyle='#9c9188';c.fillRect(0,0,512,512)
 for(let i=0;i<55000;i++){
 c.fillStyle=['#453d383d','#fff5e859','#4f4b4840','#ede0d52e'][i%4]
 c.fillRect(rand()*512,rand()*512,rand()*4,rand()*3)
 }
})
gravel.wrapS=gravel.wrapT=T.RepeatWrapping;gravel.repeat.set(9,9)
block(0,-26,0,7000,6,7000,'#a99b85')
const roughPlaster=texture(c=>{
 c.fillStyle='#fff';c.fillRect(0,0,512,512)
 for(let i=0;i<88000;i++){c.fillStyle='rgba(65,54,45,'+rand()*.15+')';c.fillRect(rand()*512,rand()*512,rand()*3,rand()*3)}
})
const painted={}
function plaster(color){return painted[color]??=new T.MeshStandardMaterial({map:roughPlaster,color})}
const pane=new T.MeshStandardMaterial({map:texture(c=>{
 const g=c.createLinearGradient(0,0,0,512);g.addColorStop(0,'#8797a3');g.addColorStop(.4,'#62646a');g.addColorStop(1,'#302828');c.fillStyle=g;c.fillRect(0,0,512,512)
 for(let x=0;x<512;x++){c.fillStyle='rgba(255,213,156,'+(.14+.09*Math.cos(.16*x))+')';c.fillRect(x,0,1,512)}
 c.fillStyle='#171c2552';c.fillRect(201,0,110,512)
 for(let i=0;i<130;i++){c.fillStyle='#17241a36';c.beginPath();c.ellipse(rand()*512,505-rand()*100,11,30,rand()*5,0,7);c.fill()}
}),roughness:.24})
const iron='#393334',brass='#cc9a55'
function grille(w,y,z){
 for(let k of [0,39])block(0,y+k,z,w,2,3,iron)
 for(let x=-w/2+14;x<w/2;x+=28){
  block(x,y+19,z,1.6,42,1.6,iron)
  for(let sign of [-1,1])block(x+14,y+19,z,1.4,41,1.4,iron).rotation.z=sign*.7
  block(x,y+43,z,3,4,3,brass)
 }
}
function localHome(x,z,rotation,w,floors,paint,trim,villa=false){
 let g=new T.Group();district.add(g);g.position.set(x,-22,z);g.rotation.y=rotation;parent=g
 let h=floors*188
 const close=Math.abs(x)<2100&&Math.abs(z)<2100
 block(0,h/2,-220,w,h,440,plaster(paint))
 if(close){
  block(0,12,-220,w+4,24,444,'#807368')
  for(let side of [-1,1])for(let n=0;n<floors;n++){
   for(let f of [-315,-126]){
    block(side*(w/2+1),n*188+91,f,5,114,93,trim)
    block(side*(w/2+4),n*188+91,f,3,103,83,pane)
    block(side*(w/2+7),n*188+91,f,3,103,4,trim)
    block(side*(w/2+7),n*188+152,f,29,7,116,trim)
   }
  }
  for(let i=0;i<4;i++)block(0,h+9+i*11,-85,w,2,2,ink)
  for(let i=-3;i<=3;i++)block(i*w/7,h+25,-85,2,46,2,ink)
  const tank=new T.Mesh(new T.CylinderGeometry(34,35,70,24),mats[ink]);tank.position.set(w*.29,h+38,-164);parent.add(tank)
  for(let i=0;i<5;i++){const ring=new T.Mesh(new T.CylinderGeometry(36,36,2,24),mats[iron]||mats[ink]);ring.position.set(w*.29,h+10+i*14,-164);parent.add(ring)}
 }
 for(let n=0;n<floors;n++){
 let y=n*188
 block(0,y+181,-194,w+25,14,532,trim)
 block(0,y+173,37,w+22,4,71,ivory)
 for(let u of [-.32,0,.32]){
 let xx=w*u
 if(close){
  for(let side of [-1,1])block(xx+side*57,y+89,9,7,126,21,paint)
  block(xx,y+31,12,126,6,28,trim)
  block(xx,y+151,11,135,5,28,ivory)
  for(let j=0;j<5;j++)block(xx,y+46+18*j,14,96,1,2,iron)
 }
 block(xx,y+90,2,111,116,7,trim);block(xx,y+90,7,97,105,5,pane)
 for(let k of [-1,1])block(xx+17*k,y+90,11,3,105,2,trim)
 block(xx,y+113,11,100,3,2,trim)
 block(xx,y+152,8,126,5,22,stone)
 }
 if(n&&close)grille(w,y+8,62)
 else if(n){
 for(let k of [8,48])block(0,y+k,62,w,3,4,ink)
 for(let q=-w/2;q<=w/2;q+=26)block(q,y+28,62,2,40,2,ink)
 }
 for(let s of [-1,1]){
 let u=s*w*.45
 block(u,y+87,47,16,174,16,paint)
 for(let yy of [13,158])block(u,y+yy,47,24,9,24,villa?'#d8ac60':trim)
 }
 }
 block(-w*.2,h+55,-225,w*.45,110,260,paint)
 block(-w*.2,h+114,-225,w*.48,10,287,trim)
 if(close){
  for(let x of [-.46,-.16,.095,.405,.48]){
   block(x*w,56,138,19,112,24,plaster(paint));block(x*w,114,138,24,6,28,trim)
  }
  for(let k=0;k<3;k++)block(-w*.185,77+14*k,138,w*.63,2,3,iron)
  for(let i=0;i<27;i++)block(-w*.49+i*w*.023,91,138,2,39,2,iron)
  for(let k=0;k<5;k++)block(w*.25,9+k*22,151,141,3,3,iron)
  block(w*.25,118,140,185,10,47,trim)
  for(let x of [-.4,-.27,-.14,-.03])planter(w*x,0,80,1.52)
 }
 block(0,34,137,w,68,12,plaster(paint))
 block(0,73,137,w,5,15,trim)
 block(w*.25,54,145,144,108,7,'#533834')
 for(let k=0;k<11;k++)block(w*.25-65+k*13,55,150,2,104,2,ink)
 if(!villa){for(let i=-2;i<=0;i++)planter(i*78,0,93,1.19)}
 if(villa){
 for(let sign of [-1,1])block(sign*92,h+34,34,199,11,85,trim).rotation.z=-sign*.34
 for(let i=-2;i<=2;i++)planter(i*78,1,104,1.7)
 }
}
// The peach villa has a curved central balcony and a low garden fence.
function arcRail(y){
 for(let i=0;i<18;i++){
  let t=(i+.5)*Math.PI/18,xx=108*Math.cos(t),zz=60+53*Math.sin(t)
  let len=Math.hypot(108*Math.sin(t),53*Math.cos(t))*Math.PI/18
  let rot=Math.atan2(53*Math.cos(t),108*Math.sin(t))
  for(let [h,thick,color] of [[-6,16,'#d9a578'],[5,3,iron],[49,3,iron]])
   block(xx,y+h,zz,len+1,thick,5,color).rotation.y=rot
  block(xx,y+26,zz,2,45,2,iron)
  block(xx,y+26,zz+2,5,5,5,brass).rotation.z=.79
  block(xx,y-6,(zz+58)/2,len+2,13,zz-56,'#d9a578')
 }
}
localHome(1180,269,-Math.PI/2,680,3,'#edc6a4','#744336',true)
for(let y of [188,376])arcRail(y)
for(let i=1;i<40;i++)block(0,i*14,1,680,.85,1,'#b78e6a')
for(let i=0;i<9;i++)planter(-294+i*44,0,95,i%3===0?2.28:1.45)
localHome(1260,-1098,-Math.PI/2,549,2,'#efcc94','#923e32')
localHome(1260,1050,-Math.PI/2,581,3,'#dbc59e','#ac472d')
block(145,136,133,188,7,84,'#8a3b30').rotation.x=.16
localHome(-147,1180,Math.PI,601,2,'#eee1c8','#924d41')
block(149,130,126,219,7,89,'#923d34').rotation.x=.18
// Low rendered building, sheet roof, raised water tank.
localHome(-868,1150,Math.PI,690,1,'#918982','#78443d')
block(0,212,-165,724,9,565,'#863d38').rotation.x=.075
for(let x of [-250,-189])for(let z of [0,63])block(x,249,z,5,95,5,iron)
block(-220,297,30,89,6,90,iron)
let cistern=new T.Mesh(new T.CylinderGeometry(40,39,83,30),plaster('#3c9654'))
cistern.position.set(-220,341,30);parent.add(cistern)
for(let i=0;i<5;i++)block(0,31+i*22,146,680,2,3,'#793c33')
// Gray recessed house behind the low green roof visible across the lane.
localHome(490,1395,Math.PI,622,3,'#b3b5b7','#635354')
block(151,279,68,321,566,139,plaster('#acaeb1'))
for(let y of [86,273,461]){
 block(161,y,139,42,30,5,ivory);block(161,y,142,35,23,4,pane)
}
block(0,40,353,637,80,13,'#aba9a1')
block(-129,60,360,140,119,7,woodM)
block(-235,64,247,195,128,169,'#84b098')
for(let sign of [-1,1])block(-235+sign*52,148,245,116,6,198,'#974a41').rotation.z=-sign*.35
localHome(592,1870,Math.PI,559,2,'#d0b89c','#73524a')
localHome(1260,1670,-Math.PI/2,580,2,'#9ebaae','#594943')
localHome(1210,-239,-Math.PI/2,540,1,'#c8b595','#835552')
parent.scale.x=.54
localHome(1190,-1724,-Math.PI/2,626,2,'#c1c8b5','#59635b')
localHome(1930,-241,Math.PI,527,2,'#a8b0b5','#655858')
localHome(-1560,1200,Math.PI,600,3,'#d5c4b8','#766154')
localHome(-1521,330,0,490,3,'#99bdb3','#754236')
localHome(388,-1180,Math.PI/2,590,2,'#aeac9e','#694f46')
localHome(400,-1820,Math.PI/2,610,1,'#69899d','#4e5f72')
block(0,221,-100,641,8,461,'#adbac3').rotation.x=.15
localHome(1910,-932,0,486,2,'#dbad98','#773d35')
localHome(-1090,375,0,356,1,'#ad966a','#8a5644')
localHome(-1912,370,0,440,2,'#d0b3a3','#88554d')
parent.scale.x=.69
for(let i=-3;i<=3;i++){
 localHome(2480,i*690,-Math.PI/2,657,3,"#d8c2ad","#9d7458")
 localHome(i*680,2570,Math.PI,623,3,"#c6c2b4","#988976")
 localHome(-2310,i*676,Math.PI/2,650,2+(i+3)%3,'#c1bab1','#78615a')
 localHome(i*652,-2300,0,610,3,'#d0b8ad','#7e6862')
}
parent=district
// The through lane bends around the two gates. A smaller lane branches east.
const laneSurface=new T.MeshStandardMaterial({map:gravel,color:'#dad4cb',roughness:1})
gravel.repeat.set(1/340,1/340)
function paving(points,height,material){
 const geometry=new T.ShapeGeometry(new T.Shape(points.map(([x,z])=>new T.Vector2(x,-z))))
 const mesh=new T.Mesh(geometry,material)
 mesh.rotation.x=-Math.PI/2;mesh.position.y=height;mesh.receiveShadow=true;district.add(mesh)
}
function bend(cx,cz,r){
 return Array.from({length:21},(_,i)=>[cx+r*Math.cos(i*Math.PI/40),cz+r*Math.sin(i*Math.PI/40)])
}
const outer=bend(832,832,156),inner=bend(566,566,33)
const edges=[[-2160,599],...inner.slice().reverse(),[599,-2150],[988,-2150],[988,-766],[2330,-766],[2330,-422],[988,-422],...outer,[-2160,988]]
paving(edges,-20,laneSurface)
function curb(path,width,height,color){
 for(let i=1;i<path.length;i++){
  let [x,z]=path[i-1],[u,v]=path[i]
  block((x+u)/2,height,(z+v)/2,Math.hypot(u-x,v-z)+.4,5,width,color).rotation.y=-Math.atan2(v-z,u-x)
 }
}
for(let path of [[[-2160,599],...inner.slice().reverse(),[599,-2150]],[[2330,-422],[988,-422],...outer,[-2160,988]],[[988,-2150],[988,-766],[2330,-766]]]){
 curb(path,26,-19,'#706963');curb(path,17,-17.5,'#bcb5ab')
}
for(let k=-2100;k<590;k+=56){
 for(let edge of [599,988]){
  block(k,-14.8,edge,1,1,17,'#766f66')
  if(edge===599||k<-780||k>-410)block(edge,-14.8,k,17,1,1,'#766f66')
 }
}
for(let pos of [-1020,-200,415,720]){
 for(let j=-6;j<=6;j++){
  block(988,-14,pos+j*4,18,1.5,2,ink)
  block(pos+j*4,-14,988,2,1.5,18,ink)
 }
}
for(let [x,z,w,d] of [[-850,554,2750,58],[555,-855,59,2740],[-672,1013,3010,38],[1015,194,39,1210],[1015,-1500,39,1440]]){
 block(x,-22,z,w,5,d,'#b6aea1')
}
function canopy(x,z,size){
 block(x,size*.36,z,13,size*.85,13,'#5c4634')
 let leaves=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),new T.MeshStandardMaterial(),164)
 let d=new T.Object3D()
 for(let i=0;i<164;i++){
 let t=rand()*6.28,rr=rand()*size*.36
 d.position.set(x+Math.sin(t)*rr,size*(.7+rand()*.38)-rr*.36,z+Math.cos(t)*rr)
 d.scale.setScalar(size*(.05+rand()*.086));d.updateMatrix()
 leaves.setMatrixAt(i,d.matrix);leaves.setColorAt(i,new T.Color(['#51603b','#475635','#75804c','#38472e'][i%4]))
 }
 leaves.castShadow=true;parent.add(leaves)
}
for(let [x,z,h] of [[1090,-128,310],[1038,-358,318],[1100,665,176],[173,1090,225],[974,994,215],[1045,762,156],[-530,1080,175],[260,-1330,306],[-1580,1100,236]])canopy(x,z,h)
function powerLine(x,z,u,v){
 block(x,238,z,13,519,13,'#807b70')
 block(x,433,z,62,6,6,ink)
 for(let j=0;j<5;j++){
 let pts=[]
 for(let k=0;k<=18;k++){
 let t=k/18
 pts.push(new T.Vector3(x+(u-x)*t+j*6,386+j*18-52*Math.sin(t*Math.PI),z+(v-z)*t+j*4))
 }
 parent.add(new T.Line(new T.BufferGeometry().setFromPoints(pts),new T.LineBasicMaterial({color:0x393539})))
 }
}
powerLine(1007,723,1010,-398);powerLine(1010,-398,1007,-2200)
powerLine(1007,723,-562,1008);powerLine(-562,1008,-2450,1008)
// Smaller features on the two houses sharing the plot boundaries.
parent=neighbours
for(let y of [80,263,446]){
 for(let x of [-803,-640,-469]){
  block(x,y,387,94,113,9,ivory);block(x,y,393,83,102,5,pane)
  for(let k of [-13,13])block(x+k,y,396,4,102,3,iron)
  block(x,y+57,398,118,7,36,stone)
 }
 block(-627,y+78,405,511,10,68,ivory)
 for(let z of [-717,-537,-383]){
  block(481,y-5,z,5,94,83,stone);block(485,y-5,z,5,82,70,pane)
  block(488,y-5,z,3,82,4,ink);block(492,y+45,z,34,6,103,stone)
 }
}
block(-644,34,504,507,114,15,plaster('#dee1d4'))
for(let x of [-860,-676,-519])block(x,49,505,23,143,24,stone)
block(-768,41,516,154,123,7,woodM)
for(let x of [-625,-552])planter(x,0,455,2.1)
// White and mint attached house with dark projecting eaves and metal rails.
parent=neighbours
block(-627,241,391,497,523,6,plaster('#eee7de'))
for(let y of [0,178,356]){
 for(let x of [-774,-608,-461]){
  block(x,y+80,397,78,113,5,'#633e31')
  block(x,y+80,401,67,103,3,pane)
  block(x,y+80,404,3,104,3,ink)
  for(let j=0;j<9;j++){
   let a=Math.PI*j/8
   block(x+37*Math.cos(a),y+135+27*Math.sin(a),402,16,4,8,'#633e31').rotation.z=a-Math.PI/2
  }
 }
 block(-697,y+156,443,355,12,112,ivory)
 block(-697,y+154,501,360,7,5,'#493f40')
 for(let x of [-846,-547]){
  block(x,y+68,472,12,169,12,'#777578')
  block(x,y+137,472,22,14,22,brass)
 }
 if(y>0)for(let d of [1,13,26,40])block(-697,y+d-16,493,350,2,2,'#a8a5a1')
}
for(let i=0;i<22;i++)block(-862+i*21,110,505,2,48,2,iron)
for(let i=0;i<17;i++)block(-768+i*8-64,80,525,2,105,3,ink)
for(let x of [-828,-768,-708])block(x,103,527,9,9,4,brass).rotation.z=.78
parent=district
block(1059,12,-963,68,64,355,'#59662f')
for(let i=0;i<14;i++)canopy(1040+rand()*45,-814-i*23,70+rand()*52)
for(let i=0;i<10;i++)canopy(260+i*31,1090+rand()*80,48+rand()*62)
for(let i=0;i<5;i++)canopy(1120+102*i,-810,113+rand()*60)
parent=shell
showAll()
