// Figures of the blog post. Each <div data-fig="name"> gets a drawing that follows the page's width and colours. Data: figures.json, recorded from PocketTTF-Light by blog/figdata.py.
(()=>{
const here=document.currentScript.src.replace(/[^/]*$/,''),V=n=>`var(--${n})`;
document.head.insertAdjacentHTML('beforeend',`<style>@font-face{font-family:"PocketTTF Tall";src:url(${here}PocketTTF-Tall.woff2)}@font-face{font-family:"PocketTTF Tall";font-weight:700;src:url(${here}PocketTTF-Tall-Bold.woff2)}.tallbox{display:block;width:100%;border:1px solid var(--line);border-radius:10px;background:var(--panel);color:var(--ink);padding:6px 20px 10px;margin:0 0 12px;font:400 clamp(25px,4.6vw,38px)/2.55 "PocketTTF Tall",sans-serif;resize:none;overflow-wrap:break-word;field-sizing:content}.tallbox.bold{font-weight:700}
[data-fig]{position:relative;text-align:left}[data-fig] svg{display:block;width:100%;overflow:visible;font:400 13px/1.3 Figtree,system-ui,sans-serif}[data-fig] .key{display:flex;flex-wrap:wrap;gap:2px 18px;margin:10px 0 0;font-size:14px;line-height:1.6;color:var(--muted)}[data-fig] .key i{display:inline-block;width:10px;height:10px;border-radius:3px;margin-right:7px}[data-fig] .key b{font-weight:600;color:var(--ink)}
#figtip{position:fixed;z-index:9;pointer-events:none;padding:5px 9px;border-radius:6px;background:var(--ink);color:var(--ground);font:500 13px/1.35 Figtree,system-ui,sans-serif;max-width:240px;opacity:0;transition:opacity .1s}</style>`);
const tip=document.createElement('div');tip.id='figtip';
const hover=(el,say)=>{el.onpointermove=e=>{const t=say(e);if(!t){tip.style.opacity=0;return}tip.innerHTML=t;tip.style.opacity=1;tip.style.left=Math.min(innerWidth-tip.offsetWidth-8,e.clientX+14)+'px';tip.style.top=(e.clientY-tip.offsetHeight-12)+'px'};el.onpointerleave=()=>tip.style.opacity=0};
const T=(x,y,s,o='')=>`<text x="${x}" y="${y}" fill="${V(/fill=/.test(o)?'ink':'muted')}" ${o.replace('fill=ink','')}>${s}</text>`;
const R=(x,y,w,h,f,o='')=>`<rect x="${x}" y="${y}" width="${Math.max(0,w)}" height="${h}" fill="${f}" ${o}/>`;
const svg=(w,h,s,label)=>`<svg viewBox="0 0 ${w} ${h}" height="${h}" role="img" aria-label="${label}">${s}</svg>`;
const key=a=>`<div class="key">${a.map(([c,n,v])=>`<span><i style="background:${c}"></i>${n}${v?` <b>${v}</b>`:''}</span>`).join('')}</div>`;
const arrow=(d,c='muted')=>`<path d="${d}" fill="none" stroke="${V(c)}" stroke-width="1.5" marker-end="url(#ah${hid}-${c})"/>`;
let hid=0;const mk=()=>(hid++,['muted','rose'].map(c=>`<marker id="ah${hid}-${c}" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L8 4L0 8z" fill="${V(c)}"/></marker>`).join(''));
const F={
// ---- what the file is made of, to scale
file(el,W){const P=[['Model weights',2064732,V('rose')],['Two voices',299201,V('link')],['Token list',115615,V('amber')],['Letters and font tables',35097,V('leaf')],['The program and its settings',27951,V('violet')]],all=P.reduce((a,p)=>a+p[1],0),kb=b=>b>1e6?(b/1e6).toFixed(2)+' MB':Math.round(b/1e3)+' KB';
 let x=0,s='';const gap=2,free=W-gap*4;P.forEach(([n,b,c],i)=>{const w=b/all*free;s+=R(x,0,w,28,c,`rx="${Math.min(4,w/2)}" data-i="${i}"`);x+=w+gap});
 el.innerHTML=svg(W,28,s,'Pocket TTF Light by size: '+P.map(p=>p[0]+' '+kb(p[1])).join(', '))+key(P.map(([n,b,c])=>[c,n,kb(b)]));
 hover(el.firstChild,e=>{const p=P[e.target.dataset?.i];return p&&`${p[0]}: ${kb(p[1])}, ${(p[1]/all*100).toFixed(1)}% of the file`})},
// ---- one step of the model
step(el,W){const box=(x,y,w,h,t,sub,c)=>R(x,y,w,h,V('ground'),`rx="8" stroke="${V(c)}" stroke-width="1.5"`)+T(x+w/2,y+(sub?h/2-3:h/2+5),t,'fill=ink text-anchor="middle" font-weight="600" font-size="14.5"')+(sub?T(x+w/2,y+h/2+16,sub,'text-anchor="middle"'):'');
 const st=[['Transformer','reads everything so far','link','1.3 million'],['Flow','turns noise into sound code','amber','0.1 million'],['Decoder','turns the code into audio','rose','31 million']];let s=mk(),H;
 if(W>640){const w=(W-2*86)/3,y=92,h=66,X=i=>i*(w+86);H=262;
  st.forEach(([a,b,c,m],i)=>{s+=box(X(i),y,w,h,a,b,c)+T(X(i)+w/2,y+h+24,m,'fill=ink text-anchor="middle" font-weight="600"')+T(X(i)+w/2,y+h+41,'multiplications','text-anchor="middle" font-size="12"')});
  s+=arrow(`M${X(0)+w+4} ${y+33}H${X(1)-5}`)+T(X(0)+w+43,y+24,'64','fill=ink text-anchor="middle" font-weight="600"')+T(X(0)+w+43,y+52,'numbers','text-anchor="middle" font-size="12"');
  s+=arrow(`M${X(1)+w+4} ${y+33}H${X(2)-5}`,'rose')+T(X(1)+w+43,y+24,'latent','fill=ink text-anchor="middle" font-weight="600"')+T(X(1)+w+43,y+52,'32 numbers','text-anchor="middle" font-size="12"');
  s+=T(X(0)+w*.22,20,'voice','fill=ink text-anchor="middle" font-weight="600"')+arrow(`M${X(0)+w*.22} 28V${y-5}`)+T(X(0)+w*.72,20,'text','fill=ink text-anchor="middle" font-weight="600"')+arrow(`M${X(0)+w*.72} 28V${y-5}`)+T(X(1)+w/2,20,'random noise','fill=ink text-anchor="middle" font-weight="600"')+arrow(`M${X(1)+w/2} 28V${y-5}`);
  s+=arrow(`M${X(2)+w/2} ${y-4}V30`)+T(X(2)+w/2,20,'1,920 samples (80 ms)','fill=ink text-anchor="middle" font-weight="600"');
  const mx=X(1)+w+43,lx=X(0)+16;s+=arrow(`M${mx} ${y+60}V${y+146}Q${mx} ${y+152} ${mx-6} ${y+152}H${lx+6}Q${lx} ${y+152} ${lx} ${y+146}V${y+h+6}`,'rose')+R(W/2-122,y+141,244,20,V('ground'))+T(W/2,y+157,'the latent is read back at the next step','text-anchor="middle"')}
 else{const w=Math.min(W-40,300),h=62,x=30,Y=i=>44+i*122;H=Y(2)+h+48;const m=x+w/2;
  s+=T(m,16,'voice + text','fill=ink text-anchor="middle" font-weight="600"')+arrow(`M${m} 24V${Y(0)-4}`);
  st.forEach(([a,b,c,n],i)=>{s+=box(x,Y(i),w,h,a,n+' multiplications',c)});
  s+=arrow(`M${m} ${Y(0)+h+3}V${Y(1)-4}`)+T(m+10,Y(0)+h+35,'64 numbers + random noise')+arrow(`M${m} ${Y(1)+h+3}V${Y(2)-4}`,'rose')+T(m+10,Y(1)+h+35,'latent: 32 numbers')+arrow(`M${m} ${Y(2)+h+3}V${Y(2)+h+24}`)+T(m,Y(2)+h+42,'1,920 samples (80 ms)','fill=ink text-anchor="middle" font-weight="600"');
  s+=arrow(`M${m-6} ${Y(1)+h+30}H14Q8 ${Y(1)+h+30} 8 ${Y(1)+h+24}V${Y(0)+h/2+6}Q8 ${Y(0)+h/2} 14 ${Y(0)+h/2}H${x-4}`,'rose')}
 el.innerHTML=svg(W,H,s,'One step: the transformer reads the voice, the text and the previous latent; the flow turns noise into a new latent of 32 numbers; the decoder turns it into 1,920 audio samples. The latent is read back at the next step.')},
// ---- a real sentence: waveform on top, latents below
latents(el,W,D){const L=38,w=W-L,cw=w/D.T,hh=92,y0=26,y1=y0+hh+14,ch=Math.max(5,Math.min(7,W/110)),H=y1+32*ch+22;let s='';
 D.words.forEach((t,k)=>{const a=D.cuts[k]/8*cw,b=(D.cuts[k+1]??D.T*8)/8*cw;s+=R(L+a,y0-4,1,H-y0-18,V('line'));if(b-a>t.length*6.6+4)s+=T(L+a+5,14,t,'fill=ink');});
 const n=D.peak.length,m=y0+hh/2,mx=Math.max(...D.peak);let p='';for(let i=0;i<n;i++)p+=`${i?'L':'M'}${(L+i/n*w).toFixed(1)} ${(m-D.peak[i]/mx*hh/2).toFixed(1)}`;for(let i=n-1;i>=0;i--)p+=`L${(L+i/n*w).toFixed(1)} ${(m+D.peak[i]/mx*hh/2).toFixed(1)}`;
 s+=`<path d="${p}Z" fill="${V('muted')}"/>`+T(0,m+4,'sound','font-size="12"')+T(0,y1+16*ch+4,'latent','font-size="12"');
 for(let t=0;t<D.T;t++)for(let i=0;i<32;i++){const v=Math.max(-1,Math.min(1,D.lat[t][i]/2.6));s+=R((L+t*cw+.5).toFixed(1),(y1+i*ch+.5).toFixed(1),(cw-1).toFixed(1),(ch-1).toFixed(1),V(v<0?'link':'rose'),`opacity="${(.06+.94*Math.abs(v)).toFixed(2)}"`)}
 for(let q=0;q*12.5<=D.T;q++)s+=T(L+q*12.5*cw,H-3,q+' s','font-size="12"'+(q?' text-anchor="middle"':''));
 el.innerHTML=svg(W,H,s,'Waveform of one sentence with its 44 latents below, 32 numbers each')+key([[V('link'),'negative'],[V('rose'),'positive']]);
 hover(el.firstChild,e=>{const r=el.firstChild.getBoundingClientRect(),t=Math.floor((e.clientX-r.left-L)/cw),i=Math.floor((e.clientY-r.top-y1)/ch);return t>=0&&t<D.T&&i>=0&&i<32&&`step ${t+1} of ${D.T}, number ${i+1}: ${D.lat[t][i].toFixed(2)}`})},
// ---- attention over the words, with the path
attention(el,W,D){const L=78,w=W-L,cw=w/D.T,ch=24,K=D.words.length,H=K*ch+22;let s='';
 D.words.forEach((t,k)=>{s+=T(L-10,k*ch+16,t,'fill=ink text-anchor="end"')+R(L,k*ch+ch-1,w,1,V('line'),'opacity=".5"');for(let i=0;i<D.T;i++)s+=R((L+i*cw+1).toFixed(1),k*ch+2,(cw-2).toFixed(1),ch-5,V('link'),`rx="2" opacity="${Math.max(.03,D.att[i][k]).toFixed(2)}"`)});
 let p='';D.words.forEach((t,k)=>{const a=L+D.cuts[k]/8*cw,b=L+(D.cuts[k+1]??D.T*8)/8*cw,y=k*ch+ch/2-.5;p+=`${k?'V':'M'+a+' '}${y}H${b}`});s+=`<path d="${p}" fill="none" stroke="${V('rose')}" stroke-width="2" stroke-linejoin="round"/>`;
 for(let q=0;q*12.5<=D.T;q++)s+=T(L+q*12.5*cw,H-3,q+' s','font-size="12"'+(q?' text-anchor="middle"':''));
 el.innerHTML=svg(W,H,s,'Attention of one head on each word over time, forming a staircase, with the chosen path drawn over it')+key([[V('link'),'where the head looks'],[V('rose'),'the path I keep']]);
 hover(el.firstChild,e=>{const r=el.firstChild.getBoundingClientRect(),t=Math.floor((e.clientX-r.left-L)/cw),k=Math.floor((e.clientY-r.top)/ch);return t>=0&&t<D.T&&k>=0&&k<K&&`“${D.words[k]}” at ${(t*.08).toFixed(2)} s: ${Math.round(D.att[t][k]*100)}% of the attention`})},
// ---- what is made again while typing (a drawing, not a measurement)
typing(el,W){const N=30,L=0,w=W-L,cw=w/N,rows=[['You have typed “My tiny font can”',20,0],['You type one more word: “My tiny font can talk”',26,15]];let s='',y=0;
 for(const[t,n,keep]of rows){s+=T(0,y+13,t,'fill=ink');for(let i=0;i<n;i++)s+=R((L+i*cw+1).toFixed(1),y+22,(cw-2).toFixed(1),22,i<keep?V('muted'):V('rose'),`rx="3" opacity="${i<keep?.35:1}"`);y+=66}
 el.innerHTML=svg(W,y-16,s,'When a word is added, the first steps are reused and only the last ones are computed')+key([[V('rose'),'computed'],['color-mix(in srgb,var(--muted) 35%,transparent)','reused, only read again as context']])},
// ---- from sound to letter heights, for three words of the sentence
loud(el,W,D){const from=3,to=6,t0=D.cuts[from],t1=D.cuts[to],L=W>560?74:0,w=W-L,X=i=>L+(i-t0)/(t1-t0)*w,lv=v=>Math.max(0,Math.min(1,(20*Math.log10(v+1e-6)+42)/30)),sm_=W>560?0:22,h1=70,y1=8+sm_,y2=104+2*sm_,h2=70,y3=208+3*sm_,h3=104,H=y3+h3+30;let s='';
 const lab=(y,a,b)=>W>560?T(0,y,a,'fill=ink font-weight="600"')+T(0,y+17,b,'font-size="12"'):'';
 const m=h1/2+y1,mx=Math.max(...D.peak.slice(t0*2,t1*2));let p='';for(let i=t0*2;i<t1*2;i++)p+=`${p?'L':'M'}${X(i/2).toFixed(1)} ${(m-D.peak[i]/mx*h1/2).toFixed(1)}`;for(let i=t1*2-1;i>=t0*2;i--)p+=`L${X(i/2).toFixed(1)} ${(m+D.peak[i]/mx*h1/2).toFixed(1)}`;s+=`<path d="${p}Z" fill="${V('muted')}"/>`;
 let q='';for(let i=t0;i<t1;i++)q+=`${q?'L':'M'}${X(i+.5).toFixed(1)} ${(y2+h2-lv(D.env[i])*h2).toFixed(1)}`;s+=`<path d="${q}L${X(t1-.5)} ${y2+h2}L${X(t0+.5)} ${y2+h2}Z" fill="${V('rose')}" opacity=".12"/><path d="${q}" fill="none" stroke="${V('rose')}" stroke-width="2" stroke-linejoin="round"/>`+R(L,y2+h2,w,1,V('line'));
 for(let k=from;k<to;k++){const a=D.cuts[k],b=D.cuts[k+1],word=D.words[k].replace(/[^a-z]/gi,''),n=word.length;s+=R(X(a),y1,1,H-y1-8,V('line'));let e=b;while(e-a>5&&lv(D.env[e-1])<.2)e--;const g=[],v24=[];for(let j=0;j<24;j++){const p=j/24*(e-a),u=Math.max(p+1,(j+1)/24*(e-a));let z=0,c=0;for(let i=p|0;i<u&&i<e-a;i++){z+=lv(D.env[a+i]);c++}v24.push(z/c)}
  for(let j=0;j<n;j++)g.push(Math.max(...v24.slice(j/n*24|0,Math.max((j/n*24|0)+1,Math.ceil((j+1)/n*24)))));
  const W8=Math.max(0,Math.min(1,([...v24].sort((x,y)=>y-x).slice(0,8).reduce((x,y)=>x+y)/8-.3)/.67))**1.5;
  const top=Math.max(...g),cw=(X(e)-X(a))/n;g.forEach((v,j)=>{const x=X(a)+j*cw,sm=(2*v+(g[j-1]??v)+(g[j+1]??v))/4,hh=Math.max(3,W8*(.45+.55*(sm/top)**1.3)*h3);s+=R((x+2).toFixed(1),(y3+h3-hh).toFixed(1),(Math.min(24,cw-4)).toFixed(1),hh.toFixed(1),V('leaf'),'rx="3"')+T((x+2+Math.min(24,cw-4)/2).toFixed(1),y3+h3+20,word[j],'fill=ink text-anchor="middle" font-size="15"')})}
 if(sm_)s+=T(0,14,'sound','font-size="12"')+T(0,y2-10,'loudness every 10 ms','font-size="12"')+T(0,y3-10,'height per letter','font-size="12"');
 s+=lab(m-3,'sound','')+lab(y2+h2/2,'loudness','every 10 ms')+lab(y3+h3/2,'height','per letter');
 el.innerHTML=svg(W,H,s,'Three words: their waveform, the loudness curve, and the resulting height of each letter')},
// ---- how a tall letter stretches
tall(el,W,D){const G=D.tall,ks=['h','a','s'],E=[0,450,900],k=Math.min(.17,W/4300),H=1420*k+30,all=ks.reduce((a,c)=>a+G[c].w*3+260,0),z=W/all;const q=Math.min(k,z);let s='',x=(W-all*q)/2+60*q;const base=H-34;
 const col=['h','a','s'];for(const c of ks){E.forEach((e,j)=>{const g=G[c],Y=(y,m)=>base-(y+e*m)*q;if(j===2){const ys=[];for(const p of g.p)for(let i=0;i<p.length;i+=3)ys.push([p[i+1],p[i+2]]);ys.sort((a,b)=>a[0]-b[0]);
   const B=[];for(let i=1;i<ys.length;i++){const dm=ys[i][1]-ys[i-1][1],dy=ys[i][0]-ys[i-1][0];if(dm>.012&&dm/Math.max(dy,1)>.001){const a=Y(...ys[i-1]),b=Y(...ys[i]),l=B[B.length-1];if(l&&l[0]>=b&&l[1]-a<12)l[1]=b;else B.push([a,b])}}
   for(const[a,b]of B)s+=R((x-14*q).toFixed(1),b.toFixed(1),((g.w+4)*q).toFixed(1),(a-b).toFixed(1),V('leaf'),'rx="3" opacity=".28"')}
  s+=`<path fill-rule="nonzero" fill="${V('ink')}" d="${g.p.map(p=>{let d='';for(let i=0;i<p.length;i+=3)d+=`${i?'L':'M'}${(x+p[i]*q).toFixed(1)} ${Y(p[i+1],p[i+2]).toFixed(1)}`;return d+'Z'}).join('')}"/>`;if(c==='a')s+=T((x+g.w*q/2).toFixed(1),H-8,['quiet','','loud'][j],'text-anchor="middle"');x+=(g.w+30)*q});x+=110*q}
 el.innerHTML=svg(W,H-6,s,'The letters h, a and s at three heights; only the straight parts get longer')+key([['color-mix(in srgb,var(--leaf) 45%,transparent)','the part that stretches']])},
// ---- vowels in the latents
vowels(el,W,D){const C=[[255,102,92],[255,150,54],[247,200,52],[246,112,186],[92,198,240],[52,132,240],[146,114,246],[128,206,82],[36,186,150]],N=['cat','hot','cup','bed','big','see','day','go','moon'],P=D.vow.pts,xs=P.map(p=>p[1]).sort((a,b)=>a-b),ys=P.map(p=>p[2]).sort((a,b)=>a-b),qx=[xs[4],xs[xs.length-5]],qy=[ys[4],ys[ys.length-5]],H=Math.min(400,W*.72),X=v=>14+(v-qx[0])/(qx[1]-qx[0])*(W-28),Y=v=>H-14-(v-qy[0])/(qy[1]-qy[0])*(H-28);let s='';
 P.forEach((p,i)=>{const x=X(p[1]),y=Y(p[2]);if(x>0&&x<W&&y>0&&y<H)s+=`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="4.5" fill="rgb(${C[p[0]]})" opacity=".8" stroke="${V('ground')}" data-i="${p[0]}"/>`});
 D.vow.c.forEach((c,i)=>{const[dx,dy]={0:[26,-6],3:[-26,12],2:[-22,6],1:[14,-8]}[i]||[0,0];s+=`<text x="${X(c[0])+dx}" y="${Y(c[1])+5+dy}" text-anchor="middle" font-size="16" font-weight="700" fill="${V('ink')}" stroke="${V('ground')}" stroke-width="5" paint-order="stroke" pointer-events="none">${N[i]}</text>`});
 el.innerHTML=svg(W,H,s,'Latents of nine vowels in two dimensions; each vowel forms its own cloud');hover(el.firstChild,e=>{const i=e.target.dataset?.i;return i&&`the vowel of “${N[i]}”`})}
,
// ---- why Pocket TTS itself does not fit in font rules
swaps(el,W){const P=[['Pocket TTS, 8 bits',187,'about 190 million','link'],['Pocket TTS, 4 bits',11.7,'about 12 million','link'],['Pocket TTS, 2 bits',2.9,'about 3 million','link'],['Pocket TTF Tall',1.06,'1.1 million','rose']],wide=W>=620,a=wide?230:Math.min(200,W*.42),k=n=>a*Math.sqrt(n/187);let s='',H;
 const sq=(cx,y,q,c)=>R(cx-q/2,y,q,q,V(c),`rx="${Math.min(8,q/4)}"`);
 if(wide){const c=118,g=Math.min(28,(W-a-3*c)/3);let x=(W-a-3*c-3*g)/2;H=a+46;   // one row, standing on the same line, names centred below
  P.forEach(([n,m,v,col],i)=>{const w=i?c:a,q=k(m),cx=x+w/2;s+=sq(cx,a-q,q,col)+T(cx,a+22,n,'fill=ink font-weight="600" text-anchor="middle"')+T(cx,a+40,v,'text-anchor="middle"');x+=w+g})}
 else{const b=k(11.7),x=(W-a-b-22-116)/2,l=x+a+b+22;H=a+46;   // phones: the big one on the left, the small ones in a column
  P.forEach(([n,m,v,col],i)=>{const q=k(m),y=a*(i-.5)/3;s+=i?sq(x+a+14+b/2,y-q/2,q,col)+T(l,y-3,n,'fill=ink font-weight="600"')+T(l,y+15,v):sq(x+a/2,0,a,col)+T(x+a/2,a+22,n,'fill=ink font-weight="600" text-anchor="middle"')+T(x+a/2,a+40,v,'text-anchor="middle"')})}
 el.innerHTML=svg(W,H,s,'Swaps needed, to scale: '+P.map(p=>p[0]+': '+p[2]).join(', '))},
// ---- rounding a finished network against training with small numbers
bits(el,W){const P=[['Pocket TTS, 8 bits',.89,'link'],['Pocket TTS, 4 bits',.24,'link'],['Pocket TTS, 2 bits',0,'link']],l=W<520?128:170,w=W-l-48;let s='';P.forEach(([n,v,c],i)=>{const y=i*32;s+=T(0,y+17,n,'fill=ink')+R(l,y+2,Math.max(3,v*w),22,V(c),'rx="4"')+T(l+Math.max(3,v*w)+8,y+17,v.toFixed(2),'fill=ink font-weight="600"')});
 el.innerHTML=svg(W,P.length*32-6,s,'Match with the real heights: '+P.map(p=>p[0]+' '+p[1].toFixed(2)).join(', '))},
// ---- the small network as rules. Real memories of the third reader (first pass) of PocketTTF Tall on the word "cute", computed from its weights
memory(el,W){const L=[...'cute'],M=['022','021','011','001'],q=Math.min(170,W/4),x0=(W-4*q)/2,b=Math.min(20,q*.17),g=4,half=1.5*b+g,f=W<520?11:13;let s=mk();
 L.forEach((c,i)=>{const m=x0+(i+.5)*q,was=M[i+1]||'000';s+=`<text x="${m}" y="42" text-anchor="middle" font-size="42" fill="${V('ink')}">${c}</text>`;
  [...M[i]].forEach((v,k)=>{const x=m+(k-1)*(b+g)-b/2;s+=R(x,60,b,b,V('link'),`rx="4" opacity="${.15+v*.28}"`)+T(x+b/2,60+b+16,v,'text-anchor="middle"')});
  if(i<3)s+=arrow(`M${m+q-half-7} ${60+b/2}H${m+half+7}`);
  s+=T(m,60+b+46,`${was} + ${c}`,`text-anchor="middle" font-size="${f}"`)+T(m,60+b+64,`→ ${M[i]}`,`fill=ink font-weight="600" text-anchor="middle" font-size="${f}"`)});
 el.innerHTML=svg(W,60+b+70,s,'From right to left, each letter turns the memory into a new one: '+[3,2,1,0].map(i=>`${M[i+1]||'000'} and ${L[i]} give ${M[i]}`).join(', '))}
};
const go=async()=>{const els=[...document.querySelectorAll('[data-fig]')];if(!els.length)return;document.body.append(tip);let D;try{D=await(await fetch(here+'figures.json')).json()}catch{els.forEach(e=>e.textContent='This figure did not load. Reload the page to try again.');return}
 const draw=el=>{const W=Math.round(el.clientWidth);if(W&&W!==el.w){el.w=W;F[el.dataset.fig](el,W,D)}};const ro=new ResizeObserver(es=>es.forEach(e=>draw(e.target)));els.forEach(e=>{draw(e);ro.observe(e)})};
document.readyState==='loading'?addEventListener('DOMContentLoaded',go):go();
})();
