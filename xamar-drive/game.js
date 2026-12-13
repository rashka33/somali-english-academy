'use strict'
const T=THREE,S=new T.Scene,C=new T.PerspectiveCamera(54,1,.08,430),R=new T.WebGLRenderer({antialias:false,powerPreference:"high-performance"}),$=id=>document.getElementById(id)
document.body.append(R.domElement)
R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.04
S.background=new T.Color(0xa4d1ef);S.fog=new T.FogExp2(0xe2dbcf,.0095)
let quality=navigator.hardwareConcurrency<=4?.8:1.25
function size(){C.aspect=innerWidth/innerHeight;C.updateProjectionMatrix();R.setPixelRatio(Math.min(quality,1450/innerWidth));R.setSize(innerWidth,innerHeight)}
onresize=size;size()
S.add(new T.HemisphereLight(0xd5e5ff,0xe5cba5,1.46))
let sun=new T.DirectionalLight(0xffedde,3.35);sun.position.set(-40,60,28);S.add(sun,sun.target)
const {sin,cos,abs,min,max,exp,hypot}=Math,clamp=(x,a,b)=>min(b,max(a,x)),smooth=(a,b,k)=>a+(b-a)*(1-exp(-k*dt))
let seed=726,rand=()=> (seed=seed*16807%2147483647)/2147483647
const cube=new T.BoxGeometry(),round=new T.CylinderGeometry(.5,.5,1,16),ball=new T.SphereGeometry(.5,10,8),dark=0x191d20,white=0xeee9d9
function group(parent=S){let g=new T.Group;parent.add(g);return g}
function box(g,x,y,z,w,h,d,col,geo=cube){let m=new T.Mesh(geo,col.isMaterial?col:new T.MeshStandardMaterial({color:col}));m.position.set(x,y,z);m.scale.set(w,h,d);g.add(m);return m}
function batch(g){
 let sets=new Map
 for(let m of [...g.children])if(m.isMesh&&!m.material.map&&!m.material.transparent&&!m.material.keep){
 let key=m.geometry.uuid+(g===city||g===trim?'/'+Math.floor(m.position.x/100)+'/'+Math.floor(m.position.z/100):'')
 let a=sets.get(key)||[];a.push(m);sets.set(key,a);g.remove(m)}
 for(let a of sets.values()){let geo=a[0].geometry;let b=new T.InstancedMesh(geo,new T.MeshLambertMaterial(),a.length);a.forEach((m,i)=>{m.updateMatrix();b.setMatrixAt(i,m.matrix);b.setColorAt(i,m.material.color)});g.add(b)}
}
function texture(w,h,draw){let c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);let t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;return t}
function label(g,x,y,z,w,h,str,rot=0,bg='#fff6df',fg='#115283'){
 let map=texture(512,96,c=>{c.fillStyle=bg;c.fillRect(0,0,512,96);c.fillStyle=fg;c.font='bold 67px Arial';c.textAlign='center';c.fillText(str,256,72,485)})
 let m=box(g,x,y,z,w,h,1,new T.MeshBasicMaterial({map}),new T.PlaneGeometry());m.rotation.y=rot;return m}
const trim=group(),city=group(),walls=[],axes=[-300,-200,-100,0],rows=[-200,-100,0,100,200]
function solid(x,z,w,d){walls.push([x,z,w/2,d/2])}
const loader=new T.TextureLoader()
function photo(name,repeat=1){
 let t=loader.load('art/'+name+'.jpg')
 t.anisotropy=4;t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(repeat,repeat)
 if(name!=='normal')t.colorSpace=T.SRGBColorSpace
 return t
}
const probox=photo('car'),fleet=photo('fleet'),shops=photo('shops'),skyMap=photo('sky')
skyMap.mapping=T.EquirectangularReflectionMapping;S.background=skyMap
let roadTex=photo('asphalt'),norm=photo('normal')
for(let t of [roadTex,norm])t.repeat.set(23,30)
const paving=box(city,-150,-.12,0,326,.24,426,new T.MeshStandardMaterial({map:roadTex,normalMap:norm,normalScale:new T.Vector2(.55,.55),roughness:.84,color:0xd7d5d4}))
paving.receiveShadow=true
// Merge UV-mapped architecture into neighborhood chunks
const facades=new Map()
function facade(x,z,a,w,h,id){
 let key=Math.floor(x/80)+'/'+Math.floor(z/80),chunk=facades.get(key)||{xyz:[],uv:[]}
 facades.set(key,chunk)
 for(let [u,v] of [[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]]){
 chunk.xyz.push(x+cos(a)*(u-.5)*w,.16+h*v,z-sin(a)*(u-.5)*w)
 chunk.uv.push((id%2+.012+.976*u)*.5,1-(Math.floor(id/2)+.012+.976*(1-v))*.5)}
}
function shopBlock(x,z,h){
 for(let s of [-1,1]){
 let a=s*Math.PI/2
 for(let k of [-4.5,4.5]){
 let id=x===-220&&s===1&&z<0?3:Math.floor(rand()*3)
 facade(x+s*9.04,z+k,a,9,7.5,id)
 facade(x+k,z+s*9.04,s===1?0:Math.PI,9,7.5,Math.floor(rand()*3))
 if(h>9)for(let i of [-2.6,0,2.6]){
 box(city,x+s*9.02,9.5,z+k+i,.15,1.85,1.27,0x394348)
 box(city,x+s*9.1,8.51,z+k+i,.4,.13,1.58,white)
 box(city,x+k+i,9.5,z+s*9.02,1.25,1.85,.14,0x3c464a)}
 }
 box(city,x,h,z+s*9,18.3,.29,.43,white)
 box(city,x+s*9,h,z,.43,.29,18.3,white)
 }
 if(rand()<.5)box(city,x+4,h+.92,z+2,2,1.9,2,0x373732,round)
}
function finishShops(){
 let mat=new T.MeshLambertMaterial({map:shops})
 for(let {xyz,uv} of facades.values()){
 let g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeVertexNormals()
 let m=new T.Mesh(g,mat);m.receiveShadow=true;city.add(m)}
}

box(city,-145,-.42,0,335,.5,435,0xdec494)
let sea=box(S,225,-.44,0,405,.3,850,0x198d9d)
for(let x of axes)for(let z=-190;z<200;z+=10)if(z%100)box(city,x,.009,z,.13,.015,3,white)
for(let z of rows)for(let x=-290;x<0;x+=10)if(x%100)box(city,x,.009,z,3,.015,.13,white)
for(let x of [-250,-150,-50])for(let z of [-150,-50,50,150]){
 solid(x,z,78,78);box(city,x,.08,z,82,.16,82,0xc7b69e)
 for(let i=-30;i<=30;i+=20)for(let j=-30;j<=30;j+=20){
 if(abs(i)<30&&abs(j)<30)continue
 if(x===-50&&z===-50)continue;let h=7.7+Math.floor(rand()*2)*3.7
 box(city,x+i,h/2,z+j,18,h,18,[white,0xd7c7ad,0xe2d7c4][Math.floor(rand()*3)])
 shopBlock(x+i,z+j,h)
 }}
finishShops()
for(let x of [0,-100,-200])for(let z of [-150,-50,50,150])
 box(city,x-8,.08,z,2,.16,82,0xc7b69e)
box(city,9.97,.08,0,1.63,.16,418,0xdac8ac)
batch(city)
let wear=texture(256,256,c=>{
 c.fillStyle='#eee9de';c.fillRect(0,0,256,256)
 for(let j=0;j<18000;j++){c.fillStyle='rgba(77,63,48,'+rand()*.18+')';c.fillRect(rand()*256,rand()*256,1,rand()*5)}
 for(let i=0;i<90;i++){c.fillStyle='#6c584512';c.fillRect(rand()*256,220+rand()*35,rand()*12,40)}
})
for(let m of city.children)if(m.isInstancedMesh){m.material.map=wear}

