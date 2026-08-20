import React, { useState, useEffect } from 'react';
import './App.css';

const t = {
  en: { title: 'ECOFLOW', tasks: 'Tasks', focus: 'Focus', stats: 'Stats', placeholder: 'ENTER TASK...', add: '+ ADD', total: 'Total Tasks', done: 'Completed', pending: 'Pending' },
  ar: { title: 'إيكوفل', tasks: 'المهام', focus: 'التركيز', stats: 'الإحصائيات', placeholder: 'أدخل المهمة...', add: '+ إضافة', total: 'مجموع المهام', done: 'المكتملة', pending: 'المتبقية' },
  ku: { title: 'ئیکۆفلۆ', tasks: 'کارەکان', focus: 'سەرنج', stats: 'ئامارەکان', placeholder: 'کارێک بنووسە...', add: '+ زیادکردن', total: 'گشت کارەکان', done: 'تەواوبوو', pending: 'ماوە' }
};

export default function App() {
  const [tasks, setTasks] = useState(() => JSON.parse(localStorage.getItem('BEIGE_TASKS') || '[]'));
  const [title, setTitle] = useState('');
  const [prio, setPrio] = useState('high');
  const [cat, setCat] = useState('Project');
  const [filter, setFilter] = useState('all');
  const [page, setPage] = useState('tasks');
  const [lang, setLang] = useState('en');
  const [timer, setTimer] = useState(1500);
  const [timerActive, setTimerActive] = useState(false);

  useEffect(() => localStorage.setItem('BEIGE_TASKS', JSON.stringify(tasks)), [tasks]);

  useEffect(() => {
    let interval = null;
    if (timerActive && timer > 0) interval = setInterval(() => setTimer(t => t - 1), 1000);
    else if (timer === 0) setTimerActive(false);
    return () => clearInterval(interval);
  }, [timerActive, timer]);

  const addTask = (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    setTasks([{ id: Date.now(), title: title.trim(), prio, cat, done: false }, ...tasks]);
    setTitle('');
  };

  const toggleDone = (id) => setTasks(tasks.map(t => t.id === id ? { ...t, done: !t.done } : t));
  const deleteTask = (id) => setTasks(tasks.filter(t => t.id !== id));

  const filtered = tasks.filter(t => filter === 'all' ? true : filter === 'active' ? !t.done : t.done);
  const doneCount = tasks.filter(t => t.done).length;
  const pct = tasks.length ? Math.round((doneCount / tasks.length) * 100) : 0;
  const fmtTime = (s) => `${Math.floor(s / 60)}:${s % 60 < 10 ? '0' : ''}${s % 60}`;

  return (
    <div className={`main-box ${lang === 'ar' || lang === 'ku' ? 'rtl' : ''}`}>
      <div className="hdr">
        <h1>{t[lang].title}</h1>
        <select value={lang} onChange={e => setLang(e.target.value)} className="lang-select">
          <option value="en">English</option>
          <option value="ar">العربية</option>
          <option value="ku">کوردی</option>
        </select>
        <div className="nav-pages">
          <button className={`page-btn ${page === 'tasks' ? 'act' : ''}`} onClick={() => setPage('tasks')}>{t[lang].tasks}</button>
          <button className={`page-btn ${page === 'timer' ? 'act' : ''}`} onClick={() => setPage('timer')}>{t[lang].focus}</button>
          <button className={`page-btn ${page === 'stats' ? 'act' : ''}`} onClick={() => setPage('stats')}>{t[lang].stats}</button>
        </div>
        <div className="stats-indicator">
          <span>{pct}%</span>
          <div className="bar"><div className="fill" style={{ width: `${pct}%` }}></div></div>
        </div>
      </div>

      {page === 'tasks' && (
        <>
          <form onSubmit={addTask} className="form">
            <input value={title} onChange={e => setTitle(e.target.value)} placeholder={t[lang].placeholder} required />
            <select value={prio} onChange={e => setPrio(e.target.value)}>
              <option value="high">HIGH</option>
              <option value="medium">MED</option>
              <option value="low">LOW</option>
            </select>
            <select value={cat} onChange={e => setCat(e.target.value)}>
              <option>Project</option>
              <option>Study</option>
              <option>Work</option>
            </select>
            <button type="submit" className="btn-action">{t[lang].add}</button>
          </form>

          <div className="filter-nav">
            {['all', 'active', 'completed'].map(f => (
              <button key={f} className={`filter-btn ${filter === f ? 'act' : ''}`} onClick={() => setFilter(f)}>{f}</button>
            ))}
          </div>

          <div className="list">
            {filtered.map(t => (
              <div key={t.id} className={`card ${t.prio} ${t.done ? 'done' : ''}`}>
                <label className="chk-wrap">
                  <input type="checkbox" checked={t.done} onChange={() => toggleDone(t.id)} />
                  <span className="chk"></span>
                </label>
                <span className="tag">{t.cat}</span>
                <span className="txt">{t.title}</span>
                <button className="btn-del" onClick={() => deleteTask(t.id)}>✖</button>
              </div>
            ))}
          </div>
        </>
      )}

      {page === 'timer' && (
        <div className="timer-view">
          <h3>FOCUS TIMER</h3>
          <div className="clock">{fmtTime(timer)}</div>
          <div className="timer-controls">
            <button className="btn-action" onClick={() => setTimerActive(!timerActive)}>{timerActive ? 'PAUSE' : 'START'}</button>
            <button className="btn-action reset" onClick={() => { setTimerActive(false); setTimer(1500); }}>RESET</button>
          </div>
        </div>
      )}

      {page === 'stats' && (
        <div className="stats-view">
          <h3>PERFORMANCE OVERVIEW</h3>
          <div className="stat-card"><span>{t[lang].total}</span><strong>{tasks.length}</strong></div>
          <div className="stat-card"><span>{t[lang].done}</span><strong>{doneCount}</strong></div>
          <div className="stat-card"><span>{t[lang].pending}</span><strong>{tasks.length - doneCount}</strong></div>
        </div>
      )}
    </div>
  );
}