const T=THREE, scene=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,1,6000),r=new T.WebGLRenderer({antialias:true,alpha:true})
document.body.prepend(r.domElement)
r.setPixelRatio(Math.min(devicePixelRatio,2))
r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap
const furn=new T.Group(),upper=new T.Group(),base=new T.Group()
scene.add(furn,upper,base,new T.HemisphereLight(0xfffaf3,0xf4dfcc,1.86))
let sun=new T.DirectionalLight(0xfff4dc,2.12)
sun.position.set(250,1200,880);sun.target.position.set(537,0,430);scene.add(sun,sun.target)
sun.castShadow=true;Object.assign(sun.shadow.camera,{left:-650,right:650,top:650,bottom:-650,far:2500});sun.shadow.mapSize.set(2048,2048);sun.shadow.normalBias=.65;sun.shadow.radius=3
let group=base, seed=91,rand=()=> (seed=seed*16807%2147483647)/2147483647
const cube=new T.BoxGeometry(),sphere=new T.SphereGeometry(1,16,10),disk=new T.CylinderGeometry(1,1,1,32),mats={}
function box(x,z,w,d,h,c,y=0,g=cube){
 let mat=mats[c]??=new T.MeshStandardMaterial({color:c,roughness:.85,transparent:c==='#a4cccb',opacity:c==='#a4cccb'?.32:1})
 let o=new T.Mesh(g,mat);o.position.set(x,y+h/2,z);o.scale.set(w,h,d);o.castShadow=c!=='#a4cccb';o.receiveShadow=true;group.add(o);return o
}
const round=(x,z,w,h,c,y=0)=>box(x,z,w/2,w/2,h,c,y,disk),soft=(x,z,w,d,h,c,y)=>box(x,z,w/2,d/2,h/2,c,y,sphere)
let cream='#f6f1e7',white='#fffdfa',oak='#a06d47',dark='#453d36',green='#65796a',tan='#c69771',wall='#ede5d8'
let ground=new T.Mesh(new T.PlaneGeometry(5000,5000),new T.ShadowMaterial({opacity:.14}));ground.rotation.x=-Math.PI/2;ground.position.y=-14;scene.add(ground)
function tiles(x,z,w,d,n,m,c){for(let i=0;i<n;i++)for(let j=0;j<m;j++)box(x+w*(i+.5)/n,z+d*(j+.5)/m,w/n-.7,d/m-.7,1,c)}
function line(x,z,X,Z,t=9,win=false){
 let horizontal=X!==x,w=horizontal?X-x:t,d=horizontal?t:Z-z
 function part(y,h,c){box((x+X)/2,(z+Z)/2,w,d,h,c,y)}
 if(!win){part(0,64,wall);group=upper;part(64,125,wall);group=base;return}
 part(0,40,wall);part(40,3,dark);part(43,105,'#a4cccb');part(148,3,dark)
 for(let f of [0,.5,1])box(x+(X-x)*f,z+(Z-z)*f,horizontal?3:t,horizontal?t:3,105,dark,43)
 group=upper;part(151,38,wall);group=base
}
function run(x,z,v,t,...ends){for(let a of ends){let b=Math.abs(a);line(x,z,v?x:b,v?b:z,t,a<0);if(v)z=b;else x=b}}
group=furn
function plant(x,z){
 round(x,z,24,24,'#bb8565');round(x,z,22,2,dark,24)
 for(let i=0;i<19;i++){let a=i*2.4,k=rand()*16;let leaf=soft(x+Math.cos(a)*k,z+Math.sin(a)*k,12,9,32+rand()*22,['#526d44','#819360','#385641'][i%3],20);leaf.rotation.z=-Math.cos(a)*.56;leaf.rotation.x=Math.sin(a)*.56}
}
function bed(x,z,c){
 box(x,z+12,162,151,2,'#ccbca9',1);box(x,z,119,144,18,oak,3);box(x,z-72,122,6,61,oak)
 box(x,z,115,139,13,white,21);box(x,z+21,117,99,7,c,34);box(x,z-21,118,16,4,cream,41)
 for(let s of [-1,1]){soft(x+s*28,z-48,51,32,11,cream,34);box(x+s*79,z-55,30,32,29,tan);round(x+s*79,z-55,5,16,dark,29);round(x+s*79,z-55,16,14,cream,42)}
}
const $=s=>document.getElementById(s)
let labels=[],level=1
function build(n){
 document.title="House 01 · "+["Ground","First","Second","Top"][n]+" floor";level=n;seed=91;group=base
 for(let g of [base,furn,upper])g.clear()
 $('tags').replaceChildren()
 $('summary').textContent=['Ground floor · 2 bedrooms + kitchen','First floor · 2 bedrooms + kitchen','Second floor · 3 bedrooms','Top floor · Bedroom + open terrace'][n]
 $('drawing').style.backgroundImage='url('+['floor1.png','plan.png','floor2.png','floor3.png'][n]+')'
 ;[...$('levels').children].forEach((e,i)=>e.classList.toggle('on',i===n))
 let rooms=[]
 box(537,432,740,636,13,'#d7cbbc',-13)
for(let j=0;j<53;j++)for(let x=167;x<907;){
 let w=Math.min(907-x,x===167?30+rand()*100:128)
 box(x+w/2,120+j*12,w-.45,11.6,.6,['#d4ae87','#dfbc97','#d9b48e','#d0aa85'][Math.floor(rand()*4)]);x+=w
}

 if(n<2){
 if(n===0) tiles(645,114,262,300,6,7,'#c3bfb5');tiles(168,330,195,92,8,4,'#d5d8ce')
 if(n===1){addBalconies();rightBedroomWalls();tiles(653,432,238,301,6,8,"#d7d1bf")}
 if(n===0) run(167,123,false,16,907);run(176,123,true,16,741)
if(n===1){run(899,414,true,16,453);run(899,573,true,16,644,741)}
else run(899,414,true,16,516,-644,741)
if(n===0){
 run(450,122,true,9,423)
 run(649,122,true,16,206,-296,337)
 run(450,423,false,9,648)
}else run(450,122,true,9,206,-296,337)
run(176,330,false,8,-235,384);run(236,330,true,8,-379,421)
run(362,330,true,8,339);run(362,386,true,8,422)
run(176,423,false,9,-235,n===0?366:450)
if(n===0){
 // Leave the hall passage clear to the existing column at x=430.
 group=upper;box(398,423,64,9,41,wall,148);group=base
}
if(n===0){run(648,415,false,9,899)}
run(648,504,true,8,742);if(n===1){run(167,742,false,16,248,-375,451);run(645,742,false,16,706,-834,908)
run(451,709,true,8,743);run(451,709,false,8,480);run(608,709,false,8,648)
}else{
 run(167,742,false,16,215,-345,357);run(399,742,false,16,474,-606,705,-834,907)
 run(450,510,true,8,742)
 group=upper;box(450,469,9,86,41,wall,148);group=base
 }
 for(let x of [181,443,645,894])for(let z of [128,423,737]){box(x,z,26,26,64,'#ded4c6');group=upper;box(x,z,26,26,125,'#ded4c6',64);group=base}

 rooms=[['Bedroom',303,232,'12′4″ × 9′1″'],['Wash',299,375,'5′6″ × 4′'],['Sitting hall',398,550,'21′ × 13′5″'],['Bedroom',770,575,'11′3″ × 14′9″'],['Verandah / parking',780,260,'11′10″ × 13′1″'],['Stairs ↑',545,285,'']
]
 group=furn
 bed(298,211,green);if(n===0){bed(790,569,'#b67152')
for(let i=0;i<4;i++){box(674,596+i*29,40,28,112,oak)}
plant(210,298);plant(870,691);plant(684,163);plant(865,165)
 }else{
 rooms[3]=['Kitchen',780,562,'']
 rooms[4]=['Bedroom',797,265,'13′1″ × 13′1″']
 bed(801,211,'#b67152');plant(895,378);plant(210,298)
 for(let i=0;i<4;i++)box(741+i*33,391,32,39,100,tan)
 firstKitchen()
 }
if(n===1){box(344,566,226,176,2,'#e8d9bf',1)
for(let i of [-1,1])box(344,566+i*80,218,2,1,'#b8a88d',3)
box(340,637,192,63,16,green,3);box(340,663,192,13,44,green,3)
for(let i of [-1,0,1]){box(340+i*58,631,56,48,11,'#829181',19);soft(340+i*58,651,62,23,34,'#859886',24)}
for(let i of [-1,1]){box(340+i*92,636,10,59,34,green,3);soft(340+i*70,639,29,19,28,i<0?cream:tan,27).rotation.z=i*.35}
round(335,550,46,21,oak,3);round(335,550,72,5,tan,24);round(348,548,15,6,cream,29)
box(318,450,167,28,23,oak);box(318,443,120,4,62,'#26282a',24)
plant(213,459);plant(607,666)
}else{rooms[2]=['Sitting hall',310,545,'12′4″ × 14′4″'];rooms.push(['Kitchen / dining',543,600,'8′10″ × 14′9″']);lounge(301,551);kitchen()}
 round(542,535,32,38,oak);round(542,535,94,5,tan,38)
for(let i=0;i<4;i++){let a=i*Math.PI/2,x=Math.cos(a),z=Math.sin(a);round(542+x*56,535+z*56,32,24,green);box(542+x*71,535+z*71,x?5:31,z?5:31,42,green)}
box(262,353,36,32,34,white);soft(262,353,26,21,3,'#aec4be',33);soft(274,400,31,35,26,white,1);box(253,400,13,33,36,white)

 }else rooms=n===2?second():topLevel()
 if(n===1||n===2)rooms.push(['Balcony',550,745,''],['Balcony',933,589,''])
 group=base
 const start=base.children.length
 if(n<3)stairFlights()
 else down()
 for(let part of base.children.slice(start))part.userData.stair=true
 labels=rooms.map(([name,x,z,size])=>{let el=document.createElement('span');el.innerHTML=name+(size?'<small>'+size+'</small>':'');$('tags').append(el);return [el,new T.Vector3(x,60,z)]})
}
let a=-.46,b=.93,zoom=1,cx=537,cz=443,A=a,B=b,Z=1,X=cx,Y=cz,mode=0,frame=0,scale
function draw(){
 frame=0
 if(window.renderCCTV)return window.renderCCTV()
 if(window.walking)return walkFrame()
 if(typeof outside==='undefined')return
 if(outside)return renderHouse()
 let moving=false
 function ease(x,y){if(Math.abs(x-y)<.0005)return y;moving=true;return x+(y-x)*.19}
 a=ease(a,A);b=ease(b,B);zoom=ease(zoom,Z);cx=ease(cx,X);cz=ease(cz,Y)
 let w=innerWidth,h=innerHeight
 scale=zoom*Math.min(w/(mode===1?820:1090),Math.max(160,h-250)/(mode===1?730:920))
 Object.assign(cam,{left:-w/2/scale,right:w/2/scale,top:h/2/scale,bottom:-h/2/scale})
 cam.position.set(cx+1800*Math.sin(a)*Math.cos(b),36+1800*Math.sin(b),cz+1800*Math.cos(a)*Math.cos(b));cam.lookAt(cx,36,cz);cam.updateProjectionMatrix();cam.setViewOffset(w,h,0,-35,w,h)
 r.render(scene,cam)
 for(let [el,p] of labels){let q=p.clone().project(cam);el.style.left=(1+q.x)*50+'%';el.style.top=(1-q.y)*50+'%'}
 $('percent').textContent=Math.round(zoom*100)+'%'
 if(moving)update()
}
function update(){if(!frame)frame=requestAnimationFrame(draw)}
onresize=()=>{r.setSize(innerWidth,innerHeight);update()};onresize()
function bind(id,fn){[...$(id).children].forEach((e,i)=>e.onclick=()=>{fn(i,e);update()})}
bind('levels',i=>{if(i===4)return showAll();if(outside){street=false;outside=false;document.body.classList.remove('outside','street');$('tags').hidden=!$('options').children[1].classList.contains('on');select(0)}build(i);if(mode===2)select(2)})
build(1)
function select(i){
 mode=i;document.body.classList.toggle('ref',i===3);$('drawing').hidden=i!==3
 ;[...$('views').children].forEach((e,j)=>e.classList.toggle('on',i===j))
 if(i===3)return
 A=[-.46,0,-.1][i];B=[.93,Math.PI/2-.00001,.43][i];Z=i===2?1.83:1;X=i===2?[345,400,545,690][level]:537;Y=i===2?563:443
}
bind('views',select)
$('tags').hidden=true;upper.visible=false
bind('options',(i,e)=>{let v=e.classList.toggle('on');if(i===0)furn.visible=v;if(i===1)$('tags').hidden=!v;if(i===2)upper.visible=v})
function magnify(k){Z=Math.min(5,Math.max(.48,Z*k));update()}
bind('zoom',i=>{if(i===3)outside?angle(0):select(0);else if(i===1)Z=1;else magnify(i?1.22:1/1.22)})
const canvas=r.domElement,points=new Map()
canvas.onwheel=e=>{e.preventDefault();magnify(Math.exp(-e.deltaY*.0015))}
canvas.oncontextmenu=e=>e.preventDefault()
canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);points.set(e.pointerId,e)}
canvas.onlostpointercapture=e=>points.delete(e.pointerId)
canvas.onpointermove=e=>{
 let p=points.get(e.pointerId);if(!p)return
 let dx=e.clientX-p.clientX,dy=e.clientY-p.clientY
 points.set(e.pointerId,e)
 if(window.walking){lookWalk(dx,dy);return}
 if(points.size>1){let other=[...points.values()].find(o=>o.pointerId!==e.pointerId),dist=t=>Math.hypot(t.clientX-other.clientX,t.clientY-other.clientY);magnify(dist(e)/Math.max(1,dist(p)));dx/=2;dy/=2}
 if(outside&&street){A+=dx*.005;B=Math.max(-1.38,Math.min(1.38,B+dy*.004));update();return}
 if(outside){A-=dx*.006;B=Math.min(1.53,Math.max(-.115,B+dy*.005));update();return}
 if(mode===1||e.shiftKey||e.buttons===2||points.size>1){dy/=Math.sin(b);X-=(dx*Math.cos(a)+dy*Math.sin(a))/scale;Y-=(dy*Math.cos(a)-dx*Math.sin(a))/scale}
 else{A-=dx*.008;B=Math.min(1.568,Math.max(.16,B+dy*.007))}
 update()
}
function kitchen(){
 for(let x=480;x<640;x+=40)box(x,709,39,45,59,oak)
 box(540,709,165,46,5,cream,59);box(508,709,53,30,2,'#898e8c',64)
 box(596,709,56,34,2,dark,64)
 for(let x of [583,609])round(x,709,19,1,'#77716c',66)
 box(618,649,48,66,116,'#aaa9a3');box(593,649,2,65,3,dark,76)
}
function lounge(x,z){
 box(x,z,150,160,2,'#eedcc4',1)
 for(let i of [-1,0,1]){box(x+i*44,z+55,43,46,25,green,3);soft(x+i*44,z+74,50,22,46,'#80917c',3)}
 round(x,z,34,24,oak,3);round(x,z,57,5,tan,27)
 box(x,z-88,126,22,24,oak);box(x,z-90,95,4,57,'#282a2a',24)
}
function wet(x,z){
 box(x,z,35,29,34,white);soft(x,z,27,21,4,'#b1c7c4',33)
 box(x-10,z+39,13,32,34,white);soft(x+6,z+39,34,29,26,white,2)
}
function shared(){
 run(175,122,true,16,739)
 run(451,122,true,9,336);run(176,740,false,16,246,-374,450)
 run(451,507,true,9,740)
 for(let x of [180,444,646])for(let z of [128,425]){box(x,z,26,26,64,'#ded4c6');group=upper;box(x,z,26,26,125,'#ded4c6',64);group=base}
 group=furn
 bed(300,591,'#a67b66');plant(400,691)
 for(let i=0;i<5;i++)box(213+i*39,151,38,37,105,tan)
 group=base
}
function second(){
 shared()
 rightBedroomWalls()
 run(900,426,true,16,453);run(900,573,true,16,741)
 run(650,507,true,9,741);run(650,741,false,16,705,-835,908)
 run(176,247,false,8,385);run(358,247,true,8,285)
 run(176,341,false,8,-235,378);run(236,341,true,8,-411,464)
 run(176,432,false,8,236);run(236,464,false,8,300);run(355,341,true,8,463);run(355,428,false,8,451)
 run(450,709,false,9,479);run(608,709,false,9,650)
 tiles(181,251,171,86,7,4,'#d4d9cf');tiles(240,345,111,116,5,5,'#d4d9cf')
 addBalconies()
 group=furn
 wet(208,272);wet(263,369);bed(801,211,green);bed(787,591,'#718896');let start=furn.children.length;lounge(548,596)
 for(let obj of furn.children.slice(start)){
 let {x,z}=obj.position;obj.position.x=552+(z-596)*.91;obj.position.z=596-(x-548);obj.rotation.y=Math.PI/2
 }
 plant(895,378);plant(682,689)
 return [['Store',303,202,'12′4″ × 5′2″'],['Wash',274,295,'8′ × 4′'],['Wash',296,399,'5′6″ × 5′6″'],['Main bedroom',300,586,'12′4″ × 12′6″'],['Sitting',550,566,'8′4″ × 13′10″'],['Bedroom',790,584,'11′9″ × 14′9″'],['Bedroom',797,265,'13′1″ × 13′1″'],['Stairs ↑',546,265,'']]
}
function addBalconies(){
 balcony(908,429,49,312);balcony(450,713,200,62)
 box(453,744,5,62,43,wall);box(932,432,49,5,43,wall)
}
function balcony(x,z,w,d){
 box(x+w/2,z+d/2,w,d,11,'#c7c3b8',-10)
 box(x+w/2,z+d-3,w,5,43,wall);box(x+w-3,z+d/2,5,d,43,wall)
}
function topLevel(){
 shared()
 run(168,122,false,16,652);run(648,122,true,14,433)
 run(236,303,false,8,382);run(236,303,true,8,466)
 run(356,350,true,8,466);run(236,466,false,8,356)
 run(176,342,false,8,-236);run(176,434,false,8,236)
 run(444,435,false,8,556);run(618,435,false,8,648)
 run(450,435,true,9,511)
 tiles(241,309,110,150,5,6,'#cad4cf')
 tiles(655,114,285,325,7,8,'#dfd4c2');tiles(455,439,496,311,12,8,'#dfd4c2')
 for(let [x,z,w,d] of [[798,119,291,9],[940,278,9,328],[949,592,9,313],[701,746,505,9]]){
 box(x,z,w,d,54,wall);box(x,z,w+2,d+2,4,tan,54)}
 group=furn;wet(265,368)
 for(let z of [162,230,298,366,689])plant(903,z)
 for(let x of [498,558,618,678])plant(x,702)
 round(787,544,33,37,oak);round(787,544,96,5,tan,37)
 for(let i of [-1,1])for(let j of [-1,1]){box(787+i*48,544+j*48,34,36,24,green);box(787+i*48,544+j*65,34,5,44,green)}
 return [['Store',312,221,''],['Wash',300,389,'5′6″ × 7′'],['Bedroom',300,599,'12′4″ × 12′6″'],['Open terrace',750,500,''],['Stairs ↓',550,261,'']]
}
function down(){
 box(548,234,185,206,2,dark,1)
 for(let i=0;i<7;i++){
 box(603,326-i*19,74,18,2,new T.Color(tan).multiplyScalar(1-i*.105).getStyle(),4)
 box(492,326-i*19,74,18,2,'#73503a',4)
 box(530,326-i*19,3,3,51,dark)}
 box(547,166,181,67,3,oak,3);box(530,268,4,125,4,dark,51)
}

