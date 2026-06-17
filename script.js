/* ============================================================
   HELIA BIRTHDAY — script.js
   Canvas engines, scene transitions, typewriter, fireworks
   ============================================================ */

'use strict';

const $ = id => document.getElementById(id);
const qsa = sel => document.querySelectorAll(sel);
const rand = (min, max) => Math.random() * (max - min) + min;
const randInt = (min, max) => Math.floor(rand(min, max + 1));
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const delay = ms => new Promise(res => setTimeout(res, ms));

// ─── AUDIO ───────────────────────────────────────────────────
let audioCtx = null;
function getAudioCtx() {
  if (!audioCtx) {
    try { audioCtx = new (window.AudioContext || window.webkitAudioContext)(); } catch(e) {}
  }
  return audioCtx;
}
function playTone(freq, type = 'sine', duration = 0.8, vol = 0.12, delay_s = 0) {
  const ctx = getAudioCtx(); if (!ctx) return;
  const osc = ctx.createOscillator(), gain = ctx.createGain();
  osc.connect(gain); gain.connect(ctx.destination);
  osc.type = type; osc.frequency.value = freq;
  const t = ctx.currentTime + delay_s;
  gain.gain.setValueAtTime(0, t);
  gain.gain.linearRampToValueAtTime(vol, t + 0.05);
  gain.gain.exponentialRampToValueAtTime(0.001, t + duration);
  osc.start(t); osc.stop(t + duration + 0.1);
}
function playWhistle() {
  [480, 600, 720].forEach((f, i) => playTone(f, 'sine', 2.5, 0.1, i * 0.05));
  [240, 300].forEach((f, i) => playTone(f, 'sine', 2, 0.06, i * 0.08));
}
function playChime() {
  [523, 659, 784, 1047].forEach((f, i) => playTone(f, 'sine', 1.5, 0.08, i * 0.12));
}
function playBirthdayBell() {
  [784, 988, 1175, 1319].forEach((f, i) => playTone(f, 'triangle', 1.8, 0.1, i * 0.15));
}

// ─── LOADING ─────────────────────────────────────────────────
(function initLoading() {
  const screen = $('loading-screen');
  const bar = $('loading-bar');
  const pct = $('loading-pct');
  const canvas = $('loading-canvas');
  const ctx = canvas.getContext('2d');

  function resize() { canvas.width = window.innerWidth; canvas.height = window.innerHeight; }
  resize(); window.addEventListener('resize', resize);

  const stars = Array.from({ length: 200 }, () => ({
    x: rand(0,1), y: rand(0,1), r: rand(0.5,2),
    op: rand(0.2,0.9), speed: rand(0.001,0.003)
  }));

  let animId;
  function draw() {
    const w = canvas.width, h = canvas.height;
    ctx.clearRect(0,0,w,h);
    const g = ctx.createLinearGradient(0,0,0,h);
    g.addColorStop(0,'#04060f'); g.addColorStop(1,'#080d1e');
    ctx.fillStyle = g; ctx.fillRect(0,0,w,h);
    stars.forEach(s => {
      s.op += s.speed * (Math.random() > 0.5 ? 1 : -1);
      s.op = clamp(s.op, 0.1, 1);
      ctx.beginPath(); ctx.arc(s.x*w, s.y*h, s.r, 0, Math.PI*2);
      ctx.fillStyle = `rgba(180,200,255,${s.op})`; ctx.fill();
    });
    animId = requestAnimationFrame(draw);
  }
  draw();

  let progress = 0;
  const iv = setInterval(() => {
    progress += rand(1.5, 4.5);
    if (progress >= 100) progress = 100;
    bar.style.width = progress + '%';
    pct.textContent = Math.floor(progress) + '٪';
    if (progress >= 100) {
      clearInterval(iv);
      setTimeout(() => {
        cancelAnimationFrame(animId);
        screen.style.transition = 'opacity 1.5s ease';
        screen.style.opacity = '0';
        setTimeout(() => { screen.style.display = 'none'; initOpeningScene(); }, 1500);
      }, 500);
    }
  }, 60);
})();

