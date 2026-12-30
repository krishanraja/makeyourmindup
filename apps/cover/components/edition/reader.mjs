import {makeRenderer} from './curl.mjs'

// One isolated instance per mounted edition. The HTML copy, hit map and the
// printed textures all come from the same plan. No raw feed HTML is mounted.
export function mountReader(root,issue,pageRules,actions) {
const life=new AbortController()
const {signal}=life
const pictures=issue.pictures
const $=name=>root.querySelector('[data-print="'+name+'"]')
const keyOf=id=>issue.stories[id-1]
const type=getComputedStyle(root)
const bodyFace=type.fontFamily
const posterFace=getComputedStyle($('measure')).fontFamily
const listen=(target,name,fn,opts={})=>target?.addEventListener(name,fn,{...opts,signal})
let hintTimer,observer,hidden=false
const motion=matchMedia('(prefers-reduced-motion:reduce)')
// The ink and the accessible reading order are made from the same page plan.
// All units are CSS pixels until the last paint.

const reader = $('reader'), leaf = $('leaf'), turn = $('turn'), copy = $('copy');
const ink = '#0c1512', butter = '#ffd84d', cream = '#f4efe4';
const stocks = [butter, '#ff6a4d', '#b7a6ff', '#7ef0c0', butter, cream, '#acefbb'];
const names = ['Cover', ...[0,1,2].map(i=>issue.stories[i]?.name), 'Brain Food','AI headlines', 'Your saves'];
const photos = issue.stories.map(s=>s.photo);
const trip = issue.stories.map(s=>s.short);
const short = issue.stories.map(s=>s.kind==='feature'?'Substack':s.sourceName);
const art = {};
const probe = document.createElement('canvas').getContext('2d');
const clamp = (n,lo,hi)=> Math.max(lo, Math.min(hi,n));
const fmt = n => String(n).padStart(2,'0');
const slab = (size,weight=480) => weight+' '+size+'px '+bodyFace;
const big = size => '400 '+size+'px '+posterFace;
function width(str,font) {
  probe.font=font;
  return probe.measureText(str).width;
}
function wrap(str,max,font) {
  probe.font=font;
  const lines=[];
  let row='';
  for (let word of str.split(/\s+/u)) {
    if (probe.measureText(row+(row?' ':'')+word).width>max && row) {
      lines.push(row); row='';
    }
    if(probe.measureText(word).width>max){
      const letters=typeof Intl.Segmenter==='function'?
        [...new Intl.Segmenter().segment(word)].map(s=>s.segment):Array.from(word);
      let part='';
      for(const letter of letters){
        if(part&&probe.measureText(part+letter).width>max){lines.push(part);part='';}
        part+=letter;
      }
      word=part;
    }
    row+=(row?' ':'')+word;
  }
  // Avoid a lone short word at the foot of the column.
  if(row && lines.length && !row.includes(' ')){
    const end=lines.at(-1).split(' ');
    const pair=end.at(-1)+' '+row;
    if(end.length>2 && probe.measureText(pair).width<=max){
      row=pair;end.pop();lines[lines.length-1]=end.join(' ');
    }
  }
  if(row)lines.push(row);
  return lines;
}
function bill(lines,w) {
  probe.textBaseline='alphabetic';probe.font=big(100);
  let total=0;
  const gap=w*.032;
  const runs=lines.map((line,i)=>{
    const str=line.toUpperCase();
    const m=probe.measureText(str), scale=w/(m.actualBoundingBoxLeft+m.actualBoundingBoxRight||m.width||1);
    const h=(m.actualBoundingBoxAscent+m.actualBoundingBoxDescent || 89)*scale;
    const item={str,scale,x:m.actualBoundingBoxLeft*scale,y:total+m.actualBoundingBoxAscent*scale};
    total+=h+(i===lines.length-1?0:gap);
    return item;
  });
  return {lines,runs,total};
}
function makePage(id){
  return {id, paper:stocks[id],ops:[],hits:[],text:[],name:names[id],offset:0};
}
function rect(p,x,y,w,h,color=ink){p.ops.push(['rect',x,y,w,h,color]);}
function line(p,x,y,w){rect(p,x,Math.round(y),w,Math.max(2,Math.round(2.6*unit)));}
function text(p,s,x,y,font,align='left',color=ink,max=Infinity){
  p.ops.push(['text',s,x,y,font,align,color,max]);
}
function title(p,b,x,y,h=b.total) {
  p.ops.push(['bill',b,x,y,h]); p.text.push(['h1', b.lines.join(' ')]);
}
function paragraph(p,lines,x,y,size,lh,weight=480) {
  lines.forEach((s,i)=>text(p,s,x,y+(i+.49)*lh,slab(size,weight)));
  p.text.push(['p', lines.join(' ')]);
}
function photo(p,key,x,y,w,h,fit=false,fx=.5,fy=.5) {
  if(w>0&&h>0) p.ops.push(['photo',key,x,y,w,h,fit,fx,fy]);
}
function hit(p,label,action,x,y,w,h,desc='') {p.hits.push({label,action,x,y,w,h,desc});}
function arrow(p,x,y,dir,len=25) {p.ops.push(['arrow',x,y,dir,len]);}
function underline(p,s,x,y,font,align='left') {
  text(p,s,x,y,font,align);
  let w=width(s,font);
  rect(p,align==='right'?x-w:x,y+parseFloat(font.split(' ')[1])*.62,w,1.6);
  return w;
}
let W,H,D,unit,rem,insetTop,bottom,left,right,pad,head,foot,wide,bodyY,bodyEnd,room,measure,small,zoom;
let pages=[],current=0,seen=false;
const canvases=new Map();
function placeHeader(p) {
  const y=insetTop+(head-insetTop)/2;
  const more=issue.part+1<issue.parts;
  const label=p.id===4?(more?'More stories':'List view'):'Brain Food';
  const font=slab(Math.min(17,small),670);
  const button=Math.ceil(width(label,font));
  const toggle=!motion.matches&&p.ops.some(moves);
  const brandX=left+36;
  const logoW=Math.min(measure-button-36-(motion.matches?22:60),252*unit,measure*.655);
  if(toggle){
    const cx=W-right-button-32;
    p.ops.push(['toggle',cx,y]);
    hit(p,'Picture motion','motion',cx-22,insetTop,44,head-insetTop);
  }
  for(const j of [-1,0,1])rect(p,left,y+6*j-1,19,2);
  hit(p,'Contents','menu',left-8,insetTop,44,head-insetTop);
  p.ops.push(['mark',brandX,y,logoW]);
  if(p.id!==0&&logoW>=44)hit(p,'Back to cover','cover',brandX,insetTop,logoW,head-insetTop);
  underline(p,label,W-right,y,font,'right');
  hit(p,label,p.id===4?(more?'more':'/?view=list'):'food',W-right-button-10,insetTop,button+right+10,head-insetTop);
  line(p,left,head,measure);
}
function placeFooter(p,i,count) {
  const y=foot+(H-bottom-foot)/2;
  const last=i===count-1;
  line(p,left,foot,measure);
  const f=slab(Math.min(small,16),620), num=fmt(i+1)+'  /  '+fmt(count);
  const mid=(W+left-right)/2;
  if(i===0){
    text(p,num,left,y,f,'left',ink,measure*.24);
    const label=matchMedia('(pointer:fine)').matches?'Drag left':'Swipe left';
    const w=width(label,f);
    arrow(p,mid-w/2-4*unit,y,-1,22*unit);
    text(p,label,mid+14*unit,y,f,'center');
    hit(p,'Start reading','next',mid-w/2-38*unit,foot,w+56*unit,H-foot);
  }else{
    arrow(p,left+16*unit,y,-1,30*unit);
    hit(p,'Previous page','prev',0,foot,left+50*unit,H-foot);
    const continued=p.id===pages[i+1]?.id;
    const save=keyOf(p.id)?.save;
    if(save){
      const on=actions.kept(save);
      const fl=slab(Math.min(small,16),640);
      const label=on?'Saved':'Save';
      const x=W-right-62*unit;
      const space=x-(left+50*unit);
      const sw=Math.min(space*.47,Math.max(54,width(label,fl)+21));
      const start=x-sw;
      text(p,continued?'More  '+num:num,(start+left+50*unit)/2,y,fl,'center',ink,space-sw-8);
      const tw=width(label,fl);
      text(p,label,start+sw*.5,y,fl,'center',ink,sw-4);
      rect(p,start+(sw-tw)*.5,y+10,tw,1.4);
      hit(p,label,'save',start,foot,sw,H-foot);
    }else text(p,continued?'Read on   '+num:num,mid,y,continued?slab(Math.min(16,small),620):f,'center');
  }
  if(!last) {
    arrow(p,W-right-(wide?Math.max(39,28*unit):28*unit),y,1,30*unit);
    hit(p,'Next page','next',W-right-62*unit,foot,right+62*unit,H-foot);
  }else{
    let len=underline(p,'Cover',W-right,y,f,'right');
    hit(p,'Back to cover','cover',W-right-len-10,foot,right+len+10,H-foot);
  }
}
function montage(p,x,y,w,h){
  const gap=Math.max(2,unit*3);
  for(let i=0;i<photos.length;i++){
    const cw=(w-gap*(photos.length-1))/photos.length, ch=h;
    const px=x+i*(cw+gap),py=y;
    const band=clamp(small*2,25,Math.max(25,ch*.4));
    const show=ch>=72 && cw>=76;
    const base=py+ch-(show?band:0);
    photo(p,photos[i],px,py,cw,ch-(show?band:0),false,[.47,.5,.58][i]);
    if(show){
      rect(p,px,base,cw,band,stocks[i+1]);
      text(p,trip[i],px+cw/2,base+band/2,slab(Math.min(small,Math.max(14,cw/6.6)),680),'center',ink,cw-7);
    }
    hit(p,names[i+1],i+1,px,py,cw,ch);
  }
}
function coverPage(){
  const p=makePage(0);
  const date=new Date(issue.date+'T00:00:00Z').toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'});
  const edition=issue.part?'Part '+(issue.part+1)+' of '+issue.parts:'The edition';
  p.text.push(['p',edition+', '+date]);
  let y=bodyY;
  const m=measure;
  const col=wide?Math.floor(m*.51):m;
  const eyebrow=slab(small,630), dateFont=slab(small);
  const bh=clamp(room*.066,small*1.55,49*unit);
  text(p,edition,left,y+bh*.45,eyebrow);
  const roomForDate=col-width(edition,eyebrow)-10;
  text(p,roomForDate>width(date,dateFont)?date:issue.date.split('-').reverse().join('.'),left+col,y+bh*.45,dateFont,'right',ink,roomForDate);
  y+=bh+clamp(room*.015,4,12);
  const gap=clamp(room*.026,7,24*unit);
  const deckWidth=wide?m-col-pad:col;
  const deckRoom=wide?room-3*gap-56:bodyEnd-y-3.4*gap-112;
  let size=clamp(deckWidth*.064,17,26)*zoom,lh,lines;
  do{
    lh=size*1.16;
    lines=wrap(issue.tagline,deckWidth,slab(size));
    if(lines.length*lh<=deckRoom || size<=17)break;
    size-=.5;
  }while(true);
  const remaining=bodyEnd-y-(wide?gap:gap*3.4+lines.length*lh);
  const choose=target=>{
    const words=issue.headline.join(' ').split(' ');
    if(target<col*.78){
      const count=Math.min(words.length,target<col*.47?2:3);
      return Array.from({length:count},(_,i)=>words.slice(
        Math.floor(i*words.length/count),Math.floor((i+1)*words.length/count)
      ).join(' '));
    }
    return issue.headline;
  };
  const b=bill(choose(wide?remaining:remaining*.80),col);
  if(wide){
    const rh=room-(y-bodyY)-gap;
    const h=Math.min(b.total,rh);
    title(p,b,left,y,h);
    const x=left+col+pad, w=m-col-pad;
    const d=lines.length*lh;
    paragraph(p,lines,x,bodyY+gap,size,lh);
    montage(p,x,bodyY+gap*2+d,w,room-d-gap*3);
  }else{
    const caption=lines.length*lh;
    let available=bodyEnd-y-gap*3.4-caption;
    const h=Math.min(b.total,available-52,Math.max(available*.73,available-145*unit));
    title(p,b,left,y,h);
    y+=h+gap;
    paragraph(p,lines,left,y,size,lh);
    y+=caption+gap*1.3;
    montage(p,left,y,m,bodyEnd-y-gap*1.1);
  }
  return p;
}
function badge(p,label,x,y,w) {
  const height=Math.min(37*unit,small*2.05);
  const font=slab(small,660),len=width(label,font)+pad*1.42;
  rect(p,x,y-height,Math.min(w,len),height,p.paper);
  text(p,label,x+pad*.68,y-height*.45,font,'left',ink,w-pad);
}
// Number of lines is measured with the fonts that actually loaded. If the
// summary will not fit, take it onto a continuation leaf at the same size.
function storyPages(id) {
  const story=issue.stories[id-1], p=makePage(id), out=[p];
  const key=art[story.visual]?story.visual:story.photo;
  const feature=story.kind==='feature';
  const cap=wide?measure*.48:measure;
  const b=bill(story.headline,cap);
  const gap=clamp(room*.027,9,23*unit);
  const size=clamp((wide?measure-cap-pad:measure)*.053,pageRules.viewport.minBody,22)*zoom;
  const lh=size*1.255;
  const rows=wrap(story.body,wide?measure-cap-pad:measure,slab(size));
  const meta=Math.max(44,small*2.7);
  const metaLine=(pg,x,y,w)=>{
    const font=slab(small,655);
    const name=feature?'Substack':'Full story';
    const len=underline(pg,name,x,y,font);
    arrow(pg,x+len+13,y,-2,12);
    hit(pg,name,story.link,x-5,y-meta/2,len+35,meta,'Opens the full story in a new tab');
    const credit=short[id-1]+' · '+story.date;
    const stamp=!feature&&width(credit,slab(small))<w-len-35?credit:story.date;
    text(pg,stamp,x+w,y,slab(small),'right',ink,Math.max(35,w-len-32));
    pg.text.push(['p',credit]);
  };
  const picture=(pg,x,y,w,h)=>{
    if(pg.offset || !art[key]){
      pg.ops.push(['illustration',story.fallback,x,y,w,h]);
      return;
    }
    const whole=feature&&key!==story.photo;
    pg.text.push(['img',whole?'Cover of '+story.headline.join(' '):story.alt]);
    if(whole){
      photo(pg,key,x,y,w,h,true);
    }else{
      photo(pg,key,x,y,w,h,false,.5,id===1?.6:.47);
      badge(pg,story.name,x,y+h,w);
    }
  };
  let n;
  if(wide){
    const x=left+cap+pad,w=measure-cap-pad;
    const h=Math.min(b.total,room*.53);
    const photoH=room-h-gap*1.55;
    picture(p,left,bodyY+gap,cap,photoH-gap);
    title(p,b,left,bodyEnd-h-gap*.55,h);
    metaLine(p,x,bodyY+meta/2,w);
    n=Math.max(0,Math.min(rows.length,Math.floor((room-meta-gap*.8)/lh)));
    if(rows.length-n===1 && n>2)n--;
    paragraph(p,rows.slice(0,n),x,bodyY+meta+gap*.15,size,lh);
  } else {
    const free=room-meta-gap*2.65;
    const minPic=room*(feature?.22:.18);
    const minBill=Math.min(b.total,room*.31);
    n=Math.min(rows.length,Math.max(0,Math.floor((free-minPic-minBill)/lh)));
    if(n<rows.length||story.separate) n=0;
    const h=Math.min(b.total,Math.max(minBill,free-minPic-n*lh));
    const photoH=free-h-n*lh;
    let y=bodyY;
    if(!feature){
      picture(p,0,y,W,photoH);
      y+=photoH+gap;
    }else{
      y+=gap;
    }
    title(p,b,left,y,h);
    y+=h+gap*.27;
    metaLine(p,left,y+meta/2,measure);
    y+=meta;
    if(n)paragraph(p,rows.slice(0,n),left,y,size,lh);
    if(feature)picture(p,left,y+n*lh+gap*.58,measure,photoH);
  }
  while(n<rows.length){
    const c=makePage(id);
    c.offset=rows.slice(0,n).join(' ').length||.5;
    const w=wide?measure-cap-pad:measure;
    const x=wide?left+cap+pad:left;
    let k=Math.min(rows.length-n,Math.max(1,Math.floor((room-meta-gap*2-(wide?0:room*.16))/lh)));
    if(rows.length-n-k===1 && k>2)k--;
    const imageHeight=room-meta-gap*2-k*lh;
    if(wide)picture(c,left,bodyY+gap,cap,room-gap*2);
    else picture(c,0,bodyY,W,imageHeight);
    let y=wide?bodyY:bodyY+imageHeight;
    c.text.push(['h1',story.name+', continued']);
    metaLine(c,x,y+meta/2,w);
    paragraph(c,rows.slice(n,n+k),x,y+meta+gap*.35,size,lh);
    n+=k;
    out.push(c);
  }
  return out;
}
function backPage() {
  const p=makePage(4);
  const gap=clamp(room*.03,5,26*unit);
  const col=wide?measure*.46:measure;
  const b=bill(['Brain Food'],col);
  const x=wide?left+col+pad:left, w=wide?measure-col-pad:measure;
  const bh=clamp(room*.105,44,65*unit);
  const label=issue.digest.offer;
  let size=clamp(w*.077,20,31)*zoom,lh,rows,rest;
  const consentSize=Math.min(small,18);
  do {
    lh=size*1.1;
    rows=wrap(label,w,slab(size,590));
    rest=rows.length*lh+bh+gap*2+consentSize*2;
    if(rest+gap*2+(wide?0:gap+118)<=room || size<=17)break;
    size-=.5;
  } while(true);
  const h=Math.min(b.total,wide?room*.29:Math.max(30,(room-rest-gap*3)*.27));
  const illustrationHeight=wide?room-h-gap*3:room-rest-gap*3-h;
  const ty=wide?bodyY+(room-rest+gap)/2:bodyEnd-rest;
  p.ops.push(['envelope',left,bodyY+gap,col,illustrationHeight]);
  title(p,b,left,bodyY+2*gap+illustrationHeight,h);
  paragraph(p,rows,x,ty,size,lh,590);
  const buttonY=ty+lh*rows.length+gap;
  rect(p,x,buttonY,w,bh);
  text(p,'Subscribe',x+w/2,buttonY+bh/2,slab(Math.min(20*zoom,bh*.5),760),'center',butter);
  hit(p,'Subscribe','subscribe',x,buttonY,w,bh);
  const consent=issue.digest.consent;
  text(p,consent,x+w/2,buttonY+bh+consentSize*1.25,slab(consentSize),'center',ink,w);
  p.text.push(['p',consent]);
  return p;
}
function compose(){
  const bounds=reader.getBoundingClientRect(), safe=getComputedStyle($('measure'));
  W=Math.round(bounds.width); H=Math.round(bounds.height);
  if(W<1 || H<1) return;
  D=Math.min(3,Math.max(1.5,window.devicePixelRatio||1),Math.sqrt(1980000/(W*H)));
  const pixelW=Math.round(W*D),pixelH=Math.round(H*D);
  for(const c of [leaf,turn]){c.width=pixelW;c.height=pixelH;}
  rem=parseFloat(safe.height);
  zoom=clamp(rem/16,.95,2);
  wide=W/H>1.14;
  unit=clamp(Math.min(wide?W*.58:W,H*.72)/390,.78,1.32);
  small=clamp(16*unit,15,20)*Math.min(zoom,1.32);
  pad=Math.round(19*unit);
  insetTop=parseFloat(safe.paddingTop); bottom=parseFloat(safe.paddingBottom);
  left=Math.max(pad,parseFloat(safe.paddingLeft)+6);
  right=Math.max(pad,parseFloat(safe.paddingRight)+6);
  measure=W-left-right;
  head=insetTop+Math.round(clamp(.078*(H-insetTop-bottom),46,66*unit));
  foot=H-bottom-Math.round(clamp(.077*(H-insetTop-bottom),48,65*unit));
  bodyY=head+3; bodyEnd=foot; room=bodyEnd-bodyY;
  pages=[coverPage()];
  for(let i=0;i<issue.stories.length;i++){
    pages.push(...storyPages(i+1));
    if(i===0 && issue.chart)pages.push(chartPage());
  }
  pages.push(backPage(),savesPage());
  pages.forEach((p,i)=>{placeHeader(p); placeFooter(p,i,pages.length);});
  canvases.clear();
}
function draw(c,op) {
  const [cmd,...args]=op;
  c.fillStyle=ink;
  switch(cmd){
    case 'rect': {
      const [x,y,w,h,color]=args;
      c.fillStyle=color; c.fillRect(x,y,w,h);
      break;
    }
    case 'bill': {
      const [b,x,y,h]=args;
      c.save();
      c.translate(x,y); c.scale(1,h/b.total);
      c.textAlign='left';c.textBaseline='alphabetic';c.font=big(100);
      b.runs.forEach(run=>{
        c.save();c.translate(run.x,run.y);
        c.scale(run.scale,run.scale);
        c.fillText(run.str,0,0);c.restore();
      });
      c.restore();
      break;
    }
    case 'text': {
      const [s,x,y,font,align,color,max]=args;
      c.fillStyle=color;c.font=font;c.textBaseline='middle';c.textAlign=align;
      c.fillText(s,x,y,Math.min(9999,max));break;
    }
    case 'stack':stack(c,...args);break;
    case 'envelope':envelope(c,...args);break;
    case 'illustration':illustration(c,...args);break;
    case 'logo': {
      const [key,x,y,w,h]=args,img=art[key];
      if(!img){
        disc(c,x+w*.5,y+h*.5,w*.43,ink);
        c.fillStyle=cream;c.font=slab(w*.54,700);c.textAlign='center';c.textBaseline='middle';
        c.fillText(issue.chart.rows.find(row=>row.mark===key)?.brand[0]||'',x+w*.5,y+h*.5,w*.65);
        break;
      }
      const ratio=img.naturalWidth/img.naturalHeight;
      const sw=Math.min(w,h*ratio), sh=sw/ratio;
      c.drawImage(img,x+(w-sw)/2,y+(h-sh)/2,sw,sh);
      break;
    }
    case 'photo': {
      const [key,x,y,w,h,fit,fx,fy]=args;
      const img=art[key];
      if(!img){
        illustration(c,issue.stories[photos.indexOf(key)]?.fallback||'music',x,y,w,h);
        break;
      }
      const sw=img.naturalWidth, sh=img.naturalHeight;
      const k=fit?Math.min(w/sw,h/sh):Math.max(w/sw,h/sh);
      c.save();c.beginPath();c.rect(x,y,w,h);c.clip();
      c.drawImage(img,x+(w-k*sw)*fx,y+(h-k*sh)*fy,k*sw,k*sh);
      c.restore();break;
    }
    case 'toggle': {
      const [x,y]=args;
      c.save();c.translate(x,y);
      c.beginPath();c.arc(0,0,9,0,Math.PI*2);
      c.strokeStyle=ink;c.lineWidth=1.35;c.stroke();
      if(paused)polygon(c,[[-2.5,-4.8],[4.5,0],[-2.5,4.8]],ink);
      else{c.fillRect(-3,-4,2,8);c.fillRect(1,-4,2,8);}
      c.restore();break;
    }
    case 'mark': {
      const [x,y,w]=args;
      const h=w*89/798.6947;
      if(art.mark)c.drawImage(art.mark,x,y-h*.5,w,h);
      else draw(c,['text','MAKE YOUR MIND UP',x,y,big(h),'left',ink,w]);
      break;
    }
    case 'arrow': {
      const [x,y,dir,len]=args;
      const z=dir===-2;
      c.save();c.translate(x,y);c.rotate(z?-Math.PI/4:(dir<0?Math.PI:0));
      c.strokeStyle=ink;c.lineWidth=z?1.65:clamp(len/11,2.1,3);
      const a=len/2,k=z?6:a*.59;
      c.beginPath();c.moveTo(-a,0);c.lineTo(a,0);c.moveTo(a-k,-k);c.lineTo(a,0);c.lineTo(a-k,k);
      c.stroke();c.restore();break;
    }
  }
}
let grainTile;
function varnish(c){
  if(!grainTile){
    grainTile=document.createElement('canvas');grainTile.width=grainTile.height=178;
    const g=grainTile.getContext('2d'), noise=g.createImageData(178,178);
    let seed=513;
    for(let i=0;i<noise.data.length;i+=4){
      seed=Math.imul(16807,seed)>>>0;
      const n=seed%256;
      noise.data.set([n,n,n,255],i);
    }
    g.putImageData(noise,0,0);
  }
  c.save();
  let v=c.createLinearGradient(0,0,W,0);
  for(const [offset,colour] of [[0,'#0b0b0640'],[.008,'#15140720'],[.019,'#0b0b060c'],[.041,'#0000'],[.067,'#fffff80c'],[.14,'#fff0'],[.92,'#fff0'],[.99,'#fff9eb0a'],[1,'#17140117']])v.addColorStop(offset,colour);
  c.fillStyle=v;c.fillRect(0,0,W,H);
  c.resetTransform();
  c.globalAlpha=.041;
  c.globalCompositeOperation='soft-light';
  c.fillStyle=c.createPattern(grainTile,'repeat');c.fillRect(0,0,c.canvas.width,c.canvas.height);
  c.restore();
}
function pageCanvas(i) {
  if(canvases.has(i))return canvases.get(i);
  const p=pages[i],canvas=document.createElement('canvas');
  canvas.width=leaf.width;canvas.height=leaf.height;
  const c=canvas.getContext('2d',{alpha:false});
  c.scale(canvas.width/W,canvas.height/H);c.imageSmoothingQuality='high';
  c.fillStyle=p.paper;c.fillRect(0,0,W,H);
  for(const op of p.ops) draw(c,op);
  varnish(c);
  // The incoming sheet must match the first resting frame down to the crop.
  if(!paused&&!motion.matches){
    const initial=initialLight(p);
    if(initial)reflect(c,initial);
  }
  canvases.set(i,canvas);
  return canvas;
}
function semantics(p,focus) {
  const fragment=document.createDocumentFragment();
  for(const [tag,words] of p.text){
    const el=document.createElement(tag==='img'?'span':tag);el.className='mz-sr';
    if(tag==='img'){el.setAttribute('role','img');el.setAttribute('aria-label',words);}
    else el.textContent=words;
    fragment.append(el);
  }
  let focusEl;
  p.hits.slice().sort((a,b)=>a.y-b.y||a.x-b.x).forEach(h=>{
    const external=typeof h.action==='string' && (/^(https:\/\/|\/(?!\/))/.test(h.action));
    const el=document.createElement(external?'a':'button');
    if(external){el.href=h.action;if(h.action!=='/?view=list')el.target='_blank';el.rel='noopener noreferrer';}
    else el.type='button';
    el.setAttribute('aria-label',h.label+(h.desc?', '+h.desc:''));
    if(h.action==='save')el.setAttribute('aria-pressed',String(actions.kept(keyOf(p.id).save)));
    if(h.action==='motion'){
      el.setAttribute('aria-label',paused?'Play picture motion':'Pause picture motion');
      el.title=el.getAttribute('aria-label');
    }
    el.className='mz-hit';el.dataset.action=h.action;
    el.style.cssText='left:'+h.x+'px;top:'+h.y+'px;width:'+h.w+'px;height:'+h.h+'px';
    if(focus===h.action)focusEl=el;
    fragment.append(el);
  });
  copy.replaceChildren(fragment);
  reader.dataset.section=String(p.id);
  reader.dataset.art=p.ops.filter(m=>['stack','photo','logo','envelope','illustration'].includes(m[0])).map(m=>m[0]).join(' ');
  copy.setAttribute('aria-label',p.name+', page '+(current+1)+' of '+pages.length);
  $('status').textContent=p.name+'. Page '+(current+1)+' of '+pages.length+'.';
  if(focus)(focusEl||reader).focus({preventScroll:true});
}

// No sign-up promise, transfer or CTRL call while admission is closed. A
// reader with nothing saved chooses their own first story before continuing.
function savesPage(){
  const p=makePage(6);
  const {ids,href}=actions.carry();
  const n=ids.length, first=issue.stories.findIndex(story=>story.save);
  const enabled=issue.open&&n>0;
  const label=enabled?'Sign up free':n?'Your saves':first>=0?'Choose a story':'All stories';
  const action=enabled?href:n?'/saved':first>=0?first+1:'/?view=list';
  const story=issue.open?
    (n?'Keep stories beside your notes. Ask your AI Brain what connects them.':'Save a story to start building your own AI Brain in CTRL.'):
    (n?'Your saved stories are ready to read again in this browser.':'Press Save on a story you want to come back to. You’ll find it here.');
  const note=enabled?'Share '+n+' saved '+(n===1?'item':'items')+' with CTRL':issue.open?'A free CTRL account is needed.':'Saved in this browser only.';
  const gap=clamp(room*.021,5,19);
  const col=wide?measure*.46:measure, w=wide?measure-col-pad:measure;
  const x=wide?left+col+pad:left;
  const titleBill=bill([issue.open?'Your AI Brain':'Your saves'],col);
  const bh=clamp(.095*room,44,61);
  const noteSize=Math.min(16,small);
  let size=Math.min(w*.07,26)*zoom,rows,rest;
  do{
    size=Math.max(17,size);
    rows=wrap(story,w,slab(size,560));
    rest=rows.length*size*1.16+bh+2*gap+noteSize*1.9;
    if(size===17||rest+(wide?gap*2:gap*4+94)<=room)break;
    size-=.5;
  }while(true);
  const h=Math.min(titleBill.total,wide?room*.27:Math.max(27,(room-rest-gap*4)*.29));
  const imageH=room-h-gap*3-(wide?0:rest);
  const y=wide?bodyY+(room-rest)*.5:bodyEnd-rest;
  p.ops.push(['stack',left,bodyY+gap,col,imageH]);
  title(p,titleBill,left,bodyY+2*gap+imageH,h);
  paragraph(p,rows,x,y,size,size*1.16,560);
  const buttonY=y+rows.length*size*1.16+gap;
  rect(p,x,buttonY,w,bh);
  text(p,label,x+w/2,buttonY+bh/2,slab(Math.min(20*zoom,bh*.49),750),'center',p.paper,w-12);
  hit(p,label,action,x,buttonY,w,bh,enabled?note:'');
  text(p,note,x+w/2,buttonY+bh+gap+noteSize*.7,slab(noteSize),'center',ink,w);
  p.text.push(['p',note]);
  return p;
}
function stack(c,x,y,w,h){
  const k=Math.min(w/340,h/261);
  c.save();c.translate(x+w/2,y+h/2);c.scale(k,k);
  for(let i=0;i<3;i++){
    c.save();c.translate([-68,68,0][i],i===2?-13:15);
    c.rotate([-.24,.28,-.05][i]);
    c.shadowColor='#12261f66';c.shadowOffsetY=6*k*D;c.shadowBlur=10*k*D;
    c.fillStyle=[stocks[1],stocks[2],butter][i];c.fillRect(-74,-99,148,198);
    c.shadowColor='transparent';c.strokeStyle=ink;c.lineWidth=2;c.strokeRect(-74,-99,148,198);
    if(art.mark)c.drawImage(art.mark,-65,-88,130,14.5);
    draw(c,['photo',photos[i%photos.length],-65,-63,130,98,false,.5,.5]);
    c.fillStyle=ink;c.fillRect(-65,46,99,7);c.fillRect(-65,60,121,7);c.fillRect(-65,74,75,7);
    if(i===2)polygon(c,[[30,-100],[60,-100],[60,-47],[45,-59],[30,-47]],ink);
    c.restore();
  }
  c.restore();
}
// Each desk has an illustration if an editorial image cannot be decoded.
// No photograph migrates from another story and artwork never substitutes for data.
function polygon(c,points,fill,stroke,weight=1){
  c.beginPath();
  points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));
  c.closePath();
  if(fill){c.fillStyle=fill;c.fill();}
  if(stroke){c.strokeStyle=stroke;c.lineWidth=weight;c.stroke();}
}
function disc(c,x,y,r,color){
  c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=color;c.fill();
}
function illustration(c,key,x,y,w,h){
  c.save();
  c.beginPath();c.rect(x,y,w,h);c.clip();
  const scale=Math.min(w/156,h/114);
  c.translate(x+w/2,y+h/2);
  c.fillStyle=ink;c.fillRect(-w/2,-h/2,w,h);
  c.scale(scale,scale);
  const colour=stocks[['publishing','music','gaming'].indexOf(key)+1]||butter;
  c.strokeStyle=colour;
  c.globalAlpha=.42;
  c.lineWidth=.8;
  for(let i=-w/scale;i<w/scale;i+=7){
    c.beginPath();c.moveTo(i-h/scale,-h/scale);c.lineTo(i+h/scale,h/scale);c.stroke();
  }
  c.globalAlpha=1;c.rotate(-.155);
  if(key==='publishing'){
    c.fillStyle=colour;c.fillRect(-60,-34,120,76);
    for(const d of [-1,1]){
      c.save();c.scale(d,1);
      polygon(c,[[0,-36],[51,-44],[51,29],[0,39]],cream,ink,3);
      c.transform(1,-.16,0,1,0,0);
      c.fillStyle=ink;c.fillRect(7,-30,38,8);
      for(let i=0;i<7;i++)c.fillRect(7,-14+i*6, i===6?25:38,2.4);
      c.restore();
    }
  }else if(key==='music'){
    disc(c,0,0,50,colour);
    for(let r=48;r>20;r-=3){disc(c,0,0,r,ink);disc(c,0,0,r-1,colour);}
    disc(c,0,0,20,ink);disc(c,0,0,13,butter);disc(c,0,0,4,ink);
  }else if(key==='sport'){
    disc(c,0,0,48,colour);c.strokeStyle=ink;c.lineWidth=4;
    for(const z of [-1,1]){c.beginPath();c.ellipse(z*50,0,28,51,0,0,Math.PI*2);c.stroke();}
    c.fillStyle=ink;c.fillRect(-48,-2,96,4);c.fillRect(-2,-48,4,96);
  }else if(key==='film'){
    c.fillStyle=colour;c.fillRect(-57,-22,114,62);
    polygon(c,[[-57,-25],[-57,-41],[52,-58],[55,-41]],cream);
    c.fillStyle=ink;for(let i=0;i<5;i++)c.fillRect(-52+i*23,-20,11,12);
    polygon(c,[[-8,0],[15,12],[-8,24]],ink);
  }else if(key==='art'){
    c.fillStyle=colour;c.fillRect(-53,-40,106,80);disc(c,0,0,35,cream);
    polygon(c,[[-39,30],[18,-35],[39,30]],ink);
  }else{
    c.strokeStyle=ink;c.lineWidth=4;
    c.fillStyle=colour;c.beginPath();c.moveTo(-62,17);
    c.bezierCurveTo(-54,-37,-45,-41,-22,-34);
    c.lineTo(24,-34);c.bezierCurveTo(46,-42,55,-30,62,16);
    c.bezierCurveTo(70,59,44,54,25,20);
    c.lineTo(-26,20);c.bezierCurveTo(-39,51,-71,64,-62,17);
    c.fill();c.stroke();
    c.fillStyle=ink;c.fillRect(-45,-10,26,9);c.fillRect(-36,-19,9,26);
    disc(c,23,-2,7,ink);disc(c,39,-14,7,ink);
  }
  c.restore();
}
// An open envelope holding the actual edition's pictures. The seal is the
// unmodified split-circle icon from the publication's brand kit.
function envelope(c,x,y,w,h){
  c.save();
  const k=Math.min(w/330,h/247);
  c.translate(x+w/2,y+h/2);c.scale(k,k);
  c.translate(0,6);
  c.save();c.shadowColor='#48340c60';c.shadowBlur=12*k*D;c.shadowOffsetY=7*k*D;c.shadowOffsetX=5*k*D;
  polygon(c,[[-125,-38],[0,-114],[125,-38],[125,99],[-125,99]],ink,ink,3);
  c.restore();
  const insert=(angle,px,py,paper,key)=>{
    c.save();c.translate(px,py);c.rotate(angle);
    c.shadowColor='#10141150';c.shadowBlur=6*k*D;c.shadowOffsetY=3*k*D;
    c.fillStyle=paper;c.fillRect(-55,-69,110,146);
    c.shadowColor='transparent';
    c.strokeStyle=ink;c.lineWidth=2;c.strokeRect(-55,-69,110,146);
    if(art.mark)c.drawImage(art.mark,-48,-61,96,10.7);
    draw(c,['photo',key,-48,-43,96,58,false,.5,.55]);
    c.fillStyle=ink;c.fillRect(-48,22,96,4);c.fillRect(-48,31,82,4);
    c.restore();
  };
  insert(-.32,-71,-28,stocks[1],photos[0]);
  insert(.31,71,-26,stocks[3],photos.at(-1));
  insert(.023,0,-52,stocks[2],photos[1]||photos[0]);
  const paper=c.createLinearGradient(0,-22,0,103);
  paper.addColorStop(0,'#31433a');paper.addColorStop(1,ink);
  polygon(c,[[-125,-38],[0,31],[125,-38],[125,99],[-125,99]],paper,ink,3);
  c.save();c.shadowColor='#0006';c.shadowBlur=6*k*D;
  polygon(c,[[-125,99],[0,13],[125,99]],ink,'#394239',1.25);
  c.restore();
  disc(c,0,29,30,ink);disc(c,0,29,26,butter);
  if(art.seal)c.drawImage(art.seal,-25,4,50,50);
  c.restore();
}
// Keep omitted dates visible, including a one-day gap or a month boundary.
function periodLabel(first,last,year=true){
  const part=d=>new Date(d+'T00:00:00Z').toLocaleDateString('en-GB',
    {day:'numeric',month:'short',year:year?'numeric':undefined,timeZone:'UTC'});
  if(first===last)return part(first);
  const start=first.slice(0,7)===last.slice(0,7)?Number(first.slice(-2)):
    first.slice(0,4)===last.slice(0,4)?periodLabel(first,first,false):part(first);
  return start+' to '+part(last);
}
function chartPage(){
  const p=makePage(5),data=issue.chart;
  const gap=clamp(room*.026,6,21*unit);
  const w=wide?Math.floor((measure-pad)*.49):measure;

  const roomy=wide?room>265:room>510;
  const textSize=clamp(small*(roomy?1.19:1),15,roomy?22:18);
  const [first,second]=data.rows;
  const comparable=first.total>second.total&&first.brand.length<=11&&second.brand.length<=11;
  const lines=!comparable?['Who made the','AI headlines?']:roomy&&!wide?
    [first.brand+' was in','more AI headlines','than '+second.brand]:
    [first.brand+' was in more AI','headlines than '+second.brand];
  const b=bill(lines,w);
  const n=data.read.toLocaleString('en-GB');
  const intro='Our search found '+n+' different AI headlines about the creative industries.';
  const period=periodLabel(data.from,data.to);
  const except=data.gap?', excluding '+data.gap:'';
  const hasIntro=wide?room>277&&w>284:room>=510;
  const dek=hasIntro?wrap(intro,w,slab(textSize)):[];
  const lh=textSize*1.2;
  const note=slab(Math.min(small,17),530);
  const label=period+except+'.';
  const noteRows=wrap(label,w,note),noteH=noteRows.length*Math.min(small,17)*1.17;
  const footer=44;
  const headspace=room-gap*3-footer-noteH-(hasIntro?dek.length*lh+gap:0);
  const h=Math.min(b.total,wide?headspace:Math.max(36,headspace*.47));
  title(p,b,left,bodyY+gap,h);
  let y=bodyY+gap+h;
  if(hasIntro){
    paragraph(p,dek,left,y+gap,textSize,lh);
    y+=gap+dek.length*lh;
  }
  const noteY=bodyEnd-footer-noteH;
  const chartX=wide?left+w+pad:left;
  const chartW=wide?measure-w-pad:measure;
  const chartY=wide?bodyY+gap:y+gap;
  const height=wide?room-gap*2:noteY-gap-chartY;
  const rows=data.rows.slice(0,clamp(Math.floor(height/53),pageRules.comparison.minRows,pageRules.comparison.maxRows));
  const rh=height/rows.length;
  const peak=data.rows[0].total;
  rows.forEach((row,i)=>{
    const ry=chartY+rh*i;
    const logo=Math.min(chartW*.15,rh*.69,58);
    const tx=chartX+logo+chartW*.045;
    const tw=chartX+chartW-tx;
    const barH=clamp(rh*.21,4,28);
    const nameSize=clamp(Math.min(tw*.117,rh*.35),14,30);
    const countSize=clamp(rh*.39,15,40);
    const yText=ry+rh*.38;
    p.ops.push(['logo',row.mark,chartX,ry+rh*.5-logo/2,logo,logo]);
    text(p,row.brand,tx,yText,slab(nameSize,665),'left',ink,tw-width(String(row.total),big(countSize))-9);
    text(p,String(row.total),chartX+chartW,yText,big(countSize),'right');
    rect(p,tx,ry+rh*.68,tw,barH,'#ded9ce');
    rect(p,tx,ry+rh*.68,tw*row.total/peak,barH,ink);
    rect(p,tx,ry+rh*.68,tw*row.total/peak,barH-1.5,stocks[(i+1)%4]);
    p.text.push(['p',row.brand+', '+row.total+' headlines.']);
  });
  paragraph(p,noteRows,left,noteY,Math.min(small,17),Math.min(small,17)*1.17,530);
  const font=slab(Math.min(small,18),640);
  const yy=bodyEnd-footer/2;
  const len=underline(p,'All names',left,yy,font);
  arrow(p,left+len+14,yy,-2,12);
  hit(p,'All names',data.link,left-5,bodyEnd-footer,len+36,footer,'Opens the full count in a new tab');
  const stamp=hasIntro?'All industries':n+' headlines';
  text(p,stamp,left+w,yy,slab(Math.min(small,17)),'right',ink,w-len-35);
  if(!hasIntro)p.text.push(['p',intro]);
  return p;
}
const surface=leaf.getContext('2d',{alpha:false});
let renderer;
function startRenderer(){
  try {renderer=makeRenderer(turn,()=>H/W);}catch{renderer=null;}
}
function rest() {
  turn.style.visibility='hidden';
  surface.drawImage(pageCanvas(current),0,0);
  startShine();
  if(current<pages.length-1&&!motion.matches){
    // The exposed lower corner uses the actual paper colour underneath.
    const c=surface;
    c.save();c.scale(leaf.width/W,leaf.height/H);
    const d=clamp(W*.075,22,34);
    c.translate(W,H);
    c.beginPath();c.moveTo(-d,0);c.lineTo(0,-d);c.lineTo(0,0);c.closePath();
    c.fillStyle=pages[current+1].paper;c.fill();
    const shadow=c.createLinearGradient(-d*.5,-d*.5,0,0);
    shadow.addColorStop(0,'#110d0866');shadow.addColorStop(.72,'#110d0800');
    c.fillStyle=shadow;c.fill();
    c.beginPath();c.moveTo(-d,0);c.quadraticCurveTo(-d*.77,-d*.53,-d*.83,-d*.84);
    c.quadraticCurveTo(-d*.45,-d*.77,0,-d);
    c.quadraticCurveTo(-d*.36,-d*.34,-d,0);c.closePath();
    const v=c.createLinearGradient(-d,-d,-d*.39,-d*.39);
    for(const [t,col] of [[0,'#b2aa96'],[.37,'#ece4ce'],[.68,'#fffdf5'],[.81,'#ebe8d7'],[1,'#817a68']])v.addColorStop(t,col);
    c.shadowColor='#18130d60';c.shadowBlur=7*D;c.shadowOffsetX=-2*D;c.shadowOffsetY=-2*D;
    c.fillStyle=v;c.fill();c.restore();
  }
}
function geometry(t,dir,height,bend){
  const h=H/W;
  const angle=clamp((height-.5)*1.22+bend,-.95,.95)*Math.pow(1-t,1.33);
  const x=Math.cos(angle),y=Math.sin(angle);
  const radius=.004+.113*Math.pow(Math.sin(Math.PI*t),.78);
  const grip=(height*h), far=y>0?h:0;
  const intercept=far+(grip-far)*Math.min(1,t*5.5);
  const travel=t*(.62+.38*t);
  const axis=x*(1-travel)+y*intercept-radius;
  return {x,y,radius,axis,dir};
}
// Canvas fallback for GPU-disabled browsers. Reflect about the fold, clip
// against the real sheet boundary and put shading in the same coordinate system.
function softwareCurl(a,b,g){
  const c=surface;
  c.save();c.scale(leaf.width/W,leaf.height/H);
  c.drawImage(b,0,0,W,H);
  if(g.dir<0){c.translate(W,0);c.scale(-1,1);}
  function original(){
    c.save();
    if(g.dir<0){c.translate(W,0);c.scale(-1,1);}
    c.drawImage(a,0,0,W,H);c.restore();
  }
  const R=W*g.radius, U=4*Math.max(W,H),edge=W*g.axis+R;
  function axis(){
    c.transform(g.x,g.y,-g.y,g.x,edge*g.x,edge*g.y);
  }
  function unaxis(){
    c.transform(g.x,-g.y,g.y,g.x,-edge,0);
  }
  function band(start,end,colors) {
    const grad=c.createLinearGradient(start,0,end,0);
    for(const [at,color] of colors)grad.addColorStop(at,color);
    c.fillStyle=grad;c.fillRect(start,-U,end-start,2*U);
  }
  c.save();axis();
  band(-1,R*2.6,[[0,'#15100e70'],[.35,'#15100e23'],[1,'#15100e00']]);
  c.beginPath();c.rect(-U,-U,U,2*U);c.clip();unaxis();
  original();axis();
  band(-2.3*R,0,[[0,'#16151300'],[.7,'#fff2'],[1,'#0c0c0c69']]);
  c.translate((Math.PI-2)*R,0);c.scale(-1,1);unaxis();
  c.shadowColor='#0b060656';c.shadowBlur=.6*R*D;
  c.fillStyle='#fff6dc';c.fillRect(0,0,W,H);c.shadowBlur=0;
  c.beginPath();c.rect(0,0,W,H);c.clip();
  c.globalAlpha=.23;original();c.globalAlpha=1;axis();
  const start=(Math.PI-2)*R;
  band(start,start+R*4.1,[[0,'#1b12057d'],[.14,'#fffbf170'],[.2,'#fffeec9e'],[.4,'#21190f35'],[1,'#0c0c0c0c']]);
  c.restore();c.restore();
}
function paintTurn(to,progress,height,bend){
  if(motion.matches||progress<=0){rest();return;}
  const a=printedPage(), b=pageCanvas(to);
  const g=geometry(clamp(progress,0,1),Math.sign(to-current),height,bend);
  if(renderer) renderer.curl(a,b,g);
  else softwareCurl(a,b,g);
}
listen(turn,'webglcontextlost',e=>{e.preventDefault();renderer=null;rest();});
listen(turn,'webglcontextrestored',startRenderer);
// A single raking light crosses the photographic print. The crop, lettering,
// section flags and logos stay on separate planes. A turn picks up the last
// painted frame, so even a cancelled peel holds the reflection in place.
const foil=pageRules.motion;
let paused=false, shine=null, frozen=null, pointer=null;
function moves(op) {
  return op[0]==='photo' && !op[6] && photos.includes(op[1]) && !!art[op[1]];
}
function stopShine(){
  if(shine)cancelAnimationFrame(shine.request);
  shine=null;
  frozen=null;
  pointer=null;
}
function printArea(p){
  const slots=[];
  const sx=leaf.width/W,sy=leaf.height/H;
  const mask=new Path2D();
  for(const [i,op] of p.ops.entries()){
    if(!moves(op))continue;
    const [,key,x,y,w,h]=op;
    // Keep the occluding flag and the fractional edges of the frame intact.
    const l=Math.ceil(x*sx)/sx,t=Math.ceil(y*sy)/sy;
    const r=Math.floor((x+w)*sx)/sx,b=Math.floor((y+h)*sy)/sy;
    const flag=p.ops[i+1];
    if(flag?.[0]==='rect'&&flag[2]<y+h-.1){
      const fy=clamp(Math.floor(flag[2]*sy)/sy,t,b);
      const fx=clamp(Math.ceil((flag[1]+flag[3])*sx)/sx,l,r);
      mask.rect(l,t,r-l,fy-t);
      mask.rect(fx,fy,r-fx,b-fy);
    }else mask.rect(l,t,r-l,b-t);
    slots.push({op,key,x,y,w,h});
  }
  if(!slots.length)return null;
  const {x,y,h}=slots[0],right=slots.at(-1);
  const w=right.x+right.w-x;
  const lines=new Path2D();
  const pitch=clamp(w*.028,7,14);
  // Closely spaced ellipses like the fine lines on a foil-stamped cover.
  for(let a=pitch;a<Math.hypot(w,h)*1.32;a+=pitch){
    lines.moveTo(w*.16+a*1.54,h*1.13);
    lines.ellipse(w*.16,h*1.13,a*1.54,a,0,0,Math.PI*2);
  }
  return {x,y,w,h,mask,slots,lines,sx,sy};
}
function reflect(c,s){
  const {x,y,w,h,mask,slots,lines,sx,sy}=s.area;
  const {u,v,strength}=s;
  c.save();
  c.setTransform(sx,0,0,sy,0,0);
  c.clip(mask);
  c.imageSmoothingQuality='medium';
  for(const slot of slots){
    const {op,x,y,w,h}=slot;
    const travel=Math.min(foil.maxTravelPx,w*.023,h*.023);
    c.save();
    c.beginPath();c.rect(x,y,w,h);c.clip();
    c.translate(x+w/2-u*travel,y+h/2-v*travel*.7);
    c.scale(1.055,1.055);
    c.translate(-x-w/2,-y-h/2);
    draw(c,op);
    c.restore();
  }
  c.translate(x,y);
  const cx=w*(.5+.49*u),cy=h*(.46+.43*v);
  const band=Math.max(w*.305,h*.24);
  const tilt=.35+.075*v;
  const spectrum=c.createLinearGradient(cx-band,cy-band*tilt,cx+band,cy+band*tilt);
  for(const [at,colour] of [[0,'#ffb36b00'],[.23,'#ffa675'],[.33,'#ffe38a'],[.44,'#9ff1c9'],[.54,'#8ad7ff'],[.65,'#c8a2ff'],[.77,'#ff9ad1'],[1,'#ff9ad100']])spectrum.addColorStop(at,colour);
  c.globalCompositeOperation='screen';
  c.fillStyle=spectrum;c.globalAlpha=.058+.065*strength;
  c.fillRect(0,0,w,h);
  c.lineWidth=clamp(w*.0025,.8,1.15);
  c.strokeStyle=spectrum;c.globalAlpha=.36+.33*strength;
  c.stroke(lines);
  const gleam=c.createRadialGradient(cx,cy,0,cx,cy,Math.max(h*.68,w*.385));
  gleam.addColorStop(0,'#fffdec');
  gleam.addColorStop(.23,'#fffdf9a6');
  gleam.addColorStop(.72,'#fff8e823');
  gleam.addColorStop(1,'#fff8e800');
  c.fillStyle=gleam;c.globalAlpha=.10+.115*strength;
  c.fillRect(0,0,w,h);
  c.globalCompositeOperation='overlay';
  c.globalAlpha=.31+.32*strength;
  c.fillRect(0,0,w,h);
  c.restore();
}
function setLight(s,dt){
  const a=s.time*(Math.PI*2/foil.cycleSeconds)-1.14;
  const before=s.strength;
  const follow=1-Math.exp(-dt/(pointer ? .13 : .38));
  s.strength+=(Number(!!pointer)-s.strength)*follow;
  const u=.79*Math.sin(a),v=.65*Math.cos(a);
  if(pointer){
    s.tu+=(pointer.u-s.tu)*(1-Math.exp(-dt/.085));
    s.tv+=(pointer.v-s.tv)*(1-Math.exp(-dt/.085));
  }
  s.u=u+(s.tu-u)*s.strength;
  s.v=v+(s.tv-v)*s.strength;
  if(before>0&&s.strength<.001)s.strength=0;
}
function shineTick(now){
  const s=shine;
  if(!s || paused || motion.matches || document.hidden || hidden || signal.aborted)return;
  if(!flight && gesture?.axis!=='horizontal' && activePointers.size<2 && !(window.visualViewport?.scale>1.01)){
    const dt=(now-s.at)/1000;
    if(dt>=1/(pointer||s.strength>.02?60:foil.idleFps)-.002){
      s.at=now;
      s.time+=Math.min(.08,dt);
      setLight(s,Math.min(.08,dt));
      reflect(surface,s);
    }
  }
  s.request=requestAnimationFrame(shineTick);
}
function initialLight(p){
  const area=printArea(p);
  if(!area)return null;
  const pose={area,time:0,at:performance.now(),strength:0,tu:0,tv:0};
  setLight(pose,0);
  return pose;
}
function startShine(){
  frozen=null;
  if(hidden||paused||motion.matches||document.hidden){stopShine();return;}
  if(!shine){
    shine=initialLight(pages[current]);
    if(!shine)return;
    shine.request=requestAnimationFrame(shineTick);
  }
  reflect(surface,shine);
}
function printedPage(){
  if(!shine)return pageCanvas(current);
  if(!frozen){
    frozen=document.createElement('canvas');
    frozen.width=leaf.width;frozen.height=leaf.height;
    const c=frozen.getContext('2d',{alpha:false});
    c.drawImage(pageCanvas(current),0,0);
    reflect(c,shine);
  }
  return frozen;
}
function lightAt(e){
  if(!shine||!e.isPrimary||flight||gesture?.axis==='horizontal'||activePointers.size>1)return;
  const pt=position(e),{x,y,w,h}=shine.area;
  const u=(pt.x-x)/w*2-1,v=(pt.y-y)/h*2-1;
  pointer=Math.max(Math.abs(u),Math.abs(v))<=1?{u,v}:null;
}
function releaseLight(){pointer=null;}
listen(reader,'pointermove',lightAt,{passive:true});
listen(reader,'pointerleave',releaseLight);
listen(window,'pointercancel',releaseLight);
listen(window,'pointerup',releaseLight);
listen(window,'blur',releaseLight);
listen(document,'visibilitychange',()=>{
  if(document.hidden)stopShine();
  else if(ready)rest();
});
let gesture=null,flight=null,dragFrame=0,resizeFrame=0,suppressUntil=0,idle=0;
let activePointers=new Set(),ready=false;