const specs=[['Probox',1.69,4.2,1.52,.57,-.12,.47],['Fielder',1.7,4.4,1.46,.62,-.08,.39],['Land Cruiser',1.98,4.95,1.95,.77,-.18,.45],['Mark II',1.76,4.76,1.4,.61,-.09,.25],['Bajaaj',1.32,2.64,1.71,.48,-.27,.46]]
let cars=[]
// Cross sections: height in the side atlas, longitudinal limits, half-width,
// rear/front atlas heights and half widths. UVs follow the sheet metal.
const profiles=[
 [311,940,[[1170,11,1240,.93,645,290,645,295],[1090,6,1247,.99,556,302,550,303],[1000,22,1244,1,458,300,420,300],[948,48,1233,1,389,297,369,293],[901,312,1214,.975,301,290,280,251],[847,380,1199,.94,229,282,214,239],[765,486,1176,.87,129,255,115,213],[741,520,1145,.80,95,218,95,187]],[[201,1145,104],[1040,1145,104]],0xe2e0db],
 [839,1116,[[250,11,688,.94,241,126,245,118],[192,9,690,1,188,128,188,123],[153,32,684,1,147,126,147,118],[124,189,672,.97,114,119,106,104],[86,254,643,.91,77,107,72,97],[49,353,604,.83,42,89,37,79],[40,401,560,.76,34,72,32,62]],[[134,237,52],[566,237,52]],0xadb5be],
 [826,1112,[[530,15,673,.95,527,130,532,127],[465,10,670,1,466,133,460,128],[425,20,664,.99,422,129,421,124],[400,193,646,.96,397,118,393,108],[356,258,624,.90,351,104,350,96],[327,324,597,.82,326,87,323,82],[319,356,561,.77,319,72,319,68]],[[128,535,59],[528,535,59]],0xd9d6ca],
 [825,1110,[[813,14,675,.95,809,126,805,128],[758,12,674,1,758,130,753,132],[710,55,670,.99,710,125,709,120],[692,207,656,.96,681,109,685,103],[680,227,583,.94,674,104,675,100],[645,288,512,.86,644,95,641,85],[630,342,456,.76,622,73,624,65]],[[131,797,51],[537,797,51]],0x41444c],
 [797,1108,[[1181,156,608,.89,1163,139,1179,109],[1106,127,604,1,1106,135,1110,117],[1033,119,600,.99,1030,131,1023,115],[996,133,600,.96,993,127,990,113],[915,185,589,.94,914,118,917,110],[879,222,545,.84,875,97,873,95],[869,267,477,.72,868,74,867,72]],[[80,1195,47],[535,1197,47]],0x252425]
]
const bodyCache=[],tireGeo=new T.CylinderGeometry(.5,.5,1,24).rotateZ(Math.PI/2)
function fleetMesh(type,w,l,h,r){
 if(bodyCache[type])return bodyCache[type]
 const [rx,fx,rows,tires,roof]=profiles[type],first=rows[0],last=rows.at(-1),lo=type===4?95:0,span=type===4?520:first[2]+10
 let xyz=[],uv=[],indices=[],openIndices=[],map=type?fleet:probox
 function quad(a,b,c,d){
 let i=xyz.length/3
 for(let [x,y,z,u,v] of [a,b,c,d]){xyz.push(x,y,z);uv.push(u/1254,1-v/1254)}
 indices.push(i,i+1,i+2,i,i+2,i+3)}
 function edge(row,s,q,k){
 let [py,left,right,width,ry,rw,fy,fw]=row
 let y=.17+(h-.17)*(first[0]-py)/(first[0]-last[0]),z=((q>0?right:left)-lo)/span-.5
 let x=s*w*.5*width
 let corner=k===1?.94:k===2?.65:k===3?0:1
 let depth=(k===0?.033:k===1?.012:k===2?.003:0)
 return [x*corner,y,l*(z-q*depth),k===0?(q>0?right-6:left+6):(q>0?rx+s*rw*corner:fx-s*fw*corner),k===0?py:q>0?ry:fy]}
 for(let i=1;i<rows.length;i++)for(let s of [-1,1]){
 let a=rows[i-1],b=rows[i]
 function side(row,t){
 let p=edge(row,s,-1,0),e=edge(row,s,1,0)
 return [p[0],p[1],p[2]+(e[2]-p[2])*t,p[3]+(e[3]-p[3])*t,p[4]]}
 let windowBand=i>=(type===0?5:4)&&i<rows.length-1
 let startSide=indices.length
 for(let [u,v] of type===4&&i<5?[[0,.15],[.72,1]]:[[0,1]])quad(side(a,u),side(a,v),side(b,v),side(b,u))
 if(!windowBand)openIndices.push(...indices.slice(startSide))
 else for(let [u,v] of (type===4?[[0,.035],[.72,1]]:[[0,.055],[.46,1]])){
 let n=indices.length
 quad(side(a,u),side(a,v),side(b,v),side(b,u))
 openIndices.push(...indices.splice(n))
 }
 for(let q of [-1,1])for(let j=0;j<3;j++){
 let n=indices.length
 let start=row=>{let e=edge(row,s,q,j);if(!j)e.splice(3,2,q>0?rx+s*row[5]:fx-s*row[7],q>0?row[4]:row[6]);return e}
 quad(start(a),edge(a,s,q,j+1),edge(b,s,q,j+1),start(b))
 if(q>0||!windowBand||j===0)openIndices.push(...indices.slice(n))}
 }
 let geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(indices);geo.computeVertexNormals()
 let mat=new T.MeshStandardMaterial({map,roughness:.3,metalness:.14,envMap:skyMap,envMapIntensity:.53,side:T.DoubleSide})
 let rim=new T.CircleGeometry(.5,32),u=rim.attributes.uv,[cx,cy,rad]=tires[1]
 for(let i=0;i<u.count;i++)u.setXY(i,(cx+(u.getX(i)-.5)*2*rad)/1254,1-(cy-(u.getY(i)-.5)*2*rad)/1254)
 rim.rotateY(Math.PI/2)
 let open=geo.clone();open.setIndex(openIndices);open.computeVertexNormals()
 return bodyCache[type]={geo,open,mat,rim,rimMat:new T.MeshLambertMaterial({map,side:T.DoubleSide}),lo,span,last,tires,roof}
}
function car(type,x,z,a,v=0){
 let [name,w,l,h,r]=specs[type],g=group(),shell=group(g),wheels=[],t=type===4
 let o={id:cars.length,g,shell,wheels,type,name,x,z,a,v,w,l,h,hp:100,ai:v};cars.push(o)
 let {geo,mat,rim,rimMat,lo,span,last,tires,roof}=fleetMesh(type,w,l,h,r)
 o.body=box(shell,0,0,0,1,1,1,mat,geo)
 o.body.receiveShadow=false
 let rz=((last[1]+last[2])*.5-lo)/span-.5,rl=(last[2]-last[1])/span*l
 box(shell,0,h-.018,rz*l,w*last[3]*.99,.047,rl,roof)
 box(shell,0,.21,0,w*.88,.12,l*.92,0x101116)
 if(t){box(shell,0,.45,-.99,.10,.60,.11,0x302a29).rotation.x=.35;box(shell,0,.56,.19,.94,.13,.67,dark);box(shell,0,.78,.48,1,.55,.14,dark);}
 o.lamp=new T.MeshBasicMaterial({color:0xff1604,transparent:true,opacity:.1});o.lamp.keep=true
 for(let s of [-1,1]){
 box(shell,s*w*.52,h*.61,-l*.23,.22,.14,.165,dark,ball)
 box(shell,s*w*.52,h*.61,-l*.23+.05,.17,.1,.055,0x83939d,ball)
 if(type===2)box(shell,s*w*.34,h+.046,rz*l,.05,.068,rl*.94,dark)
 if(type===0)box(shell,s*w*.325,h+.018,rz*l,.033,.032,rl*.94,0x666660)
 if(!t){
 box(shell,s*w*.344,h*.423,-l*.486,.23,.048,.025,0xffedc7)
 }
 let tail=[.43,.43,.375,.326,.32][type]
 box(shell,s*w*tail,h*[.41,.56,.51,.58,.34][type],l*[.476,.476,.468,.474,.43][type],w*[.083,.092,.162,.25,.092][type],t?.08:.09,.04,o.lamp)
 for(let q of [-1,1]){
 if(t&&q<0&&s<0)continue
 let pivot=group(g);pivot.position.set(t&&q<0?0:s*(w*.5-.075),r/2,((tires[q>0?1:0][0]-lo)/span-.5)*l)
 let wheel=group(pivot);wheels.push({pivot,wheel,q})
 box(wheel,0,0,0,.205,r,r,0x131314,tireGeo)
 box(wheel,s*.106,0,0,1,r,r,rimMat,rim)
 }}
 batch(shell)
 o.scrapes=group(shell)
 for(let side of [-1,1])for(let i=0;i<3;i++)
 box(o.scrapes,side*w*.499,h*.42+i*.025,l*.24+i*.08,.012,.014,.45-i*.08,i===0?0x342f2e:0xa7a19a).rotation.x=.09
 batch(o.scrapes);o.scrapes.visible=false
 box(g,0,.026,0,w*1.75,l*1.57,1,shade,new T.PlaneGeometry()).rotation.x=-Math.PI/2
 return o
}

// A coastal strip, with the market inland and a protected mosque courtyard
const people=[],cloth=[0x974f30,0x327673,0xb79345,0x374962]
const leafTex=texture(512,128,c=>{
 for(let s of [-1,1])for(let i=0;i<100;i++){
 let x=i*4.9,b=(18+rand()*46)*sin(i*.028+.35)
 c.fillStyle=['#476126','#74853a','#515922','#859046'][i%4]
 c.beginPath();c.moveTo(x,64);c.lineTo(x+23+rand()*31,64+s*b);c.lineTo(x+7,64);c.fill()}
 c.fillStyle='#8b853b';c.fillRect(0,62,510,4)})
const blade=new T.PlaneGeometry(1,1,10,1)
blade.translate(.5,0,0);blade.rotateX(-Math.PI/2)
for(let i=0;i<blade.attributes.position.count;i++){
 let v=blade.attributes.position,x=v.getX(i);v.setY(i,.53*x-.89*x*x)}
