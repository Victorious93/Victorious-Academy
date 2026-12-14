import { sanitizeVideoState } from './video-playback.mjs';
import { answered, isCorrect, plausibleAnswer } from './qtypes.mjs';

export function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
}

export const SCHEMA=2;
export const LESSON_COUNT=72;
export const LAB_COUNT=24;
// q = core lesson question, f = final exam, g = glossary, t = Academy track lesson question (t.<track>.<lesson>.<question>)
const CARD_ID=/^(q\d{1,2}\.\d{1,2}|f\.\d{1,2}|g\.\d{1,3}|t\.[a-z0-9-]{1,40}\.\d{1,3}\.\d{1,2})$/;
const MAX_SRS_CARDS=5000;

export function freshProgress() {
  return {schema:SCHEMA, completed:[], bookmarks:[], notes:{}, quizzes:{}, labs:[], final:null, lastLesson:1,
    srs:{}, drills:{attempted:0,correct:0,byType:{}}, streak:{last:null,count:0,best:0}, videoState:{}, activity:{}, goal:3};
}

function ids(values,max) {
  if (!Array.isArray(values) || values.length>max*2) throw new Error('Invalid progress list.');
  if (values.some(x=>!Number.isInteger(x)||x<1||x>max)) throw new Error('Invalid item number.');
  return [...new Set(values)];
}

function attempt(q,[min,max]) {
  if (!q || !Array.isArray(q.answers) || q.answers.length<min || q.answers.length>max || q.answers.some(a=>!plausibleAnswer(a))) throw new Error('Invalid quiz answers.');
  const total=q.answers.length;
  if (!Number.isInteger(q.score)||q.score<0||q.score>total||q.total!==total) throw new Error('Invalid quiz score.');
  return {answers:q.answers.map(a=>Array.isArray(a)?a.slice():a),score:q.score,total};
}

function int(value,min,max,label) {
  if(!Number.isInteger(value)||value<min||value>max) throw new Error('Invalid '+label+'.');
  return value;
}

function sanitizeSrs(value) {
  if(value===undefined) return {};
  if(!value||typeof value!=='object'||Array.isArray(value)||Object.keys(value).length>MAX_SRS_CARDS) throw new Error('Invalid review records.');
  const out={};
  for(const [id,c] of Object.entries(value)) {
    if(!CARD_ID.test(id)||!c||typeof c!=='object') throw new Error('Invalid review card.');
    out[id]={box:int(c.box,0,7,'review box'),due:int(c.due,0,100000,'review date'),reps:int(c.reps,0,10000,'review count'),lapses:int(c.lapses,0,10000,'lapse count')};
  }
  return out;
}

function sanitizeDrills(value) {
  if(value===undefined) return {attempted:0,correct:0,byType:{}};
  if(!value||typeof value!=='object') throw new Error('Invalid drill record.');
  const attempted=int(value.attempted,0,1e7,'drill count'),correct=int(value.correct,0,attempted,'drill score');
  const byType={};
  if(!value.byType||typeof value.byType!=='object'||Array.isArray(value.byType)||Object.keys(value.byType).length>32) throw new Error('Invalid drill types.');
  for(const [type,t] of Object.entries(value.byType)) {
    if(!/^[a-z-]{1,24}$/.test(type)||!t) throw new Error('Invalid drill type.');
    const a=int(t.a,0,1e7,'drill count');byType[type]={a,c:int(t.c,0,a,'drill score')};
  }
  return {attempted,correct,byType};
}

function sanitizeStreak(value) {
  if(value===undefined) return {last:null,count:0,best:0};
  if(!value||typeof value!=='object') throw new Error('Invalid streak.');
  const last=value.last===null?null:int(value.last,0,100000,'streak date');
  return {last,count:int(value.count,0,100000,'streak'),best:int(value.best,0,100000,'best streak')};
}

function sanitizeActivity(value) {
  if(value===undefined) return {};
  if(!value||typeof value!=='object'||Array.isArray(value)||Object.keys(value).length>400) throw new Error('Invalid activity record.');
  const out={};
  for(const [d,n] of Object.entries(value)) { if(!/^\d{1,6}$/.test(d)) throw new Error('Invalid activity day.'); out[String(Number(d))]=int(n,0,100000,'activity count'); }
  return out;
}

