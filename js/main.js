import * as THREE from 'three';
import {OrbitControls} from './../vendor/OrbitControls.js';
import {t,lang,setLang,translatePage,LANGS} from './i18n.js';

const $=i=>document.getElementById(i),lab=i=>$(i).querySelector('span'),pick=e=>e.target.closest('button')?.dataset||{}, V=(x,y,z)=>new THREE.Vector3(x,y,z);
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)), mix=(a,b,t)=>a+(b-a)*t;
const sstep=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)};
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const lite=matchMedia('(pointer:coarse)').matches;

const PETALS='assets/petalos.jpg';

/* ───────── estado ───────── */
const KEY='allamanda-v3';
const S={bloom:.86,growth:.95,abund:.7,lush:.9,wind:calm?0:.3,support:'arco',seed:7,
  petal:'#d4668f',throat:'#5a1030',edge:'#a63d8c',glow:'#e493b4',vein:.5,photo:1,four:.35,dew:.4,cloud:.8,leaf:'#35501f',
  env:'jardin',mood:'13',hour:13,az:28,power:1,temp:0,fill:1,spot:0,blur:.5};
try{const o=JSON.parse(localStorage.getItem(KEY)||'{}');Object.assign(S,o)}catch{}
let saveT;const save=()=>{clearTimeout(saveT);saveT=setTimeout(()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch{}},300)};

/* ───────── render ───────── */
let renderer;
try{renderer=new THREE.WebGLRenderer({canvas:$('view'),antialias:true,powerPreference:'high-performance'})}
catch(e){$('msg').textContent=t('noWebgl');throw e}
renderer.toneMapping=THREE.AgXToneMapping;
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=false;
let dpr=Math.min(devicePixelRatio||1,lite?1.75:2);
const scene=new THREE.Scene(), camera=new THREE.PerspectiveCamera(30,1,.02,80);
const ctl=new OrbitControls(camera,renderer.domElement);
Object.assign(ctl,{enableDamping:true,dampingFactor:.07,minDistance:.13,maxDistance:9,maxPolarAngle:1.62,autoRotateSpeed:.9,zoomSpeed:.8});

const U={uT:{value:0},uG:{value:1},uB:{value:1},uAb:{value:1},uLush:{value:1},uWind:{value:0},
  uPetal:{value:new THREE.Color()},uThroat:{value:new THREE.Color()},uLeaf:{value:new THREE.Color()},uEdge:{value:new THREE.Color()},uGlow:{value:new THREE.Color()},
  uVein:{value:0},uTex:{value:0},tPet:{value:null},uFour:{value:0},uDew:{value:0},uPhoto:{value:0},uSeed:{value:0},uView:{value:new THREE.Vector2(0,1)}};

/* ───────── texturas procedurales ───────── */
function rng(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function tex(w,h,draw,srgb,rep){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);
  const t=new THREE.CanvasTexture(c);if(srgb)t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;if(rep){t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rep,rep)}return t}
function noiseGrid(n,seed){const r=rng(seed),g=Float32Array.from({length:n*n},r);
  return(x,y)=>{x=((x%n)+n)%n;y=((y%n)+n)%n;const i=x|0,j=y|0,f=x-i,h=y-j,a=f*f*(3-2*f),b=h*h*(3-2*h),I=(i+1)%n,J=(j+1)%n;
    return mix(mix(g[j*n+i],g[j*n+I],a),mix(g[J*n+i],g[J*n+I],a),b)}}
function leafCanvas(bump){return(c,w,h)=>{
  const r=rng(3);c.fillStyle=bump?'#808080':'#b0b0b0';c.fillRect(0,0,w,h);
  for(let i=0;i<1600;i++){const v=bump?128+r()*30-15:150+r()*62,R=5+r()*44;c.fillStyle=`rgba(${v},${v},${v},.09)`;c.beginPath();c.ellipse(r()*w,r()*h,R,R*(.5+r()*.6),r()*3,0,7);c.fill()}
  // nervios secundarios que se arquean y se unen cerca del margen
  const vein=(lw,col,j)=>{c.lineWidth=lw;c.strokeStyle=col;c.lineCap='round';const q=rng(12);
    for(const d of[-1,1])for(let i=0;i<13;i++){const y=h*(1-(.05+i*.07+q()*.022)),k=h*(.075+q()*.02),x=w*(.36+q()*.05);c.beginPath();c.moveTo(w/2,y);c.bezierCurveTo(w/2+d*x*.4,y-k*.25,w/2+d*x*.85,y-k*.7,w/2+d*x,y-k*1.55);c.stroke()}};
  if(bump){vein(13,'rgba(92,92,92,.28)');vein(4,'rgba(70,70,70,.42)')}else{vein(9,'rgba(205,215,180,.10)');vein(2.2,'rgba(214,224,176,.26)')}
  for(let i=0;i<5200;i++){const x=r()*w,y=r()*h,a=r()*6.28,l=4+r()*9;c.strokeStyle=bump?`rgba(80,80,80,${r()*.16})`:`rgba(${r()<.5?'210,220,180':'80,90,70'},${r()*.10})`;c.lineWidth=.8;c.beginPath();c.moveTo(x,y);c.lineTo(x+Math.cos(a)*l,y+Math.sin(a)*l);c.stroke()}
  const g=c.createLinearGradient(w/2-12,0,w/2+12,0),q=bump?'40,40,40':'226,234,178';
  g.addColorStop(0,`rgba(${q},0)`);g.addColorStop(.35,`rgba(${q},.25)`);g.addColorStop(.5,`rgba(${q},.85)`);g.addColorStop(.65,`rgba(${q},.25)`);g.addColorStop(1,`rgba(${q},0)`);c.fillStyle=g;c.fillRect(w/2-12,0,24,h)}}
const leafMap=tex(512,1024,leafCanvas(false),true), leafBump=tex(512,1024,leafCanvas(true));
// pétalos desplegados de la foto de la flor real: 4 lóbulos en una tira
const petTex=new THREE.Texture();petTex.colorSpace=THREE.SRGBColorSpace;petTex.anisotropy=8;petTex.flipY=false;U.tPet.value=petTex;
const petReady=new Promise(k=>{const im=new Image();im.onload=()=>{petTex.image=im;petTex.needsUpdate=true;k()};im.onerror=k;im.src=PETALS});
const clay=(bump)=>tex(512,512,(c,w,h)=>{const n=noiseGrid(32,5),d=c.createImageData(w,h);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const f=n(x/16,y/16)*.5+n(x/5.33,y/5.33)*.25+n(x/2,y/2)*.25,i=(y*w+x)*4,m=sstep(.5,.8,n(x/64,y/64+7)*.7+f*.35);
    if(bump){d.data[i]=d.data[i+1]=d.data[i+2]=90+f*110}else{d.data[i]=mix(172,205,m)*(.72+f*.42);d.data[i+1]=mix(92,170,m)*(.72+f*.42);d.data[i+2]=mix(62,145,m)*(.72+f*.42)}d.data[i+3]=255}
  c.putImageData(d,0,0)},!bump,1);
function stone(){ // lajas irregulares con musgo en las juntas
  const N=1024,G=6,r=rng(21),P=[];for(let i=0;i<G*G;i++)P.push([.18+r()*.64,.18+r()*.64,r(),r()]);
  const n=noiseGrid(64,9),A=new Uint8ClampedArray(N*N*4),B=new Uint8ClampedArray(N*N*4);
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){
    const wx=x/N*G+(n(x/40,y/40)-.5)*.25,wy=y/N*G+(n(x/40+30,y/40)-.5)*.25,ix=Math.floor(wx),iy=Math.floor(wy);let a=9,b=9,c;
    for(let j=-1;j<2;j++)for(let i=-1;i<2;i++){const p=P[((iy+j+G)%G)*G+(ix+i+G)%G],dx=ix+i+p[0]-wx,dy=iy+j+p[1]-wy,d=Math.sqrt(dx*dx+dy*dy);if(d<a){b=a;a=d;c=p}else if(d<b)b=d}
    const e=sstep(.03,.12,b-a),f=n(x/16,y/16)*.45+n(x/4,y/4)*.3+n(x/1.5,y/1.5)*.25,k=(y*N+x)*4,t=.62+f*.5+c[2]*.16-.08;
    const moss=n(x/20+9,y/20)*.6+f*.5;
    A[k]=mix(58*moss+18,mix(168,150,c[3])*t,e);A[k+1]=mix(74*moss+18,mix(156,146,c[3])*t,e);A[k+2]=mix(34*moss+12,mix(138,138,c[3])*t,e);A[k+3]=255;
    B[k]=B[k+1]=B[k+2]=30+e*150+f*60+c[2]*10;B[k+3]=255}
  const mk=(d,s)=>tex(N,N,c=>c.putImageData(new ImageData(d,N,N),0,0),s,5);return[mk(A,true),mk(B)]}