function rightBedroomWalls(){
 box(925,273,38,318,13,'#ddbd98',-12)
 run(168,122,false,16,944);run(649,122,true,9,335)
 run(936,122,true,15,212,-340,426);run(645,426,false,9,943)
}

function firstKitchen(){
 for(let i=0;i<6;i++)box(673+i*39,709,38,44,59,oak,1)
 for(let i=0;i<4;i++)box(675,666-i*41,43,40,59,oak,1)
 box(771,709,237,46,4,cream,60);box(675,604,45,165,4,cream,60)
 box(769,709,62,32,2,'#939d9e',64)
 box(769,709,55,26,2,'#647277',66)
 box(769,726,4,4,21,dark,64);box(769,719,4,17,4,dark,84)
 box(675,600,38,65,2,'#272c2b',64)
 for(let x of [666,684])for(let z of [586,614])round(x,z,15,2,'#666865',66)
 box(851,463,58,49,120,'#a5aaa6',1);box(851,488,58,2,3,dark,47)
 for(let x of [847,855])box(x,490,2,3,27,dark,61)
 for(let x of [716,756,796])box(x,455,39,35,59,green,1)
 box(756,455,121,37,4,cream,60)
 round(855,707,22,7,tan,64)
 for(let x of [849,856,862])soft(x,707,8,9,9,'#af6132',70)
}

// Each flight spans 101 vertical units, meeting a common half landing.
function stairFlights(){
 const rise=101/8,run=133/8
 box(548,168,186,72,10,cream,91)
 box(548,168,186,72,3,oak,98)
 for(let side of [0,1]){
  let x=side?604:492,edge=side?568:527
  for(let i=0;i<8;i++){
   let z=337-(i+.5)*run,y=(side?16-i:i+1)*rise
   box(x,z,74,run,15,cream,y-18)
   box(x,z,75,run,3,oak,y-3)
   box(edge,z,2,2,47,dark,y)
  }
  let rail=box(edge,270.5,3,Math.hypot(133,101),4,dark,side?202:101)
  rail.rotation.x=(side?-1:1)*Math.atan2(101,133)
 }
 box(548,206,41,3,44,dark,101)
}
