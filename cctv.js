;(()=>{ // Lens and aiming point in walk-world coordinates. 21.5 units per foot.
 const points=[
 ['Front door','Above the entrance','Front gate and approach',[-124,162,340],[-118,103,508],'7′6″'],
 ['Courtyard','Inside the front gatepost','Front door and courtyard',[-82,120,501],[42,89,311],'6′7″'],
 ['Parking','Rear wall of parking bay','Vehicle gate and stair approach',[210,171,-287],[344,100,-41],'8′0″'],
 ['Stair entry','Parking side of stair entrance','Stair approach and parking bay',[134,170,-39],[359,103,-165],'7′11″'],
 ['Side passage','Front corner on parking side','Side gate and passage beside bedroom',[389,164,330],[444,53,87],'7′8″']
 ]

 const mounts=new T.Group()
 points.forEach(([,,,xyz,target])=>{
   const body=new T.Group()
   body.position.set(...xyz)
   body.lookAt(...target)
   mounts.add(body)
   function part(geometry,color,z){
    const mesh=new T.Mesh(geometry,new T.MeshStandardMaterial({color}))
    mesh.position.z=z
    body.add(mesh)
   }
   part(new T.BoxGeometry(11,10,19),0xfafafa,-2)
   part(new T.BoxGeometry(10,9,3),0x182428,8)
   part(new T.SphereGeometry(3,16,10),0x286086,10)
 })
 const open=document.createElement('button')
 open.textContent='CCTV'
 open.style.cssText='position:fixed;right:3%;top:46%;background:#103e38;color:white;box-shadow:0 2px 12px #0003'
 open.onclick=()=>location.search='?cctv'
 if(!new URLSearchParams(location.search).has('cctv')){
  site.add(mounts)
  document.body.append(open)
  const overlay=document.createElement('div')
  overlay.id='cameraMounts'
  document.body.append(overlay)
  const style=document.createElement('style')
  style.textContent=`
   #cameraMounts{position:fixed;inset:0;pointer-events:none;display:none;overflow:hidden}
   .outside:not(.walking):not(.street) #cameraMounts{display:block}
   #cameraMounts button{position:absolute;pointer-events:auto;display:flex;gap:4px;align-items:center;background:#ffbd58;color:#142828;font:bold 12px Arial;padding:5px 8px;border:2px solid white;box-shadow:0 2px 7px #0005;transform:translate(-50%,-50%)}
   #cameraMounts button:hover{background:white}
   #cameraMounts i{position:absolute;height:2px;background:#ffb33d;transform-origin:left;box-shadow:0 0 2px #142828}
   #cameraMounts em{position:absolute;width:8px;height:8px;background:#ffac28;border:1px solid white;border-radius:50%;transform:translate(-50%,-50%)}
  `
  document.body.append(style)
  const labels=points.map(([name,,,xyz,target],i)=>{
   const line=document.createElement('i'),dot=document.createElement('em'),button=document.createElement('button')
   button.title='0'+(i+1)+' · '+name
   button.setAttribute('aria-label',button.title)
   button.innerHTML='<svg width="17" height="15" viewBox="0 0 24 20" fill="currentColor"><path d="M2 0l19 6-3 8L0 8zm19 9 3-1-3 9-2-3zM7 12l3 1-2 5H2v-3h4z"/></svg>0'+(i+1)
   button.onclick=()=>location.search='?cctv='+(i+1)
   overlay.append(line,dot,button)
   return {line,dot,button}
  })
  site.onAfterRender=()=>{
   mounts.visible=!spread
   overlay.hidden=spread
   if(spread||street)return
   const used=[]
   labels.forEach(({line,dot,button},i)=>{
    const v=mounts.children[i].position.clone().project(eye)
    const x=(1+v.x)*innerWidth/2,y=(1-v.y)*innerHeight/2
    const off=v.z>1||v.z< -1||Math.abs(v.x)>1||Math.abs(v.y)>1
    for(const el of [line,dot,button])el.style.visibility=off?'hidden':'visible'
    if(off)return
    const [dx,dy]=[[-70,-36],[-40,44],[60,-49],[-47,-64],[64,-27]][i]
    const X=Math.max(32,Math.min(innerWidth-32,x+dx))
    let Y=Math.max(30,Math.min(innerHeight-92,y+dy))
    while(used.some(([u,v])=>Math.abs(u-X)<62&&Math.abs(v-Y)<34))Y-=35
    used.push([X,Y])
    for(const el of [line,dot])Object.assign(el.style,{left:x+'px',top:y+'px'})
    line.style.width=Math.hypot(X-x,Y-y)+'px'
    line.style.transform='rotate('+Math.atan2(Y-y,X-x)+'rad)'
    Object.assign(button.style,{left:X+'px',top:Y+'px'})
   })
  }
  update()
  document.querySelector('style').append('.walking button[style]{display:none}')
  return
 }
 prepareWalk()
 walkWorld.fog=null
 walkWorld.add(mounts)
 document.title='House 01 · CCTV'
 const panel=document.createElement('div')
 document.body.className='security'
 document.body.append(panel)
 panel.innerHTML=`<style>
 .security> :is(header,footer,nav,#walk,#real,#tags,#drawing){display:none!important}
 .security{background:#182b30;overflow:hidden;color:#fff}
 .security canvas{cursor:default;background:linear-gradient(#99b9cd,#f4e8ce)}
 #bar,#info{position:fixed;background:#10272af5;padding:13px 18px;border-radius:16px;left:50%;transform:translateX(-50%);width:max-content;max-width:94vw;text-align:center;line-height:1.55}
 #bar{top:10px}#info{bottom:10px}#bar button{padding:8px 11px}#bar button:hover,#bar .on,.pin{background:#ffba60;color:#162623}
 #info small{color:#cbddd9}.pin{position:fixed;transform:translate(-50%,-50%);padding:0;width:32px;height:32px;font-weight:bold;border:2px solid white;box-shadow:0 2px 6px #0006}
 #bar a{color:white;margin:0 8px}#bar b{margin-right:12px}
 @media(max-width:650px){#bar button{padding:7px}#bar b{display:block}#info{font-size:12px}.pin{width:26px;height:26px}}
 </style><div id="pins"></div><div id="bar"><b>House 01 / CCTV</b><button>Map</button><a href="./index.html">Exit</a><div id="numbers"></div></div><div id="info"></div>`
 const buttons=[...$('bar').querySelectorAll('button')]
 const pins=points.map(([name],i)=>{
  const pin=document.createElement('button'),btn=document.createElement('button')
  pin.className='pin'
  pin.textContent=btn.textContent=String(i+1).padStart(2,'0')
  pin.title=btn.title=name
  $('pins').append(pin);$('numbers').append(btn);buttons.push(btn)
  pin.onclick=()=>select(i+1)
  return pin
 })
 // Checked against ground-floor geometry at the simulated 115° field of view.
 const visibleFrom=[[2],[1,5],[4],[3],[]]
 let current=0
 function select(i){
  current=i
  buttons.forEach((btn,j)=>btn.classList.toggle('on',i===j))
  const p=points[i-1]
  $('info').innerHTML=p?`<b>0${i} · ${p[0]}</b><br>${p[1]} · ${p[5]} above local floor<br>${p[2]}<small>Seen by ${visibleFrom.flatMap((ids,j)=>ids.includes(i)?["0"+(j+1)]:[]).join(", ")} · 115° simulation</small>`:
  `<b>Ground floor · Five cameras</b><br>Select a numbered mount for its camera view.<small>Pedestrian gates shown open</small>`
  update()
 }
 buttons.forEach((btn,i)=>btn.onclick=()=>select(i))
 const lens=new T.PerspectiveCamera(68,16/9,1,8500)
 lens.fov=2*Math.atan(Math.tan(57.5*Math.PI/180)*9/16)*180/Math.PI
 const map=new T.OrthographicCamera(-1,1,1,-1,1,6000)
 r.shadowMap.enabled=false
 window.renderCCTV=()=>{
  const w=innerWidth,h=innerHeight,overview=current===0
  rooms3.forEach((g,i)=>g.visible=i===0)
  streetParts.visible=false
  mounts.children.forEach((body,i)=>body.visible=i!==current-1)
  pins.forEach(pin=>pin.hidden=!overview)
  let height=h,width=w
  r.clippingPlanes=[]
  if(overview){
   const s=Math.min(w/1120,Math.max(100,h-220)/1100)
   const y=0
   Object.assign(map,{left:-w/2/s,right:w/2/s,top:h/2/s,bottom:-h/2/s})
   map.position.set(80,y+2200,770);map.lookAt(80,y,135);map.updateProjectionMatrix();map.updateMatrixWorld()
   r.clippingPlanes=[new T.Plane(new T.Vector3(0,-1,0),y+181)]
   points.forEach((p,i)=>{
    const v=new T.Vector3(...p[3]).project(map)
    pins[i].style.left=((1+v.x)*w/2)+'px';pins[i].style.top=(1-v.y)*h/2+'px'
   })
  }else{
   const p=points[current-1]
   lens.position.set(...p[3]);lens.lookAt(...p[4]);lens.updateProjectionMatrix()
   width=Math.min(w,Math.max(120,h-244)*16/9);height=width*9/16
  }
  if(!overview){
   lens.updateMatrixWorld()
   for(const id of visibleFrom[current-1]){
    const v=mounts.children[id-1].position.clone().project(lens)
    const pin=pins[id-1]
    pin.hidden=false
    pin.style.left=(w+v.x*width)/2+'px'
    pin.style.top=((h-v.y*height)/2+Math.min(34,height*.13))+'px'
   }
  }
  r.setSize(width,height)
  r.domElement.style.margin='auto'
  r.render(walkWorld,overview?map:lens)
 }
 const selected=Number(new URLSearchParams(location.search).get('cctv'))
 select(Number.isInteger(selected)&&selected>=1&&selected<=points.length?selected:0)
})()