blade.computeVertexNormals()
let leaves=[]
function palm(x,z){
 let h=5+rand()*4
 for(let k=0;k<7;k++)box(trim,x+.45*(k/7)**2,h*(k+.5)/7,z,.44-k*.022,h/7+.09,.44-k*.022,k%2?0x735338:0x907052,round).rotation.z=-.015*k
 for(let i=0;i<20;i++){
 let m=new T.Object3D();m.position.set(x+.41,h,z)
 m.rotation.order='YXZ';m.rotation.y=i*2.4+z;m.rotation.z=rand()*1.1-.42
 m.scale.set(2.65+rand()*1.42,3,1.12);m.updateMatrix();leaves.push(m.matrix)}
}
function greenery(){
 let m=new T.InstancedMesh(blade,new T.MeshLambertMaterial({map:leafTex,side:T.DoubleSide,alphaTest:.42}),leaves.length)
 leaves.forEach((e,i)=>m.setMatrixAt(i,e));m.castShadow=true;S.add(m)
}
function person(g,tint,style){
 const skin=style%2?0x583325:0x704330,denim=0x263346
 function oval(parent,x,y,z,w,h,d,c){return box(parent,x,y,z,w,h,d,c,ball)}
 oval(g,0,1.19,0,.47,.66,.295,tint)
 oval(g,0,1.39,0,.51,.21,.26,tint)
 oval(g,0,.97,0,.39,.31,.27,denim)
 oval(g,0,1.49,0,.142,.21,.152,skin)
 oval(g,0,1.642,-.017,.221,.292,.24,skin)
 oval(g,0,1.719,.006,.231,.17,.25,0x1a1512)
 oval(g,0,1.62,-.134,.036,.056,.05,skin)
 if(style===0){
 box(g,0,1.75,0,.246,.1,.252,0xe6dece,round)
 box(g,0,1.74,-.14,.21,.022,.15,0xe6dece,ball)
 oval(g,0,1.21,.145,.33,.46,.19,0x584332)
 for(let side of [-1,1])oval(g,side*.13,1.33,.082,.042,.35,.19,0x3f362a)
 oval(g,0,1.28,.225,.13,.047,.03,0x26221b)
 oval(g,0,1.12,.22,.23,.16,.07,0x8a6646)
 }
 if(style===2){oval(g,0,1.57,.042,.32,.52,.35,tint);box(g,0,.65,0,.73,.95,.71,tint,new T.CylinderGeometry(.26,.45,1,14))}
 let bones=[]
 for(let s of [-1,1]){
 oval(g,.114*s,1.64,.007,.035,.07,.052,skin)
 let arm=group(g),leg=group(g),shin=group(leg)
 arm.position.set(s*.239,1.39,0);leg.position.set(s*.108,.942,0);shin.position.y=-.431
 oval(arm,0,-.144,0,.138,.39,.154,tint)
 oval(arm,0,-.433,-.043,.094,.346,.108,skin).rotation.x=.24
 oval(arm,0,-.637,-.094,.08,.153,.106,skin)
 oval(leg,0,-.21,0,.198,.572,.232,denim)
 oval(shin,0,-.209,0,.148,.491,.174,denim)
 oval(shin,0,-.445,-.066,.153,.132,.287,0x211f20)
 for(let node of [arm,leg,shin])batch(node)
 bones.push({arm,leg,shin,s})
 }
 batch(g)
 g.traverse(m=>{if(m.isMesh)m.castShadow=true})
 if(style===0)box(g,0,.032,0,.94,1.23,1,shade,new T.PlaneGeometry()).rotation.x=-Math.PI/2
 g.userData.stride=(t,speed)=>{for(let {arm,leg,shin,s} of bones){
 let f=sin(t)*s*speed;leg.rotation.x=f*.51;arm.rotation.x=-f*.45;shin.rotation.x=-max(0,cos(t)*s)*speed*.69}}
}

for(let z=-205;z<210;z+=15){
 palm(13,z)

 if(z%100>12||z%100< -12)palm(-10,z)
}
for(let x of axes)for(let z of [-150,-50,50,150]){
 let market=x===-200&&z<0
 if(x===-300)continue
 for(let j=-30;j<=30;j+=10){
 let a=x-11,b=z+j,c=cloth[Math.floor(rand()*4)]
 if(x===0&&z===-50)continue
 if(z+j!==0&&j%20===0){
 box(trim,a+.78,2.67,b+4,1.6,.075,7.5,c).rotation.z=-.18
 for(let k of [-1,1])box(trim,a+1.5,1.34,b+4+k*3.66,.05,2.54,.05,0x685648)}
 
 if(market){
 box(trim,a+1.5,.71,b,1.42,1.1,6,0x99653e)
 for(let k of [-2,0,2])box(trim,a+2.23,.71,b+k,.05,1.1,.09,0x6d4228)
 for(let k of [.24,.73,1.18])box(trim,a+2.23,k,b,.05,.06,6,0x744328)
 for(let k=0;k<18;k++)box(trim,a+1+rand(),1.3,b+rand()*5-2.5,.42,.45,.42,k%2?0xb74821:0xe9b433,ball)
 }
 if(j%30===0)rand()
 }}
// Lighthouse
box(trim,19,2,49,12,4.6,13,0xc2ad93)
for(let j=0;j<4;j++)box(trim,19,5+j*3,49,6-j*.52,3.1,6-j*.52,0xd9cab0,round)
box(trim,19,15.5,49,5.8,.45,5.8,white,round)
box(trim,19,17,49,3.6,2.7,3.6,0x455359,round)
box(trim,19,19,49,5,2,5,0x8c5a40,new T.ConeGeometry(.5,1,12))
for(let s of [-1,1])for(let z of [-210,210])box(trim,-150,.44,z,325,.9,.5,0xc6b393)
box(trim,-311,.44,0,.6,.9,420,0xc6b393)
box(trim,-50,3,-50,77,6,76,white)
for(let z=-84;z< -12;z+=4){
 box(trim,-11.4,2,z,.25,4,2.6,0x655849)
 box(trim,-11.4,4,z,.28,2.6,2.6,0x655849,ball)
 box(trim,-11.6,6,z,1,1.4,1.5,white)}
box(trim,-20,12,-24,5,24,5,white,round)
for(let y of [14,20,24])box(trim,-20,y,-24,6,.55,6,0xdfd3b7,round)
box(trim,-20,26,-24,5,4,5,0xaba488,new T.ConeGeometry(.5,1,16))
label(trim,-11,5,-27,12,1.55,"Masjidka Arba'a Rukun",Math.PI/2)
const flags=[]
const rock=new T.DodecahedronGeometry(.5,0)
// Coastal road furniture and utility lines
for(let z=-204;z<=204;z+=24){
 box(trim,10.85,4.2,z,.122,8.4,.122,0x655f54,round)
 box(trim,10.85,.51,z,.26,1,.26,0x564f47,round)
 box(trim,9.93,8.57,z,2.04,.096,.096,0x655f54).rotation.z=-.27
 box(trim,8.7,8.8,z,.94,.145,.31,0x55514a,ball)
 box(trim,8.67,8.756,z,.87,.104,.28,0xf3e8c0,ball)
 if(z<200){
 for(let j=0;j<3;j++)for(let k=0;k<6;k++){
 let y=i=>6.8+.27*j-.83*sin(i*Math.PI/6)
 box(trim,-9.48,(y(k)+y(k+1))*.5,z+2+4*k,.024,.027,4.05,0x272522).rotation.x=-Math.atan((y(k+1)-y(k))/4)
 }}
 box(trim,-9.48,3.85,z,.17,7.7,.17,0x634c3a,round)
 for(let j=0;j<3;j++)box(trim,-9.48,6.8+.27*j,z,.57,.07,.11,0x443e38)
}
for(let z=-209;z<210;z+=3){
 box(trim,11.7,.195,z,1.8,.39,2.965,z%2?0xb5aa96:0x988e7e)
 box(trim,12.26,.59,z,.4,.74,.46,0xeee3cb)
 for(let y of [.65,.9])box(trim,12.28,y,z,.1,.075,3,0x68645a)
 if(rand()<.7)box(trim,22+rand()*2,-.31,z,rand()*3+1,rand()*1.8+1,rand()*3,0x96836e,rock)
}
for(let z=-190;z<=190;z+=10){
 if(z%100)for(let s of [-1,1])box(trim,s*6.42,.007,z,.085,.01,9.88,0xb6ae9c)
}
for(let z of [155,55,-45,-145]){
 box(trim,-9.65,4.96,z,.062,9.9,.062,0xb5b6b3,round)
 let flag=texture(256,160,c=>{c.fillStyle='#4189cf';c.fillRect(0,0,256,160);c.fillStyle='white';c.beginPath();for(let i=0;i<10;i++){let a=i*Math.PI/5,r=i%2?20:51;c.lineTo(128+r*sin(a),80-r*cos(a))}c.fill()})
 let mesh=box(S,-8.17,8.85,z,2.95,1.85,1,new T.MeshLambertMaterial({map:flag,side:T.DoubleSide}),new T.PlaneGeometry(1,1,16,2));flags.push(mesh)
}