function show(index,focus=''){
  stopShine();
  current=clamp(index,0,pages.length-1);
  const p=pages[current];
  rest();
  semantics(p,focus);
  reader.dataset.page=current+1;
  reader.dataset.count=pages.length;
  reader.dataset.state='rest';
  reader.dataset.engine=renderer?'webgl':'canvas';
  root.style.background=p.paper;
  reader.dataset.story=keyOf(p.id)?.id||'';
  for(const key of canvases.keys()){
    if(Math.abs(key-current)>1)canvases.delete(key);
  }
  clearTimeout(idle);
  idle=setTimeout(()=>{
    if(gesture||flight)return;
    if(current+1<pages.length)pageCanvas(current+1);
    if(current>0)pageCanvas(current-1);
    const other=current===pages.length-1?current-1:current+1;
    if(renderer)renderer.prepare(pageCanvas(current),pageCanvas(other));
  },100);
}
function stopFlight(finish=false){
  if(!flight)return;
  cancelAnimationFrame(flight.frame);
  const f=flight;
  flight=null;
  if(finish&&f.commit)show(f.to,f.focus);
  else {rest();reader.dataset.state='rest';}
}
function endDrag(){
  cancelAnimationFrame(dragFrame); dragFrame=0;
  gesture=null;
}
function interrupt(){
  activePointers.clear();
  endDrag();
  if(!ready)return;
  if(flight)stopFlight(true);
  else {rest();reader.dataset.state='rest';}
}
function settle(to,start,commit,height,bend,v=0,focus=''){
  const dest=commit?1:0;
  const span=Math.abs(dest-start);
  if(span<.003||motion.matches){
    if(commit)show(to,focus);
    else{rest();reader.dataset.state='rest';}
    return;
  }
  // Cubic Hermite with a bounded initial velocity and zero velocity at rest.
  const duration=clamp((commit?650:440)*Math.sqrt(span)/(1+.21*Math.abs(v)),165,675);
  const velocity=clamp(v*duration*.001/(dest-start),0,2.55);
  const f={to,commit,focus,height,bend,t:start,begin:performance.now(),frame:0};
  flight=f;
  reader.dataset.state=commit?'turning':'returning';
  function tick(now){
    if(f!==flight)return;
    const u=clamp((now-f.begin)/duration,0,1);
    if(u>=1){
      flight=null;
      if(commit)show(to,focus);
      else{rest();reader.dataset.state='rest';}
      return;
    }
    const eased=u*u*(3-2*u)+velocity*u*(1-u)*(1-u);
    f.t=start+(dest-start)*eased;
    paintTurn(to,f.t,height,bend);
    f.frame=requestAnimationFrame(tick);
  }
  f.frame=requestAnimationFrame(tick);
}
function go(action,focus=''){
  if(!ready||gesture)return;
  seen=true;
  if(flight){
    if(flight.cue)stopFlight();
    else return;
  }
  if(action==='menu'||action==='more'||action==='subscribe'){actions.open(action);return;}
  if(action==='save'){
    const it=keyOf(pages[current].id)?.save;
    if(!it)return;
    const done=actions.toggle(it);
    // The shared store refreshes this page, including changes from another tab.
    $('status').textContent=done?(actions.kept(it)?'Saved.':'Removed from saves.'):'This browser could not save the story.';
    if(!done)actions.open('failed');
    return;
  }
  if(action==='motion'){
    paused=!paused;
    canvases.clear();
    show(current,'motion');
    return;
  }
  let to=action==='prev'?current-1:action==='next'?current+1:
    action==='end'?pages.length-1:action==='food'?pages.findIndex(p=>p.id===4):action==='cover'?0:pages.findIndex(p=>p.id===Number(action));
  if(to===current||to<0||to>=pages.length)return;
  settle(to,0,true,.90,.07,0,focus);
}
function hint(){
  if(signal.aborted||hidden||paused||motion.matches||seen||gesture||flight||current>0||document.hidden)return;
  const f={cue:true,commit:false,to:1,frame:0,begin:performance.now()};
  flight=f;
  function tick(now){
    if(f!==flight)return;
    const u=clamp((now-f.begin)/1250,0,1);
    if(u===1){stopFlight();return;}
    const t=.035+.083*Math.sin(Math.PI*u)**2;
    paintTurn(1,t,.985,.17);
    f.frame=requestAnimationFrame(tick);
  }
  f.frame=requestAnimationFrame(tick);
}
function position(e) {
  const b=reader.getBoundingClientRect();
  return {x:e.clientX-b.left,y:e.clientY-b.top,at:e.timeStamp};
}
function down(e){
  if(hidden||!ready||e.button!==0||e.ctrlKey||e.metaKey)return;
  seen=true;
  activePointers.add(e.pointerId);
  if(activePointers.size>1||!e.isPrimary){
    if(gesture)cancel();
    releaseLight();
    return;
  }
  if((window.visualViewport?.scale||1)>1.01)return;
  if(flight?.cue)stopFlight();
  const point=position(e);
  // A second swipe starts on the sheet the reader has just chosen. A
  // returning leaf, by contrast, can be picked up before it has settled.
  let seed=0,dir=0,height=clamp(point.y/H,.02,.98);
  if(flight){
    if(flight.commit)stopFlight(true);
    else{
      seed=flight.t;dir=Math.sign(flight.to-current);height=flight.height;
      stopFlight(false);
    }
  }
  suppressUntil=0;
  lightAt(e);
  gesture={id:e.pointerId,start:point,points:[point],height,seed,dir,
    t:0,bend:0,to:current,axis:'pending',hit:e.target.closest('.mz-hit')};
}
function track(e,final=false){
  const g=gesture;
  if(!g||g.id!==e.pointerId)return;
  const point=position(e),dx=point.x-g.start.x,dy=point.y-g.start.y;
  if(g.axis==='pending'){
    if(Math.hypot(dx,dy)<7)return;
    if(Math.abs(dx)<Math.abs(dy)*1.12){g.axis='vertical';return;}
    g.axis='horizontal';reader.dataset.state='dragging';
    try{reader.setPointerCapture(e.pointerId);}catch{}
  }
  if(g.axis!=='horizontal')return;
  if(e.cancelable)e.preventDefault();
  const shift=-dx/(W*.96)+g.seed*g.dir;
  const dir=Math.sign(shift);
  g.to=clamp(current+dir,0,pages.length-1);
  g.t=g.to===current?0:clamp(Math.abs(shift),0,.997);
  g.bend=clamp(-dy/W*.94,-.42,.42)*Math.min(1,g.t/.12);
  const pts=g.points;
  pts.push(point);
  while(pts.length>2&&point.at-pts[1].at>95)pts.shift();
  if(!dragFrame&&!final)dragFrame=requestAnimationFrame(()=>{
    dragFrame=0;
    if(g===gesture)paintTurn(g.to,g.t,g.height,g.bend);
  });
}
function up(e){
  activePointers.delete(e.pointerId);
  if(!gesture||gesture.id!==e.pointerId)return;
  track(e,true);
  const g=gesture;
  endDrag();
  if(g.axis==='pending'){
    if(!g.hit){
      if(g.start.x>W*.83)go('next');
      else if(g.start.x<W*.17)go('prev');
    }
    return;
  }
  suppressUntil=performance.now()+400;
  if(g.axis!=='horizontal'||g.to===current){rest();reader.dataset.state='rest';return;}
  const last=g.points.at(-1), first=g.points[0];
  const dt=last.at-first.at;
  const v=dt>0&&dt<180?(first.x-last.x)/Math.max(16,dt)*Math.sign(g.to-current):0;
  const distance=g.t*W;
  const commit=v>-.33&&(g.t>=.32||(distance>Math.min(38,.125*W)&&v>.43));
  settle(g.to,g.t,commit,g.height,g.bend,clamp(v*1000/W,-3.3,3.3));
}
function cancel(e){
  if(e)activePointers.delete(e.pointerId);
  if(!gesture||(e&&gesture.id!==e.pointerId))return;
  suppressUntil=performance.now()+400;
  const g=gesture;endDrag();
  if(g.t&&g.to!==current)settle(g.to,g.t,false,g.height,g.bend);
  else {rest();reader.dataset.state='rest';}
}
listen(reader,'pointerdown',down);
listen(window,'pointermove',track,{passive:false});
listen(window,'pointerup',up);
listen(window,'pointercancel',cancel);
listen(reader,'lostpointercapture',e=>{if(e.target===reader&&gesture?.id===e.pointerId)cancel(e);});
listen(reader,'dragstart',e=>e.preventDefault());
listen(reader,'click',e=>{
  const t=e.target.closest('.mz-hit');
  if(e.detail>0 && performance.now()<suppressUntil){e.preventDefault();return;}
  if(!t||t.tagName==='A')return;
  e.preventDefault();
  go(t.dataset.action,e.detail===0?t.dataset.action:'');
});
listen(reader,'touchmove',e=>{
  if(e.touches.length===1&&(window.visualViewport?.scale||1)<=1.01&&e.cancelable)e.preventDefault();
},{passive:false});
listen(document,'keydown',e=>{
  if(hidden||!ready||e.metaKey||e.altKey||e.ctrlKey)return;
  const keys={ArrowLeft:'prev',PageUp:'prev',ArrowRight:'next',PageDown:'next',Home:'cover',End:'end'};
  if(e.key==='Escape'){if(gesture)cancel();else stopFlight();return;}
  let action=keys[e.key];
  if(e.code==='Space'&&!e.target.closest('.mz-hit'))action=e.shiftKey?'prev':'next';
  if(action){e.preventDefault();if(!e.repeat)go(action,'reader');}
});
listen(window,'blur',interrupt);
listen(document,'visibilitychange',()=>{if(document.hidden)interrupt();});
listen(motion,'change',()=>{interrupt();resize();});

