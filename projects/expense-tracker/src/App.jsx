import { useEffect, useState } from 'react';
import { CATEGORIES, entriesOf, summarize, toCsv, today } from './ledger.js';

const KEY = 'expense-tracker.entries';
const money = (n) => `${n < 0 ? '−' : ''}$${Math.abs(n).toLocaleString('zh-TW')}`;

function load() {
  try {
    return JSON.parse(localStorage.getItem(KEY)) ?? [];
  } catch {
    return [];
  }
}

const blank = () => ({ type: 'expense', category: '餐飲', amount: '', date: today(), note: '' });

export default function App() {
  const [entries, setEntries] = useState(load);
  const [month, setMonth] = useState(today().slice(0, 7));
  const [form, setForm] = useState(blank);

  useEffect(() => localStorage.setItem(KEY, JSON.stringify(entries)), [entries]);

  const visible = entriesOf(entries, month);
  const summary = summarize(visible);
  const change = (patch) => setForm((f) => ({ ...f, ...patch }));

  function submit(event) {
    event.preventDefault();
    const entry = { ...form, amount: Number(form.amount), note: form.note.trim() };
    setEntries((list) =>
      form.id
        ? list.map((e) => (e.id === form.id ? entry : e))
        : [...list, { ...entry, id: crypto.randomUUID() }],
    );
    setMonth(entry.date.slice(0, 7));
    setForm({ ...blank(), type: form.type, category: form.category, date: form.date });
  }

  function remove(id) {
    if (!window.confirm('確定要刪除這筆紀錄嗎？')) return;
    setEntries((list) => list.filter((e) => e.id !== id));
    if (form.id === id) setForm(blank());
  }

  function download() {
    const url = URL.createObjectURL(new Blob([toCsv(visible)], { type: 'text/csv' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = `記帳-${month}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <main>
      <div className="head">
        <h1>記帳本</h1>
        <div className="month">
          <input type="month" aria-label="月份" value={month} onChange={(e) => e.target.value && setMonth(e.target.value)} />
          <button onClick={download} disabled={visible.length === 0}>匯出 CSV</button>
        </div>
      </div>

      <dl className="card totals">
        <div><dt>收入</dt><dd className="num">{money(summary.income)}</dd></div>
        <div><dt>支出</dt><dd className="num">{money(summary.expense)}</dd></div>
        <div><dt>結餘</dt><dd className="num">{money(summary.balance)}</dd></div>
      </dl>

      <form className="card" onSubmit={submit}>
        <h2>{form.id ? '編輯紀錄' : '新增紀錄'}</h2>
        <div className="fields">
          <label>類型
            <select value={form.type} onChange={(e) => change({ type: e.target.value, category: CATEGORIES[e.target.value][0] })}>
              <option value="expense">支出</option>
              <option value="income">收入</option>
            </select>
          </label>
          <label>分類
            <select value={form.category} onChange={(e) => change({ category: e.target.value })}>
              {CATEGORIES[form.type].map((c) => <option key={c}>{c}</option>)}
            </select>
          </label>
          <label>金額
            <input type="number" inputMode="numeric" min="1" max="999999999" step="1" required value={form.amount} onChange={(e) => change({ amount: e.target.value })} />
          </label>
          <label>日期
            <input type="date" required value={form.date} onChange={(e) => change({ date: e.target.value })} />
          </label>
          <label>備註
            <input maxLength={100} value={form.note} onChange={(e) => change({ note: e.target.value })} />
          </label>
          <div className="actions">
            <button className="primary">{form.id ? '儲存' : '新增'}</button>
            {form.id && <button type="button" onClick={() => setForm(blank())}>取消</button>}
          </div>
        </div>
      </form>

      {summary.categories.length > 0 && (
        <section className="card">
          <h2>支出分類</h2>
          <ul className="bars">
            {summary.categories.map((c) => (
              <li key={c.name}>
                <span>{c.name}</span>
                <span className="track"><span className="bar" style={{ width: `${(c.amount / summary.categories[0].amount) * 100}%` }} /></span>
                <span className="num">{money(c.amount)}（{Math.round(c.share * 100)}%）</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="card">
        <h2>明細</h2>
        {visible.length === 0 && <p className="muted">這個月還沒有紀錄</p>}
        <ul>
          {visible.map((e) => (
            <li className="row" key={e.id}>
              <div className="grow">
                {e.category}{e.note && `・${e.note}`}
                <div className="muted">{e.date}</div>
              </div>
              <span className="num">{e.type === 'income' ? '+' : '−'}{money(e.amount)}</span>
              <button className="link" onClick={() => setForm(e)}>編輯</button>
              <button className="link danger" onClick={() => remove(e.id)}>刪除</button>
            </li>
          ))}
        </ul>
      </section>
      <p className="muted">資料只存在這個瀏覽器裡。</p>
    </main>
  );
}
