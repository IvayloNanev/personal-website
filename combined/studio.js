const $ = selector => document.querySelector(selector);
const stage = $('#stage');
const reels = [...document.querySelectorAll('.reel-control')];
const number = n => String(n).padStart(2,'0');
const repeat = (n, draw) => Array.from({length:n}, (_,i)=>draw(i)).join('');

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

const studies = [
 ...window.technical.items,
 ['coffee','AI Strategy for Independent Coffee Shops','Strategy · Original studies','Where could an independent café use AI without losing the personal touch?',null,'A strategy study mapping the customer journey, daily operations and an implementation roadmap.',null,null,'coffee-ai'],
 ['cinematic','Cinematic Portfolio','Design · Original studies','A study in how editorial type, photography and motion can guide a visitor through a developer’s work.',null,'I designed the interface, motion and responsive layouts for the earlier edition of this portfolio.',null,null,'cinematic-portfolio'],
 ['vintage','Vintage Unit Converter','Front end · Original studies','Distance, temperature and weight conversions through the controls of a vintage dashboard.',null,'I designed the dashboard and built the unit swap and conversion feedback with HTML, CSS and JavaScript.','vintage-unit-converter',null,'vintage-converter','Screenshot of the Vintage Unit Converter: a dashboard with two gauges, Distance, Temperature and Weight tabs, a unit swap button and 100 kilometers converted to 62.137119 miles'],
];
const processSteps = [
 ['Discover','Read the request','Start with a licensing email. What does the coordinator have to find before they can reply?'],
 ['Define','Choose one useful outcome','Give the coordinator a brief they can check, with missing terms called out and a follow-up ready for review.'],
 ['Design','Keep the source close','Put the draft next to the details it relies on. Make uncertainty visible before anyone approves a reply.'],
 ['Build','Connect the pieces','Use a structured Claude response, a Supabase case record and a workflow that stops for human review.'],
 ['Refine','Test the awkward cases','Try incomplete and contradictory requests. Check the draft against the original email and add regression tests.']
];
const pages = {
 bring:[['Strategic thinking','Start with a decision. For Six Days, that meant asking how long a restaurant might stay closed.','six-days'],
 ['Practical AI','Let AI find missing licensing terms while the coordinator keeps final approval.','syncflow'],
 ['Human-centered design','Show a store manager exactly which rows need correction before printing a report.','sales-report'],
 ['Engineering','Enforce access at the database so members and staff see the right records.','pulse-studio'],
 ['Clear communication','Connect each AI proposal to a specific moment in a café customer’s visit.','coffee'],
 ['Continuous learning','Explore how familiar physical controls can make a digital tool easier to understand.','vintage']],
 builder:[['AI','I start by deciding which judgment belongs to a person. That choice shaped the approval step in SyncFlow.','syncflow'],
 ['Design','I sketch the interaction first. A small detail like swapping units should feel as direct as turning a dial.','vintage'],
 ['Product','I work from the experience down to the data model. A class booking needs to make sense for the member and the front desk.','pulse-studio']],
 capabilities:[['AI & product strategy','Claude API, structured outputs, evaluation sets, workflow design and human review.','syncflow'],
 ['Front-end development','TypeScript, Next.js, React, Tailwind CSS and responsive data visualization.','six-days'],
 ['Design & experience','Figma, user journeys, prototyping, typography and motion design.','cinematic'],
 ['Backend & quality','Postgres, Supabase, row-level security, SQL functions, pgTAP and Playwright.','pulse-studio']]
};

function sequence(steps){
  return `<div class="sequence">${steps.map(([name],i)=>`<button data-step="${i}" aria-pressed="${!i}"><span>${number(i+1)}</span>${name}</button>`).join('')}</div><div id="explanation" aria-live="polite"></div>`;
}
function work(project){
  if (!project) return `<h1>Selected Work</h1><div class="gallery">${studies.map(([id,name,tag],i)=>`<a id="plate-${id}" href="#${id}"><span>${number(i+1)}</span><strong>${name}</strong><small>${tag}</small> ↗</a>`).join('')}</div>`;
  const [id,name,tag,question,,note,repo,,image,alt]=project;
  const following=studies[(studies.indexOf(project)+1)%studies.length];
  return `<div class="between"><a href="#work">← All projects</a><a href="#${following[0]}">Next project →</a></div>
  <div class="detail illustrated"><div><small>${tag}</small><h1>${name}</h1><p class="lead">${question}</p>
  <p class="credit">${note}</p>
  ${repo?`<div class="actions"><a href="https://github.com/IvayloNanev/${repo}">View code ↗</a></div>`:''}</div>
  <img src="public/projects/${image}.webp" alt="${alt||name+' project artwork'}"></div>`;
}

