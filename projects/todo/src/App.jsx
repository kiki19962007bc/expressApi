import { useEffect, useState } from 'react';
import { PRIORITIES, isOverdue, today, visibleTasks } from './tasks.js';

const KEY = 'todo.tasks';
const STATUSES = { active: '未完成', done: '已完成', all: '全部' };

function load() {
  try {
    return JSON.parse(localStorage.getItem(KEY)) ?? [];
  } catch {
    return [];
  }
}

function TaskForm({ task, submitText, onSubmit, onCancel }) {
  function submit(event) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    onSubmit({
      title: data.get('title').trim(),
      due: data.get('due'),
      priority: Number(data.get('priority')),
    });
    event.currentTarget.reset();
  }

  return (
    <form className="fields" onSubmit={submit}>
      <label className="title">事項
        <input name="title" required maxLength={200} pattern=".*\S.*" defaultValue={task?.title} />
      </label>
      <label>期限
        <input name="due" type="date" defaultValue={task?.due} />
      </label>
      <label>優先順序
        <select name="priority" defaultValue={task?.priority ?? 2}>
          {[3, 2, 1].map((p) => <option key={p} value={p}>{PRIORITIES[p]}</option>)}
        </select>
      </label>
      <div className="actions">
        <button className="primary">{submitText}</button>
        {onCancel && <button type="button" onClick={onCancel}>取消</button>}
      </div>
    </form>
  );
}

export default function App() {
  const [tasks, setTasks] = useState(load);
  const [status, setStatus] = useState('active');
  const [query, setQuery] = useState('');
  const [editingId, setEditingId] = useState(null);

  useEffect(() => localStorage.setItem(KEY, JSON.stringify(tasks)), [tasks]);

  const update = (id, patch) =>
    setTasks((list) => list.map((t) => (t.id === id ? { ...t, ...patch } : t)));
  const shown = visibleTasks(tasks, { status, query });
  const doneCount = tasks.filter((t) => t.done).length;
  const date = today();

  return (
    <main>
      <div className="head">
        <h1>待辦清單</h1>
        <span className="muted">已完成 {doneCount}／{tasks.length}</span>
      </div>

      <section className="card">
        <TaskForm
          submitText="新增"
          onSubmit={(task) => setTasks((list) => [...list, { ...task, id: crypto.randomUUID(), done: false }])}
        />
      </section>

      <section className="card">
        <div className="head">
          <div className="actions">
            {Object.entries(STATUSES).map(([id, label]) => (
              <button key={id} className={status === id ? 'primary' : ''} aria-pressed={status === id} onClick={() => setStatus(id)}>{label}</button>
            ))}
          </div>
          <input className="search" type="search" aria-label="搜尋" placeholder="搜尋" value={query} onChange={(e) => setQuery(e.target.value)} />
        </div>
        {shown.length === 0 && <p className="muted empty">沒有事項</p>}
        <ul>
          {shown.map((t) =>
            editingId === t.id ? (
              <li className="row" key={t.id}>
                <div className="grow">
                  <TaskForm
                    task={t}
                    submitText="儲存"
                    onCancel={() => setEditingId(null)}
                    onSubmit={(patch) => {
                      update(t.id, patch);
                      setEditingId(null);
                    }}
                  />
                </div>
              </li>
            ) : (
              <li className="row" key={t.id}>
                <input type="checkbox" aria-label={`完成：${t.title}`} checked={t.done} onChange={(e) => update(t.id, { done: e.target.checked })} />
                <div className="grow">
                  <span className={t.done ? 'done' : ''}>{t.title}</span>
                  <div className={isOverdue(t, date) ? 'error small' : 'muted'}>
                    優先順序{PRIORITIES[t.priority]}
                    {t.due && `・${t.due} 到期`}
                    {isOverdue(t, date) && '（已逾期）'}
                  </div>
                </div>
                <button className="link" onClick={() => setEditingId(t.id)}>編輯</button>
                <button className="link danger" onClick={() => window.confirm('確定要刪除嗎？') && setTasks((list) => list.filter((x) => x.id !== t.id))}>刪除</button>
              </li>
            ),
          )}
        </ul>
        {doneCount > 0 && status !== 'active' && (
          <button className="link danger" onClick={() => window.confirm(`確定要刪除 ${doneCount} 個已完成事項嗎？`) && setTasks((list) => list.filter((t) => !t.done))}>
            清除已完成
          </button>
        )}
      </section>
      <p className="muted">資料只存在這個瀏覽器裡。</p>
    </main>
  );
}
