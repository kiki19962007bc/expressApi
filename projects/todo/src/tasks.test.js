import test from 'node:test';
import assert from 'node:assert/strict';
import { isOverdue, visibleTasks } from './tasks.js';

const tasks = [
  { title: '完成', done: true, due: '2026-01-01', priority: 3 },
  { title: '無期限', done: false, due: '', priority: 3 },
  { title: '低', done: false, due: '2026-01-02', priority: 1 },
  { title: '高 Report', done: false, due: '2026-01-02', priority: 3 },
];
const titles = (options) => visibleTasks(tasks, { status: 'all', query: '', ...options }).map((t) => t.title);

test('依完成狀態、期限、優先順序排列', () => {
  assert.deepEqual(titles(), ['高 Report', '低', '無期限', '完成']);
});

test('可篩選狀態與搜尋', () => {
  assert.deepEqual(titles({ status: 'done' }), ['完成']);
  assert.deepEqual(titles({ query: ' report ' }), ['高 Report']);
});

test('當天到期不算逾期，已完成也不算', () => {
  assert.equal(isOverdue(tasks[2], '2026-01-02'), false);
  assert.equal(isOverdue(tasks[2], '2026-01-03'), true);
  assert.equal(isOverdue(tasks[0], '2026-01-03'), false);
});