// ─── OPENING ─────────────────────────────────────────────────
function initOpeningScene() {
  const scene = $('opening');
  scene.style.display = 'flex';
  scene.style.opacity = '0';
  scene.style.transition = 'opacity 2s ease';
  requestAnimationFrame(() => { scene.style.opacity = '1'; });

  // Canvas stars + moon
  const canvas = $('opening-canvas');
  const ctx = canvas.getContext('2d');
  function resize() { canvas.width = window.innerWidth; canvas.height = window.innerHeight; }
  resize(); window.addEventListener('resize', resize);

  // DOM stars
  const sf = $('stars-field');
  for (let i = 0; i < 180; i++) {
    const s = document.createElement('div'); s.className = 'star';
    const size = rand(0.8, 2.5);
    s.style.cssText = `width:${size}px;height:${size}px;top:${rand(0,60)}%;left:${rand(0,100)}%;--base-op:${rand(0.2,0.8)};--dur:${rand(2,6)}s;--delay:${rand(0,5)}s;`;
    sf.appendChild(s);
  }

  // Fireflies
  for (let i = 0; i < 22; i++) {
    const f = document.createElement('div'); f.className = 'firefly';
    f.style.cssText = `left:${rand(10,90)}%;top:${rand(40,90)}%;--ffdur:${rand(7,16)}s;--ffdelay:${rand(0,10)}s;--ffdx:${rand(-80,80)}px;--ffdy:${rand(-120,-40)}px;`;
    scene.appendChild(f);
  }

  const particles = Array.from({ length: 60 }, () => ({
    x: rand(0,1), y: rand(0,1), r: rand(1,4),
    vx: rand(-0.0002,0.0002), vy: rand(-0.0003,0),
    op: rand(0.1,0.5), col: `rgba(${randInt(180,255)},${randInt(180,255)},255,`
  }));
  let moonT = 0;

  function drawOpening() {
    const w = canvas.width, h = canvas.height;
    ctx.clearRect(0,0,w,h);
    moonT += 0.005;
    const mx = w*0.72, my = h*0.18, mr = Math.min(w,h)*0.045;
    const mg = ctx.createRadialGradient(mx,my,mr*0.2,mx,my,mr*3);
    mg.addColorStop(0,`rgba(200,220,255,${0.12+Math.sin(moonT)*0.04})`);
    mg.addColorStop(1,'transparent');
    ctx.fillStyle = mg; ctx.fillRect(0,0,w,h);
    ctx.beginPath(); ctx.arc(mx,my,mr,0,Math.PI*2);
    ctx.fillStyle='#c8d8f0'; ctx.fill();
    particles.forEach(p => {
      p.x += p.vx; p.y += p.vy;
      if (p.x<0) p.x=1; if (p.x>1) p.x=0; if (p.y<0) p.y=1;
      ctx.beginPath(); ctx.arc(p.x*w, p.y*h, p.r, 0, Math.PI*2);
      ctx.fillStyle = p.col+p.op+')'; ctx.fill();
    });
    requestAnimationFrame(drawOpening);
  }
  drawOpening();

  setTimeout(() => $('station-sign').classList.add('visible'), 800);
  setTimeout(() => $('opening-quote').classList.add('visible'), 2000);
  setTimeout(() => $('opening-arrival').classList.add('visible'), 3800);
  setTimeout(() => $('ticket').classList.add('visible'), 5200);

  $('board-btn').addEventListener('click', () => { getAudioCtx(); startTrainArrival(); });
}

