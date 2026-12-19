const $ = selector => document.querySelector(selector);
const stage = $('#stage');
const gate = $('.projection-screen');
const reels = [...document.querySelectorAll('.reel-control')];
const site = window.workIndex;
const items = site.items;
const number = n => String(n).padStart(2,'0');
const repeat = (n, draw) => Array.from({length:n}, (_,i)=>draw(i)).join('');
const quiet = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const titleOf = slug => items.find(p=>p.slug===slug).title;

// Links: "→" stays on the site; "↗" leaves it, in a new tab; the email address carries no glyph.
const internal = (label, href, cls='go') => `<a class="${cls}" href="${href}">${label} <span aria-hidden="true">→</span></a>`;
const external = (label, href) => `<a href="${href}" target="_blank" rel="noreferrer">${label} <span aria-hidden="true">↗</span><span class="visually-hidden"> (opens in new tab)</span></a>`;

// A technical plate with independently driven film spools.
function projector(){
  const reel = (x,y,r) => `<g transform="translate(${x} ${y}) scale(${r/80})">
    <g class="spin">
    ${[80,77,72,69,21,18,12,6,3].map(r=>`<circle r="${r}"/>`).join('')}
    ${repeat(6,i=>`<g transform="rotate(${60*i})">
    <path d="M-17 -60 Q0 -67 17 -60 Q23 -58 20 -51 L10 -31 Q0 -20 -10 -31 L-20 -51 Q-23 -58 -17 -60Z" fill="#eed4a5"/>
    <path d="M-19 -54 Q-3 -64 19 -56 M-15 -44 L-9 -32 Q0 -22 9 -32 M0 -19V-11"/>
    <circle cy="-72" r="2.5" fill="currentColor"/>
    <path d="M12 -21 L33 -57 L38 -54 L16 -19Z" fill="url(#hatch)"/>
    </g>`)}
    ${repeat(96,i=>`<path transform="rotate(${i*3.75})" d="M0 -76v3"/>`)}
    </g><path d="M-92 0H92M0 -92V92" opacity=".4" stroke-dasharray="5 3"/></g>`;
  return `<svg class="diagram" viewBox="0 0 460 490" aria-hidden="true" stroke="currentColor" fill="none" stroke-width="1.25" stroke-linejoin="round">
  <defs><pattern id="hatch" width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(30)"><path d="M1 0v4" stroke="currentColor" opacity=".7"/></pattern></defs>
  <g opacity=".5" stroke-width=".8"><circle cx="240" cy="233" r="198"/><circle cx="240" cy="233" r="193" stroke-dasharray="3 7"/>
  <path d="M10 233H454 M240 10V458 M48 422L427 43M44 60L433 415 M70 98H436V395H70Z"/>
  ${repeat(120,i=>`<path transform="rotate(${i*3} 240 233)" d="M240 35v${i%5?4:12}"/>`)}
  </g>
  <path d="M169 213L122 128H138L199 210M314 204L350 125H334L287 215" fill="url(#hatch)"/>
  <path d="M140 55L347 78M140 58L347 81M61 155L122 271M65 155L126 271M405 144L361 238M409 144L365 238" />
  ${reel(141,137,82)}${reel(345,143,65)}
  <g fill="#daba87"><rect x="123" y="214" width="233" height="121" rx="8"/><rect x="135" y="221" width="211" height="106" rx="5"/>
  <path d="M124 221L110 229V319L124 331Z M356 236H375V302H356Z M110 251H66L45 238V304L66 289H110Z"/>
  <path d="M123 335H359V345H123Z M174 345H306L275 365H205Z M206 366H274V378H206Z M219 378L170 437H157L197 378Z M261 378L310 437H323L283 378Z M233 378H247V442H233Z"/>
  </g><g fill="url(#hatch)"><path d="M124 221L110 229V319L124 331Z M135 301H346V327H135Z M355 236H375V302H355Z M110 274H66L45 286V304L66 289H110Z M123 335H359V345H123Z M174 345H306L275 365H205Z M219 378L170 437H157L197 378Z M261 378L310 437H323L283 378Z M233 378H247V442H233Z"/></g>
  <path d="M45 238H37V304H45Z M65 248H73V293H65Z M100 248H105V293H100Z M147 232H261V316H147Z M151 236H257V312H151Z M273 232H335V315H273Z"/>
  ${repeat(8,i=>`<path d="M282 ${242+i*7}h44v2h-44Z"/>`)}
  ${repeat(7,i=>`<path d="M${76+i*3} 251v38"/>`)}
  <circle cx="204" cy="273" r="33"/><circle cx="204" cy="273" r="28"/><circle cx="204" cy="273" r="9"/>
  ${repeat(24,i=>`<path transform="rotate(${i*15} 204 273)" d="M204 240v7"/>`)}
  <path d="M202 269L244 290L240 297L200 277Z" fill="#e3c48f"/><circle cx="244" cy="294" r="7" fill="currentColor"/>
  <path d="M38 245L2 222M38 296L2 319M163 439H330M96 71L70 33H29M372 271L410 311H453M174 383L132 414H69"/>
  <g font-family="Georgia" font-size="17" font-style="italic" fill="currentColor" stroke="none"><text x="31" y="27">Fig. I</text><text x="420" y="304">b.</text><text x="77" y="407">c.</text><text x="240" y="473" text-anchor="middle" letter-spacing="2">Il proiettore</text></g></svg>`;
}