/* ───────── GLSL compartido ───────── */
const COMMON=`
uniform float uT,uG,uB,uAb,uLush,uWind,uFour;uniform vec2 uView;
vec3 qrot(vec4 q,vec3 v){return v+2.*cross(q.xyz,cross(q.xyz,v)+q.w*v);}
vec3 sway(vec3 p,float f){float g=.55+.45*sin(uT*.43+p.x*.9);
  return uWind*f*g*vec3(sin(uT*1.25+p.x*2.1+p.y*1.3)+.35*sin(uT*3.1+p.y*5.),.35*sin(uT*1.7+p.x*3.+p.z*2.),.8*sin(uT*1.05+p.z*2.4+p.y*1.7+1.))*.06;}
`;
const LEAF_V=`
attribute vec3 iPos;attribute vec4 iQ;attribute vec4 iA;attribute vec4 iB; // iA: nacimiento, tamaño, flex, rango · iB: ao, tono, fase, curvatura
varying vec4 vI;varying float vAge;
`;
const LEAF_C=`
float age=clamp((uG-iA.x)/.1,0.,1.);float gs=smoothstep(0.,1.,age)*step(iA.w,uLush);
float s=position.x,v=position.y,L=.13*iA.y*gs,W=.0265*iA.y*gs;
float w=pow(max(sin(3.14159*pow(v,.86)),0.),.8)*(1.-.25*v)+.03;
float flut=uWind*.22*sin(uT*4.2+iB.z*6.28+v*2.);
float th0=mix(.18,1.05+iB.z*.35,smoothstep(.2,1.,age))+flut,k=iB.w,th=th0+k*v;
float cy=L*(sin(th)-sin(th0))/k,co=L*(cos(th0)-cos(th))/k;
vec3 dr=vec3(0.,cos(th),-sin(th)),nr=vec3(0.,sin(th),cos(th));
float fold=.34,wav=sin(v*17.+iB.z*9.)*.0022*iA.y*s*s*gs;
vec3 pT=vec3(s*w*W,cy,-co)+nr*(abs(s)*w*W*fold+wav);
vec3 nT=normalize(nr-vec3(sign(s)*smoothstep(0.,.25,abs(s))*fold,0.,0.));
pT=qrot(iQ,pT)+iPos+sway(iPos,iA.z);nT=qrot(iQ,nT);
`;
const FLOWER_V=`
attribute vec3 iPos;attribute vec4 iQ;attribute vec4 iA;attribute vec4 iB; // iA: nacimiento, tamaño, flex, rango · iB: ao, tono, retraso, giro
attribute vec2 aK; // parte, índice
varying vec4 vI;varying vec4 vF;
const float VT=.46;
float gOv=0.;varying float vOv;varying float vK;
vec3 cor(float s,float v,float kk,float b,float rnd){
  float four=step(fract(rnd*7.31),uFour-.0001),N=5.-four,hf=3.14159/N;if(kk>N-.5)return vec3(0.);
  float phi=kk*2.*hf,eT=smoothstep(.3,.85,b),e=smoothstep(.34,1.,b);
  float R=mix(.5,1.42,eT);
  if(v<=VT){float q=v/VT;
    float r=mix(.2+.3*smoothstep(.15,1.,q),.2+.05*q+(1.17)*pow(smoothstep(.2,1.12,q),1.15)*1.045,eT);
    if(q>.9)r=mix(r,R,(q-.9)/.1);
    float a=phi+s*hf;r+=.03*eT*cos(s*3.14159)*smoothstep(.4,1.,q);
    return vec3(r*cos(a),5.*q,r*sin(a));}
  float t=(v-VT)/(1.-VT),q=1.-pow(max(1.-t,0.),1.9);
  float len=mix(3.4,4.5,e);
  float full=(1.+.22*four)*mix(1.3,3.35,smoothstep(0.,.55,q))*sqrt(max(1.-pow(q,3.5),.0012));
  float lx=R*cos(hf*s)+q*len*(1.+.035*sin(kk*2.4+rnd*20.)),w=mix(lx*tan(hf*s),s*full,smoothstep(.03,.5,q))+.4*e*sin(q*3.)*q;
  float ro=length(vec2(lx,w)),a=atan(w,lx),sg=max(ro-R,0.),x=min(sg/len,1.25),A=a+phi; // plano → arco sobre la superficie común
  float wave=sin(A*2.+rnd*31.)*.6+sin(A*3.+rnd*17.)*.4;
  float ta=mix(0.,.66,e),tb=mix(-.12,1.62+.2*wave,e*e),kq=tb-ta;if(abs(kq)<.05)kq=-.05;
  float th=ta+kq*x,d=R+len*(cos(ta)-cos(th))/kq,h=5.+len*(sin(th)-sin(ta))/kq;
  float lift=smoothstep(0.,.4,x);
  float com=x*x*(.13*sin(A*7.+rnd*9.)+.07*sin(A*13.+x*4.+rnd*23.)),own=.035*x*sin(s*9.+q*7.+rnd*40.+kk*3.);
  float off=lift*(s*.15+.10*smoothstep(.3,1.05,s)+com+own);
  d-=cos(th)*off;h+=sin(th)*off;
  float rb=R*(1.+1.5*q)*(1.-pow(q,2.1)*.97)+.05*s*lift,ab=s*mix(hf,1.45,lift)+q*2.6*lift;
  float o=smoothstep(.02,.92,e);
  float r=mix(rb,d,o),an=mix(ab,a,smoothstep(0.,.8,o))+phi;h=mix(5.+len*q,h,smoothstep(0.,.5,o));
  gOv=smoothstep(.93,1.06,abs(a)/hf)*o;
  return vec3(r*cos(an),h,r*sin(an));}
vec3 flo(float s,float v,vec2 K,float b,float rnd){
  if(K.x<.5)return cor(s,v,K.y,b,rnd);
  if(K.x<1.5){float a=K.y*1.256637+.6,r=.24+.42*v*v+.05*(1.-s*s),w=s*.34*pow(max(sin(3.14159*pow(v*.94+.04,.7)),0.),.8);
    return vec3(r*cos(a)-w*sin(a),v*1.55-.05,r*sin(a)+w*cos(a));}
  if(K.x>2.5){float a=K.y*1.256637,r=.30*(1.-v)+.03,w=s*.1*(1.-v*.8);return vec3(r*cos(a)-w*sin(a),1.7+v*1.25,r*sin(a)+w*cos(a));}
  float a=s*3.14159;return vec3(.1*cos(a),-2.4+2.45*v,.1*sin(a));}
`;
const FLOWER_C=`
float b=clamp(uB*1.55-iB.z*.55,0.,1.);
float gs=smoothstep(0.,1.,(uG-iA.x)/.05)*step(iA.w,uAb)*smoothstep(0.,.05,b);
float bs=.01*iA.y*gs*mix(.22,1.,smoothstep(0.,.5,b));
float s=position.x,v=position.y;
vec3 p0=flo(s,v,aK,b,iB.y);vOv=gOv;vec3 ds=flo(s+.03,v,aK,b,iB.y)-flo(s-.03,v,aK,b,iB.y),dv=p0-flo(s,v-.012,aK,b,iB.y);
vec3 nT=cross(ds,dv);nT=normalize(nT+vec3(0.,1e-6,0.));
vec3 pT=(p0+vec3(0.,2.4,0.))*bs;
float nod=uWind*.12*sin(uT*2.3+iB.w*6.28)*step(.001,iA.z);pT.x+=pT.y*nod;
pT=qrot(iQ,pT)+iPos+sway(iPos,iA.z);nT=qrot(iQ,nT);
`;
const STEM_V=`attribute vec3 aN;attribute vec3 aS;varying float vAge;`;
const STEM_C=`
float ag=uG-aS.x;float rr=aS.y*smoothstep(0.,.4,ag+.03)*step(0.,ag);
vec3 nT=aN;vec3 pT=position+aN*rr+sway(position,aS.z);
`;
const TRANS=THREE.ShaderChunk.lights_physical_pars_fragment.replace(
  'reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );',
  `reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
   float bk=pow(saturate(dot(-geometryNormal,directLight.direction)*.8+.2),1.3);
   float fwd=pow(saturate(dot(geometryViewDir,-directLight.direction)),4.);
   reflectedLight.directDiffuse += bk*directLight.color*mix(vTrans,pow(max(vTrans,vec3(0.)),vec3(1.25))*(1.15+2.2*fwd),uPhoto)*RECIPROCAL_PI;`);

