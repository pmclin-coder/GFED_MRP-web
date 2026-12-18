// 連線測試頁：所有 API 呼叫都經過 api()；畫面一律用 textContent，不塞 HTML。
"use strict";

const $ = (id) => document.getElementById(id);
const URL_KEY = "gfed.apiUrl";

function apiBase() {
  const raw = $("api-url").value.trim().replace(/\/+$/, "");
  let u;
  try { u = new URL(raw); } catch { throw new Error("後端網址格式不正確"); }
  const local = u.hostname === "localhost" || u.hostname === "127.0.0.1";
  if (u.protocol !== "https:" && !(local && u.protocol === "http:")) {
    throw new Error("後端網址必須是 https://（本機測試可用 http://localhost）");
  }
  localStorage.setItem(URL_KEY, u.origin);
  return u.origin;
}

async function api(path, { method = "GET", body, auth = false } = {}) {
  const headers = {};
  if (auth) {
    const token = $("admin-token").value.trim();
    if (!token) throw new Error("請先填管理員金鑰");
    headers.Authorization = "Bearer " + token;
  }
  let res;
  try {
    res = await fetch(apiBase() + path, { method, headers, body, cache: "no-store" });
  } catch (e) {
    if (e instanceof Error && e.message.startsWith("後端網址")) throw e;
    throw new Error("連不到後端：網址錯誤、服務還在啟動，或 ALLOWED_ORIGIN 沒設成這個網頁的網域");
  }
  let data = null;
  try { data = await res.json(); } catch { /* 非 JSON */ }
  if (!res.ok || !data || data.ok === false) {
    throw new Error((data && data.error) || `後端回應 ${res.status}`);
  }
  return data;
}

function say(el, text, ok) {
  el.textContent = text;
  el.className = "result " + (ok ? "ok" : "bad");
}

async function withBusy(button, fn) {
  button.disabled = true;
  try { await fn(); } finally { button.disabled = false; }
}

// 1. 測試連線
$("btn-check").addEventListener("click", () => withBusy($("btn-check"), async () => {
  const list = $("check-result");
  list.replaceChildren();
  const add = (text, ok) => {
    const li = document.createElement("li");
    li.textContent = (ok ? "✓ " : "✗ ") + text;
    li.className = ok ? "ok" : "bad";
    list.append(li);
  };
  try {
    const h = await api("/api/health");
    add(`服務正常（版本 ${h.version}）`, true);
  } catch (e) { add(e.message, false); return; }
  try {
    const r = await api("/api/ready");
    add(`資料庫正常（${r.tables.length} 張表：${r.tables.join("、")}）`, true);
  } catch (e) { add(e.message, false); }
}));

// 3. 上傳範例資料
$("btn-seed").addEventListener("click", () => withBusy($("btn-seed"), async () => {
  const out = $("seed-result");
  const file = $("seed-file").files[0];
  if (!file) { say(out, "請先選擇範例資料檔", false); return; }
  const form = new FormData();
  form.append("file", file);
  try {
    const r = await api("/api/seed-demo", { method: "POST", body: form, auth: true });
    say(out,
      `完成：品項 新增 ${r.skus_created}、更新 ${r.skus_updated}、未變 ${r.skus_unchanged}；` +
      `BOM 新增 ${r.boms_created}、更新 ${r.boms_updated}、未變 ${r.boms_unchanged}。有變動的都留下了更正紀錄。`, true);
  } catch (e) { say(out, e.message, false); }
}));

// 4. 查 BOM
function renderTree(node, parentEl) {
  const li = document.createElement("li");
  const label = `${node.code} ${node.name}：${node.required} ${node.unit}` +
    (node.qty_per_parent ? `（每個母件用 ${node.qty_per_parent}）` : "");
  li.textContent = label + (node.is_virtual ? "　虛擬件，不入庫" : "");
  if (node.is_virtual) li.className = "virtual";
  if (node.children.length) {
    const ul = document.createElement("ul");
    node.children.forEach((c) => renderTree(c, ul));
    li.append(ul);
  }
  parentEl.append(li);
}

$("btn-bom").addEventListener("click", () => withBusy($("btn-bom"), async () => {
  const out = $("bom-result");
  const table = $("bom-totals");
  const tbody = table.querySelector("tbody");
  const tree = $("bom-tree");
  tbody.replaceChildren();
  tree.replaceChildren();
  table.hidden = true;
  $("bom-tree-title").hidden = true;
  const code = $("bom-code").value.trim().toUpperCase();
  const qty = $("bom-qty").value.trim();
  if (!code || !qty) { say(out, "請填品項代碼與數量", false); return; }
  try {
    const r = await api(`/api/bom/${encodeURIComponent(code)}?qty=${encodeURIComponent(qty)}`, { auth: true });
    say(out, `${r.code} ${r.name} × ${r.qty}`, true);
    for (const t of r.totals) {
      const tr = document.createElement("tr");
      const cells = [
        `${t.code} ${t.name}`,
        `${t.required} ${t.recipe_unit}`,
        `${t.purchase_qty} ${t.purchase_unit}`,
        `${t.purchase_qty_ceil} ${t.purchase_unit}`,
      ];
      cells.forEach((text, i) => {
        const td = document.createElement("td");
        td.textContent = text;
        if (i > 0) td.className = "num";
        tr.append(td);
      });
      tbody.append(tr);
    }
    table.hidden = false;
    $("bom-tree-title").hidden = false;
    renderTree(r.tree, tree);
  } catch (e) { say(out, e.message, false); }
}));

const saved = localStorage.getItem(URL_KEY);
if (saved) $("api-url").value = saved;
