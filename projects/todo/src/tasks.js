export const PRIORITIES = { 3: '高', 2: '中', 1: '低' };

/** 本地時區的 YYYY-MM-DD。 */
export function today(now = new Date()) {
  const pad = (n) => String(n).padStart(2, '0');
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

export const isOverdue = (task, date) => !task.done && Boolean(task.due) && task.due < date;

/** 未完成在前，再依期限（沒有期限排最後）、優先順序排列。 */
export function visibleTasks(tasks, { status, query }) {
  const q = query.trim().toLowerCase();
  return tasks
    .filter((t) => status === 'all' || t.done === (status === 'done'))
    .filter((t) => t.title.toLowerCase().includes(q))
    .sort(
      (a, b) =>
        a.done - b.done ||
        (a.due || '9999').localeCompare(b.due || '9999') ||
        b.priority - a.priority,
    );
}
