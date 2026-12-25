// Drawing helpers handed to every animated scene. Plain JavaScript on purpose: scenes are JavaScript text
// written for one line of speech, and they call these by name (the list is described in brief.ts).
export const W=1080,H=1920;
export const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
export const lerp=(a,b,p)=>a+(b-a)*p;
export const prog=(t,a,b)=>clamp((t-a)/(b-a));
export const easeOut=p=>1-Math.pow(1-clamp(p),4);
export const easeIn=p=>Math.pow(clamp(p),3);
export const easeInOut=p=>{p=clamp(p);return p<.5?8*p*p*p*p:1-Math.pow(-2*p+2,4)/2};
export const rand=i=>{const s=Math.sin(i*127.1+311.7)*43758.5453;return s-Math.floor(s)};
export const rgb=h=>h[0]==='#'?(h.length<7?[1,2,3].map(i=>parseInt(h[i]+h[i],16)):[1,3,5].map(i=>parseInt(h.slice(i,i+2),16))):h.match(/[\d.]+/g).slice(0,3).map(Number);
export const mix=(a,b,p)=>{const x=rgb(a),y=rgb(b);p=clamp(p);return `rgb(${x.map((v,i)=>Math.round(lerp(v,y[i],p))).join(',')})`};
export const rgba=(h,a)=>`rgba(${rgb(h).join(',')},${clamp(a)})`;
export function bg(ctx,inner='#6B0000',outer='#1C0203',x=W/2,y=H*.4,r=H*.75){const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,inner);g.addColorStop(1,outer);ctx.fillStyle=g;ctx.fillRect(-W,-H,W*3,H*3)}
export function glow(ctx,x,y,r,color='#FCB040',a=.5){if(a<=0||r<=0)return;ctx.save();ctx.globalCompositeOperation='lighter';const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,rgba(color,a));g.addColorStop(.4,rgba(color,a*.35));g.addColorStop(1,rgba(color,0));ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2);ctx.restore()}
export function star(ctx,x,y,r,rot=0,width=r*.26,color){ctx.save();ctx.translate(x,y);ctx.rotate(rot);ctx.beginPath();for(let i=0;i<10;i++){const q=i%2?r*.47:r,a=i*Math.PI/5-Math.PI/2;ctx.lineTo(Math.cos(a)*q,Math.sin(a)*q)}ctx.closePath();ctx.lineJoin='round';ctx.lineWidth=width;if(color)ctx.strokeStyle=color;else{const g=ctx.createLinearGradient(-r,-r,r,r);g.addColorStop(0,'#FFD84A');g.addColorStop(.5,'#FF9A1F');g.addColorStop(1,'#E8371A');ctx.strokeStyle=g}ctx.stroke();ctx.restore()}
// Words rise in one by one. Wraps and shrinks to fit. y is the middle of the block. gold: words to colour gold.
export function words(ctx,text,o={}){
  const {x=W/2,y=600,size=110,max=920,t=1e3,start=0,stagger=.09,out=1e9,color='#FFF4E6',gold=[],font='Clash',weight=600,lead=1.04}=o;
  const list=String(text).split(/\s+/).filter(Boolean),clean=s=>s.toLowerCase().replace(/[^\p{L}\p{N}]/gu,''),hot=gold.map(clean);
  let s=size;ctx.save();ctx.textAlign='left';ctx.textBaseline='middle';
  const set=()=>ctx.font=`${weight} ${s}px ${font}`;set();
  const wide=Math.max(...list.map(w=>ctx.measureText(w).width));if(wide>max){s*=max/wide;set()}
  const sp=ctx.measureText(' ').width,lines=[[]];let run=0;
  list.forEach((w,i)=>{const m=ctx.measureText(w).width;if(run&&run+sp+m>max){lines.push([]);run=0}lines.at(-1).push({w,m,i});run+=(run?sp:0)+m});
  lines.forEach((l,n)=>{let cx=x-(l.reduce((a,b)=>a+b.m,0)+sp*(l.length-1))/2;const cy=y+(n-(lines.length-1)/2)*s*lead;
    for(const {w,m,i} of l){const p=easeOut((t-start-i*stagger)/.5),q=easeIn((t-out-i*.03)/.3);if(p>0&&q<1){ctx.globalAlpha=p*(1-q);ctx.fillStyle=hot.includes(clean(w))?'#FCB040':color;ctx.fillText(w,cx,cy+(1-p)*s*.45-q*s*.4)}cx+=m+sp}});
  ctx.restore();return lines.length*s*lead;
}