function page(key,title,project){
  if(key==='about') return `<div class="hero"><div><p class="name">Ivaylo Nanev</p>
  <h1>Every great product<br>starts with an idea.<br><em>I build the rest.</em></h1>
  <p class="role">AI Product Designer &amp; Software Engineer</p>
  <div class="actions"><a class="primary" href="#work">Explore my work &nbsp; →</a><a href="#contact">Let’s connect ↗</a></div></div>${projector()}</div>`;
  if(key==='process') return `<h1>My Process</h1><p class="lead">How a licensing email becomes a reviewable brief in <a href="#syncflow">SyncFlow ↗</a></p>${sequence(processSteps)}`;
  if(key==='contact') return `<div class="contact"><div><small>Open to new opportunities</small><h1>Let’s build<br><em>together.</em></h1>
  <p class="lead">Have a product in mind? Tell me who it’s for and where you’re stuck.</p></div>
  <div class="links"><a href="mailto:ivaylonanev@pursuit.org">ivaylonanev@pursuit.org ↗</a>
  <a href="https://www.linkedin.com/in/dr-ethan-nanev-67620688/">LinkedIn ↗</a><a href="https://github.com/IvayloNanev">GitHub ↗</a></div></div>`;
  if(key==='work') return work(project);
  return `<h1>${title}</h1>${key==='capabilities'?'<p class="credit">Across the four software projects, including team contributions, the codebases cover 42 Postgres tables, 74 SQL functions and 600+ automated tests.</p>':''}<div class="entries ${key}">${pages[key].map(([label,copy,id],i)=>`<article><small>${number(i+1)}</small><h2>${label}</h2><p>${copy}</p><a href="#${id}">${studies.find(p=>p[0]===id)[1]} ↗</a></article>`).join('')}</div>`;
}

let unmount, lastProject;
function render(){
  unmount?.();
  unmount = undefined;
  const hash=location.hash.slice(1).replace(/^work-/,'');
  const project=studies.find(p=>p[0]===hash);
  const index=Math.max(0,reels.findIndex(a=>a.hash==='#'+(project?'work':hash)));
  const current=reels[index], key=current.hash.slice(1), title=current.dataset.title;
  reels.forEach(a=>{
    a.classList.toggle('is-active',a===current);
    a.querySelector(".reel-object").classList.toggle('is-loaded',a===current);
    if(a===current) a.setAttribute('aria-current','page');
    else a.removeAttribute('aria-current');
  });
  const n=number(index+1);
  $('#prev').href=reels[(index+6)%7].hash;
  $('#next').href=reels[(index+1)%7].hash;
  $('#counter').textContent='Folio '+n+' / 07';
  $('#folio').textContent=n;
  $('#status').textContent='Folio '+n+' / 07 · '+(project?.[1]||title);
  document.title=(project?.[1]||title)+' — Ivaylo Nanev';
  if(current.getBoundingClientRect().width<100) current.scrollIntoView({inline:'nearest',block:'nearest'});
  const previous = lastProject;
  lastProject = project?.[0];
  if(window.technical.items.includes(project)){
    stage.innerHTML='<section id="technical" aria-label="Interactive project study"></section>';
    unmount=window.technical.mount($('#technical'),hash);
    return;
  }
  stage.innerHTML=`<section class="sheet ${key}"><p class="chapter-label"><span>${n}</span>${title}${index===0?' · 2026':''}</p><div class="content">${page(key,title,project)}</div></section>`;
  const steps=key==='process'?processSteps:null;
  if(steps){
    const buttons=[...stage.querySelectorAll('[data-step]')];
    function choose(i){
      buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(j===i)));
      const [,text,body]=steps[i];
      $('#explanation').innerHTML=body?`<h2>${text}</h2><p>${body}</p>`:`<p>${text}</p>`;
    }
    buttons.forEach((button,i)=>{
      button.onclick=()=>choose(i);
      button.onpointerenter=e=>{if(e.pointerType==='mouse')choose(i)};
      button.onfocus=()=>choose(i);
    });
    choose(0);
  }
  if(previous && hash==='work') $('#plate-'+previous)?.focus();
}
render();
window.onhashchange=()=>{
  stage.focus({preventScroll:true});
  render();
  $('.is-active .reel-object').animate([{rotate:'0deg'},{rotate:'720deg'}],{duration:matchMedia('(prefers-reduced-motion: reduce)').matches?0:680,easing:'ease-out'});
};
window.onkeydown=e=>{
  if(e.altKey||e.metaKey||e.ctrlKey||e.shiftKey)return;
  if(unmount){
    if(!['ArrowLeft','ArrowRight'].includes(e.key) || !e.target.matches('body,#stage,.project-title'))return;
    e.preventDefault();
    $('.project-cycle[data-dir="'+(e.key==='ArrowLeft'?'prev':'next')+'"]').click();
    return;
  }
  if(e.key==='Escape' && studies.some(p=>'#'+p[0]===location.hash)) location.hash='work';
  const d=e.key==='ArrowLeft'?-1:e.key==='ArrowRight'?1:0;
  if(!d)return;
  e.preventDefault();
  if(e.target.matches('[data-step]')){
    const buttons=[...stage.querySelectorAll('[data-step]')];
    buttons[(buttons.indexOf(e.target)+d+buttons.length)%buttons.length].focus();
  }else location.hash=$(d<0?'#prev':'#next').hash;
};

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