// Overhead directions face approaching drivers.
function direction(x,z,text,a=0){
 let across=a===Math.PI/2
 label(trim,x,4.9,z,8,1.65,text,a, '#07584c','#fff9df').name='Bakaaro'
 box(trim,x,5.8,z,across?.12:16,.13,across?16:.12,0x616969)
 for(let side of [-8,8])box(trim,x+(across?0:side),2.9,z+(across?side:0),.13,5.8,.13,0x616969)
}
direction(0,116,'↑ Bakaaro')
direction(0,16,'↑ Bakaaro')
direction(0,-82,'← Bakaaro')
direction(-83,-100,'↑ Bakaaro',Math.PI/2)
direction(-182,-100,'← Bakaaro',Math.PI/2)
direction(-200,-82,'Bakaaro',Math.PI)
// Keep produce and counters on the shop side of the walking strip.
function fruitStand(x,z,sideways=false){
 function piece(u,y,v,w,h,d,color){
 box(trim,x+(sideways?v:u),y,z+(sideways?u:v),sideways?d:w,h,sideways?w:d,color)
 }
 piece(0,.65,0,1.2,1,4,0x90512e)
 for(let i=-3;i<=3;i++){
 piece(0,1.32,i*.53,.98,.38,.49,i%2?0xffac22:0xc94626)
 piece(0,2.58,i*.65,2,.13,.65,i%2?white:0x14867b)
 }
 for(let v of [-2,2])piece(-.5,1.38,v,.08,2.5,.08,dark)
 solid(x,z,sideways?4:1.2,sideways?1.2:4)
}
for(let z of [-150,50,150])for(let j of [-20,20])fruitStand(-9.65,z+j)
for(let z of [-150,-50,50,150])fruitStand(-109.65,z-20)
const avenues=[]
for(let z of [-100,0,100])for(let x of [-50,-150,-250]){
 if(z===0&&x===-50)continue
 avenues.push([x,z])
 box(trim,x,.08,z-8,82,.16,2,0xc7b69e)
 for(let j of [-20,20])fruitStand(x+j,z-9.65,true)
}
batch(trim)
greenery()
R.shadowMap.autoUpdate=false;R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap
sun.castShadow=true;sun.shadow.mapSize.set(768,768);sun.shadow.bias=-.00045;sun.shadow.normalBias=.028
Object.assign(sun.shadow.camera,{left:-32,right:32,top:32,bottom:-32,near:2,far:155})
sun.shadow.camera.updateProjectionMatrix()
for(let root of [city,trim])root.traverse(m=>{if(m.isInstancedMesh){m.castShadow=true;m.receiveShadow=true}})

let surf=texture(256,256,c=>{c.fillStyle='#147587';c.fillRect(0,0,256,256);for(let i=0;i<5000;i++){c.fillStyle='#b3fff84a';c.fillRect(rand()*256,rand()*256,1,rand()*18)}})
surf.repeat.set(34,37);sea.material.map=surf;sea.material.color.set(0xffffff);sea.material.roughness=.26;sea.material.envMap=skyMap;sea.material.envMapIntensity=.41;sea.material.normalMap=norm;sea.material.normalScale.set(.35,.64)
let shadow=texture(64,64,c=>{let g=c.createRadialGradient(32,32,5,32,32,32);g.addColorStop(0,'#0006');g.addColorStop(1,'#0000');c.fillStyle=g;c.fillRect(0,0,64,64)})
let shade=new T.MeshBasicMaterial({map:shadow,transparent:true,depthWrite:false})

let dust=Array.from({length:14},()=>{let m=box(S,0,0,0,1,1,1,new T.MeshBasicMaterial({color:0xc4b59f,transparent:true,depthWrite:false}),ball);m.visible=false;return m})
let particle=0
// Thin irregular patches reflect the sky
for(let j=0;j<16;j++){
 let m=box(S,-6+rand()*12,.013,rand()*390-195,1+rand(),.008,2+rand()*3,new T.MeshStandardMaterial({envMap:skyMap,roughness:.09,color:0x373639,envMapIntensity:.45}),round)
 m.rotation.y=rand()*.28}

// Street actors share three dynamic instance buffers, including vehicle occupants.
let economy=navigator.hardwareConcurrency<=4?2:0,slowFrames=0,steady=0
const parts=[new T.SphereGeometry(.5,8,6),cube,round].map(geo=>{
 const mesh=new T.InstancedMesh(geo,new T.MeshLambertMaterial(),1200)
 mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
 mesh.frustumCulled=false;mesh.count=0;S.add(mesh);return mesh
})
const joint=new T.Object3D(),base=new T.Object3D(),pigment=new T.Color()
function part(x,y,z,w,h,d,color,rx=0,rz=0,index=0){
 const mesh=parts[index],i=mesh.count++
 joint.position.set(x,y,z);joint.scale.set(w,h,d);joint.rotation.set(rx,0,rz)
 joint.updateMatrix();joint.matrix.premultiply(base.matrix)
 mesh.setMatrixAt(i,joint.matrix);mesh.setColorAt(i,pigment.set(color))
}
const dress=[0x187c89,0xd79835,0xdfe9ed,0xab4563,0x395985,0x60b794,0xeae0bd,0x81447b]
function resident(x,z,span=0,face=0,role='',tier=0){
 let i=people.length
 people.push({x,z,span,face,role,tier,phase:i*2.37,pace:.85+(i*7%11)*.061,
 tint:dress[i%8],skin:i%2?0x613826:0x804930,style:i%5,dodge:0})
}
function chat(x,z,tea=false){
 resident(x,z-.69,0,Math.PI,tea?'tea':'chat')
 resident(x,z+.69,0,0,tea?'tea':'chat')
 if(!tea&&z<0)resident(x-.83,z,0,-Math.PI/2,'chat',1)
}
for(let z of [-150,-50,50,150]){
 // Reserve individual walking ranges between corners and shop entrances.
 for(let i=-32;i<=32;i+=16){
 resident(9.85,z+i,6,0,i===16?'kid':'',i%32?1:0)
 if(z!==-50)resident(-7.95,z+i,6,0,'',i%32?1:0)
 if(z<0||i%32===0)resident(-207.56,z+i,6,0,'',i%32?1:0)
 resident(-108,z+i,6,0,'',i%32?1:0)
 }
 if(z!==-50)chat(-9.35,z+10,true)
 chat(-109.45,z+12)
 if(z<0){
 for(let i of [-25,-5,15,25])chat(-209.36,z+i)
 for(let i of [-30,-10,10,30])resident(-210.59,z+i,0,-Math.PI/2,'seller',1)
 }else chat(-209.45,z+10,true)
}
// Additional groups stay on the pavement, outside junction traffic.
const junctionPeople=people.slice()
for(let z of [-150,-50,50,150]){
 for(let j of [-29,-9,30]){
 if(z!==-50)chat(-9.25,z+j)
 chat(-109.3,z+j)
 }
}
for(let [x,z] of avenues){
 for(let j of [-30,-9,9,30])for(let side of [-1,1])
 resident(x+j+side*.69,z-9.35,0,side*Math.PI/2,'chat')
 for(let j of [-32,-16,0,16,32]){
 resident(x+j,z-7.75,6)
 people[people.length-1].across=true
 }
}
function head(y,z,skin,nod,look,cap){
 part(look*.38,y,z,.238,.30,.248,skin,nod)
 part(0,y+.094,z+.015,.25,.15,.26,cap?0xfff3d5:0x211b19,nod)
 part(look,y-.012,z-.12,.046,.06,.055,skin)
 for(let s of [-1,1])part(look+s*.052,y+.02,z-.11,.025,.018,.024,0x241819)
}
function pedestrian(o){
 let {x,z,span,phase,role,tint,skin,style}=o
 let wave=span?time*o.pace/span+phase:0
 if(o.across)x+=span*sin(wave);else z+=span*sin(wave)
 
 let d=hypot(x-p.x,z-p.z)
 if(d>36-economy*6||o.tier>2-economy&&d>10||lobby)return
 // Dodge along the pavement, away from the car's projected centre.
 let danger=p!==foot&&abs(x-p.x)<2.35&&abs(z-p.z)<4.8
 if(!span&&role!=='load'){
 // Move away from the kerb into a clear shop entrance, keeping the group together.
 if(role==='seller')danger=false
 else{
 o.retreat=smooth(o.retreat||0,danger?.62:0,10)
 x=max(x-o.retreat,Math.floor((x+15)/100)*100-10.6)
 danger=false
 }
 }
 let dest=danger?(z>p.z?1:-1)*max(0,4.9-abs(z-p.z)):0
 o.dodge=smooth(o.dodge,dest,danger?18:5);z+=o.dodge
 if(p!==foot&&abs(x-p.x)<1.48&&abs(z-p.z)<2.94)return
 for(let other of visiblePeople)if(abs(x-other.px)<.72&&abs(z-other.pz)<.77)return
 o.px=x;o.pz=z;visiblePeople.push(o)
 let seated=role==='tea',kid=role==='kid',scale=kid?.7:1
 let step=span?sin(5.6*span*sin(wave))*min(1,abs(cos(wave))*3):0
 let angle=span?(o.across?0:Math.PI/2)+Math.atan(16*cos(wave)):o.face
 let talk=!span?max(0,sin(time*2.4+phase)):0
 base.position.set(x,role==='load'?0:.16,z)
 base.rotation.set(0,angle,0);base.scale.setScalar(scale);base.updateMatrix()
 let hip=seated?.52:.93+.022*abs(step),pants=0x24354a
 part(0,hip+.245,0,.47,.68,.314,tint)
 part(0,hip+.43,0,.53,.23,.3,tint)
 part(0,hip+.56,0,.15,.18,.15,skin)
 head(hip+.71,.015*talk,skin,talk*.25,0,style===0)
 if(style===2){
 part(0,hip+.65,.065,.336,.46,.31,tint)
 if(!seated)part(0,.64,0,.53,.84,.46,tint,0,0,2)
 }
 for(let s of [-1,1]){
 let f=step*s,hand=role==='load'?.97:seated?.78:s===1?talk:0
 part(s*.245,hip+.31,f*.075,.15,.36,.16,tint,-f*.48+hand*.42,s*.1)
 part(s*.27,hip+.068+hand*.15,f*.19-.075-hand*.24,.106,.364,.118,skin,-f*.5+.35+hand*1.4)
 part(s*.27,hip-.095+hand*.31,f*.26-.13-hand*.39,.098,.14,.11,skin)
 let reach=seated?.39:-f*.19
 part(s*.11,hip-(seated?0:.2),reach*.5,.196,.545,.215,pants,seated?1.57:f*.45)
 part(s*.11,.293,reach,.148,.5,.167,pants)
 part(s*.11,.077,reach-.06,.16,.143,.293,0x211b18)
 }
 if(kid){
 let bounce=.22+.19*abs(sin(time*3))
 part(.52,bounce,0,.38,.38,.38,0xeca83b)
 part(.52,bounce,0,.39,.112,.39,white,0,step)
 }
 if(seated){
 part(0,.396,0,.48,.08,.42,0x834629,0,0,1)
 part(0,.18,0,.26,.36,.26,0x80452a,0,0,2)
 part(.265,.81,-.44,.105,.135,.105,0xf8ead5,0,0,2)
 part(.265,.88,-.44,.09,.006,.09,0x914a22,0,0,2)
 }
}
function cabin(o){
 const t=o.type===4,h=o.h,w=o.w,z=t?-.34:-o.l*.093,y=h*(t?.738:.785)
 base.position.copy(o.g.position);base.rotation.copy(o.g.rotation);base.scale.set(1,1,1);base.updateMatrix()
 if(!t){
 part(0,h*.55,.05,w*.88,.07,o.l*.46,0x20252b,0,0,1)
 part(0,h*.72,o.l*.24,w*.80,h*.31,.12,0x24212a,0,0,1)
 }
 let look=clamp((o.offset||0)*.025+.022*sin(time*1.3+o.id),-.056,.056)
 for(let i=0;i<=(o.id%3===0?1:0);i++){
 let x=t?0:(i?1:-1)*w*.214,b=i&&t?.31:z
 base.position.copy(o.g.position)
 base.translateX(x);base.translateZ(b);base.updateMatrix()
 let skin=0x74412a,shirt=dress[(o.id+i)%8]
 part(0,y-.36,.134,.45,.6,.135,0x242328)
 part(0,y-.316,0,.458,.486,.296,shirt)
 head(y,0,skin,0,look,!i&&o.id%2)
 if(i)continue
 for(let s of [-1,1]){
 part(s*.203,y-.243,-.107,.146,.33,.158,shirt,.82)
 part(s*.172,y-.32,-.326,.1,.307,.104,skin,1.66)
 part(s*.158,y-.30,-.45,.099,.11,.116,skin)
 }
 for(let j=0;j<12;j++){
 let a=j*Math.PI/6
 part(.16*cos(a),y-.32+.125*sin(a),-.45-.08*sin(a),.103,.034,.038,0x181920,-.56,a+Math.PI/2,1)
 }
 }
}
// Morning deliveries, a striped ball and two gulls following the sea breeze.
function extras(){
 if(p.x>-38){
 for(let i=0;i<2;i++){
 let t=time*.38+i*2
 base.position.set(16+i*2,5+.6*sin(t),p.z-19+7*sin(t*.7))
 base.rotation.set(0,t,0);base.scale.setScalar(1);base.updateMatrix()
 part(0,0,0,.14,.13,.43,white)
 for(let s of [-1,1])part(.27*s,.07*sin(time*5+i),0,.61,.045,.19,white,0,s*.32*sin(time*5+i))
 }
 }
 let van=cars.find(o=>o.type===0&&!o.ai&&o.hp===100&&o!==p&&o.x===8&&o.z===125)
 if(van&&hypot(p.x-8,p.z-128)<30){
 pedestrian(loaderActor)
 if(hypot(p.x-8,p.z-128)>3){
 base.position.set(8,1.11+.14*sin(time*2),127.56)
 base.scale.setScalar(1);base.rotation.set(0,0,0);base.updateMatrix()
 part(0,0,0,.54,.36,.38,0xc18c53,0,0,1)
 part(0,0,0,.085,.365,.39,0xf5dea2,0,0,1)
 }
 }
}
const loaderActor={x:8,z:128,span:0,face:0,role:'load',tier:0,phase:1,tint:0x468aa5,skin:0x704024,style:0,dodge:0}
const visiblePeople=[]
function street(){
 visiblePeople.length=0
 for(let mesh of parts)mesh.count=0
 for(let o of people)if(abs(o.x-p.x)<43&&abs(o.z-p.z)<45)pedestrian(o)
 if(!lobby&&economy<2)extras()
 for(let o of cars)if(o.g.visible&&o.occupied)cabin(o)
 for(let mesh of parts){
 mesh.visible=mesh.count>0
 if(!mesh.visible)continue
 // Upload only live actors, even if the previous frame skipped rendering.
 for(let attr of [mesh.instanceMatrix,mesh.instanceColor]){
 attr.clearUpdateRanges();attr.addUpdateRange(0,mesh.count*attr.itemSize);attr.needsUpdate=true
 }
 mesh.castShadow=economy===0
 }
}

