import React, { useEffect, useMemo, useState } from "react";
import { pct, fmtPct, attendanceTone, skips, recovery, isAtRisk } from "./utils/attendance.js";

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
  const [berryTheme,setBerryTheme]=useState(()=>localStorage.getItem("classberry-theme")||"pink");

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
    <div className={"app-shell theme-"+berryTheme}>
      <aside className="sidebar">
        <a className="brand" href="#" onClick={() => setActive("Overview")}><span className="brand-mark" aria-hidden="true"><svg viewBox="0 0 40 40" role="img"><path d="M20 11C11 11 7 17 9 25c2 8 8 12 11 12s9-4 11-12c2-8-2-14-11-14Z" fill="#f28eaa"/><path d="M20 12c-1-5-5-7-9-6 1 4 4 7 9 7 1-5 5-7 9-6-1 4-4 7-9 7Z" fill="#86b99a"/><g fill="#fff4c9"><ellipse cx="15" cy="20" rx="1.2" ry="2"/><ellipse cx="24" cy="19" rx="1.2" ry="2"/><ellipse cx="19" cy="27" rx="1.2" ry="2"/><ellipse cx="26" cy="27" rx="1.2" ry="2"/><ellipse cx="13" cy="27" rx="1.2" ry="2"/></g></svg></span> ClassBerry<span className="brand-dot">.</span></a>
        <p className="side-caption">YOUR WORKSPACE</p>
        {["Overview", "Subjects", "Skip planner", "Smart advisor", "Berry Buddy", "Appearance"].map((item, i) => (
          <button key={item} className={active === item ? "nav-link selected" : "nav-link"} onClick={() => setActive(item)}>
            <span>{["⌂", "▦", "◷", "✧", "🍓", "🎀"][i]}</span>{item}
            {item === "Smart advisor" && riskCount > 0 && <b>{riskCount}</b>}
          </button>
        ))}
        <div className="side-quote"><span>☁</span><strong>Small steps count.</strong><p>Keep showing up for yourself. The numbers will follow.</p></div>
        <div className="side-foot"><span className="avatar">A</span><div><b>My workspace</b><small>Personal tracker</small></div></div>
      </aside>

      <main className="main-area">
        <header className="topbar"><span>Workspace <i>/</i> {active}</span><div className="topbar-doodles" aria-hidden="true"><svg viewBox="0 0 240 54"><g fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M17 18c-7-9 5-16 11-7 6-9 18-2 11 7-4 5-11 11-11 11S21 23 17 18Z"/><path d="M91 8c0 7-5 12-12 12 7 0 12 5 12 12 0-7 5-12 12-12-7 0-12-5-12-12Z"/><path d="M168 16c-5-7-14-1-10 7 3 6 10 11 10 11s7-5 10-11c4-8-5-14-10-7Z"/><path d="M218 8l3 7 7 3-7 3-3 7-3-7-7-3 7-3Z"/><path d="M126 42c-6-8-13-1-8 6 2 3 8 7 8 7s6-4 8-7c5-7-2-14-8-6Z"/></g><g fill="currentColor"><circle cx="58" cy="39" r="2"/><circle cx="140" cy="9" r="1.8"/><circle cx="197" cy="43" r="2"/></g></svg></div><span className="semester"><i /> SEMESTER TRACKER</span></header>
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

          {active === "Berry Buddy" && <BerryBuddy riskCount={riskCount} totals={totals} hearts={buddyHearts} checkin={buddyCheckin} message={buddyMessage} snack={buddySnack} onSnack={choice => { setBuddySnack(choice); setBuddyMessage(({berry:"Strawberry snack?! My absolute favourite! 🍓",cookie:"A tiny cookie for a tiny buddy! CRONCH 🍪",tea:"A warm cup of tea? You're the sweetest. 🍵"})[choice]); }} onHug={() => { setBuddyHugs(n => n + 1); setBuddyMessage(["Eeee! That made my day! 💗","You're doing amazing, human bean!","One class at a time, we got this! 🍓","Sending you a strawberry-sized hug!"][buddyHugs % 4]); }} onCheckin={() => { const today = new Date().toLocaleDateString("en-CA"); if (buddyCheckin !== today) { setBuddyHearts(n => n + 1); setBuddyCheckin(today); setBuddyMessage("Daily check-in complete! You earned a heart. I'm so proud of you! ✨"); } }} />}

          {active === "Skip planner" && <>
            <section className="welcome"><div><span className="eyebrow">◷ THINK BEFORE YOU SKIP</span><h1>Can I miss <em>a class?</em></h1><p>Try a what-if scenario without changing your actual attendance.</p></div></section>
            {!selected ? <Empty onAdd={() => setShowForm(true)} /> : <section className="planner-card"><label>CHOOSE SUBJECT<select value={selected.id} onChange={e => setPlannerId(e.target.value)}>{subjects.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}</select></label><div className="planner-metrics"><div><small>Current attendance</small><b>{fmtPct(pct(selected))}%</b></div><div><small>Attendance target</small><b>{selected.target}%</b></div></div><label>WHAT WOULD YOU LIKE TO TEST?</label><div className="scenario-switch"><button className={scenario==="miss"?"active":""} onClick={()=>setScenario("miss")}>× Miss classes</button><button className={scenario==="attend"?"active":""} onClick={()=>setScenario("attend")}>✓ Attend classes</button></div><label>{scenario==="miss"?"IF YOU MISS...":"IF YOU ATTEND..."}</label><div className="stepper"><button onClick={() => setMissed(n => Math.max(1,n-1))}>−</button><b>{missed} <small>{missed === 1 ? "class" : "classes"}</small></b><button onClick={() => setMissed(n => Math.min(50,n+1))}>＋</button></div>{(() => {const total=selected.total+missed;const present=selected.present+(scenario==="attend"?missed:0);const projected=total?present/total*100:0;const rounded=Number(projected.toFixed(2));const delta=rounded-pct(selected);return <div className="projection"><small>PROJECTED ATTENDANCE</small><strong>{fmtPct(rounded)}%</strong><div className="progress"><i style={{width:Math.min(100,projected)+"%"}} /></div><p className={projected >= selected.target ? "good-text" : "danger-text"}>{projected >= selected.target ? "✓ This keeps you at or above your target." : "! This would put you below your target."}</p><div className="simulation-delta">{delta>0?"↑":"↓"} {Math.abs(delta).toFixed(2)} percentage points {delta>0?"higher":delta<0?"lower":"unchanged"} than now</div><small>This is only a simulation. Your records won't change.</small></div>;})()}</section>}
          </>}

          {active === "Appearance" && <FeatureHub active={active} theme={berryTheme} setTheme={setBerryTheme} />}
          <footer>Made for calmer semesters <span>with ♥ and a little ✿</span></footer>
        </div>
      </main>

      {showForm && <div className="modal-backdrop" onMouseDown={e => {if(e.target === e.currentTarget) setShowForm(false);}}><form className="modal" onSubmit={addSubject}><div className="modal-heading"><div><span className="eyebrow">BUILD YOUR SUBJECT LIST</span><h2>Add a subject</h2></div><button type="button" className="close-button" onClick={() => setShowForm(false)}>×</button></div><label>Subject name<input autoFocus value={name} onChange={e => setName(e.target.value)} placeholder="e.g. Database Management Systems" required /></label><label>Minimum attendance target (%)<input type="number" min="1" max="100" value={target} onChange={e => setTarget(e.target.value)} required /></label><div className="modal-actions"><button type="button" className="secondary-button" onClick={() => setShowForm(false)}>Cancel</button><button className="primary-button">Add subject</button></div></form></div>}
    </div>
  );
}


function BerryBuddy({riskCount,totals,hearts,checkin,message,snack,onSnack,onHug,onCheckin}) {
  const today=new Date().toLocaleDateString("en-CA");
  const checked=checkin===today;
  const [accessory,setAccessory]=useState(()=>localStorage.getItem("classberry-buddy-accessory")||"🎀");
  const [petCount,setPetCount]=useState(0);
  const [buddyMood,setBuddyMood]=useState("✨");
  const stage=totals.present>=50?"Berry Superstar":totals.present>=20?"Berry Bestie":totals.present>=5?"Blooming Berry":totals.present>=1?"Little Sprout":"Berry Seedling";
  const mood=riskCount>0?"your gentle cheerleader":totals.total===0?"curious and excited":totals.present>=20?"over-the-moon happy":"happy and blooming";
  const outfits=[{e:"🎀",n:"Pink bow"},{e:"🌼",n:"Daisy crown"},{e:"⭐",n:"Star clip"},{e:"🪽",n:"Angel wings"}];
  const questDone=totals.present>0;
  return <>
    <section className="welcome"><div><span className="eyebrow">♡ YOUR LITTLE STUDY COMPANION</span><h1>Meet <em>Berry Buddy.</em></h1><p>Your tiny campus bestie, here for every class, little win and cozy break.</p></div></section>
    <section className="buddy-hero buddy-hero-new"><div className="buddy-hero-copy"><span className="eyebrow">BERRY'S LITTLE WORLD</span><h2>Hiii, bestie! <span>♡</span></h2><p>I'm Berry! I'll walk beside you through this semester. Tell me about your day, give me a cuddle, or pick me a cute outfit. We have so many little adventures ahead!</p><div className="buddy-level">✿ {stage} · {totals.present} classes attended</div><div className="buddy-mood-line"><span>{buddyMood}</span> Feeling {mood}</div></div><div className="buddy-stage buddy-stage-new"><div className="buddy-orbit"></div><i className="buddy-star one">✦</i><i className="buddy-star two">✧</i><i className="buddy-star three">♡</i><div className="buddy-pet buddy-pet-new"><span>🍓</span><b>{accessory}</b><i>•ᴗ•</i><small>♡</small></div><div className="buddy-stage-caption">Berry is waving at you!</div></div></section>
    <div className="buddy-speech buddy-speech-new"><small>💌 BERRY'S LITTLE MESSAGE</small><p>{message}</p><span>“You're doing better than you think.”</span></div>
    <section className="buddy-stats"><article className="buddy-stat"><small>Berry hearts collected</small><b>♡ {hearts}</b></article><article className="buddy-stat"><small>Classes you've attended</small><b>{totals.present}</b></article><article className="buddy-stat"><small>Berry's current mood</small><b style={{fontSize:13,marginTop:12}}>{mood}</b></article></section>
    <div className="buddy-actions buddy-actions-new"><button onClick={()=>{setPetCount(n=>n+1);setBuddyMood("🥰");onHug();}}>♡ Give Berry a cuddle</button><button onClick={onCheckin} disabled={checked}>{checked?"✓ Today's heart collected":"🍓 Daily bestie check-in (+1 heart)"}</button><button onClick={()=>{setPetCount(n=>n+1);setBuddyMood("😳");}}>✋ Boop Berry's nose</button></div>
    <section className="buddy-play buddy-dressup"><div className="buddy-section-title"><div><span className="eyebrow">A TINY MAKEOVER</span><h3>Pick Berry's accessory</h3></div><span>🎀</span></div><p>Choose today's little look. Berry saves the favourite on this device.</p><div className="buddy-outfits">{outfits.map(o=><button key={o.e} className={accessory===o.e?"active":""} onClick={()=>{setAccessory(o.e);localStorage.setItem("classberry-buddy-accessory",o.e);setBuddyMood("🥳");}}><span>{o.e}</span><small>{o.n}</small></button>)}</div></section>
    <section className="buddy-play"><div className="buddy-section-title"><div><span className="eyebrow">A LITTLE BREAK</span><h3>Snack time with Berry</h3></div><span>૮ ˶ᵔ ᵕ ᵔ˶ ა</span></div><p>Pick a tiny treat and watch Berry's mood change!</p><div className="buddy-snacks"><button className={snack==="berry"?"active":""} onClick={()=>{onSnack("berry");setBuddyMood("😋");}}>🍓 <span>Berry bites</span></button><button className={snack==="cookie"?"active":""} onClick={()=>{onSnack("cookie");setBuddyMood("🍪");}}>🍪 <span>Cookie</span></button><button className={snack==="tea"?"active":""} onClick={()=>{onSnack("tea");setBuddyMood("☕");}}>🍵 <span>Cozy tea</span></button></div></section>
    <section className="buddy-play buddy-quest"><div className="buddy-section-title"><div><span className="eyebrow">TODAY'S TINY QUEST</span><h3>Little steps, big magic</h3></div><span>🌷</span></div><div className="buddy-quest-row"><span>{questDone?"☑":"♡"}</span><div><b>{questDone?"You showed up today!":"Log your first attended class"}</b><small>{questDone?"Berry is doing a happy dance for you.":"One little class is all it takes to begin."}</small></div><strong>{questDone?"DONE":"+1 bloom"}</strong></div><div className="buddy-quest-row"><span>{checked?"☑":"🍓"}</span><div><b>{checked?"Bestie check-in complete":"Come say hello to Berry"}</b><small>{checked?"Your daily heart is safe with Berry.":"Check in once a day to collect a heart."}</small></div><strong>{checked?"DONE":"+1 heart"}</strong></div></section>
    <section className="buddy-play buddy-scrapbook"><div className="buddy-section-title"><div><span className="eyebrow">YOUR LITTLE COLLECTION</span><h3>Berry's sticker shelf</h3></div><span>✿</span></div><p>Collect hearts from daily check-ins to unlock keepsake stickers.</p><div className="buddy-stickers">{[{n:"First hello",e:"💌",v:1},{n:"Sweet friend",e:"🧁",v:3},{n:"Berry bestie",e:"🍓",v:5},{n:"Shining star",e:"🌟",v:10},{n:"Forever pals",e:"🧸",v:20}].map(sticker=><div className={hearts>=sticker.v?"buddy-sticker unlocked":"buddy-sticker"} key={sticker.n}><span>{hearts>=sticker.v?sticker.e:"🔒"}</span><small>{sticker.n}</small><i>{sticker.v} {sticker.v===1?"heart":"hearts"}</i></div>)}</div></section>
    <p className="buddy-footnote">Berry remembers her outfit, your snack choice and daily check-ins on this device. Your attendance is always read from your subject records.</p>
  </>;
}function Empty({onAdd}) {
  return <div className="empty-state"><span>✿</span><h3>Your subject list is waiting.</h3><p>Add your first subject to start tracking attendance.</p><button className="primary-button" onClick={onAdd}>＋ Add subject</button></div>;
}

function SubjectRow({subject:s,mark}) {
  return <div className={"subject-row attendance-" + attendanceTone(pct(s),s.target,s.total>0)}><span className="subject-symbol">{s.name.slice(0,2).toUpperCase()}</span><div className="row-title"><b>{s.name}</b><small>Target {s.target}% · {s.present} of {s.total} attended</small></div><div className="row-progress"><div className="progress"><i style={{width:pct(s)+"%"}} /></div><b>{fmtPct(pct(s))}%</b></div><span className={s.total===0?"pill":pct(s)<s.target?"pill danger":"pill good"}>{s.total===0?"Not started":pct(s)<s.target?"At risk":"On track"}</span><div className="row-actions"><button onClick={() => mark(s.id,true)}>✓</button><button onClick={() => mark(s.id,false)}>×</button></div></div>;
}

function FeatureHub({theme,setTheme}) {
  useEffect(()=>{localStorage.setItem("classberry-theme",theme)},[theme]);
  return <section className="feature-hub">
    <div className="welcome"><div><span className="eyebrow">A LITTLE CLASSBERRY MAKEOVER</span><h1>Choose your <em>colours.</em></h1><p>Keep the ClassBerry look soft, sweet and simple.</p></div></div>
    <div className="report-panel"><h2>Choose your ClassBerry colour story</h2><p className="calendar-footnote">Fresh colours, softer contrast and a little more personality.</p><div className="theme-options theme-options-two">{[{id:"pink",name:"Blush & Burgundy",color:"#963653",second:"#f8dce6"},{id:"lavender",name:"Burgundy Velvet",color:"#70233f",second:"#f3d4df"}].map(t=><button className={theme===t.id?"theme-choice active":"theme-choice"} key={t.id} onClick={()=>setTheme(t.id)}><i style={{background:t.color}}/><i style={{background:t.second}}/><b>{t.name}</b>{theme===t.id&&<small>Selected ✓</small>}</button>)}</div></div>
    <div className="appearance-preview"><div className="appearance-preview-copy"><small>YOUR SELECTED ATMOSPHERE</small><b>{theme==="pink"?"Blush & Burgundy":"Burgundy Velvet"}</b><span>{theme==="pink"?"Soft blush pink, rose and rich burgundy accents.":"Deep berry burgundy with delicate pink highlights."}</span></div><div className={"palette-art palette-art-"+theme}><i/><i/><i/><i/><span/></div></div>
  </section>;
}