const DEW='float mH=0.,mA=0.,tIn=.35;uniform sampler2D tPet;uniform float uTex;';
const passP={value:0},passL={value:0}; // luz que atraviesa pétalos y hojas en el canal de color de la muestra
function plantMat(opts,head,calc,varyings,fragHead,fragColor,trans,UU=U){
  const{pass,...look}=opts,m=new THREE.MeshPhysicalMaterial({side:THREE.DoubleSide,...look});
  m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,UU);
    sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\n'+COMMON+head)
      .replace('#include <beginnormal_vertex>',calc+varyings+'\nvec3 objectNormal=nT;')
      .replace('#include <begin_vertex>','vec3 transformed=pT;');
    sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvec3 vTrans=vec3(0.);uniform vec3 uPetal,uThroat,uLeaf,uEdge,uGlow;uniform float uB,uVein,uPhoto;'+DEW+fragHead)
      .replace('#include <color_fragment>',fragColor)
      .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
       if(mA>0.){vec3 dx=dFdx(-vViewPosition),dy=dFdy(-vViewPosition),r1=cross(dy,normal),r2=cross(normal,dx);float dt=dot(dx,r1);
        normal=normalize(mix(normal,normalize(abs(dt)*normal-sign(dt)*(dFdx(mH)*r1+dFdy(mH)*r2)),mA));}`);
    if(trans)sh.fragmentShader=sh.fragmentShader.replace('#include <lights_physical_pars_fragment>',TRANS)
      .replace('#include <aomap_fragment>','reflectedLight.indirectDiffuse+=getIBLIrradiance(-geometryNormal)*vTrans*RECIPROCAL_PI*tIn;reflectedLight.indirectDiffuse*=vI.x;reflectedLight.indirectSpecular*=vI.x*vI.x;reflectedLight.directSpecular*=mix(.4,1.,vI.x);')};
  m.customProgramCacheKey=()=>head;
  const d=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,side:THREE.DoubleSide});
  d.onBeforeCompile=sh=>{Object.assign(sh.uniforms,UU);
    sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\n'+COMMON+head).replace('#include <begin_vertex>',calc+'\nvec3 transformed=pT;')};
  // en modo foto, pétalos y hojas dejan pasar parte de la luz: se perfora la sombra al azar en cada muestra y el promedio la tiñe
  if(trans){const compile=d.onBeforeCompile;d.onBeforeCompile=sh=>{compile(sh);sh.uniforms.uPass=opts.pass;
    sh.fragmentShader='uniform float uPass,uSeed;\n'+sh.fragmentShader.replace('void main() {','void main() {\n if(uPass>0.){vec3 q=fract(vec3(gl_FragCoord.xy,gl_FragCoord.z*9173.)*vec3(.1031,.1030,.0973)+uSeed);q+=dot(q,q.yzx+33.33);if(fract((q.x+q.y)*q.z)<uPass)discard;}')}}
  d.customProgramCacheKey=()=>'d'+head;
  m.userData.depth=d;return m}

let LEAF_FH,LEAF_F;const matLeaf=plantMat({pass:passL,map:leafMap,bumpMap:leafBump,bumpScale:1.1,roughness:.31,specularIntensity:.85},LEAF_V,LEAF_C,'vI=iB;vI.x=mix(1.,iB.x,uG*uG);vAge=clamp((uG-iA.x)/.32,0.,1.);',
LEAF_FH=`varying vec4 vI;varying float vAge;`,LEAF_F=`
 vec3 base=uLeaf*(.72+.6*vI.y);
 base=mix(base*vec3(1.6,1.55,1.)+vec3(.035,.05,.0),base,smoothstep(.0,.75,vAge));
 base=mix(base,base*vec3(1.35,1.12,.7),step(.93,vI.y)*.8);
 float tx=diffuseColor.r;
 vec3 col=base*(.35+tx*1.45)+vec3(.09,.11,.035)*smoothstep(.62,.95,tx);
 if(!gl_FrontFacing)col=mix(col,vec3(dot(col,vec3(.4)))*vec3(.9,1.15,.7),.35)*1.25;
 diffuseColor.rgb=col*mix(.42,1.,max(vI.x,uPhoto));
 vTrans=(base*vec3(1.35,1.5,.42)+vec3(.012,.024,0.))*(.5+tx)*vI.x;`,true);
const matFlower=plantMat({pass:passP,roughness:.62,specularIntensity:.38,sheen:.18,sheenRoughness:.5,sheenColor:new THREE.Color('#fff6d8')},FLOWER_V,FLOWER_C,'vI=iB;vI.x=mix(1.,iB.x,uG*uG);vF=vec4(s,v,aK.x,b);vK=aK.y;',
`varying vec4 vI;varying vec4 vF;varying float vOv;varying float vK;
 float ss(float a,float b,float x){x=clamp((x-a)/(b-a),0.,1.);return x*x*(3.-2.*x);}
 float h1(float n){return fract(sin(n*91.7)*43758.5);}
 float n1(float x){float i=floor(x),f=fract(x);return mix(h1(i),h1(i+1.),f*f*(3.-2.*f));}`,`
 vec3 col;float s=vF.x,v=vF.y,b=vF.w;
 if(vF.z>2.5){col=vec3(.95,.72,.2);vTrans=col*.4;}
 else if(vF.z>.5){col=uLeaf*vec3(1.5,1.35,1.)*(vF.z>1.5?1.05:.9+.4*v);vTrans=col*.7;}
 else{
  float asp=abs(s),wr=n1(v*9.+vI.y*50.)*.5;
  float tq=1.-pow(max(1.-max(v-.46,0.)/.54,0.),1.9),wf=mix(.9,3.,smoothstep(0.,.6,tq))*sqrt(max(1.-pow(tq,3.5),.0012));
  float fan=s*wf/(1.6+tq*4.5)+.012*sin(tq*8.+s*5.+vI.y*30.)*tq;
  float v1=n1(fan*22.+vI.y*40.+wr*.3),v2=n1(fan*52.+7.+wr*.8),v3=n1(fan*120.+wr*2.5);
  float rid=pow(1.-abs(2.*v1-1.),7.)*.8+pow(1.-abs(2.*v2-1.),6.)*.55+pow(1.-abs(2.*v3-1.),4.)*.25;
  float vein=v2*.6+v3*.4,lobe=smoothstep(.44,.8,v);
  vec3 pc=pow(uPetal,vec3(1.08))*(.82+.16*(vI.y-.5)),ec=pow(uEdge,vec3(1.08))*.86,gc=pow(uGlow,vec3(1.05))*.9;
  float glow=exp(-pow(s+.12,2.)*3.2)*smoothstep(.52,.72,v)*(1.-.75*smoothstep(.84,1.,v))*(.75+.4*n1(v*7.+s*3.+vI.y*20.));
  float edge=clamp(smoothstep(.35,1.05,asp+.16*s+.22*(n1(v*6.+s*2.+vI.y*70.)-.5))*.85+smoothstep(.86,1.02,v)*.45,0.,1.)*lobe;
  col=mix(mix(pc,uThroat,.35),pc,smoothstep(.42,.72,v));
  col=mix(col,ec,edge*.8);col=mix(col,gc,clamp(glow,0.,1.)*.8);
  col*=.92+.12*vein;
  tIn=.9;
  // foto: detalle real (venas y células) para todas; color real para la del jardín
  float cell=floor(mod(vI.y*97.+vF.x*0.+floor(vK+.5),4.));
  vec2 tu=vec2((clamp(s,-1.,1.)*.485+.5+cell)/4.,mix(.06,.985,tq));vec2 gx=dFdx(vec2(s*.12,tq)),gy=dFdy(vec2(s*.12,tq));
  vec3 ph=textureGrad(tPet,tu,gx,gy).rgb,lo=textureLod(tPet,tu,5.5).rgb;
  float pl=dot(ph,vec3(.4,.4,.2)),dl=pl/max(dot(lo,vec3(.4,.4,.2)),.03),near=1.-smoothstep(.004,.03,max(length(gx),length(gy)));
  float cel=n1(fan*230.+n1(v*60.)*3.)*n1(v*210.+n1(s*23.)*4.);
  col*=mix(1.,clamp(1.+(dl-1.)*1.5,.5,1.5),lobe);
  col=mix(col,ph*mix(vec3(1.),pow(uPetal/vec3(.658,.133,.275),vec3(1.)),0.)*vec3(1.02,.80,.98)*(.90+.12*vI.y),uTex*smoothstep(.03,.24,tq));
  col=mix(col,ec*(.75+.35*dl),uTex*edge*.34);
  col*=1.-.09*near*(cel-.25)*lobe;
  mA=near*.9*lobe;mH=(pl*.00045+cel*.00006)*(gl_FrontFacing?1.:-1.);
  vec3 vc=mix(uThroat,ec*.55,.45);
  col=mix(col,vc,clamp(rid,0.,1.)*uVein*mix(.6,.0,smoothstep(.45,.92,v)));
  col=mix(col,ec*.55,smoothstep(.972,1.,max(asp,tq))*lobe*.4*(.3+uVein));
  if(gl_FrontFacing){
    float g=1.-smoothstep(.3,mix(.60,.68,uVein),v);
    col=mix(col,uThroat,g*mix(.8,.92,uVein));
    float ln=smoothstep(.62,.95,abs(sin(s*8.6+n1(s*7.)*.7)));
    col=mix(col,uThroat*vec3(.42,.2,.14),ln*(1.-smoothstep(.40,.55,v))*smoothstep(.12,.3,v)*.28);
    col*=mix(.32,1.,smoothstep(.12,.46,v));
  }else{
    col=mix(col,uThroat*.55+uPetal*.35,.22*(1.-smoothstep(.4,.8,v)));
    col=mix(col,uLeaf*1.3+uPetal*.45,(1.-smoothstep(.02,.2,v))*.75);
  }
  float bud=1.-smoothstep(.28,.6,b);
  vec3 bc=mix(uLeaf*1.7+uPetal*.18,uPetal*.75+uThroat*.12,smoothstep(.1,.42,b));
  bc=mix(bc,uThroat*vec3(.5,.34,.3),.35*smoothstep(.55,1.,v));
  col=mix(col,bc*(.85+.3*vein),bud);
  vTrans=pow(max(col,vec3(0.)),vec3(1.12))*mix(.25,.95,smoothstep(.2,.6,v))*mix(1.,.42,vOv)*mix(1.,.3,bud);
  col*=mix(1.,.86,vOv);
 }
 diffuseColor.rgb=col*mix(.7,1.,max(vI.x,uPhoto));`,true);
const matStem=plantMat({roughness:.75,side:THREE.FrontSide},STEM_V,STEM_C,'vAge=clamp((uG-aS.x)*2.,0.,1.)*smoothstep(.0022,.006,aS.y);',
`varying float vAge;`,`diffuseColor.rgb=mix(uLeaf*vec3(1.35,1.15,.9),vec3(.20,.135,.085),smoothstep(.1,.7,vAge));`,false);

/* ───────── mallas base ───────── */
function grid(ns,nv,part,k,out){const b=out.p.length/3;
  for(let j=0;j<=nv;j++)for(let i=0;i<=ns;i++){const s=i/ns*2-1,v=j/nv;out.p.push(s,v,0);out.u.push(s*.5+.5,v);out.k.push(part,k)}
  for(let j=0;j<nv;j++)for(let i=0;i<ns;i++){const a=b+j*(ns+1)+i,c=a+ns+1;out.i.push(a,a+1,c,a+1,c+1,c)}}
function base(list){const o={p:[],u:[],k:[],i:[]};list.forEach(a=>grid(...a,o));const g=new THREE.InstancedBufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute(o.p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(new Float32Array(o.p.length),3));
  g.setAttribute('uv',new THREE.Float32BufferAttribute(o.u,2));g.setAttribute('aK',new THREE.Float32BufferAttribute(o.k,2));g.setIndex(o.i);return g}
const leafParts=[[4,lite?9:15,0,0]], P5=[0,1,2,3,4], flowerParts=[...P5.map(k=>[lite?8:11,lite?24:34,0,k]),...P5.map(k=>[2,5,1,k]),[6,1,2,0],...P5.map(k=>[1,2,3,k])];
const leafHi=[[4,24,0,0]],flowerHi=[...P5.map(k=>[17,48,0,k]),...P5.map(k=>[4,9,1,k]),[10,2,2,0],...P5.map(k=>[2,5,3,k])];
function fine(g,parts){const h=base(parts);for(const k of['iPos','iQ','iA','iB'])h.setAttribute(k,g.attributes[k]);h.instanceCount=g.instanceCount;return h}
function inst(parts,d){const g=base(parts);g.setAttribute('iPos',new THREE.InstancedBufferAttribute(new Float32Array(d.pos),3));
  g.setAttribute('iQ',new THREE.InstancedBufferAttribute(new Float32Array(d.q),4));g.setAttribute('iA',new THREE.InstancedBufferAttribute(new Float32Array(d.a),4));
  g.setAttribute('iB',new THREE.InstancedBufferAttribute(new Float32Array(d.b),4));g.instanceCount=d.pos.length/3;return g}

/* ───────── rocío: gotas transparentes apoyadas sobre pétalos y hojas ───────── */
const SKY={uSun:{value:V(0,1,0)},uSunC:{value:new THREE.Color()},uZen:{value:new THREE.Color()},uHor:{value:new THREE.Color()}};
const dropMat=(head,calc,tint)=>new THREE.ShaderMaterial({uniforms:{...U,...SKY},transparent:true,depthWrite:false,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,
 vertexShader:COMMON+'uniform float uDew;attribute vec4 iD;varying vec3 vN,vP,vNo;varying float vSh;'+head.replace('attribute vec2 aK;','')+'void main(){'+calc.replaceAll('position.x','iD.x').replaceAll('position.y','iD.y').replaceAll('aK','vec2(0.,iD.z)')+`
  float R=abs(iD.w)*step(fract(iD.w*7919.),uDew)*smoothstep(.0,.6,gs);vec3 up=nT,t1=normalize(cross(up,vec3(.31,.2,.93))),t2=cross(t1,up);
  vec3 dn=vec3(0.,-1.,0.)-up*dot(vec3(0.,-1.,0.),up); // la gravedad las descuelga un poco
  vec3 n=normal,P=pT+up*(.0007+.12*R)+(t1*n.x+t2*n.z)*R+up*n.y*R*.72+dn*R*.22*(1.-n.y);
  vN=normalize(t1*n.x+t2*n.z+up*n.y*1.35);vNo=up;vP=P;vSh=clamp(iB.x,0.,1.);gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);}`,
 fragmentShader:`uniform vec3 uSun,uSunC,uZen,uHor,uPetal,uLeaf;varying vec3 vN,vP,vNo;varying float vSh;
 vec3 sky(vec3 d){vec3 g=vec3(.05,.075,.03)*(uHor+uZen);return mix(g,mix(uHor,uZen,clamp(d.y,0.,1.)*.6)*1.5,smoothstep(-.05,.3,d.y))+uSunC*(pow(max(dot(d,uSun),0.),700.)*34.+pow(max(dot(d,uSun),0.),24.)*.5);}
 void main(){vec3 N=normalize(vN),V=normalize(cameraPosition-vP),up=normalize(vNo);float nv=clamp(dot(N,V),0.,1.),F=.02+.98*pow(1.-nv,5.);
  vec3 Lt=normalize(uSun*.7+vec3(0.,.6,0.)),lt=normalize(Lt-up*dot(Lt,up)+1e-4),nt=N-up*dot(N,up);float k=dot(nt,lt);
  vec3 base=${tint};float lum=(.32*dot(uHor,vec3(.33))+.4*dot(uSunC,vec3(.33)))*vSh;
  float dark=smoothstep(-.2,.9,k)*.52+pow(1.-nv,2.5)*.5,caus=pow(smoothstep(.05,.95,-k),1.6)*1.25;
  vec3 add=sky(reflect(-V,N))*(F+.03)*mix(.45,1.,vSh)+(base*1.25+.10)*caus*lum;
  gl_FragColor=vec4(add,clamp(dark*(1.-F)+F,0.,.92));
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
 }`});
const dropGeo=new THREE.SphereGeometry(1,18,8,0,6.28319,0,Math.PI/2);
const dropF=new THREE.Mesh(new THREE.BufferGeometry(),null),dropL=new THREE.Mesh(new THREE.BufferGeometry(),null);
function wet(center){ // solo cerca de la cámara: reparte gotas en las flores y hojas próximas
  const r=rng(S.seed+5),mk=(src,n,per,front)=>{const N=src.pos.length/3,ix=[...Array(N).keys()].map(i=>[i,(src.pos[i*3]-center.x)**2+(src.pos[i*3+1]-center.y)**2+(src.pos[i*3+2]-center.z)**2]).sort((a,b)=>a[1]-b[1]).slice(0,n),D={pos:[],q:[],a:[],b:[],d:[]};
    for(const[i]of ix)for(let k=0;k<per;k++){D.pos.push(...src.pos.slice(i*3,i*3+3));for(const c of['q','a','b'])D[c].push(...src[c].slice(i*4,i*4+4));
      const big=Math.pow(r(),front?3:4.5),R=(front?.0005:.0004)+(.0019*big)*(front?1:1.1);D.d.push(front?(r()*1.7-.85):(r()<.5?-1:1)*(.12+r()*.66),front?.6+Math.pow(r(),.8)*.3:.12+r()*.75,Math.floor(r()*5),R)}
    const g=new THREE.InstancedBufferGeometry();g.index=dropGeo.index;g.setAttribute('position',dropGeo.attributes.position);g.setAttribute('normal',dropGeo.attributes.normal);
    for(const[a,b,z]of[['iPos','pos',3],['iQ','q',4],['iA','a',4],['iB','b',4],['iD','d',4]])g.setAttribute(a,new THREE.InstancedBufferAttribute(new Float32Array(D[b]),z));g.instanceCount=D.pos.length/3;return g};
  dropF.geometry.dispose();dropL.geometry.dispose();dropF.geometry=mk(plant.F,lite?8:12,130,true);dropL.geometry=mk(plant.L,lite?130:300,16,false)}

/* ───────── soportes ───────── */
const UP=V(0,1,0), iron=new THREE.MeshStandardMaterial({color:'#2b2a28',roughness:.55,metalness:.75}),
  clayM=new THREE.MeshStandardMaterial({map:clay(false),bumpMap:clay(true),bumpScale:1.2,roughness:.92}),
  soilM=new THREE.MeshStandardMaterial({color:'#2a1a10',bumpMap:clay(true),bumpScale:6,roughness:1}),
  woodM=new THREE.MeshStandardMaterial({color:'#8c6748',bumpMap:clay(true),bumpScale:1,roughness:.8});
const blob=new THREE.MeshBasicMaterial({color:0,transparent:true,opacity:.62,depthWrite:false,alphaMap:tex(128,128,(c,w)=>{const g=c.createRadialGradient(64,64,30,64,64,64);g.addColorStop(0,'#fff');g.addColorStop(.35,'#777');g.addColorStop(1,'#000');c.fillStyle=g;c.fillRect(0,0,w,w)})});
const contact=(w,d)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,d).rotateX(-Math.PI/2),blob);m.position.y=.004;m.userData.blob=1;return m};
class Fn extends THREE.Curve{constructor(f){super();this.f=f}getPoint(t){return this.f(t)}}
function pot(r,h){const g=new THREE.Group(),p=[[0,0],[.68,0],[.72,.03],[.9,.72],[.93,.78],[1.04,.79],[1.07,.82],[1.07,.97],[1.04,1],[.95,1],[.93,.97],[.91,.86]].map(a=>new THREE.Vector2(a[0]*r,a[1]*h));
  const m=new THREE.Mesh(new THREE.LatheGeometry(p,56),clayM),s=new THREE.Mesh(new THREE.CircleGeometry(r*.93,40).rotateX(-Math.PI/2),soilM);s.position.y=h*.88;g.add(m,s,contact(r*3,r*3));return g}
const HP=.36;
const SUP={
 arco(){const g=new THREE.Group(),R=.78,H=1.5,D=.15,T=2*H+Math.PI*R;
  const at=(s,z,o=0)=>{s=clamp(s,0,T);if(s<H)return V(-R-o,s,z);if(s>T-H)return V(R+o,T-s,z);const a=(s-H)/R;return V(-Math.cos(a)*(R+o),H+Math.sin(a)*(R+o),z)};
  for(const z of[-D,D])g.add(new THREE.Mesh(new THREE.TubeGeometry(new Fn(t=>at(t*T,z)),90,.009,8),iron));
  for(let s=.5;s<T-.45;s+=.235){const a=at(s,-D),b=at(s,D);g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.LineCurve3(a,b),1,.005,6),iron))}
  for(const x of[-R,R]){const p=pot(.27,HP);p.position.x=x;g.add(p)}
  const stems=[];for(const sd of[0,1])for(let i=0;i<4;i++)stems.push({len:(T-.32)*(sd?[.6,.42,.7,.5][i]:[.92,.7,.5,.82][i]),
    at:(s,ph)=>{const l=(i-1.5)/1.5,z=clamp(D*l*sstep(0,.3,s)+l*.03+.1*Math.sin(s*1.7+ph)*sstep(.2,.8,s),-D,D),c=.018+.012*Math.sin(s*5+ph),q=s+.31;
      const p=at(sd?T-q:q,z+.02*Math.sin(s*17+ph),c+.018*Math.cos(s*17+ph));return p},
    out:(p)=>{const o=p.y>H?V(p.x,p.y-H,0).normalize():V(Math.sign(p.x),.1,0);return o}});
  return{g,stems,c:V(0,1.2,0),d:6.1,D}},
 obelisco(){const g=new THREE.Group(),H=2.25,rw=y=>mix(.27,.05,clamp((y-.1)/(H-.1)));
  for(let i=0;i<6;i++){const a=i*Math.PI/3;g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.LineCurve3(V(Math.cos(a)*.27,.1,Math.sin(a)*.27),V(Math.cos(a)*.05,H,Math.sin(a)*.05)),1,.007,7),iron))}
  for(let y=.55;y<H;y+=.3){const t=new THREE.Mesh(new THREE.TorusGeometry(rw(y),.005,6,40).rotateX(Math.PI/2),iron);t.position.y=y;g.add(t)}
  const b=new THREE.Mesh(new THREE.SphereGeometry(.035,20,14),iron);b.position.y=H+.02;g.add(b,pot(.38,.42));
  const stems=[];for(let i=0;i<7;i++){const dir=i%2?1:-1,tw=1.5+i*.17,top=[1,.8,.95,.62,.88,.72,1][i]*(H-.4);stems.push({len:top*1.35,
    at:(s,ph)=>{const y=.37+s/1.35,a=i*.9+dir*tw*(y-.37)/H*6.28+.1*Math.sin(s*6+ph),r=rw(y)+.015;return V(Math.cos(a)*r,y,Math.sin(a)*r)},out:p=>V(p.x,.04,p.z).normalize()})}
  return{g,stems,c:V(0,1.22,0),d:5.9}},
 celosia(){const g=new THREE.Group(),W=1.9,y0=.3,y1=2.2,B=(w,h,d,x,y,z)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),woodM);m.position.set(x,y,z);g.add(m)};
  for(let i=0;i<9;i++)B(.028,y1-y0,.014,-W/2+i*W/8,(y0+y1)/2,.008);
  for(let i=0;i<8;i++)B(W+.06,.028,.014,0,.5+i*.235,-.008);
  for(const x of[-W/2-.03,W/2+.03])B(.055,y1+.02,.055,x,(y1+.02)/2,-.0);
  const sh=new THREE.Shape(),w=.9,d=.17,r=.04;sh.moveTo(-w+r,-d);sh.lineTo(w-r,-d);sh.quadraticCurveTo(w,-d,w,-d+r);sh.lineTo(w,d-r);sh.quadraticCurveTo(w,d,w-r,d);sh.lineTo(-w+r,d);sh.quadraticCurveTo(-w,d,-w,d-r);sh.lineTo(-w,-d+r);sh.quadraticCurveTo(-w,-d,-w+r,-d);
  const e=new THREE.ExtrudeGeometry(sh,{depth:.33,bevelSize:.012,bevelThickness:.012,bevelSegments:3}).rotateX(-Math.PI/2),uv=e.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*.7,uv.getY(i)*.7);
  const pm=new THREE.Mesh(e,clayM);pm.position.y=.01;const so=new THREE.Mesh(new THREE.PlaneGeometry(w*1.94,d*1.8).rotateX(-Math.PI/2),soilM);so.position.y=.357;g.add(pm,so,contact(2.5,.85));
  const stems=[];for(let i=0;i<9;i++){const x0=(i-4)*.19,fan=(i%2?-1:1)*(.18+.03*i),h=[1.8,1.55,1.8,1.4,1.85,1.7,1.5,1.85,1.6][i];stems.push({len:h*1.08,
    at:(s,ph)=>{const u=s/1.08;return V(clamp(x0+fan*u*.6+.09*Math.sin(u*3.3+ph),-.98,.98),.34+u,.024*Math.sin(u/.235*Math.PI+ph))},
    out:(p,r)=>V((r()-.5)*.7,.1,r()<.62?1:-1).normalize()})}
  return{g,stems,c:V(0,1.15,0),d:5.7}}};

/* ───────── cultivo: genera tallos, hojas y flores ───────── */
let plant=null,dropKey='';
function sow(){
  if(plant){scene.remove(plant.root);plant.root.traverse(o=>o.geometry?.dispose())}
  const r=rng(S.seed*7919+13),sup=SUP[S.support](),root=new THREE.Group();root.add(sup.g);
  sup.g.traverse(o=>{if(o.isMesh&&!o.userData.blob)o.castShadow=o.receiveShadow=true});
  const L={pos:[],q:[],a:[],b:[]},F={pos:[],q:[],a:[],b:[]},T={p:[],n:[],s:[],i:[]},flowers=[];
  const M=new THREE.Matrix4(),Q=new THREE.Quaternion();
  const rv=(k)=>V(r()-.5,r()-.5,r()-.5).multiplyScalar(2*k);
  const tube=(pts,seg)=>{const b0=T.p.length/3;let ref=V(1,0,0);
    pts.forEach((o,i)=>{const t=(pts[i+1]||o).p.clone().sub((pts[i-1]||o).p).normalize();o.t=t;ref=ref.sub(t.clone().multiplyScalar(ref.dot(t)));if(ref.lengthSq()<1e-4)ref=V(0,0,1).cross(t);ref.normalize();const c=t.clone().cross(ref);
      for(let j=0;j<=seg;j++){const a=j/seg*6.28319,n=ref.clone().multiplyScalar(Math.cos(a)).addScaledVector(c,Math.sin(a));T.p.push(o.p.x,o.p.y,o.p.z);T.n.push(n.x,n.y,n.z);T.s.push(o.b,o.r,o.f)}
      if(i)for(let j=0;j<seg;j++){const a=b0+(i-1)*(seg+1)+j,d=a+seg+1;T.i.push(a,a+1,d,a+1,d+1,d)}})};
  const whorl=(o,out,size,ao,turn,n=4)=>{const t=o.t,x=t.clone().cross(Math.abs(t.y)<.9?UP:V(1,0,0)).normalize(),z=x.clone().cross(t);
    for(let i=0;i<n;i++){const a=turn+i*6.283/n+(r()-.5)*.4,O=x.clone().multiplyScalar(Math.cos(a)).addScaledVector(z,Math.sin(a));
      const Y=t.clone().multiplyScalar(.35).addScaledVector(UP,.5).addScaledVector(out,.4).add(rv(.16));Y.addScaledVector(O,-Y.dot(O)).normalize();
      const Z=O.clone().negate(),X=Y.clone().cross(Z);Q.setFromRotationMatrix(M.makeBasis(X,Y,Z));
      L.pos.push(o.p.x,o.p.y,o.p.z);L.q.push(Q.x,Q.y,Q.z,Q.w);L.a.push(o.b+r()*.015,size*(.72+r()*.5),o.f,r());L.b.push(clamp(ao+(r()-.5)*.25,.18,1),r(),r(),.35+r()*.95)}};
  const cand=[],stemP=[];const flower=(...a)=>cand.push(a);
  const place=(p,dir,birth,flex,ao,late,size=1)=>{Q.setFromUnitVectors(UP,dir);const y=new THREE.Quaternion().setFromAxisAngle(UP,r()*6.28);Q.multiply(y);
    const k=r();F.pos.push(p.x,p.y,p.z);F.q.push(Q.x,Q.y,Q.z,Q.w);F.a.push(birth,size*(.9+r()*.22),flex,k);F.b.push(ao,r(),late,r());flowers.push({p:p.clone(),dir:dir.clone(),birth,rank:k,late})};
  const maxLen=Math.max(...sup.stems.map(s=>s.len)),gap=lite?.135:.09;
  sup.stems.forEach((st,si)=>{const ph=r()*6.28,delay=r()*.05,pts=[];
    const birth=s=>delay+s/maxLen*.76;
    for(let s=0;s<=st.len;s+=.022){const p=st.at(s,ph).add(rv(.0015));pts.push({p,b:birth(s),r:mix(.0085,.0026,s/st.len)*(.8+.4*((si*37%10)/10)),f:0,s})}
    tube(pts,8);
    let nx=.16+r()*.08,ls=.2+r()*.1,turn=r()*6;
    for(const o of pts){
      if(o.s>=nx){nx+=.075+r()*.035;turn+=.785;whorl(o,st.out(o.p,r),.95,.42,turn)}
      if(o.s>=ls){ls+=gap*(.6+r()*.8);
        const out=st.out(o.p,r),top=sstep(0,.5,o.s/st.len),len=mix(.12,.26,r())+(r()<.25?.16*r():0)+.06*top;
        let d=out.clone().multiplyScalar(.8).addScaledVector(UP,.35+r()*.4).add(rv(.55));
        if(S.support==='arco')d.z+=(o.p.z>0?1:-1)*r()*.9; d.normalize();
        const LP=[],p=o.p.clone(),droop=.035+r()*.07;let l=0;
        while(l<=len){LP.push({p:p.clone(),b:o.b+.01+l*.36,r:mix(.0027,.0014,l/len),f:clamp(l/.45)*.8,s:l});
          p.addScaledVector(d,.02);d.addScaledVector(UP,l<len*.45?.03:-droop).add(rv(.055)).normalize();l+=.02}
        tube(LP,5);for(const q of LP)stemP.push(q.p);let nn=.03+r()*.02,tn=r()*6;
        for(const q of LP)if(q.s>=nn){nn+=.042+r()*.02;tn+=.785;whorl(q,out,mix(1.02,.68,q.s/len),mix(.5,1,sstep(0,.8,q.s/len)),tn,r()<.8?4:3)}
        const e=LP.at(-1);whorl(e,out,.42,1,tn+.5,4);
        if(e.p.y>.45&&r()<.62){const n=1+(r()<.62)+(r()<.3),late0=r()*.55;
          for(let i=0;i<n;i++){const fd=out.clone().multiplyScalar(.75).addScaledVector(e.t,.45).addScaledVector(UP,.28).add(rv(.35+.45*i)).normalize();
            flower(e.p,fd,e.b+.02,e.f,1,i?1.85+r()*.5:late0*.7)}}
      }}});
  // coloca cada flor donde su corola quepa; si no hay campo, queda en botón
  const heads=[],buds=[],near=(a,b,d)=>a.distanceToSquared(b)<d*d;
  cand.sort((a,b)=>a[5]-b[5]);
  for(const c of cand){const[p,d0,,,,late]=c,open=late<1.2;let ok=false,dir,m;
    for(let k=0;k<(open?14:8)&&!ok;k++){dir=d0.clone().add(rv(k*.09)).normalize();if(dir.dot(d0)<.35)continue;
      m=p.clone().addScaledVector(dir,open?.087:.06);
      ok=open?!heads.some(h=>near(h.m,m,.118))&&!buds.some(b=>near(b,m,.06))&&!stemP.some(q=>near(q,m,.043)&&!near(q,p,.03)):!heads.some(h=>near(h.m,m,.066))&&!buds.some(b=>near(b,m,.022))}
    if(!ok)continue;c[1]=dir;if(open)heads.push({m,p,dir,f:m.clone().addScaledVector(dir,.06)});else buds.push(m);place(...c)}
  // aparta las hojas que atravesarían una corola
  {const K={pos:[],q:[],a:[],b:[],mid:[]},o=V(0,0,0),t1=V(0,0,0),t2=V(0,0,0);
   for(let i=0;i<L.pos.length/3;i++){Q.fromArray(L.q,i*4);o.fromArray(L.pos,i*3);const z=L.a[i*4+1]*.13,an=.85+L.b[i*4+2]*.35+L.b[i*4+3]*.4;
     t1.set(0,Math.cos(an),-Math.sin(an)).applyQuaternion(Q);t2.copy(t1).multiplyScalar(z*.92).add(o);t1.multiplyScalar(z*.5).add(o);
     if(heads.some(h=>near(h.m,t2,.074)||near(h.m,t1,.066)||near(h.f,t2,.06)))continue;
     K.mid.push(t1.x,t1.y,t1.z);K.pos.push(...L.pos.slice(i*3,i*3+3));for(const k of['q','a','b'])K[k].push(...L[k].slice(i*4,i*4+4))}
   Object.assign(L,K)}
  // hojas caídas
  for(let i=0;i<16;i++){const a=r()*6.28,R=.4+r()*1.7,O=V(Math.cos(a*3),.02,Math.sin(a*3)).normalize(),Z=O.clone().negate(),Y=UP.clone().addScaledVector(O,-O.y).normalize(),X=Y.clone().cross(Z);
    Q.setFromRotationMatrix(M.makeBasis(X,Y,Z));L.pos.push(Math.cos(a)*R*1.2,.012,Math.sin(a)*R);L.q.push(Q.x,Q.y,Q.z,Q.w);L.a.push(.3+r()*.5,.7+r()*.4,0,0);L.b.push(1,r()<.6?.95+r()*.05:r(),.9,.5)}
  // corolas caídas sobre el piso
  for(let i=0;i<9;i++){const a=r()*6.28,R=.45+r()*.9,cx=S.support==='obelisco'?0:(r()<.5?-.6:.6),dir=V(Math.cos(r()*6.28),-.12+r()*.1,Math.sin(r()*6.28)).normalize();
    const p=V(cx+Math.cos(a)*R,.04,Math.sin(a)*R);if(Math.hypot(Math.abs(p.x)-(S.support==='obelisco'?0:.78),p.z)<.42)continue;place(p,dir,.84,0,.85,.55+r()*.3,.88);flowers.pop()}
  // cuánto cielo ve cada hoja: marcha de rayos por una rejilla de densidad del follaje
  {const c=.07,nx=56,ny=42,nz=40,G=new Float32Array(nx*ny*nz),id=(x,y,z)=>{const i=Math.floor(x/c)+28,j=Math.floor(y/c),k=Math.floor(z/c)+20;return i<0||j<0||k<0||i>=nx||j>=ny||k>=nz?-1:(k*ny+j)*nx+i};
   for(let i=0;i<L.pos.length;i+=3){const k=id(L.pos[i],L.pos[i+1],L.pos[i+2]);if(k>=0)G[k]+=L.a[i/3*4+1]**2*2.6}
   const dirs=[];for(let i=0;i<20;i++){const y=1-(i+.5)/20*1.35,q=Math.sqrt(1-y*y),a=i*2.39996;dirs.push([q*Math.cos(a),y,q*Math.sin(a),.35+.65*Math.max(y,0)])}
   for(const o of[L,F])for(let i=0;i<o.pos.length;i+=3){let sum=0,w=0;for(const d of dirs){let t=0;for(let s=.06;s<.75;s+=.07){const k=id(o.pos[i]+d[0]*s,o.pos[i+1]+d[1]*s,o.pos[i+2]+d[2]*s);if(k>=0)t+=G[k]}sum+=Math.exp(-t*.07)*d[3];w+=d[3]}
     const e=i/3*4;o.b[e]=clamp(.1+1.25*sum/w)*(.8+.2*o.b[e])}}
  const sg=new THREE.BufferGeometry();sg.setAttribute('position',new THREE.Float32BufferAttribute(T.p,3));sg.setAttribute('normal',new THREE.Float32BufferAttribute(T.n,3));
  sg.setAttribute('aN',new THREE.Float32BufferAttribute(T.n,3));sg.setAttribute('aS',new THREE.Float32BufferAttribute(T.s,3));sg.setIndex(T.i);
  const lod=[];
  for(const[g,m,hi]of[[sg,matStem],[inst(leafParts,L),matLeaf,leafHi],[inst(flowerParts,F),matFlower,flowerHi]]){const o=new THREE.Mesh(g,m);if(hi)lod.push({o,g,hi,fine:null});o.customDepthMaterial=m.userData.depth;o.castShadow=o.receiveShadow=true;o.frustumCulled=false;root.add(o)}
  scene.add(root);dropKey='';plant={L,F,lod,root,flowers,c:sup.c,d:sup.d,maxLen}}

dropF.material=dropMat(FLOWER_V,FLOWER_C.replace('vOv=gOv;',''),'uPetal');dropL.material=dropMat(LEAF_V,LEAF_C,'uLeaf*1.6');for(const m of[dropF,dropL]){m.frustumCulled=false;m.renderOrder=3;scene.add(m)}

/* ───────── entorno: cúpula, piso y luces ───────── */
const D={uSun:{value:V(0,1,0)},uSunC:{value:new THREE.Color()},uZen:{value:new THREE.Color()},uHor:{value:new THREE.Color()},uDay:{value:1},uStudio:{value:0},uAmb:{value:1}};
const domeM=new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,uniforms:D,
 vertexShader:`varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec3 vD;uniform vec3 uSun,uSunC,uZen,uHor;uniform float uDay,uStudio,uAmb;
 float ss(float a,float b,float x){x=clamp((x-a)/(b-a),0.,1.);return x*x*(3.-2.*x);}
 float h(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
 float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
 float n(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
  return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}
 float bokeh(vec3 d,float N,float th,float sd){vec2 g=vec2(atan(d.z,d.x)/6.283185*N,d.y*N/6.283185);vec2 c=floor(g);float r=0.;
  for(int j=-1;j<2;j++)for(int i=-1;i<2;i++){vec2 k=c+vec2(i,j);vec2 kk=vec2(mod(k.x,N),k.y+sd);float q=h2(kk);if(q<th)continue;
   vec2 o=k+.25+.5*vec2(h2(kk+3.1),h2(kk+7.7))-g;float R=.32+.4*h2(kk+1.3),l=length(o)/R;r+=ss(1.,.86,l)*(.65+.35*l*l)*(q-th)/(1.-th);}return r;}
 void main(){vec3 d=normalize(vD);float e=d.y,sd=max(dot(d,uSun),0.);vec3 c;
  if(uStudio>.5){float t=smoothstep(-.25,.9,e);c=mix(vec3(.34,.35,.32),vec3(.10,.115,.105),t)*(.12+.88*uAmb);
   c+=uSunC*(pow(sd,6.)*.12);
  }else{
   vec3 sky=mix(uHor,uZen,pow(clamp(e*1.25+.05,0.,1.),.55));sky+=uSunC*(pow(sd,900.)*18.+pow(sd,24.)*.55+pow(sd,4.)*.16);
   float cl=smoothstep(.52,.85,n(d*vec3(2.2,6.,2.2)+4.)*.65+n(d*vec3(6.,13.,6.))*.35);sky=mix(sky,uHor*1.15+uSunC*.12,cl*.55*smoothstep(.02,.3,e));
   float t1=.02+.22*n(d*2.3+9.)+.07*n(d*7.),t2=-.02+.13*n(d*3.7+2.)+.05*n(d*9.);
   float side=.35+.65*pow(sd,1.5);vec3 amb=uHor*.5+uZen*.5;
   float f1=n(d*8.)*.6+n(d*19.)*.4,f2=n(d*11.+5.)*.55+n(d*27.)*.45;
   vec3 g1=mix(vec3(.035,.075,.035),vec3(.34,.44,.13),f1*f1*1.7),g2=mix(vec3(.018,.045,.018),vec3(.25,.36,.075),f2*f2*2.);
   vec3 L=amb*1.25+uSunC*side*.6;
   vec3 hz=uHor*vec3(.78,.86,.80);g1=mix(g1,vec3(dot(g1,vec3(.33))),.25);g2=mix(g2,vec3(dot(g2,vec3(.33))),.2);
   c=mix(sky,mix(g1*L*1.25,hz,.34),ss(.055,-.055,e-t1));c=mix(c,mix(g2*L,hz,.16),ss(.04,-.04,e-t2));
   float fol=ss(.03,-.05,e-max(t1,t2))*smoothstep(-.02,.05,e);
   vec3 bc=vec3(1.,.62,.26)*1.1*(1.-uDay);
   c+=fol*bc*(bokeh(d,110.,mix(.9,.62,uDay),0.)*.26+bokeh(d,190.,mix(.93,.6,uDay),40.)*.24)*smoothstep(.3,.75,n(d*6.+1.));
   vec3 lawn=mix(vec3(.08,.115,.04),vec3(.26,.30,.10),n(d*vec3(9.,60.,9.))*.6+.2)*L;
   c=mix(lawn,c,smoothstep(-.03,.012,e));
   c*=mix(.0+uAmb,1.,0.);
  }
  gl_FragColor=vec4(c,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
 }`});
const dome=new THREE.Mesh(new THREE.SphereGeometry(40,48,32),domeM);dome.renderOrder=-2;scene.add(dome);
const envScene=new THREE.Scene(),envDome=new THREE.Mesh(new THREE.SphereGeometry(40,48,32),domeM);envScene.add(envDome);
const box=(x,y,z,w,h,i)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({color:new THREE.Color(i,i,i*.96),side:2}));m.position.set(x,y,z);m.lookAt(0,0,0);return m};
const softbox=new THREE.Group();softbox.add(box(-12,9,8,9,12,3.4),box(14,5,4,5,13,1.7),box(0,16,-4,14,8,2.6));envScene.add(softbox);
const pm=new THREE.PMREMGenerator(renderer);let envRT=null;
const [stA,stB]=stone();
const fade=tex(256,256,(c,w)=>{const g=c.createRadialGradient(w/2,w/2,w*.12,w/2,w/2,w*.5);g.addColorStop(0,'#fff');g.addColorStop(.45,'#ddd');g.addColorStop(1,'#000');c.fillStyle=g;c.fillRect(0,0,w,w)});
const floorS=new THREE.MeshStandardMaterial({color:'#8f928c',roughness:.8,alphaMap:fade,transparent:true});
const floor=new THREE.Mesh(new THREE.CircleGeometry(8,72).rotateX(-Math.PI/2),floorS);floor.receiveShadow=true;floor.renderOrder=-1;scene.add(floor);
const sun=new THREE.DirectionalLight(0xffffff,3);sun.castShadow=true;sun.shadow.mapSize.set(lite?1536:2048,lite?1536:2048);sun.shadow.bias=-.0006;sun.shadow.normalBias=.002;sun.shadow.radius=2.2;scene.add(sun,sun.target);
const spot=new THREE.SpotLight('#ffb266',0,7,.62,.8,1.6);spot.position.set(1.5,.12,2.1);spot.target.position.set(0,1.35,0);scene.add(spot,spot.target);

const patio=new THREE.Mesh(new THREE.CircleGeometry(2.75,96).rotateX(-Math.PI/2),new THREE.MeshStandardMaterial({map:stA,bumpMap:stB,bumpScale:3,roughness:.86}));
stA.repeat.set(1.8,1.8);stB.repeat.set(1.8,1.8);patio.receiveShadow=true;
const turf=tex(1024,1024,(c,w)=>{const r=rng(4);c.fillStyle='#1c2a10';c.fillRect(0,0,w,w);
  for(let i=0;i<26000;i++){const t=i/26000,x=r()*w,y=r()*w,a=r()*6.28,l=14+r()*30,d=r();c.strokeStyle=d>.93?`rgb(${120+r()*50},${112+r()*40},60)`:`rgb(${mix(26,84,t)+r()*26},${mix(44,116,t)+r()*30},${mix(16,34,t)+r()*12})`;c.lineWidth=1.4+r()*2;
    for(const[ox,oy]of[[0,0],[x<50?w:-w,0],[0,y<50?w:-w]]){c.beginPath();c.moveTo(x+ox,y+oy);c.quadraticCurveTo(x+ox+Math.cos(a)*l*.5,y+oy+Math.sin(a)*l*.5,x+ox+Math.cos(a+.5)*l,y+oy+Math.sin(a+.5)*l);c.stroke()}}},true,22);
const lawn=new THREE.Mesh(new THREE.CircleGeometry(16,72).rotateX(-Math.PI/2),new THREE.MeshStandardMaterial({map:turf,roughness:1,alphaMap:fade,transparent:true}));lawn.position.y=-.02;lawn.receiveShadow=true;lawn.renderOrder=-1;
const garden=new THREE.Group();garden.add(patio,lawn);scene.add(garden);
const U2={...U,uG:{value:1},uLush:{value:1},uDew:{value:0},uLeaf:{value:new THREE.Color('#40562a')}},U3={...U2,uLeaf:{value:new THREE.Color('#5f7234')}};
const BACK='gs*=step(dot(normalize(iPos.xz),uView),.2);float s=position.x';
const bgLeaf=UU=>plantMat({pass:{value:0},map:leafMap,roughness:.42,specularIntensity:.6},LEAF_V+'//fondo\n',LEAF_C.replace('float s=position.x',BACK),'vI=iB;vAge=1.;',LEAF_FH,LEAF_F,true,UU);
const GRASS=`attribute vec3 iPos;attribute vec4 iQ,iA,iB;varying vec4 vI;varying float vH;`;
const grassM=plantMat({pass:{value:0},roughness:.6,specularIntensity:.4},GRASS,`
 float v=position.y,H=iA.x,a=iA.y;vec2 dq=vec2(cos(a),sin(a));float ln=iA.z*v*v+uWind*.25*v*v*sin(uT*1.6+iPos.x*1.4+iPos.z*.9+iA.w);
 float wd=.0052*(1.-v*v*.92)*(1.+.25*max(length(iPos.xz)-3.,0.));
 vec3 pT=iPos+vec3(dq.x*ln*H-dq.y*position.x*wd,H*v*(1.-.3*iA.z*v),dq.y*ln*H+dq.x*position.x*wd);
 vec3 nT=normalize(vec3(-dq.x*.0+dq.y*position.x*.5,.55,-dq.x*position.x*.5)+vec3(dq.x,0.,dq.y)*-.35);`,'vI=iB;vH=position.y;',`varying vec4 vI;varying float vH;`,
 `vec3 col=mix(vec3(.045,.075,.022),vec3(.155,.215,.06),vH)*(.7+.6*vI.y);col=mix(col,vec3(.42,.36,.16),step(.9,vI.z)*vH);diffuseColor.rgb=col*mix(.35,1.,vH);vTrans=col*.9*vH;`,true,U2);
{const r=rng(77),G={pos:[],q:[],a:[],b:[]},n=lite?14000:34000;
 for(let i=0;i<n;i++){const a=r()*6.28,R=2.62+Math.pow(r(),1.5)*4.6;G.pos.push(Math.cos(a)*R,-.02,Math.sin(a)*R);G.q.push(0,0,0,1);G.a.push((.05+r()*.085)*(R<2.8?.7:1),r()*6.28,.15+r()*.8,r()*6);G.b.push(1,r(),r(),0)}
 const gm=new THREE.Mesh(inst([[1,3,0,0]],G),grassM);gm.frustumCulled=false;gm.receiveShadow=true;garden.add(gm);
 const M=new THREE.Matrix4(),Q=new THREE.Quaternion();
 for(let kind=0;kind<2;kind++){const B={pos:[],q:[],a:[],b:[]};
  for(let k=0;k<(kind?15:19);k++){const a=(k+(kind?.5:0)+r()*.5)/(kind?15:19)*6.283,R=kind?5.4+r()*1.1:7.2+r()*1.8,h=kind?.4+r()*.6:1.3+r()*1.3,w=kind?.6+r()*.4:1.05+r()*.5,cx=Math.cos(a)*R,cz=Math.sin(a)*R,m=lite?260:kind?520:900,ls=kind?.9+r()*.4:1.15+r()*.7,tone=r()*.4;
   for(let i=0;i<m;i++){const y=1-r()*1.25,q=Math.sqrt(Math.max(0,1-y*y)),b=r()*6.28,D=Math.pow(r(),.22),n=V(q*Math.cos(b),y,q*Math.sin(b)),bump=1+.28*Math.sin(b*3+k)+.2*Math.sin(b*7+y*5+k*2);
    const O=n.clone().add(V(r()-.5,r()-.35,r()-.5).multiplyScalar(1.2)).normalize(),Y=UP.clone().addScaledVector(n,.3);Y.addScaledVector(O,-Y.dot(O)).normalize();const Z=O.clone().negate();Q.setFromRotationMatrix(M.makeBasis(Y.clone().cross(Z),Y,Z));
    B.pos.push(cx+n.x*w*D*bump,Math.max(.03,h*.42+n.y*h*.6*D*bump),cz+n.z*w*D*bump);B.q.push(Q.x,Q.y,Q.z,Q.w);B.a.push(-1,ls*(.7+r()*.6),.6,0);B.b.push(clamp(.12+D**5*.9*(.55+.45*y)),clamp(tone+r()*.5,0,.9),r(),.5+r()*.8)}}
  const o=new THREE.Mesh(inst([[2,5,0,0]],B),bgLeaf(kind?U3:U2));o.frustumCulled=false;garden.add(o)}}
const C3=(r,g,b)=>new THREE.Color(r,g,b), key=V(0,1,0);let envDirty=0,sunR=.03;const sunC=new THREE.Color();const photo={on:false,n:0},shC=V(0,1,0);let shH=2;
function light(){
  const el=76*Math.sin(Math.PI*(S.hour-6)/12.4),night=el<-3,E=THREE.MathUtils.degToRad(night?48:Math.max(el,2.5)),A=THREE.MathUtils.degToRad(S.az+(night?0:(S.hour-12)*7));
  key.set(Math.sin(A)*Math.cos(E),Math.sin(E),Math.cos(A)*Math.cos(E));
  const day=sstep(-6,12,el),low=1-sstep(4,42,el),t=S.temp;
  const sc=night?C3(.45,.6,1):C3(1,.95,.86).lerp(C3(1,.5,.2),low*.85);sc.r*=1+.22*t;sc.b*=1-.45*t;sc.g*=1-.04*Math.abs(t);
  const pw=(night?.42*sstep(-3,-14,el):mix(2.0,3.5,sstep(0,30,el))*sstep(-3,3,el))*S.power;
  const cl=S.env==='estudio'?0:S.cloud;sc.lerp(C3(1,.98,.96),cl*.7*(night?0:1));
  sun.color.copy(sc);sunC.copy(sc);sun.intensity=pw*(S.env==='estudio'?.85:mix(1,.2,cl*cl));sun.shadow.radius=mix(2,6,cl);sunR=mix(.022,.2,cl*cl);
  D.uSun.value.copy(key);D.uSunC.value.copy(sc).multiplyScalar(pw/2.9*mix(1,.3,cl));D.uDay.value=day;D.uStudio.value=S.env==='estudio'?1:0;
  const dusk=day*low;
  D.uZen.value.copy(C3(.012,.02,.05)).lerp(C3(.16,.34,.72),day).lerp(C3(.17,.21,.42),dusk*.75);
  D.uHor.value.copy(C3(.028,.042,.08)).lerp(C3(.72,.83,.92),day).lerp(C3(.98,.56,.32),dusk*.8);
  if(cl){const g=C3(.98,1.02,1.08).multiplyScalar(day*mix(1,.75,dusk)+.03);if(dusk)g.lerp(C3(1.,.78,.68),dusk*.4);D.uZen.value.lerp(g,cl*.85);D.uHor.value.lerp(g.clone().multiplyScalar(1.08),cl*.85)}
  for(const k of['uSunC','uZen','uHor'])SKY[k].value.copy(D[k].value);SKY.uSun.value.copy(key);
  D.uAmb.value=S.env==='estudio'?mix(.12,1,day):1;
  softbox.visible=S.env==='estudio';softbox.children.forEach(m=>m.material.color.setScalar(m.userData.i??=m.material.color.r).multiplyScalar(mix(.1,1,day)));
  scene.environmentIntensity=S.fill*.85;floor.visible=S.env==='estudio';garden.visible=!floor.visible;photo.n=0;
  spot.intensity=S.spot*26;renderer.toneMappingExposure=night?2.2:mix(1.3,1.3,low)*mix(1,1.02,S.cloud);
  envDirty=1;shadow()}
function bakeEnv(){const o=envRT;envRT=pm.fromScene(envScene,0,.1,60);scene.environment=envRT.texture;o?.dispose();envDirty=0}
let shD=0;
function shadow(){const d=camera.position.distanceTo(ctl.target),h=clamp(d*.42,.3,1.95),c=h>1.6?plant?.c||ctl.target:ctl.target;
  sun.target.position.copy(c);sun.position.copy(c).addScaledVector(key,6);const s=sun.shadow.camera;s.left=s.bottom=-h;s.right=s.top=h;s.near=.5;s.far=12;s.updateProjectionMatrix();sun.shadow.bias=-.0002-.00025*h;shC.copy(c);shH=h;shD=d;renderer.shadowMap.needsUpdate=true}

/* ───────── cámara ───────── */
let W=1,H=1,tween=null;
function size(){W=innerWidth;H=innerHeight;renderer.setPixelRatio(dpr);renderer.setSize(W,H,false);const m=W<=640,pw=m?0:$('panel').offsetWidth,ph=m?$('panel').offsetHeight:0;
  camera.aspect=W/H;camera.setViewOffset(W,H,pw/2,ph/2,W,H);camera.updateProjectionMatrix()}
function viewDist(){const m=W<=640,aw=m?W:W-316,ah=m?H*.56:H;const k=Math.max(H/ah,.86*H/aw);return plant.d*k*(m?1.1:.98)}
function go(p,t){if(calm){camera.position.copy(p);ctl.target.copy(t);return}tween={a:camera.position.clone(),b:p,c:ctl.target.clone(),d:t,t:0}}
const HOME=V(.42,.13,.9).normalize();
function general(jump){const p=plant.c.clone().addScaledVector(HOME,viewDist());ctl.maxDistance=viewDist()*1.35;photo.n=0;if(jump){tween=null;camera.position.copy(p);ctl.target.copy(plant.c)}else go(p,plant.c.clone())}
let last=-1;
function shot(f,cd){const c=f.p.clone().addScaledVector(f.dir,.08),v=f.dir.clone().multiplyScalar(.85).addScaledVector(cd,.4).normalize();v.y=clamp(v.y,-.15,.7);v.normalize();return{c,p:c.clone().addScaledVector(v,W<=640?.6:.36)}}
function close(){const cd=camera.position.clone().sub(ctl.target).normalize();let best=-99,bi=-1;const cs=[];
  plant.flowers.forEach((f,i)=>{if(f.birth+.05>S.growth||f.rank>S.abund||i===last)return;const b=clamp(S.bloom*1.55-f.late*.55);
    if(f.late>1.2)return;const sc=f.dir.dot(cd)*1.1+b*1.2-Math.abs(f.p.y-1.3)*.25+Math.random()*.35;cs.push([sc,i])});
  cs.sort((a,b)=>b[0]-a[0]);const Lp=plant.L.mid,La=plant.L.a;
  for(const[sc,i]of cs.slice(0,40)){const f=plant.flowers[i],{c,p}=shot(f,cd),d=p.clone().sub(c),n=d.length();d.divideScalar(n);let hit=0;const o=V(0,0,0);
    for(let j=0;j<Lp.length;j+=3){if(La[j/3*4+3]>S.lush)continue;o.set(Lp[j],Lp[j+1],Lp[j+2]).sub(c);const t=o.dot(d);if(t>.02&&t<n+.1&&o.addScaledVector(d,-t).lengthSq()<(.095+t*.1)**2)hit++}
    const q=sc-hit*.35;if(q>best){best=q;bi=i}}
  if(bi<0){say(t('noFlowers'));return}
  last=bi;const view=shot(plant.flowers[bi],cd);go(view.p,view.c);photo.n=0}
/* Contraluz: de cerca, busca la flor y el sol que mejor atraviesan los pétalos sin que la planta los tape, y mira un poco desde abajo para tener cielo detrás */
const wrap=a=>Math.round(((a+180)%360+360)%360-180),deg=180/Math.PI;
function backlight(){const cd=camera.position.clone().sub(ctl.target),far=cd.length()>1.7;cd.normalize();
  const simple=()=>{S.hour=16.8;S.az=wrap(Math.atan2(cd.x,cd.z)*deg+155-(S.hour-12)*7)};
  if(far){simple();return}
  const mid=plant.L.mid,LA=plant.L.a,o=V(0,0,0),hits=(c,d,w,max)=>{let n=0;for(let j=0;j<mid.length;j+=3){if(LA[j/3*4+3]>S.lush)continue;o.set(mid[j],mid[j+1],mid[j+2]).sub(c);const t=o.dot(d);if(t>.03&&o.addScaledVector(d,-t).lengthSq()<w*w&&++n>=max)return n}return n};
  let best=-99,pick=null;
  plant.flowers.forEach((f,i)=>{if(f.late>.45||f.birth+.05>S.growth||f.rank>S.abund||f.p.y<.9)return;
    for(const side of[-.7,0,.7]){const v=V(f.dir.x,0,f.dir.z);if(v.lengthSq()<.05)continue;v.normalize().applyAxisAngle(UP,side);v.y=-.32+Math.max(0,f.dir.y)*.35;v.normalize();if(v.dot(f.dir)<.45)continue;
      const c=f.p.clone().addScaledVector(f.dir,.08),front=hits(c,v,.09,4);if(front>2)continue;const back=hits(c,v.clone().negate(),.11,9);
      for(const h of[8.2,9.4,15,16,16.8])for(let a=0;a<360;a+=20){const E=76*Math.sin(Math.PI*(h-6)/12.4)/deg,A=a/deg,d=V(Math.sin(A)*Math.cos(E),Math.sin(E),Math.cos(A)*Math.cos(E)),k=-d.dot(f.dir);
        if(k<.12||d.dot(v)>-.05)continue;const q=k*1.6-front*.5-back*.12+(i===last?.4:0);if(q<best)continue;const z=q-hits(c,d,.065,6)*.45;if(z>best){best=z;pick={i,v,c,h,a}}}}});
  if(!pick){simple();return}
  last=pick.i;S.hour=pick.h;S.az=wrap(pick.a-(pick.h-12)*7);go(pick.c.clone().addScaledVector(pick.v,W<=640?.6:.36),pick.c);photo.n=0}
let sayT;function say(text){const m=$('msg');m.textContent=text;m.style.cssText='display:block;top:16px;left:16px;margin:0;padding:12px 16px;background:#0d0e0af2;border-radius:8px;font-size:14px';if(W<=640)m.style.top='60px';clearTimeout(sayT);sayT=setTimeout(()=>m.style.display='none',3500)}

/* ───────── revelado: lente, tono, viñeta y grano ───────── */
const rt=new THREE.WebGLRenderTarget(4,4,{type:THREE.HalfFloatType,samples:4,generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter,depthTexture:new THREE.DepthTexture(4,4)});
const P={tC:{value:rt.texture},tD:{value:rt.depthTexture},foc:{value:1},ap:{value:0},slab:{value:0},sc:{value:1},px:{value:new THREE.Vector2()},nf:{value:new THREE.Vector2(camera.near,camera.far)},sd:{value:0},off:{value:new THREE.Vector2()},tG:{value:null},glow:{value:0}};
const FV=`varying vec2 vU;void main(){vU=uv;gl_Position=vec4(position.xy,0.,1.);}`;
const postM=new THREE.ShaderMaterial({uniforms:P,depthTest:false,depthWrite:false,vertexShader:FV,
 fragmentShader:`varying vec2 vU;uniform sampler2D tC,tD;uniform sampler2D tG;uniform float foc,ap,slab,sc,sd,glow;uniform vec2 px,nf,off;
 float zz(vec2 u){float d=texture2D(tD,u).x;return nf.x*nf.y/(nf.y-d*(nf.y-nf.x));}
 float coc(float z){return clamp(ap*max(abs(z-foc)-slab,0.)/z,0.,1.)*MAXR;}
 vec3 tx(vec2 u,float l){return min(textureLod(tC,u,l).rgb*sc,vec3(6.));}
 void main(){vec3 a=tx(vU,0.);float t=1.,h=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233))+sd)*43758.5);
  if(ap>.001){float z=zz(vU),c=coc(z),an=fract(sin(dot(gl_FragCoord.xy,vec2(39.35,11.13)))*43758.5)*6.28,r;
   for(int i=0;i<56;i++){an+=2.39996;r=sqrt((float(i)+.5)/56.)*MAXR;vec2 u=vU+vec2(cos(an),sin(an))*r*px;
    float sz=zz(u),q=coc(sz);if(sz>z)q=min(q,c*2.);float m=smoothstep(r-.8,r+.8,q);a+=mix(a/t,tx(u,clamp(log2(max(q,1.)*.45),0.,2.6)),m);t+=1.;}}
  a/=t;if(glow>0.){vec3 b=vec3(0.);for(int i=0;i<5;i++)b+=textureLod(tG,vU,float(i)+.5).rgb;a=mix(a,b/5.,glow);} // halo de la lente
  vec2 w=vU-.5-off;a*=1.-.3*smoothstep(.12,.75,dot(w,w)*1.6);
  gl_FragColor=vec4(a,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  vec3 g=gl_FragColor.rgb;float lm=dot(g,vec3(.2126,.7152,.0722));g=mix(vec3(lm),g,1.28);g=clamp(g,0.,1.);g=mix(g,g*g*(3.-2.*g),.62);
  gl_FragColor.rgb=g+(h-.5)*.018;
 }`.replaceAll('MAXR','15.')});
const postS=new THREE.Scene(),postQ=new THREE.Mesh(new THREE.PlaneGeometry(2,2),postM),postCam=new THREE.OrthographicCamera(-1,1,1,-1,0,1);postQ.frustumCulled=false;postS.add(postQ);
function fit(){const w=Math.floor(W*dpr),h=Math.floor(H*dpr);if(rt.width!==w||rt.height!==h)rt.setSize(w,h);const m=W<=640;P.off.value.set(m?0:-$('panel').offsetWidth/2/W,m?$('panel').offsetHeight/2/H:0)}
function quad(m,to){postQ.material=m;renderer.setRenderTarget(to);renderer.render(postS,postCam);renderer.setRenderTarget(null)}
function draw(){fit();const d=camera.position.distanceTo(ctl.target),far=sstep(1,2.6,d);
  P.tC.value=rt.texture;P.sc.value=1;P.foc.value=d;P.slab.value=mix(.035,.9,far);P.ap.value=S.blur*mix(2.6,1.9,far);const q=H/820;P.px.value.set(q/W,q/H);P.sd.value=fr%97;
  renderer.setRenderTarget(rt);renderer.render(scene,camera);quad(postM,null)}

/* Modo foto: integra la luz por muestras, como un trazador de rayos.
   Cada grupo de 3 cuadros comparte un punto del sol, una dirección del entorno y un punto de la lente; cada cuadro lleva un canal de color.
   Así la sombra de un pétalo deja pasar rosa y la de una hoja verde, y la luz se filtra de una capa a otra. */
const FT=renderer.extensions.has('EXT_color_buffer_float')?THREE.FloatType:THREE.HalfFloatType;
const acc=[0,1].map(()=>new THREE.WebGLRenderTarget(4,4,{type:FT,depthBuffer:false,minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter}));
const rtP=new THREE.WebGLRenderTarget(4,4,{type:THREE.HalfFloatType,depthTexture:new THREE.DepthTexture(4,4)});
const rtG=new THREE.WebGLRenderTarget(4,4,{type:THREE.HalfFloatType,depthBuffer:false,generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter});
P.tG.value=rtG.texture;
const A={a:{value:null},b:{value:rtP.texture},tD:{value:rtP.depthTexture},n:{value:0},foc:P.foc,nf:P.nf,k:{value:0},px:{value:new THREE.Vector2()}};
const addM=new THREE.ShaderMaterial({uniforms:A,depthTest:false,depthWrite:false,vertexShader:FV,
 // alisa el salto entre puntos de la lente según qué tan fuera de foco está cada píxel
 fragmentShader:`varying vec2 vU;uniform sampler2D a,b,tD;uniform float n,foc,k;uniform vec2 nf,px;
 float zz(vec2 u){float d=texture2D(tD,u).x;return nf.x*nf.y/(nf.y-d*(nf.y-nf.x));}
 float coc(float z){return min(k*abs(z-foc)/z,9.);}
 void main(){vec3 c=min(texture2D(b,vU).rgb,vec3(7.));float z=zz(vU),r0=coc(z),w=1.,an=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233))+n)*43758.5)*6.28;
  if(r0>.6)for(int i=0;i<14;i++){an+=2.39996;float r=sqrt((float(i)+.5)/14.)*r0;vec2 u=vU+vec2(cos(an),sin(an))*r*px;float q=coc(zz(u)),m=smoothstep(r-.7,r+.7,q);c+=min(texture2D(b,u).rgb,vec3(7.))*m;w+=m;}
  gl_FragColor=vec4(c/w+(n>.5?texture2D(a,vU).rgb:vec3(0.)),1.);}`});
const glowM=new THREE.ShaderMaterial({uniforms:{a:{value:null},sc:P.sc},depthTest:false,depthWrite:false,vertexShader:FV,
 fragmentShader:`varying vec2 vU;uniform sampler2D a;uniform float sc;void main(){vec3 c=min(texture2D(a,vU).rgb*sc,vec3(5.));float l=dot(c,vec3(.3,.6,.1));gl_FragColor=vec4(c*(.25+smoothstep(.7,2.,l)),1.);}`});
const skyL=new THREE.DirectionalLight(0xffffff,0);skyL.castShadow=true;skyL.shadow.mapSize.set(lite?1024:2048,lite?1024:2048);skyL.visible=false;scene.add(skyL,skyL.target);
const MAXN=lite?270:480,ha=(i,b)=>{let f=1,r=0;i++;while(i>0){f/=b;r+=f*(i%b);i=Math.floor(i/b)}return r},qr=(g,a)=>(.5+(g+1)*a)%1;
const FOCO=new THREE.Color('#ffb266');
function skyAt(d){const c=new THREE.Color();
  if(S.env==='estudio'){if(d.y<0)return c.setScalar(.3*D.uAmb.value);const k=Math.max(0,(d.x*-12+d.y*9+d.z*8)/17)**5*3.2+Math.max(0,(d.x*14+d.y*5+d.z*4)/15.4)**5*1.3+Math.max(0,d.y)**4*1.2;return c.setScalar((.28+k)*D.uAmb.value)}
  const z=D.uZen.value,h=D.uHor.value,s=D.uSunC.value,sd=Math.max(0,d.dot(key));
  if(d.y<0)return c.copy(h).lerp(z,.5).multiply(C3(.24,.25,.19)).add(s.clone().multiply(C3(.30,.29,.23)).multiplyScalar(Math.max(key.y,0))); // rebote del piso
  if(d.y<.2){c.copy(h).lerp(z,.5).multiply(C3(.2,.27,.1));return c.add(s.clone().multiply(C3(.06,.08,.02)))}
  return c.copy(h).lerp(z,Math.pow(clamp(d.y*1.25+.05),.55)).add(s.clone().multiplyScalar(sd**24*.55+sd**4*.16))}
function studioLights(on){if(skyL.visible===on)return;skyL.visible=on;U.uPhoto.value=on?1:0;blob.opacity=on?.1:.62;spot.castShadow=on&&S.spot>.01;spot.shadow.mapSize.set(1024,1024);spot.shadow.bias=-.0008;scene.environmentIntensity=S.fill*.85;
  const near=on&&!lite&&camera.position.distanceTo(ctl.target)<2;for(const l of plant.lod)l.o.geometry=near?(l.fine??=fine(l.g,l.hi)):l.g;
  if(!on){passP.value=passL.value=0;spot.color.copy(FOCO);sun.color.copy(sunC);spot.position.set(1.5,.12,2.1);shadow()}}
const bx=V(1,0,0),by=V(0,1,0),bz=V(0,0,1),ONE=['r','g','b'];
function only(light,color,ch){light.color.setRGB(0,0,0);light.color[ch]=color[ch]*3}
function sample(){const n=photo.n,g=Math.floor(n/3),ch=ONE[n%3],w=Math.floor(W*dpr),h=Math.floor(H*dpr);
  if(!n){if(rtP.width!==w||rtP.height!==h){rtP.setSize(w,h);for(const a of acc)a.setSize(w,h);rtG.setSize(w>>2,h>>2)}studioLights(false);studioLights(true);
    const s=skyL.shadow.camera;s.left=s.bottom=-shH*1.1;s.right=s.top=shH*1.1;s.near=.5;s.far=12;s.updateProjectionMatrix();skyL.shadow.bias=-.0002-.0003*shH;skyL.shadow.normalBias=.002}
  scene.environmentIntensity=S.fill*.85*.16;U.uSeed.value=ha(n,2)*7.31+.137;
  passP.value=clamp(Math.pow(U.uPetal.value[ch],.8)*.78,0,.82);passL.value=clamp(U.uLeaf.value[ch]*1.7,0,.4);
  // sol con disco amplio
  const r=sunR*Math.sqrt(qr(g,.8191725134)),a=6.283*qr(g,.6710436067),j=key.clone().add(V(Math.cos(a)*r,0,0)).addScaledVector(V(0,1,0).cross(key).normalize(),Math.sin(a)*r).normalize();sun.position.copy(shC).addScaledVector(j,6);only(sun,sunC,ch);
  // entorno: tres de cada cuatro grupos miran al cielo y uno al rebote del piso
  const low=g%4===3,m=low?g>>2:g-(g>>2),y=low?-mix(.05,.95,qr(m,.7548776662)):mix(.03,1,qr(m,.7548776662)),q=Math.sqrt(1-y*y),b=6.283*qr(m,.569840291),d=V(q*Math.cos(b),y,q*Math.sin(b));
  skyL.target.position.copy(shC);skyL.position.copy(shC).addScaledVector(d,6);only(skyL,skyAt(d),ch);skyL.intensity=6.283*S.fill*.72*(low?4*.55:4/3);
  spot.position.set(1.5+(qr(g,.5497004779)-.5)*.3,.12+qr(g,.8566748838)*.16,2.1);only(spot,FOCO,ch);
  // lente: diafragma redondo con el borde un poco más cargado, y subpíxel
  const f=camera.position.distanceTo(ctl.target),R=S.blur*.034*Math.pow(f,.42),lr=R*Math.pow(ha(g,2),.46),t=6.283*ha(g,3),lx=lr*Math.cos(t),ly=lr*Math.sin(t);
  const pos=camera.position.clone(),v={...camera.view};camera.matrixWorld.extractBasis(bx,by,bz);
  camera.view.offsetX+=(qr(g,.7338918566)-.5)*1.1;camera.view.offsetY+=(qr(g,.6287067210)-.5)*1.1;camera.updateProjectionMatrix();
  const e=camera.projectionMatrix.elements;e[8]-=e[0]*lx/f;e[9]-=e[5]*ly/f;camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
  camera.position.addScaledVector(bx,lx).addScaledVector(by,ly);
  renderer.shadowMap.needsUpdate=true;renderer.setRenderTarget(rtP);renderer.render(scene,camera);
  camera.position.copy(pos);Object.assign(camera.view,v);camera.updateProjectionMatrix();camera.updateMatrixWorld();
  P.foc.value=f;A.k.value=R/f*H/(2*Math.tan(camera.fov*Math.PI/360))*1.7/Math.sqrt(MAXN/3);A.px.value.set(1/W,1/H);
  A.a.value=acc[n%2].texture;A.n.value=n;quad(addM,acc[1-n%2]);photo.n++}
function present(){P.tC.value=glowM.uniforms.a.value=acc[photo.n%2].texture;P.sc.value=1/photo.n;P.ap.value=0;P.sd.value=0;quad(glowM,rtG);P.glow.value=.09;quad(postM,null);P.glow.value=0}

/* ───────── interfaz ───────── */
// nombre, pétalo, garganta, borde, brillo central, venas, 1 = color directo de la foto, proporción de flores con 4 pétalos
const VAR=[['jardin','#d4668f','#5a1030','#a63d8c','#e493b4',.5,1,.35],
 ['amarilla','#ffd400','#ee9a08','#ffe04a','#ffd400',.08,0,0],['hendersonii','#ffa800','#d95f00','#ffb92e','#ffa800',.2,0,0],
 ['crema','#ffeeb4','#f0b93a','#fff6d6','#ffeeb4',.12,0,0],['rojo','#a8264f','#4a0c20','#7f1746','#c9405a',.5,0,0],
 ['purpura','#93478f','#4a1548','#7c3590','#b0649c',.4,0,0],['azul','#4a6cf0','#1c1f86','#3a48d8','#7f9cff',.3,0,0]];
$('sw').innerHTML=VAR.map((v,i)=>`<button data-i="${i}" ><svg viewBox="-22 -22 44 44">${P5.map(k=>`<path transform="rotate(${k*72})" d="M0 0C-5-6-13-13-6-19C0-23 10-19 9-12C8-7 3-3 0 0Z" fill="${v[1]}" stroke="${v[3]}" stroke-width="1.6"/>`).join('')}<circle r="4.2" fill="${v[2]}"/></svg></button>`).join('');
const pc=x=>Math.round(x*100)+' %',steps=(k,cuts)=>x=>t(k+'.'+cuts.filter(c=>x>=c).length);
const FMT={bloom:steps('bloom',[.03,.22,.42,.62,.85]),
  growth:x=>x<.12?t('sprout'):t('vines',Math.max(.1,Math.min(plant.maxLen,(x-.02)/.76*plant.maxLen)).toLocaleString(lang(),{minimumFractionDigits:1,maximumFractionDigits:1})),
  abund:pc,lush:pc,wind:steps('wind',[.02,.35,.7]),dew:x=>x<.01?t('dry'):pc(x),
  hour:x=>{const m=Math.round(x*60);return Math.floor(m/60)+':'+String(m%60).padStart(2,'0')},az:x=>x+'°',cloud:steps('cloud',[.12,.45,.75]),power:pc,
  temp:x=>t(Math.abs(x)<.05?'temp.0':x>0?'temp.1':'temp.2'),fill:pc,spot:x=>x<.01?t('off'):pc(x),blur:pc};
const LIGHT=new Set(['cloud','hour','az','power','temp','fill','spot']);
function show(k){const e=$(k);e.value=S[k];e.style.setProperty('--p',(S[k]-e.min)/(e.max-e.min)*100+'%');const text=FMT[k](+S[k]);$('o-'+k).textContent=text;e.setAttribute('aria-valuetext',text)}
function colors(){photo.n=0;U.uEdge.value.set(S.edge);U.uGlow.value.set(S.glow);U.uVein.value=S.vein;U.uTex.value=S.photo;U.uFour.value=S.four;U.uPetal.value.set(S.petal);U.uThroat.value.set(S.throat);U.uLeaf.value.set(S.leaf);for(const k of['petal','edge','throat','leaf'])$(k).value=S[k];
  const i=VAR.findIndex(v=>v[1]===S.petal&&v[2]===S.throat&&v[3]===S.edge&&v[6]===S.photo);$('swn').textContent=t('var.'+(i<0?'propia':VAR[i][0]));[...$('sw').children].forEach((b,j)=>b.setAttribute('aria-pressed',i===j))}
function uni(){U.uG.value=S.growth;U.uB.value=S.bloom;U.uAb.value=S.abund;U.uLush.value=S.lush;U.uWind.value=S.wind;U.uDew.value=S.dew;photo.n=0;renderer.shadowMap.needsUpdate=true}
function press(){for(const id of['support','env'])[...$(id).children].forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===S[id]));[...$('moods').children].forEach(b=>b.setAttribute('aria-pressed',b.dataset.h===S.mood))}
let anim=null;const stop=()=>{anim=null;lab('play').textContent=t('play')};
for(const k of Object.keys(FMT))$(k).addEventListener('input',e=>{S[k]=+e.target.value;if(k==='growth'||k==='bloom')stop();show(k);if(LIGHT.has(k)){if(k==='hour'||k==='cloud')S.mood='';light();press()}else uni();save()});
for(const k of['petal','edge','throat','leaf'])$(k).addEventListener('input',e=>{S[k]=e.target.value;if(k!=='leaf')S.photo=0;if(k==='petal'){const c=new THREE.Color(S.petal),h={};S.glow='#'+c.clone().lerp(C3(1,.9,.8),.18).getHexString();S.edge='#'+c.getHexString()}colors();save()});
$('sw').onclick=e=>{const b=e.target.closest('button');if(b){[,S.petal,S.throat,S.edge,S.glow,S.vein,S.photo,S.four]=VAR[b.dataset.i];colors();save()}};
$('support').onclick=e=>{const{v}=pick(e);if(v&&v!==S.support){S.support=v;sow();show('growth');press();general();light();save()}};
$('env').onclick=e=>{const{v}=pick(e);if(v){S.env=v;press();light();save()}};
$('moods').onclick=e=>{const{h,c,b}=pick(e);if(!h)return;S.cloud=+c;S.spot=h>20?.55:0;if(b)backlight();else S.hour=+h;S.mood=h;
  for(const k of['cloud','spot','hour','az'])show(k);press();light();save()};
$('seed').onclick=()=>{S.seed=1+Math.floor(Math.random()*9999);sow();last=-1;show('growth');uni();save()};
$('play').onclick=()=>{if(photo.on)foto(false);if(anim){stop();return}anim={t:0,to:S.bloom<.5?1:S.bloom};lab('play').textContent=t('stop');general()};
$('cGen').onclick=()=>{if(photo.on)foto(false);general()};$('cFlor').onclick=close;
$('cGiro').onclick=e=>{if(photo.on)foto(false);ctl.autoRotate=!ctl.autoRotate;$('cGiro').setAttribute('aria-pressed',ctl.autoRotate);lab('cGiro').textContent=t(ctl.autoRotate?'spinStop':'spin')};
$('tabs').onclick=e=>{const tab=pick(e).t;if(tab){$('panel').dataset.tab=tab;$('scroll').scrollTop=0;[...$('tabs').children].forEach(b=>b.setAttribute('aria-pressed',b.dataset.t===tab))}};
function foto(on){photo.on=on;photo.n=0;$('cFoto').setAttribute('aria-pressed',on);if(on){stop();lab('cFoto').textContent=t('developing',0);if(ctl.autoRotate)$('cGiro').click();dpr=Math.max(dpr,Math.min(devicePixelRatio||1,2));size()}else{studioLights(false);lab('cFoto').textContent=t('photo');$('cSave').hidden=true}}
$('cFoto').onclick=()=>foto(!photo.on);
// en la web se descarga directo; dentro de un artifact de Claude se usa su propio guardado
let dl=null,canSave=!window.claude;window.claude?.use?.('downloads').then(d=>{dl=d;canSave=!!d}).catch(()=>{});
$('cSave').onclick=()=>{present();$('view').toBlob(async b=>{const filename='allamanda-'+Date.now()+'.png';
  if(dl){try{await dl.save({filename,data:b})}catch{say(t('saveFail'))}return}
  const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000)},'image/png')};
ctl.addEventListener('start',()=>{tween=null});

/* ───────── idioma y log ───────── */
function language(){translatePage();VAR.forEach((v,i)=>{const b=$('sw').children[i];b.title=t('var.'+v[0]);b.setAttribute('aria-label',b.title)});
  Object.keys(FMT).forEach(show);colors();lab('play').textContent=t(anim?'stop':'play');lab('cGiro').textContent=t(ctl.autoRotate?'spinStop':'spin');if(!photo.on)lab('cFoto').textContent=t('photo');
  [...$('langs').children].forEach(b=>b.setAttribute('aria-pressed',b.dataset.l===lang()));drawLog()}
$('langs').innerHTML=LANGS.map(l=>`<button data-l="${l}" lang="${l}">${l.toUpperCase()}</button>`).join('');
$('langs').onclick=e=>{const{l}=pick(e);if(l){setLang(l);language()}};
let logs=[];
function drawLog(){const box=$('logList');box.replaceChildren(...logs.map(x=>{const a=document.createElement('article'),h=document.createElement('h3'),d=document.createElement('time'),u=document.createElement('ul');
    h.textContent=x.title?.[lang()]?`${x.version} · ${x.title[lang()]}`:x.version;d.dateTime=x.date;d.textContent=new Date(x.date+'T12:00').toLocaleDateString(lang(),{day:'numeric',month:'long',year:'numeric'});
    for(const n of x.notes[lang()]||x.notes.es){const li=document.createElement('li');li.textContent=n;u.append(li)}a.append(h,d,u);return a}));
  if(logs[0])lab('logOpen').textContent=`Log ${logs[0].version}`}
fetch('logs.json').then(r=>r.json()).then(d=>{logs=d;drawLog()}).catch(()=>{$('logOpen').hidden=true});
$('logOpen').onclick=()=>$('log').showModal();$('logClose').onclick=()=>$('log').close();$('log').onclick=e=>{if(e.target===$('log'))$('log').close()};

/* ───────── ciclo ───────── */
let prev=0,fr=0,slow=0;const lastP=V(0,0,0),lastT=V(0,0,0);
function drops(){const d=camera.position.distanceTo(ctl.target),on=S.dew>.01&&d<1.7;dropF.visible=dropL.visible=on;if(!on)return;
  const t=ctl.target,k=[t.x,t.y,t.z].map(v=>Math.round(v/.09)).join()+S.seed;if(k!==dropKey&&!tween){dropKey=k;wet(t)}}
function frame(now){const raw=(now-prev)/1000,dt=Math.min(.05,raw);prev=now;fr++;if(!photo.on)U.uT.value+=dt;
  if(anim){anim.t+=dt;const g=clamp(anim.t/13),b=clamp((anim.t-10.5)/9);S.growth=mix(.02,1,g*g*(3-2*g)*.45+g*.55);S.bloom=sstep(0,1,b)*anim.to;show('growth');show('bloom');uni();if(b>=1){stop();save()}}
  if(tween){tween.t=Math.min(1,tween.t+dt/1.5);const k=sstep(0,1,tween.t);ctl.target.lerpVectors(tween.c,tween.d,k);camera.position.lerpVectors(tween.a,tween.b,k);if(tween.t>=1)tween=null}
  ctl.update(dt);if(camera.position.y<.06)camera.position.y=.06;
  U.uView.value.set(camera.position.x-ctl.target.x,camera.position.z-ctl.target.z).normalize();
  const moved=lastP.distanceTo(camera.position)+lastT.distanceTo(ctl.target)>2e-4;lastP.copy(camera.position);lastT.copy(ctl.target);
  if(photo.on){if(moved||tween)photo.n=0;else{
    if(envDirty)bakeEnv();if(!photo.n){shadow();drops()}
    if(photo.n<MAXN){sample();if(photo.n>=12&&photo.n%3===0)present();lab('cFoto').textContent=photo.n<MAXN?t('developing',Math.round(photo.n/MAXN*100)):t('photoDone');$('cSave').hidden=!(canSave&&photo.n>=MAXN)}
    return}
    studioLights(false);$('cSave').hidden=true}
  const d=camera.position.distanceTo(ctl.target);if(Math.abs(d-shD)>.06*d||tween||d<2.5&&fr%6===0)shadow();
  drops();
  if(S.wind>.01&&fr%2===0)renderer.shadowMap.needsUpdate=true;
  if(envDirty&&fr%4===0)bakeEnv();
  draw();
  if(fr>40&&raw<.5){slow=mix(slow,raw,.05);if(slow>.03&&dpr>.8){dpr=Math.max(.8,dpr*.85);slow=.018;size()}}}
async function start(){await petReady;size();sow();language();press();uni();general(true);light();bakeEnv();$('msg').style.display='none';
  addEventListener('resize',()=>{size();photo.n=0});
  if(!window.__still)renderer.setAnimationLoop(frame)}
if(location.hash==='#dev')window.__app={S,frame,foto,photo,sow,general,close,uni,light,colors,press,show,sample,present,camera,ctl,dropF,dropL,skip(){if(tween)tween.t=.9999}};
translatePage();start();