// ─── TRAIN ARRIVAL ───────────────────────────────────────────
async function startTrainArrival() {
  const opening = $('opening'), arrival = $('train-arrival');
  opening.style.transition = 'opacity 1.2s ease'; opening.style.opacity = '0';
  await delay(1200); opening.style.display = 'none';

  arrival.classList.remove('hidden');
  arrival.style.opacity = '0'; arrival.style.transition = 'opacity 1.5s ease';
  requestAnimationFrame(() => { arrival.style.opacity = '1'; });

  const canvas = $('arrival-canvas'), ctx = canvas.getContext('2d');
  function resize() { canvas.width = window.innerWidth; canvas.height = window.innerHeight; }
  resize(); window.addEventListener('resize', resize);

  await delay(600); playWhistle();

  const lw = $('train-lights');
  [-60,60].forEach(() => { const l = document.createElement('div'); l.className='train-light'; lw.appendChild(l); });

  let scale = 0.02, brightness = 0;
  const stars = Array.from({length:150},()=>({x:rand(0,1),y:rand(0,0.6),r:rand(0.5,2),op:rand(0.2,0.8)}));

  function drawArrival() {
    const w=canvas.width, h=canvas.height;
    ctx.clearRect(0,0,w,h);
    const g=ctx.createLinearGradient(0,0,0,h);
    g.addColorStop(0,'#04060f'); g.addColorStop(1,'#080d1e');
    ctx.fillStyle=g; ctx.fillRect(0,0,w,h);
    stars.forEach(s=>{ctx.beginPath();ctx.arc(s.x*w,s.y*h,s.r,0,Math.PI*2);ctx.fillStyle=`rgba(180,200,255,${s.op})`;ctx.fill();});
    const fg=ctx.createRadialGradient(w/2,h*0.7,0,w/2,h*0.7,w*0.8);
    fg.addColorStop(0,`rgba(20,50,120,${0.15+brightness*0.2})`);fg.addColorStop(1,'transparent');
    ctx.fillStyle=fg; ctx.fillRect(0,0,w,h);
    if(scale>0.1){
      const tw=w*scale*3,th=h*scale*2,tx=w/2-tw/2,ty=h*0.55-th;
      ctx.fillStyle=`rgba(10,8,6,${clamp(scale*5,0,0.95)})`;
      ctx.beginPath(); if(ctx.roundRect) ctx.roundRect(tx,ty,tw,th,8); else ctx.rect(tx,ty,tw,th);
      ctx.fill();
      ctx.fillRect(tx+tw*0.7,ty-th*0.3,tw*0.08,th*0.3);
      const wg=ctx.createRadialGradient(w/2,ty+th/2,0,w/2,ty+th/2,tw*0.4);
      wg.addColorStop(0,`rgba(245,200,66,${clamp(scale*3,0,0.6)})`);wg.addColorStop(1,'transparent');
      ctx.fillStyle=wg; ctx.fillRect(0,0,w,h);
    }
    const hg=ctx.createRadialGradient(w/2,h*0.55,0,w/2,h*0.55,w*0.7*scale*8);
    hg.addColorStop(0,`rgba(255,240,200,${clamp(brightness,0,0.8)})`);
    hg.addColorStop(0.2,`rgba(245,200,66,${clamp(brightness*0.5,0,0.4)})`);
    hg.addColorStop(1,'transparent');
    ctx.fillStyle=hg; ctx.fillRect(0,0,w,h);
    ctx.strokeStyle=`rgba(180,150,100,${clamp(scale*4,0,0.4)})`;
    ctx.lineWidth=scale*w*0.08;
    ctx.beginPath();ctx.moveTo(w/2-scale*w*0.06,h*0.55);ctx.lineTo(0,h);ctx.stroke();
    ctx.beginPath();ctx.moveTo(w/2+scale*w*0.06,h*0.55);ctx.lineTo(w,h);ctx.stroke();
    scale=Math.min(scale+0.003,1.2); brightness=Math.min(brightness+0.006,1);
  }
  const iv = setInterval(drawArrival, 16);

  await delay(5000);
  clearInterval(iv); playChime();
  arrival.style.transition='opacity 1.5s ease'; arrival.style.opacity='0';
  await delay(1500); arrival.classList.add('hidden');
  startJourney();
}

