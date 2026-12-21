import {escapeHtml as e,freshProgress,sanitizeProgress,reconcile,subnet,lookup,positive} from './core.mjs';
import {createFeatures} from './features.mjs';
import {search} from './search.mjs';
import {initThemeToggle} from './theme.mjs';
import {initReadingControls} from './reading.mjs';
import {createTracks,TRACKS_KEY} from './tracks.mjs';
import {goalsBand,logActivity} from './goals.mjs';
import {levelMastery,trackMastery,meter,placementQuestions,recommendStart} from './mastery.mjs';
import {collectNotes,notesMarkdown,collectMistakes,mistakeCards,mistakesHtml,notesHtml} from './notebook.mjs';
import {terminalView,bindTerminal} from './terminal-ui.mjs';
import {examView,certificateView,bindExam,leaveExam} from './exam-ui.mjs';
import {dayNumber} from './srs.mjs';
import {quizHtml,feedbackHtml,gradeForm,resetRetry,onQuizClick,passed} from './quiz.mjs';
import {bindInventory,inventoryView,receiveInventoryReport} from './nmap-inventory.mjs';
import {bindVideoPlayback,formatVideoTime,PLAYBACK_RATES,videoResumeTime} from './video-playback.mjs';
import {bindLedLab,ledLabView,ledLabWidget} from './led-lab.mjs';
import {enhanceDiagrams,stopDiagrams} from './diagrams.mjs';
import {enhanceBlocks} from './blocks.mjs';

const NATIVE=typeof window.AndroidCourse==='object';
const KEY='victorious-networking-progress-v1';
const main=document.querySelector('#main');
let course,videos=[],progress=freshProgress(),toastTimer;
let videoPlayers=[];
let storageAvailable=true;
const narrow=window.matchMedia('(max-width:850px)');
function setMenu(open,restoreFocus=false){const sidebar=document.querySelector('#sidebar');sidebar.classList.toggle('open',open);document.querySelector('#menu-btn').setAttribute('aria-expanded',String(open));sidebar.inert=narrow.matches&&!open;document.querySelector('.workspace').inert=narrow.matches&&open;if(open&&narrow.matches)document.querySelector('#close-menu').focus();else if(restoreFocus)document.querySelector('#menu-btn').focus();}
narrow.addEventListener('change',()=>setMenu(false));
try {const raw=localStorage.getItem(KEY);if(raw)progress=sanitizeProgress(JSON.parse(raw));}
catch {storageAvailable=false;}

