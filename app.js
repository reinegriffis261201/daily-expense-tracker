// Daily Expense Tracker — all data in localStorage, nothing leaves the browser.
const KEY = "daily-expense-tracker-v1";
const BUDGET_KEY = "daily-expense-tracker-budget-v1";

const $ = (id) => document.getElementById(id);
const fmt = (n) => new Intl.NumberFormat("vi-VN").format(Math.round(n)) + " ₫";
const todayStr = () => new Date().toISOString().slice(0, 10);
const monthOf = (d) => d.slice(0, 7);

let expenses = [];
try { expenses = JSON.parse(localStorage.getItem(KEY) || "[]"); } catch { expenses = []; }
if (!Array.isArray(expenses)) expenses = [];
let budget = Number(localStorage.getItem(BUDGET_KEY) || 0) || 0;

function save() {
  localStorage.setItem(KEY, JSON.stringify(expenses));
}

function render() {
  const today = todayStr();
  const month = monthOf(today);
  const thisMonth = expenses.filter((e) => monthOf(e.date) === month);
  const todayTotal = thisMonth.filter((e) => e.date === today).reduce((s, e) => s + e.amount, 0);
  const monthTotal = thisMonth.reduce((s, e) => s + e.amount, 0);
  const daysSoFar = new Date().getDate();

  $("statToday").textContent = fmt(todayTotal);
  $("statMonth").textContent = fmt(monthTotal);
  $("statCount").textContent = String(thisMonth.length);
  $("statAvg").textContent = fmt(monthTotal / daysSoFar);

  // Budget
  if (budget > 0) {
    const left = budget - monthTotal;
    const pct = Math.min(100, (monthTotal / budget) * 100);
    $("budgetLeft").textContent = left >= 0 ? fmt(left) + " left" : fmt(-left) + " over budget";
    $("budgetFill").style.width = pct + "%";
    $("budgetFill").classList.toggle("over", left < 0);
    $("budgetNote").textContent = pct.toFixed(0) + "% of budget used.";
  } else {
    $("budgetLeft").textContent = "—";
    $("budgetFill").style.width = "0%";
    $("budgetNote").textContent = "Set a budget to see how much is left.";
  }
  if (document.activeElement !== $("budgetInput")) $("budgetInput").value = budget || "";

  // Category breakdown, this month
  const byCat = {};
  for (const e of thisMonth) byCat[e.category] = (byCat[e.category] || 0) + e.amount;
  const box = $("breakdown");
  if (thisMonth.length === 0) {
    box.innerHTML = '<p class="muted">No expenses yet this month — add one above.</p>';
  } else {
    const max = Math.max(...Object.values(byCat));
    box.innerHTML = Object.entries(byCat).sort((a, b) => b[1] - a[1]).map(([cat, total]) =>
      `<div class="bar-row"><span>${escapeHtml(cat)}</span>` +
      `<div class="bar-track"><div class="bar-fill" style="width:${(total / max * 100).toFixed(1)}%"></div></div>` +
      `<b>${fmt(total)}</b></div>`).join("");
  }

  // Recent list (newest first), with category filter
  const filter = $("filterInput").value;
  const shown = [...expenses].sort((a, b) => (b.date + b.id).localeCompare(a.date + a.id))
    .filter((e) => !filter || e.category === filter);
  $("expenseList").innerHTML = shown.map((e) =>
    `<li><div><div class="item-cat">${escapeHtml(e.category)}</div>` +
    (e.note ? `<div class="item-note">${escapeHtml(e.note)}</div>` : "") +
    `<div class="item-date">${escapeHtml(e.date)}</div></div>` +
    `<div><span class="item-amount">${fmt(e.amount)}</span> ` +
    `<button class="del" data-id="${e.id}" title="Delete" aria-label="Delete expense">✕</button></div></li>`).join("");
  $("emptyNote").style.display = shown.length ? "none" : "block";
  $("emptyNote").textContent = expenses.length === 0
    ? "Nothing here yet."
    : "No expenses match this filter.";
  $("clearBtn").style.display = expenses.length ? "inline-block" : "none";
}

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

$("expenseForm").addEventListener("submit", (ev) => {
  ev.preventDefault();
  const amount = Number($("amountInput").value);
  const date = $("dateInput").value || todayStr();
  if (!amount || amount <= 0 || !date) return;
  expenses.push({
    id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
    amount, date,
    category: $("categoryInput").value,
    note: $("noteInput").value.trim(),
  });
  save();
  $("amountInput").value = "";
  $("noteInput").value = "";
  $("dateInput").value = todayStr();
  render();
});

$("expenseList").addEventListener("click", (ev) => {
  const btn = ev.target.closest(".del");
  if (!btn) return;
  expenses = expenses.filter((e) => e.id !== btn.dataset.id);
  save();
  render();
});

$("filterInput").addEventListener("change", render);

$("saveBudgetBtn").addEventListener("click", () => {
  budget = Number($("budgetInput").value) || 0;
  localStorage.setItem(BUDGET_KEY, String(budget));
  render();
});

$("clearBtn").addEventListener("click", () => {
  if (!expenses.length) return;
  if (!confirm("Delete all expenses? This cannot be undone.")) return;
  expenses = [];
  save();
  render();
});

$("exportBtn").addEventListener("click", () => {
  const rows = [["date", "category", "note", "amount_vnd"],
    ...[...expenses].sort((a, b) => a.date.localeCompare(b.date))
      .map((e) => [e.date, e.category, (e.note || "").replace(/"/g, '""'), e.amount])];
  const csv = rows.map((r) => r.map((c) => `"${c}"`).join(",")).join("\n");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
  a.download = "expenses.csv";
  a.click();
  URL.revokeObjectURL(a.href);
});

$("dateInput").value = todayStr();
render();