// ─── JOURNEY (chapter switching) ─────────────────────────────
let currentChapter = 1;

function startJourney() {
  const journey = $('journey');
  journey.classList.remove('hidden');
  journey.style.opacity='0'; journey.style.transition='opacity 1.5s ease';
  requestAnimationFrame(()=>{ journey.style.opacity='1'; });

  // Background canvas: moving landscape
  const canvas = $('journey-canvas'), ctx = canvas.getContext('2d');
  function resize(){ canvas.width=window.innerWidth; canvas.height=window.innerHeight; }
  resize(); window.addEventListener('resize',resize);

  const treeLayer = Array.from({length:30},()=>({
    x:rand(0,1),h:rand(0.12,0.28),w:rand(0.015,0.03),
    speed:rand(0.0002,0.0005),
    col:`hsl(${randInt(200,240)},${randInt(20,40)}%,${randInt(8,18)}%)`
  }));
  const skyStars = Array.from({length:200},()=>({
    x:rand(0,1),y:rand(0,0.6),r:rand(0.5,2.5),op:rand(0.1,0.9),
    tw:rand(0.002,0.008),td:1
  }));
  let offsetX=0;

  function drawJourney(){
    const w=canvas.width,h=canvas.height;
    ctx.clearRect(0,0,w,h);
    const g=ctx.createLinearGradient(0,0,0,h*0.7);
    g.addColorStop(0,'#03050c');g.addColorStop(0.5,'#060a18');g.addColorStop(1,'#0a1228');
    ctx.fillStyle=g;ctx.fillRect(0,0,w,h*0.7);
    skyStars.forEach(s=>{
      s.op+=s.tw*s.td; if(s.op>0.9||s.op<0.1)s.td*=-1;
      ctx.beginPath();ctx.arc(s.x*w,s.y*h*0.6,s.r,0,Math.PI*2);
      ctx.fillStyle=`rgba(180,210,255,${s.op})`;ctx.fill();
    });
    const mx=w*0.82,my=h*0.12,mr=Math.min(w,h)*0.04;
    const mg=ctx.createRadialGradient(mx,my,mr*0.3,mx,my,mr*3.5);
    mg.addColorStop(0,'rgba(200,220,255,0.12)');mg.addColorStop(1,'transparent');
    ctx.fillStyle=mg;ctx.fillRect(0,0,w,h);
    ctx.beginPath();ctx.arc(mx,my,mr,0,Math.PI*2);ctx.fillStyle='#c8d8f0';ctx.fill();
    ctx.fillStyle='#060810';ctx.beginPath();ctx.moveTo(0,h*0.6);
    for(let i=0;i<=20;i++){
      const px=(i/20)*w+(offsetX*0.3%w);
      const py=h*(0.45-0.18*Math.sin(i*0.9+offsetX*0.001));
      i===0?ctx.moveTo(px,py):ctx.lineTo(px,py);
    }
    ctx.lineTo(w,h);ctx.lineTo(0,h);ctx.closePath();ctx.fill();
    const fg=ctx.createLinearGradient(0,h*0.55,0,h*0.75);
    fg.addColorStop(0,'rgba(20,40,100,0.22)');fg.addColorStop(1,'transparent');
    ctx.fillStyle=fg;ctx.fillRect(0,h*0.55,w,h*0.2);
    treeLayer.forEach(t=>{
      const bx=((t.x+offsetX*t.speed)%1)*w,bh=t.h*h,bw=t.w*w;
      ctx.fillStyle=t.col;
      ctx.beginPath();ctx.moveTo(bx,h*0.72-bh);ctx.lineTo(bx-bw,h*0.72);ctx.lineTo(bx+bw,h*0.72);ctx.closePath();ctx.fill();
      ctx.fillRect(bx-bw*0.15,h*0.72,bw*0.3,bh*0.2);
    });
    const gg=ctx.createLinearGradient(0,h*0.72,0,h);
    gg.addColorStop(0,'#080c16');gg.addColorStop(1,'#040608');
    ctx.fillStyle=gg;ctx.fillRect(0,h*0.72,w,h*0.28);
    ctx.strokeStyle='rgba(180,150,100,0.2)';ctx.lineWidth=2;
    ctx.setLineDash([20,15]);
    ctx.beginPath();ctx.moveTo(w/2-40,h*0.72);ctx.lineTo(0,h);ctx.stroke();
    ctx.beginPath();ctx.moveTo(w/2+40,h*0.72);ctx.lineTo(w,h);ctx.stroke();
    ctx.setLineDash([]);
    for(let i=0;i<5;i++){
      const lx=((offsetX*0.0008+i*0.2)%1)*w,ly=h*0.68;
      const lg=ctx.createRadialGradient(lx,ly,0,lx,ly,40);
      lg.addColorStop(0,'rgba(245,200,66,0.25)');lg.addColorStop(1,'transparent');
      ctx.fillStyle=lg;ctx.fillRect(lx-40,ly-40,80,80);
    }
    offsetX+=1.2;
    requestAnimationFrame(drawJourney);
  }
  drawJourney();

  // Floating particles for each chapter
  const colMap = {
    moon:  ['rgba(180,210,255,','rgba(200,230,255,','rgba(150,190,240,'],
    gold:  ['rgba(245,200,66,','rgba(255,220,100,','rgba(200,160,50,'],
    rose:  ['rgba(242,161,179,','rgba(255,180,200,','rgba(210,140,160,'],
    star:  ['rgba(255,255,200,','rgba(240,230,180,','rgba(200,220,255,']
  };
  qsa('.floating-particles').forEach(container=>{
    const cols=colMap[container.dataset.color]||colMap.star;
    for(let i=0;i<24;i++){
      const d=document.createElement('div'); d.className='fp-dot';
      const col=cols[randInt(0,2)],size=rand(2,7);
      d.style.cssText=`width:${size}px;height:${size}px;left:${rand(10,90)}%;top:${rand(40,80)}%;background:${col}${rand(0.4,0.9)});box-shadow:0 0 ${size*3}px ${col}0.4);--fdur:${rand(4,10)}s;--fdelay:${rand(0,8)}s;--fop:${rand(0.3,0.7)};--fdx:${rand(-60,60)}px;`;
      container.appendChild(d);
    }
  });

  // Wire up "next chapter" buttons
  qsa('.next-chapter-btn').forEach(btn=>{
    btn.addEventListener('click',()=>{
      const next=btn.dataset.next;
      if(next==='tunnel'){
        goToTunnel($('journey'));
      } else {
        goToChapter(parseInt(next));
      }
    });
  });

  // Show first chapter
  showChapter(1);
}