function persist(){try{localStorage.setItem(KEY,JSON.stringify(progress));storageAvailable=true;return true;}catch{storageAvailable=false;toast('Progress could not be saved. Export a backup from My progress.');return false;}}
function toast(message){const t=document.querySelector('#toast');t.textContent=message;t.hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>{t.hidden=true;},6000);}
const features=createFeatures({main,getCourse:()=>course,getProgress:()=>progress,getTrackState:()=>tracksApi.exportState(),persist:()=>persist(),toast:m=>toast(m)});
const tracksApi=createTracks({getCourse:()=>course,persistState:s=>{try{localStorage.setItem(TRACKS_KEY,JSON.stringify(s));return true;}catch{toast('Track progress could not be saved. Export a backup from My progress.');return false;}},toast:m=>toast(m),getSrs:()=>progress.srs,onActivity:()=>{logActivity(progress,dayNumber());persist();}});
function questionCount(){return course.lessons.reduce((n,l)=>n+l.quiz.length,0)+course.finalExam.length;}
function toggle(list,id){return list.includes(id)?list.filter(x=>x!==id):[...list,id];}
function nextLesson(){return course.lessons.find(l=>!progress.completed.includes(l.id))||course.lessons.at(-1);}
function scoreSummary(){const a=Object.values(progress.quizzes);return {correct:a.reduce((s,q)=>s+q.score,0),total:a.reduce((s,q)=>s+q.total,0)};}
function title(kicker,title,body=''){return `<div class="page-head"><span class="eyebrow">${e(kicker)}</span><h1>${e(title)}</h1>${body?`<p class="lead">${e(body)}</p>`:''}</div>`;}
function refLink(id){const r=course.sources[id];return r.url.startsWith('internal:')?`<a href="#lesson/${Number(r.url.split('-').at(-1))}">${e(id+' · '+r.title)}</a>`:`<a href="${e(r.url)}" target="_blank" rel="noopener noreferrer">${e(id+' · '+r.title)}</a>`;}
function lessonRow(l){const complete=progress.completed.includes(l.id),q=progress.quizzes[l.id];return `<a class="lesson-row" href="#lesson/${l.id}"><span class="lesson-number">${String(l.id).padStart(2,'0')}</span><div><h3>${e(l.title)}</h3><p>${l.minutes||Math.max(2,Math.ceil((l.readingWords??l.words)/180))} min reading · ${l.quiz.length} questions${q?` · last quiz ${q.score}/${q.total}`:''}</p></div><span class="pill">${complete?'Read':'Lesson'}</span></a>`;}
function levelCard(level){const done=course.lessons.filter(l=>l.level===level.id&&progress.completed.includes(l.id)).length;return `<a class="card track" href="#course/${level.id}"><span class="tag ${level.id>7?'orange':''}">LEVEL ${level.id}</span><h3>${e(level.title)}</h3><p>${e(level.description)}</p><div class="track-meta"><span>6 lessons</span><span>${done} of 6 read</span></div><progress value="${done}" max="6" aria-label="${e(level.title)} reading progress"></progress></a>`;}
function home() {
  const next = nextLesson();
  const last = course.lessons.find(lesson => lesson.id === progress.lastLesson);
  const lesson = last || next;
  const resume = Boolean(progress.completed.length || (last && last.id !== course.lessons[0].id));
  return `<section class="hero academy-hero" aria-labelledby="academy-home-title">
    <div class="academy-hero-copy">
      <span class="eyebrow">VICTORIOUS ACADEMY · OFFLINE</span>
      <h1 id="academy-home-title">Build something that works.</h1>
      <p>Wire a circuit, write your first program, or build a network from scratch. Learn the basics, then put them to work in a lab.</p>
      <div class="academy-hero-actions">
        <a class="button" href="#lesson/${lesson.id}">${resume ? 'Resume networking' : 'Start networking'}</a>
        <a class="button secondary" href="#tracks">Browse tracks</a>
      </div>
    </div><div class="hero-art" aria-hidden="true"><svg viewBox="0 0 360 250"><path d="M180 42L65 124L180 208L295 124Z M65 124H295 M180 42V208" stroke="#355f71" stroke-width="1.5" fill="none"/><path d="M180 42L65 124L180 208" stroke="#6be0bd" stroke-width="2" fill="none"/><circle cx="180" cy="124" r="43" fill="#173d43" stroke="#69d8ba" stroke-width="1.5"/><circle cx="180" cy="124" r="31" fill="#204d4d"/><text x="180" y="129" text-anchor="middle" fill="#b1f2db">YOUR LAB</text><g fill="#1a3446" stroke="#5d88a5"><circle cx="180" cy="42" r="19"/><circle cx="65" cy="124" r="19"/><circle cx="295" cy="124" r="19"/><circle cx="180" cy="208" r="19"/></g><g fill="#6be0bd" stroke="none"><circle cx="180" cy="42" r="5"/><circle cx="65" cy="124" r="5"/><circle cx="295" cy="124" r="5"/><circle cx="180" cy="208" r="5"/></g><text x="180" y="12" text-anchor="middle">NETWORKS</text><text x="20" y="165">TOOLS</text><text x="278" y="165">HARDWARE</text><text x="180" y="247" text-anchor="middle">EVIDENCE</text></svg></div>
  </section>
  <section class="academy-launchpad" aria-labelledby="academy-launchpad-title">
    <div class="section-head"><h2 id="academy-launchpad-title">Pick something to build</h2></div>
    <div class="academy-start-grid">
      <a class="academy-start" href="#labs/status-led"><span class="eyebrow">01 · ELECTRONICS</span><strong>Try the LED lab</strong><span>Swap a resistor and see what happens when you open the circuit.</span></a>
      <a class="academy-start" href="#track/esp32"><span class="eyebrow">02 · EMBEDDED SYSTEMS</span><strong>Work with an ESP32</strong><span>Start with pins and take it through to a connected project.</span></a>
      <a class="academy-start" href="#track/raspberry-pi"><span class="eyebrow">03 · HOMELAB</span><strong>Set up a Raspberry Pi</strong><span>Put Linux on a small computer and turn it into a home server.</span></a>
    </div>
  </section>${features.todayBand()}${placementBand()}${goalsBand({progress,course,due:features.dueCount(),today:dayNumber()})}<div class="stats"><div class="stat"><strong>${course.lessons.length}</strong><span>progressive lessons</span></div><div class="stat"><strong>${course.labs.length}</strong><span>guided practice labs</span></div><div class="stat"><strong>${course.atlas.length}</strong><span>original infographics</span></div><div class="stat"><strong>${questionCount()}</strong><span>questions with explanations</span></div></div><div class="section-head"><h2>The networking course</h2><a class="text-link" href="#course">See all networking lessons</a></div><div class="grid">${course.levels.map(levelCard).join('')}</div>${tracksApi.homeBand()}<div class="flow-band"><div><h3>Build your own practice network</h3><p>Build a small network, test its boundaries and document recovery.</p></div><a class="button secondary" href="#lesson/42">See the network project</a></div>`;
}
function library(level){const levels=level?course.levels.filter(l=>l.id===Number(level)):course.levels;return title('COURSE LIBRARY',level?levels[0]?.title||'Course library':'One course. Twelve levels.','Start at the beginning or use a practical gate to choose your entry point. Every lesson includes explanation, practice and a checkpoint quiz.')+levels.map(v=>`<div class="section-head"><h2>Level ${v.id} · ${e(v.title)}</h2><span class="chapter-index">Lessons ${(v.id-1)*6+1}–${v.id*6}</span></div><div class="lesson-list">${course.lessons.filter(l=>l.level===v.id).map(lessonRow).join('')}</div>`).join('');}
function quizForm(questions,id,saved){return quizHtml({questions,attr:'data-quiz',key:id,heading:id==='final'?'Final assessment':'Check your understanding',saved,practice:id!=='final'});}
function feedback(questions,attempt,practice){return feedbackHtml(questions,attempt,{practice});}
function lesson(id){const l=course.lessons.find(l=>l.id===Number(id));if(!l)return missing();progress.lastLesson=l.id;persist();const done=progress.completed.includes(l.id),bookmarked=progress.bookmarks.includes(l.id);return `<article class="reader" data-lesson-key="core:${l.id}" data-lesson-format="${e(l.format||'')}"><div class="reader-top"><a class="text-link" href="#course/${l.level}">Level ${l.level} · ${e(course.levels[l.level-1].title)}</a><span class="chapter-index">Lesson ${l.id} of ${course.lessons.length}</span></div><h1>${e(l.title)}</h1><div class="button-row"><button class="button secondary" data-action="bookmark" data-id="${l.id}" aria-pressed="${bookmarked}">${bookmarked?'Bookmarked':'Bookmark lesson'}</button><span class="muted small">${Math.max(2,Math.ceil(l.words/180))} min reading · practice time varies</span></div><div class="reader-body">${l.html}</div>${videoCallout(l.id)}<div class="references"><strong>Primary references and course cross-references</strong><br>${l.references.map(refLink).join('<br>')}</div>${quizForm(l.quiz,String(l.id),progress.quizzes[l.id])}<div class="note-panel"><label for="lesson-note">Your learning notes</label><textarea id="lesson-note" maxlength="10000" placeholder="Prediction, observation, explanation. Keep credentials and private data out of study notes.">${e(progress.notes[l.id]||'')}</textarea><button class="button secondary" data-action="save-note" data-id="${l.id}">Save note</button><p class="muted small">Saved in this app. Export a progress backup to keep a copy.</p></div><div class="lesson-actions"><button class="button" data-action="complete" data-id="${l.id}" aria-pressed="${done}">${done?'Marked as read':'Mark as read'}</button><div class="button-row">${l.id>1?`<a class="button secondary" href="#lesson/${l.id-1}">Previous lesson</a>`:''}${l.id<course.lessons.length?`<a class="button secondary" href="#lesson/${l.id+1}">Next lesson</a>`:`<a class="button secondary" href="#final">Final assessment</a>`}</div></div><p class="muted small">Reading progress is separate from quiz results and practical verification.</p></article>`;}
function labs(id){if(id==='status-led')return ledLabView();if(id){const l=course.labs.find(l=>l.id===Number(id));if(!l)return missing();const done=progress.labs.includes(l.id);return `<article class="reader"><a class="text-link" href="#labs">Practice lab library</a><div class="page-head"><span class="eyebrow">LAB ${l.id}</span><h1>${e(l.title)}</h1></div><div class="reader-body">${l.html}</div><div class="alert">Keep your prediction, exact commands, observations, explanation and cleanup note. A checkbox records your study work; it does not independently verify equipment.</div><button class="button" data-action="lab-done" data-id="${l.id}" aria-pressed="${done}">${done?'Practice recorded':'Record practice completed'}</button></article>`;}
return title('PRACTICE LABS','Learn it by doing it.','Start with the software topology. Add physical equipment only where the exercise needs it, and label simulations clearly.')+`<div class="alert">Use a disposable Ubuntu practice VM for privileged labs. Read each prerequisite and cleanup step. Download the runnable files from the study guide.</div><div class="grid two"><a class="card track" href="#labs/status-led"><h3>Diagnose a status LED</h3><p>Change a series resistor and test an open return path.</p><span class="text-link">Open interactive lab</span></a>${course.labs.map(l=>`<a class="card track" href="#labs/${l.id}"><span class="tag">LAB ${l.id} ${progress.labs.includes(l.id)?'· RECORDED':''}</span><h3>${e(l.title)}</h3><p>${l.optionalPhysical?'Physical or explicitly simulated branch.':'Guided software, calculation or design activity.'}</p><span class="text-link">Open lab instructions</span></a>`).join('')}</div>`;}
function atlas(){return title('VISUAL ATLAS','See how the pieces connect.','Eighteen original diagrams. Open a full-size image to inspect details; use the matching lesson for assumptions and exceptions.')+`<div class="grid two gallery">${course.atlas.map(v=>`<div class="card"><a href="${e(v.src)}" target="_blank" rel="noopener"><img src="${e(v.src)}" alt="${e(v.title)}" loading="lazy"><h3>${e(v.title)}</h3></a><p class="small"><a class="text-link" href="${e(v.svg)}" download>Download editable SVG</a></p></div>`).join('')}</div>`;}
function videoCallout(id){const v=videos.filter(x=>x.lessons.includes(id));return v.length?`<div class="alert video-callout"><strong>Watch:</strong> ${v.map(x=>`<a class="text-link" href="#videos/${e(x.id)}">${e(x.title)} (${e(x.durationText)})</a>`).join(' · ')}</div>`:'';}
async function loadChapters(){for(const box of document.querySelectorAll('[data-chapters]')){try{const r=await fetch(box.dataset.chapters);if(!r.ok)continue;const list=await r.json();box.innerHTML=list.map(c=>`<button class="button subtle" data-action="seek" data-video="${e(box.dataset.video)}" data-t="${Number(c.start_seconds)}">Scene ${Number(c.scene)} · ${formatVideoTime(Number(c.start_seconds))}</button>`).join('');}catch{/* chapters are optional */}}}

