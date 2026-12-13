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
 if(!windowBand||j===0)openIndices.push(...indices.slice(n))}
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
for(let z=-205;z<210;z+=15){
 palm(13,z)

 if(z%100>12||z%100< -12)palm(-10,Math.sign(z)*(Math.floor(abs(z)/100)*100+min(abs(z)%100,86)))
}
const stock=[],produce=new T.SphereGeometry(.5,7,5),tin=new T.CylinderGeometry(.5,.47,1,9)
const banana=new T.TubeGeometry(new T.QuadraticBezierCurve3(
 new T.Vector3(0,.07,-.14),new T.Vector3(0,-.09,0),new T.Vector3(0,.07,.14)),5,.043,5)
function bazaar(x,z,i){
 let g=group(),colors=[0xe43f50,0x008679,0xffae14,0x276bbc,0xbf317d,0x58ab40]
 g.position.set(x,0,z);stock.push(g)
 const put=(...args)=>box(g,...args)
 for(let j=0;j<12;j++){
 let col=j%3===0?white:colors[i%6]
 put(0,2.82,j*.5-2.75,3,.09,.5,col).rotation.z=-.095
 put(1.48,2.58,j*.5-2.75,.05,.21,.5,col)
 }
 for(let k of [-1,1])put(.68,1.43,k*2.92,.055,2.56,.055,dark)
 for(let j=0;j<3;j++){
 let v=j*1.95-1.95,type=(i*3+j)%6
 put(0,1.28,v,1.36,.07,1.89,type===3?0xb8e0ef:0xc78746)
 put(.67,1.34,v,.04,.14,1.89,0x774021)
 if(type<2){
 for(let h=0;h<3;h++)for(let a=0;a<5-h;a++)for(let b=0;b<7-h;b++){
 let u=(a+h*.5-2)*.246,w=v+(b+h*.5-3)*.25,y=1.42+h*.16
 if(!type)put(u,y,w,.24,.21,.28,(a+b+h)%3?0xffa117:0xffcc36,produce).rotation.x=b
 else for(let k of [-1,1])put(u+k*.058,y,w,1,1,1,b%2?0xffce13:0xf8b918,banana).rotation.z=k*.42
 }
 }else if(type===2){
 for(let a of [-1,1])for(let b=-1;b<=1;b++){
 put(a*.29,1.57,v+b*.59,.56,.51,.59,0x266b33,produce)
 for(let t of [-1,0,1])put(a*.29,1.57,v+b*.59+t*.14,.57-.06*abs(t),.52-.05*abs(t),.105,0x7fac37,produce)
 }
 }else if(type===3){
 for(let a of [-.35,.29])for(let b=-3;b<=3;b++){
 put(a,1.41,v+b*.25,.55,.16,.21,0x82adc4,produce)
 put(a+.18,1.47,v+b*.25,.04,.04,.04,dark,produce)
 for(let t of [-1,1])put(a-.27,1.4,v+b*.25+t*.035,.17,.05,.085,0x476789,produce).rotation.y=t*.52
 }
 }else if(type===4){
 for(let h=0;h<3;h++)for(let b=0;b<5-h;b++){
 let w=v+(b+h*.5-2)*.355
 put(0,1.49+h*.31,w,.35,1.24,.35,colors[(b+h*3)%6],tin).rotation.z=1.57
 put(.63,1.49+h*.31,w,.025,.145,.145,white,produce)
 }
 }else{
 for(let b=-1;b<=1;b++){
 put(-.24,1.58,v+b*.59,.61,.69,.59,0xdcb47d,produce)
 put(-.24,1.81,v+b*.59,.52,.14,.52,0xf1cf96,tin)
 put(-.24,1.89,v+b*.59,.46,.22,.46,[0xd04813,0xf09906,0x914728][b+1],produce)
 }
 for(let b=-4;b<=4;b++){
 put(.39,1.43,v+b*.19,.135,.22,.135,0x9d3811,tin)
 put(.39,1.55,v+b*.19,.143,.024,.143,white,tin)
 }
 }
 }
 if(i%7!==6)for(let h=0;h<2;h++){
 for(let k=0;k<3;k++)put(.07,.23+h*.57+k*.18,3.57,1,.145,.91,0xb46c34)
 for(let k of [-1,1])put(.58,.43+h*.57,3.57+k*.36,.06,.55,.085,0x79452a)
 put(.06,.51+h*.56,4.48,.85,.88,.82,0xcfac77,produce)
 }
 for(let m of g.children)if(m.position.y>1.26&&m.position.y<2.4&&m.scale.y<2)m.position.y-=.27
 batch(g)
}
for(let x of axes)for(let z of [-150,-50,50,150]){
 let market=x===-200&&z<0
 if(x===-300)continue
 for(let j=-30;j<=30;j+=10){
 let a=x-11,b=z+j,c=cloth[Math.floor(rand()*4)]
 if(x===0&&z===-50)continue
 if(!market&&z+j!==0&&j%20===0){
 box(trim,a+.78,2.67,b+4,1.6,.075,7.5,c).rotation.z=-.18
 for(let k of [-1,1])box(trim,a+1.5,1.34,b+4+k*3.66,.05,2.54,.05,0x685648)}
 
 if(market){
 box(trim,a+1.5,.575,b,1.42,.83,6,0x99653e)
 for(let k of [-2,0,2])box(trim,a+2.23,.575,b+k,.05,.83,.09,0x6d4228)
 for(let k of [.24,.57,.92])box(trim,a+2.23,k,b,.05,.06,6,0x744328)
 for(let k=0;k<36;k++)rand() // preserve the street seed
 bazaar(a+1.5,b,stock.length)
 }
 if(j%30===0)rand()
 }}