function showChapter(n) {
  // Hide all chapters
  qsa('.chapter').forEach(ch=>{
    ch.classList.remove('active-chapter');
  });
  // Show target
  const target = $('ch'+n);
  if (target) {
    target.classList.add('active-chapter');
    currentChapter = n;
  }
  // Update dots
  qsa('.cdot').forEach(dot=>{
    dot.classList.toggle('active', parseInt(dot.dataset.ch)===n);
  });
  playChime();
}

function goToChapter(n) {
  // Fade out current
  const cur = $('ch'+currentChapter);
  cur.style.transition='opacity 0.5s ease';
  cur.style.opacity='0';
  setTimeout(()=>{
    cur.style.opacity='';
    cur.style.transition='';
    showChapter(n);
  }, 500);
}

async function goToTunnel(journey) {
  journey.style.transition='opacity 2s ease'; journey.style.opacity='0';
  await delay(2000); journey.classList.add('hidden');
  startTunnel();
}

// ─── TUNNEL ──────────────────────────────────────────────────
async function startTunnel() {
  const tunnel=$('tunnel');
  tunnel.classList.remove('hidden');
  tunnel.style.opacity='0'; tunnel.style.transition='opacity 2s ease';
  requestAnimationFrame(()=>{ tunnel.style.opacity='1'; });

  const canvas=$('tunnel-canvas'),ctx=canvas.getContext('2d');
  function resize(){canvas.width=window.innerWidth;canvas.height=window.innerHeight;}
  resize(); window.addEventListener('resize',resize);

  let tunnelT=0;
  function drawTunnel(){
    const w=canvas.width,h=canvas.height;
    ctx.clearRect(0,0,w,h); ctx.fillStyle='#010206'; ctx.fillRect(0,0,w,h);
    for(let i=20;i>0;i--){
      const r=(i/20)*Math.min(w,h)*0.55*(1+0.04*Math.sin(tunnelT+i));
      const alpha=clamp((20-i)/20*0.3,0,0.3);
      ctx.beginPath(); ctx.arc(w/2,h/2,r,0,Math.PI*2);
      ctx.strokeStyle=`rgba(40,80,160,${alpha})`; ctx.lineWidth=1.5; ctx.stroke();
    }
    tunnelT+=0.02;
    requestAnimationFrame(drawTunnel);
  }
  drawTunnel();

  const tp=$('tunnel-particles');
  for(let i=0;i<40;i++){
    const d=document.createElement('div'); d.className='t-particle';
    const size=rand(2,6),isGold=Math.random()>0.5;
    d.style.cssText=`width:${size}px;height:${size}px;left:${rand(5,95)}%;top:${rand(5,95)}%;background:${isGold?'rgba(245,200,66,':'rgba(180,210,255,'}${rand(0.3,0.8)});box-shadow:0 0 ${size*4}px ${isGold?'rgba(245,200,66,':'rgba(180,210,255,'}0.4);--tpdur:${rand(6,14)}s;--tpdelay:${rand(0,8)}s;--tpop:${rand(0.2,0.5)};--tpdx:${rand(-100,100)}px;--tpdy:${rand(-150,-50)}px;`;
    tp.appendChild(d);
  }

  await delay(2000);
  const lw=$('letter-wrap'); lw.classList.add('visible');
  await delay(500);
  await typewriteLetter();
  await delay(1500);
  tunnel.style.transition='opacity 2s ease'; tunnel.style.opacity='0';
  await delay(2000); tunnel.classList.add('hidden');
  startCelebration();
}