function videoView(){
  const cards = videos.map(video => {
    const id = e(video.id);
    const saved = progress.videoState[video.id];
    const time = videoResumeTime(saved, video);
    const rate = saved?.rate ?? 1;
    const rates = PLAYBACK_RATES.map(option =>
      `<option value="${option}"${option === rate ? ' selected' : ''}>${option}×</option>`
    ).join('');
    return `<section class="card video-card" id="video-${id}">
      <video id="player-${id}" controls preload="none" playsinline poster="${e(video.poster)}" aria-label="${e(video.title)}">
        <source src="${e(video.src)}" type="video/mp4">
        <track kind="captions" src="${e(video.captions)}" srclang="en" label="English captions" default>
      </video>
      <div class="video-content">
        <span class="tag">${e(video.durationText || 'VIDEO LESSON')}</span>
        <h3>${e(video.title)}</h3>
        <p>${e(video.description)}</p>
        <div class="button-row video-playback">
          <label for="speed-${id}">Playback speed</label>
          <select class="field" id="speed-${id}" data-playback-rate>${rates}</select>
          <button class="button secondary" type="button" data-resume-video${time ? '' : ' hidden'}>Resume at ${formatVideoTime(time)}</button>
        </div>
        <p class="small muted">Covers ${video.lessons.map(n => `<a class="text-link" href="#lesson/${n}">lesson ${n}</a>`).join(', ')}</p>
        <div class="button-row chapters" data-chapters="${e(video.src.replace(/\.mp4$/,'-chapters.json'))}" data-video="${id}" aria-label="Jump to scene"></div>
        <div class="button-row">
          <span class="pill">Included offline</span>
          <a class="button subtle" href="${e(video.transcript)}" download>Transcript</a>
          <a class="button subtle" href="${e(video.src)}" download>Download MP4</a>
        </div>
      </div>
    </section>`;
  }).join('');
  return title('COMPANION VIDEOS','Video lessons','Watch offline with English captions. Your position and playback speed are saved for each video.') +
    `<div class="grid two">${cards}</div><p class="muted small">Kokoro synthetic narration.</p>`;
}

