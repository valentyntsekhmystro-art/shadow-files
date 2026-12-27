import {useEffect,useMemo,useState} from 'react'
import {login,getCase,startCase,collectEvidence,submitCase,getProfile,getArchive} from './api'
import type {ArchiveItem} from './api'
import type {Player,CaseData,Evidence} from './types'
import {Fingerprint, FolderOpen, Search, Shield, ChevronRight, ArrowLeft, LockKeyhole, CheckCircle2, Languages, Coins, Star, UserRound, FileText} from 'lucide-react'

declare global { interface Window { Telegram?: {WebApp?: {initData:string;ready:()=>void;expand:()=>void;BackButton?:{show:()=>void;hide:()=>void}}} } }
type Lang='uk'|'en'
const t=(lang:Lang,uk:string,en:string)=>lang==='uk'?uk:en

export default function App(){
 const [player,setPlayer]=useState<Player|null>(null)
 const [caseData,setCaseData]=useState<CaseData|null>(null)
 const [lang,setLang]=useState<Lang>('uk')
 const [page,setPage]=useState<'home'|'case'|'result'|'archive'|'profile'>('home')
 const [archive,setArchive]=useState<ArchiveItem[]>([])
 const [location,setLocation]=useState<string|null>(null)
 const [collected,setCollected]=useState<string[]>([])
 const [selectedCulprit,setSelectedCulprit]=useState('')
 const [selectedMotive,setSelectedMotive]=useState('')
 const [selectedEvidence,setSelectedEvidence]=useState<string[]>([])
 const [result,setResult]=useState<any>(null)
 const [busy,setBusy]=useState(true)
 const [error,setError]=useState('')
 const [notice,setNotice]=useState('')
 const [tab,setTab]=useState<'evidence'|'suspects'|'interviews'>('evidence')

useEffect(()=>{
  window.Telegram?.WebApp?.ready()
  window.Telegram?.WebApp?.expand()

  ;(async()=>{
    try {
      const p = await login()
      setPlayer(p)
      setLang(p.language === 'en' ? 'en' : 'uk')

      const c = await getCase('case_001')
      setCaseData(c)

      const a = await getArchive()
      setArchive(a)
    } catch(e) {
      setError(e instanceof Error ? e.message : 'Connection error')
    } finally {
      setBusy(false)
    }
  })()
},[])
 const allCollected=useMemo(()=>caseData?.evidence.filter(e=>collected.includes(e.id))||[],[caseData,collected])
 async function begin(){if(!caseData)return;try{const state=await startCase(caseData.id);setCollected(state.collected_evidence);setPage('case');setLocation(null)}catch(e){setError(String(e))}}
 async function inspect(e:Evidence){if(!caseData)return;try{const r=await collectEvidence(caseData.id,e.id);setCollected(r.collected_evidence);setNotice(t(lang,'Доказ додано до матеріалів справи.','Evidence added to the case file.'));setTimeout(()=>setNotice(''),2200)}catch(e){setError(String(e))}}
 function toggleEvidence(id:string){setSelectedEvidence(v=>v.includes(id)?v.filter(x=>x!==id):[...v,id])}
 async function submit(){if(!caseData||!selectedCulprit||!selectedMotive){setError(t(lang,'Оберіть підозрюваного та мотив.','Choose a suspect and a motive.'));return}
  try{const r=await submitCase(caseData.id,{culprit_id:selectedCulprit,motive_id:selectedMotive,evidence_ids:selectedEvidence});setResult(r);setPage('result');if(r.correct){
  const p = await getProfile()
  setPlayer(p)

  const a = await getArchive()
  setArchive(a)
}}catch(e){setError(e instanceof Error?e.message:String(e))}
 }
 if(busy)return <main className="loading"><div className="brand-mark"><Fingerprint size={34}/></div><p>SHADOW FILES</p><span>{t(lang,'Відкриваємо справу…','Opening case file…')}</span></main>
 if(error&&!player)return <main className="loading"><h1>SHADOW FILES</h1><p className="error">{error}</p><button onClick={()=>locationReload()}>Retry</button></main>
 return <main className="app-shell">
  <header className="topbar">
   <div className="brand"><div className="brand-icon"><Fingerprint size={23}/></div><div><strong>SHADOW FILES</strong><small>THE DETECTIVE NETWORK</small></div></div>
   <button className="lang" onClick={()=>setLang(lang==='uk'?'en':'uk')}><Languages size={15}/>{lang.toUpperCase()}</button>
  </header>
  {error&&<div className="toast error-toast" onClick={()=>setError('')}>{error} ×</div>}
  {notice&&<div className="toast">{notice}</div>}
  {page==='home'&&<section className="home-page">
   <div className="hero">
    <div className="eyebrow"><span className="pulse"/> {t(lang,'ДЕТЕКТИВНА МЕРЕЖА АКТИВНА','DETECTIVE NETWORK ONLINE')}</div>
    <h1>{t(lang,'Кожна тінь<br/>приховує <em>правду.</em>','Every shadow<br/>hides the <em>truth.</em>').split('<br/>').map((s,i)=><span key={i} dangerouslySetInnerHTML={{__html:s}}/>)}</h1>
    <p>{t(lang,'Світ не ділиться на невинних і винних. Лише на тих, хто шукає відповіді, і тих, хто їх ховає.','The world is not divided into innocent and guilty. Only those who seek answers, and those who hide them.')}</p>
    <div className="hero-stamp"><Fingerprint size={52}/><span>CONFIDENTIAL<br/>INVESTIGATION UNIT</span></div>
   </div>
   <div className="profile-strip">
    <div className="avatar"><UserRound size={22}/></div><div className="profile-name"><b>{player?.first_name||'Detective'}</b><span>{player?.rank||'Trainee'}</span></div>
    <div className="stat"><Star size={14}/><b>{player?.xp||0}</b><small>XP</small></div>
    <div className="stat"><Coins size={14}/><b>{player?.coins||0}</b><small>{t(lang,'МОНЕТИ','COINS')}</small></div>
   </div>
   <div className="section-heading"><div><span className="eyebrow">{t(lang,'АРХІВ РОЗСЛІДУВАНЬ','INVESTIGATION ARCHIVE')}</span><h2>{t(lang,'Активні справи','Active cases')}</h2></div><span className="case-count">01 / 01</span></div>
   <button className="case-card" onClick={begin}>
    <div className="case-art"><div className="art-grid"/><div className="art-number">001</div><div className="art-label">AURORA<br/>HOTEL</div><div className="art-lock"><LockKeyhole size={20}/></div></div>
    <div className="case-info"><div className="case-meta"><span className="tag"> {t(lang,'НОВА СПРАВА','NEW CASE')}</span><span>{t(lang,'ЛЕГКА','EASY')}</span></div><h3>{caseData?.title[lang]}</h3><p>{caseData?.subtitle[lang]}</p><div className="case-bottom"><span><FileText size={14}/> 6 {t(lang,'доказів','clues')}</span><span>{caseData?.duration}</span><ChevronRight size={18}/></div></div>
   </button>
   <div className="coming-soon"><Shield size={17}/><span>{t(lang,'Нові справи та командні розслідування незабаром','New cases and team investigations coming soon')}</span></div>
  </section>}
  {page==='archive'&&<section className="archive-page">
  <button className="back-button" onClick={()=>setPage('home')}>
    <ArrowLeft size={16}/>{t(lang,'На головну','Home')}
  </button>

  <div className="case-title-block">
    <span className="eyebrow">{t(lang,'ОСОБИСТІ МАТЕРІАЛИ','PERSONAL RECORDS')}</span>
    <h1>{t(lang,'Архів справ','Case archive')}</h1>
    <p>{t(lang,'Усі успішно завершені розслідування.','All successfully completed investigations.')}</p>
  </div>

  <div className="archive-list">
    {archive.length===0
      ? <p className="muted">{t(lang,'Тут поки немає завершених справ.','No completed cases yet.')}</p>
      : archive.map(item=><div className="archive-card" key={item.id}>
          <div className="archive-number">CASE / {item.id.replace('case_','')}</div>
          <h3>{item.title[lang]}</h3>
          <p>{item.subtitle[lang]}</p>
          <div className="archive-result">
            <span>{t(lang,'Результат','Result')}: {item.score}%</span>
            <span>+{item.rewards.xp} XP</span>
            <span>+{item.rewards.coins} {t(lang,'монет','coins')}</span>
          </div>
          <small>{new Date(item.completed_at).toLocaleDateString(lang==='uk'?'uk-UA':'en-US')}</small>
        </div>)
    }
  </div>
</section>}
  {page==='profile'&&<section className="profile-page">
  <button className="back-button" onClick={()=>setPage('home')}>
    <ArrowLeft size={16}/>{t(lang,'На головну','Home')}
  </button>

  <div className="case-title-block">
    <span className="eyebrow">{t(lang,'ОСОБИСТА СПРАВА','DETECTIVE RECORD')}</span>
    <h1>{t(lang,'Особистий кабінет','Detective profile')}</h1>
    <p>{t(lang,'Ваш шлях у детективній мережі.','Your journey in the detective network.')}</p>
  </div>

  <div className="cabinet-identity">
    <div className="cabinet-avatar"><UserRound size={38}/></div>
    <h2>{player?.first_name||'Detective'}</h2>
    <span>{player?.rank||'Trainee'}</span>
  </div>

  <div className="cabinet-stats">
    <div className="cabinet-stat">
      <Star size={20}/>
      <b>{player?.xp||0}</b>
      <small>XP</small>
    </div>
    <div className="cabinet-stat">
      <Coins size={20}/>
      <b>{player?.coins||0}</b>
      <small>{t(lang,'Монети','Coins')}</small>
    </div>
    <div className="cabinet-stat">
      <Shield size={20}/>
      <b>{player?.reputation||0}</b>
      <small>{t(lang,'Репутація','Reputation')}</small>
    </div>
  </div>

  <div className="cabinet-summary">
    <span>{t(lang,'Завершені справи','Completed cases')}</span>
    <b>{archive.length}</b>
  </div>
</section>}
  {page==='case'&&caseData&&<section className="case-page">
   <button className="back-button" onClick={()=>setPage('home')}><ArrowLeft size={16}/>{t(lang,'До архіву','Back to archive')}</button>
   <div className="case-title-block"><span className="eyebrow">CASE FILE / 001</span><h1>{caseData.title[lang]}</h1><p>{caseData.intro[lang]}</p></div>
   <div className="progress-row"><span>{t(lang,'Зібрано доказів','Evidence collected')}</span><b>{collected.length} / {caseData.evidence.length}</b></div><div className="progress"><i style={{width:`${collected.length/caseData.evidence.length*100}%`}}/></div>
   <div className="location-list"><span className="eyebrow">{t(lang,'МІСЦЯ ОГЛЯДУ','LOCATIONS')}</span><div className="location-grid">{caseData.locations.map(l=><button key={l.id} className={`location ${location===l.id?'active':''}`} onClick={()=>setLocation(location===l.id?null:l.id)}><Search size={16}/><span>{l.name[lang]}</span><ChevronRight size={15}/></button>)}</div></div>
   {location&&<div className="location-detail"><h3>{caseData.locations.find(l=>l.id===location)?.name[lang]}</h3><p>{caseData.locations.find(l=>l.id===location)?.description[lang]}</p><div className="evidence-list">{caseData.evidence.filter(e=>e.location===location).map(e=><button key={e.id} className={`evidence-card ${collected.includes(e.id)?'found':''}`} onClick={()=>inspect(e)}><div className="evidence-icon"><Fingerprint size={19}/></div><div><b>{e.title[lang]}</b><small>{collected.includes(e.id)?t(lang,'Зібрано • натисніть, щоб переглянути','Collected • tap to view'):t(lang,'Натисніть, щоб оглянути','Tap to inspect')}</small>{collected.includes(e.id)&&<p>{e.description[lang]}</p>}</div><span>{collected.includes(e.id)?<CheckCircle2 size={17}/>:<Search size={17}/>}</span></button>)}</div></div>}
   <div className="tabs"><button className={tab==='evidence'?'active':''} onClick={()=>setTab('evidence')}>{t(lang,'Докази','Evidence')} ({collected.length})</button><button className={tab==='suspects'?'active':''} onClick={()=>setTab('suspects')}>{t(lang,'Підозрювані','Suspects')}</button><button className={tab==='interviews'?'active':''} onClick={()=>setTab('interviews')}>{t(lang,'Допити','Interviews')}</button></div>
   {tab==='evidence'&&<div className="collected-grid">{allCollected.length?allCollected.map(e=><div className="small-evidence" key={e.id}><Fingerprint size={16}/><b>{e.title[lang]}</b><p>{e.description[lang]}</p></div>):<p className="muted">{t(lang,'Поки що матеріалів немає. Огляньте кімнати.','No evidence yet. Search the locations.')}</p>}</div>}
   {tab==='suspects'&&<div className="people-list">{caseData.suspects.map(s=><div className="person" key={s.id}><div className="person-avatar">{s.name[0]}</div><div><b>{s.name}</b><small>{s.role[lang]}</small><p>{s.description[lang]}</p></div></div>)}</div>}
   {tab==='interviews'&&<div className="people-list">{caseData.interviews.map(i=><div className="interview" key={i.id}><b>{i.name}</b><p>“{i.text[lang]}”</p></div>)}</div>}
   <div className="deduction"><div className="eyebrow">{t(lang,'ФІНАЛЬНИЙ ВИСНОВОК','FINAL DEDUCTION')}</div><h2>{t(lang,'Хто стоїть за зникненням?','Who is behind the disappearance?')}</h2><label>{t(lang,'Підозрюваний','Suspect')}</label><select value={selectedCulprit} onChange={e=>setSelectedCulprit(e.target.value)}><option value="">{t(lang,'Оберіть підозрюваного','Select a suspect')}</option>{caseData.answer_options.culprits.map(c=><option value={c.id} key={c.id}>{c.label}</option>)}</select>
    <label>{t(lang,'Мотив','Motive')}</label><select value={selectedMotive} onChange={e=>setSelectedMotive(e.target.value)}><option value="">{t(lang,'Оберіть мотив','Select a motive')}</option>{caseData.answer_options.motives.map(m=><option value={m.id} key={m.id}>{m.label[lang]}</option>)}</select>
    <label>{t(lang,'Підтверджувальні докази','Supporting evidence')}</label><div className="check-list">{allCollected.map(e=><label className="check" key={e.id}><input type="checkbox" checked={selectedEvidence.includes(e.id)} onChange={()=>toggleEvidence(e.id)}/><span>{e.title[lang]}</span></label>)}</div>
    <button className="primary-button" onClick={submit}>{t(lang,'Надіслати висновок','Submit conclusion')} <ChevronRight size={17}/></button>
   </div>
  </section>}
  {page==='result'&&<section className="result-page"><div className={`result-icon ${result?.correct?'success':''}`}>{result?.correct?<CheckCircle2 size={42}/>:<Fingerprint size={42}/>}</div><span className="eyebrow">{t(lang,'ЗВІТ РОЗСЛІДУВАННЯ','INVESTIGATION REPORT')}</span><h1>{result?.correct?t(lang,'Справу розкрито.','Case solved.' ):t(lang,'Висновок не підтверджено.','Conclusion not proven.')}</h1><p>{result?.correct?result.explanation[lang]:result?.feedback?.[lang]}</p>{result?.correct&&<div className="reward-panel"><div><Star/><b>+{result.rewards.xp} XP</b></div><div><Coins/><b>+{result.rewards.coins}</b></div><div><Shield/><b>+{result.rewards.reputation}</b></div></div>}<button className="primary-button" onClick={()=>{setPage('home');setError('')}}>{t(lang,'Повернутися до архіву','Return to archive')} <ChevronRight size={17}/></button></section>}
 {page!=='case'&&page!=='result'&&<nav className="bottom-nav">
  <button className={page==='home'?'active':''} onClick={()=>setPage('home')}>
    <Fingerprint size={20}/>
    <span>{t(lang,'Головна','Home')}</span>
  </button>

  <button className={page==='archive'?'active':''} onClick={()=>setPage('archive')}>
    <FolderOpen size={20}/>
    <span>{t(lang,'Архів','Archive')}</span>
    {archive.length>0&&<i>{archive.length}</i>}
  </button>

  <button className={page==='profile'?'active':''} onClick={()=>setPage('profile')}>
    <UserRound size={20}/>
    <span>{t(lang,'Кабінет','Profile')}</span>
  </button>
</nav>}
  <footer><span>SHADOW FILES © 2026</span><span>{t(lang,'НЕ ВСЕ Є ТАКИМ, ЯК ЗДАЄТЬСЯ','NOTHING IS AS IT SEEMS')}</span></footer>
 </main>
}
function locationReload(){window.location.reload()}