// ─── LETTER ──────────────────────────────────────────────────
const LETTER = `هلیا،\n\nامشب تولد ۲۱ سالگی توست.\n\nشاید این فقط یک سایت باشه.\n\nاما پشت هر بخش آن\nچند ساعت فکر،\nچند ساعت ساختن\nو یک عالمه آرزوی خوب برای تو وجود داره.\n\nامیدوارم سال جدید زندگیت\nآروم‌تر،\nقشنگ‌تر\nو مهربون‌تر از سال قبل باشه.\n\nامیدوارم کمتر خسته بشی.\n\nبیشتر بخندی.\n\nو هر چیزی که قلبت میخواد\nیک قدم به تو نزدیک‌تر بشه.\n\nتولدت مبارک هلیا 🎂`;

async function typewriteLetter() {
  const body=$('letter-body');
  const cursor=document.createElement('span'); cursor.className='cursor-blink'; body.appendChild(cursor);
  for(let i=0;i<LETTER.length;i++){
    const ch=LETTER[i];
    if(ch==='\n'){ body.insertBefore(document.createElement('br'),cursor); }
    else{ const s=document.createElement('span'); s.textContent=ch; body.insertBefore(s,cursor); }
    const wait=ch==='\n'?180:(ch==='،'||ch==='.')? 280:rand(20,55);
    await delay(wait);
  }
  cursor.remove();
}