function pauseVideos() {
  for (const player of videoPlayers) player.pause();
}
function hardware(){return title('HARDWARE FIELD GUIDE','Know the tool. Check the model.','A dated map of Hak5 product families and legacy devices, alongside the Pi, ESP32 and radio tracks. Physical tests remain your lab work.')+`<div class="button-row"><a class="button secondary" href="#course/9">Pi and ESP32 lessons</a><a class="button secondary" href="#course/10">Radio and HackRF lessons</a><a class="button secondary" href="#course/11">Hak5 foundations</a></div><div class="filterbar"><label class="sr-only" for="hardware-filter">Filter hardware</label><input id="hardware-filter" class="field" placeholder="Find TETRA, Turtle, O.MG, Packet Squirrel…" type="search"></div><div id="hardware-results" class="grid two">${hardwareCards(course.catalog)}</div>`;}
function hardwareCards(rows){return rows.map(c=>`<article class="card hardware-card"><span class="catalog-status">${e(c.status)}</span><h3>${e(c.name)}</h3><p>${e(c.goal)}</p><div class="button-row"><a class="button secondary" href="#lesson/${c.lesson}">Study lesson ${c.lesson}</a><a class="text-link" href="${e(course.sources[c.source].url)}" target="_blank" rel="noopener noreferrer">Primary reference</a></div></article>`).join('')||'<p class="empty">No matching product family.</p>';}
function toolkit(){return title('CALCULATORS','Make the numbers explainable.','These tools calculate models. They do not run network commands or certify a physical design. Record your assumptions with the result.')+`<p><a class="button secondary" href="#inventory">Compare Nmap inventories</a></p><div class="grid two"><section class="card"><h2>IPv4 subnet</h2><p class="muted small">Network, mask, conventional usable range and exceptions.</p><form class="tool-form" data-tool="subnet"><label class="field-label" for="cidr">Address and prefix</label><input id="cidr" class="field" name="cidr" value="192.168.50.77/26" required><button class="button">Calculate subnet</button><pre class="result" aria-live="polite">Enter a prefix to calculate.</pre></form></section><section class="card"><h2>Longest prefix match</h2><p class="muted small">A destination-only model. Policy routing and metrics are outside this calculator.</p><form class="tool-form" data-tool="route"><label class="field-label" for="destination">Destination IPv4</label><input id="destination" class="field" name="destination" value="10.20.4.9" required><label class="field-label" for="routes">Routes, one prefix=label per line</label><textarea id="routes" name="routes" rows="3">10.0.0.0/8=A
10.20.0.0/16=B
0.0.0.0/0=C</textarea><button class="button">Find matching route</button><pre class="result" aria-live="polite">Enter a destination and installed routes.</pre></form></section><section class="card"><h2>Transfer time and BDP</h2><form class="tool-form" data-tool="transfer"><label class="field-label" for="megabytes">Decimal file size in MB</label><input id="megabytes" name="megabytes" class="field" type="number" min="0" step="any" value="100" required><label class="field-label" for="mbps">Useful rate in Mb/s</label><input id="mbps" name="mbps" class="field" type="number" min="0.001" step="any" value="20" required><label class="field-label" for="rtt">Round-trip time in ms</label><input id="rtt" name="rtt" class="field" type="number" min="0" step="any" value="50" required><button class="button">Calculate ideal model</button><pre class="result" aria-live="polite">Constant useful rate; no setup time.</pre></form></section><section class="card"><h2>IQ storage and RF budget</h2><form class="tool-form" data-tool="rf"><label class="field-label" for="msps">Complex sample rate in Msps</label><input id="msps" name="msps" class="field" type="number" min="0.001" step="any" value="8" required><label class="field-label" for="seconds">Duration in seconds</label><input id="seconds" name="seconds" class="field" type="number" min="0" step="any" value="1" required><label class="field-label" for="source-power">Source power in dBm</label><input id="source-power" name="source" class="field" type="number" step="any" value="10" required><label class="field-label" for="loss">Total passive loss in dB</label><input id="loss" name="loss" class="field" type="number" min="0" step="any" value="41" required><button class="button">Calculate arithmetic</button><pre class="result" aria-live="polite">Two bytes per complex sample. Input limits and uncertainty still need review.</pre></form></section></div>`;}
function glossary(){return title('GLOSSARY AND REFERENCES','A precise vocabulary. A source for the claim.','132 terms and a lesson-linked primary reading list. Vendor documentation remains online unless obtained separately.')+`<div class="filterbar"><label class="sr-only" for="glossary-filter">Search terms</label><input id="glossary-filter" class="field" type="search" placeholder="Search a term or definition"></div><div id="glossary-results">${definitions(course.glossary)}</div><details class="card"><summary>Open the reference registry</summary><div class="references">${Object.keys(course.sources).map(id=>`<div class="source-row">${refLink(id)}</div>`).join('')}</div></details>`;}
function definitions(rows){return rows.map(g=>`<div class="definition"><strong>${e(g.term)}</strong><p>${e(g.definition)}</p></div>`).join('')||'<p class="empty">No matching term.</p>';}
function placementBand(){if(progress.completed.length||progress.placement)return '';return '<div class="flow-band placement-band"><div><h3>Not sure where to start?</h3><p>A 12-question placement check, one question from each level, suggests a starting lesson. You can ignore it.</p></div><a class="button secondary" href="#placement">Take the placement check</a></div>';}
function placementResult(r){const lv=course.levels[r.level-1];return '<div class="quiz-summary">'+r.score+' of '+r.total+' correct</div><div class="flow-band"><div><h3>Suggested start: Level '+r.level+' · '+e(lv.title)+'</h3><p>'+(r.score===r.total?'You answered every question correctly. Start at the last level, or pick any lesson you want.':'This is the first level where you missed a question. Earlier levels are worth a quick review.')+' This is only a suggestion; every lesson stays open.</p></div><div class="button-row"><a class="button" href="#lesson/'+r.lesson+'">Start at Lesson '+r.lesson+'</a><a class="button secondary" href="#lesson/1">Ignore and start at Lesson 1</a></div></div>';}
function placementView(){const qs=placementQuestions(course);return title('PLACEMENT CHECK','Find your starting point.','One existing quiz question from each of the twelve levels. Nothing is locked: the result is a suggestion you can ignore.')+quizHtml({questions:qs,attr:'data-placement',key:'placement',heading:'Placement check',saved:null,practice:false})+(progress.placement?'<div class="card"><h2>Your last result</h2>'+placementResult(progress.placement)+'</div>':'');}
function masterySection(){const st=tracksApi.exportState();return '<div class="section-head"><h2>Mastery by level</h2></div><p class="muted small">Mastery combines your latest quiz score (60%) with how well the questions are known in spaced review (40%). It is a study guide, not a grade.</p><div class="mastery-list">'+levelMastery(progress,course).map(m=>meter('Level '+m.level+' · '+m.title,m,'#course/'+m.level)).join('')+'</div><div class="section-head"><h2>Mastery by Academy track</h2></div><div class="mastery-list">'+(course.tracks??[]).map(t=>meter(t.title,trackMastery(t,st,progress.srs),'#track/'+t.id)).join('')+'</div>';}
function notesView(){const notes=collectNotes(progress,course),mistakes=collectMistakes(progress,course,tracksApi.exportState()),cards=mistakeCards(mistakes);return title('NOTES AND MISTAKES','Everything you wrote, and what to fix.','Your lesson notes and bookmarks in one place, and a notebook of the questions you got wrong. Everything stays on this device.')
+'<div class="section-head"><h2>Mistakes notebook</h2><span class="chapter-index">'+mistakes.length+' question'+(mistakes.length===1?'':'s')+'</span></div><p class="muted small">From your latest quiz and assessment attempts, plus review cards you recently forgot. A question leaves the list once a later attempt gets it right or review relearns it.</p>'+(cards.length?'<div class="button-row"><a class="button" href="#review/mistakes">Review my mistakes ('+Math.min(cards.length,24)+' card'+(cards.length===1?'':'s')+')</a></div>':'')+mistakesHtml(mistakes)
+'<div class="section-head"><h2>Notes</h2><span class="chapter-index">'+notes.length+' lesson'+(notes.length===1?'':'s')+'</span></div><div class="filterbar"><label class="sr-only" for="notes-filter">Search your notes</label><input id="notes-filter" class="field" type="search" placeholder="Search your notes"></div><div id="notes-results">'+notesHtml(notes)+'</div>'+(notes.length&&!NATIVE?'<div class="button-row"><button class="button secondary" data-action="export-notes">Export notes (Markdown)</button></div>':'')+(NATIVE?'<p class="muted small">Notes are included in the progress backup on My progress.</p>':'')
+'<div class="section-head"><h2>Bookmarks</h2></div><div class="lesson-list">'+(course.lessons.filter(l=>progress.bookmarks.includes(l.id)).map(lessonRow).join('')||'<div class="empty">Bookmark a lesson to keep it here.</div>')+'</div>';}
function progressView(){const s=scoreSummary();return title('MY PROGRESS','Keep a record of the work.','Reading, quizzes and practical evidence are different measures. Progress and notes stay in this app; export a backup to transfer or preserve them.')+`<div class="stats"><div class="stat"><strong>${progress.completed.length}/${course.lessons.length}</strong><span>lessons marked read</span></div><div class="stat"><strong>${s.total?Math.round(s.correct/s.total*100):0}%</strong><span>average on attempted lesson questions</span></div><div class="stat"><strong>${progress.labs.length}/${course.labs.length}</strong><span>practice activities recorded</span></div><div class="stat"><strong>${progress.final?Math.round(progress.final.score/progress.final.total*100)+'%':'—'}</strong><span>latest final assessment</span></div></div>${!storageAvailable?'<div class="alert">Local storage is unavailable or the saved file could not be read. Export a backup before closing.</div>':''}${features.progressExtras()}${masterySection()}<div class="button-row"><button class="button" data-action="export">Export progress backup</button><button class="button secondary" data-action="import">Import progress backup</button><input id="import-file" type="file" accept="application/json,.json" hidden><a class="button secondary" href="#final">Take final assessment</a></div><div class="section-head"><h2>Bookmarked lessons</h2></div><div class="lesson-list">${course.lessons.filter(l=>progress.bookmarks.includes(l.id)).map(lessonRow).join('')||'<div class="empty">Bookmark a lesson to keep it here.</div>'}</div><div class="section-head"><h2>Your saved notes</h2></div><div class="grid two">${Object.entries(progress.notes).filter(([,n])=>n.trim()).map(([id,n])=>`<article class="card"><a class="text-link" href="#lesson/${id}">Lesson ${id} · ${e(course.lessons[Number(id)-1].title)}</a><p class="notes-preview">${e(n.slice(0,400))}${n.length>400?'…':''}</p></article>`).join('')||'<p class="empty">Notes you save inside a lesson appear here.</p>'}</div><div class="section-head"><h2>Progress controls</h2></div><p class="muted small">Reset removes this browser's reading, quiz, lab, bookmark and note records. Export first if you want a copy.</p><button class="button danger" data-action="reset">Reset this device's progress</button>`;}
function manual(){return `<article class="reader"><div class="reader-body manual">${course.manualHtml}</div></article>`;}
function guide(){return title('STUDY GUIDE','Your course, in the format you need.','Read the current course in the app. The PDF, EPUB and lab kit below are older v1.0.0 editions.')+`<div class="alert" id="legacy-downloads-note"><strong>Downloads are v1.0.0 editions.</strong> The PDF, EPUB and lab kit were produced for edition 1.0.0 and do not include the 2.x expansions of Levels 1 to 12 (lessons 1 to 72) or the 2.x learning tools. The lessons in this app are the current course. These files have not been regenerated.</div><div class="grid two"><article class="card"><span class="tag">v1.0.0 EBOOK</span><h2>Networking course (v1.0.0 edition)</h2><p class="muted">The original 1.0.0 edition: diagrams, labs, quizzes, answer explanations, glossary and references as they stood in v1.0.0. It does not include the 2.x expansions to Levels 1 to 12.</p><div class="button-row"><a class="button" href="downloads/Victorious-Networking-Course.pdf" download>Save PDF (v1.0.0)</a><button class="button secondary" data-action="open-ebook">Read v1.0.0 ebook offline</button><a class="button secondary" href="downloads/Victorious-Networking-Course.epub" download>Download EPUB (v1.0.0)</a></div></article><article class="card"><span class="tag">v1.0.0 PRACTICE FILES</span><h2>Lab toolkit (v1.0.0 edition)</h2><p class="muted">Namespace topology, local fixtures, calculators, synthetic packet data, Pi and ESP32 source, FRR examples and visible HID exercises, as shipped in v1.0.0.</p><a class="button" href="downloads/Victorious-Networking-Lab-Kit.zip" download>Download lab kit (v1.0.0)</a></article></div><div class="alert">This Android app includes the current course lessons, labs, all six videos and infographics, plus the v1.0.0 ebook files for reference. Read offline immediately. Save a copy of the v1.0.0 PDF, EPUB or lab files using the buttons above. External reference links open your browser and need internet access.</div><article class="reader"><div class="reader-body">${course.guideHtml}</div></article>`;}
function searchView(query){const q=query.trim();const r=q?search(course,q):null;const total=r?r.lessons.length+r.labs.length+r.terms.length+r.tracks.length:0;
return title('SEARCH',q?`${total} result${total===1?'':'s'}`:'Find a concept','Every word must match. Lesson titles rank first. Glossary terms and lab instructions are searched too.')+(q?`<p class="muted">Results for “${e(query)}”</p>${r.lessons.length?`<div class="section-head"><h2>Lessons</h2></div><div class="lesson-list">${r.lessons.map(x=>`<a class="lesson-row" href="#lesson/${x.lesson.id}"><span class="lesson-number">${String(x.lesson.id).padStart(2,'0')}</span><div><h3>${e(x.lesson.title)}</h3><p>${e(x.snippet)}</p></div></a>`).join('')}</div>`:''}${r.tracks.length?`<div class="section-head"><h2>Academy tracks</h2></div><div class="lesson-list">${r.tracks.map(x=>`<a class="lesson-row" href="#track/${e(x.track.id)}/${x.lesson.n}"><span class="lesson-number">${String(x.lesson.n).padStart(2,'0')}</span><div><h3>${e(x.lesson.title)}</h3><p>${e(x.track.title)} · ${e(x.snippet)}</p></div></a>`).join('')}</div>`:''}${r.labs.length?`<div class="section-head"><h2>Labs</h2></div><div class="lesson-list">${r.labs.map(x=>`<a class="lesson-row" href="#labs/${x.lab.id}"><span class="lesson-number">L${x.lab.id}</span><div><h3>${e(x.lab.title)}</h3><p>${e(x.snippet)}</p></div></a>`).join('')}</div>`:''}${r.terms.length?`<div class="section-head"><h2>Glossary</h2></div>${definitions(r.terms.map(x=>x.term))}`:''}${total?'':'<div class="empty">Nothing matched. Try fewer or broader words.</div>'}`:'<p class="empty">Enter a term in the search box.</p>');}
function updateBadge(){const badge=document.querySelector('#review-badge');if(!badge||!course)return;const n=features.dueCount();badge.hidden=n===0;badge.textContent=String(n);}
function missing(){return title('COURSE LIBRARY','That page is unavailable.')+'<a class="button" href="#home">Return to overview</a>';}