// Small machine sketches that ink in beside a Selected Work row on hover (desktop only).
const minis = {
 syncflow:'M6 16h34v24H6zM6 16l17 13 17-13M46 28h16m-5-5 5 5-5 5M90 28m-13 0a13 13 0 1 0 26 0a13 13 0 1 0-26 0M90 12v-5m0 42v-5m16-16h5m-42 0h5m27-11 4-4m-34 30 4-4m0-22-4-4m30 30 4 4',
 'pulse-studio':'M6 12h36v32H6zM6 21h36M18 12v32M30 12v32M6 32h36M86 28m-18 0a18 18 0 1 0 36 0a18 18 0 1 0-36 0M86 10v36M68 28h36M73 15l26 26M99 15 73 41M48 28h12',
 'six-days':'M30 30m-20 0a20 20 0 1 0 40 0a20 20 0 1 0-40 0M30 30V16m0 14 9 6M60 14v32m8-32v32m8-32v32m8-32v32m8-32v32m-48 4 52-36',
 'sales-report':'M6 8h40v40H6zM6 18h40M6 28h40M6 38h40M20 8v40M60 48V30m12 18V20m12 28V26m12 22V12M56 48h48',
 vintage:'M8 40a22 22 0 0 1 44 0M30 40l12-14M12 32l4 2m4-12 3 4m10-7v5m10-2-3 4M60 40a22 22 0 0 1 44 0M82 40l-8-17M64 32l4 2m4-12 3 4m10-7v5m10-2-3 4M8 44h96',
 fixes:'M18 8l14 40M46 8 32 48M22 18a12 12 0 0 1 20 0M28 40h8M60 44l26-26m0 0 6-14 12 2-6 12-12 6m-26 20-4 4 4 4 4-4'
};
const mini = slug => `<svg class="mini" viewBox="0 0 110 56" aria-hidden="true"><path pathLength="1" d="${minis[slug]}"/></svg>`;

// The SyncFlow pipeline above the process steps. Choosing a step inks the stations up to it.
const glyphs = ['M14 17h20v14H14zM14 17l10 8 10-8','M13 18h8l2 3h12v11H13z','M24 13v22M13 24h22M16 16l16 16M32 16 16 32','M12 24c6-8 18-8 24 0-6 8-18 8-24 0ZM21 24a3 3 0 1 0 6 0a3 3 0 1 0-6 0','M34 31c0-7-5-11-13-11h-6M19 15l-5 5 5 5'];
const pipeline = () => `<ol class="pipe" aria-label="SyncFlow, from email to reply">${site.pipeline.map((name,i)=>`<li><svg viewBox="0 0 48 48" aria-hidden="true"><circle class="ghost" cx="24" cy="24" r="20"/><path class="ink" pathLength="1" d="M24 4a20 20 0 1 1 0 40a20 20 0 1 1 0-40"/><path class="ink" pathLength="1" d="${glyphs[i]}"/><circle class="mark" cx="41" cy="9" r="4"/></svg><span>${name}</span></li>`).join('')}</ol>`;

// Figures: the final value is in the page for screen readers; the count-up runs in an aria-hidden copy.
const ledger = (list, cls) => `<dl class="ledger ${cls}">${list.map((s,i)=>`<div style="--i:${i}"><dt>${s.label}</dt><dd><span class="visually-hidden">${s.value}${s.suffix||''}</span><span aria-hidden="true"><span class="count" data-to="${s.value}" style="min-width:${String(s.value).length}ch">${s.value}</span>${s.suffix||''}</span><i class="tally"></i></dd></div>`).join('')}</dl>`;

