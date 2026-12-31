import {WebGLRenderer,PCFShadowMap,NeutralToneMapping,PMREMGenerator,SRGBColorSpace} from 'three';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
import {junction} from './train.js';
// Build: npm i three esbuild && npx esbuild main.js --bundle --minify --format=iife --target=es2020 --outfile=../scenes3d.js
// 3D theme scenes. S3D.draw paints one frame into a page canvas and says whether it could.
const MAKE={Junction:junction},made={};let last=0,ms=16,q=1,R=null,env=null,dead=false;
const start=()=>{R=new WebGLRenderer({antialias:true,powerPreference:'high-performance'});R.shadowMap.enabled=true;R.shadowMap.type=PCFShadowMap;R.toneMapping=NeutralToneMapping;R.toneMappingExposure=1;R.outputColorSpace=SRGBColorSpace;R.domElement.addEventListener('webglcontextlost',()=>dead=true);const p=new PMREMGenerator(R);env=p.fromScene(new RoomEnvironment(),.04).texture;p.dispose()};
window.S3D={has:n=>!dead&&n in MAKE,R:()=>R,draw(n,g,w,h,t,D){if(dead||!(n in MAKE))return false;
  try{if(!R)start();let s=made[n];if(!s){s=made[n]=MAKE[n]();s.env(env)}const now=performance.now(),gap=now-last;last=now;if(gap<250){ms+=(gap-ms)*.05;if(ms>28){if(q<.75){dead=ms>45;ms=16}else{q-=.15;ms=16}}} // a slow phone gets fewer pixels; a very slow one gets the flat drawing
    const k=Math.min(D,1.75)*q,c=R.domElement,W=Math.round(w*k),H=Math.round(h*k);if(c.width!==W||c.height!==H){R.setPixelRatio(1);R.setSize(W,H,false)}s.frame(t,w/h);R.render(s.scene,s.cam);g.drawImage(c,0,0,w,h);return true}catch(e){dead=true;console.warn(e);return false}}};