let lastRoute='';
let leaveLedLab;
let leaveBlocks;
function render(){
  if(!course)return;
  pauseVideos();
  videoPlayers=[];
  const [rawRoute,value='',sub='']=location.hash.slice(1).split('/');
  const route=rawRoute||'home';
  let body;
  if(lastRoute!==route){features.leave();if(lastRoute==='exam')leaveExam();}
  lastRoute=route;
if(route==='home')body=home();else if(route==='tracks')body=tracksApi.index();else if(route==='track')body=tracksApi.view(value,sub);else if(route==='course')body=library(value);else if(route==='lesson')body=lesson(value);else if(route==='labs')body=labs(value);else if(route==='atlas')body=atlas();else if(route==='manual')body=manual();else if(route==='videos')body=videoView(value);else if(route==='review'||route==='drills'||route==='simulator')body=features.view(route);else if(route==='hardware')body=hardware();else if(route==='toolkit')body=toolkit();else if(route==='inventory')body=inventoryView(NATIVE);else if(route==='glossary')body=glossary();else if(route==='placement')body=placementView();else if(route==='notes')body=notesView();else if(route==='terminal')body='<div id="feature-terminal">'+terminalView()+'</div>';else if(route==='exam')body=examView(course);else if(route==='certificate')body=certificateView({course,progress,trackState:tracksApi.exportState()});else if(route==='progress')body=progressView();else if(route==='guide')body=guide();else if(route==='search'){let q='';try{q=decodeURIComponent(value);}catch{}body=searchView(q);}else if(route==='final')body=`<article class="reader">${title('FINAL ASSESSMENT','Put the full path together.','Thirty questions. Recommended pass: at least 24 correct. Practical gates and capstone evidence are separate requirements.')}${quizForm(course.finalExam,'final',progress.final)}</article>`;else body=missing();
leaveLedLab?.();
leaveLedLab=undefined;
leaveBlocks?.();
leaveBlocks=undefined;
stopDiagrams();main.innerHTML=body;
if(route==='labs'&&value==='status-led')leaveLedLab=bindLedLab(main);else{const ledEmbed=main.querySelector('[data-embed="status-led"]');if(ledEmbed){ledEmbed.innerHTML=ledLabWidget();leaveLedLab=bindLedLab(ledEmbed);}}
const readerEl=main.querySelector('article.reader[data-lesson-key]');
leaveBlocks=enhanceBlocks(main,{lessonKey:readerEl?.dataset.lessonKey||(route+':'+value+(sub?':'+sub:'')),format:readerEl?.dataset.lessonFormat||null});
enhanceDiagrams(main).catch(()=>{});document.querySelectorAll('nav a').forEach(a=>a.classList.toggle('active',a.dataset.section===(route==='lesson'||route==='placement'?'course':route==='final'?'progress':route==='track'?'tracks':route==='inventory'?'toolkit':route==='certificate'?'exam':route)));
  setMenu(false);
  window.scrollTo(0,0);
  if(route==='videos'){
    videoPlayers=videos.map(video=>{
      const card=document.getElementById('video-'+video.id);
      return bindVideoPlayback(card,video,progress.videoState,persist);
    });
    loadChapters();
    if(value) document.getElementById('video-'+value)?.scrollIntoView();
  }
  if(route==='review'||route==='drills'||route==='simulator')features.afterRender(route);
  if(route==='review'&&value==='mistakes')features.startCustom(mistakeCards(collectMistakes(progress,course,tracksApi.exportState())));
  if(route==='inventory')bindInventory(main);
  if(route==='terminal')bindTerminal(main);
  if(route==='exam'||route==='certificate')bindExam(main,{getCourse:()=>course,rerender:()=>render()});
  updateBadge();
  document.title=(route==='lesson'?course.lessons[Number(value)-1]?.title+' · ':'')+'Victorious Networking Academy';
}