function page(key,title){
  if(key==='about'){
    const proof = site.aboutStats.map(label=>site.stats.find(s=>s.label===label));
    return `<div class="hero"><div class="hero-copy"><p class="name">Ivaylo Nanev</p>
  <h1>Every great product<br>starts with an idea.<br><em>I build the rest.</em></h1>
  <p class="role">${site.about.role.replace('&','&amp;')}</p>
  <p class="open-to">${site.about.openTo}</p>
  ${ledger(proof,'proof')}<p class="footnote">${site.statsNote}</p>
  <div class="actions">${internal('See selected work','#work','primary')}${internal('Get in touch','#contact')}</div></div>
  <figure class="projector">${projector()}<figcaption class="projecting" aria-hidden="true">projecting: <span id="projecting">${reels[1].dataset.title}</span></figcaption></figure></div>`;
  }
  if(key==='process') return `<h1>My Process</h1><p class="lead">How a licensing email becomes a reviewable brief in SyncFlow.</p>${pipeline()}
  <div class="sequence" role="group" aria-label="Process steps">${site.processSteps.map(({name},i)=>`<button type="button" data-step="${i}" aria-pressed="${!i}"><span>${number(i+1)}</span>${name}</button>`).join('')}</div>
  <div id="explanation" aria-live="polite"></div><p class="study-link">${internal('SyncFlow study','#syncflow')}</p>`;
  if(key==='bring') return `<h1>What I Bring</h1><div class="entries bring">${site.bring.map(({title,proof,slug},i)=>`<article><small>${number(i+1)}</small><h2>${title}</h2><p>${proof}</p>${internal(titleOf(slug),'#'+slug)}</article>`).join('')}</div>`;
  if(key==='builder') return `<h1>The Builder</h1><p class="lead">From question to running system.</p><div class="cutaway">${site.builder.map(b=>`<article><h2>${titleOf(b.slug)}</h2><dl>${['interface','logic','data'].map(layer=>`<div class="stratum ${layer}"><dt>${layer==='interface'?'Interface':layer==='logic'?'Logic':'Data'}</dt><dd>${b[layer]}</dd></div>`).join('')}</dl>${internal('Study','#'+b.slug)}</article>`).join('')}</div>`;
  if(key==='capabilities') return `<h1>Capabilities</h1>${ledger(site.stats,'big')}<p class="footnote">${site.pgtapNote} · ${site.statsNote}</p>
  <div class="stack">${site.toolkit.map(g=>`<section><h2>${g.title}</h2><ul>${g.tools.map(t=>`<li><span>${t.name}</span><small>${t.used}</small></li>`).join('')}</ul></section>`).join('')}</div>`;
  if(key==='work') return `<h1>Selected Work</h1><ol class="gallery">${items.map(({slug,title,tags,pitch},i)=>`<li><a id="plate-${slug}" href="#${slug}"><span class="n">${number(i+1)}</span><span class="t"><strong>${title}</strong><span class="pitch">${pitch}</span></span><small>${tags}</small>${mini(slug)}<span class="go-glyph" aria-hidden="true">→</span></a></li>`).join('')}</ol>`;
  const c=site.contact;
  return `<div class="contact-card"><h1>Let’s build <em>together.</em></h1>
  <div class="audiences"><section><h2>For hiring teams</h2><p>${c.hiring}</p></section><section><h2>For clients</h2><p>${c.clients}</p></section></div>
  <div class="links"><a href="mailto:${c.email}">${c.email}</a>${external('LinkedIn',c.linkedin)}${external('GitHub',c.github)}</div></div>`;
}

// The React project page (dist/diagrams.js) loads on a project route, or early from the Work reel.
let diagrams;
const loadDiagrams = () => diagrams ||= new Promise((resolve,reject)=>{
  if(window.projectStudy) return resolve();
  const script=document.createElement('script');
  script.src='diagrams.js';
  script.onload=resolve;
  script.onerror=()=>{diagrams=undefined;reject()};
  document.head.append(script);
});

const turnLink = (a, dir, label, glyph, href) => {
  a.href=href;
  a.innerHTML = dir<0 ? `<span aria-hidden="true">${glyph}</span><span class="visually-hidden">Previous: </span><span class="turn-name">${label}</span>`
    : `<span class="visually-hidden">Next: </span><span class="turn-name">${label}</span><span aria-hidden="true">${glyph}</span>`;
};

