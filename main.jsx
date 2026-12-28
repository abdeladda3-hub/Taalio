import React, { useEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import {
  BookOpen, MessageCircle, Headphones, Languages, Flame, Trophy, ChevronRight,
  Menu, X, Sparkles, Volume2, CheckCircle2, ArrowRight, Play, Target,
  Settings, Search, RotateCcw, Send, Globe2
} from 'lucide-react';
import './style.css';

const LANGUAGES = ['Arabic','Chinese','Dutch','English','French','German','Italian','Japanese','Korean','Portuguese','Spanish','Turkish'];
const LEVELS = ['A0','A1','A2','B1','B2','C1','C2'];
const LESSONS = [
  { id:'greetings', icon:'👋', title:'Greetings & introductions', sub:'Say hello and introduce yourself', level:'A1', time:'8 min', tag:'START HERE', words:5,
    steps:[['Learn','Hola means hello. Buenos días means good morning.'],['Try it','You meet someone in the morning. Greet them politely.'],['Remember','Mucho gusto means nice to meet you.']] },
  { id:'coffee', icon:'☕', title:'At the coffee shop', sub:'Order a drink with confidence', level:'A1', time:'10 min', tag:'EVERYDAY', words:7,
    steps:[['Learn','Un café, por favor means A coffee, please.'],['Try it','Ask for a coffee and say thank you.'],['Remember','La cuenta, por favor means The bill, please.']] },
  { id:'directions', icon:'🧭', title:'Finding your way', sub:'Ask for and understand directions', level:'A2', time:'12 min', tag:'PRACTICAL', words:6,
    steps:[['Learn','¿Dónde está…? means Where is…?'],['Try it','Ask where the station is.'],['Remember','A la derecha means to the right.']] },
  { id:'shopping', icon:'🛍️', title:'Shopping basics', sub:'Ask prices and find what you need', level:'A2', time:'9 min', tag:'EVERYDAY', words:6,
    steps:[['Learn','¿Cuánto cuesta? means How much does it cost?'],['Try it','Ask how much something costs.'],['Remember','Es demasiado caro means It is too expensive.']] },
  { id:'restaurant', icon:'🍽️', title:'At a restaurant', sub:'Order food and ask for the menu', level:'A2', time:'11 min', tag:'PRACTICAL', words:8,
    steps:[['Learn','Una mesa para dos means A table for two.'],['Try it','Ask for the menu, please.'],['Remember','Está delicioso means It is delicious.']] },
  { id:'travel', icon:'✈️', title:'Travel essentials', sub:'Useful phrases for your next trip', level:'B1', time:'13 min', tag:'TRAVEL', words:8,
    steps:[['Learn','Tengo una reserva means I have a reservation.'],['Try it','Explain that you have a reservation.'],['Remember','¿A qué hora sale? means What time does it leave?']] }
];
const VOCAB = [
  {word:'Hola',meaning:'Hello',sound:'OH-lah',emoji:'👋'},
  {word:'Gracias',meaning:'Thank you',sound:'GRAH-see-ahs',emoji:'🙏'},
  {word:'Por favor',meaning:'Please',sound:'por fah-VOR',emoji:'✨'},
  {word:'Buenos días',meaning:'Good morning',sound:'BWEH-nohs DEE-ahs',emoji:'🌞'},
  {word:'¿Dónde está…?',meaning:'Where is…?',sound:'DOHN-deh es-TAH',emoji:'🧭'},
  {word:'Un café',meaning:'A coffee',sound:'oon kah-FEH',emoji:'☕'}
];
const readStore = (key, fallback) => {
  try { const value = localStorage.getItem(key); return value === null ? fallback : JSON.parse(value); }
  catch { return fallback; }
};
function speak(text, language) {
  if (!('speechSynthesis' in window)) return;
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  const codes = {Spanish:'es-ES',English:'en-US',French:'fr-FR',German:'de-DE',Dutch:'nl-NL',Italian:'it-IT',Portuguese:'pt-PT',Arabic:'ar-SA',Japanese:'ja-JP',Korean:'ko-KR',Chinese:'zh-CN',Turkish:'tr-TR'};
  utterance.lang = codes[language] || 'es-ES';
  window.speechSynthesis.speak(utterance);
}
function tutorReply(message) {
  const m = message.toLowerCase();
  if (/hola|buenos|hello|hi/.test(m)) return '¡Muy bien! 👋 That is a friendly greeting. You can also say “Buenos días” in the morning. Now try asking for a coffee: “Un café, por favor.”';
  if (/café|cafe|coffee|por favor/.test(m)) return '¡Excelente! “Un café, por favor” means “A coffee, please.” Add “Gracias” to say thank you. Can you try the full phrase?';
  if (/gracias|thank/.test(m)) return '¡De nada! That means “You’re welcome.” You are building a useful everyday conversation.';
  if (/¿|dónde|donde|where/.test(m)) return 'Good attempt! “¿Dónde está…?” means “Where is…?” Try adding a place, for example “¿Dónde está la estación?”';
  return 'Nice effort! I can help you practise greetings, ordering a coffee, saying thank you, and asking for directions. Try a short Spanish phrase and I’ll give you a learning hint.';
}
function App() {
  const [tab,setTab] = useState('Overview');
  const [language,setLanguage] = useState(()=>readStore('taalio-language','Spanish'));
  const [native,setNative] = useState(()=>readStore('taalio-native','English'));
  const [level,setLevel] = useState(()=>readStore('taalio-level','A1'));
  const [done,setDone] = useState(()=>readStore('taalio-done',[]));
  const [savedWords,setSavedWords] = useState(()=>readStore('taalio-words',[]));
  const [showSetup,setShowSetup] = useState(false);
  const [menu,setMenu] = useState(false);
  const [activeLesson,setActiveLesson] = useState(null);
  const [lessonStep,setLessonStep] = useState(0);
  const [answer,setAnswer] = useState('');
  const [messages,setMessages] = useState([{from:'tutor',text:'¡Hola! 👋 Welcome! Let’s practise a real-life conversation. How would you greet someone in the morning?'}]);
  const [search,setSearch] = useState('');
  const [toast,setToast] = useState('');
  useEffect(()=>localStorage.setItem('taalio-language',JSON.stringify(language)),[language]);
  useEffect(()=>localStorage.setItem('taalio-native',JSON.stringify(native)),[native]);
  useEffect(()=>localStorage.setItem('taalio-level',JSON.stringify(level)),[level]);
  useEffect(()=>localStorage.setItem('taalio-done',JSON.stringify(done)),[done]);
  useEffect(()=>localStorage.setItem('taalio-words',JSON.stringify(savedWords)),[savedWords]);
  const progress = Math.round(done.length / LESSONS.length * 100);
  const nav = [['Overview',Target],['My lessons',BookOpen],['Vocabulary',Languages],['AI tutor',MessageCircle],['Listening',Headphones]];
  const filteredWords = useMemo(()=>VOCAB.filter(w=>(w.word+' '+w.meaning).toLowerCase().includes(search.toLowerCase())),[search]);
  function notify(message) { setToast(message); window.setTimeout(()=>setToast(''),2200); }
  function sendMessage() {
    const value=answer.trim(); if(!value) return;
    setMessages(old=>[...old,{from:'user',text:value},{from:'tutor',text:tutorReply(value)}]);
    setAnswer('');
  }
  function openLesson(lesson) { setActiveLesson(lesson); setLessonStep(0); }
  function completeLesson() {
    if(!done.includes(activeLesson.id)) setDone(old=>[...old,activeLesson.id]);
    setActiveLesson(null); notify('Lesson completed — great work!');
  }
  function toggleWord(word) {
    setSavedWords(old=>old.includes(word)?old.filter(x=>x!==word):[...old,word]);
  }
  return <div className="app">
    <aside className={`sidebar ${menu?'open':''}`}>
      <div className="brand"><div className="brandmark">t.</div><span>taalio</span></div>
      <div className="side-label">LEARNING SPACE</div>
      {nav.map(([name,Icon])=><button key={name} onClick={()=>{setTab(name);setMenu(false)}} className={'navitem '+(tab===name?'active':'')}><Icon size={18}/>{name}{name==='AI tutor'&&<span className="new">AI</span>}</button>)}
      <div className="side-bottom">
        <div className="daily-card"><div className="daily-icon"><Flame size={18}/></div><b>Your learning journey</b><p>Small steps every day make a big difference.</p><div className="week">{['M','T','W','T','F','S','S'].map((d,i)=><span className={i===0?'checked':''} key={i}>{i===0?'✓':d}</span>)}</div></div>
        <button className="navitem" onClick={()=>setShowSetup(true)}><Settings size={18}/> Settings</button>
        <div className="profile"><div className="avatar">T</div><div><b>Guest learner</b><small>Learning for free</small></div><span className="dots">•••</span></div>
      </div>
    </aside>
    <main className="main">
      <header><button className="mobile-menu" onClick={()=>setMenu(!menu)}>{menu?<X/>:<Menu/>}</button><div className="crumb">Learning space <span>/</span> {tab}</div><div className="header-right"><div className="streak"><Flame size={17}/> Keep learning</div><button className="language-select" onClick={()=>setShowSetup(true)}>🌍 <span>{language}</span>⌄</button></div></header>
      <div className="content">
        {tab==='Overview'&&<>
          <section className="welcome"><div><div className="eyebrow"><Sparkles size={14}/> YOUR LEARNING JOURNEY</div><h1>Small steps.<br/><em>Big possibilities.</em></h1><p>Every new word opens a door. Let’s keep yours opening.</p><button className="primary" onClick={()=>setTab('My lessons')}>Continue learning <ArrowRight size={17}/></button></div><div className="hero-art"><div className="orbit o1"></div><div className="orbit o2"></div><div className="planet">🌍</div><div className="float-card fc1">¡Hola! <span>👋</span></div><div className="float-card fc2">Bonjour <span>✨</span></div><div className="float-card fc3">你好 <span>💬</span></div></div></section>
          <div className="stats"><div className="stat"><span className="stat-icon purple"><Target/></span><div><small>YOUR LEVEL</small><b>{level}</b></div></div><div className="stat"><span className="stat-icon orange"><Flame/></span><div><small>LESSONS DONE</small><b>{done.length} / {LESSONS.length}</b></div></div><div className="stat"><span className="stat-icon green"><Trophy/></span><div><small>SAVED WORDS</small><b>{savedWords.length}</b></div></div></div>
          <div className="section-head"><div><div className="eyebrow">PICK UP WHERE YOU LEFT OFF</div><h2>Your learning path</h2></div><button className="text-button" onClick={()=>setTab('My lessons')}>All lessons <ChevronRight size={16}/></button></div>
          <div className="lesson-grid">{LESSONS.slice(0,3).map(l=><article className="lesson" key={l.id}><div className="lesson-top"><span className="lesson-emoji">{l.icon}</span><span className="tag">{l.tag}</span></div><h3>{l.title}</h3><p>{l.sub}</p><div className="lesson-meta"><span>{l.level}</span><span>·</span><span>{l.time}</span><button onClick={()=>openLesson(l)} aria-label="Open lesson">{done.includes(l.id)?<CheckCircle2/>:<ArrowRight/>}</button></div></article>)}</div>
          <div className="bottom-grid"><section className="progress-card"><div className="section-head"><div><div className="eyebrow">YOUR PROGRESS</div><h2>Lessons completed</h2></div><span className="muted">{done.length} of {LESSONS.length}</span></div><div className="progress-number">{progress}% <small>lesson progress</small></div><div className="progress-track"><div style={{width:progress+'%'}}/></div><p>Your progress is saved on this device.</p></section><section className="word-card"><div className="eyebrow">WORD OF THE DAY</div><div className="word-line"><span>🌞</span><div><h2>Buenos días</h2><p>Good morning · Spanish</p></div><button onClick={()=>speak('Buenos días',language)} aria-label="Hear pronunciation"><Volume2/></button></div><small className="word-tip">Listen to the pronunciation and try saying it aloud.</small></section></div>
        </>}
        {tab==='My lessons'&&<><div className="eyebrow">YOUR CURRICULUM</div><h1 className="page-title">Learn at your pace.</h1><p className="page-sub">Short, practical lessons designed around real-life conversations.</p><div className="lesson-grid expanded">{LESSONS.map(l=><article className="lesson" key={l.id}><div className="lesson-top"><span className="lesson-emoji">{l.icon}</span><span className="tag">{l.tag}</span></div><h3>{l.title}</h3><p>{l.sub}</p><div className="lesson-meta"><span>{l.level}</span><span>·</span><span>{l.time}</span><button onClick={()=>openLesson(l)}>{done.includes(l.id)?<CheckCircle2/>:<Play size={16}/>}</button></div></article>)}</div><p className="hint">Completed lessons remain saved on this device.</p></>}
        {tab==='Vocabulary'&&<><div className="eyebrow">GROW YOUR WORD BANK</div><h1 className="page-title">Words that stay with you.</h1><p className="page-sub">Search useful phrases, listen to them, and save the ones you want to practise.</p><div className="chat-input" style={{maxWidth:700,marginBottom:15,border:'0',padding:0}}><Search/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search words or meanings…"/></div><div className="vocab-list">{filteredWords.map(w=><div className="vocab" key={w.word}><span className="vocab-emoji">{w.emoji}</span><div><b>{w.word}</b><small>{w.sound}</small></div><strong>{w.meaning}</strong><button onClick={()=>speak(w.word,language)} aria-label="Listen"><Volume2 size={18}/></button><button onClick={()=>toggleWord(w.word)} aria-label="Save word" title="Save word">{savedWords.includes(w.word)?'★':'☆'}</button></div>)}</div>{filteredWords.length===0&&<p className="hint">No matching words. Try another search.</p>}</>}
        {tab==='AI tutor'&&<><div className="eyebrow">PRACTICE WITHOUT PRESSURE</div><h1 className="page-title">Your conversation partner.</h1><p className="page-sub">Practise a short everyday conversation and receive simple learning hints.</p><div className="chat"><div className="chat-head"><div className="tutor-avatar">✦</div><div><b>Taalio practice tutor</b><small>{language} · {level} practice</small></div><span className="online">● Ready</span></div><div className="chat-body">{messages.map((m,i)=><div key={i} className={'bubble '+(m.from==='user'?'user':'tutor')}>{m.text}</div>)}</div><div className="chat-input"><input value={answer} onChange={e=>setAnswer(e.target.value)} onKeyDown={e=>e.key==='Enter'&&sendMessage()} placeholder={`Write a phrase in ${language}…`}/><button onClick={sendMessage} aria-label="Send message"><Send size={17}/></button></div><div className="demo-note">Practice preview · This version uses prepared learning hints, not a connected AI model.</div></div></>}
        {tab==='Listening'&&<><div className="eyebrow">TRAIN YOUR EAR</div><h1 className="page-title">Listen. Understand. Speak.</h1><p className="page-sub">Use speech playback to hear words and short phrases in your chosen language.</p><div className="listen-card"><div className="listen-art">🎧</div><div><span className="tag">PRONUNCIATION PRACTICE</span><h2>Everyday phrases</h2><p>Listen to a phrase, then repeat it aloud. Audio uses your device’s available speech voice.</p><button className="primary" onClick={()=>speak('Hola. Buenos días. Un café, por favor. Muchas gracias.',language)}><Play size={16}/> Play phrases</button></div></div><div className="vocab-list" style={{marginTop:18}}>{VOCAB.slice(0,4).map(w=><div className="vocab" key={w.word}><span className="vocab-emoji">{w.emoji}</span><div><b>{w.word}</b><small>{w.meaning}</small></div><button onClick={()=>speak(w.word,language)}><Volume2 size={18}/></button></div>)}</div></>}
        <footer><span>© 2026 Taalio</span><span>Learn without limits.</span><span>Free for everyone · Always</span></footer>
      </div>
    </main>
    {showSetup&&<div className="modal-backdrop" onClick={()=>setShowSetup(false)}><div className="modal" onClick={e=>e.stopPropagation()}><button className="close" onClick={()=>setShowSetup(false)}><X/></button><div className="eyebrow">MAKE IT YOURS</div><h2>Your learning languages</h2><label>I speak<select value={native} onChange={e=>setNative(e.target.value)}>{LANGUAGES.map(x=><option key={x}>{x}</option>)}</select></label><label>I want to learn<select value={language} onChange={e=>setLanguage(e.target.value)}>{LANGUAGES.filter(x=>x!==native).map(x=><option key={x}>{x}</option>)}</select></label><label>My current level<select value={level} onChange={e=>setLevel(e.target.value)}>{LEVELS.map(x=><option key={x}>{x}</option>)}</select></label><button className="primary full" onClick={()=>{setShowSetup(false);notify('Your preferences have been saved.')}}>Save my learning path <ArrowRight size={17}/></button></div></div>}
    {activeLesson&&<div className="modal-backdrop" onClick={()=>setActiveLesson(null)}><div className="modal" onClick={e=>e.stopPropagation()}><button className="close" onClick={()=>setActiveLesson(null)}><X/></button><div className="eyebrow">LESSON · {activeLesson.level}</div><h2>{activeLesson.icon} {activeLesson.title}</h2><div className="progress-track"><div style={{width:((lessonStep+1)/activeLesson.steps.length*100)+'%'}}/></div><p className="hint">Step {lessonStep+1} of {activeLesson.steps.length}</p><h3>{activeLesson.steps[lessonStep][0]}</h3><p style={{lineHeight:1.7,color:'#596579'}}>{activeLesson.steps[lessonStep][1]}</p><button className="primary full" onClick={()=>lessonStep<activeLesson.steps.length-1?setLessonStep(s=>s+1):completeLesson()}>{lessonStep<activeLesson.steps.length-1?'Next step':'Complete lesson'} <ArrowRight size={17}/></button></div></div>}
    {toast&&<div style={{position:'fixed',bottom:22,left:'50%',transform:'translateX(-50%)',background:'#172b3b',color:'white',padding:'12px 18px',borderRadius:9,zIndex:10,fontSize:13}}>{toast}</div>}
  </div>;
}
createRoot(document.getElementById('root')).render(<App/>);
import React, { useEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import {
  BookOpen, MessageCircle, Headphones, Languages, Flame, Trophy, ChevronRight,
  Menu, X, Sparkles, Volume2, CheckCircle2, ArrowRight, Play, Target,
  Settings, Search, RotateCcw, Send, Globe2
} from 'lucide-react';
import './style.css';

const LANGUAGES = ['Arabic','Chinese','Dutch','English','French','German','Italian','Japanese','Korean','Portuguese','Spanish','Turkish'];
const LEVELS = ['A0','A1','A2','B1','B2','C1','C2'];
const LESSONS = [
  { id:'greetings', icon:'👋', title:'Greetings & introductions', sub:'Say hello and introduce yourself', level:'A1', time:'8 min', tag:'START HERE', words:5,
    steps:[['Learn','Hola means hello. Buenos días means good morning.'],['Try it','You meet someone in the morning. Greet them politely.'],['Remember','Mucho gusto means nice to meet you.']] },
  { id:'coffee', icon:'☕', title:'At the coffee shop', sub:'Order a drink with confidence', level:'A1', time:'10 min', tag:'EVERYDAY', words:7,
    steps:[['Learn','Un café, por favor means A coffee, please.'],['Try it','Ask for a coffee and say thank you.'],['Remember','La cuenta, por favor means The bill, please.']] },
  { id:'directions', icon:'🧭', title:'Finding your way', sub:'Ask for and understand directions', level:'A2', time:'12 min', tag:'PRACTICAL', words:6,
    steps:[['Learn','¿Dónde está…? means Where is…?'],['Try it','Ask where the station is.'],['Remember','A la derecha means to the right.']] },
  { id:'shopping', icon:'🛍️', title:'Shopping basics', sub:'Ask prices and find what you need', level:'A2', time:'9 min', tag:'EVERYDAY', words:6,
    steps:[['Learn','¿Cuánto cuesta? means How much does it cost?'],['Try it','Ask how much something costs.'],['Remember','Es demasiado caro means It is too expensive.']] },
  { id:'restaurant', icon:'🍽️', title:'At a restaurant', sub:'Order food and ask for the menu', level:'A2', time:'11 min', tag:'PRACTICAL', words:8,
    steps:[['Learn','Una mesa para dos means A table for two.'],['Try it','Ask for the menu, please.'],['Remember','Está delicioso means It is delicious.']] },
  { id:'travel', icon:'✈️', title:'Travel essentials', sub:'Useful phrases for your next trip', level:'B1', time:'13 min', tag:'TRAVEL', words:8,
    steps:[['Learn','Tengo una reserva means I have a reservation.'],['Try it','Explain that you have a reservation.'],['Remember','¿A qué hora sale? means What time does it leave?']] }
];
const VOCAB = [
  {word:'Hola',meaning:'Hello',sound:'OH-lah',emoji:'👋'},
  {word:'Gracias',meaning:'Thank you',sound:'GRAH-see-ahs',emoji:'🙏'},
  {word:'Por favor',meaning:'Please',sound:'por fah-VOR',emoji:'✨'},
  {word:'Buenos días',meaning:'Good morning',sound:'BWEH-nohs DEE-ahs',emoji:'🌞'},
  {word:'¿Dónde está…?',meaning:'Where is…?',sound:'DOHN-deh es-TAH',emoji:'🧭'},
  {word:'Un café',meaning:'A coffee',sound:'oon kah-FEH',emoji:'☕'}
];
const readStore = (key, fallback) => {
  try { const value = localStorage.getItem(key); return value === null ? fallback : JSON.parse(value); }
  catch { return fallback; }
};
function speak(text, language) {
  if (!('speechSynthesis' in window)) return;
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  const codes = {Spanish:'es-ES',English:'en-US',French:'fr-FR',German:'de-DE',Dutch:'nl-NL',Italian:'it-IT',Portuguese:'pt-PT',Arabic:'ar-SA',Japanese:'ja-JP',Korean:'ko-KR',Chinese:'zh-CN',Turkish:'tr-TR'};
  utterance.lang = codes[language] || 'es-ES';
  window.speechSynthesis.speak(utterance);
}
function tutorReply(message) {
  const m = message.toLowerCase();
  if (/hola|buenos|hello|hi/.test(m)) return '¡Muy bien! 👋 That is a friendly greeting. You can also say “Buenos días” in the morning. Now try asking for a coffee: “Un café, por favor.”';
  if (/café|cafe|coffee|por favor/.test(m)) return '¡Excelente! “Un café, por favor” means “A coffee, please.” Add “Gracias” to say thank you. Can you try the full phrase?';
  if (/gracias|thank/.test(m)) return '¡De nada! That means “You’re welcome.” You are building a useful everyday conversation.';
  if (/¿|dónde|donde|where/.test(m)) return 'Good attempt! “¿Dónde está…?” means “Where is…?” Try adding a place, for example “¿Dónde está la estación?”';
  return 'Nice effort! I can help you practise greetings, ordering a coffee, saying thank you, and asking for directions. Try a short Spanish phrase and I’ll give you a learning hint.';
}
function App() {
  const [tab,setTab] = useState('Overview');
  const [language,setLanguage] = useState(()=>readStore('taalio-language','Spanish'));
  const [native,setNative] = useState(()=>readStore('taalio-native','English'));
  const [level,setLevel] = useState(()=>readStore('taalio-level','A1'));
  const [done,setDone] = useState(()=>readStore('taalio-done',[]));
  const [savedWords,setSavedWords] = useState(()=>readStore('taalio-words',[]));
  const [showSetup,setShowSetup] = useState(false);
  const [menu,setMenu] = useState(false);
  const [activeLesson,setActiveLesson] = useState(null);
  const [lessonStep,setLessonStep] = useState(0);
  const [answer,setAnswer] = useState('');
  const [messages,setMessages] = useState([{from:'tutor',text:'¡Hola! 👋 Welcome! Let’s practise a real-life conversation. How would you greet someone in the morning?'}]);
  const [search,setSearch] = useState('');
  const [toast,setToast] = useState('');
  useEffect(()=>localStorage.setItem('taalio-language',JSON.stringify(language)),[language]);
  useEffect(()=>localStorage.setItem('taalio-native',JSON.stringify(native)),[native]);
  useEffect(()=>localStorage.setItem('taalio-level',JSON.stringify(level)),[level]);
  useEffect(()=>localStorage.setItem('taalio-done',JSON.stringify(done)),[done]);
  useEffect(()=>localStorage.setItem('taalio-words',JSON.stringify(savedWords)),[savedWords]);
  const progress = Math.round(done.length / LESSONS.length * 100);
  const nav = [['Overview',Target],['My lessons',BookOpen],['Vocabulary',Languages],['AI tutor',MessageCircle],['Listening',Headphones]];
  const filteredWords = useMemo(()=>VOCAB.filter(w=>(w.word+' '+w.meaning).toLowerCase().includes(search.toLowerCase())),[search]);
  function notify(message) { setToast(message); window.setTimeout(()=>setToast(''),2200); }
  function sendMessage() {
    const value=answer.trim(); if(!value) return;
    setMessages(old=>[...old,{from:'user',text:value},{from:'tutor',text:tutorReply(value)}]);
    setAnswer('');
  }
  function openLesson(lesson) { setActiveLesson(lesson); setLessonStep(0); }
  function completeLesson() {
    if(!done.includes(activeLesson.id)) setDone(old=>[...old,activeLesson.id]);
    setActiveLesson(null); notify('Lesson completed — great work!');
  }
  function toggleWord(word) {
    setSavedWords(old=>old.includes(word)?old.filter(x=>x!==word):[...old,word]);
  }
  return <div className="app">
    <aside className={`sidebar ${menu?'open':''}`}>
      <div className="brand"><div className="brandmark">t.</div><span>taalio</span></div>
      <div className="side-label">LEARNING SPACE</div>
      {nav.map(([name,Icon])=><button key={name} onClick={()=>{setTab(name);setMenu(false)}} className={'navitem '+(tab===name?'active':'')}><Icon size={18}/>{name}{name==='AI tutor'&&<span className="new">AI</span>}</button>)}
      <div className="side-bottom">
        <div className="daily-card"><div className="daily-icon"><Flame size={18}/></div><b>Your learning journey</b><p>Small steps every day make a big difference.</p><div className="week">{['M','T','W','T','F','S','S'].map((d,i)=><span className={i===0?'checked':''} key={i}>{i===0?'✓':d}</span>)}</div></div>
        <button className="navitem" onClick={()=>setShowSetup(true)}><Settings size={18}/> Settings</button>
        <div className="profile"><div className="avatar">T</div><div><b>Guest learner</b><small>Learning for free</small></div><span className="dots">•••</span></div>
      </div>
    </aside>
    <main className="main">
      <header><button className="mobile-menu" onClick={()=>setMenu(!menu)}>{menu?<X/>:<Menu/>}</button><div className="crumb">Learning space <span>/</span> {tab}</div><div className="header-right"><div className="streak"><Flame size={17}/> Keep learning</div><button className="language-select" onClick={()=>setShowSetup(true)}>🌍 <span>{language}</span>⌄</button></div></header>
      <div className="content">
        {tab==='Overview'&&<>
          <section className="welcome"><div><div className="eyebrow"><Sparkles size={14}/> YOUR LEARNING JOURNEY</div><h1>Small steps.<br/><em>Big possibilities.</em></h1><p>Every new word opens a door. Let’s keep yours opening.</p><button className="primary" onClick={()=>setTab('My lessons')}>Continue learning <ArrowRight size={17}/></button></div><div className="hero-art"><div className="orbit o1"></div><div className="orbit o2"></div><div className="planet">🌍</div><div className="float-card fc1">¡Hola! <span>👋</span></div><div className="float-card fc2">Bonjour <span>✨</span></div><div className="float-card fc3">你好 <span>💬</span></div></div></section>
          <div className="stats"><div className="stat"><span className="stat-icon purple"><Target/></span><div><small>YOUR LEVEL</small><b>{level}</b></div></div><div className="stat"><span className="stat-icon orange"><Flame/></span><div><small>LESSONS DONE</small><b>{done.length} / {LESSONS.length}</b></div></div><div className="stat"><span className="stat-icon green"><Trophy/></span><div><small>SAVED WORDS</small><b>{savedWords.length}</b></div></div></div>
          <div className="section-head"><div><div className="eyebrow">PICK UP WHERE YOU LEFT OFF</div><h2>Your learning path</h2></div><button className="text-button" onClick={()=>setTab('My lessons')}>All lessons <ChevronRight size={16}/></button></div>
          <div className="lesson-grid">{LESSONS.slice(0,3).map(l=><article className="lesson" key={l.id}><div className="lesson-top"><span className="lesson-emoji">{l.icon}</span><span className="tag">{l.tag}</span></div><h3>{l.title}</h3><p>{l.sub}</p><div className="lesson-meta"><span>{l.level}</span><span>·</span><span>{l.time}</span><button onClick={()=>openLesson(l)} aria-label="Open lesson">{done.includes(l.id)?<CheckCircle2/>:<ArrowRight/>}</button></div></article>)}</div>
          <div className="bottom-grid"><section className="progress-card"><div className="section-head"><div><div className="eyebrow">YOUR PROGRESS</div><h2>Lessons completed</h2></div><span className="muted">{done.length} of {LESSONS.length}</span></div><div className="progress-number">{progress}% <small>lesson progress</small></div><div className="progress-track"><div style={{width:progress+'%'}}/></div><p>Your progress is saved on this device.</p></section><section className="word-card"><div className="eyebrow">WORD OF THE DAY</div><div className="word-line"><span>🌞</span><div><h2>Buenos días</h2><p>Good morning · Spanish</p></div><button onClick={()=>speak('Buenos días',language)} aria-label="Hear pronunciation"><Volume2/></button></div><small className="word-tip">Listen to the pronunciation and try saying it aloud.</small></section></div>
        </>}
        {tab==='My lessons'&&<><div className="eyebrow">YOUR CURRICULUM</div><h1 className="page-title">Learn at your pace.</h1><p className="page-sub">Short, practical lessons designed around real-life conversations.</p><div className="lesson-grid expanded">{LESSONS.map(l=><article className="lesson" key={l.id}><div className="lesson-top"><span className="lesson-emoji">{l.icon}</span><span className="tag">{l.tag}</span></div><h3>{l.title}</h3><p>{l.sub}</p><div className="lesson-meta"><span>{l.level}</span><span>·</span><span>{l.time}</span><button onClick={()=>openLesson(l)}>{done.includes(l.id)?<CheckCircle2/>:<Play size={16}/>}</button></div></article>)}</div><p className="hint">Completed lessons remain saved on this device.</p></>}
        {tab==='Vocabulary'&&<><div className="eyebrow">GROW YOUR WORD BANK</div><h1 className="page-title">Words that stay with you.</h1><p className="page-sub">Search useful phrases, listen to them, and save the ones you want to practise.</p><div className="chat-input" style={{maxWidth:700,marginBottom:15,border:'0',padding:0}}><Search/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search words or meanings…"/></div><div className="vocab-list">{filteredWords.map(w=><div className="vocab" key={w.word}><span className="vocab-emoji">{w.emoji}</span><div><b>{w.word}</b><small>{w.sound}</small></div><strong>{w.meaning}</strong><button onClick={()=>speak(w.word,language)} aria-label="Listen"><Volume2 size={18}/></button><button onClick={()=>toggleWord(w.word)} aria-label="Save word" title="Save word">{savedWords.includes(w.word)?'★':'☆'}</button></div>)}</div>{filteredWords.length===0&&<p className="hint">No matching words. Try another search.</p>}</>}
        {tab==='AI tutor'&&<><div className="eyebrow">PRACTICE WITHOUT PRESSURE</div><h1 className="page-title">Your conversation partner.</h1><p className="page-sub">Practise a short everyday conversation and receive simple learning hints.</p><div className="chat"><div className="chat-head"><div className="tutor-avatar">✦</div><div><b>Taalio practice tutor</b><small>{language} · {level} practice</small></div><span className="online">● Ready</span></div><div className="chat-body">{messages.map((m,i)=><div key={i} className={'bubble '+(m.from==='user'?'user':'tutor')}>{m.text}</div>)}</div><div className="chat-input"><input value={answer} onChange={e=>setAnswer(e.target.value)} onKeyDown={e=>e.key==='Enter'&&sendMessage()} placeholder={`Write a phrase in ${language}…`}/><button onClick={sendMessage} aria-label="Send message"><Send size={17}/></button></div><div className="demo-note">Practice preview · This version uses prepared learning hints, not a connected AI model.</div></div></>}
        {tab==='Listening'&&<><div className="eyebrow">TRAIN YOUR EAR</div><h1 className="page-title">Listen. Understand. Speak.</h1><p className="page-sub">Use speech playback to hear words and short phrases in your chosen language.</p><div className="listen-card"><div className="listen-art">🎧</div><div><span className="tag">PRONUNCIATION PRACTICE</span><h2>Everyday phrases</h2><p>Listen to a phrase, then repeat it aloud. Audio uses your device’s available speech voice.</p><button className="primary" onClick={()=>speak('Hola. Buenos días. Un café, por favor. Muchas gracias.',language)}><Play size={16}/> Play phrases</button></div></div><div className="vocab-list" style={{marginTop:18}}>{VOCAB.slice(0,4).map(w=><div className="vocab" key={w.word}><span className="vocab-emoji">{w.emoji}</span><div><b>{w.word}</b><small>{w.meaning}</small></div><button onClick={()=>speak(w.word,language)}><Volume2 size={18}/></button></div>)}</div></>}
        <footer><span>© 2026 Taalio</span><span>Learn without limits.</span><span>Free for everyone · Always</span></footer>
      </div>
    </main>
    {showSetup&&<div className="modal-backdrop" onClick={()=>setShowSetup(false)}><div className="modal" onClick={e=>e.stopPropagation()}><button className="close" onClick={()=>setShowSetup(false)}><X/></button><div className="eyebrow">MAKE IT YOURS</div><h2>Your learning languages</h2><label>I speak<select value={native} onChange={e=>setNative(e.target.value)}>{LANGUAGES.map(x=><option key={x}>{x}</option>)}</select></label><label>I want to learn<select value={language} onChange={e=>setLanguage(e.target.value)}>{LANGUAGES.filter(x=>x!==native).map(x=><option key={x}>{x}</option>)}</select></label><label>My current level<select value={level} onChange={e=>setLevel(e.target.value)}>{LEVELS.map(x=><option key={x}>{x}</option>)}</select></label><button className="primary full" onClick={()=>{setShowSetup(false);notify('Your preferences have been saved.')}}>Save my learning path <ArrowRight size={17}/></button></div></div>}
    {activeLesson&&<div className="modal-backdrop" onClick={()=>setActiveLesson(null)}><div className="modal" onClick={e=>e.stopPropagation()}><button className="close" onClick={()=>setActiveLesson(null)}><X/></button><div className="eyebrow">LESSON · {activeLesson.level}</div><h2>{activeLesson.icon} {activeLesson.title}</h2><div className="progress-track"><div style={{width:((lessonStep+1)/activeLesson.steps.length*100)+'%'}}/></div><p className="hint">Step {lessonStep+1} of {activeLesson.steps.length}</p><h3>{activeLesson.steps[lessonStep][0]}</h3><p style={{lineHeight:1.7,color:'#596579'}}>{activeLesson.steps[lessonStep][1]}</p><button className="primary full" onClick={()=>lessonStep<activeLesson.steps.length-1?setLessonStep(s=>s+1):completeLesson()}>{lessonStep<activeLesson.steps.length-1?'Next step':'Complete lesson'} <ArrowRight size={17}/></button></div></div>}
    {toast&&<div style={{position:'fixed',bottom:22,left:'50%',transform:'translateX(-50%)',background:'#172b3b',color:'white',padding:'12px 18px',borderRadius:9,zIndex:10,fontSize:13}}>{toast}</div>}
  </div>;
}
createRoot(document.getElementById('root')).render(<App/>);