document.querySelector('#menu-btn').addEventListener('click',()=>setMenu(!document.querySelector('#sidebar').classList.contains('open')));
document.querySelector('#close-menu').addEventListener('click',()=>setMenu(false,true));
document.addEventListener('keydown',ev=>{if(ev.key==='Escape'&&document.querySelector('#sidebar').classList.contains('open'))setMenu(false,true);});
document.querySelector('#search-form').addEventListener('submit',ev=>{ev.preventDefault();location.hash='search/'+encodeURIComponent(document.querySelector('#search').value.trim());});
main.addEventListener('input',ev=>{const el=ev.target;
if(el.id==='notes-filter'){document.querySelector('#notes-results').innerHTML=notesHtml(collectNotes(progress,course,el.value));return;}
if(el.id!=='glossary-filter'&&el.id!=='hardware-filter')return;
const q=el.value.trim().toLowerCase();
if(el.id==='glossary-filter')document.querySelector('#glossary-results').innerHTML=definitions(course.glossary.filter(g=>(g.term+' '+g.definition).toLowerCase().includes(q)));
if(el.id==='hardware-filter')document.querySelector('#hardware-results').innerHTML=hardwareCards(course.catalog.filter(c=>(c.name+' '+c.status+' '+c.goal).toLowerCase().includes(q)));
});
main.addEventListener('change',ev=>{if(ev.target.matches('.quiz input, .quiz select')){const r=ev.target.closest('form').querySelector('.quiz-result');r.innerHTML='';const f=ev.target.closest('fieldset')?.querySelector('.q-feedback');if(f)f.innerHTML='';}});
function questionsFor(form){if(form.matches('[data-quiz]')){const id=form.dataset.quiz;return id==='final'?course.finalExam:course.lessons[Number(id)-1]?.quiz;}return tracksApi.questionsFor(form);}
main.addEventListener('click',ev=>{onQuizClick(ev,questionsFor);});

