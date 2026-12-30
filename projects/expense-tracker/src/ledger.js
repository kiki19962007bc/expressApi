export const CATEGORIES = {
  expense: ['餐飲', '交通', '購物', '居住', '娛樂', '醫療', '教育', '其他支出'],
  income: ['薪資', '獎金', '投資', '其他收入'],
};

/** 本地時區的 YYYY-MM-DD（toISOString 會變成 UTC，清晨會差一天）。 */
export function today(now = new Date()) {
  const pad = (n) => String(n).padStart(2, '0');
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

export function entriesOf(entries, month) {
  return entries
    .filter((e) => e.date.startsWith(month))
    .sort((a, b) => b.date.localeCompare(a.date));
}

export function summarize(entries) {
  const total = { income: 0, expense: 0 };
  const byCategory = {};
  for (const e of entries) {
    total[e.type] += e.amount;
    if (e.type === 'expense') byCategory[e.category] = (byCategory[e.category] ?? 0) + e.amount;
  }
  return {
    ...total,
    balance: total.income - total.expense,
    categories: Object.entries(byCategory)
      .map(([name, amount]) => ({ name, amount, share: amount / total.expense }))
      .sort((a, b) => b.amount - a.amount),
  };
}

export function toCsv(entries) {
  const cell = (value) => {
    let text = String(value);
    // 避免備註以 = + - @ 開頭時被 Excel 當成公式執行
    if (/^[=+\-@\t\r]/.test(text)) text = `'${text}`;
    return `"${text.replaceAll('"', '""')}"`;
  };
  const rows = entries.map((e) => [
    e.date, e.type === 'income' ? '收入' : '支出', e.category, e.amount, e.note,
  ]);
  // BOM 讓 Excel 正確辨識 UTF-8
  return '\uFEFF' + [['日期', '類型', '分類', '金額', '備註'], ...rows]
    .map((r) => r.map(cell).join(',')).join('\r\n');
}