export function sanitizeProgress(value) {
  if (!value || typeof value!=='object' || (value.schema!==1 && value.schema!==SCHEMA)) throw new Error('Unsupported progress file.');
  const out=freshProgress();
  out.completed=ids(value.completed??[],LESSON_COUNT);out.bookmarks=ids(value.bookmarks??[],LESSON_COUNT);out.labs=ids(value.labs??[],LAB_COUNT);
  if (!value.notes||typeof value.notes!=='object'||Array.isArray(value.notes)) throw new Error('Invalid notes.');
  if(Object.keys(value.notes).length>72) throw new Error('Too many notes.');
  for(const [id,note] of Object.entries(value.notes)) {
    if(!/^\d+$/.test(id)||Number(id)<1||Number(id)>72||typeof note!=='string'||note.length>10000) throw new Error('Invalid note.');
    out.notes[String(Number(id))]=note;
  }
  if (!value.quizzes||typeof value.quizzes!=='object'||Array.isArray(value.quizzes)) throw new Error('Invalid quizzes.');
  if(Object.keys(value.quizzes).length>72) throw new Error('Too many quiz records.');
  for(const [id,q] of Object.entries(value.quizzes)) {
    if(!/^\d+$/.test(id)||Number(id)<1||Number(id)>72) throw new Error('Invalid quiz number.');
    out.quizzes[String(Number(id))]=attempt(q,[1,12]);
  }
  if(value.final) out.final=attempt(value.final,[1,60]);
  if(Number.isInteger(value.lastLesson)&&value.lastLesson>=1&&value.lastLesson<=72) out.lastLesson=value.lastLesson;
  out.srs=sanitizeSrs(value.srs);out.drills=sanitizeDrills(value.drills);out.streak=sanitizeStreak(value.streak);
  out.videoState=sanitizeVideoState(value.videoState);
  out.activity=sanitizeActivity(value.activity);
  if(value.placement!==undefined&&value.placement!==null){const pl=value.placement;if(!pl||typeof pl!=='object')throw new Error('Invalid placement record.');const total=int(pl.total,1,60,'placement total');out.placement={level:int(pl.level,1,12,'placement level'),lesson:int(pl.lesson,1,LESSON_COUNT,'placement lesson'),score:int(pl.score,0,total,'placement score'),total};}
  if(value.goal!==undefined) out.goal=int(value.goal,1,50,'daily goal');
  return out;
}

/** Re-grade stored attempts against the current course; drop attempts whose quiz has changed shape. */
export function reconcile(progress,course) {
  for(const [id,q] of Object.entries(progress.quizzes)) {
    const quiz=course.lessons[Number(id)-1]?.quiz;
    if(!quiz||quiz.length!==q.answers.length) delete progress.quizzes[id]; else progress.quizzes[id]=grade(quiz,q.answers);
  }
  if(progress.final) {
    if(progress.final.answers.length!==course.finalExam.length) progress.final=null; else progress.final=grade(course.finalExam,progress.final.answers);
  }
  return progress;
}

export function ipv4(text) {
  if(!/^\d{1,3}(\.\d{1,3}){3}$/.test(text)) throw new Error('Enter four decimal IPv4 octets.');
  const a=text.split('.').map(Number);
  if(a.some(v=>v>255))throw new Error('Each octet must be 0 through 255.');
  return a.reduce((n,v)=>n*256+v,0);
}
export function ipText(n) {return [24,16,8,0].map(s=>(n>>>s)&255).join('.');}
export function subnet(text) {
  const parts=text.trim().split('/');
  if(parts.length!==2||!/^\d{1,2}$/.test(parts[1]))throw new Error('Use an IPv4 address and prefix, for example 192.168.50.77/26.');
  const n=ipv4(parts[0]),p=Number(parts[1]);
  if(p<0||p>32)throw new Error('Prefix must be 0 through 32.');
  const mask=p===0?0:(0xffffffff<<(32-p))>>>0;
  const start=(n&mask)>>>0,size=2**(32-p),end=start+size-1;
  return {network:`${ipText(start)}/${p}`,mask:ipText(mask),total:size,usable:p>=31?size:size-2,
    first:ipText(p>=31?start:start+1),last:ipText(p>=31?end:end-1),broadcast:ipText(end),prefix:p,start,end};
}
export function lookup(destination,lines) {
  const target=ipv4(destination.trim());
  const rows=lines.trim().split(/\n/).filter(Boolean).map(line=>{
    const pieces=line.split('=');if(pieces.length!==2||!pieces[1].trim())throw new Error('Each route needs prefix=next-hop label.');
    const route=subnet(pieces[0].trim());
    if(pieces[0].trim().split('/')[0]!==ipText(route.start))throw new Error('Route prefixes must begin at their network boundary.');
    return {...route,hop:pieces[1].trim()};
  });
  return rows.filter(r=>target>=r.start&&target<=r.end).sort((a,b)=>b.prefix-a.prefix)[0]??null;
}
export function positive(value,label,allowZero=false) {
  if(String(value).trim()==='')throw new Error(`Enter ${label}.`);
  const n=Number(value);if(!Number.isFinite(n)||(allowZero?n<0:n<=0))throw new Error(`Enter a ${allowZero?'nonnegative':'positive'} ${label}.`);return n;
}
export function grade(questions,answers) {
  if(answers.length!==questions.length||questions.some((q,i)=>!answered(q,answers[i])))throw new Error('Answer every question first.');
  return {answers:answers.map(a=>Array.isArray(a)?a.slice():a),score:questions.reduce((n,q,i)=>n+(isCorrect(q,answers[i])?1:0),0),total:questions.length};
}