function resize(){
  if(!ready||resizeFrame||window.visualViewport?.scale>1.01)return;
  resizeFrame=requestAnimationFrame(()=>{
    resizeFrame=0;interrupt();
    const last=pages[current];
    const vv=window.visualViewport;
    root.style.setProperty('--vh',Math.round(vv?.height||innerHeight)+'px');
    root.style.setProperty('--vw',Math.round(vv?.width||innerWidth)+'px');
    compose();
    const matches=pages.map((p,i)=>[p,i]).filter(([p])=>p.id===last.id && p.offset<=last.offset);
    show(matches.at(-1)?.[1]||0);
  });
}
listen(window,'resize',resize);
listen(window,'pageshow',e=>{if(e.persisted)resize();});
listen(window.visualViewport,'resize',resize);

function refresh(){
  if(!ready||signal.aborted)return;
  interrupt();
  // A Save also changes the button on every leaf of this story.
  const focus=copy.contains(document.activeElement)?document.activeElement.dataset.action:'';
  compose();show(current,focus);
}
function followHash(){
  let id;
  try{id=decodeURIComponent(location.hash.slice(1))}catch{return;}
  const i=issue.stories.findIndex(story=>story.id===id);
  if(i>=0&&ready){interrupt();show(pages.findIndex(p=>p.id===i+1));}
}
listen(window,'hashchange',followHash);
async function start(){
  if(!probe||!surface||!photos.length)throw Error('No reader surface');
  const loads=Object.entries(pictures).map(async ([name,url])=>{
    const img=new Image();
    img.crossOrigin='anonymous';
    img.referrerPolicy='no-referrer';
    img.src=url;
    try{
      await img.decode();
      if(!signal.aborted&&img.naturalWidth&&img.naturalHeight)art[name]=img;
    }catch{/* The desk illustration is built in. */}
  });
  const fonts=[document.fonts.load(big(48),'ABCD'),document.fonts.load(slab(20)),document.fonts.load(slab(20,670))];
  const all=Promise.allSettled([...loads,...fonts]);
  await Promise.race([all,new Promise(resolve=>setTimeout(resolve,1400))]);
  if(signal.aborted)return;
  compose();
  show(0,issue.part?'reader':'');ready=true;
  followHash();
  observer=new ResizeObserver(resize);
  observer.observe($('measure'));
  startRenderer();
  root.dataset.ready='true';
  // A late cover or face is allowed to replace the fallback only at rest.
  all.then(()=>{if(!signal.aborted&&!flight&&!gesture)resize()});
  hintTimer=setTimeout(hint,1650);
}
function destroy(){
  delete root.dataset.ready;
  renderer?.dispose();
  life.abort();ready=false;clearTimeout(idle);clearTimeout(hintTimer);
  cancelAnimationFrame(resizeFrame);cancelAnimationFrame(dragFrame);
  if(flight)cancelAnimationFrame(flight.frame);
  observer?.disconnect();stopShine();canvases.clear();
}
start().catch(()=>{if(!signal.aborted){destroy();actions.fallback()}});
return {
  destroy,
  go,
  suspend(value){
    hidden=value;
    if(ready){interrupt();if(value)stopShine();else rest();}
  },
  refresh,
}
}