let hornAt=0
function traffic(o){
 const vertical=abs(cos(o.a))>.9,along=vertical?'z':'x',cross=vertical?'x':'z'
 let dir=vertical?-Math.sign(cos(o.a)):Math.sign(sin(o.a)),right=vertical?-dir:dir
 o.home??=o[cross]
 let road=o[along],junction=abs(road-100*Math.round(road/100))
 let target=junction<17?min(o.ai,8+.32*max(0,junction-4)):o.ai
 let avoid=false,merge=true
 if(abs(o.x-p.x)+abs(o.z-p.z)<110)for(let t of cars){
 if(t===o||t.sleep)continue
 let ahead=(t[along]-road)*dir,side=abs(t[cross]-o.home)
 if(side>2.2||ahead>23||ahead< -13)continue
 if(ahead<10)merge=false
 if(t.until)continue
 if(ahead<=0)continue
 if(!t.ai&&t!==p){avoid=true;continue}
 if(t.ai&&abs(sin(t.a-o.a))>.7&&vertical)continue
 target=min(target,max(0,(ahead-5)*.92))
 }
 if(p===foot&&abs(p[cross]-o.home)<3&&abs(p[along]-road)<12)target=0
 if(!vertical&&junction<18){
 for(let t of junctionPeople)if(abs(t.x-o.x)<12&&abs(t.z-o.z)<10){target=min(target,6);break}
 }
 if(o.id%5===2&&vertical&&junction>35&&time>(o.nextStop||0)&&!avoid&&!o.until){
 o.until=time+5;o.nextStop=time+33
 }
 if(o.until&&time>o.until&&merge)o.until=0
 if(o.until)target=time<o.until-3.6?min(target,4):0
 if(!target&&o.v>2&&time>hornAt&&hypot(p.x-o.x,p.z-o.z)<22){sound(295);hornAt=time+8}
 let prior=o.offset||0
 o.offset=smooth(prior,o.until?2.58:avoid?-2.45:0,2.6)
 o.yawOffset=smooth(o.yawOffset||0,clamp((o.offset-prior)/(dt*max(6,o.v)),-.19,.19),5)
 o[cross]=o.home+right*o.offset
 o.v+=clamp(target-o.v,-9*dt,3*dt)
 o[along]+=dir*o.v*dt
 if(o.z>210)o.z=-210;if(o.z< -210)o.z=210;if(o.x>9.9)o.x=-309.9;if(o.x< -309.9)o.x=9.9
}

function details(){
 for(let i=0;i<boats.length;i++){let o=boats[i];o.visible=p.x>-60&&abs(o.position.z-p.z)<115;o.position.y=-.32+.12*sin(time+i);o.rotation.x=.043*sin(time+i)}
 
 for(let flag of flags){
 let a=flag.geometry.attributes.position
 for(let i=0;i<a.count;i++){let x=a.getX(i)+.5;a.setZ(i,x*(.29*sin(time*4-x*8)+.11*sin(time*7-x*14)))}
 a.needsUpdate=true}
 R.shadowMap.needsUpdate=R.shadowMap.needsUpdate||frames%(economy?6:quality>1?2:quality<.9?5:3)===0
 
 sun.target.position.set(Math.round(p.x),0,Math.round(p.z));sun.position.copy(sun.target.position).add(new T.Vector3(55,dusk?27:49,dusk?-37:26))
 for(let o of cars)o.body.castShadow=hypot(o.x-p.x,o.z-p.z)<36
 
 for(let m of trim.children)if(!m.isInstancedMesh)m.visible=hypot(m.position.x-p.x,m.position.z-p.z)<75
 for(let m of [city,trim])for(let b of m.children)if(b.isInstancedMesh){
 if(!b.boundingSphere)b.computeBoundingSphere()
 b.visible=b.boundingSphere.center.distanceTo(C.position)<94+b.boundingSphere.radius}
 
 surf.offset.x+=dt*.085
 street()
 if(!lobby&&p!==foot&&time>(p.puff||0)&&(abs(lateral)>3||kick>.05||!p.hp)){
 p.puff=time+(p.hp?.027*(1+economy):.19+.1*economy);let m=dust[particle++%dust.length];m.visible=true;m.position.set(p.x-sin(p.a)*1.7+rand()-.5,.4,p.z+cos(p.a)*1.7);m.material.opacity=p.hp?.23:.16;m.scale.setScalar(.5)}
 for(let m of dust)if(m.visible){m.position.y+=dt;m.material.opacity-=dt*.55;m.scale.addScalar(dt*1.1);if(m.material.opacity<0)m.visible=false}
}