let unmount, mounted=false, lastProject, renderId=0, settle;
function render(){
  unmount?.();
  unmount=undefined; mounted=false;
  const id=++renderId;
  let hash=location.hash.slice(1).replace(/^work-/,'');
  const at=items.findIndex(p=>p.slug===hash), project=items[at];
  // Links to retired studies, or any other unknown page, land on Selected Work.
  if(hash && !project && !reels.some(a=>a.hash==='#'+hash)){ history.replaceState(null,'','#work'); hash='work'; }
  const index=Math.max(0,reels.findIndex(a=>a.hash==='#'+(project?'work':hash)));
  const current=reels[index], key=current.hash.slice(1), title=current.dataset.title;
  reels.forEach(a=>{
    a.classList.toggle('is-active',a===current);
    a.querySelector('.reel-object').classList.toggle('is-loaded',a===current);
    if(a===current) a.setAttribute('aria-current','page');
    else a.removeAttribute('aria-current');
  });
  const n=number(index+1);
  if(project){
    const prev=items[(at-1+items.length)%items.length], next=items[(at+1)%items.length];
    turnLink($('#prev'),-1,prev.title,'‹','#'+prev.slug);
    turnLink($('#next'),1,next.title,'›','#'+next.slug);
    $('#counter').textContent=`Project ${at+1} / ${items.length}`;
  }else{
    const prev=reels[(index+6)%7], next=reels[(index+1)%7];
    turnLink($('#prev'),-1,prev.dataset.title,'←',prev.hash);
    turnLink($('#next'),1,next.dataset.title,'→',next.hash);
    $('#counter').textContent=`Folio ${n} / 07`;
  }
  $('#folio').textContent=n;
  $('#rail-caption').textContent=title;
  $('#hint').textContent=project?'← → next project · Esc all work':'Choose a reel or use ← →';
  $('#status').textContent=project?`Project ${at+1} / ${items.length} · ${project.title}`:`Folio ${n} / 07 · ${title}`;
  document.title=(project?.title||title)+' — Ivaylo Nanev';
  gate.classList.toggle('is-study',!!project);
  const previous=lastProject;
  lastProject=project?.slug;
  if(project){
    stage.innerHTML=`<section id="technical" aria-label="Project study"><p class="chapter-label"><span>06</span>Selected Work · Project ${at+1} / ${items.length}</p><div class="project-root"></div></section>`;
    loadDiagrams().then(()=>{
      if(id!==renderId) return;
      unmount=window.projectStudy.mount($('.project-root'),project.slug);
      mounted=true;
    },()=>{ if(id===renderId) $('.project-root').innerHTML=`<p class="lead">This study could not load. ${internal('Back to all work','#work')}</p>`; });
    return;
  }
  stage.innerHTML=`<section class="sheet ${key}"><p class="chapter-label"><span>${n}</span>${title}${index===0?' · 2026':''}</p><div class="content">${page(key,title)}</div></section>`;
  if(key==='process') steps();
  if(key==='about'||key==='capabilities') countUp();
  if(key==='work'){
    stage.querySelector('.gallery').addEventListener('pointerover',()=>loadDiagrams().catch(()=>{}),{once:true});
    (window.requestIdleCallback||setTimeout)(()=>{ if(id===renderId) loadDiagrams().catch(()=>{}); },{timeout:3000});
    if(previous) $('#plate-'+previous)?.focus();
  }
}

function steps(){
  const buttons=[...stage.querySelectorAll('[data-step]')], stations=[...stage.querySelectorAll('.pipe li')];
  function choose(i){
    buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(j===i)));
    stations.forEach((s,j)=>{s.classList.toggle('on',j<=i);s.classList.toggle('now',j===i)});
    const {title,body,evidence}=site.processSteps[i];
    $('#explanation').innerHTML=`<h2>${title}</h2><p>${body}</p><p class="evidence"><span>In the repository</span>${evidence}</p>`;
  }
  buttons.forEach((button,i)=>{
    button.onclick=()=>choose(i);
    button.onpointerenter=e=>{if(e.pointerType==='mouse')choose(i)};
    button.onfocus=()=>choose(i);
  });
  choose(0);
}

