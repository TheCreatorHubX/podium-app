// The ready-made scene. It is also the quality bar shown to the model that writes new ones.
export const EXAMPLE = {
  line: 'Most speakers lose the room in the first ten seconds',
  secs: 7.2,
  code: `
const seats=[];
for(let r=0;r<13;r++)for(let c=0;c<15;c++)seats.push({r,c,off:1.5+rand(r*31+c*7)*2.7,wave:Math.hypot(c-7,(12-r)*.9)});
const cam=t=>easeInOut(prog(t,0,4.6));
function place(r,c,t){
  const z=1.25+(12-r)*.42-cam(t)*.55+.02*Math.sin(t*.8), k=1/Math.max(.35,z), sway=Math.sin(t*.5)*22;
  return {x:W/2+((c-7)*168+sway)*k, y:1010+(690)*k, s:78*k, k};
}
function draw(ctx,t){
  const dark=prog(t,1.5,4.3), win=easeOut(prog(t,4.75,5.7)), back=t-4.75;
  bg(ctx,mix(mix('#8A0A08','#2A0405',dark),'#8A0A08',win),'#120102',W/2,820,1250);
  // stage light above the hall
  ctx.save();ctx.globalCompositeOperation='lighter';
  const beam=(1-dark)*.5+win*.75, g=ctx.createLinearGradient(0,880,0,1850);
  g.addColorStop(0,rgba('#FCB040',0));g.addColorStop(.3,rgba('#FCB040',.26*beam));g.addColorStop(1,rgba('#FCB040',0));
  ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(W/2-50,900);ctx.lineTo(W/2+50,900);ctx.lineTo(W/2+760,1900);ctx.lineTo(W/2-760,1900);ctx.fill();ctx.restore();
  for(const s of seats){
    const p=place(s.r,s.c,t); if(p.x<-140||p.x>W+140)continue;
    const inn=easeOut(prog(t,s.r*.045,s.r*.045+.55)), relit=easeOut(prog(back,s.wave*.055,s.wave*.055+.4));
    let on=1-easeInOut(prog(t,s.off,s.off+.28)); 
    if(t>s.off-.12&&t<s.off+.1)on*=.45+.55*rand(Math.floor(t*30)+s.c*13+s.r);
    on=Math.max(on,relit);
    const pop=1+.35*Math.sin(Math.PI*prog(back,s.wave*.055,s.wave*.055+.45)), w=p.s*pop, y=p.y+(1-inn)*160;
    ctx.globalAlpha=inn*clamp((12.6-s.r)*.02+.35+s.r*.055);
    const col=mix('#3B0A0B','#FCB040',on);
    ctx.fillStyle=mix('#240506','#B4560F',on);ctx.beginPath();ctx.roundRect(w*-.62+p.x,y+w*.12,w*1.24,w*.78,w*.2);ctx.fill();
    ctx.fillStyle=col;ctx.beginPath();ctx.roundRect(p.x-w*.5,y-w*.62,w,w*1.05,[w*.42,w*.42,w*.14,w*.14]);ctx.fill();
    ctx.fillStyle=rgba('#FFF4E6',.5*on);ctx.beginPath();ctx.roundRect(p.x-w*.3,y-w*.5,w*.6,w*.1,w*.05);ctx.fill();
    ctx.globalAlpha=1; if(on>.05)glow(ctx,p.x,y-w*.1,w*1.7,'#FF9A1F',.16*on*inn);
  }
  // shock ring when the room comes back
  if(back>0&&back<1.1){const q=easeOut(back/1.1);ctx.save();ctx.strokeStyle=rgba('#FFD84A',(1-q)*.9);ctx.lineWidth=26*(1-q)+2;ctx.beginPath();ctx.ellipse(W/2,1560,1150*q,520*q,0,0,7);ctx.stroke();ctx.restore()}
  // the count
  const n=Math.min(10,Math.floor(prog(t,1.3,4.25)*10.001)), beat=prog(t,1.3,4.25)*10%1, show=easeOut(prog(t,1.15,1.6))*(1-easeIn(prog(t,4.5,4.8)));
  words(ctx,'Most speakers lose the room',{y:470,size:128,t,start:.15,out:1.15,gold:['lose']});
  if(show>0){ctx.save();ctx.translate(W/2,590);const z=(1+.1*Math.pow(1-(n<10?beat:prog(t,4.25,4.5)),3))*lerp(.7,1,show);ctx.scale(z,z);ctx.globalAlpha=show;ctx.textAlign='center';ctx.textBaseline='middle';
    ctx.font='600 480px Clash';ctx.fillStyle=mix('#FCB040','#FF5A2A',dark);ctx.fillText(String(n),0,0);ctx.font='700 50px Mont';ctx.fillStyle='#FFF4E6';ctx.fillText(n===1?'second':'seconds',0,280);ctx.restore()}
  words(ctx,'Win them first',{y:560,size:190,max:880,t,start:4.8,stagger:.14,gold:['first']});
  const sp=easeOut(prog(t,4.8,6.4)); if(sp>0)star(ctx,lerp(-260,120,sp),lerp(1700,1730,sp),190,t*.9);
}`,
}
