// Junction: a black train crosses a long bridge through a pale clay landscape. Everything here is modelled in code.
import * as THREE from 'three';
const TAU=Math.PI*2,rnd=i=>{const x=Math.sin(i*127.1+3.7)*43758.5453;return x-Math.floor(x)};
const hash=(x,y)=>{const s=Math.sin(x*127.1+y*311.7)*43758.5453;return s-Math.floor(s)};
const noise=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),f=x-i,g=y-j,u=f*f*f*(f*(f*6-15)+10),v=g*g*g*(g*(g*6-15)+10);const a=hash(i,j),b=hash(i+1,j),c=hash(i,j+1),d=hash(i+1,j+1);return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v};
const fbm=(x,y,o)=>{let a=.5,s=0;for(let i=0;i<o;i++){s+=a*noise(x,y);const X=x*1.6-y*1.2;y=x*1.2+y*1.6;x=X+7.3;a*=.48}return s};
const smooth=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)};
const R=a=>82+9*Math.sin(3*a+.6)+5*Math.sin(5*a+2);           // the line is one closed loop, so the ride never ends

export function junction(){
  const scene=new THREE.Scene(),SKY=new THREE.Color('#E2E3E5');scene.background=SKY;scene.fog=new THREE.Fog(SKY,55,175);
  const curve=new THREE.CatmullRomCurve3(Array.from({length:60},(_,i)=>{const a=i/60*TAU;return new THREE.Vector3(Math.cos(a)*R(a),0,Math.sin(a)*R(a))}),true);curve.arcLengthDivisions=1200;const LEN=curve.getLength();
  const at=(s,v=new THREE.Vector3())=>curve.getPointAt(((s/LEN)%1+1)%1,v),dir=s=>curve.getTangentAt(((s/LEN)%1+1)%1);
  const clay=(c,x={})=>new THREE.MeshStandardMaterial({color:c,roughness:.95,metalness:0,envMapIntensity:.55,...x});
  const M=new THREE.Matrix4(),Q=new THREE.Quaternion(),V=new THREE.Vector3(),S=new THREE.Vector3(1,1,1),UP=new THREE.Vector3(0,1,0),E=new THREE.Euler();
  const add=(g,m,cast=true,get=true)=>{const o=new THREE.Mesh(g,m);o.castShadow=cast;o.receiveShadow=get;scene.add(o);return o};
  const many=(g,m,n,put,cast=true)=>{const o=new THREE.InstancedMesh(g,m,n);for(let i=0;i<n;i++){put(i);o.setMatrixAt(i,M.compose(V,Q,S))}o.castShadow=cast;o.receiveShadow=true;o.frustumCulled=false;scene.add(o);S.set(1,1,1);return o};
  const along=(s,y,side=0)=>{const d=dir(s);at(s,V);V.y=y;V.x+=-d.z*side;V.z+=d.x*side;Q.setFromEuler(E.set(0,Math.atan2(-d.z,d.x),0))};

  // land: a valley under the line, mountains away from it
  const land=(x,z)=>{const a=Math.atan2(z,x),r=Math.hypot(x,z),d=r-R(a),k=Math.abs(d),n=fbm(x*.03+9,z*.03+4,6),ridge=1-Math.abs(2*fbm(x*.021+3,z*.021+8,5)-1);
    const valley=-11+n*9,hill=-6+Math.pow(ridge,3)*(d<0?38:30)+n*8,m=d<0?smooth(9,38,k):smooth(24,60,k);return valley+(hill-valley)*m+(fbm(x*.2,z*.2,3)-.45)*1.3};
  const gN=180,g=new THREE.PlaneGeometry(330,330,gN,gN);g.rotateX(-Math.PI/2);const p=g.attributes.position;for(let i=0;i<p.count;i++)p.setY(i,land(p.getX(i),p.getZ(i)));g.computeVertexNormals();add(g,clay('#B4B7BB'));

  // the bridge: one arch, repeated all the way round
  const bays=Math.round(LEN/7),B=LEN/bays,W=3.4,arch=new THREE.Shape(),hw=B/2+.06,ar=B/2-.75;
  arch.moveTo(-hw,-.55);arch.lineTo(hw,-.55);arch.lineTo(hw,-20);arch.lineTo(ar,-20);arch.lineTo(ar,-1.5-ar);arch.absarc(0,-1.5-ar,ar,0,Math.PI,false);arch.lineTo(-ar,-20);arch.lineTo(-hw,-20);arch.closePath();
  const ag=new THREE.ExtrudeGeometry(arch,{depth:W-.7,bevelEnabled:false,curveSegments:28});ag.translate(0,0,-(W-.7)/2);
  many(ag,clay('#B2B5BA'),bays,i=>along(i*B,0));
  many(new THREE.BoxGeometry(B+.14,.34,W),clay('#DADCDE'),bays,i=>along(i*B,-.42));
  for(const s of [-1,1])many(new THREE.BoxGeometry(B+.14,.42,.16),clay('#E6E7E8'),bays,i=>along(i*B,-.1,s*(W/2-.08)));
  const ties=Math.round(LEN/.72);many(new THREE.BoxGeometry(.26,.1,1.7),clay('#85898F'),ties,i=>along(i*LEN/ties,-.2),false);
  const steel=new THREE.MeshStandardMaterial({color:'#6B6F76',roughness:.25,metalness:.9});
  for(const s of [-.55,.55]){const pts=Array.from({length:400},(_,i)=>{along(i*LEN/400,-.1,s);return V.clone()});add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts,true),900,.05,5,true),steel,false)}
  // masts and the wire
  const masts=Math.round(LEN/14),mat=clay('#74787E',{roughness:.6}),gap=LEN/masts;
  many(new THREE.CylinderGeometry(.06,.09,4.3,8),mat,masts,i=>along(i*gap,1.9,-W/2+.1));
  many(new THREE.CylinderGeometry(.04,.04,1.75,6).rotateX(Math.PI/2),mat,masts,i=>along(i*gap,3.75,-W/2+.95));
  {const pts=[];for(let i=0;i<masts;i++)for(let j=0;j<6;j++){along((i+j/6)*gap,3.7-.32*Math.sin(j/6*Math.PI),0);pts.push(V.clone())}add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts,true),masts*10,.022,4,true),mat,false,false)}
  // trees
  const spots=[];for(let i=0;spots.length<950&&i<6000;i++){const a=rnd(i)*TAU,r=R(a)+(rnd(i+.37)-.42)*95,x=Math.cos(a)*r,z=Math.sin(a)*r,d=Math.abs(r-R(a)),y=land(x,z);if(d<5||y>7||noise(x*.06+30,z*.06)<.47)continue;spots.push([x,y,z,.55+rnd(i+.7)*.9])}
  const crown=new THREE.SphereGeometry(1,14,9),cp=crown.attributes.position;for(let i=0;i<cp.count;i++){V.fromBufferAttribute(cp,i);const y=V.y,k=1+.12*noise(V.x*3+5,V.z*3+y*2);cp.setXYZ(i,V.x*k*(.86-.28*y),y*1.7+1.6,V.z*k*(.86-.28*y))}crown.computeVertexNormals();
  const trees=many(crown,clay('#ffffff'),spots.length,i=>{const q=spots[i];V.set(q[0],q[1]-.2,q[2]);Q.setFromEuler(E.set(0,i,0));S.set(q[3]*.8,q[3]*(.8+rnd(i)*.5),q[3]*.8)}),tc=new THREE.Color();
  spots.forEach((_,i)=>trees.setColorAt(i,tc.set(['#A9ADB2','#8E9298','#BCBFC3','#74787E'][Math.floor(rnd(i+.2)*4)])));

  // the train: one body shape drawn along its length; the front car narrows into the nose
  const CAR=8.6,CARS=7,HW=1.12,ringN=44;
  const ring=(a,w,h,y0)=>{const c=Math.cos(a),s=Math.sin(a),e=s>0?.42:.3;return [Math.sign(c)*Math.pow(Math.abs(c),e)*w,y0+h/2+Math.sign(s)*Math.pow(Math.abs(s),s>0?.55:.35)*h/2]};
  const hull=nose=>{const n=nose?56:10,pos=[],idx=[],L=CAR-.22;const col=[];
    for(let i=0;i<=n;i++){let u=nose?1-Math.pow(1-i/n,1.8):i/n,x=(u-.5)*L,w=HW,h=2.25,y=.16;if(!nose){const e=Math.min(u,1-u)*n;if(e<1){w*=.965;h*=.975}}
      if(nose){const k=Math.max(0,(u-.42)/.58),q=Math.sqrt(Math.max(0,1-Math.pow(k,2.5)));w=HW*(.12+.88*Math.pow(q,.75));h=.42+1.83*Math.pow(Math.max(0,1-Math.pow(k,1.55)),1.05);if(i===0){w*=.965;h*=.975}}
      for(let j=0;j<ringN;j++){const [z,yy]=ring(j/ringN*TAU,w,h,y);pos.push(x,yy,z)}}
    for(let i=0;i<n;i++)for(let j=0;j<ringN;j++){const a=i*ringN+j,b=i*ringN+(j+1)%ringN;idx.push(a,a+ringN,b,b,a+ringN,b+ringN)}
    for(const e of [0,n]){const c=pos.length/3,o=e*ringN;pos.push((e/n-.5)*L,e&&nose?.35:1.25,0);for(let j=0;j<ringN;j++){const a=o+j,b=o+(j+1)%ringN;e?idx.push(b,a,c):idx.push(a,b,c)}}
    const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));G.setIndex(idx);G.computeVertexNormals();return G};
  const paint=new THREE.MeshPhysicalMaterial({color:'#101114',roughness:.34,metalness:.55,clearcoat:1,clearcoatRoughness:.08,envMapIntensity:1.25});
  const dark=new THREE.MeshStandardMaterial({color:'#1D1F22',roughness:.6,metalness:.4}),glow=new THREE.MeshStandardMaterial({color:'#2a1206',emissive:'#FF6A1F',emissiveIntensity:1.15,roughness:.4}),lamp=new THREE.MeshStandardMaterial({color:'#fff',emissive:'#FFF1E6',emissiveIntensity:5}),trim=new THREE.MeshStandardMaterial({color:'#C9CBCE',roughness:.3,metalness:.85});
  const pane=(w,h,r)=>{const s=new THREE.Shape();s.moveTo(-w/2+r,-h/2);s.lineTo(w/2-r,-h/2);s.quadraticCurveTo(w/2,-h/2,w/2,-h/2+r);s.lineTo(w/2,h/2-r);s.quadraticCurveTo(w/2,h/2,w/2-r,h/2);s.lineTo(-w/2+r,h/2);s.quadraticCurveTo(-w/2,h/2,-w/2,h/2-r);s.lineTo(-w/2,-h/2+r);s.quadraticCurveTo(-w/2,-h/2,-w/2+r,-h/2);return new THREE.ShapeGeometry(s,4)};
  const body=hull(false),front=hull(true),win=pane(.74,.56,.12),cars=[];
  for(let c=0;c<CARS;c++){const G=new THREE.Group(),lead=c===0,tail=c===CARS-1,m=new THREE.Mesh(lead||tail?front:body,paint);if(tail)m.rotation.y=Math.PI;m.castShadow=m.receiveShadow=true;G.add(m);
    const xs=[];if(lead||tail)for(let i=0;i<4;i++)xs.push((tail?-1:1)*(-3.55+i*.98));else for(let i=0;i<8;i++)xs.push(-3.43+i*.98);
    const w=new THREE.InstancedMesh(win,glow,xs.length*2);let n=0;for(const s of [-1,1])for(const x of xs)w.setMatrixAt(n++,M.compose(V.set(x,1.52,s*(HW+.012)),Q.setFromEuler(E.set(0,s>0?0:Math.PI,0)),S.set(1,1,1)));w.frustumCulled=false;G.add(w);
    for(const s of [-1,1]){const l=lead||tail?4.6:CAR-.3,t=new THREE.Mesh(new THREE.BoxGeometry(l,.05,.02),trim);t.position.set(lead?-1.75:tail?1.75:0,.86,s*(HW+.012));G.add(t)}
    for(const x of [-2.7,2.7]){const b=new THREE.Mesh(new THREE.BoxGeometry(1.9,.3,1.5),dark);b.position.set(x,.1,0);b.castShadow=true;G.add(b)}
    if(!tail){const j=new THREE.Mesh(new THREE.BoxGeometry(.5,1.8,1.7),dark);j.position.set(-CAR/2,1.15,0);G.add(j)}
    if(lead){ // windscreen follows the slope of the nose; two lamps low on it
      const src=front.attributes.position,P=[],I=[];let rows=0;for(let i=19;i<=28;i++){let k=0;for(let j=5;j<=17;j++){const o=i*ringN+j;V.fromBufferAttribute(src,o);P.push(V.x+.02,V.y+.03,V.z*1.006);k++}rows++;if(rows>1)for(let j=0;j<k-1;j++){const a=(rows-2)*k+j,b=a+1;I.push(a,b,a+k,b,b+k,a+k)}}
      const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();G.add(new THREE.Mesh(g,new THREE.MeshPhysicalMaterial({color:'#8E959E',roughness:.12,metalness:.95,clearcoat:1,side:THREE.DoubleSide,envMapIntensity:1.6})));
      const cv=document.createElement('canvas');cv.width=cv.height=64;const x2=cv.getContext('2d'),gr=x2.createRadialGradient(32,32,0,32,32,32);gr.addColorStop(0,'rgba(255,240,225,1)');gr.addColorStop(.25,'rgba(255,200,160,.45)');gr.addColorStop(1,'rgba(255,170,120,0)');x2.fillStyle=gr;x2.fillRect(0,0,64,64);const tx=new THREE.CanvasTexture(cv);
      let li=0;while(src.getX(li*ringN)<3.72)li++;
      for(const s of [-1,1]){const l=new THREE.Mesh(new THREE.SphereGeometry(.13,16,12),lamp);l.scale.set(1.7,.55,.8);l.position.fromBufferAttribute(src,li*ringN+(s>0?4:18));l.rotation.y=s*.5;G.add(l);const h=new THREE.Sprite(new THREE.SpriteMaterial({map:tx,transparent:true,depthWrite:false,opacity:.8}));h.scale.setScalar(1.7);h.position.copy(l.position);h.position.x+=.2;G.add(h)}
      const sp=new THREE.SpotLight('#FFE2CC',260,34,.42,.8,1.6);sp.position.set(3.6,1,0);sp.target.position.set(16,-.6,0);G.add(sp,sp.target)}
    if(c===2){const arm=new THREE.Group();for(const [x,y,r] of [[-.35,2.72,.75],[-.35,3.1,-.75]]){const b=new THREE.Mesh(new THREE.BoxGeometry(1.05,.05,.07),dark);b.position.set(x,y,0);b.rotation.z=r;arm.add(b)}const top=new THREE.Mesh(new THREE.BoxGeometry(.08,.05,1.3),dark);top.position.set(-.02,3.42,0);arm.add(top);G.add(arm)}
    // light from the windows on the bridge
    scene.add(G);cars.push(G)}

  scene.add(new THREE.HemisphereLight('#FFFFFF','#8E9197',.55));
  const sun=new THREE.DirectionalLight('#FFF3E8',2.3);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);const sc=sun.shadow.camera;sc.left=sc.bottom=-46;sc.right=sc.top=46;sc.near=1;sc.far=190;sun.shadow.bias=-.0004;sun.shadow.normalBias=.09;sun.shadow.radius=4;scene.add(sun,sun.target);

  const cam=new THREE.PerspectiveCamera(30,1,.5,320),a=new THREE.Vector3(),b=new THREE.Vector3(),look=new THREE.Vector3(),eye=new THREE.Vector3();
  const place=(o,s)=>{at(s-2.7,a);at(s+2.7,b);o.position.copy(a).add(b).multiplyScalar(.5);o.rotation.y=Math.atan2(-(b.z-a.z),b.x-a.x)};
  const env=s=>{scene.environment=s;scene.environmentIntensity=.5};
  return {scene,cam,env,frame(t,asp){
    const s0=60+t*13;cars.forEach((c,i)=>place(c,s0-i*CAR));
    const k=1-Math.pow(1-Math.min(1,t/3.2),3),wide=Math.max(0,Math.min(1,(asp-1.5)/1.6)),sw=Math.sin(t*.16)*k;
    // open close on the nose, then pull out to the side and drift
    const s=s0+4-k*(11-3*sw)+wide*1,d=dir(s);at(s,look);look.y=1.1-k*(.9-wide*.9);
    const f=(9+k*(5+sw*7))*(1-wide*.25),o=4.2+k*(17+3*Math.sin(t*.11))-wide*3,y=1.5+k*(6.8+1.6*Math.sin(t*.2+1))-wide*2.2;
    at(s,eye);const px=-d.z,pz=d.x,out=Math.sign(px*eye.x+pz*eye.z);eye.x+=d.x*f+px*out*o;eye.z+=d.z*f+pz*out*o;eye.y=Math.max(y,land(eye.x,eye.z)+1.5);
    cam.position.copy(eye);cam.lookAt(look);cam.aspect=asp;cam.fov=2*Math.atan(Math.tan(.43+wide*.12)/Math.max(1.1,asp))*180/Math.PI*1.05;cam.updateProjectionMatrix();
    at(s0-14,sun.target.position);sun.position.copy(sun.target.position).add(V.set(px*out*30+d.x*52,46,pz*out*30+d.z*52))}}}