// ─── CELEBRATION ─────────────────────────────────────────────
async function startCelebration() {
  const cel=$('celebration');
  cel.classList.remove('hidden');
  cel.style.opacity='0'; cel.style.transition='opacity 2s ease';
  requestAnimationFrame(()=>{ cel.style.opacity='1'; });
  playBirthdayBell();
  setTimeout(()=>playBirthdayBell(),800);
  setTimeout(()=>playBirthdayBell(),1600);
  initFireworks($('fireworks-canvas'));
  initLanterns($('lanterns-canvas'));
}

// ─── FIREWORKS ───────────────────────────────────────────────
function initFireworks(canvas){
  const ctx=canvas.getContext('2d');
  function resize(){canvas.width=window.innerWidth;canvas.height=window.innerHeight;}
  resize(); window.addEventListener('resize',resize);

  const rockets=[], explosions=[];
  const COLORS=['#f5c842','#e8a832','#f2a1b3','#a8c4e8','#ffffff','#ff8c69','#98fb98','#dda0dd','#ffe4b5','#b0e0e6'];

  function hexToRgba(hex,alpha){
    const r=parseInt(hex.slice(1,3),16),g=parseInt(hex.slice(3,5),16),b=parseInt(hex.slice(5,7),16);
    return `rgba(${r},${g},${b},${alpha})`;
  }

  class Particle{
    constructor(x,y,color){
      this.x=x;this.y=y;
      const angle=rand(0,Math.PI*2),speed=rand(1.5,8);
      this.vx=Math.cos(angle)*speed;this.vy=Math.sin(angle)*speed;
      this.alpha=1;this.decay=rand(0.012,0.025);
      this.r=rand(1.5,3.5);this.color=color;this.gravity=rand(0.04,0.12);
    }
    update(){this.vx*=0.97;this.vy+=this.gravity;this.x+=this.vx;this.y+=this.vy;this.alpha-=this.decay;}
    draw(){ctx.beginPath();ctx.arc(this.x,this.y,this.r,0,Math.PI*2);ctx.fillStyle=hexToRgba(this.color,this.alpha);ctx.fill();}
    get alive(){return this.alpha>0;}
  }

  class Explosion{
    constructor(x,y,color){
      this.particles=Array.from({length:randInt(80,130)},()=>new Particle(x,y,color));
      for(let i=0;i<20;i++){const sp=new Particle(x,y,'#ffffff');sp.vx*=0.5;sp.vy*=0.5;sp.r=1;this.particles.push(sp);}
      playTone(rand(400,800),'triangle',0.6,0.06);
    }
    update(){this.particles.forEach(p=>p.update());}
    draw(){this.particles.forEach(p=>{if(p.alive)p.draw();});}
    get alive(){return this.particles.some(p=>p.alive);}
  }

  class Rocket{
    constructor(){
      this.x=rand(canvas.width*0.1,canvas.width*0.9);
      this.y=canvas.height+10;
      this.targetY=rand(canvas.height*0.1,canvas.height*0.45);
      this.vy=rand(-14,-10);this.vx=rand(-1.5,1.5);
      this.trail=[];this.color=COLORS[randInt(0,COLORS.length-1)];this.alive=true;
    }
    update(){
      this.trail.push({x:this.x,y:this.y});
      if(this.trail.length>18)this.trail.shift();
      this.vy+=0.3;this.x+=this.vx;this.y+=this.vy;
      if(this.vy>=0||this.y<=this.targetY){this.alive=false;explosions.push(new Explosion(this.x,this.y,this.color));}
    }
    draw(){
      this.trail.forEach((p,i)=>{
        const alpha=(i/this.trail.length)*0.8,r=(i/this.trail.length)*3;
        ctx.beginPath();ctx.arc(p.x,p.y,r,0,Math.PI*2);
        ctx.fillStyle=hexToRgba(this.color,alpha);ctx.fill();
      });
    }
  }

  let iv=setInterval(()=>{if(rockets.filter(r=>r.alive).length<4)rockets.push(new Rocket());},600);
  setTimeout(()=>{clearInterval(iv);setInterval(()=>rockets.push(new Rocket()),2000);},20000);

  function draw(){
    ctx.fillStyle='rgba(4,6,15,0.22)';ctx.fillRect(0,0,canvas.width,canvas.height);
    rockets.forEach(r=>{if(r.alive){r.update();r.draw();}});
    explosions.forEach(e=>{e.update();e.draw();});
    for(let i=rockets.length-1;i>=0;i--)if(!rockets[i].alive)rockets.splice(i,1);
    for(let i=explosions.length-1;i>=0;i--)if(!explosions[i].alive)explosions.splice(i,1);
    requestAnimationFrame(draw);
  }
  draw();
}

