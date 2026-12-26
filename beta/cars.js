/* 車圖引擎：依每款車的長、高、軸距與車身型式建立側面外形，再逐像素計算烤漆反光。
   外形是依尺寸比例產生的通用設計，不描繪任何廠牌的水箱罩、廠徽或造型特徵。單位 mm，車頭朝左。 */
const CARS=(()=>{
const mk=()=>typeof document==='undefined'?new OffscreenCanvas(8,8):document.createElement('canvas');
const N={sedan:'轎車',fast:'斜背轎車',wagon:'旅行車',hatch:'掀背車',micro:'微型車',coupe:'雙門跑車',conv:'敞篷車',sport:'超跑',suv:'休旅車',suvc:'跑旅',box:'方正越野車',mpv:'MPV',van:'廂型車',pickup:'皮卡',truck:'小貨車'};
/* D 輪徑 gc 離地 k 前懸比例 hf 車頭高 cw 引擎蓋後緣高 da 前軸到前擋 a 前擋角度 re 車頂後端(距車尾,低於車高) dk 後擋下緣(距車尾,高) tl 尾端高 bl 腰線高(前,後) st 側窗數 */
const T={
sedan:{L:4700,H:1450,WB:2780,D:665,gc:150,k:.47,hf:0.515,cw:0.685,da:430,a:28,re:[1180,.035],dk:[430,.70],tl:.685,bl:[.655,.70],st:3},
fast:{L:4800,H:1440,WB:2900,D:690,gc:145,k:.465,hf:0.505,cw:0.685,da:340,a:26,re:[1330,.035],dk:[230,.745],tl:.735,bl:[.655,.715],st:3},
wagon:{L:4700,H:1470,WB:2790,D:665,gc:150,k:.47,hf:0.51,cw:0.68,da:420,a:28,re:[400,.05],dk:[70,.70],tl:.66,bl:[.65,.69],st:3},
hatch:{L:4250,H:1470,WB:2620,D:640,gc:150,k:.53,hf:0.525,cw:0.68,da:340,a:28,re:[400,.05],dk:[85,.70],tl:.655,bl:[.645,.705],st:2.5},
micro:{L:3500,H:1550,WB:2340,D:560,gc:155,k:.55,hf:0.53,cw:0.66,da:250,a:36,re:[260,.04],dk:[60,.66],tl:.62,bl:[.61,.645],st:2},
coupe:{L:4550,H:1370,WB:2680,D:680,gc:130,k:.47,hf:0.525,cw:0.71,da:520,a:26,re:[1250,.05],dk:[360,.725],tl:.71,bl:[.68,.74],st:1.5},
conv:{L:4200,H:1280,WB:2450,D:660,gc:130,k:.47,hf:0.545,cw:0.755,da:520,a:28,re:[1500,0],dk:[600,.75],tl:.74,bl:[.71,.75],st:1},
sport:{L:4550,H:1200,WB:2650,D:700,gc:110,k:.54,hf:.47,cw:.68,da:120,a:23,re:[1500,.05],dk:[350,.80],tl:.76,bl:[.69,.80],st:1},
suv:{L:4550,H:1670,WB:2680,D:730,gc:190,k:.485,hf:0.595,cw:0.695,da:380,a:32,re:[390,.05],dk:[75,.695],tl:.655,bl:[.655,.69],st:3},
suvc:{L:4700,H:1600,WB:2800,D:750,gc:180,k:.48,hf:0.595,cw:0.7,da:390,a:29,re:[1080,.045],dk:[150,.755],tl:.74,bl:[.67,.73],st:3},
box:{L:4400,H:1850,WB:2700,D:790,gc:225,k:.43,hf:.60,cw:.66,da:480,a:62,re:[70,.02],dk:[12,.66],tl:.62,bl:[.655,.655],st:3},
mpv:{L:4800,H:1780,WB:2900,D:670,gc:150,k:.49,hf:0.525,cw:0.64,da:170,a:29,re:[250,.04],dk:[45,.62],tl:.575,bl:[.575,.60],st:4},
van:{L:4900,H:1950,WB:3000,D:650,gc:165,k:.47,hf:.47,cw:.585,da:-60,a:41,re:[110,.02],dk:[25,.6],tl:.55,bl:[.565,.575],st:4},
pickup:{L:5300,H:1800,WB:3150,D:770,gc:230,k:.44,hf:0.605,cw:0.675,da:420,a:33,re:[2050,.045],dk:[1720,.655],tl:.645,bl:[.645,.67],st:2.2},
truck:{L:5000,H:1950,WB:2600,D:640,gc:200,k:.40,hf:.40,cw:.57,da:-480,a:66,re:[3250,.02],dk:[3200,.5],tl:.42,bl:[.56,.56],st:1}};
/* 車色：[名稱, 色碼, 主題, 金屬感] */
const P={white:['珍珠白','#eef0ef','pine',.12],silver:['銀','#b4babd','pine',.75],grey:['鐵灰','#565e64','pine',.7],black:['黑','#101315','pine',.35],gold:['香檳金','#b09a78','pine',.75],brown:['咖啡','#4d392c','dusk',.6],navy:['深藍','#14284f','dune',.55],blue:['亮藍','#1f62b0','dune',.5],green:['墨綠','#1d463b','dune',.55],red:['紅','#a5121a','dusk',.4],wine:['酒紅','#541421','dusk',.55],orange:['橘','#cf5a17','dusk',.45],yellow:['黃','#dba516','dusk',.3]};
/* 也接受原廠色：#色碼_金屬感_色號 */
const pal=p=>{if(P[p])return P[p];const m=/^#([0-9a-f]{6})(?:_(\d))?(?:_(.*))?$/i.exec(p||'');if(!m)return null;const[r,g,b]=[0,2,4].map(i=>parseInt(m[1].slice(i,i+2),16)),x=Math.max(r,g,b),n=Math.min(r,g,b),d=x-n,h=d?(x===r?(g-b)/d+(g<b?6:0):x===g?(b-r)/d+2:(r-g)/d+4)*60:0;return[m[3]||'自訂','#'+m[1],d<22||d/x<.16?'pine':h<75||h>318?'dusk':h>185?'dune':'pine',m[2]?m[2]/10:.5]};
const hx=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255),lin=c=>c<=.04045?c/12.92:((c+.055)/1.055)**2.4,srgb=c=>{c=c<0?0:c>1?1:c;return c<=.0031308?c*12.92:1.055*c**(1/2.4)-.055};
const S=(a,b,x)=>{x=(x-a)/(b-a);x=x<0?0:x>1?1:x;return x*x*(3-2*x)},mix=(a,b,t)=>a+(b-a)*t;
const LUT=new Uint8ClampedArray(1025);for(let i=0;i<1025;i++)LUT[i]=Math.round(srgb(i/1024)*255);
const hash=s=>{let h=2166136261;for(const c of s)h=Math.imul(h^c.codePointAt(0),16777619)>>>0;return h};
/* 圓角折線：[x,y,r]，段落可帶弧度 b */
function round(p,c){const q=new Path2D(),n=p.length,m=(a,b,d)=>{const l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,t=Math.min(.5,d/l);return[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]};let f=1;for(let i=0;i<n;i++){const A=p[(i+n-1)%n],B=p[i],C=p[(i+1)%n],s=m(B,A,B[2]||0),e=m(B,C,B[2]||0),b=A[3]||0;if(f){q.moveTo(...s);f=0}else if(b){const o=p[i-1],z=m(A,B,A[2]||0),mx=(z[0]+s[0])/2,my=(z[1]+s[1])/2,l=Math.hypot(s[0]-z[0],s[1]-z[1]);q.quadraticCurveTo(mx+(s[1]-z[1])/l*b,my-(s[0]-z[0])/l*b,...s)}else q.lineTo(...s);if(B[2])q.quadraticCurveTo(B[0],B[1],...e)}if(c!==0)q.closePath();return q}
/* 幾何 */
function geo(v){const t=T[v.b]||T.sedan,L=v.L||t.L,H=v.H||t.H,WB=v.WB||Math.round(L*t.WB/t.L),h=hash(v.id||v.b),r=i=>((h>>>i*4)&15)/15,ev=!!v.ev,Y=v.y||2015,mod=S(2005,2022,Y),D=Math.min((v.D||t.D)*mix(.95,1.05,mod)*Math.min(1.08,Math.max(.9,L/t.L*.4+H/t.H*.6)),WB*.32);
 const FO=(L-WB)*(t.k-(ev?.02:0)+(r(0)-.5)*.02),xf=FO,xr=FO+WB,gc=t.gc*(H/t.H)*.9+(ev?0:8),R=D/2,cy=R;
 const hf=H*(t.hf+(r(1)-.5)*.03+(mod-.5)*.02),cwY=H*(t.cw+(r(2)-.5)*.014),da=t.da*(L/t.L)-(ev?90:0)+(r(3)-.5)*50,cwX=xf+da,a=(t.a+(r(4)-.5)*3-mod*1.2)*Math.PI/180,wtY=H*(v.b==='conv'?.985:.965),wtX=cwX+(wtY-cwY)/Math.tan(a);
 const reX=L-t.re[0]*(L/t.L)+(r(5)-.5)*60,reY=H*(1-t.re[1]),dkX=L-t.dk[0]*(L/t.L),dkY=H*(t.dk[1]+(r(6)-.5)*.02),tlY=H*(t.tl+(r(6)-.5)*.02),b0=H*(t.bl[0]+(r(7)-.5)*.012),b1=H*(t.bl[1]+(r(2)-.5)*.02);
 return{t,b:v.b,L,H,WB,D,R,cy,FO,xf,xr,gc,hf,cwX,cwY,wtX,wtY,reX,reY,dkX,dkY,tlY,b0,b1,r,ev,mod,Y,h,noQ:v.q===0}}
const beltY=(g,x)=>g.b0+(g.b1-g.b0)*Math.max(0,Math.min(1.1,(x-g.cwX)/(g.L-300-g.cwX)));
/* 車身輪廓（不含輪拱） */
function outline(g){const{L,H,gc,hf,cwX,cwY,wtX,wtY,reX,reY,dkX,dkY,tlY,xr}=g,b=g.b,bmp=gc+H*.02,pk=(wtX+reX)/2-120,o=[[95,gc+18,30],[22,gc+H*.075,70],[4,gc+H*.17,110,6]];
 if(b==='van'||b==='truck')o.push([14,hf*.93,120,10],[70,hf+30,90,14]);else if(b==='box')o.push([0,hf*.72,40],[10,hf*.96,55],[60,hf+8,40,4]);else o.push([12,hf*.84,130,6],[80+g.r(3)*45,hf*.985,110],[330+g.r(3)*90,hf+(cwY-hf)*.46,300,16]);
 o.push([cwX-(b==='box'?10:30),cwY,b==='box'?20:b==='van'||b==='truck'||b==='mpv'?160:120,b==='box'?4:10]);
 if(b==='conv'){o.push([cwX+60,cwY+6,30],[g.reX-120,g.b1+16,120,-6],[dkX,dkY+14,200,14],[L-60,tlY,70,10]);}
 else{o.push([wtX,wtY,b==='box'?55:b==='van'||b==='truck'?150:380,b==='box'?4:16]);
  if(b==='truck')o.push([reX-40,H,70,4],[reX,H*.97,40],[reX+14,tlY+4,6],[L-8,tlY,14]);
  else{o.push([pk,H+(b==='box'?0:H*.004),b==='box'?200:480]);
   o.push([reX,reY,b==='box'?60:b==='van'?130:b==='hatch'||b==='suv'||b==='wagon'||b==='mpv'||b==='micro'?150:420,b==='sedan'||b==='coupe'||b==='sport'?22:10]);
   if(b==='pickup')o.push([dkX,dkY+6,30],[L-12,tlY+6,18]);
   else if(b==='sedan'||b==='coupe')o.push([dkX,dkY,170,-6],[L-70,tlY+12,60,8],[L-32,tlY-H*.05,40]);
   else if(b==='fast'||b==='suvc'||b==='sport')o.push([dkX,dkY,90,8],[L-40,tlY-H*.01,50]);
   else o.push([dkX,dkY,130,10],[L-14,tlY-H*.05,70])}}
 const mid=gc+H*.27;
 if(b==='box')o.push([L-4,gc+H*.2,30],[L-8,gc+H*.09,40],[L-70,gc+10,30]);else if(b==='truck')o.push([L-8,tlY-150,10],[L-20,gc+190,20],[L-60,gc+170,20]);
 else o.push([L-6,mid+H*.05,90,6],[L-4,gc+H*.16,110,6],[L-30,gc+H*.07,70],[L-105,gc+22,40]);
 return o}
/* 車窗：沿腰線與車頂內縮 */
function glass(g){const{cwX,wtX,wtY,reX,reY,dkX,dkY,H,L,b}=g,rl=H*(b==='van'||b==='mpv'||b==='box'||b==='truck'?.052:.04),B=x=>beltY(g,x),k=(wtY-g.cwY)/(wtX-cwX),y0=B(cwX+90)+4,x0=cwX+(y0-g.cwY)/k+(b==='box'?50:78),top=H-rl,xt=cwX+(top-26-g.cwY)/k+(b==='box'?46:82);
 let e;if(b==='sedan'||b==='coupe')e=[[reX+20,reY-rl*1.05,300],[dkX-150-g.r(1)*60,B(dkX)+34,38],[dkX-260-g.r(1)*80,B(dkX)+4,14]];
 else if(b==='fast'||b==='suvc'||b==='sport')e=[[reX+60,reY-rl*1.2,340],[dkX-330,B(dkX)+66,46],[dkX-430,B(dkX)+4,14]];
 else if(b==='pickup')e=[[reX-78,reY-rl,70],[reX-34+(dkX-reX)*.62,B(dkX)+6,24]];else if(b==='truck')e=[[reX-150,H-rl-20,50],[reX-140,B(reX)+6,24]];
 else if(b==='box')e=[[reX-66,H-rl-10,34],[L-84,B(L)+6,20]];else e=[[reX-(b==='van'?20:60),reY-rl*.8,b==='van'?70:120],[dkX-(b==='hatch'?250:b==='micro'?150:170),B(dkX)+44,b==='van'?40:60],[dkX-(b==='hatch'?330:b==='micro'?220:250),B(dkX)+4,14]];
 return[[x0,y0,22,0],[xt,top-26,b==='box'?26:90,b==='box'?0:8],[(xt+reX)/2,top+2,420],...e]}
function draw(v,paint,o={}){const W=Math.round(o.w||900),g=geo(v),{L,H,R,cy,xf,xr,gc}=g,pad=L*.025,s=W/(L+pad*2),top=H*1.05,HH=Math.ceil((top+(o.ref?H*.30:60))*s),cv=mk();cv.width=W;cv.height=HH;const c=cv.getContext('2d',{willReadFrequently:true}),X=x=>(x+pad)*s,Yy=y=>(top-y)*s;
 const U=()=>c.setTransform(s,0,0,-s,pad*s,top*s),I=()=>c.setTransform(1,0,0,1,0,0),PL=pal(paint)||P.silver,base=hx(PL[1]).map(lin),met=PL[3],lum=.2126*base[0]+.7152*base[1]+.0722*base[2],lite=lum>.35,Ra=R*1.115+(g.b==='box'||g.b==='pickup'?22:6),out=outline(g),body=round(out),gl=round(glass(g)),clad=['suv','suvc','box','pickup'].includes(g.b)&&g.r(5)>.25,arches=()=>{for(const x of[xf,xr]){c.moveTo(x+Ra,cy+4);c.arc(x,cy+4,Ra,0,Math.PI*2)}};
 /* 1. 遮罩 */
 U();c.fillStyle='#fff';c.fill(body);c.globalCompositeOperation='destination-out';c.beginPath();arches();c.fill();c.fillRect(-500,-500,L+1000,500+gc*.55);c.globalCompositeOperation='source-over';I();
 const im=c.getImageData(0,0,W,HH),d=im.data,tp=new Float32Array(W).fill(-1),lf=new Float32Array(HH).fill(1e9),rt=new Float32Array(HH).fill(-1);
 {const t2=mk();t2.width=W;t2.height=HH;const q=t2.getContext('2d',{willReadFrequently:true});q.setTransform(s,0,0,-s,pad*s,top*s);q.fill(body);const z=q.getImageData(0,0,W,HH).data;for(let y=0;y<HH;y++)for(let x=0;x<W;x++)if(z[(y*W+x)*4+3]>127){if(tp[x]<0)tp[x]=y;if(x<lf[y])lf[y]=x;if(x>rt[y])rt[y]=x}}
 for(let k=0;k<3;k++)for(let x=1;x<W-1;x++)if(tp[x]>0&&tp[x-1]>0&&tp[x+1]>0)tp[x]=(tp[x-1]+2*tp[x]+tp[x+1])/4;
 /* 2. 逐像素烤漆：法線 → 攝影棚燈箱反射 */
 const r=g.r,cs=mix(.35,1,r(1)),lk=mix(.4,1,r(4)),Rf=H*mix(.26,.2,g.mod),Rr=H*.2,sill=gc,cab=g.b!=='conv',roofEnd=g.b==='truck'?g.reX:g.b==='pickup'?g.dkX:L;
 const cA=new Float32Array(W),cS=new Float32Array(W),wA=new Float32Array(W),tA=new Float32Array(W),oA=new Uint8Array(W),yc=new Float32Array(W),cfA=new Float32Array(W),lkA=new Float32Array(W),q0=mix(.505,.55,r(0)),q1=q0+mix(.02,.075,r(6)),yl=gc+H*mix(.135,.19,r(3));
 for(let x=0;x<W;x++){const xm=(x+.5)/s-pad,tY=top-tp[x]/s,by=beltY(g,xm),ov=cab&&xm>g.cwX-200&&xm<roofEnd?tY-by:0,w=S(20,330,ov);tA[x]=tY;wA[x]=w;oA[x]=ov>0?1:0;cA[x]=ov>0?mix(tY,by,w):tY;yc[x]=H*(q0+(q1-q0)*xm/L);cfA[x]=cs*(.2+.8*S(80,900,xm)*S(L-20,L-500,xm));lkA[x]=lk*.42*S(xf,xf+300,xm)*S(xr,xr-300,xm)}
 cS.set(cA);{const k=Math.max(2,Math.round(170*s)),t=new Float32Array(W);for(let n=0;n<2;n++){let a=0,c0=0;for(let x=0;x<W;x++)t[x]=cS[x];for(let x=-k;x<W+k;x++){const p=x+k,m=x-k-1;if(p>=0&&p<W&&tp[p]>0){a+=t[p];c0++}if(m>=0&&m<W&&tp[m]>0){a-=t[m];c0--}if(x>=0&&x<W&&c0)cS[x]=a/c0}}}
 for(let y=0;y<HH;y++){const ym=top-(y+.5)/s;for(let x=0;x<W;x++){const i=(y*W+x)*4;if(!d[i+3])continue;const xm=(x+.5)/s-pad,cap=cA[x];let ny,nx=0,u;
  if(oA[x]&&ym>cap){u=(ym-cap)/Math.max(60,tA[x]-cap);ny=.30+.16*u+S(.66,1,u)*.58}
  else{const dt=cap-ym,e=(ym-yc[x])/(H*.5);u=(ym-sill)/(cS[x]-sill);ny=.10+.30*S(.76,1,u)-.10*S(.62,.35,u)+mix(.78*S(H*.10,0,dt),.40*S(H*.035,0,dt),wA[x]);
   const f=S(-1.5,1.5,(ym-yc[x])*s);ny+=cfA[x]*(f*.32*Math.exp(-Math.max(0,e)*11)-(1-f)*.28*Math.exp(Math.min(0,e)*8));const m=(ym-yl)/(H*.032);ny+=lkA[x]*Math.exp(-m*m*.5)-.55*S(sill+H*.045,sill-10,ym)}
  const dl=x-lf[y],dr=rt[y]-x;const fl=dl/s/Rf,fr=dr/s/Rr;if(fl<1){const k=(1-fl);nx=-k*k*.85;ny+=k*k*.10}if(fr<1){const k=1-fr;nx=k*k*.8;ny+=k*k*.08}
  for(const ax of[xf,xr]){const dx=xm-ax,dy=ym-cy-4;if(dx>Ra+95||dx<-Ra-95||dy>Ra+95||dy<-40)continue;const q=Math.sqrt(dx*dx+dy*dy)-Ra;if(q>0&&q<95){const k=(1-q/95);const f=k*k*.55;nx+=dx/(q+Ra)*f;ny+=dy/(q+Ra)*f-.10*k}}
  ny=ny>.98?.98:ny<-.95?-.95:ny;const n2=nx*nx+ny*ny;if(n2>.96){const k=Math.sqrt(.96/n2);nx*=k;ny*=k}const nz=Math.sqrt(1-nx*nx-ny*ny),ry=2*nz*ny,rx=2*nz*nx,rz=2*nz*nz-1;
  /* 燈箱、牆面、地平線、地板 */
  let E=.16+.20*S(-.02,.35,ry)+1.25*S(.46,.72,ry)*(1-.55*S(.93,1,ry))*(1-.5*S(.35,.9,Math.abs(rx)))+.32*S(.10,.24,ry)*S(.44,.28,ry);if(ry<0)E=.16-.10*S(0,-.16,ry)+.20*S(-.2,-.62,ry);if(rz<0)E*=.8;E+=.55*S(.55,.8,Math.abs(rx))*S(-.2,.2,ry)*.6;
  const dif=.30+.62*Math.max(0,ny*.72+nz*.52-nx*.10),F=.045+.42*(1-nz)**3,ao=S(sill-10,sill+H*.10,ym)*.35+.65;
  for(let k=0;k<3;k++){const b=base[k],m=b*mix(dif*.95,dif*.42+E*1.05,met)+E*mix(F,F*.9,met)+(lite?0:E*.012),z=m*ao;d[i+k]=LUT[z>=1?1024:z<0?0:(z*1024)|0]}}}
 c.putImageData(im,0,0);U();
 const sh=(a,b,...st)=>{const q=c.createLinearGradient(...a,...b);st.forEach(([p,k])=>q.addColorStop(p,k));return q},line=(p,w,k)=>{c.strokeStyle=k;c.lineWidth=w;c.stroke(p)},P2=f=>{const p=new Path2D();f(p);return p};
 /* 3. 下護板、進氣口 */
 c.save();c.clip(body);
 if(clad){const p=P2(p=>{p.rect(-50,gc-60,L+100,60+H*.075)});c.fillStyle='#16191a';c.save();c.beginPath();c.rect(-500,-500,L+1000,H*3);arches();c.clip('evenodd');c.fill(p);for(const x of[xf,xr]){c.beginPath();c.arc(x,cy+4,Ra+44,0,Math.PI*2);c.fillStyle=sh([x,cy+Ra+60],[x,cy],[0,'#3a4042'],[.25,'#1c2022'],[1,'#121415']);c.fill()}c.fillStyle='#ffffff14';c.fillRect(-50,gc+H*.075-10,L+100,8);c.restore()}
 else{c.fillStyle='#00000055';c.fillRect(xf+Ra,gc-60,xr-xf-Ra*2,60+H*.022)}
 if(g.b!=='box'&&g.b!=='truck'){c.fillStyle='#0b0d0e';c.fill(round([[-30,gc+H*.10,10],[-30,gc+H*.21,20],[96+r(2)*70,gc+H*.185,40],[70+r(2)*40,gc+H*.105,30]]));c.fillStyle='#0b0d0ecc';c.fill(round([[L+30,gc-10,10],[L+30,gc+H*.075,10],[L-190,gc+H*.055,40],[L-230,gc-10,10]]))}
 c.restore();
 /* 4. 車窗 */
 if(g.b!=='conv'){const gp=glass(g),gx0=gp[0][0],gx1=Math.max(...gp.map(p=>p[0])),gt=H*.96;c.fillStyle='#0a0d0e';c.fill(gl);c.save();c.clip(gl);c.fillStyle=sh([0,gt],[0,g.b0],[0,'#8fa6ad'],[.16,'#5b7078'],[.42,'#2a363b'],[.62,'#161e21'],[1,'#0e1416']);c.fillRect(0,0,L,H*1.1);
  c.fillStyle='#05080999';const seat=(x)=>{c.fill(round([[x-80,g.b0-80,10],[x-60,g.b0+H*.09,40],[x-30,g.b0+H*.155,34],[x+58,g.b0+H*.155,34],[x+84,g.b0+H*.07,40],[x+110,g.b0-80,10]]))};if(!['sport','truck'].includes(g.b))seat(xf+g.WB*.52);if(!['coupe','sport','micro','truck'].includes(g.b))seat(xf+g.WB*.83);
  c.fillStyle=sh([gx0,0],[gx0+900,300],[0,'#ffffff26'],[.5,'#ffffff0a'],[.51,'#ffffff00'],[1,'#ffffff00']);c.fillRect(0,0,L,H*1.1);c.restore();
  line(gl,g.b==='box'?16:13,'#080a0b');const chrome=g.Y>2002&&r(6)>.45&&!['box','sport','van','truck','micro'].includes(g.b);if(chrome){c.save();c.beginPath();c.rect(0,0,L,H*2);c.clip();line(round(glass(g).map((p,i)=>p)),6,sh([0,H],[0,g.b0],[0,'#f4f6f7'],[.5,'#7d878b'],[1,'#e8ecee']));c.restore()}
  /* 柱 */
  const pil=(x,w,l)=>{c.save();c.clip(gl);c.fillStyle='#07090a';c.fill(round([[x,g.b0-60,2],[x+l,H*1.02,2],[x+l+w,H*1.02,2],[x+w,g.b0-60,2]]));c.restore()},Bx=xf+g.WB*(g.b==='pickup'?.44:g.b==='mpv'||g.b==='van'?.405:.485),st=g.t.st;g.Bx=Bx;
  if(st>=2)pil(Bx-46,96,-18);if(st===3||st===2.5||st>=4){g.Cx=xr-(g.b==='mpv'||g.b==='van'?-20:g.b==='box'?140:115);if(st>=3)pil(g.Cx,st>=4?84:46,g.b==='sedan'||g.b==='fast'||g.b==='suvc'?-70:-34)}if(st>=4)pil(g.L-(g.b==='van'?620:560),60,-20);if(['mpv','van'].includes(g.b)||g.r(4)>.6&&st>=2&&g.b!=='box')pil(gx0+(g.b==='mpv'||g.b==='van'?330:215),26,130)}
 else{const wsx=g.cwX+70,wy=H*.985,wx=g.wtX+60,q=round([[wsx,g.cwY-10,6],[wx-34,wy,16],[wx+8,wy-8,10],[wsx+150,g.cwY-10,6]]);c.fillStyle='#07090acc';for(const x of[xf+g.WB*.56,xf+g.WB*.78]){c.fill(round([[x-70,g.b1-60,4],[x-62,g.b1+H*.10,40],[x-20,g.b1+H*.155,40],[x+60,g.b1+H*.13,50],[x+96,g.b1-60,4]]))}c.fillStyle=sh([wsx,0],[wx,0],[0,'#7f979f99'],[1,'#26323799']);c.fill(q);line(q,12,'#0c0f10')}
 /* 5. 門縫、門把、油箱蓋 */
 const door=(p)=>{c.save();c.clip(body);line(p,7,'#000000'+(lite?'8c':'c0'));c.translate(5,-3);line(p,3,lite?'#ffffff99':'#ffffff2e');c.restore()},dB=gc+H*.085,dF=Math.max(g.cwX+(g.b==='van'||g.b==='truck'?30:70),xf+Ra+(g.b==='truck'?-900:26)),Bx=g.Bx||xf+g.WB*.5;
 if(g.b==='truck'){door(P2(p=>{p.moveTo(xf+120,H*.93);p.lineTo(xf+140,gc+260);p.lineTo(xf-250,gc+260);p.lineTo(xf-330,g.b0)}))}
 else{door(P2(p=>{p.moveTo(dF-20,beltY(g,dF)+20);p.quadraticCurveTo(dF-46,H*.42,dF+8,dB+60);p.quadraticCurveTo(dF+16,dB,dF+70,dB)}));const xe=g.t.st===1||g.t.st===1.5?xf+g.WB*(g.b==='sport'?.60:.63):Bx;door(P2(p=>{p.moveTo(xe-18,H*.93);p.lineTo(xe+2,beltY(g,xe));p.quadraticCurveTo(xe+12,H*.4,xe-2,dB+20);p.quadraticCurveTo(xe-6,dB,xe-50,dB);p.lineTo(dF+70,dB)}));
  if(g.t.st>=2&&g.b!=='pickup'&&g.b!=='micro'){if(g.b==='mpv'||g.b==='van'){const xs=xr-60;door(P2(p=>{p.moveTo(xs+30,H*.92);p.lineTo(xs+40,beltY(g,xs));p.lineTo(xs-Ra*.55,cy+Ra+40);p.moveTo(xe+4,dB);p.lineTo(xr-Ra-30,dB)}));line(P2(p=>{p.moveTo(xs+40,H*.50);p.lineTo(L-170,H*.505)}),9,'#0008')}else{const cx=(g.Cx||xr-120)+46;door(P2(p=>{p.moveTo(cx-10,beltY(g,cx)+30);p.quadraticCurveTo(cx+26,cy+Ra+150,xr-Ra*.62,cy+Ra*.86);p.moveTo(xe+4,dB);p.lineTo(xr-Ra-14,dB)}))}}
  else if(g.b==='pickup'){const cx=g.dkX-20;door(P2(p=>{p.moveTo(cx-120,g.b1);p.quadraticCurveTo(cx-90,H*.4,cx-170,dB);p.lineTo(xe,dB)}));door(P2(p=>{p.moveTo(cx+36,g.dkY+40);p.lineTo(cx+36,gc)}))}
  const hy=H*(g.b==='mpv'||g.b==='van'?.50:g.b==='sport'?.60:.575),han=x=>{const y=hy+(x-xf)/g.WB*H*.02;if(g.ev&&g.Y>2018){c.fillStyle='#0000004d';c.fill(round([[x-88,y-13,12],[x-88,y+13,12],[x+88,y+15,12],[x+88,y-11,12]]));line(round([[x-88,y-13,12],[x-88,y+13,12],[x+88,y+15,12],[x+88,y-11,12]]),4,lite?'#0005':'#fff3');return}c.fillStyle='#00000059';c.beginPath();c.ellipse(x,y-6,70,22,0,0,7);c.fill();const q=round([[x-92,y-9,9],[x-92,y+13,9],[x+92,y+17,9],[x+92,y-5,9]]);c.fillStyle=chromeH?sh([0,y+16],[0,y-10],[0,'#fff'],[.5,'#8d979b'],[1,'#d5dadc']):sh([0,y+16],[0,y-10],[0,lite?'#fff':'#ffffff88'],[1,'#00000066']);if(!chromeH){c.save();c.fillStyle=PL[1];c.fill(q);c.restore();c.globalAlpha=.75;c.fillStyle=sh([0,y+16],[0,y-10],[0,'#ffffffaa'],[.45,'#ffffff22'],[1,'#00000088'])}c.fill(q);c.globalAlpha=1},chromeH=r(6)>.62;
  if(g.b!=='sport'){const d1=g.t.st<2?xf+g.WB*.55:Bx-190;han(d1);if(g.t.st>=2&&g.b!=='micro')han(g.b==='pickup'?g.dkX-330:g.b==='mpv'||g.b==='van'?Bx+170:(g.Cx||xr)-85)}
  c.strokeStyle='#0000003d';c.lineWidth=4;if(!['pickup','truck'].includes(g.b)){const fx=g.ev?xf-Ra*.1:xr+Ra*.5,fy=g.ev?H*.60:H*.585;c.stroke(round([[fx,fy-55,26],[fx,fy+55,26],[fx+130,fy+55,26],[fx+130,fy-55,26]]))}}
 /* 6. 車燈 */
 {const y=g.hf*(g.b==='box'?.86:g.b==='sport'?.94:.885),slim=mix(1,.52,S(2008,2021,g.Y)),len=(g.b==='box'?70:g.b==='van'||g.b==='truck'?230:g.b==='sport'?430:350+r(0)*110)*(g.ev?.92:1),hh=H*.058*slim+16;c.save();c.clip(body);
  const q=g.b==='box'?round([[-30,y-95,8],[-30,y+75,8],[92,y+80,24],[92,y-95,24]]):round([[-30,y-hh*1.15,8],[-30,y+hh*.55,8],[150,y+hh*1.0,40],[len+36,y+hh*(1.5+r(2)*.6),26],[len-40,y+hh*.55,40],[170,y-hh*1.05,50]]);c.fillStyle=sh([0,y+hh*1.6],[0,y-hh],[0,'#59676c'],[.35,'#1c2427'],[1,'#0c1011']);c.fill(q);line(q,7,'#050708');c.save();c.clip(q);c.strokeStyle='#f6fbff';c.shadowColor='#dff1ff';c.shadowBlur=(o.w||900)/70;c.lineWidth=13;c.beginPath();if(r(4)>.5){c.moveTo(-20,y-hh*.45);c.lineTo(130,y+hh*.5);c.lineTo(len+10,y+hh*1.32)}else{c.moveTo(len+4,y+hh*1.45);c.lineTo(130,y+hh*.74);c.lineTo(20,y-hh*.7);c.lineTo(150,y-hh*.8)}c.stroke();c.shadowBlur=0;c.fillStyle='#cfdde3cc';if(g.Y<2016)for(const k of[.3,.55]){const ex=40+len*k,ey=y+hh*(.12+k*.7),er=30*slim+9;const lg=c.createRadialGradient(ex-er*.2,ey+er*.3,1,ex,ey,er);lg.addColorStop(0,'#f2f8fa');lg.addColorStop(.45,'#8a9aa1');lg.addColorStop(.8,'#2b3539');lg.addColorStop(1,'#a9b6bb');c.fillStyle=lg;c.beginPath();c.arc(ex,ey,er,0,7);c.fill()}c.restore();
  const ty=(g.b==='box'?H*.55:g.b==='truck'?gc+150:['sedan','coupe','conv','sport'].includes(g.b)?g.tlY-H*.075:['fast','suvc'].includes(g.b)?g.tlY-H*.07:g.b==='van'||g.b==='mpv'?H*.52:g.b==='pickup'?g.tlY-H*.13:H*.60),tall=(g.b==='van'||g.b==='pickup'||g.b==='box')?H*.10:g.b==='truck'?46:H*.042*mix(1.15,.62,g.mod)+10,tl=g.b==='box'||g.b==='pickup'?62:g.b==='van'?80:g.b==='truck'?70:300+r(5)*120,t=round([[L+40,ty+tall*1.1,8],[L+40,ty-tall*1.05,8],[L-tl*.45,ty-tall*.75,40],[L-tl,ty+tall*(.2+r(7)*.5),30],[L-tl*.5,ty+tall*1.0,50]]);
  c.fillStyle=sh([0,ty+tall],[0,ty-tall],[0,'#e2343a'],[.4,'#a20d16'],[1,'#4d050a']);c.fill(t);c.save();c.clip(t);c.strokeStyle='#ff7a70';c.lineWidth=11;c.beginPath();c.moveTo(L+20,ty+tall*.15);c.lineTo(L-tl*.8,ty+tall*.28);c.stroke();c.fillStyle='#ffffff40';c.fillRect(L-tl,ty+tall*.55,tl+60,10);c.restore();line(t,6,'#1a0204');c.restore()}
 /* 7. 後照鏡、車頂架、天線 */
 if(g.b!=='truck'){const mx=glass(g)[0][0]+(g.b==='conv'?-40:-6),my=(g.b==='conv'?g.cwY:glass(g)[0][1])+20,k=g.b==='sport'?.85:g.b==='van'||g.b==='box'||g.b==='pickup'?1.25:1,q=round([[mx-26,my-10,14],[mx-40*k,my+70*k,34],[mx+26*k,my+104*k,40],[mx+142*k,my+92*k,34],[mx+150*k,my+18*k,34],[mx+60,my-4,20]]);c.fillStyle=PL[1];c.fill(q);c.fillStyle=sh([0,my+100*k],[0,my],[0,'#ffffffb0'],[.35,'#ffffff20'],[.62,'#00000050'],[.63,'#0a0c0de6'],[1,'#050607']);c.fill(q);line(q,4,'#0009')}
 if(['suv','wagon','box'].includes(g.b)&&r(3)>.35||g.b==='mpv'&&r(3)>.7){const y=H+(g.b==='box'?10:4);const p=P2(p=>{p.moveTo(g.wtX+150,y-34);p.quadraticCurveTo(g.wtX+210,y+18,g.wtX+330,y+20);p.lineTo(g.reX-260,y+(g.b==='box'?18:8));p.quadraticCurveTo(g.reX-160,y,g.reX-120,y-44)});line(p,26,'#0a0c0d');c.translate(0,5);line(p,9,'#7f898d');c.translate(0,-5)}
 else if(g.Y>2008&&!['conv','sport','truck','pickup','van','box'].includes(g.b)){c.fillStyle='#0d1011';c.fill(round([[g.reX-210,g.reY+18,4],[g.reX-120,g.reY+62,14],[g.reX-104,g.reY+6,4]]))}
 I();
 /* 8. 輪子 */
 const wheel=x=>{const px=X(x),py=Yy(cy),q=s;c.save();c.translate(px,py);c.scale(q,q);const G=(r0,r1,...st)=>{const k=c.createRadialGradient(0,0,r0,0,0,r1);st.forEach(([p,z])=>k.addColorStop(p,z));return k},disc=(r,f)=>{c.beginPath();c.arc(0,0,r,0,7);c.fillStyle=f;c.fill()};
  c.save();c.beginPath();c.arc(0,-4,Ra,Math.PI,0);c.lineTo(Ra,cy-gc-6);c.lineTo(-Ra,cy-gc-6);c.fillStyle='#060809';c.fill();c.restore();
  const Rr=R*mix(.68,.755,g.mod)*(g.b==='box'||g.b==='pickup'?.94:1);disc(R,G(Rr,R,[0,'#0b0d0e'],[.18,'#23282a'],[.5,'#15191a'],[.86,'#1d2123'],[1,'#090b0c']));c.strokeStyle='#ffffff12';c.lineWidth=5;c.beginPath();c.arc(0,0,(R+Rr)/2,0,7);c.stroke();c.strokeStyle='#ffffff1c';c.lineWidth=6;c.beginPath();c.arc(0,0,R-9,-2.5,-.7);c.stroke();
  disc(Rr,'#0a0c0d');const dr=Rr*.66;disc(dr,G(0,dr,[0,'#4a5154'],[.5,'#7b8488'],[.8,'#5c6467'],[1,'#3a4144']));c.fillStyle=met>.5||r(1)<.8?'#24292b':'#8f1218';c.save();c.rotate(-.5);c.beginPath();c.arc(0,0,dr*1.02,-.62,.62);c.arc(0,0,dr*.62,.62,-.62,true);c.fill();c.restore();
  const dark=r(5)>.78,hi=dark?'#8b9498':'#fbfcfc',md=dark?'#3b4245':'#b9c1c5',dk=dark?'#15181a':'#5d676b',aero=g.ev&&r(0)>.35,type=aero?3:g.Y<2010&&r(2)<.5?0:1+(g.h>>>9)%2,n=[7,5,10,10][type];
  if(aero){disc(Rr*.93,G(0,Rr,[0,md],[.7,dark?'#24292b':'#8d979b'],[1,dk]));for(let i=0;i<n;i++){c.save();c.rotate(i*2*Math.PI/n);c.beginPath();c.moveTo(Rr*.34,-Rr*.03);c.quadraticCurveTo(Rr*.62,-Rr*.13,Rr*.89,-Rr*.10);c.lineTo(Rr*.87,Rr*.09);c.quadraticCurveTo(Rr*.6,Rr*.05,Rr*.34,-Rr*.03);c.fillStyle='#0b0d0e';c.fill();c.strokeStyle='#ffffff40';c.lineWidth=4;c.stroke();c.restore()}}
  else for(let i=0;i<n;i++){const an=i*2*Math.PI/n-Math.PI/2;c.save();c.rotate(an);const w=[.17,.10,.075][type]*Rr,sp=type===1?[-.13,.13]:[0];for(const o2 of sp){c.save();c.rotate(o2);const up=-Math.cos(an+o2+Math.PI/2+.4),k=c.createLinearGradient(0,-w,0,w);const A=up>0?[hi,md,dk]:[md,md,dk];k.addColorStop(0,A[0]);k.addColorStop(.5,A[1]);k.addColorStop(.52,A[2]);k.addColorStop(1,up<-.3?md:dk);c.beginPath();c.moveTo(Rr*.12,-w*1.15);c.quadraticCurveTo(Rr*.45,-w*.62,Rr*.94,-w*(type===0?1.25:1));c.lineTo(Rr*.94,w*(type===0?1.25:1));c.quadraticCurveTo(Rr*.45,w*.62,Rr*.12,w*1.15);c.closePath();c.fillStyle=k;c.fill();c.strokeStyle='#0008';c.lineWidth=3;c.stroke();c.restore()}c.restore()}
  c.lineWidth=Rr*.075;const lp=c.createLinearGradient(0,-Rr,0,Rr);[[0,hi],[.35,md],[.6,dk],[.85,md],[1,hi]].forEach(([p,z])=>lp.addColorStop(p,z));c.strokeStyle=lp;c.beginPath();c.arc(0,0,Rr*.945,0,7);c.stroke();c.strokeStyle='#000a';c.lineWidth=4;c.beginPath();c.arc(0,0,Rr*.905,0,7);c.stroke();disc(Rr*.17,sh([0,-Rr*.17],[0,Rr*.17],[0,hi],[1,dk]));disc(Rr*.115,sh([0,-Rr*.1],[0,Rr*.1],[0,'#30373a'],[1,'#0d1011']));
  c.restore()};
 c.globalCompositeOperation='destination-over';for(const x of[xf,xr]){c.beginPath();c.arc(X(x),Yy(cy+4),Ra*s*1.01,0,7);c.fillStyle='#050708';c.fill()}c.globalCompositeOperation='source-over';c.save();c.beginPath();c.rect(0,Yy(gc*.9),W,HH);c.globalCompositeOperation='destination-over';c.fillStyle='#07090a';c.fillRect(X(xf),Yy(gc+60),(xr-xf)*s,(60+gc*.2)*s);c.restore();wheel(xf);wheel(xr);
 /* 9. 影子與倒影 */
 const y0=Yy(0);if(o.ref){const m=mk();m.width=W;m.height=HH;const q=m.getContext('2d');q.translate(0,2*y0-4*s);q.scale(1,-1);q.drawImage(cv,0,0);q.setTransform(1,0,0,1,0,0);q.globalCompositeOperation='destination-in';const k=q.createLinearGradient(0,y0,0,HH);k.addColorStop(0,'rgba(0,0,0,.34)');k.addColorStop(.75,'rgba(0,0,0,.05)');k.addColorStop(1,'rgba(0,0,0,0)');q.fillStyle=k;q.fillRect(0,0,W,HH);q.globalCompositeOperation='source-over';c.globalCompositeOperation='destination-over';c.drawImage(m,0,0);c.globalCompositeOperation='source-over'}
 c.globalCompositeOperation='destination-over';c.save();c.translate(X(L/2),y0+3*s);c.scale(1,o.ref?.05:.028);const sg=c.createRadialGradient(0,0,0,0,0,L*.52*s);sg.addColorStop(0,`rgba(0,0,0,${o.ref?.85:.5})`);sg.addColorStop(.72,`rgba(0,0,0,${o.ref?.7:.36})`);sg.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=sg;c.beginPath();c.arc(0,0,L*.52*s,0,7);c.fill();c.restore();c.globalCompositeOperation='source-over';
 cv._base=y0/HH;return cv}
return{N,T,P,pal,draw}})();
/* 同一個檔案也當背景執行緒用：收到車款就畫好傳回去 */
if(typeof document==='undefined'){let ok=0;try{ok=!!new OffscreenCanvas(8,8).getContext('2d')&&typeof Path2D==='function'?1:0}catch{}postMessage({ready:ok});onmessage=e=>{const{id,v,p,w,ref}=e.data;let b=null;try{b=CARS.draw(v,p,{w,ref}).transferToImageBitmap()}catch{}postMessage({id,b},b?[b]:[])}}