let p=car(0,3,165,0),foot={x:0,z:0,a:0,v:0,g:group(),h:1.7},near,dt,time=0,camA=0,lateral=0,steer=0,kick=0,end=0
person(foot.g,0xb3afa1,0)
for(let x of axes)for(let i=0;i<6;i++)car((i+4)%5,x+(i%2?-3:3),(i===0?94:127-i*56),i%2?Math.PI:0,14+i%4)
for(let z of rows)for(let i=0;i<4;i++)car((i+1)%5,-45-i*70,z+(i%2?-3:3),i%2?-1.571:1.571,8)
for(let x of axes)for(let z=-175;z<200;z+=50)car(x===0&&z===125?0:cars.length%5,x+8,z,0)
const keys={},say=(s,d=2)=>{$('msg').textContent=s;end=time+d}
let captureBus;let ac,motor,gain,noise,wind
function audio(){if(ac){if(ac.state==='suspended')ac.resume();return}ac=new AudioContext();motor=ac.createOscillator();motor.type='triangle';gain=ac.createGain();motor.connect(gain).connect(ac.destination);motor.start()
 noise=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate);let a=noise.getChannelData(0),u=0;for(let i=0;i<a.length;i++)a[i]=u=u*.94+.12*(Math.random()-.5)
 wind=ac.createGain();let n=ac.createBufferSource();n.buffer=noise;n.loop=true;n.connect(wind).connect(ac.destination);n.start()}
function sound(freq){if(!ac)return;let n=freq?ac.createOscillator():ac.createBufferSource(),g=ac.createGain();if(captureBus)g.connect(captureBus);if(freq){n.frequency.value=freq;n.type='sawtooth'}else n.buffer=noise;g.gain.value=freq?.04:.26;g.gain.exponentialRampToValueAtTime(.001,ac.currentTime+.5);n.connect(g).connect(ac.destination);n.start();n.stop(ac.currentTime+.51)}
function blocked(x,z,r){
 // Keep the full vehicle envelope clear of the mosque and stall fronts.
 if(r>=2&&abs(x+50)<41.7&&abs(z+50)<41.7)return true
 if(r>=2&&abs(x+209.5)<3.28&&abs(z+100)<88&&abs(z+100)>12)return true
 return x< -312+r||x>12-r||abs(z)>212-r||walls.some(([a,b,w,h])=>abs(x-a)<w+r&&abs(z-b)<h+r)}
function enter(o){p=o;lateral=steer=0;p.ai=0;p.yawOffset=0;p.v=0;say(o.name||'Walk  ·  Find a car')}
// Liido loop. Times use the foreground clock, independent of simulation speed.
const route=[[3,106],[3,8],[3,-92],[-94,-103],[-198,-103],[-203,-5],[-203,97],[-104,103],[-4,103], [3,52]]
let racing=false,stage=0,started=0,best=0,orbit=0,drag=null,pausedAt=0,clockNow=()=>performance.now()/1000
try{best=Number(localStorage.xamarLap)||0}catch{}
const fmt=n=>Math.floor(n/60)+':'+(n%60).toFixed(1).padStart(4,'0')
document.addEventListener('visibilitychange',()=>{
 if(document.hidden)pausedAt=clockNow()
 else{if(started&&pausedAt)started+=clockNow()-pausedAt;pausedAt=0;last=performance.now()}
})
const grid=cars.map(({x,z,a,v,ai})=>({x,z,a,v,ai}))
function resetGrid(){
 cars.forEach((o,i)=>{
 Object.assign(o,grid[i],{hp:100,cool:0,home:undefined,sleep:false,offset:0,yawOffset:0,nextStop:0,until:0})
 o.shell.rotation.set(0,0,0)
 })
 p=cars[0];near=null;cameraReach=5.95;kick=0
}
function startRace(){
 racing=!racing;stage=started=0
 if(racing){action('reset');say('Liido Loop   /   Accelerate to start',3)}
 else say('Free drive')
 $('race').textContent=racing?'End run':'Liido Loop'
}
function chime(f){
 if(!ac)return
 let tone=ac.createOscillator(),env=ac.createGain()
 tone.frequency.value=f;tone.connect(env).connect(ac.destination);if(captureBus)env.connect(captureBus)
 env.gain.value=.066;env.gain.exponentialRampToValueAtTime(.001,ac.currentTime+.36)
 tone.start();tone.stop(ac.currentTime+.38)
}
const map=$('radar'),ctx=map.getContext('2d'),marker=$('marker'),pointer=$('pointer'),spot=new T.Vector3()
let lastMap=-1
function radar(target){
 if(time-lastMap<.065)return
 lastMap=time
 let c=ctx;c.save();c.translate(108,108);c.fillStyle='#14232bea';c.fillRect(-108,-108,216,216)
 c.rotate(-camA);let k=p===foot?2.5:.85;c.scale(k,k);c.translate(-p.x,-p.z)
 c.fillStyle='#196487';c.fillRect(13,-510,500,1020)
 c.fillStyle='#8d9b9f';c.fillRect(-312,-211,324,422)
 c.fillStyle='#253943';for(let [x,z,w,h] of walls)c.fillRect(x-w,z-h,2*w,2*h)
 c.fillStyle='#efd092';c.fillRect(8,-211,4,422)
 if(racing&&p!==foot){c.beginPath();c.moveTo(p.x,p.z);for(let i=stage;i<route.length;i++)c.lineTo(...route[i]);c.strokeStyle='#ffd06c';c.lineWidth=5;c.stroke()}
 for(let o of cars)if(o!==p&&!o.sleep&&o.hp&&abs(o.x-p.x)<125&&abs(o.z-p.z)<125){
 c.fillStyle=o.ai?'#fff9':'#d9ffff';c.fillRect(o.x-2/k,o.z-2/k,4/k,4/k)}
 if(target){let [x,z]=target;c.fillStyle='#ffcc59';c.beginPath();c.arc(x,z,10/k,0,7);c.fill();c.strokeStyle='#fff';c.lineWidth=3/k;c.stroke()}
 c.restore();c.fillStyle='#fff';c.strokeStyle='#073a53';c.lineWidth=3;c.beginPath();c.moveTo(108,87);c.lineTo(122,123);c.lineTo(108,116);c.lineTo(94,123);c.closePath();c.fill();c.stroke()
}
function navigate(walk){
 if(racing&&!started&&(keys.gas||keys.brake)){started=clockNow();end=0}
 let target=walk?(near?[near.x,near.z]:null):racing?route[stage]:null
 if(target&&racing&&started&&!walk&&p.hp&&hypot(p.x-target[0],p.z-target[1])<10){
 stage++;chime(660)
 if(stage===route.length){
 let score=clockNow()-started
 if(!best||score<best){best=score;try{localStorage.xamarLap=best}catch{}}
 racing=false;$('race').textContent='Liido Loop';say('Finish  '+fmt(score)+'   /   Best  '+fmt(best),7);setTimeout(()=>chime(990),135);target=null
 }else{target=route[stage];if(stage===4||stage===7)say(stage===4?'Bakaaro':'Maka Al-Mukarama',1.2)}
 }
 $('timer').textContent=racing?(stage+1)+'/10   '+fmt(started?clockNow()-started:0):''
 radar(target)
 marker.hidden=pointer.hidden=true
 if(!target||!walk&&!p.hp)return
 let [x,z]=target,dx=x-p.x,dz=z-p.z,d=Math.round(hypot(dx,dz)),a=Math.atan2(dx,-dz)-camA
 spot.set(x,walk?2.35:3.25,z).project(C)
 if(cos(a)>.2&&abs(spot.x)<.84&&abs(spot.y)<.85){
 marker.hidden=false;marker.style.left=(50+50*spot.x)+'%';marker.style.top=clamp(50-50*spot.y,43,68)+'%';marker.textContent=walk&&d<6?'TAKE':(walk?near.name+' · ':'')+d+' m'
 }else{pointer.hidden=false;pointer.style.transform='rotate('+a+'rad)'}
}
const surface=R.domElement
surface.onpointerdown=e=>{surface.setPointerCapture(e.pointerId);drag={id:e.pointerId,x:e.clientX,start:orbit}}
surface.onpointermove=e=>{if(drag?.id===e.pointerId)orbit=drag.start+(drag.x-e.clientX)*5/innerWidth}
surface.onlostpointercapture=()=>drag=null