// ─── LANTERNS ────────────────────────────────────────────────
function initLanterns(canvas){
  const ctx=canvas.getContext('2d');
  function resize(){canvas.width=window.innerWidth;canvas.height=window.innerHeight;}
  resize(); window.addEventListener('resize',resize);

  const lanterns=[];
  class Lantern{
    constructor(){
      this.x=rand(0,canvas.width);this.y=canvas.height+20;
      this.size=rand(16,32);this.vy=rand(-0.8,-0.4);this.vx=rand(-0.3,0.3);
      this.sway=rand(0.005,0.02);this.swayAmt=rand(8,24);this.t=rand(0,Math.PI*2);this.alpha=0;
      this.color=[{r:245,g:200,b:66},{r:255,g:160,b:80},{r:255,g:220,b:120}][randInt(0,2)];
    }
    update(){this.t+=this.sway;this.x+=this.vx+Math.sin(this.t)*0.5;this.y+=this.vy;this.alpha=Math.min(this.alpha+0.01,0.85);}
    draw(){
      const{x,y,size,color,alpha}=this,{r,g,b}=color;
      const grd=ctx.createRadialGradient(x,y,0,x,y,size*3);
      grd.addColorStop(0,`rgba(${r},${g},${b},${alpha*0.3})`);grd.addColorStop(1,'transparent');
      ctx.fillStyle=grd;ctx.beginPath();ctx.arc(x,y,size*3,0,Math.PI*2);ctx.fill();
      ctx.fillStyle=`rgba(${r},${g},${b},${alpha})`;
      ctx.beginPath();ctx.ellipse(x,y,size*0.55,size*0.75,0,0,Math.PI*2);ctx.fill();
      ctx.strokeStyle=`rgba(${r},${g},${b},${alpha*0.4})`;ctx.lineWidth=1;
      ctx.beginPath();ctx.moveTo(x,y+size*0.75);ctx.lineTo(x,y+size*1.1);ctx.stroke();
      const ig=ctx.createRadialGradient(x,y-size*0.1,0,x,y,size*0.5);
      ig.addColorStop(0,`rgba(255,255,255,${alpha*0.6})`);ig.addColorStop(1,'transparent');
      ctx.fillStyle=ig;ctx.beginPath();ctx.ellipse(x,y,size*0.4,size*0.55,0,0,Math.PI*2);ctx.fill();
    }
    get alive(){return this.y>-this.size*4;}
  }
  setInterval(()=>{if(lanterns.filter(l=>l.alive).length<20)lanterns.push(new Lantern());},500);
  function draw(){
    ctx.clearRect(0,0,canvas.width,canvas.height);
    lanterns.forEach(l=>{l.update();if(l.alive)l.draw();});
    for(let i=lanterns.length-1;i>=0;i--)if(!lanterns[i].alive)lanterns.splice(i,1);
    requestAnimationFrame(draw);
  }
  draw();
}
