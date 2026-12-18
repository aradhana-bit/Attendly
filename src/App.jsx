import React, { useEffect, useMemo, useState } from "react";
import { pct, fmtPct, attendanceTone, skips, recovery, isAtRisk } from "./utils/attendance.js";
import CloudAccount from "./CloudAccount.jsx";

const KEY = "attendly-clean-start";
const initial = [];

export default function App() {
  const [subjects, setSubjects] = useState(() => {
    try {
      const value = JSON.parse(localStorage.getItem(KEY) || "[]");
      return Array.isArray(value) ? value.map(s => ({...s, legacyPresent:s.legacyPresent??s.present, legacyTotal:s.legacyTotal??s.total, attendanceRecords:Array.isArray(s.attendanceRecords)?s.attendanceRecords:[]})) : initial;
    } catch {
      return initial;
    }
  });
  const [showForm, setShowForm] = useState(false);
  const [undoStack,setUndoStack]=useState([]);
  const [name, setName] = useState("");
  const [target, setTarget] = useState("75");
  const [active, setActive] = useState("Overview");
  const [plannerId, setPlannerId] = useState("");
  const [missed, setMissed] = useState(1);
  const [scenario, setScenario] = useState("miss");
  const [forecastClasses, setForecastClasses] = useState(20);
  const [buddyHearts, setBuddyHearts] = useState(() => Number(localStorage.getItem("classberry-buddy-hearts") || 0));
  const [buddyCheckin, setBuddyCheckin] = useState(() => localStorage.getItem("classberry-buddy-checkin") || "");
  const [buddyMessage, setBuddyMessage] = useState("Hiii bestie! I'm Berry. Let's make this semester bloom together!");
  const [buddyHugs, setBuddyHugs] = useState(0);
  const [buddySnack, setBuddySnack] = useState(() => localStorage.getItem("classberry-buddy-snack") || "strawberry");

  useEffect(() => { localStorage.setItem(KEY, JSON.stringify(subjects)); }, [subjects]);
  useEffect(() => { localStorage.setItem("classberry-buddy-hearts", String(buddyHearts)); }, [buddyHearts]);
  useEffect(() => { localStorage.setItem("classberry-buddy-checkin", buddyCheckin); }, [buddyCheckin]);
  useEffect(() => { localStorage.setItem("classberry-buddy-snack", buddySnack); }, [buddySnack]);

  const totals = useMemo(() => subjects.reduce((a, s) => ({
    present: a.present + s.present,
    total: a.total + s.total
  }), { present: 0, total: 0 }), [subjects]);
  const overall = totals.total ? (totals.present / totals.total * 100) : 0;
  const today = new Date().toLocaleDateString("en-CA");
  const todayRecords = subjects.flatMap(subject => (subject.attendanceRecords||[]).filter(record => record.date===today).map(record=>({...record,subjectName:subject.name})));
  const todayPresent = todayRecords.filter(record=>record.present).length;
  const riskCount = subjects.filter(isAtRisk).length;
  const selected = subjects.find(s => String(s.id) === String(plannerId)) || subjects[0];

  function addSubject(e) {
    e.preventDefault();
    if (!name.trim()) return;
    setSubjects(list => [...list, {
      id: Date.now(),
      name: name.trim(),
      target: Math.min(100, Math.max(1, Number(target) || 75)),
      present: 0,
      total: 0
    }]);
    setName("");
    setTarget("75");
    setShowForm(false);
  }

  function saveHistory() { setUndoStack(stack => [...stack, subjects].slice(-30)); }
  function mark(id,isPresent) {
    const date=new Date().toLocaleDateString("en-CA");
    const subject=subjects.find(s=>s.id===id);
    if(subject?.attendanceRecords?.some(r=>r.date===date)){window.alert("Today's attendance is already marked for this subject. ");return;}
    saveHistory();
    setSubjects(list=>list.map(s=>s.id===id?{...s,total:s.total+1,present:s.present+(isPresent?1:0),attendanceRecords:[...(s.attendanceRecords||[]),{id:Date.now()+Math.random(),date,present:isPresent}]}:s));
  }
  function undoLast() {
    if(!undoStack.length)return;
    const previous=undoStack[undoStack.length-1];
    setSubjects(previous);
    setUndoStack(stack=>stack.slice(0,-1));
  }

  function remove(id) {
    if (window.confirm("Delete this subject and its attendance history? You can undo this action.")) {
      saveHistory();
      const removed = subjects.find(s => s.id === id);
      setSubjects(list => list.filter(s => s.id !== id));
      if (removed) {
        try { const schedule = JSON.parse(localStorage.getItem("classberry-timetable") || "[]"); localStorage.setItem("classberry-timetable", JSON.stringify(schedule.filter(item => item.subject !== removed.name))); } catch {}
      }
    }
  }

  return (
    <div className="app-shell theme-lavender">
      <aside className="sidebar">
        <a className="brand" href="#" onClick={() => setActive("Overview")}><span className="brand-mark" aria-hidden="true"><svg viewBox="0 0 40 40" role="img"><path d="M20 11C11 11 7 17 9 25c2 8 8 12 11 12s9-4 11-12c2-8-2-14-11-14Z" fill="#f28eaa"/><path d="M20 12c-1-5-5-7-9-6 1 4 4 7 9 7 1-5 5-7 9-6-1 4-4 7-9 7Z" fill="#86b99a"/><g fill="#fff4c9"><ellipse cx="15" cy="20" rx="1.2" ry="2"/><ellipse cx="24" cy="19" rx="1.2" ry="2"/><ellipse cx="19" cy="27" rx="1.2" ry="2"/><ellipse cx="26" cy="27" rx="1.2" ry="2"/><ellipse cx="13" cy="27" rx="1.2" ry="2"/></g></svg></span> ClassBerry<span className="brand-dot">.</span></a>
        <p className="side-caption">YOUR WORKSPACE</p>
        {["Overview", "Subjects", "Skip planner", "Smart advisor", "Berry Buddy"].map((item, i) => (
          <button key={item} className={active === item ? "nav-link selected" : "nav-link"} onClick={() => setActive(item)}>
            <span>{["⌂", "▦", "◷", "✧", "🍓", "🎀"][i]}</span>{item}
            {item === "Smart advisor" && riskCount > 0 && <b>{riskCount}</b>}
          </button>
        ))}
        <div className="side-quote"><span>☁</span><strong>Small steps count.</strong><p>Keep showing up for yourself. The numbers will follow.</p></div>
        <div className="side-foot"><span className="avatar">A</span><div><b>My workspace</b><small>Personal tracker</small></div></div>
      </aside>

      <main className="main-area">
        <header className="topbar"><span>Workspace <i>/</i> {active}</span><div className="topbar-doodles" aria-hidden="true"><svg viewBox="0 0 240 54"><g fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M17 18c-7-9 5-16 11-7 6-9 18-2 11 7-4 5-11 11-11 11S21 23 17 18Z"/><path d="M91 8c0 7-5 12-12 12 7 0 12 5 12 12 0-7 5-12 12-12-7 0-12-5-12-12Z"/><path d="M168 16c-5-7-14-1-10 7 3 6 10 11 10 11s7-5 10-11c4-8-5-14-10-7Z"/><path d="M218 8l3 7 7 3-7 3-3 7-3-7-7-3 7-3Z"/><path d="M126 42c-6-8-13-1-8 6 2 3 8 7 8 7s6-4 8-7c5-7-2-14-8-6Z"/></g><g fill="currentColor"><circle cx="58" cy="39" r="2"/><circle cx="140" cy="9" r="1.8"/><circle cx="197" cy="43" r="2"/></g></svg></div><span className="semester"><i /> SEMESTER TRACKER</span><CloudAccount snapshot={{subjects,buddyHearts,buddyCheckin,buddySnack}} onRestore={data=>{if(Array.isArray(data.subjects))setSubjects(data.subjects);if(data.buddyHearts!==undefined)setBuddyHearts(data.buddyHearts);if(data.buddyCheckin!==undefined)setBuddyCheckin(data.buddyCheckin);if(data.buddySnack!==undefined)setBuddySnack(data.buddySnack);}} /></header>
        <div className="page">
          {active === "Overview" && <>
            <section className="welcome">
              <div><span className="eyebrow">✦ YOUR SEMESTER, IN SOFT FOCUS</span><h1>Hey there, <em>you've got this.</em></h1><p>A little progress every day adds up. Here's your attendance at a glance.</p></div>
              <div className="welcome-doodles" aria-hidden="true"><svg viewBox="0 0 250 118"><g fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M24 31c-9-12 7-20 14-8 7-12 23-4 14 8-5 7-14 14-14 14S29 38 24 31Z"/><path d="M111 20c0 9-7 16-16 16 9 0 16 7 16 16 0-9 7-16 16-16-9 0-16-7-16-16Z"/><path d="M185 65c-2-12 5-21 16-21 8 0 13 5 13 12 0 9-8 14-18 14h-11c-8 0-14-5-14-12 0-6 5-11 12-11"/><path d="M72 78c-8-11-2-23 9-23 8 0 12 6 12 12 0 8-8 14-17 14-8 0-13-5-13-12"/><path d="M145 91l4-9 4 9 9 4-9 4-4 9-4-9-9-4Z"/><path d="M224 18l3-7 3 7 7 3-7 3-3 7-3-7-7-3Z"/></g><g fill="currentColor"><circle cx="31" cy="91" r="2.5"/><circle cx="195" cy="16" r="2"/><circle cx="104" cy="87" r="2"/></g><g transform="translate(28 62)" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><path d="M12 8c-9 0-13 7-10 15 2 7 7 11 10 11s8-4 10-11c3-8-1-15-10-15Z"/><path d="M12 8C10 2 5 1 2 3c1 4 5 6 10 6 1-5 5-7 9-5-1 4-5 6-9 6"/><path d="M8 18h.1M16 18h.1M12 25h.1"/></g><g transform="translate(232 79)" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M0 7c-7-9-17 1 0 13C17 8 7-2 0 7Z"/></g></svg></div>
              <button className="primary-button" onClick={() => setShowForm(true)}>＋ Add subject</button>
            </section>
            <div className="berry-note">
              <div className="berry-mascot" aria-hidden="true"><span>🍓</span><i>✦</i><b>♡</b></div>
              <div className="berry-note-copy"><span className="eyebrow">A LITTLE NOTE FROM BERRY</span><p>{subjects.length === 0 ? "Your semester space is ready. Add a subject and let's make this semester easier!" : riskCount > 0 ? "No worries, little steps make a comeback. Check your Smart Advisor and take it one class at a time." : totals.total === 0 ? "Your first class is waiting to be counted. You've got this, one lecture at a time!" : "Look at you showing up! Keep watering your goals with one class at a time."}</p></div>
              <span className="berry-note-sparkle" aria-hidden="true">✿</span>
            </div>
            <section className="stats-grid">
              <article className={"stat-card highlight attendance-" + attendanceTone(overall, subjects.length ? Math.min(...subjects.map(s => s.target)) : 75, totals.total > 0)}><span>Overall attendance <b>◉</b></span><strong>{fmtPct(overall)}<small>%</small></strong><div className="progress"><i style={{width: overall + "%"}} /></div><p>{totals.present} attended out of {totals.total} classes</p></article>
              <article className="stat-card"><span>Safe skip buffer <b>☕</b></span><strong>{subjects.reduce((n,s) => n + skips(s), 0)}<small> classes</small></strong><p>Across all subjects, individually</p></article>
              <article className="stat-card"><span>Needs attention <b>♡</b></span><strong>{riskCount}<small> subjects</small></strong><p>{riskCount ? "Check your recovery plan." : totals.total===0 ? "Mark your first class to start tracking." : "You're meeting all your targets."}</p></article>
            </section>
            <div className="section-heading"><div><h2>Your subjects</h2><p>Quick actions for the classes you're tracking.</p></div><button className="text-button" onClick={() => setActive("Subjects")}>View all →</button></div>
            {subjects.length === 0 ? <Empty onAdd={() => setShowForm(true)} /> : <div className="subject-list">{subjects.slice(0,5).map(s => <SubjectRow key={s.id} subject={s} mark={mark} />)}</div>}
            <div className="tip"><span>✧</span><div><b>Your attendance, your plan.</b><p>Use Smart Advisor to understand your skip buffer and recovery plan.</p></div><button onClick={() => setActive("Smart advisor")}>Explore advisor →</button></div>
          </>}

          {active === "Subjects" && <>
            <section className="welcome"><div><span className="eyebrow">▦ YOUR LEARNING LINEUP</span><h1>All your <em>subjects.</em></h1><p>Log each lecture and keep your attendance up to date.</p></div><div className="welcome-actions">{undoStack.length>0&&<button className="undo-button" onClick={undoLast}>↶ Undo last action</button>}<button className="primary-button" onClick={() => setShowForm(true)}>＋ Add subject</button></div></section>
            {subjects.length === 0 ? <Empty onAdd={() => setShowForm(true)} /> : <div className="subject-grid">{subjects.map(s => <article className={"subject-card attendance-" + attendanceTone(pct(s), s.target, s.total > 0)} key={s.id}><div className="card-top"><span className="subject-symbol">{s.name.slice(0,2).toUpperCase()}</span><button className="delete-button" onClick={() => remove(s.id)}>Delete</button></div><h3>{s.name}</h3><div className="card-number">{fmtPct(pct(s))}%</div><div className="progress"><i style={{width: pct(s) + "%"}} /></div><div className="card-meta"><span>{s.present} present</span><span>{s.total-s.present} absent</span><span>Target {s.target}%</span></div><p className="skip-note">☕ {skips(s)} safe skips remaining</p><div className="card-actions"><button onClick={() => mark(s.id,true)}>✓ Present</button><button onClick={() => mark(s.id,false)}>× Absent</button></div></article>)}</div>}
            {subjects.length > 0 && <section className="insights-panel"><div className="insights-heading"><div><span className="eyebrow">✿ THE LITTLE DETAILS</span><h2>Subject insights</h2><p>A clearer picture of where each subject stands.</p></div></div><div className="insights-grid">{subjects.map(s => { const current=pct(s); const gap=Math.max(0,s.target-current); const absent=s.total-s.present; const status=s.total===0?"No records yet":current>=s.target?"Target reached":gap<=5?"Close to target":"Needs a recovery plan"; return <article className={"insight-card attendance-" + attendanceTone(current,s.target,s.total>0)} key={s.id}><div className="insight-top"><b>{s.name}</b><span className={s.total===0?"pill":current>=s.target?"pill good":"pill danger"}>{status}</span></div><div className="insight-big">{fmtPct(current)}<small>%</small><span> current attendance</span></div><div className="insight-track"><i style={{width:current+"%"}} /></div><div className="insight-breakdown"><div><small>Attended</small><b>{s.present}</b></div><div><small>Absent</small><b>{absent}</b></div><div><small>Target</small><b>{s.target}%</b></div><div><small>Safe skips</small><b>{skips(s)}</b></div></div><p>{s.total===0?"Mark your first class to unlock attendance insights.":current>=s.target? "You're meeting your target. Keep a steady pace.":gap+" percentage points to go. "+(recovery(s)===null?"At a 100% target, missed classes cannot be recovered.":"Attend "+recovery(s)+" consecutive classes to reach your target.")}</p></article>;})}</div></section>}
          </>}
 
          {active === "Smart advisor" && <>
            <section className="welcome"><div><span className="eyebrow">✧ YOUR PERSONAL ATTENDANCE COACH</span><h1>Your <em>smart advisor.</em></h1><p>Spot risks, understand your buffer, and plan your recovery.</p></div></section>
            <div className="info-box"><b>How safe skips work</b><p>This is the maximum number of additional classes you could miss and still meet your target, assuming you attend every other upcoming class. It is a calculation, not a recommendation to skip.</p></div>
            {subjects.length === 0 ? <Empty onAdd={() => setShowForm(true)} /> : <div className="subject-grid">{subjects.map(s => {
              const needed = recovery(s);
              return <article className={"subject-card attendance-" + attendanceTone(pct(s),s.target,s.total>0)} key={s.id}><div className="card-top"><span className="eyebrow">{s.target}% TARGET</span><span className={s.total===0?"pill":pct(s)<s.target?"pill danger":"pill good"}>{s.total===0?"Not started":pct(s)<s.target?"Needs attention":"On track"}</span></div><h3>{s.name}</h3><div className="advisor-metrics"><div><small>Current</small><b>{fmtPct(pct(s))}%</b></div><div><small>Safe skips</small><b>{skips(s)}</b></div></div><p className="advisor-note">{s.total === 0 ? "Record your first class to start your attendance plan." : pct(s) < s.target ? (needed === null ? "At a 100% target, missed classes cannot be recovered." : "Attend the next " + needed + " consecutive classes to reach your target.") : "You can miss " + skips(s) + " more classes and stay at or above your target if you attend all other classes."}</p></article>;
            })}</div>}
            {subjects.length > 0 && <section className="forecast-panel"><div className="forecast-heading"><div><span className="eyebrow">✧ LOOKING AHEAD</span><h2>Semester-end forecast</h2><p>Estimate your attendance if you attend your upcoming classes.</p></div><label>UPCOMING CLASSES<input type="number" min="0" max="200" value={forecastClasses} onChange={e=>setForecastClasses(Math.min(200,Math.max(0,Number(e.target.value)||0)))} /></label></div><div className="forecast-grid">{subjects.map(s=>{const projected=s.total+forecastClasses?(s.present+forecastClasses)/(s.total+forecastClasses)*100:0;const rounded=Number(projected.toFixed(2));const needed=recovery(s);return <article className={"forecast-card attendance-" + attendanceTone(projected,s.target,s.total+forecastClasses>0)} key={s.id}><div><b>{s.name}</b><span className={projected>=s.target?"pill good":"pill danger"}>{projected>=s.target?"On track":"Below target"}</span></div><strong>{fmtPct(rounded)}<small>%</small></strong><div className="progress"><i style={{width:Math.min(100,projected)+"%"}} /></div><p>Projected after {forecastClasses} attended {forecastClasses===1?"class":"classes"} · Target {s.target}%</p><small>{projected>=s.target?"This pace keeps you at your target.":needed===null?"A 100% target requires perfect attendance.":"You need "+needed+" consecutive attended classes from your current record to reach target."}</small></article>;})}</div><p className="forecast-disclaimer">Forecast assumes every upcoming class is attended. Change the number to test a different horizon; your attendance records are not changed.</p></section>}
          </>}

          {active === "Berry Buddy" && <BerryBuddy />}

          {active === "Skip planner" && <>
            <section className="welcome"><div><span className="eyebrow">◷ THINK BEFORE YOU SKIP</span><h1>Can I miss <em>a class?</em></h1><p>Try a what-if scenario without changing your actual attendance.</p></div></section>
            {!selected ? <Empty onAdd={() => setShowForm(true)} /> : <section className="planner-card"><label>CHOOSE SUBJECT<select value={selected.id} onChange={e => setPlannerId(e.target.value)}>{subjects.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}</select></label><div className="planner-metrics"><div><small>Current attendance</small><b>{fmtPct(pct(selected))}%</b></div><div><small>Attendance target</small><b>{selected.target}%</b></div></div><label>WHAT WOULD YOU LIKE TO TEST?</label><div className="scenario-switch"><button className={scenario==="miss"?"active":""} onClick={()=>setScenario("miss")}>× Miss classes</button><button className={scenario==="attend"?"active":""} onClick={()=>setScenario("attend")}>✓ Attend classes</button></div><label>{scenario==="miss"?"IF YOU MISS...":"IF YOU ATTEND..."}</label><div className="stepper"><button onClick={() => setMissed(n => Math.max(1,n-1))}>−</button><b>{missed} <small>{missed === 1 ? "class" : "classes"}</small></b><button onClick={() => setMissed(n => Math.min(50,n+1))}>＋</button></div>{(() => {const total=selected.total+missed;const present=selected.present+(scenario==="attend"?missed:0);const projected=total?present/total*100:0;const rounded=Number(projected.toFixed(2));const delta=rounded-pct(selected);return <div className="projection"><small>PROJECTED ATTENDANCE</small><strong>{fmtPct(rounded)}%</strong><div className="progress"><i style={{width:Math.min(100,projected)+"%"}} /></div><p className={projected >= selected.target ? "good-text" : "danger-text"}>{projected >= selected.target ? "✓ This keeps you at or above your target." : "! This would put you below your target."}</p><div className="simulation-delta">{delta>0?"↑":"↓"} {Math.abs(delta).toFixed(2)} percentage points {delta>0?"higher":delta<0?"lower":"unchanged"} than now</div><small>This is only a simulation. Your records won't change.</small></div>;})()}</section>}
          </>}

          <footer>Made for calmer semesters <span>with ♥ and a little ✿</span></footer>
        </div>
      </main>

      {showForm && <div className="modal-backdrop" onMouseDown={e => {if(e.target === e.currentTarget) setShowForm(false);}}><form className="modal" onSubmit={addSubject}><div className="modal-heading"><div><span className="eyebrow">BUILD YOUR SUBJECT LIST</span><h2>Add a subject</h2></div><button type="button" className="close-button" onClick={() => setShowForm(false)}>×</button></div><label>Subject name<input autoFocus value={name} onChange={e => setName(e.target.value)} placeholder="e.g. Database Management Systems" required /></label><label>Minimum attendance target (%)<input type="number" min="1" max="100" value={target} onChange={e => setTarget(e.target.value)} required /></label><div className="modal-actions"><button type="button" className="secondary-button" onClick={() => setShowForm(false)}>Cancel</button><button className="primary-button">Add subject</button></div></form></div>}
    </div>
  );
}


function BerryBuddy() {
  const [mood,setMood]=useState(0);
  const [hello,setHello]=useState(false);
  const moods=[
    {title:"Hiii, I’m Berry!",line:"I saved you the comfiest little spot in my garden. Come sit with me for a while. ♡",tag:"your tiny strawberry friend"},
    {title:"You’re my sunshine!",line:"A little reminder that you deserve soft days, warm hugs and lovely things.",tag:"feeling extra cuddly"},
    {title:"A slow little day",line:"No rush, bestie. Take a breath, get cozy and let the day unfold gently.",tag:"cozy mode: on"},
    {title:"You came back!",line:"My tiny berry heart just did a happy little flip. Sending you a squishy hug!",tag:"so happy to see you"}
  ];
  const current=moods[mood];
  function visitBerry(){setMood(value=>(value+1)%moods.length);setHello(true);}
  return <>
    <section className="welcome berry-welcome"><div><span className="eyebrow">A LITTLE CORNER OF COZINESS</span><h1>Berry’s <em>cozy corner.</em></h1><p>A tiny strawberry garden made for soft moments and sweet hellos.</p></div></section>
    <section className="berry-plush-garden">
      <span className="garden-cloud cloud-one"></span><span className="garden-cloud cloud-two"></span>
      <span className="garden-flower flower-one">✿</span><span className="garden-flower flower-two">✿</span><span className="garden-sparkle sparkle-one">✧</span><span className="garden-sparkle sparkle-two">✦</span><span className="garden-heart">♡</span>
      <div className="berry-plush-copy">
        <span className="berry-plush-kicker">A NOTE FROM BERRY</span>
        <div className="berry-speech-bubble"><span className="speech-tail"></span><h2>{current.title}</h2><p>{current.line}</p></div>
        <span className="berry-plush-caption">{current.tag}</span>
        <button className="berry-plush-button" onClick={visitBerry}>{hello?"Give Berry another hello":"Say hii to Berry"} <span>♡</span></button>
      </div>
      <button className="berry-plush-stage" onClick={visitBerry} aria-label="Give Berry a little hello">
        <span className="berry-cushion"></span>
        <span className="berry-plush-shadow"></span>
        <span className="berry-plush-arm arm-left"></span><span className="berry-plush-arm arm-right"></span>
        <span className="berry-plush-leg leg-left"></span><span className="berry-plush-leg leg-right"></span>
        <span className="berry-plush-body">
          <span className="berry-leaf leaf-a"></span><span className="berry-leaf leaf-b"></span><span className="berry-leaf leaf-c"></span><span className="berry-leaf leaf-d"></span><span className="berry-leaf-stem"></span>
          <span className="berry-seed seed-a"></span><span className="berry-seed seed-b"></span><span className="berry-seed seed-c"></span><span className="berry-seed seed-d"></span><span className="berry-seed seed-e"></span><span className="berry-seed seed-f"></span><span className="berry-seed seed-g"></span><span className="berry-seed seed-h"></span>
          <span className="berry-eye eye-left"></span><span className="berry-eye eye-right"></span><span className="berry-cheek cheek-left"></span><span className="berry-cheek cheek-right"></span><span className="berry-smile"></span>
        </span>
        <span className="berry-plush-label">Berry ♡</span>
      </button>
      <span className="garden-ground-flower ground-one">✿</span><span className="garden-ground-flower ground-two">✿</span>
    </section>
    <div className="berry-gentle-reminder"><span>♡</span><p><b>A tiny reminder</b> — You don’t have to do everything today. Just be kind to yourself, okay?</p></div>
  </>;
}
function Empty({onAdd}) {
  return <div className="empty-state"><span>✿</span><h3>Your subject list is waiting.</h3><p>Add your first subject to start tracking attendance.</p><button className="primary-button" onClick={onAdd}>＋ Add subject</button></div>;
}

function SubjectRow({subject:s,mark}) {
  return <div className={"subject-row attendance-" + attendanceTone(pct(s),s.target,s.total>0)}><span className="subject-symbol">{s.name.slice(0,2).toUpperCase()}</span><div className="row-title"><b>{s.name}</b><small>Target {s.target}% · {s.present} of {s.total} attended</small></div><div className="row-progress"><div className="progress"><i style={{width:pct(s)+"%"}} /></div><b>{fmtPct(pct(s))}%</b></div><span className={s.total===0?"pill":pct(s)<s.target?"pill danger":"pill good"}>{s.total===0?"Not started":pct(s)<s.target?"At risk":"On track"}</span><div className="row-actions"><button onClick={() => mark(s.id,true)}>✓</button><button onClick={() => mark(s.id,false)}>×</button></div></div>;
}