// Lighthouse
box(trim,19,2,49,12,4.6,13,0xc2ad93)
for(let j=0;j<4;j++)box(trim,19,5+j*3,49,6-j*.52,3.1,6-j*.52,0xd9cab0,round)
box(trim,19,15.5,49,5.8,.45,5.8,white,round)
box(trim,19,17,49,3.6,2.7,3.6,0x455359,round)
box(trim,19,19,49,5,2,5,0x8c5a40,new T.ConeGeometry(.5,1,12))
// Inside faces coincide with the paving ends and the coastal kerb.
const west=-313,endZ=213,coast=10.8
box(trim,-150,.44,-213.25,326,.9,.5,0xc6b393)
box(trim,-263,.44,213.25,100,.9,.5,0xc6b393)
box(trim,-213.25,.44,263,.5,.9,100,0xc6b393)
box(trim,-100,.44,313.25,226,.9,.5,0xc6b393)
box(S,-100,-.12,263,226,.24,100,paving.material).receiveShadow=true
solid(-100,250,178,74)
for(let z of [213.25,286.75])box(trim,-100,.41,z,178,.82,.5,0xc6b393)
box(trim,-100,.08,250,178,.16,74,0xd8ba89)
for(let z=210;z<300;z+=10)for(let x of [-200,0])box(trim,x,.009,z,.13,.015,3,white)
for(let x=-190;x<0;x+=10)box(trim,x,.009,300,3,.015,.13,white)
box(trim,west-.3,.44,0,.6,.9,2*endZ,0xc6b393)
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
 if(abs(z-100*Math.round(z/100))<10)continue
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
for(let road of [0,-100,-200])for(let z=-184;z<200;z+=50){
 box(trim,road-9.65,4.96,z,.062,9.9,.062,0xb5b6b3,round)
 let flag=flags[0]?.material.map||texture(256,160,c=>{c.fillStyle='#418FDE';c.fillRect(0,0,256,160);c.fillStyle='white';c.beginPath();for(let i=0;i<10;i++){let a=i*Math.PI/5,r=i%2?20:51;c.lineTo(128+r*sin(a),80-r*cos(a))}c.fill()})
 let mesh=box(S,road-8.17,8.85,z,2.96,1.85,1,flags[0]?.material||new T.MeshBasicMaterial({map:flag,side:T.DoubleSide,toneMapped:false}),new T.PlaneGeometry(1,1,16,2));flags.push(mesh)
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
// Jaziira promenade. Keep the existing city and pedestrian random streams stable.
const beachSeed=seed
box(trim,-100,-.42,265,245,.5,104,0xe2c38d)
for(let z=212;z<314;z+=3){
 box(trim,11,.2,z,1,.4,3,white)
 if(z%12===8)palm(17,z)
}
for(let x=-180;x<=-20;x+=20){
 palm(x,218);palm(x,282)
 box(trim,x,.3,250,19,.65,37,0xd7b37e,ball)
}
for(let [z,color] of [[231,0x168a86],[273,0xdb6743]]){
 box(trim,-19,1.85,z,9,3.7,17,white)
 box(trim,-14.45,1.7,z,.16,2.6,13,0x274756)
 box(trim,-13.9,1,z,1.3,1,14,0x976238)
 for(let i=-8;i<=8;i++)box(trim,-12.8,3.26,z+i,4.6,.16,1,i%2?white:color).rotation.z=-.19
 label(trim,-14,4.28,z,9,1.48,'Jaziira Café',Math.PI/2,'#114e58','#fff3cf')
 for(let d of [-5,0,5]){
 box(trim,16,.49,z+d,.14,1,.14,dark)
 box(trim,16,1,z+d,2,.11,2,white,round)
 box(trim,16,1.8,z+d,.08,1.6,.08,white)
 box(trim,16,2.7,z+d,4,.84,4,color,new T.ConeGeometry(.5,1,10))
 for(let s of [-1,1])box(trim,16+s*1.35,.32,z+d,.68,.64,.68,color,round)
 }
}
for(let [x,z,color] of [[26,224,0xdf6241],[31,251,0x19799a],[25,287,0xecab33]]){
 box(trim,x,.12,z,3.3,1.6,9,color,ball)
 box(trim,x,.62,z,3.1,.79,8.4,white,ball)
 box(trim,x,1,z,2,.12,5,0x95634e)
 box(trim,x,3.85,z,.11,6,.11,0x714532)
 let sail=new T.BufferGeometry()
 sail.setAttribute('position',new T.Float32BufferAttribute([0,0,0,0,4.8,0,.6,0,3.5],3))
 sail.computeVertexNormals()
 box(S,x,1.8,z,1,1,1,new T.MeshLambertMaterial({color:white,side:T.DoubleSide}),sail)
}
direction(0,182,'↑ Jaziira',Math.PI)
direction(-200,182,'↑ Jaziira',Math.PI)
direction(-200,218,'↑ Bakaaro')
direction(-100,181,'Bakaaro →',Math.PI)
seed=beachSeed
const shopNames=['Rootiga Xamar','Caanaha Geela','Dharka Hodan','Kabaha Casriga','Buugaagta Iftiin','Barwaaqo','Hilib Cusub','Khudaarta Wacan','Maqaayadda Nuur','Dahabka Sahra','Cadar iyo Uunsi','Macmacaanka Liido']
let shopIndex=0
for(let road of [0,-100,-200])for(let side of [-1,1]){
 if(!road&&side>0)continue
 for(let z=-180;z<=180;z+=20){
 if(z%100===0||road===0&&z<0&&z>-100||road===-100&&side>0&&z<0&&z>-100||road===-200&&side<0&&z<0)continue
 let i=shopIndex++
 label(trim,road+side*10.78,4,z,10.8,1.72,shopNames[i%12],-side*Math.PI/2,['#116a71','#993e2a','#174766','#34634b'][i%4],'#fff2c7')
 box(trim,road+side*10.8,3.04,z,.55,.14,11,0xf8bd56)
 }}
for(let road of [-100,-200])for(let z=-184;z<200;z+=25){
 if(abs(z-100*Math.round(z/100))<10)continue
 box(trim,road+9,3.6,z,.15,7.2,.15,0x454747)
 box(trim,road+7.85,7.2,z,2.45,.13,.14,dark)
 box(trim,road+6.6,7.16,z,.94,.22,.44,dark)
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

// Unit-height rings, from hem to collar. UV seam lies down the back.
function tailoring(rings,n=10,pleat=0){
 const pos=[],uv=[],indices=[]
 for(let [j,[v,w,d=w,z=0]] of rings.entries())for(let k=0;k<=n;k++){
 let a=(k/n-.5)*Math.PI*2,r=.5*(1+(k%2?1:-1)*pleat*(1-v))
 pos.push(r*w*sin(a),v-.5,z-r*d*cos(a));uv.push(k/n,v)
 let i=pos.length/3-1
 if(j&&k)indices.push(i-n-2,i-1,i,i-n-2,i,i-n-1)
 }
 let geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geo.setIndex(indices);geo.computeVertexNormals()
 let normal=geo.attributes.normal
 for(let j=0;j<rings.length;j++){
 let start=j*(n+1),end=start+n
 let v=new T.Vector3().fromBufferAttribute(normal,start).add(new T.Vector3().fromBufferAttribute(normal,end)).normalize()
 for(let i of [start,end])normal.setXYZ(i,v.x,v.y,v.z)
 }
 return geo
}
const portrait=texture(512,256,c=>{
 c.fillStyle='#fff';c.fillRect(0,0,512,256)
 function mark(x,y,w,h,color,angle=0){
 c.fillStyle=color;c.beginPath();c.ellipse(x,y,w,h,angle,0,7);c.fill()
 }
 for(let s of [-1,1]){
 let x=256+s*29
 mark(x,126,22,14,'#9d706044')
 mark(x,115,19,4,'#332221',s*.11)
 mark(x,131,14,5,'#382225',-s*.08)
 mark(x,132,12,3.6,'#fff3de')
 mark(x,132,6,5,'#1d1414')
 mark(x-2,130,1.6,1.3,'#fff')
 mark(256+s*9,168,5,2.6,'#663d31')
 mark(256+s*14,151,3,15,'#89554750',-s*.23)
 }
 mark(256,191,21,7,'#c67979')
 for(let s of [-1,1])mark(256+s*11,189,12,2.4,'#4b2423',-s*.115)
 mark(256,195,10,1,'#ffdfca')
})
function fabric(check){
 return texture(256,256,c=>{
 c.fillStyle='#fff';c.fillRect(0,0,256,256)
 for(let i=0;i<256;i+=32){
 if(check){
 c.fillStyle='#62557288';c.fillRect(i,0,12,256);c.fillRect(0,i,256,10)
 c.fillStyle='#ffcf81';c.fillRect(i+16,0,2,256);c.fillRect(0,i+15,256,2)
 }else for(let j=0;j<240;j+=48){
 let x=i+(j%96?16:0)
 c.fillStyle='#80509299';c.beginPath();c.moveTo(x,j);c.lineTo(x+8,j+13);c.lineTo(x,j+26);c.lineTo(x-8,j+13);c.fill()
 c.fillStyle='#ffdd89';c.fillRect(x-3,j+9,6,8)
 }
 }
 c.fillStyle='#51446b';c.fillRect(0,233,256,13)
 c.fillStyle='#ffda86';c.fillRect(0,237,256,3);c.fillRect(0,250,256,3)
 })
}
const shirtShape=tailoring([[0,0],[.02,1.04],[.32,.9,.94],[.69,1,1,-.04],[.87,1,.83],[1,.34,.52]])
const skirtShape=tailoring([[0,.98],[.34,.9],[.81,.74],[1,.59]],16,.089)
const faceShape=tailoring([[0,.24,.33,-.19],[.12,.65,.66,-.12],[.4,.98,.96],[.66,1,1],[.89,.78,.82],[1,0]],16)
const limbShape=tailoring([[0,0],[.07,.66],[.57,.94],[.82,1],[1,.51]],8)
const maps=[null,null,null,portrait,null,null,fabric(false),fabric(true)]
let economy=navigator.hardwareConcurrency<=4?2:0,slowFrames=0,steady=0
const parts=[new T.SphereGeometry(.5,8,5),cube,round,faceShape,shirtShape,limbShape,skirtShape,skirtShape].map((geo,index)=>{
 const mesh=new T.InstancedMesh(geo,new T.MeshLambertMaterial({map:maps[index]}),index<3?1200:index===5?640:96)
 mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
 mesh.frustumCulled=false;mesh.count=0;S.add(mesh);return mesh
})
const joint=new T.Object3D(),base=new T.Object3D(),pigment=new T.Color()
function part(x,y,z,w,h,d,color,rx=0,rz=0,index=0){
 const mesh=parts[index],i=mesh.count++
 joint.position.set(x,y,z);joint.scale.set(w,h,d);joint.rotation.set(rx,0,rz,"XYZ")
 joint.updateMatrix();joint.matrix.premultiply(base.matrix)
 mesh.setMatrixAt(i,joint.matrix);mesh.setColorAt(i,pigment.set(color))
}
const dress=[0x187c89,0xd79835,0xdfe9ed,0xab4563,0x395985,0x60b794,0xeae0bd,0x81447b]
function resident(x,z,span=0,face=0,role='',tier=0){
 let i=people.length
 people.push({id:i,x,z,span,face,role,tier,phase:i*2.37,pace:.85+(i*7%11)*.061,
 tint:dress[i%8],dodge:0})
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
 for(let i of [-30,-10,10,30]){
 resident(-208.36,z+i,0,Math.PI/2,'chat')
 resident(-208.35,z+i+1,0,1.9,'chat')
 resident(-210.56,z+i+1.75,0,-Math.PI/2,'seller',1)
 }
 for(let i of [-30,-10,10,30])resident(-210.59,z+i-1.45,0,-Math.PI/2,'seller',1)
 }else chat(-209.45,z+10,true)
}
// Put one existing stationary resident by each loading zone, preserving headcount.
for(let [x,z] of [[-208.4,-50],[9,50],[-108,-150],[9,-50],[-208,150],[9,170]]){
 let giver=people.filter(o=>!o.span&&!o.giver&&o.role==='chat'&&o.x>-120)
 .sort((a,b)=>hypot(a.x-x,a.z-z)-hypot(b.x-x,b.z-z))[0]
 Object.assign(giver,{x,z,face:x>0?Math.PI/2:-Math.PI/2,tier:0,giver:true})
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
for(let z of [231,273]){
 chat(-11.7,z,true);chat(9.4,z+2.5)
 resident(-8,z,9)
}
resident(9,255,0,Math.PI/2,'chat')
// A stance lasts half a cycle over 57 cm of ground travel.
const strideRate=Math.PI/.57
const neckMatrix=new T.Matrix4()
const complexions=[0x83482f,0x572f21,0xa9603e,0x673621,0x904e32,0x47271f,0x73402c]
const shawls=[0x273452,0xf3c36f,0x92324e,0x432b58,0x13716e,0xf4dbc2,0x84375d]
function portraitAt(y,id,skin,veil,nod,yaw,hero,nearby){
 // Transform the whole head, including the face and cap, around the neck.
 neckMatrix.copy(base.matrix)
 joint.position.set(0,y,-.036);joint.scale.setScalar(1);joint.rotation.set(nod,yaw,0,'YXZ');joint.updateMatrix()
 base.matrix.multiply(joint.matrix)
 part(0,0,0,.185,.252,.221,skin,0,0,3)
 if(nearby)part(0,-.022,-.106,.035,.055,.046,skin,.29)
 if(veil){
 part(0,.014,.036,.246,.318,.246,veil)
 part(0,.102,.001,.222,.117,.225,veil)
 }else{
 if(nearby)for(let s of [-1,1])part(.09*s,-.012,.001,.033,.061,.038,skin)
 part(0,.089,.012,.21,id%3?.107:.129,.237,0x181415)
 part(0,.031,.065,.188,.169,.116,0x181415)
 if(nearby&&(hero||id%3===0)){
 part(0,-.096,-.032,.141,.078,.15,0x271b18)
 for(let s of [-1,1])part(.064*s,-.064,-.027,.032,.092,.101,0x271b18,0,-s*.27)
 }
 if(hero||id%4===0){
 part(0,.118,0,.218,.079,.242,0xf9edcf,0,0,2)
 part(0,.094,0,.221,.015,.245,0x956636,0,0,2)
 if(hero)part(0,.083,-.115,.204,.019,.163,0xeee2bc)
 }
 }
 base.matrix.copy(neckMatrix)
}
// Link joint centres so hands, cuffs and shoes stay attached throughout the stride.
function link(x,y,z,X,Y,Z,width,col,shape=5){
 let dy=y-Y,dz=z-Z
 part((x+X)/2,(y+Y)/2,(z+Z)/2,width,hypot(X-x,dy,dz)+width*.58,width*1.08,col,
 Math.atan2(dz,dy),Math.atan2(X-x,hypot(dy,dz)),shape)
}
function figure(id,tint,role,phase,moving,talk,nearby){
 let hero=role==='player',tea=role==='tea',kid=role==='kid',load=role==='load'
 let woman=!hero&&!kid&&!load&&id%2===1
 let wrap=!woman&&!hero&&!kid&&!tea&&!load&&id%6===2
 let skin=complexions[id%7],veil=woman?shawls[(id*3)%7]:0
 let pants=hero?0x233752:[0x283348,0x524138,0x303137][id%3]
 let hip=tea?.53:.922+.021-.02*cos(phase*2)*moving,lean=.016*sin(id*3+time*.85)
 let shoulder=hip+.435
 if(kid)tint=id%3?0xff6231:0x21bed8
 part(lean,hip+(tea?.238:.213),0,woman?.399:.435,tea?.547:.597,.337,tint,0,-lean,4)
 part(lean,hip+.548,-.015,.115,.178,.14,skin)
 portraitAt(hip+.666,id,skin,veil,talk*.16+.035*sin(time*2+id),.13*sin(time+id),hero,nearby)
 if(woman){
 part(0,hip+.487,.02,.454,.285,.36,veil)
 part(-.036,hip+.401,-.11,.295,.253,.138,veil,0,-.38)
 }else if(nearby){
 part(lean,hip+.49,-.018,.195,.061,.191,tint)
 for(let j=0;j<3;j++)part(lean,hip+.24+j*.075,-.18,.014,.014,.012,white)
 }
 if(hero){
 part(0,hip+.244,.18,.326,.426,.194,0x583c2b,0,0,4)
 part(0,hip+.19,.244,.261,.193,.092,0x956340,0,0,4)
 part(0,hip+.31,.26,.105,.04,.018,0xdcb376)
 for(let s of [-1,1])part(s*.129,hip+.325,0,.049,.426,.401,0x533828)
 }
 if((woman||wrap)&&!tea)part(0,hip*.548,0,woman?.612:.509,hip-.087,.47+moving*.23,wrap?dress[(id+3)%8]:tint,0,0,wrap?7:6)
 else part(0,hip-.045,0,.335,.203,.237,woman?tint:pants)
 for(let s of [-1,1]){
 let u=((phase/(2*Math.PI)+(s<0?.5:0))%1+1)%1
 let swing=u>.5?(u-.5)*2:0
 let stride=(u<=.5?4*u-1:cos(Math.PI*swing))*moving
 let hand=load?.86:tea?.73:s===1?talk:0
 let x=s*(woman?.179:.19),ex=s*.258,ey=shoulder-.302+hand*.083,ez=-.028-.128*stride-.104*hand
 let wx=tea&&s>0?.255:s*(.264-.095*hand),wy=tea&&s>0?.793:ey-.263+hand*.399+.044*abs(stride)
 let wz=tea&&s>0?-.378:ez-.106-.13*stride-.156*hand
 link(x,shoulder,0,ex,ey,ez,.135,tint)
 part(x,shoulder-.027,0,.15,.159,.17,tint)
 link(ex,ey,ez,wx,wy,wz,.092,woman?tint:skin)
 part(wx,wy-.038*(1-hand),wz-.026,.077,.135,.085,skin,hand*1.4+.29)
 let ankleZ=tea?-.426:stride*.285+s*.04*(1-moving)
 let ankleY=.088+.124*sin(Math.PI*swing)*moving
 let rise=hip-ankleY,bend=Math.sqrt(max(.001,.431**2-(rise*rise+ankleZ*ankleZ)/4))
 let kneeY=tea?.502:(hip+ankleY)/2-bend*ankleZ/.85,kneeZ=tea?-.411:ankleZ/2-bend*rise/.85
 let leg=woman?tint:pants
 if(s===1&&tea&&woman){
 part(0,.329,-.413,.476,.453,.295,tint,0,0,6)
 part(0,.513,-.206,.396,.175,.571,tint)
 }
 if(!wrap&&(!woman||tea)){
 link(.085*s,hip-.039,0,.11*s,kneeY,kneeZ,.159,leg)
 link(.11*s,kneeY,kneeZ,.11*s,ankleY,ankleZ,.139,leg)
 }
 part(.11*s,ankleY-.029,ankleZ-.056,.134,.117,.272,0x241e1b)
 }
}
function pedestrian(o){
 let {x,z,span,phase,role,tint,id=12}=o
 let wave=span?time*o.pace/span+phase:0
 if(o.across)x+=span*sin(wave);else z+=span*sin(wave)
 
 let d=hypot(x-p.x,z-p.z)
 if(d>36-economy*8||o.tier>2-economy&&d>10||lobby)return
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
 let step=span*sin(wave)*Math.sign(cos(wave))
 let moving=span?min(1,abs(cos(wave))*7):0
 let angle=span?(o.across?0:Math.PI/2)+(o.across?-1:1)*Math.atan(35*cos(wave)):o.face
 let talk=!span?max(0,sin(time*2.4+phase)):0
 base.position.set(x,role==='load'?0:.16,z)
 base.rotation.set(0,angle,0);base.scale.set(scale*(.96+id%5*.022),scale*(seated?1:.96+id%4*.025),scale);base.updateMatrix()
 figure(id,tint,role,step*strideRate/scale,moving,talk,d<13)
 if(kid){
 let bounce=.22+.19*abs(sin(time*3))
 part(.52,bounce,0,.38,.38,.38,0xeca83b)
 part(.52,bounce,0,.39,.112,.39,white,0,step)
 }
 if(seated){
 part(0,.396,0,.48,.08,.42,0x834629,0,0,1)
 part(0,.18,0,.26,.36,.26,0x80452a,0,0,2)
 part(.265,.81,-.427,.105,.135,.105,0xf8ead5,0,0,2)
 part(.265,.88,-.427,.09,.006,.09,0x914a22,0,0,2)
 }
}
function cabin(o){
 const t=o.type===4,h=o.h,w=o.w,z=t?-.34:-o.l*.093,y=h*(t?.738:.785)
 base.position.copy(o.g.position);base.rotation.copy(o.g.rotation);base.scale.set(1,1,1);base.updateMatrix()
 if(!t){
 part(0,h*.55,.05,w*.88,.07,o.l*.46,0x20252b,0,0,1)
 part(0,h*.57,o.l*.24,w*.80,h*.19,.12,0x24212a,0,0,1)
 }
 let look=clamp((o.offset||0)*.025+.022*sin(time*1.3+o.id),-.056,.056)
 let guest=o===p?jobs[job]:null
 for(let i=0;i<=(guest||o.id%3===0?1:0);i++){
 let x=t?0:(i?1:-1)*w*.214,b=i&&t?.31:z
 base.position.copy(o.g.position)
 base.translateX(x);base.translateZ(b);base.updateMatrix()
 let face=i&&guest?guest.face:o.id+i,veil=i&&guest?shawls[face*3%7]:shawls[o.id%7]
 let skin=complexions[face%7],shirt=i&&guest?guest.tint:dress[face%8]
 part(0,y-.36,.134,.45,.6,.135,0x242328)
 part(0,y-.38,0,.42,.485,.31,shirt,0,0,4)
 if(i)part(0,y-.177,0,.443,.219,.352,veil)
 part(0,y-.153,0,.13,.174,.14,skin)
 portraitAt(y,face,skin,i?veil:0,0,look*5,false,true)
 if(i)continue
 for(let s of [-1,1]){
 part(s*.177,y-.238,-.03,.157,.177,.17,shirt)
 link(s*.177,y-.237,-.03,s*.217,y-.36,-.23,.135,shirt)
 link(s*.217,y-.36,-.23,s*.158,y-.306,-.45,.096,skin)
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
 for(let o of localFleet){
 o.g.visible=!lobby&&hypot(o.x-p.x,o.z-p.z)<(economy?42:58)
 if(!o.g.visible)continue
 o.g.position.x=o.x;o.g.position.z=o.z;o.g.rotation.y=-o.a-(o.yawOffset||0)
 if(o.bike&&o.ai)rider(o)
 }
 if(p===foot){
 base.position.set(p.x,0,p.z);base.rotation.set(0,-p.a,0);base.scale.setScalar(1);base.updateMatrix()
 figure(4,0x378687,'player',footPhase,footMotion,0,true)
 }
 for(let o of people)if(abs(o.x-p.x)<43&&abs(o.z-p.z)<45)pedestrian(o)
 if(!lobby&&economy<2)extras()
 for(let j of riders){
 let waiting=!lobby&&!racing&&jobs[offer]===j&&job<0
 j.tag.visible=waiting
 if(!waiting)continue
 let [x,z]=stops[j.from]
 x=Math.sign(x)*(abs(x)+5)
 j.tag.rotation.y=-camA
 if(hypot(x-p.x,z-p.z)>38){j.tag.visible=false;continue}
 if(hypot(x-p.x,z-p.z)<3.6)z+=p.z<=z?4:-4
 j.tag.position.set(x,2.45,z)
 base.position.set(x,.16,z);base.rotation.set(0,Math.sign(x)*Math.PI/2,0);base.scale.setScalar(1);base.updateMatrix()
 figure(j.face,j.tint,'chat',0,0,1,true)
 }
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

// Reserve turning room even for crossing traffic and cars returning at the map seam.
function reserveTraffic(o,along,cross,dir){
 if(p===foot)return
 let side=abs(o[cross]-p[cross]),ahead=(p[along]-o[along])*dir
 let stopping=abs(p.v)<7
 if(side>=(stopping?11:3.6)||abs(ahead)>32)return
 if(ahead>0){
 let space=ahead-11
 o.v=min(o.v,Math.sqrt(16*max(0,space)),max(0,space/dt))
 // Yield backwards if the player stopped close or is reversing towards us.
 if(space<0)o.v=max(-4,space*2)
 }else if(stopping&&ahead> -11)o.v=max(o.v,3)
}
let hornAt=0
function traffic(o){
 const vertical=abs(cos(o.a))>.9,along=vertical?'z':'x',cross=vertical?'x':'z'
 let dir=vertical?-Math.sign(cos(o.a)):Math.sign(sin(o.a)),right=vertical?-dir:dir
 o.home??=o[cross]
 let road=o[along],junction=abs(road-100*Math.round(road/100))
 let target=junction<17?min(o.ai,8+.32*max(0,junction-4)):o.ai
 let avoid=false,merge=true
 if(abs(o.x-p.x)+abs(o.z-p.z)<110)for(let t of roadUsers){
 if(t===o||t.sleep||t===p)continue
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
 if(!o.start&&o.id%5===2&&vertical&&junction>35&&time>(o.nextStop||0)&&!avoid&&!o.until){
 o.until=time+5;o.nextStop=time+33
 }
 if(o.until&&time>o.until&&merge)o.until=0
 if(o.until)target=time<o.until-3.6?min(target,4):0
 if(!target&&o.v>2&&time>hornAt&&hypot(p.x-o.x,p.z-o.z)<22){sound(295);hornAt=time+8}
 let prior=o.offset||0
 // Slip towards the kerb when a faster driver catches a rider.
 let closeLane=abs(p[along]-road)<11&&abs(p[cross]-o.home)<2.3
 // When a red prevents the usual forward escape, leave the centre clear.
 let dodge=closeLane&&(o.bike||abs(p.v)<7&&crossings.some(j=>
 abs(j[cross]-o.home)<7&&abs(j[along]-road)<32))
 o.offset=smooth(prior,dodge?(o.home*right>100*Math.round(o.home*right/100)+4?-2.3:2.35):o.until?2.58:avoid?-2.45:0,dodge?9:2.6)
 o.yawOffset=smooth(o.yawOffset||0,clamp((o.offset-prior)/(dt*max(6,o.v)),-.19,.19),5)
 o[cross]=o.home+right*o.offset
 let line=Infinity
 for(let j of crossings)if(abs(j[cross]-o.home)<7&&red(j,vertical)){
 let distance=(j[along]-road)*dir
 if(distance>=11){
 line=distance-11-o.l*.5
 target=min(target,Math.sqrt(14*max(0,line)))
 }}
 o.v+=clamp(target-o.v,-9*dt,3*dt)
 reserveTraffic(o,along,cross,dir)
 if(line<Infinity)
 o.v=min(o.v,max(0,line/dt))
 let lo=vertical?-210:-310,hi=vertical?210:8,next=road+dir*o.v*dt
 if(next<lo||next>hi){
 let entry=dir>0?lo:hi
 if(o.v<0||roadUsers.some(t=>t!==o&&!t.sleep&&abs(t[along]-entry)<7&&abs(t[cross]-o[cross])<2)||abs(entry-p[along])<18&&abs(o[cross]-p[cross])<12){o.v=0;return}
 next=entry
 }
 o[along]=next
}

function details(){
 for(let g of stock)g.visible=g.position.distanceTo(C.position)<(economy?23:38)
 updateCoast()
 for(let i=0;i<boats.length;i++){let o=boats[i];o.visible=p.x>-60&&abs(o.position.z-p.z)<115;o.position.y=-.32+.12*sin(time+i);o.rotation.x=.043*sin(time+i)}
 
 for(let {m,j,vertical,stop} of heads){
 m.visible=hypot(j.x-p.x,j.z-p.z)<85
 m.material.color.set(stop===red(j,vertical)?stop?0xff2211:0x14ff87:0x19191a)
 }
 for(let flag of flags){
 flag.visible=hypot(flag.position.x-p.x,flag.position.z-p.z)<85
 if(!flag.visible)continue
 let a=flag.geometry.attributes.position
 for(let i=0;i<a.count;i++){let x=a.getX(i)+.5;a.setZ(i,x*(.29*sin(time*2-x*7)+.11*sin(time*3-x*12)))}
 a.needsUpdate=true}
 R.shadowMap.needsUpdate=R.shadowMap.needsUpdate||frames%(economy?6:quality>1?2:quality<.9?5:3)===0
 
 sun.target.position.set(Math.round(p.x),0,Math.round(p.z));sun.position.copy(sun.target.position).add(new T.Vector3(55,49-22*warmth,26-63*warmth))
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
let footPhase=0,footMotion=0
box(foot.g,0,.032,0,.94,1.23,1,shade,new T.PlaneGeometry()).rotation.x=-Math.PI/2
for(let x of axes)for(let i=0;i<6;i++)car((i+4)%5,x+(i%2?-3:3),(i===0?94:127-i*56),i%2?Math.PI:0,14+i%4)
for(let z of rows)for(let i=0;i<4;i++)car((i+1)%5,-45-i*70,z+(i%2?-3:3),i%2?-1.571:1.571,8)
for(let x of axes)for(let z=-175;z<200;z+=50)car(x===0&&z===125?0:cars.length%5,x+8,z,0)
// Signal heads share the same clock as the stop lines. Two seconds of clearance.
const crossings=[{x:-100,z:0,shift:0},{x:-200,z:-100,shift:10}]
function red(j,vertical){
 let phase=(time+j.shift)%20
 return vertical?phase<10||phase>=18:phase>=8
}
const heads=[]
for(let j of crossings)for(let vertical of [true,false])for(let s of [-1,1]){
 let x=j.x+(vertical?7:10)*s,z=j.z+(vertical?10:-7)*s
 box(trim,x,2,z,.14,4,.14,dark)
 box(trim,x,4,z,vertical?.78:.42,1.65,vertical?.42:.78,dark)
 box(trim,j.x+s*(vertical?3.3:11),.023,j.z+s*(vertical?11:-3.3),vertical?6:.28,.012,vertical?.28:6,white)
 for(let stop of [true,false]){
 let m=box(S,x+(vertical?0:.23*s),stop?4.47:3.53,z+(vertical?.23*s:0),.52,.52,.52,new T.MeshBasicMaterial({toneMapped:false}),ball)
 heads.push({m,j,vertical,stop})
 }
}
let streak=0,approach=null
function rewardStop(){
 if(lobby||racing||job<0||p===foot||!p.hp){approach=null;streak=0;return}
 for(let j of crossings){
 let vertical=abs(cos(p.a))>.9,dir=vertical?-Math.sign(cos(p.a)):Math.sign(sin(p.a))
 let d=(vertical?j.z-p.z:j.x-p.x)*dir,side=(vertical?j.x-p.x:p.z-j.z)*dir
 if(!vertical&&abs(sin(p.a))<.9||side<0||side>6.5||d<7||d>35)continue
 if(!red(j,vertical))break
 if(!approach&&p.v>1&&d>15)approach={j,vertical,paid:false}
 if(approach?.j===j&&approach.vertical===vertical&&!approach.paid){
 if(d<11){streak=0;approach.paid=true}
 if(d>=11&&abs(p.v)<.45&&time>=(p.cool||0)&&!keys.gas){
 let queued=roadUsers.some(o=>o.ai&&!o.sleep&&abs(o.v)<.5&&cos(o.a-p.a)>.9&&
 abs(vertical?o.x-p.x:o.z-p.z)<2&&abs(vertical?o.z-p.z:o.x-p.x)<14&&
 (vertical?p.z-o.z:p.x-o.x)*dir<0)
 if(d>17&&!queued)return
 let cycle=Math.floor((time+j.shift+(vertical?2:12))/20)
 if(j.paid?.vertical===vertical&&j.paid.cycle===cycle)return
 j.paid={vertical,cycle}
 approach.paid=true
 let bonus=50*min(3,++streak)
 wallet+=bonus
 if(profile.shift.active)profile.shift.earned+=bonus
 save()
 $('cash').textContent=wallet.toLocaleString('en-US')+' SOS'
 say('Red light ×'+streak+'  ·  +'+bonus+' SOS')
 }
 }
 return
 }
 approach=null
}

// Compact traffic-only models. Keep their occupants out of the Take pool.
const localFleet=[],ring=new T.TorusGeometry(.31,.033,5,18).rotateY(Math.PI/2)
function roadModel(kind,x,z,a,v){
 let g=group(),bike=kind<2,motor=kind===1,bus=kind===3,pickup=kind===2
 let paint=[0x119ea6,0xe14324,0x397b8a,0xffc343,0x9e303a,0x567f52][kind]
 const put=(...args)=>box(g,...args)
 if(bike){
 for(let s of [-1,1]){
 let b=.62*s
 put(0,.35,b,1,1,1,dark,ring)
 if(motor)put(0,.35,b,.16,.66,.66,dark,tireGeo)
 put(0,.35,b,.18,motor?.37:.09,motor?.37:.09,0xbcc2c4,tireGeo)
 put(0,.66,b-.11*s,.064,.72,.064,paint).rotation.x=-s*.35
 put(0,.36,b/2,.055,.055,.66,paint)
 put(0,.62,b/3,.055,.66,.055,paint).rotation.x=s*.64
 }
 put(0,.84,0,.09,.08,.92,paint).rotation.x=.14
 put(0,.92,.21,motor?.39:.21,.12,motor?.71:.27,dark)
 put(0,1.01,-.44,.68,.05,.06,dark)
 if(motor){
 put(0,.55,.03,.42,.46,.6,0x535960)
 put(0,.82,-.23,.49,.38,.58,paint,ball)
 put(0,.89,-.59,.23,.23,.2,0xffedc1,ball)
 put(0,.84,.56,.31,.12,.1,0xf93022)
 }
 }else{
 let h=bus?2.48:pickup?1.82:1.44,w=bus?2:1.82,l=bus?5.4:4.6
 put(0,.68,0,w,.78,l,paint)
 let roof=bus?5.2:pickup?1.8:2.65,mid=pickup?-.44:.06
 put(0,(h+1)/2,mid,w-.12,h-1,roof,0x233c48)
 put(0,h,mid,w-.04,.14,roof+.07,bus?white:paint)
 for(let i=0;i<=(bus?5:2);i++)put(0,(h+1)/2,mid+(i/(bus?5:2)-.5)*(roof-.08),w-.08,h-1,.09,paint)
 if(pickup)put(0,1.075,1.36,1.58,.03,1.52,dark)
 for(let s of [-1,1]){
 if(bus)put(s,1,0,.02,.19,l,white)
 for(let t of [-1,1]){
 put(s*w*.46,.36,t*l*.32,.24,.72,.72,dark,tireGeo)
 put(s*w*.46,.36,t*l*.32,.26,.38,.38,0xb4b7ac,tireGeo)
 put(s*.65,.76,t*l*.5,.4,.18,.05,t>0?0xc61910:0xfff4c5)
 }}
 }
 batch(g)
 box(g,0,.028,0,bike?1.28:3,bike?2.8:6,1,shade,new T.PlaneGeometry()).rotation.x=-Math.PI/2
 g.position.set(x,v?0:.16,z);g.rotation.y=-a
 let o={g,kind,bike,x,z,a,v,ai:v,id:100+localFleet.length,w:bike?.68:2,l:bike?2:5.4,start:{x,z,v}}
 localFleet.push(o)
}
for(let x of [-200,-100,0]){
 roadModel(1,x+3,32,0,11)
 roadModel(0,x+5.6,24,0,5)
 roadModel(0,x-5.6,-75,Math.PI,5)
 roadModel(1,x-3,114,Math.PI,12)
 for(let z of [-62,41,139]){
 roadModel(0,x-8.2,z,.36,0);roadModel(1,x-8.3,z+3,.48,0)
 }
}
for(let z of [238,265])roadModel(+(z===265),8,z,-.5,0)
for(let [i,z] of rows.entries()){
 roadModel(2+i%4,-116,z+3,Math.PI/2,9)
 roadModel(2+(i+2)%4,-185,z-3,-Math.PI/2,9)
}
const roadUsers=cars.concat(localFleet.filter(o=>o.ai))
function rider(o){
 base.position.copy(o.g.position);base.rotation.copy(o.g.rotation);base.scale.setScalar(1);base.updateMatrix()
 let skin=0x74422c,shirt=o.kind?0xf4bd54:0x269997
 part(0,1.24,.12,.44,.57,.31,shirt,-.24,0,4)
 portraitAt(1.63,o.id,skin,false,0,0,false,true)
 if(o.kind)part(0,1.71,-.025,.32,.24,.34,0x273345)
 for(let s of [-1,1]){
 let x=s*.16,y=.34+(o.kind?0:s*.14*sin(time*6))
 link(x,1,.18,x,.69,-.18,.165,0x23304a)
 link(x,.69,-.18,x,y,.01,.125,0x23304a)
 part(x,y,0,.14,.1,.25,dark)
 link(x,1.41,.06,s*.25,1.16,-.13,.124,shirt)
 link(s*.25,1.16,-.13,s*.29,1.02,-.44,.09,skin)
 }
}

const keys={},say=(s,d=2)=>{if(!s.startsWith('★'))$('msg').classList.remove('arrival');$('msg').textContent=s;end=time+d}
let captureBus;let ac,motor,gain,noise,wind
function audio(){if(profile.muted||panel)return;if(ac){if(ac.state==='suspended')ac.resume();return}ac=new AudioContext();motor=ac.createOscillator();motor.type='triangle';gain=ac.createGain();motor.connect(gain).connect(ac.destination);motor.start()
 noise=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate);let a=noise.getChannelData(0),u=0;for(let i=0;i<a.length;i++)a[i]=u=u*.94+.12*(Math.random()-.5)
 wind=ac.createGain();let n=ac.createBufferSource();n.buffer=noise;n.loop=true;n.connect(wind).connect(ac.destination);n.start()}
function sound(freq){if(!ac||profile.muted||panel)return;let n=freq?ac.createOscillator():ac.createBufferSource(),g=ac.createGain();if(captureBus)g.connect(captureBus);if(freq){n.frequency.value=freq;n.type='sawtooth'}else n.buffer=noise;g.gain.value=freq?.04:.26;g.gain.exponentialRampToValueAtTime(.001,ac.currentTime+.5);n.connect(g).connect(ac.destination);n.start();n.stop(ac.currentTime+.51)}
function blocked(x,z,r){
 // Keep the full vehicle envelope clear of the mosque and stall fronts.
 if(r>=2&&abs(x+50)<41.7&&abs(z+50)<41.7)return true
 if(r>=2&&abs(x+209.5)<3.28&&abs(z+100)<88&&abs(z+100)>12)return true
 // A rotating Land Cruiser sweeps a 2.67 m radius.
 let edge=r>=2?2.7:r
 return x<west+edge||x>coast-edge||z< -endZ+edge||z>313-edge||z>endZ-edge&&x< -213+edge||walls.some(([a,b,w,h])=>abs(x-a)<w+r&&abs(z-b)<h+r)}
function enter(o){stalled=assist=0;p=o;finishCar();lateral=steer=0;p.ai=0;p.yawOffset=0;p.v=0;say(o.name||'Walk  ·  Find a car')}
// Liido loop. Times use the foreground clock, independent of simulation speed.
let route=[[3,106],[3,8],[3,-92],[-94,-103],[-198,-103],[-203,-5],[-203,97],[-104,103],[-4,103], [3,52]]
let racing=false,stage=0,started=0,best=0,orbit=0,drag=null,pausedAt=0,clockNow=()=>performance.now()/1000
try{best=Number(localStorage.xamarLap)||0}catch{}
const fmt=n=>Math.floor(n/60)+':'+(n%60).toFixed(1).padStart(4,'0')
document.addEventListener('visibilitychange',()=>{
 if(panel)return
 if(document.hidden)pausedAt=clockNow()
 else{if(started&&pausedAt)started+=clockNow()-pausedAt;pausedAt=0;last=performance.now()}
})
const grid=cars.map(({x,z,a,v,ai})=>({x,z,a,v,ai}))
function resetGrid(){
 streak=0;approach=null
 for(let o of localFleet)Object.assign(o,o.start,{home:undefined,offset:0,yawOffset:0})
 stalled=assist=0
 cars.forEach((o,i)=>{
 Object.assign(o,grid[i],{hp:100,cool:0,home:undefined,sleep:false,offset:0,yawOffset:0,nextStop:0,until:0})
 o.shell.rotation.set(0,0,0)
 })
 p=cars[0];near=null;cameraReach=5.95;kick=0
}
let course=0
const courses=[
 {name:'Liido Loop',points:route,limits:[65,80,100]},
 {name:'Market Sprint',points:[[3,105],[-94,103],[-197,103],[-203,5],[-203,-50]],limits:[33,43,56]},
 {name:'Coast Run',points:[[3,55],[3,-47],[3,-102],[-95,-103],[-197,-103],[-203,0],[-203,196],[-203,298],[-4,303],[3,255]],limits:[84,105,130]}
]
function raceMenu(){
 sheet('Time trials','Gold  /  Silver  /  Bronze  ·  seconds',
 [...courses.map(({name,limits},i)=>[name+'  ·  '+limits.join(' / ')+(profile.times[i]?'  ★ '+fmt(profile.times[i]):''),()=>beginRace(i)]),['Back',dismiss]])
}
function beginRace(i){
 dismiss();course=i;route=courses[i].points;racing=true
 action('reset');$('race').textContent='End run'
 say(courses[i].name+'  /  Accelerate to start',3)
}
function startRace(){
 if(!racing)return raceMenu()
 racing=false;stage=started=0;$('race').textContent='Races';say('Free drive')
}
function finishRace(score){
 let c=courses[course],medal=['Gold','Silver','Bronze'][c.limits.findIndex(n=>score<=n)]||'Finished'
 profile.times[course]=min(profile.times[course]||Infinity,score)
 if(!course){best=profile.times[0];try{localStorage.xamarLap=best}catch{}}
 save();racing=false;started=0;$('race').textContent='Races'
 sheet(c.name,medal+'  ·  '+fmt(score)+'\nBest   '+fmt(profile.times[course])+'\nGold / Silver / Bronze    '+c.limits.join(' / ')+' s',
 [['Retry',()=>beginRace(course)],['Races',raceMenu],['Free drive',dismiss]])
}
function chime(f){
 if(!ac||profile.muted||panel)return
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
 drawRoads(c)
 c.fillStyle='#253943';for(let [x,z,w,h] of walls)c.fillRect(x-w,z-h,2*w,2*h)
 c.fillStyle='#efd092';c.fillRect(8,-211,4,522)
 if(racing&&p!==foot){c.beginPath();c.moveTo(p.x,p.z);for(let i=stage;i<route.length;i++)c.lineTo(...route[i]);c.strokeStyle='#ffd06c';c.lineWidth=5;c.stroke()}
 for(let o of cars)if(o!==p&&!o.sleep&&o.hp&&abs(o.x-p.x)<125&&abs(o.z-p.z)<125){
 c.fillStyle=o.ai?'#fff9':'#d9ffff';c.fillRect(o.x-2/k,o.z-2/k,4/k,4/k)}
 if(target){let [x,z]=target;c.fillStyle='#ffcc59';c.beginPath();c.arc(x,z,10/k,0,7);c.fill();c.strokeStyle='#fff';c.lineWidth=3/k;c.stroke()}
 c.restore();c.fillStyle='#fff';c.strokeStyle='#073a53';c.lineWidth=3;c.beginPath();c.moveTo(108,87);c.lineTo(122,123);c.lineTo(108,116);c.lineTo(94,123);c.closePath();c.fill();c.stroke()
}
// Split each street at junctions and loading zones. Distances are centreline metres.
const stops=[[-204,-50,'Bakaaro'],[4,50,'Liido'],[-104,-150,'Maka Al-Mukarama'],
 [4,-50,"Arba'a Rukun"],[-204,150,'Maka Al-Mukarama'],[4,170,'Liido'],[4,255,'Jaziira']]
const nodes=[],edges=[]
function vertex(x,z){
 let i=nodes.findIndex(a=>a[0]===x&&a[1]===z)
 return i<0?nodes.push([x,z])-1:i
}
const destinations=stops.map(([x,z])=>vertex(Math.round(x/100)*100,z))
function streetLine(points){
 for(let i=1;i<points.length;i++)edges.push([points[i-1],points[i]])
}
for(let x of axes){
 for(let z of rows)vertex(x,z)
 if(x===-200||x===0)vertex(x,300)
 streetLine(nodes.map((a,i)=>i).filter(i=>nodes[i][0]===x).sort((i,j)=>nodes[i][1]-nodes[j][1]))
}
for(let z of rows)streetLine(axes.map(x=>vertex(x,z)))
streetLine([vertex(-200,300),vertex(0,300)])
const lengths=nodes.map((_,i)=>nodes.map((_,j)=>i===j?0:Infinity))
for(let [i,j] of edges)lengths[i][j]=lengths[j][i]=hypot(nodes[i][0]-nodes[j][0],nodes[i][1]-nodes[j][1])
const hops=lengths.map(row=>row.map((_,j)=>j))
for(let k=0;k<nodes.length;k++)for(let i=0;i<nodes.length;i++){
 for(let j=0;j<nodes.length;j++){
 let via=lengths[i][k]+lengths[k][j]
 if(via<lengths[i][j]){lengths[i][j]=via;hops[i][j]=hops[i][k]}
 }
}
// Only join segments alongside the car. At a junction both streets are valid.
function guidance(id){
 let goal=destinations[id],best=Infinity,next=-1,nearest=Infinity
 for(let [i,j] of edges){
 let [x,z]=nodes[i],[u,v]=nodes[j]
 let side=max(abs(p.x-clamp(p.x,x,u)),abs(p.z-clamp(p.z,z,v)))
 if(side>max(6,nearest))continue
 if(nearest>6&&side<nearest){best=Infinity;nearest=side}
 for(let n of [i,j]){
 let [a,b]=nodes[n],d=hypot(a-p.x,b-p.z)+lengths[n][goal]
 if(d<best){best=d;next=n}
 }
 }
 let path=[nodes[next]]
 while(next!==goal){
 next=hops[next][goal]
 path.push(nodes[next])
 }
 if(path.length>1&&hypot(path[0][0]-p.x,path[0][1]-p.z)<6)path.shift()
 let [x,z]=stops[id]
 if(path.length===1||path.at(-2)[0]===nodes[goal][0])path.pop()
 path.push([x,z])
 return path
}
let picking=false,picked=-1,trail=[]
const places=[1,0,2,3,6]
function drawRoads(c){
 c.lineCap='round';c.lineJoin='round'
 c.beginPath()
 for(let [i,j] of edges){c.moveTo(...nodes[i]);c.lineTo(...nodes[j])}
 c.strokeStyle='#789498';c.lineWidth=19;c.stroke()
 if(trail.length){
 c.beginPath();c.moveTo(p.x,p.z)
 for(let point of trail)c.lineTo(...point)
 c.strokeStyle='#ffca54';c.lineWidth=5;c.stroke()
 }
}
function openMap(){
 if(panel)return
 if(racing||p===foot){say(racing?'End run to choose a destination':'Enter a vehicle first');return}
 picking=true
 Object.keys(keys).forEach(k=>keys[k]=0)
 $('atlas').hidden=false
 let c=$('plan').getContext('2d')
 c.save();c.scale(2,2);c.translate(330,230)
 c.fillStyle='#18353e';c.fillRect(-330,-230,380,560)
 c.fillStyle='#138590';c.fillRect(12,-230,38,560)
 drawRoads(c)
 places.forEach((id,i)=>{
 let [x,z,name]=stops[id],el=$('place'+i)
 el.textContent=(i+1)+'  '+name
 el.classList[id===picked?'add':'remove']('chosen')
 c.fillStyle='#ffcf68';c.beginPath();c.arc(x,z,20,0,7);c.fill()
 c.fillStyle='#142c32';c.font='bold 28px Arial';c.textAlign='center';c.fillText(i+1,x,z+10)
 })
 c.beginPath();c.arc(p.x,p.z,9,0,7);c.fillStyle='#39edce';c.fill();c.strokeStyle='white';c.lineWidth=3;c.stroke()
 c.restore()
}
function choose(id){
 picking=false;$('atlas').hidden=true
 if(id!==undefined){
 if(job>=0){say('Deliver to '+place(jobs[job].to)+' first');return}
 picked=id;trail=[];offer=-1;leave=false;profile.shift.active=false;save()
 }
}
map.onclick=()=>{if(!lobby)openMap()}
$('plan').onclick=e=>{
 let r=e.currentTarget.getBoundingClientRect()
 let id=places.find(i=>hypot((e.clientX-r.left)*380/r.width-330-stops[i][0],(e.clientY-r.top)*560/r.height-230-stops[i][1])<35)
 if(id!==undefined)choose(id)
}
const jobs=[
 ['Cambahan',1],['Shaaha',2],['Dharka',3],['Muuska',4],
 ['Qaraha',5],['Kalluunka',0],['Kalluunka',0]
].map(([goods,to],from)=>({from,to,pay:5000,goods}))
const place=id=>stops[id][2]
const riders=[
 ['Ayaan',1,0,1,0xe45065],['Hodan',0,3,3,0x38c8af],
 ['Sahra',2,6,5,0xffb541],['Maryan',6,1,7,0x906ada]
].map(([name,from,to,face,tint])=>({name,from,to,face,tint,pay:3500}))
for(let j of riders)j.tag=label(S,0,0,0,2.2,.58,j.name,0,'#116255','#ffffff')
jobs.push(...riders)
const dialogue=j=>j.name?'Fadlan '+place(j.to)+' i gee.':j.goods+' gee '+place(j.to)+'.'
const shiftRoute=[1]
while(shiftRoute.length<4)shiftRoute.push(jobs[shiftRoute.at(-1)].to)
const itinerary=[...shiftRoute,jobs[shiftRoute.at(-1)].to].map(place).join(' → ')
const newShift=()=>({done:0,earned:0,damage:0,active:false})
const profile={shift:newShift(),owned:[],paint:0,trim:false,muted:false,sensitivity:1,times:[]}
let wallet=0,job=-1,offer=-1,loss=0,leave=false,pending=-1,receipt=null
try{
 Object.assign(profile,JSON.parse(localStorage.xamar9||'{}'))
 wallet=profile.balance??(Number(localStorage.xamarSOS)||0)
 job=profile.job??-1;loss=profile.loss||0
 if(profile.shift.active&&job<0)offer=shiftRoute[profile.shift.done]
}catch{}
function shiftLabel(){
 let n=profile.shift.done
 $('shift').textContent=n===4?'Shift ★':n?'Shift · '+n+'/4':'First shift'
}
shiftLabel()
function save(){
 shiftLabel()
 $('cash').textContent=wallet.toLocaleString('en-US')+' SOS'
 try{
 localStorage.xamar9=JSON.stringify({...profile,balance:wallet,job,loss})
 localStorage.xamarSOS=wallet
 }catch{$('saveWarning').hidden=false}
}
const items=[['Factory',0,0xffffff],['Lagoon',4000,0x58ffdf],['Sunset',6500,0xff8275],['Indigo',8000,0x938cff],['Bajaaj gold trim',10000]]
let painted
function finishCar(){
 if(painted)painted.body.material=bodyCache[painted.type].mat
 painted=p===foot?null:p
 for(let o of cars)if(o.gold)o.gold.visible=o===p&&profile.trim
 if(!painted)return
 if(profile.paint){
 p.paintMat??=p.body.material.clone()
 p.paintMat.envMap=p.body.material.envMap
 p.paintMat.color.setHex(items[profile.paint][2])
 p.body.material=p.paintMat
 }
 if(p.type===4&&profile.trim&&!p.gold){
 p.gold=group(p.g)
 for(let side of [-1,1]){
 box(p.gold,side*.64,.54,.18,.045,.09,1.72,0xffbf34)
 box(p.gold,side*.61,1.56,.12,.05,.07,1.68,0xffbf34)
 }
 box(p.gold,0,.53,1.31,1.21,.095,.05,0xffbf34)
 }
}
function purchase(i){
 let cost=items[i][1]
 if(cost&&!profile.owned.includes(i)){
 if(wallet<cost)return false
 wallet-=cost;profile.owned.push(i)
 }
 if(i===4)profile.trim=!profile.trim
 else profile.paint=i
 finishCar();save();return true
}
let panel=null,options=[],freezeTime=0
function dismiss(){
 if(started&&racing&&panel)started+=clockNow()-freezeTime
 panel=null;$('sheet').hidden=true;last=performance.now()
 if(!profile.muted)ac?.resume()
}
function sheet(title,body,buttons,settings=false){
 if(!panel)freezeTime=clockNow()
 panel=title;options=buttons
 Object.keys(keys).forEach(k=>keys[k]=0)
 brakeTouches.clear();$('brake').classList.remove('on');ac?.suspend()
 $('sheet').hidden=false
 $('sheetTitle').textContent=title;$('sheetText').textContent=body
 $('tuning').hidden=!settings
 $('choices').innerHTML=buttons.map(([name],i)=>'<button data-option="'+i+'">'+name+'</button>').join('')
}
$('choices').onclick=e=>options[e.target.dataset.option]?.[1]()
$('sensitivity').value=profile.sensitivity*100
$('sensitivity').oninput=e=>{
 profile.sensitivity=e.target.value/100
 $('percent').textContent=e.target.value+'%';save()
}
function shop(note=''){
 sheet('Garage shop',wallet.toLocaleString('en-US')+' SOS  ·  Permanent cosmetics\n'+note,
 [...items.map(([name,cost],i)=>[name+'  ·  '+((i===4?profile.trim:profile.paint===i)?'Equipped':!cost||profile.owned.includes(i)?'Owned':cost+' SOS'),
 ()=>shop(purchase(i)?'Saved':'Insufficient funds')]),['Back',dismiss]])
 for(let i=0;i<4;i++){
 let button=$('choices').children?.[i]
 if(button)button.style.borderLeft='12px solid #'+items[i][2].toString(16).padStart(6,'0')
 }
}
function pauseMenu(){
 const s=profile.shift
 $('percent').textContent=Math.round(profile.sensitivity*100)+'%'
 sheet('Paused',racing?courses[course].name:job>=0?dialogue(jobs[job]):'Free drive  ·  '+wallet+' SOS',
 [['Resume',dismiss],[profile.muted?'Sound off':'Sound on',()=>{profile.muted=!profile.muted;save();pauseMenu()}],
 ...(!racing?[[s.done===4?'Shift summary':'First shift · '+s.done+'/4',shiftMenu],['Passengers',passengerMenu],['Garage shop',shop],['Change vehicle',()=>{dismiss();garage()}]]:[])],true)
}
function shiftMenu(){
 const s=profile.shift
 if(s.done===4){
 sheet('Shift complete ★','4 jobs  ·  '+s.earned+' SOS earned\nDamage   '+s.damage+' points\nUnlocked   Replay first shift'+(receipt?.final?'\n\n'+receipt.text:''),
 [['Free drive',()=>{dismiss();if(lobby)launch()}],...(job<0?[['Replay shift',()=>{profile.shift=newShift();save();shiftMenu()}]]:[]),['Garage shop',shop]])
 return
 }
 sheet('First shift  ·  '+s.done+'/4',itinerary+'\n'+s.earned+' SOS  ·  '+s.damage+' damage\n'+(job>=0?'Finish your current job first.':'Next pickup  ·  '+place(shiftRoute[s.done])),
 [...(job<0?[[s.done?'Continue shift':'Start shift',()=>{
 dismiss();if(lobby)launch()
 s.active=true;offer=picked=shiftRoute[s.done];leave=false;save()
 }]]:[]),[job>=0?'Continue job':'Free drive',()=>{if(job<0){s.active=false;offer=picked=-1;save()}dismiss();if(lobby)launch()}]])
}
function passengerMenu(){
 sheet('Passengers',job>=0?'Finish your current job first.':'Choose a pickup  ·  3500 SOS',
 [...(job<0?riders.map((j,i)=>[j.name+'  ·  '+place(j.from)+' → '+place(j.to),()=>{
 profile.shift.active=false;save();offer=jobs.indexOf(j);picked=j.from;leave=false;dismiss()
 }]):[]),['Back',dismiss]])
}
function propose(i){
 pending=i
 const j=jobs[i]
 sheet(j.name|| (profile.shift.active?'Shift  ·  '+(profile.shift.done+1)+'/4':'Errand'),
 place(j.from)+' → '+place(j.to)+'  ·  '+j.pay+' SOS\n'+dialogue(j),
 [['Accept',()=>{job=i;offer=pending=-1;loss=0;leave=false;save();dismiss();say(dialogue(j),4);chime(660)}],
 ['Skip',()=>{pending=offer=-1;leave=true;profile.shift.active=false;save();dismiss();say('Free drive')} ]])
}
function deliver(id){
 const j=jobs[job]
 if(!j||id!==j.to)return
 const pay=max(1500,j.pay-50*loss),s=profile.shift
 wallet+=pay
 const linked=s.active&&shiftRoute[s.done]===job
 if(linked){s.done++;s.earned+=pay;s.damage+=loss;s.active=s.done<4}
 receipt={id,pay,final:linked&&s.done===4,text:place(id)+'  ·  '+j.pay+' SOS\nDamage deduction   −'+(j.pay-pay)+' SOS\nPaid   +'+pay+' SOS'}
 job=-1;offer=id;leave=true;save();chime(990)
 if(receipt.final)return shiftMenu()
 sheet(j.name?j.name+'  ·  Arrived':'Delivered',receipt.text,
 [[linked?(s.done===3?'Final run → '+place(jobs[id].to):'Next job'):'Next offer',()=>propose(id)],
 ['Free drive',()=>{s.active=false;offer=-1;save();dismiss()}]])
}
const pins=stops.map(([x,z])=>{
 let g=group()
 g.position.set(x,.04,z)
 box(g,0,0,0,1,1,1,new T.MeshBasicMaterial({color:0xffca49}),new T.RingGeometry(2,2.2,32)).rotation.x=-Math.PI/2
 let sign=label(g,x>0?5:-4,2.55,0,3,.66,'ERRAND',0,'#ffcf62','#163436')
 g.visible=false
 return {g,sign}
})
function errands(walk){
 let active=!walk&&!racing&&p.hp, carrying=job>=0
 let touring=picked>=0&&!carrying,id=carrying?jobs[job].to:touring?picked:jobs[offer]?.from??-1
 trail=[]
 const distance=i=>hypot(stops[i][0]-p.x,stops[i][1]-p.z)
 if(id<0)id=distance(0)<distance(1)?0:1
 let d=distance(id)
 pins.forEach(({g,sign},i)=>{
 g.visible=!!active&&(i===id||!touring&&!carrying&&offer<0&&i<2)&&distance(i)<65
 if(g.visible){sign.visible=!(jobs[offer]?.name);sign.rotation.y=-camA;sign.material.color.set(carrying?0x99ffdb:0xffffff)}
 })
 if(!$('cash').textContent)$('cash').textContent=wallet.toLocaleString('en-US')+' SOS'
 $('guide').hidden=true
 if(!active)return
 if(leave&&d>12)leave=false
 if(d<5&&(touring||!leave)){
 picked=-1
 if(carrying)deliver(id)
 else propose(offer>=0&&jobs[offer].from===id?offer:id)
 return
 }
 if(touring||!leave&&(carrying||offer>=0||d<65)){
 trail=guidance(id)
 let [tx,tz]=trail[0],metres=hypot(tx-p.x,tz-p.z)
 for(let i=1;i<trail.length;i++)metres+=hypot(trail[i][0]-trail[i-1][0],trail[i][1]-trail[i-1][1])
 $('guide').hidden=false
 $('bearing').style.transform='rotate('+(Math.atan2(tx-p.x,p.z-tz)-camA)+'rad)'
 const rider=jobs[carrying?job:offer]?.name
 $('destination').textContent=(rider?rider+' · ':touring||carrying?'':'Errand · ')+stops[id][2]+' · '+Math.ceil(metres)+' m'
 return trail.at(-1)
 }
}
function navigate(walk){
 if(racing&&!started&&(keys.gas||keys.brake)){started=clockNow();end=0}
 let target=walk?(near?[near.x,near.z]:null):racing?route[stage]:null
 if(target&&racing&&started&&!walk&&p.hp&&hypot(p.x-target[0],p.z-target[1])<10){
 stage++;chime(660)
 if(stage===route.length){
 let score=clockNow()-started
 finishRace(score);$('timer').textContent='';return
 }else{target=route[stage];if(!course&&(stage===4||stage===7))say(stage===4?'Bakaaro':'Maka Al-Mukarama',1.2)}
 }
 let errandsTarget=errands(walk)
 $('timer').textContent=racing?(stage+1)+'/'+route.length+'   '+fmt(started?clockNow()-started:0):''
 radar(target||errandsTarget)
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
for(let i=0;i<11;i++){
 let boat=group(),sail=new T.BufferGeometry()
 sail.setAttribute('position',new T.Float32BufferAttribute([0,0,0,0,7,0,0,.6,4.2],3));sail.computeVertexNormals()
 box(boat,0,.18,0,1.8,1.32,8.6,i%2?0x1c5977:0x82482a,ball)
 box(boat,0,4,-.5,.085,7.5,.085,0x684932)
 box(boat,0,.7,-.4,1,1,1,new T.MeshLambertMaterial({color:0xfff2d9,side:T.DoubleSide}),sail)
 boat.position.set(42+i%3*9,0,-199+i*48);boat.rotation.y=i*.34+.6;boats.push(boat)
}
let lampGlow=texture(128,128,c=>{let glow=c.createRadialGradient(64,64,1,64,64,64);glow.addColorStop(0,'#ffffee');glow.addColorStop(.12,'#ffdb93aa');glow.addColorStop(.5,'#ff9a3922');glow.addColorStop(1,'#ff900000');c.fillStyle=glow;c.fillRect(0,0,128,128)})
let lightMat=new T.SpriteMaterial({map:lampGlow,blending:T.AdditiveBlending,depthWrite:false}),lamps=group()
const bulbs=new T.MeshBasicMaterial({color:0xffefae,toneMapped:false})
const pools=new T.MeshBasicMaterial({map:lampGlow,transparent:true,opacity:.47,depthWrite:false,blending:T.AdditiveBlending})
for(let road of [0,-100,-200])for(let z=road?-184:-204;z<=204;z+=road?25:24){
 if(road&&abs(z-100*Math.round(z/100))<10)continue
 let m=new T.Sprite(lightMat)
 m.position.set(road?road+6.6:8.7,road?7:8.65,z);m.scale.setScalar(4);lamps.add(m)
 box(lamps,m.position.x,m.position.y,z,.83,.16,.34,bulbs,ball)
 box(lamps,road+5,.04,z,10,14,1,pools,new T.PlaneGeometry()).rotation.x=-Math.PI/2
}
for(let [i,z] of [40,62,142,232,259,280].entries()){
 let g=group(),leisure=i%2
 box(g,0,.51,0,3,1.68,9,leisure?white:0x147689,ball)
 box(g,0,1,0,2.82,.73,8.38,leisure?0x224862:0xffaa38,ball)
 box(g,0,1.33,.54,2.25,.15,5,white)
 box(g,0,1.78,-.28,1.83,.9,1.47,0x204455)
 box(g,0,2.32,-.28,2.07,.19,1.85,white)
 if(!leisure){
 box(g,0,3,.44,.095,4,.095,dark)
 box(g,0,4,.99,.1,.1,2,dark)
 for(let s of [-1,1])box(g,.63*s,1.62,1.84,.79,.53,.96,0xad6336)
 }else{
 for(let s of [-1,1])box(g,s,1.89,2,.065,1.15,.065,dark)
 box(g,0,2.43,1,2.24,.14,3,0xec5728)
 }
 batch(g);g.position.set(i===1?37:i===4?53:31,0,z);g.rotation.y=.98+i
 if(i===1||i===4)g.cruise=z
 boats.push(g)
}
const heli=group(),rotor=group(heli)
box(heli,0,0,0,2.7,2.7,6.1,0xffab24,ball)
box(heli,0,.14,-1.28,2.63,2.24,3.94,0x193348,ball)
box(heli,0,.41,4,.52,.56,6.4,0x304350).rotation.x=-.13
box(heli,0,1.45,6.84,.17,2.2,.96,0xf8a319).rotation.x=.28
box(heli,0,.91,6.24,3,.14,.64,white)
box(heli,0,1.41,0,.18,.92,.18,dark)
for(let s of [-1,1]){
 box(heli,s,-1.47,0,.13,.14,4.2,dark)
 for(let z of [-1,1])box(heli,s*.88,-1,z,.1,.92,.1,dark).rotation.z=s*.32
}
for(let a of [0,Math.PI/2])box(rotor,0,1.84,0,12,.047,.18,dark).rotation.y=a
batch(heli);batch(rotor)
function updateCoast(){
 if(lamps.visible)for(let m of lamps.children)m.visible=m.position.distanceTo(C.position)<65
 for(let g of boats)if(g.cruise){
 let a=time/32
 g.position.z=g.cruise+36*sin(a);g.position.x=(g.cruise>200?53:37)+3*cos(a)
 g.rotation.y=Math.atan2(3*sin(a),-36*cos(a))
 }
 let t=time*Math.PI/90
 heli.position.set(-145+158*cos(t),38+4*sin(t*2),180*sin(t))
 heli.rotation.y=Math.atan2(158*sin(t),-180*cos(t));rotor.rotation.y=time*23
 heli.visible=!lobby&&heli.position.distanceTo(C.position)<145
}

// Blend the two embedded panoramas in linear colour, sampling original photos.
let daylight=0,warmth=0
const skyDome=new T.Mesh(new T.SphereGeometry(350,32,16),new T.ShaderMaterial({
 side:T.BackSide,depthWrite:false,
 uniforms:{day:{value:skyMap},gold:{value:evening},amount:{value:0}},
 vertexShader:`varying vec3 ray;
 void main(){ray=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`uniform sampler2D day,gold;
 uniform float amount;
 varying vec3 ray;
 void main(){
 vec3 r=normalize(ray);
 vec2 uv=vec2(atan(r.z,r.x)*0.15915494+.5,asin(r.y)*0.31830989+.5);
 gl_FragColor=mix(texture2D(day,uv),texture2D(gold,uv),amount);
 gl_FragColor.rgb*=mix(vec3(1.),vec3(1.16,.91,.71),amount);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`
}))
skyDome.visible=false;S.add(skyDome)
const amber=new T.Color(0xffbc75),fillGold=new T.Color(0xffdfc3),hazeGold=new T.Color(0xf2ba89)
function afternoon(){
 daylight=min(240,daylight+dt)
 let t=daylight/240
 warmth=(dusk?.66:0)+(dusk?.34:1)*(1-(1-t)**2)
 skyDome.visible=true;skyDome.position.copy(C.position)
 skyDome.material.uniforms.amount.value=warmth
 S.background=null
 sun.color.set(0xffedde).lerp(amber,warmth);sun.intensity=3.35+.35*warmth
 hemi.color.set(0xd5e5ff).lerp(fillGold,warmth);hemi.intensity=1.46-.19*warmth
 S.fog.color.set(0xe2dbcf).lerp(hazeGold,warmth)
 S.fog.density=.0095+.001*warmth
 lamps.visible=warmth>.78
 let sky=warmth>.5?evening:skyMap
 if(sea.material.envMap!==sky){
 for(let item of bodyCache)item.mat.envMap=sky
 sea.material.envMap=sky
 }
 sea.material.color.set(0xffffff).lerp(hazeGold,.55*warmth)
}
function lighting(){
 skyDome.visible=false;warmth=dusk?1:0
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
 finishCar()
 $('model').innerHTML='<small>0'+(choice+1)+' / 05</small>'+names[choice]
 $('record').textContent=best?'LIIDO LOOP   •   '+fmt(best):''
}
function garage(){
 brakeTouches.clear();$('brake').classList.remove('on')
 lighting();pins.forEach(({g})=>g.visible=false)
 lobby=true;racing=false;stage=started=0;$('race').textContent='Races'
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
 if(panel){
 if(id==='menu'||id==='pause')options.find(([label])=>['Back','Resume','Skip','Free drive'].includes(label))?.[1]()
 return
 }
 if(id==='shop')return shop()
 if(id==='shift')return shiftMenu()
 if(id==='rides'&&!lobby&&!picking&&!racing)return passengerMenu()
 if(!lobby&&!picking&&id==='pause')return pauseMenu()

 if(picking){
 if(id==='closeMap'||id==='menu'||id==='atlasKey')choose()
 if(id==='clearMap')choose(-1)
 if(id?.startsWith('place'))choose(places[+id.slice(5)])
 return
 }
 if(id==='atlasKey'&&!lobby)return openMap()
 audio();if(garageAction(id))return;keys[id]=1
 if(id==='race')startRace()
 if(id==='rides'&&racing)say('End run to pick up passengers')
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
let bindings={m:'atlasKey',enter:'drive',escape:'menu',p:'pause',l:'race',w:'gas',s:'brake',a:'left',d:'right',' ':'slide',e:'swap',r:'reset',h:'horn',f:'fps',arrowup:'gas',arrowdown:'brake',arrowleft:'left',arrowright:'right'}
onkeydown=e=>{if(!e.repeat)action(bindings[e.key.toLowerCase()])};onkeyup=e=>keys[bindings[e.key.toLowerCase()]]=0
onblur=()=>{brakeTouches.clear();$('brake').classList.remove('on');Object.keys(keys).forEach(k=>keys[k]=0);if(ac)ac.suspend()};onfocus=()=>{if(!panel&&!profile.muted)ac?.resume()}
function hit(v){
 if(time<(p.cool||0)||v<3||!p.hp)return
 p.cool=time+.55
 if(job>=0&&!racing){loss+=min(p.hp,25,Math.round(v*.8));save()}
 p.hp=max(0,p.hp-min(25,Math.round(v*.8)))
 kick=min(.16,v*.006);sound(0)
 if(!p.hp){p.shell.rotation.x=-.08;p.v=lateral=0;say('Wrecked  ·  Tap Exit',1000)}
}
// Only assist a sustained stall against a solid face. Resolve one free axis
// at a time and check every incremental move, including at inside corners.
let stalled=0,assist=0,nudges=0
function escapeWall(x,z,pedal){
 if(!pedal||!p.hp){stalled=assist=0;return}
 if(hypot(p.x-x,p.z-z)<.25*dt)stalled+=dt
 else stalled=0
 if(stalled>=3){assist=.65;stalled=0;nudges++}
 if(assist<=0)return
 assist-=dt
 for(let [u,v] of [[1,0],[-1,0],[0,1],[0,-1]]){
 if(!blocked(p.x+u,p.z+v,2))continue
 let nx=p.x-u*dt*1.5,nz=p.z-v*dt*1.5
 if(!blocked(nx,nz,2)){p.x=nx;p.z=nz;if(p.v*(u*sin(p.a)-v*cos(p.a))>0)p.v=0}
 }
}
function contact(o,x,z,d){
 let X=x*cos(o.a)+z*sin(o.a),Z=z*cos(o.a)-x*sin(o.a)
 if(abs(X)<(o.w+p.w)/2&&abs(Z)<(o.l+p.l)*.48){
 hit(hypot(p.v*sin(p.a)-o.v*sin(o.a),p.v*cos(p.a)-o.v*cos(o.a)));let nx=p.x+x/(d||1)*.48,nz=p.z+z/(d||1)*.48
 if(!blocked(nx,nz,2)){p.x=nx;p.z=nz}
 p.v*=-.32;lateral=0
 if(o.ai&&p.hp){o.v*=.86}
 }}
const handling=[[10,19,8,1.72],[10.6,19.5,8.4,1.76],[8,16,5.6,1.45],[11,20,7.6,1.68],[8.8,21,12,2.18]]
function tick(render){
 let beforeX=p.x,beforeZ=p.z
 time+=dt;if(time>end&&$('msg').textContent)$('msg').textContent=''
 let walk=p===foot,turn=(keys.right||0)-(keys.left||0),drift=keys.slide&&!walk
 let [accel,braking,response,yawRate]=handling[p.type??0]
 steer=smooth(steer,turn,response)
 if(walk){
p.a+=steer*dt*2.9;p.v=keys.gas?5:keys.brake?-3:0}
 else if(p.hp){
 let old=p.v
 p.v+=dt*((keys.brake?(p.v>0?-braking:-6):keys.gas?accel:0)-p.v*(drift?1.2:.045)-.006*p.v*abs(p.v))
 if(!keys.gas&&!keys.brake)p.v=Math.sign(p.v)*max(0,abs(p.v)-dt*1.45);p.v=clamp(p.v,-9,39)
 if(keys.brake&&old>0)p.v=max(0,p.v)
 let yaw=steer*clamp(p.v/6,-1,1)*yawRate*profile.sensitivity*(drift?2.45/1.72:1)/(1+abs(p.v)*.025)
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
 escapeWall(beforeX,beforeZ,!walk&&(keys.gas||keys.brake))
 if(walk){
 let travelled=hypot(p.x-beforeX,p.z-beforeZ)
 footMotion=travelled>.0001?1:0
 footPhase+=Math.sign(p.v)*travelled*strideRate
 }
 rewardStop()
 if(!lobby)for(let o of localFleet)if(o.ai){
 traffic(o)
 let x=p.x-o.x,z=p.z-o.z
 if(!walk&&p.hp&&!o.bike&&abs(x)<5&&abs(z)<5)contact(o,x,z,hypot(x,z))
 }
 near=null;let dist=Infinity
 for(let o of cars){
 if(o!==p){
 if(o.ai&&!lobby){
 if(abs(o.x-p.x)+abs(o.z-p.z)>95-economy*9)o.sleep=economy>0&&o.id%4<=economy
 else if(o.sleep&&!economy&&hypot(o.x-p.x,o.z-p.z)>52)o.sleep=false
 if(o.sleep){o.g.visible=false;continue}
 traffic(o)}
 let x=p.x-o.x,z=p.z-o.z,d=hypot(x,z)
 if(!o.sleep&&o.hp&&(!walk||d>6&&!o.ai||d<=6&&availableCar(o))&&(!walk?d<dist:(d+(o.ai&&d>=5?500:0)<dist+(near?.ai&&dist>=5?500:0)))){near=o;dist=d}
 if(!walk&&!lobby&&p.hp&&d<5)contact(o,x,z,d)
 }
 if(!render)continue
 let range=hypot(p.x-o.x,p.z-o.z)
 o.g.visible=o===p||(!lobby||range>12)&&range<85-economy*13&&((o.x-p.x)*sin(camA)-(o.z-p.z)*cos(camA)>-11)
 let close=o===p||range<(quality<.9?10:18)
 if(o.close!==close){o.close=close;for(let m of o.g.children)m.visible=m===o.shell||close
 for(let m of o.shell.children)m.visible=m===o.body||m.isInstancedMesh||m.material===o.lamp||close}
 if(o.gold)o.gold.visible=o===p&&profile.trim
 o.occupied=!lobby&&(o===p&&!racing&&!!jobs[job]?.name||!!o.ai&&range<(economy?15:26))
 if(!!o.occupied!==o.wasOccupied){o.health=-1;o.wasOccupied=!!o.occupied}
 o.scrapes.visible=close&&o.hp<100
 o.g.position.set(o.x,0,o.z);o.g.rotation.y=-o.a-(o.yawOffset||0)
 o.lamp.opacity=o===p&&keys.brake?.94:dusk?.29:0
 if(o.health!==o.hp){
 o.health=o.hp
 let cached=bodyCache[o.type],original=o.occupied?cached.open:cached.geo
 if(o.body.geometry!==cached.geo&&o.body.geometry!==bodyCache[o.type].open)o.body.geometry.dispose()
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
 $('road').textContent=p.z>213?'Jaziira':p.x> -14&&p.z<0&&p.z> -100?"Arba'a Rukun":p.x> -14?'Liido':p.x< -175&&p.z<0?'Bakaaro':'Maka Al-Mukarama'
 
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
 if(!lobby)afternoon()
 details();R.render(S,C)
 if(lobby&&!$('preview').hidden&&time>previewUntil&&showroomReady()&&!R.getContext().isContextLost())$('preview').hidden=true
 if(!lobby)navigate(walk)
}
let cameraReach=6.35,last=performance.now(),frames=0,elapsed=0,show=false
if(best&&!profile.times[0])profile.times[0]=best
 lighting();selectCar()
function frame(now){let d=(now-last)/1000;last=now;if(panel||picking||document.hidden){requestAnimationFrame(frame);return}if(!lobby){
 if(d>.034){economy=min(2,economy+1);steady=0}
 slowFrames=d>.019?slowFrames+1:max(0,slowFrames-1)
 steady=d<.018?steady+1:d>.034?0:max(0,steady-6)
 if(slowFrames>=6){economy=min(2,economy+1);slowFrames=steady=0}
 if(steady>=300){economy=max(0,economy-1);steady=0}
 }
 let interval=clamp(d,.001,.1),steps=Math.ceil(interval/.018);dt=interval/steps;for(let j=1;j<=steps;j++)tick(j===steps?interval:0);frames++;elapsed+=d
 if(elapsed>=1){let fps=frames/elapsed;$('fps').textContent=show?Math.round(fps)+' FPS':'FPS';if(!R.domElement.hasAttribute("data-fixed")&&(fps<53||fps>57&&!economy||economy&&quality>(economy===2?.8:1))){let q=clamp(quality+(fps<53?-.10:quality<1.15?.11:.04),lobby?1:.64,1.35);if(economy)q=min(q,economy===2?.8:1);if(q!==quality){quality=q;size()}}frames=elapsed=0}
 requestAnimationFrame(frame)}
requestAnimationFrame(frame)