// Garage shares the same road, vehicles and renderer as the live drive.
let previewUntil=0
function posterView(){
 if(!lobby)return
 $('preview').src=window.garageViews[choice+(dusk?0:5)]
 $('preview').hidden=false
 previewUntil=time+.65
}
surface.addEventListener('webglcontextlost',posterView)
let lobby=true,choice=0,dusk=true,transition=1
const evening=photo('dusk'),hemi=S.children.find(m=>m.isHemisphereLight)
evening.mapping=T.EquirectangularReflectionMapping
const names=['Toyota Probox','Corolla Fielder','Land Cruiser','Mark II','Bajaaj']
const boats=[]
for(let i=0;i<9;i++){
 let boat=group(),sail=new T.BufferGeometry()
 sail.setAttribute('position',new T.Float32BufferAttribute([0,0,0,0,7,0,0,.6,4.2],3));sail.computeVertexNormals()
 box(boat,0,.18,0,1.8,1.32,8.6,i%2?0x1c5977:0x82482a,ball)
 box(boat,0,4,-.5,.085,7.5,.085,0x684932)
 box(boat,0,.7,-.4,1,1,1,new T.MeshLambertMaterial({color:0xfff2d9,side:T.DoubleSide}),sail)
 boat.position.set(42+i%3*9,0,-199+i*48);boat.rotation.y=i*.34+.6;boats.push(boat)
}
let lampGlow=texture(128,128,c=>{let glow=c.createRadialGradient(64,64,1,64,64,64);glow.addColorStop(0,'#ffffee');glow.addColorStop(.12,'#ffdb93aa');glow.addColorStop(.5,'#ff9a3922');glow.addColorStop(1,'#ff900000');c.fillStyle=glow;c.fillRect(0,0,128,128)})
let lightMat=new T.SpriteMaterial({map:lampGlow,blending:T.AdditiveBlending,depthWrite:false}),lamps=group()
for(let z=-204;z<=204;z+=24){let m=new T.Sprite(lightMat);m.position.set(8.7,8.65,z);m.scale.setScalar(3);lamps.add(m)}
function lighting(){
 posterView()
 let env=dusk?evening:skyMap
 S.background=env;lamps.visible=dusk
 sun.color.set(dusk?0xffbc75:0xffedde);sun.intensity=dusk?3.7:3.35
 hemi.color.set(dusk?0xb5cafa:0xd5e5ff);hemi.intensity=dusk?1.12:1.46
 S.fog.color.set(dusk?0xf2ba89:0xe2dbcf)
 S.fog.density=dusk?.0105:.0095
 R.toneMappingExposure=dusk?1.05:1.04
 for(let item of bodyCache)item.mat.envMap=env
 sea.material.envMap=env;sea.material.color.set(dusk?0xd4aca0:0xffffff)
 $('light').innerHTML=dusk?'<span>◒</span> Golden hour':'<span>☀</span> Midday'
 R.shadowMap.needsUpdate=true
}
function selectCar(){
 posterView()
 resetGrid()
 let pick=cars.find(o=>o.type===choice)
 if(pick!==p){
 Object.assign(p,grid[cars.indexOf(pick)])
 p=pick;Object.assign(p,grid[0]);p.home=undefined
 }
 camA=-.91;orbit=0;steer=lateral=0;cameraReach=6
 $('model').innerHTML='<small>0'+(choice+1)+' / 05</small>'+names[choice]
 $('record').textContent=best?'LIIDO LOOP   •   '+fmt(best):''
}
function garage(){
 brakeTouches.clear();$('brake').classList.remove('on')
 lobby=true;racing=false;stage=started=0;$('race').textContent='Liido Loop'
 document.body.classList.add('lobby')
 Object.keys(keys).forEach(k=>keys[k]=0)
 selectCar()
}
function launch(){
 lobby=false;document.body.classList.remove('lobby')
 say('Hold ▲ to drive   /   Drag to look around',2.6)
}
function showroomReady(){
 return [bodyCache[p.type].mat.map,S.background,roadTex,shops].every(t=>t.image?.width)
}
function showroom(){
 let narrow=C.aspect<=1,angle=-.92+.245*sin(time*.44)+orbit
 camA=angle
 let reach=(p.l*.84+(choice===4?2.34:1.8))*(narrow?1.16:max(1.06,1.73/C.aspect))
 C.position.set(p.x-sin(angle)*reach,1.32+p.h*.18+.11*sin(time*.6),p.z+cos(angle)*reach)
 C.lookAt(p.x,p.h*.51,p.z)
 C.fov=narrow?Math.atan(.47/C.aspect)*360/Math.PI:42;C.setViewOffset(innerWidth,innerHeight,narrow?0:-innerWidth*.17,-innerHeight*(narrow?.065:.044),innerWidth,innerHeight)
 transition=1
}
function garageAction(id){
 if(id==='menu'){garage();return true}
 if(!lobby)return false
 if(id==='light'){dusk=!dusk;lighting();return true}
 if(['prev','next','left','right'].includes(id)){choice=(choice+(['prev','left'].includes(id)?4:1))%5;selectCar();return true}
 if(id==='drive'||id==='brake'||id==='gas'||id==='race'){launch();return id==='drive'}
 return true
}

function availableCar(o){
 if(!o.hp||o.sleep||blocked(o.x,o.z,2))return false
 if(o.ai){
 let x=o.x+2*sin(o.a),z=o.z-2*cos(o.a)
 if(blocked(x,z,2)||cars.some(t=>t!==o&&!t.ai&&hypot(t.x-x,t.z-z)<3.2))return false
 }
 return !cars.some(t=>t!==o&&!t.sleep&&abs(o.x-t.x)<5&&abs(o.z-t.z)<5&&
 abs((o.x-t.x)*cos(t.a)+(o.z-t.z)*sin(t.a))<(t.w+o.w)*.5&&
 abs((o.z-t.z)*cos(t.a)-(o.x-t.x)*sin(t.a))<(t.l+o.l)*.48)
}
function action(id){
 audio();if(garageAction(id))return;keys[id]=1
 if(id==='race')startRace()
 if(id==='fps')show=!show
 if(id==='horn')sound(335)
 if(id==='reset'){selectCar();stage=started=orbit=0;steer=lateral=0;say('Liido');camA=0}
 if(id==='swap'){
 if(p===foot){let available=cars.filter(o=>hypot(p.x-o.x,p.z-o.z)<6&&availableCar(o))
 if(available.length)enter(available.includes(near)?near:available[0]);else say('Move closer to a car')}
 else{Object.assign(foot,{x:p.x,z:p.z,a:p.a});for(let s of [1,-1]){let x=p.x+s*1.9*cos(p.a),z=p.z+s*1.9*sin(p.a);if(!blocked(x,z,.35)){Object.assign(foot,{x,z,a:p.a});break}}p.v=0
 let closest=cars.filter(o=>o!==p&&o.hp&&!o.ai).sort((a,b)=>hypot(a.x-foot.x,a.z-foot.z)-hypot(b.x-foot.x,b.z-foot.z))[0]
 foot.goal=closest;if(closest)foot.a=Math.atan2(closest.x-foot.x,foot.z-closest.z)
 enter(foot);if(closest)say('Hold ▲ toward gold · Take within 6 m',3)}
 }}
// Keep a held pedal active across capture loss until the finger lifts or cancels.
const brakeTouches=new Set()
function releaseBrake(e){
 if(brakeTouches.delete(e.pointerId)&&!brakeTouches.size){
 keys.brake=0;$('brake').classList.remove('on')
 }
}
document.addEventListener('pointerup',releaseBrake,true)
document.addEventListener('pointercancel',releaseBrake,true)
for(let el of document.querySelectorAll('button')){
 if(el.id==='brake'){
 el.onpointerdown=e=>{brakeTouches.add(e.pointerId);action('brake');el.classList.add('on')}
 continue
 }
 el.onpointerdown=e=>{el.setPointerCapture(e.pointerId);action(el.id);el.classList.add('on')}
 el.onlostpointercapture=()=>{keys[el.id]=0;el.classList.remove('on')}}