main.addEventListener('submit',ev=>{ev.preventDefault();const form=ev.target;
if(form.matches('[data-placement]')){const qs=placementQuestions(course);try{const res=gradeForm(form,qs);const r=recommendStart(qs,res.answers,course);progress.placement={level:r.level,lesson:r.lesson,score:r.score,total:r.total};persist();form.querySelector('.quiz-result').innerHTML=placementResult(r);form.querySelector('.quiz-result').scrollIntoView({block:'nearest'});}catch(err){toast(err.message);}return;}
if(form.matches('[data-quiz]')){const id=form.dataset.quiz,questions=id==='final'?course.finalExam:course.lessons[Number(id)-1].quiz;
try{const result=gradeForm(form,questions);resetRetry(form);logActivity(progress,dayNumber());let marked=false;if(id==='final')progress.final=result;else{progress.quizzes[id]=result;if(passed(result)&&!progress.completed.includes(Number(id))){progress.completed=[...progress.completed,Number(id)];marked=true;}}persist();form.querySelector('.quiz-result').innerHTML=feedback(questions,result,id!=='final');if(marked){const b=document.querySelector('[data-action=complete]');if(b){b.textContent='Marked as read';b.setAttribute('aria-pressed','true');}toast('Quiz passed. Lesson marked as read.');}form.querySelector('.quiz-result').scrollIntoView({block:'nearest',behavior:'smooth'});}catch(err){toast(err.message);}return;}
if(form.matches('[data-tool]')){const fd=new FormData(form),type=form.dataset.tool,out=form.querySelector('.result');try{let text;
if(type==='subnet'){const r=subnet(String(fd.get('cidr')));text=`Network: ${r.network}\nMask: ${r.mask}\nTotal: ${r.total.toLocaleString()}\nUsable: ${r.usable.toLocaleString()}\nRange: ${r.first} to ${r.last}\n${r.prefix>=31?'Special /31 or /32 case; /31 assumes point-to-point support.':'Broadcast: '+r.broadcast}`;}
if(type==='route'){const r=lookup(String(fd.get('destination')),String(fd.get('routes')));text=r?`Most specific match: ${r.network}\nNext hop / label: ${r.hop}\nThis is a lookup model, not a live reachability test.`:'No matching route in the supplied list.';}
if(type==='transfer'){const mb=positive(fd.get('megabytes'),'file size',true),rate=positive(fd.get('mbps'),'rate'),rtt=positive(fd.get('rtt'),'RTT',true);text=`Ideal transfer: ${(mb*8/rate).toFixed(2)} seconds\nBDP: ${(rate*1e6*rtt/1000/8).toLocaleString()} bytes\nDecimal units and constant useful rate assumed.`;}
if(type==='rf'){const rate=positive(fd.get('msps'),'sample rate'),seconds=positive(fd.get('seconds'),'duration',true),source=Number(fd.get('source')),loss=positive(fd.get('loss'),'passive loss',true);if(!Number.isFinite(source))throw new Error('Enter a finite source power.');text=`Raw IQ: ${(rate*1e6*seconds*2).toLocaleString()} bytes\nEstimated receiver input: ${(source-loss).toFixed(2)} dBm\nArithmetic only. Verify model limits, uncertainty and component ratings.`;}
out.textContent=text;}catch(err){out.textContent=err.message;} }
});

