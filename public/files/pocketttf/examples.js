// Play buttons of the "More examples" part of the PocketTTF post.
(()=>{
// Play: the real Pocket TTS (Regular, voice Anna) says the line, and the line types itself in time with the voice.
// The full line is there from the start, as the font draws it. The script only uncovers it letter by letter, so the last frame is the line itself.
const PLAY='<svg viewBox="0 0 18 18" aria-hidden="true"><path d="M5 2.6v12.8L15.4 9z"/></svg>',STOP='<svg viewBox="0 0 18 18" aria-hidden="true"><path d="M4 4h10v10H4z"/></svg>';
const here=document.currentScript.src.replace(/[^/]*$/,''),root=document.querySelector('.ptx'),status=root.querySelector('.status'),still=matchMedia('(prefers-reduced-motion:reduce)'),lines=[];
let voice,job=null,id=0,ac;
function wake(){return voice??=(async()=>{const r=await fetch(here+'PocketTTF-Regular.ttf');if(!r.ok)throw Error('download failed');
  const all=+r.headers.get('content-length')||7858228,rd=r.body.getReader(),parts=[];let n=0;for(;;){const{done,value}=await rd.read();if(done)break;parts.push(value);n+=value.length;job?.b.style.setProperty('--p',Math.min(99,n/all*100)+'%')}
  const w=new Worker(here+'voice.js'),buf=await new Blob(parts).arrayBuffer();
  await new Promise((ok,no)=>{w.onmessage=e=>e.data.type==='ready'?ok():e.data.type==='error'&&no(Error(e.data.message));w.onerror=()=>no(Error('the voice did not start'));w.postMessage({type:'font',name:'Regular',buf},[buf])});return w})().catch(e=>{voice=null;throw e})}
function face(l,on,busy){l.b.innerHTML=on?STOP:PLAY;l.b.setAttribute('aria-label',(on?'Stop: ':'Play: ')+l.text);l.b.setAttribute('aria-busy',!!busy)}
function stop(){if(!job)return;const l=job;job=null;id++;l.src?.stop();l.src=null;cancelAnimationFrame(l.raf);l.el.style.clipPath='';face(l,false)}
// show the first n letters: all the lines above, and the current line up to letter n
function uncover(l,n){if(!n){l.el.style.clipPath='inset(100% 0 0 0)';return}
  const r=document.createRange(),q=l.el.getBoundingClientRect(),h=parseFloat(getComputedStyle(l.el).lineHeight);r.setStart(l.el.firstChild,n-1);r.setEnd(l.el.firstChild,n);
  const c=[...r.getClientRects()].pop();if(!c)return;const x=c.right-q.left,a=(c.top+c.bottom-h)/2-q.top,b=n<l.text.length?a+h:q.height+99,W=q.width+99;   // a, b: top and bottom of the current line
  l.el.style.clipPath=`polygon(-99px -99px,${W}px -99px,${W}px ${a}px,${x}px ${a}px,${x}px ${b}px,-99px ${b}px)`}
// all the sound of one line, with the time of each word
function say(w,l){const me=++id,F=[],cut=[],words=[...l.text.matchAll(/\S+/g)];return new Promise((ok,no)=>{w.onmessage=({data:m})=>{if(m.type==='error')return no(Error(m.message));if(m.id!==me)return;
  if(m.type==='frame')F[m.i]=m;if(m.type==='cut')cut.push(...m.words);if(m.type==='done')ok({F:F.slice(0,m.n),cut,words})};w.postMessage({type:'say',id:me,font:'Regular',voice:'anna',seed:1,quick:false,words:words.map(x=>({t:x[0]}))})})}
async function play(l){stop();job=l;ac??=new AudioContext({sampleRate:24000});ac.resume();face(l,true,true);l.b.style.setProperty('--p','0%');
 try{const w=await wake();if(job!==l)return;status.textContent='';const{F,cut,words}=await say(w,l);if(job!==l)return;if(!F.length)throw Error('no sound');
  const loud=i=>F[i>>3]?.env[8+(i&7)]||0,quiet=.012,when=[];   // when each letter appears, in seconds; silence around a word is skipped
  for(const[i,a0,b0]of cut){let a=a0,b=b0;while(b-a>5&&loud(a)<quiet)a++;while(b-a>5&&loud(b-1)<quiet)b--;const x=words[i],n=x[0].length;for(let k=0;k<n;k++)when[x.index+k]=(a+(b-a)*k/n)/100}
  let last=0;for(let k=0;k<l.text.length;k++)last=when[k]=Math.max(last,when[k]??last);
  const buf=ac.createBuffer(1,F.length*1920,24000),ch=buf.getChannelData(0);F.forEach((f,i)=>ch.set(f.pcm,i*1920));
  const src=l.src=ac.createBufferSource();src.buffer=buf;src.connect(ac.destination);face(l,true);
  if(!still.matches)uncover(l,0);
  const t0=ac.currentTime+.08;src.start(t0);src.onended=()=>{if(job===l)stop()};
  let shown=-1;const tick=()=>{if(job!==l)return;const t=ac.currentTime-t0;let n=0;while(n<when.length&&when[n]<=t)n++;if(n!==shown&&!still.matches){shown=n;uncover(l,n)}l.raf=requestAnimationFrame(tick)};tick()}
 catch(e){if(job===l)stop();status.textContent='The voice did not load. Press play to try again.';console.error(e)}}
root.querySelectorAll('figure').forEach(box=>{const el=box.querySelector('.tall'),cap=box.querySelector('figcaption'),b=document.createElement('button'),foot=document.createElement('div'),l={el,b,text:el.textContent};
 b.className='play';b.type='button';foot.className='foot';cap.replaceWith(foot);foot.append(b,cap);face(l,false);b.onclick=()=>job===l?stop():play(l);lines.push(l)});
})();
