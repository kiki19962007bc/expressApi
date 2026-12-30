import { useEffect, useState } from 'react';
import { DESTINATIONS, rank, searchTrips } from './trips.js';

const KEY = 'travel-compare.quotes';
const money = (n) => `$${n.toLocaleString('zh-TW')}`;

function load() {
  try {
    return JSON.parse(localStorage.getItem(KEY)) ?? [];
  } catch {
    return [];
  }
}

function nextMonth() {
  const d = new Date();
  d.setDate(d.getDate() + 30);
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export default function App() {
  const [trip, setTrip] = useState(() => ({ destination: 'tokyo', date: nextMonth(), nights: 4, people: 2 }));
  const [filter, setFilter] = useState({ sort: 'price', nonstop: false, budget: '' });
  const [showSamples, setShowSamples] = useState(true);
  const [quotes, setQuotes] = useState(load);

  useEffect(() => localStorage.setItem(KEY, JSON.stringify(quotes)), [quotes]);

  const changeTrip = (patch) => setTrip((t) => ({ ...t, ...patch }));
  const changeFilter = (patch) => setFilter((f) => ({ ...f, ...patch }));

  // 報價綁定完整的行程條件，條件不同的價格不能放在一起比
  const tripKey = [trip.destination, trip.date, trip.nights, trip.people].join('|');
  const results = rank(
    [
      ...quotes.filter((q) => q.tripKey === tripKey),
      ...(showSamples ? searchTrips(trip) : []),
    ],
    { ...filter, budget: Number(filter.budget) },
  );
  const cheapest = Math.min(...results.map((r) => r.total));

  function addQuote(event) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setQuotes((list) => [
      ...list,
      {
        id: crypto.randomUUID(),
        custom: true,
        tripKey,
        title: data.get('title').trim(),
        total: Number(data.get('total')),
      },
    ]);
    event.currentTarget.reset();
  }

  const range = (max) => Array.from({ length: max }, (_, i) => i + 1);

  return (
    <main>
      <div>
        <h1>旅行比價</h1>
        <p className="muted">內建的航班、飯店與價格都是虛構的範例。查到真實報價後可以自己加入，一起比較。</p>
      </div>

      <section className="card fields" aria-label="行程">
        <label>目的地（台北出發）
          <select value={trip.destination} onChange={(e) => changeTrip({ destination: e.target.value })}>
            {Object.entries(DESTINATIONS).map(([id, d]) => <option key={id} value={id}>{d.name}</option>)}
          </select>
        </label>
        <label>出發日期
          <input type="date" value={trip.date} onChange={(e) => e.target.value && changeTrip({ date: e.target.value })} />
        </label>
        <label>晚數
          <select value={trip.nights} onChange={(e) => changeTrip({ nights: Number(e.target.value) })}>
            {range(14).map((n) => <option key={n}>{n}</option>)}
          </select>
        </label>
        <label>人數
          <select value={trip.people} onChange={(e) => changeTrip({ people: Number(e.target.value) })}>
            {range(8).map((n) => <option key={n}>{n}</option>)}
          </select>
        </label>
      </section>

      <form className="card" onSubmit={addQuote}>
        <h2>加入自己查到的報價</h2>
        <div className="fields">
          <label>名稱
            <input name="title" required maxLength={80} pattern=".*\S.*" placeholder="例如：訂房網＋航空公司官網" />
          </label>
          <label>全部人的總價
            <input name="total" type="number" min="1" max="99999999" step="1" required />
          </label>
          <div><button className="primary">加入比較</button></div>
        </div>
      </form>

      <section className="card">
        <h2>{DESTINATIONS[trip.destination].name}・{trip.nights} 晚・{trip.people} 人</h2>
        <div className="fields">
          <label>排序
            <select value={filter.sort} onChange={(e) => changeFilter({ sort: e.target.value })}>
              <option value="price">總價低到高</option>
              <option value="rating">飯店評分高到低</option>
              <option value="hours">飛行時間短到長</option>
            </select>
          </label>
          <label>總預算上限
            <input type="number" min="0" placeholder="不限" value={filter.budget} onChange={(e) => changeFilter({ budget: e.target.value })} />
          </label>
          <label className="check">
            <input type="checkbox" checked={filter.nonstop} onChange={(e) => changeFilter({ nonstop: e.target.checked })} />只看直飛
          </label>
          <label className="check">
            <input type="checkbox" checked={showSamples} onChange={(e) => setShowSamples(e.target.checked)} />顯示範例
          </label>
        </div>
        {results.length === 0 && <p className="muted empty">沒有符合條件的方案</p>}
        <ul className="results">
          {results.map((r) => (
            <li className="row" key={r.id}>
              <div className="grow">
                <strong>{r.title}</strong>
                <div className="muted">
                  {r.custom
                    ? '自己加入的報價'
                    : `範例・${r.stops ? `轉機 ${r.stops} 次` : '直飛'} ${r.hours} 小時・評分 ${r.rating}・機票 ${money(r.flightTotal)}・住宿 ${money(r.hotelTotal)}（${r.rooms} 間）`}
                </div>
                {r.custom && (
                  <button className="link danger" onClick={() => setQuotes((list) => list.filter((q) => q.id !== r.id))}>移除</button>
                )}
              </div>
              <div className="price num">
                <strong>{money(r.total)}</strong>
                <div className="muted">{r.total === cheapest ? '最低價' : `多 ${money(r.total - cheapest)}`}</div>
              </div>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