main.addEventListener('click',ev=>{tracksApi.onClick(ev);});
main.addEventListener('submit',ev=>{if(ev.target.closest('form[data-tquiz],form[data-texam]')){ev.preventDefault();tracksApi.onSubmit(ev);}});
main.addEventListener('click',async ev=>{const b=ev.target.closest('[data-action]');if(!b)return;const action=b.dataset.action,id=Number(b.dataset.id);
if(action==='bookmark'){progress.bookmarks=toggle(progress.bookmarks,id);persist();b.textContent=progress.bookmarks.includes(id)?'Bookmarked':'Bookmark lesson';b.setAttribute('aria-pressed',String(progress.bookmarks.includes(id)));}
if(action==='complete'){progress.completed=toggle(progress.completed,id);if(progress.completed.includes(id))logActivity(progress,dayNumber());persist();b.textContent=progress.completed.includes(id)?'Marked as read':'Mark as read';b.setAttribute('aria-pressed',String(progress.completed.includes(id)));}
if(action==='lab-done'){progress.labs=toggle(progress.labs,id);if(progress.labs.includes(id))logActivity(progress,dayNumber());persist();b.textContent=progress.labs.includes(id)?'Practice recorded':'Record practice completed';b.setAttribute('aria-pressed',String(progress.labs.includes(id)));}
if(action==='save-note'){progress.notes[id]=document.querySelector('#lesson-note').value;if(persist())toast('Note saved on this device.');}
if(action==='seek'){const player=document.querySelector('#player-'+b.dataset.video);if(player){player.currentTime=Number(b.dataset.t);player.focus();player.play().catch(()=>{});}return;}
if(action==='open-ebook'){window.AndroidCourse.openEbook();return;}
if(action==='export'&&NATIVE){window.AndroidCourse.exportProgress(JSON.stringify({...progress,tracks:tracksApi.exportState(),exportedAt:new Date().toISOString()},null,2));return;}
if(action==='import'&&NATIVE){window.AndroidCourse.importProgress();return;}
if(action==='export'){const blob=new Blob([JSON.stringify({...progress,tracks:tracksApi.exportState(),exportedAt:new Date().toISOString()},null,2)],{type:'application/json'});const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='Victorious-Networking-Progress.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
if(action==='import')document.querySelector('#import-file').click();
if(action==='export-notes'&&!NATIVE){const blob=new Blob([notesMarkdown(collectNotes(progress,course))],{type:'text/markdown'});const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='Victorious-Networking-Notes.md';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
if(action==='reset'&&confirm('Remove progress and notes from this browser? Export a backup first if needed.')){progress=freshProgress();persist();tracksApi.importState(null);render();toast('This device’s course progress was reset.');}
});

main.addEventListener('change',ev=>{if(ev.target.id!=='daily-goal')return;const n=Number(ev.target.value);if(Number.isInteger(n)&&n>=1&&n<=50){progress.goal=n;persist();render();document.querySelector('#daily-goal')?.focus();toast('Daily goal set to '+n+'.');}});
main.addEventListener('change',async ev=>{if(ev.target.id!=='import-file')return;const file=ev.target.files[0];if(!file)return;
try{if(file.size>1_000_000)throw new Error('The progress file is too large.');const raw=JSON.parse(await file.text());const next=sanitizeProgress(raw);
// Recompute scores from the known course key rather than trusting imported totals.
reconcile(next,course);
if(confirm('Replace this browser’s current progress and notes with this backup?')){progress=next;persist();tracksApi.importState(raw.tracks);render();toast('Progress backup imported.');}}
catch(err){toast('Import did not change progress: '+err.message);} });

document.querySelector('.skip').addEventListener('click',ev=>{ev.preventDefault();main.focus();});
window.addEventListener('hashchange',render);
window.addEventListener('pagehide',pauseVideos);
document.addEventListener('visibilitychange',()=>{if(document.hidden)pauseVideos();});
async function boot(){try{const responses=await Promise.all([fetch('course.json'),fetch('videos.json')]);if(responses.some(r=>!r.ok))throw new Error('Course files are unavailable.');[course,videos]=await Promise.all(responses.map(r=>r.json()));reconcile(progress,course);let rawTracks=null;try{rawTracks=localStorage.getItem(TRACKS_KEY);}catch{}tracksApi.load(rawTracks);const tc=document.querySelector('#tracks-count');if(tc)tc.textContent=String(tracksApi.count());render();}catch(err){main.innerHTML=title('COURSE LOADING','The course could not open.',err.message)+'<p class="muted">Reload this page. Your existing progress is kept on this device.</p>';}}
initThemeToggle(document.querySelector('#theme-btn'));
initReadingControls(document.querySelector('#text-btn'),document.querySelector('#spacing-btn'));
// Native bridges accept packaged assets and documents selected by the user.
window.VictoriousAndroid={pauseVideos,receiveInventoryReport,importProgress(json){
 try{
  if(!course)throw new Error('Wait for the course to open, then import again.');
  const raw=JSON.parse(json);const next=sanitizeProgress(raw);
  reconcile(next,course);
  if(confirm('Replace this app’s progress and notes with this backup?')){progress=next;persist();tracksApi.importState(raw.tracks);render();toast('Progress backup imported.');}
 }catch(err){toast('Import did not change progress: '+err.message);}
}};
document.addEventListener('click',ev=>{
 if(!NATIVE)return;const link=ev.target.closest('a[href]');if(!link)return;
 const url=new URL(link.href,location.href);
 if(url.origin!==location.origin){ev.preventDefault();ev.stopImmediatePropagation();window.AndroidCourse.openExternal(url.href);return;}
 if(link.hasAttribute('download')){ev.preventDefault();ev.stopImmediatePropagation();const path=decodeURIComponent(url.pathname.slice('/assets/'.length));window.AndroidCourse.saveAsset(path);return;}
 if(link.target==='_blank'){ev.preventDefault();location.href=url.href;}
},true);
boot();
