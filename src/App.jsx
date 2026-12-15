import { useEffect, useMemo, useState } from "react";

const STORE = "attendly-v2-data";
const palette = ["lavender", "peach", "mint", "blue", "rose"];
const emptyForm = { name: "", code: "", target: 75, color: "lavender" };
const percent = s => s.total ? Math.round(s.attended / s.total * 100) : 0;
const safeSkips = s => Math.max(0, Math.floor(s.attended / (s.target / 100) - s.total + 1e-9));
const recovery = s => s.target === 100 ? (s.attended === s.total ? 0 : null) : Math.max(0, Math.ceil((s.target * s.total / 100 - s.attended) / (1 - s.target / 100) - 1e-9));

function App() {
  const [subjects, setSubjects] = useState(() => {
    try { const saved = JSON.parse(localStorage.getItem(STORE) || "[]"); return Array.isArray(saved) ? saved : []; }
    catch { return []; }
  });
  const [page, setPage] = useState("Overview");
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState("");
  const [misses, setMisses] = useState(1);
  const [toast, setToast] = useState("");

  useEffect(() => { localStorage.setItem(STORE, JSON.stringify(subjects)); }, [subjects]);
  const totals = useMemo(() => subjects.reduce((a,s) => ({ attended:a.attended+s.attended, total:a.total+s.total }), {attended:0,total:0}), [subjects]);
  const overall = totals.total ? Math.round(totals.attended / totals.total * 100) : 0;
  const atRisk = subjects.filter(s => percent(s) < s.target).length;
  const current = subjects.find(s => String(s.id) === String(selected)) || subjects[0];
  const filtered = subjects.filter(s => (s.name+" "+s.code).toLowerCase().includes(search.toLowerCase()));
  const say = message => { setToast(message); window.setTimeout(() => setToast(""), 2200); };
  const mark = (id, present) => setSubjects(list => list.map(s => s.id === id ? {...s,total:s.total+1,attended:s.attended+(present?1:0)} : s));
  const openForm = subject => {
    setEditing(subject?.id ?? null);
    setForm(subject ? {name:subject.name,code:subject.code,target:subject.target,color:subject.color} : {...emptyForm});
    setModal(true);
  };
  const save = event => {
    event.preventDefault();
    if (!form.name.trim()) return;
    const item = {...form,id:editing ?? Date.now(),name:form.name.trim(),code:form.code.trim() || form.name.trim().slice(0,4).toUpperCase(),target:Number(form.target),attended:0,total:0};
    setSubjects(list => editing ? list.map(s => s.id === editing ? {...item,attended:s.attended,total:s.total} : s) : [...list,item]);
    setModal(false); say(editing ? "Subject updated" : "Subject added");
  };
  const remove = id => { if (window.confirm("Delete this subject and its attendance history?")) setSubjects(list => list.filter(s => s.id !== id)); };
  const changePage = value => { setPage(value); if(value === "Planner" && subjects[0]) setSelected(String(subjects[0].id)); };
  const nav = ["Overview","Subjects","Smart advisor","Skip planner"];
  const navPage = page === "Smart advisor" ? "Advisor" : page === "Skip planner" ? "Planner" : page;

  return <div className="layout">
    <aside className="sidebar">
      <div className="brand"><span className="brand-icon">✿</span><span>attendly<span className="dot">.</span></span></div>
      <p className="side-label">YOUR SPACE</p>
      {nav.map((item,i)=><button key={item} className={"nav-item "+(page===item?"active":"")} onClick={()=>changePage(item)}><span>{["⌂","▦","✧","◷"][i]}</span>{item}{item==="Smart advisor"&&atRisk>0&&<b>{atRisk}</b>}</button>)}
      <div className="sidebar-note"><span>☁</span><strong>Small steps count.</strong><p>Keep showing up for yourself. The numbers will follow.</p></div>
      <div className="profile"><div className="avatar">A</div><div><strong>My workspace</strong><small>Personal tracker</small></div></div>
    </aside>
    <main className="main">
      <header className="topbar"><span>Workspace <i>/</i> <b>{page}</b></span><span className="semester"><i/> SEMESTER TRACKER</span></header>
      <div className="content">
        {navPage==="Overview"&&<>
          <div className="hero"><div><div className="eyebrow">✦ YOUR SEMESTER, IN SOFT FOCUS</div><h1>Hey there, <em>you've got this.</em></h1><p>A little progress every day adds up. Here's your attendance at a glance.</p></div><button className="button primary" onClick={()=>openForm()}>＋ Add subject</button></div>
          <section className="stats">
            <article className="stat featured"><div className="stat-label">Overall attendance <span>◉</span></div><strong>{overall}<small>%</small></strong><div className="bar"><i style={{width:overall+"%"}}/></div><p>{totals.attended} attended out of {totals.total} classes</p></article>
            <article className="stat"><div className="stat-label">Safe skip buffer <span>☕</span></div><strong>{subjects.reduce((n,s)=>n+safeSkips(s),0)}<small> classes</small></strong><p>Across all subjects, individually</p></article>
            <article className="stat"><div className="stat-label">Needs attention <span>♡</span></div><strong>{atRisk}<small> subjects</small></strong><p>{atRisk ? "Open your advisor for a recovery plan." : "All subjects are meeting their targets."}</p></article>
          </section>
          <section className="section-head"><div><h2>Your subjects</h2><p>Quick actions for the classes you're tracking.</p></div><button className="link" onClick={()=>changePage("Subjects")}>View all →</button></section>
          {subjects.length===0?<Empty onAdd={()=>openForm()}/>:<div className="subject-list">{subjects.slice(0,5).map(s=><SubjectRow key={s.id} s={s} mark={mark}/>)}</div>}
          <div className="tip"><span>✧</span><div><b>Your attendance, your plan.</b><p>Use Smart Advisor to see how many classes you can safely miss — and how to recover if you're below target.</p></div><button onClick={()=>changePage("Smart advisor")}>Explore advisor →</button></div>
        </>}
        {navPage==="Subjects"&&<>
          <div className="hero"><div><div className="eyebrow">▦ YOUR LEARNING LINEUP</div><h1>All your <em>subjects.</em></h1><p>Log each lecture and keep your attendance up to date.</p></div><button className="button primary" onClick={()=>openForm()}>＋ Add subject</button></div>
          <div className="toolbar"><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search your subjects..."/><span>{filtered.length} subjects</span></div>
          {filtered.length===0?<Empty onAdd={()=>openForm()}/>:<div className="cards">{filtered.map(s=><article className="subject-card" key={s.id}><div className="card-top"><div className={"subject-icon "+s.color}>{s.code.slice(0,2)}</div><button className="dots" onClick={()=>openForm(s)}>•••</button></div><small>{s.code}</small><h3>{s.name}</h3><div className="percent-line"><strong>{percent(s)}%</strong><span className={percent(s)<s.target?"risk":"safe"}>{percent(s)<s.target?"Below target":"On track"}</span></div><div className="bar"><i style={{width:percent(s)+"%"}}/></div><div className="metrics"><span>{s.attended} present</span><span>{s.total-s.attended} absent</span><span>Target {s.target}%</span></div><div className="buffer">☕ {safeSkips(s)} safe {safeSkips(s)===1?"skip":"skips"} remaining</div><div className="actions"><button onClick={()=>mark(s.id,true)}>✓ Present</button><button onClick={()=>mark(s.id,false)}>× Absent</button></div><div className="card-footer"><button onClick={()=>openForm(s)}>Edit</button><button onClick={()=>remove(s.id)}>Delete</button></div></article>)}</div>}
        </>}
        {navPage==="Advisor"&&<>
          <div className="hero"><div><div className="eyebrow">✧ YOUR PERSONAL ATTENDANCE COACH</div><h1>Your <em>smart advisor.</em></h1><p>Know your buffers, spot risks, and plan your recovery.</p></div></div>
          <div className="notice"><b>How safe skips work</b><p>We calculate the maximum extra absences you can take and still meet your target, assuming you attend every other upcoming class. It's a buffer, not a recommendation to skip.</p></div>
          {subjects.length===0?<Empty onAdd={()=>openForm()}/>:<div className="advisor-list">{subjects.map(s=>{const recoveryCount=recovery(s);return <article className="advisor-card" key={s.id}><div className="advisor-title"><div><small>{s.code}</small><h3>{s.name}</h3></div><span className={percent(s)<s.target?"risk":"safe"}>{percent(s)<s.target?"Needs attention":"On track"}</span></div><div className="advisor-stats"><div><small>Current</small><b>{percent(s)}%</b></div><div><small>Target</small><b>{s.target}%</b></div><div><small>Safe skips</small><b>{safeSkips(s)}</b></div></div><p className="advice">{s.total===0?"No classes recorded yet. Mark your first lecture to begin.":percent(s)<s.target?(recoveryCount===null?"At a 100% target, missed classes cannot be recovered.": "Attend the next "+recoveryCount+" consecutive classes to reach your target."):"You can miss "+safeSkips(s)+" more "+(safeSkips(s)===1?"class":"classes")+" and remain at or above your target, if all other classes are attended."}</p></article>})}</div>}
        </>}
        {navPage==="Planner"&&<>
          <div className="hero"><div><div className="eyebrow">◷ THINK BEFORE YOU SKIP</div><h1>Can I miss <em>a class?</em></h1><p>Try a what-if scenario without changing your real attendance.</p></div></div>
          {subjects.length===0?<Empty onAdd={()=>openForm()}/>:<div className="planner"><label>CHOOSE SUBJECT<select value={current?.id??""} onChange={e=>setSelected(e.target.value)}>{subjects.map(s=><option key={s.id} value={s.id}>{s.code} — {s.name}</option>)}</select></label><div className="planner-stats"><div><small>Current attendance</small><b>{percent(current)}%</b></div><div><small>Attendance target</small><b>{current.target}%</b></div></div><label>IF YOU MISS...</label><div className="stepper"><button onClick={()=>setMisses(n=>Math.max(1,n-1))}>−</button><strong>{misses} <small>{misses===1?"class":"classes"}</small></strong><button onClick={()=>setMisses(n=>Math.min(30,n+1))}>＋</button></div>{(()=>{const projected=current.attended/(current.total+misses)*100;return <div className="projection"><small>PROJECTED ATTENDANCE</small><strong>{Math.round(projected)}%</strong><div className="bar"><i style={{width:Math.min(100,projected)+"%"}}/></div><p className={projected>=current.target?"safe":"risk"}>{projected>=current.target?"✓ This keeps you at or above your target.":"! This would put you below your target."}</p><small>This is only a simulation. Your attendance records won't change.</small></div>})()}</div>}
        </>}
        <footer>Made for calmer semesters <span>with ♥ and a little ✿</span></footer>
      </div>
    </main>
    {modal&&<div className="overlay" onMouseDown={e=>{if(e.target===e.currentTarget)setModal(false)}}><form className="modal" onSubmit={save}><div className="modal-head"><div><small>{editing?"UPDATE DETAILS":"BUILD YOUR SUBJECT LIST"}</small><h2>{editing?"Edit subject":"Add a subject"}</h2></div><button type="button" className="close" onClick={()=>setModal(false)}>×</button></div><label>Subject name<input autoFocus value={form.name} onChange={e=>setForm({...form,name:e.target.value})} placeholder="e.g. Database Management Systems" required/></label><label>Short code<input value={form.code} onChange={e=>setForm({...form,code:e.target.value})} placeholder="e.g. DBMS"/></label><label>Minimum attendance target (%)<input type="number" min="1" max="100" value={form.target} onChange={e=>setForm({...form,target:e.target.value})} required/></label><label>Choose a colour</label><div className="swatches">{palette.map(c=><button type="button" key={c} className={"swatch "+c+(form.color===c?" chosen":"")} onClick={()=>setForm({...form,color:c})}/>)}</div><div className="modal-actions"><button type="button" className="button ghost" onClick={()=>setModal(false)}>Cancel</button><button className="button primary">{editing?"Save changes":"Add subject"}</button></div></form></div>}
    {toast&&<div className="toast">{toast}</div>}
  </div>;
}

function SubjectRow({s,mark}) { return <div className="subject-row"><div className={"subject-icon "+s.color}>{s.code.slice(0,2)}</div><div className="row-name"><b>{s.name}</b><small>{s.code} · target {s.target}%</small></div><div className="row-progress"><div className="bar"><i style={{width:percent(s)+"%"}}/></div><b>{percent(s)}%</b></div><span className={"row-status "+(percent(s)<s.target?"risk":"safe")}>{percent(s)<s.target?"At risk":"On track"}</span><div className="row-actions"><button title="Mark present" onClick={()=>mark(s.id,true)}>✓</button><button title="Mark absent" onClick={()=>mark(s.id,false)}>×</button></div></div>; }
function Empty({onAdd}) { return <div className="empty"><div>✿</div><h3>Your subject list is waiting.</h3><p>Add your first subject to start tracking attendance.</p><button className="button primary" onClick={onAdd}>＋ Add subject</button></div>; }
export default App;
