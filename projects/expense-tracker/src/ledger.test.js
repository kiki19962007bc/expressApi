import test from 'node:test';
import assert from 'node:assert/strict';
import { entriesOf, summarize, toCsv, today } from './ledger.js';

const entries = [
  { type: 'income', category: '薪資', amount: 1000, date: '2026-01-05', note: '' },
  { type: 'expense', category: '餐飲', amount: 100, date: '2026-01-06', note: '=1+1' },
  { type: 'expense', category: '交通', amount: 300, date: '2026-01-07', note: 'a "b"' },
  { type: 'expense', category: '交通', amount: 50, date: '2026-02-01', note: '' },
];

test('只統計選定月份', () => {
  const s = summarize(entriesOf(entries, '2026-01'));
  assert.equal(s.balance, 600);
  assert.deepEqual(s.categories, [
    { name: '交通', amount: 300, share: 0.75 },
    { name: '餐飲', amount: 100, share: 0.25 },
  ]);
});

test('CSV 會跳脫引號與公式', () => {
  const csv = toCsv(entries);
  assert.match(csv, /"'=1\+1"/);
  assert.match(csv, /"a ""b"""/);
});

test('日期使用本地時區', () => {
  assert.equal(today(new Date(2026, 0, 2, 0, 30)), '2026-01-02');
});