// Each figure counts up once per visit, 60ms apart.
function countUp(){
  if(quiet()) return;
  stage.querySelectorAll('.count').forEach((el,i)=>{
    const to=+el.dataset.to, start=performance.now()+i*60;
    el.textContent='0';
    const tick=now=>{
      const k=Math.min(1,Math.max(0,(now-start)/900));
      el.textContent=String(Math.round(to*(1-(1-k)**3)));
      if(k<1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });
}

// The projector's spools run faster for a moment when a reel is loaded, and while a reel is pointed at.
function spools(rate, ms){
  const turns=[...stage.querySelectorAll('.spin')].flatMap(el=>el.getAnimations());
  if(!turns.length||quiet()) return;
  cancelAnimationFrame(settle);
  if(!ms){ turns.forEach(a=>a.playbackRate=rate); return; }
  const from=performance.now();
  const step=now=>{
    const k=Math.min(1,(now-from)/ms);
    turns.forEach(a=>a.playbackRate=rate+(1-rate)*k);
    if(k<1) settle=requestAnimationFrame(step);
  };
  settle=requestAnimationFrame(step);
}
reels.forEach((reel,i)=>{
  reel.addEventListener('pointerenter',()=>{
    const caption=$('#projecting');
    if(!caption) return;
    caption.textContent=reel.dataset.title;
    spools(3);
  });
  reel.addEventListener('pointerleave',()=>{
    const caption=$('#projecting');
    if(!caption) return;
    caption.textContent=reels[1].dataset.title;
    spools(1);
  });
});

let gateTimer;
render();
spools(6,600);
window.onhashchange=()=>{
  stage.focus({preventScroll:true});
  // The film gate jumps: grain, a scratch and two frames of jitter, then the new reel fades in.
  gate.classList.remove('is-changing');
  void gate.offsetWidth;
  gate.classList.add('is-changing');
  clearTimeout(gateTimer);
  gateTimer=setTimeout(()=>gate.classList.remove('is-changing'),420);
  render();
  spools(6,600);
  // Phones scroll the page: a new reel starts at the top.
  if(matchMedia('(max-width: 900px)').matches && !/^#plate-/.test('#'+(document.activeElement?.id||''))) window.scrollTo(0,0);
  if(!quiet()) $('.is-active .reel-object').animate([{rotate:'0deg'},{rotate:'720deg'}],{duration:680,easing:'ease-out'});
};
window.onkeydown=e=>{
  if(e.altKey||e.metaKey||e.ctrlKey||e.shiftKey)return;
  const study=items.some(p=>'#'+p.slug===location.hash.replace(/^#work-/,'#'));
  // On a mounted project page, Escape closes text, then a selection, then the page (ProjectView).
  if(e.key==='Escape'){ if(study && !mounted) location.hash='work'; return; }
  const d=e.key==='ArrowLeft'?-1:e.key==='ArrowRight'?1:0;
  if(!d)return;
  if(e.target.matches('[data-step]')){
    e.preventDefault();
    const buttons=[...stage.querySelectorAll('[data-step]')];
    buttons[(buttons.indexOf(e.target)+d+buttons.length)%buttons.length].focus();
    return;
  }
  // Panning a drawing or reading its text keeps the arrow keys.
  if(e.target.closest('.drawing-scroll,.read-as-text-body,.drawing-caption'))return;
  e.preventDefault();
  location.hash=$(d<0?'#prev':'#next').hash;
};
// Nothing loops while the tab is hidden.
document.addEventListener('visibilitychange',()=>document.documentElement.classList.toggle('is-paused',document.hidden));

// A quiet, opt-in projector motor made from filtered noise.
let motor;
$('.sound-control').onclick=async function(){
  if(!motor){
    motor=new AudioContext();
    const buffer=motor.createBuffer(1,motor.sampleRate*2,motor.sampleRate);
    const samples=buffer.getChannelData(0);
    for(let i=0;i<samples.length;i++) samples[i]=(Math.random()-.5)*(.1+.08*Math.exp(-((i*18/motor.sampleRate)%1)*18));
    const source=motor.createBufferSource(), filter=motor.createBiquadFilter();
    filter.frequency.value=480;
    source.buffer=buffer;
    source.loop=true;
    source.connect(filter).connect(motor.destination);
    source.start();
    await motor.resume();
  }else if(motor.state==='running')await motor.suspend();
  else await motor.resume();
  this.setAttribute('aria-pressed',String(motor.state==='running'));
  this.firstElementChild.classList.toggle('is-on',motor.state==='running');
};