let bindings={enter:'drive',escape:'menu',l:'race',w:'gas',s:'brake',a:'left',d:'right',' ':'slide',e:'swap',r:'reset',h:'horn',f:'fps',arrowup:'gas',arrowdown:'brake',arrowleft:'left',arrowright:'right'}
onkeydown=e=>{if(!e.repeat)action(bindings[e.key.toLowerCase()])};onkeyup=e=>keys[bindings[e.key.toLowerCase()]]=0
onblur=()=>{brakeTouches.clear();$('brake').classList.remove('on');Object.keys(keys).forEach(k=>keys[k]=0);if(ac)ac.suspend()};onfocus=()=>ac?.resume()
function hit(v){
 if(time<(p.cool||0)||v<3||!p.hp)return
 p.cool=time+.55
 p.hp=max(0,p.hp-min(25,Math.round(v*.8)))
 kick=min(.16,v*.006);sound(0)
 if(!p.hp){p.shell.rotation.x=-.08;p.v=lateral=0;say('Wrecked  ·  Tap Exit',1000)}
}
function tick(render){
 time+=dt;if(time>end&&$('msg').textContent)$('msg').textContent=''
 let walk=p===foot,turn=(keys.right||0)-(keys.left||0),drift=keys.slide&&!walk
 steer=smooth(steer,turn,8)
 if(walk){foot.g.userData.stride(time*10,p.v/5);
p.a+=steer*dt*2.9;p.v=keys.gas?5:keys.brake?-3:0}
 else if(p.hp){
 let old=p.v
 p.v+=dt*((keys.brake?(p.v>0?-19:-6):keys.gas?10:0)-p.v*(drift?1.2:.045)-.006*p.v*abs(p.v))
 if(!keys.gas&&!keys.brake)p.v=Math.sign(p.v)*max(0,abs(p.v)-dt*1.45);p.v=clamp(p.v,-9,39)
 if(keys.brake&&old>0)p.v=max(0,p.v)
 let yaw=steer*clamp(p.v/6,-1,1)*(drift?2.45:1.72)/(1+abs(p.v)*.025)
 p.a+=yaw*dt;lateral=(lateral-yaw*p.v*dt)*exp(-(drift?1.65:9)*dt)
 p.shell.rotation.z=smooth(p.shell.rotation.z,steer*min(.09,abs(p.v)*.005),6)
 p.shell.rotation.x=smooth(p.shell.rotation.x,(p.v-old)/dt*.003,6)
 }
 let dx=dt*(sin(p.a)*p.v+cos(p.a)*lateral),dz=dt*(-cos(p.a)*p.v+sin(p.a)*lateral),r=walk?.32:2
 if(!blocked(p.x+dx,p.z+dz,r)){p.x+=dx;p.z+=dz}else{
 let freeX=!blocked(p.x+dx,p.z,r),freeZ=!blocked(p.x,p.z+dz,r)
 if(freeX)p.x+=dx
 if(freeZ&&!blocked(p.x,p.z+dz,r))p.z+=dz
 if(!walk){
 let impact=hypot(freeX?0:dx,freeZ?0:dz)/dt
 hit(impact);if(impact>abs(p.v)*.48)p.v*=-.38;else p.v*=exp(-dt*2);lateral=0}
 }
 near=null;let dist=Infinity
 for(let o of cars){
 if(o!==p){
 if(o.ai&&!lobby){
 if(abs(o.x-p.x)+abs(o.z-p.z)>95)o.sleep=economy>0&&o.id%4<economy
 else if(o.sleep&&!economy&&hypot(o.x-p.x,o.z-p.z)>52)o.sleep=false
 if(o.sleep){o.g.visible=false;continue}
 traffic(o)}
 let x=p.x-o.x,z=p.z-o.z,d=hypot(x,z)
 if(!o.sleep&&o.hp&&(!walk||d>6&&!o.ai||d<=6&&availableCar(o))&&(!walk?d<dist:(d+(o.ai&&d>=5?500:0)<dist+(near?.ai&&dist>=5?500:0)))){near=o;dist=d}
 if(!lobby&&!walk&&p.hp&&d<5){
 let X=x*cos(o.a)+z*sin(o.a),Z=z*cos(o.a)-x*sin(o.a)
 if(abs(X)<(o.w+p.w)/2&&abs(Z)<(o.l+p.l)*.48){
 hit(hypot(p.v*sin(p.a)-o.v*sin(o.a),p.v*cos(p.a)-o.v*cos(o.a)));let nx=p.x+x/(d||1)*.48,nz=p.z+z/(d||1)*.48
 if(!blocked(nx,nz,2)){p.x=nx;p.z=nz}
 p.v*=-.32;lateral=0
 if(o.ai&&p.hp){o.v*=.86}
 }}}
 if(!render)continue
 let range=hypot(p.x-o.x,p.z-o.z)
 o.g.visible=o===p||(!lobby||range>12)&&range<85-economy*13&&((o.x-p.x)*sin(camA)-(o.z-p.z)*cos(camA)>-11)
 let close=o===p||range<(quality<.9?10:18)
 if(o.close!==close){o.close=close;for(let m of o.g.children)m.visible=m===o.shell||close
 for(let m of o.shell.children)m.visible=m===o.body||m.isInstancedMesh||m.material===o.lamp||close}
 o.occupied=!!o.ai&&!lobby&&range<(economy?15:26)
 if(o.ai||o.wasOccupied){
 let cached=bodyCache[o.type]
 o.body.geometry=o.occupied?cached.open:cached.geo
 o.wasOccupied=o.occupied
 }
 o.scrapes.visible=close&&o.hp<100
 o.g.position.set(o.x,0,o.z);o.g.rotation.y=-o.a-(o.yawOffset||0)
 o.lamp.opacity=o===p&&keys.brake?.94:dusk?.29:0
 if(o.health!==o.hp){
 o.health=o.hp
 let original=bodyCache[o.type].geo
 if(o.body.geometry!==original&&o.body.geometry!==bodyCache[o.type].open)o.body.geometry.dispose()
 o.body.geometry=o.hp===100?original:original.clone()
 if(o.hp<100){
 let a=o.body.geometry.attributes.position,d=Math.sqrt((100-o.hp)/100)
 for(let j=0;j<a.count;j++){
 let x=a.getX(j),y=a.getY(j),z=a.getZ(j)
 let crush=d*max(0,abs(z)/o.l-.26)*3.6
 a.setXYZ(j,x+crush*.051*sin(13*y+z),y+crush*.075*sin(12*x+7*z),z-Math.sign(z)*crush*(.17+.16*sin(5*x+8*y)))}
 o.body.geometry.computeVertexNormals()
 }}
 o.shell.scale.z=.97+.0003*o.hp;o.shell.rotation.y=(100-o.hp)*.001
 if(o.g.visible)for(let w of o.wheels){w.wheel.rotation.x-=o.v*dt*2/specs[o.type][4];w.pivot.rotation.y=w.q<0&&o===p?-steer*.47:0}
 }
 if(walk&&foot.goal?.hp&&!foot.goal.ai&&availableCar(foot.goal)){
 let d=hypot(foot.goal.x-p.x,foot.goal.z-p.z)
 if(d<6||dist>=6&&d<dist+1){dist=d;near=foot.goal}
 }
 if(!render)return
 dt=render
 foot.g.visible=walk;foot.g.position.set(foot.x,0,foot.z);foot.g.rotation.y=-foot.a
 $('swap').textContent=walk?(dist<6?'Take '+near.name:near?'Car '+Math.ceil(dist)+' m':'Find a car'):'Exit'
 $('speed').textContent=Math.round(abs(p.v)*3.6);$('health').style.width=(p.hp??100)+'%'
 $('road').textContent=p.x> -14&&p.z<0&&p.z> -100?"Arba'a Rukun":p.x> -14?'Liido':p.x< -175&&p.z<0?'Bakaaro':'Maka Al-Mukarama'
 
 if(ac&&lobby){gain.gain.value=wind.gain.value=0}else if(ac){motor.frequency.setTargetAtTime(47+abs(p.v)*3.1+abs(lateral)*5+abs(p.v)%10*4,ac.currentTime,.05);gain.gain.value=walk||!p.hp?0:.083;wind.gain.value=.025+(p.x> -20?.12+.05*sin(time*1.7):0)+abs(lateral)*.055}
 if(!drag)orbit=smooth(orbit,0,5)
 let heading=p.a+orbit
 camA+=Math.atan2(sin(heading-camA),cos(heading-camA))*(1-exp(-dt*(drag?16:7)))
 if(!lobby&&transition){transition*=exp(-dt*6);if(transition<.005){transition=0;C.clearViewOffset()}else C.setViewOffset(innerWidth,innerHeight,-innerWidth*.17*transition*(C.aspect<1?0:1),-innerHeight*.044*transition,innerWidth,innerHeight)}
 let fov=smooth(C.fov,walk?52:54+min(10,abs(p.v)*.33),4)
 if(abs(fov-C.fov)>.015){C.fov=fov;C.updateProjectionMatrix()}
 let length=walk?3.35:5.95+abs(p.v)*.043
 let backX=-sin(camA),backZ=cos(camA)
 for(let [x,z,w,h] of walls){
 if(abs(p.x-x)>w+length+.5||abs(p.z-z)>h+length+.5)continue
 for(let i=.3;i<length;i+=.2)if(abs(p.x+backX*i-x)<w+.5&&abs(p.z+backZ*i-z)<h+.5){length=i;break}
 }
 kick*=exp(-10*dt)
 cameraReach=length<cameraReach?length:smooth(cameraReach,length,5)
 length=cameraReach
 C.position.set(p.x-sin(camA)*length,walk?2.05:2.30+kick*sin(time*98),p.z+cos(camA)*length)
 C.lookAt(p.x+sin(camA)*5,.98,p.z-cos(camA)*5)
 if(lobby)showroom()
 else if(transition>0){
 let h=1.32+p.h*.18
 C.position.y+=(h-C.position.y)*transition
 C.lookAt(p.x+sin(camA)*5*(1-transition),.98+(p.h*.51-.98)*transition,p.z-cos(camA)*5*(1-transition))
 }
 for(let o of cars)if(o!==p&&o.g.visible){
 let dx=o.x-p.x,dz=o.z-p.z,back=dz*cos(camA)-dx*sin(camA)
 if(back>.8&&back<length+1.8&&abs(dx*cos(camA)+dz*sin(camA))<1.45)o.g.visible=false
 }
 details();R.render(S,C)
 if(lobby&&!$('preview').hidden&&time>previewUntil&&showroomReady()&&!R.getContext().isContextLost())$('preview').hidden=true
 if(!lobby)navigate(walk)
}
let cameraReach=6.35,last=performance.now(),frames=0,elapsed=0,show=false
lighting();selectCar()
function frame(now){let d=(now-last)/1000;last=now;if(!lobby){
 slowFrames=d>.019?slowFrames+1:max(0,slowFrames-1)
 steady=d<.018?steady+1:max(0,steady-6)
 if(slowFrames>=6){economy=min(2,economy+1);slowFrames=steady=0}
 if(steady>=300){economy=max(0,economy-1);steady=0}
 }
 let interval=clamp(d,.001,.1),steps=Math.ceil(interval/.018);dt=interval/steps;for(let j=1;j<=steps;j++)tick(j===steps?interval:0);frames++;elapsed+=d
 if(elapsed>=1){let fps=frames/elapsed;$('fps').textContent=show?Math.round(fps)+' FPS':'FPS';if(!R.domElement.hasAttribute("data-fixed")&&(fps<53||fps>57&&!economy)){let q=clamp(quality+(fps<53?-.10:.04),lobby?1:.64,1.35);if(q!==quality){quality=q;size()}}frames=elapsed=0}
 requestAnimationFrame(frame)}
requestAnimationFrame(frame)
