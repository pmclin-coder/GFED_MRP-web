# 中文

## GFED_MRP-web — 前端網頁

日日好食 · 生管通（GFED Hub）的網頁：純 HTML、CSS、JavaScript，由 GitHub Pages 發佈。目前是**區塊 0A 的連線測試頁**。這份文件分成兩個獨立的部分，請依需求閱讀:

- **[專案報告](#專案報告)**：網頁怎麼組成、哪些安全規則是刻意的
- **[架設 SOP](#架設-sop)**：本機開網頁與發佈到 GitHub Pages 的步驟

這兩部分刻意分開，不要交叉閱讀；報告是背景知識，SOP 是操作手冊。

---

## 專案報告

### 這是什麼

區塊 0A 的網頁只有一頁，用來證明「網頁 → Render → 資料庫」整條路是通的：

1. 填後端網址，測試服務與資料庫
2. 填管理員金鑰
3. 上傳範例資料檔（品項 + BOM）
4. 查某個成品做 N 個要用多少原料包材

正式的工作畫面從區塊 0B 之後逐步加上。

### 系統架構

這支 repo 是總目錄 `GFED_MRP` 底下的一個子儲存庫：

```
GFED_MRP/                  總目錄（submodule wrapper，本身不部署）
├─ GFED_MRP-backend/       Flask API，部署到 Render
└─ GFED_MRP-web/           ← 這支 repo：網頁，GitHub Pages 發佈
```

```
瀏覽器打開 https://pmclin-coder.github.io/GFED_MRP-web/
  └─ app.js 呼叫 API ──→ https://gfed-mrp.onrender.com（GFED_MRP-backend）
```

### 根目錄就是網站

repo 根目錄的 `index.html` 就是首頁，GitHub Pages 直接發佈根目錄，沒有 build step，也沒有 `docs/` 這一層。`.nojekyll` 讓 GitHub Pages 原樣發佈檔案，不經過 Jekyll 處理。

### 為什麼這支 repo 是公開的

GitHub Pages 的免費方案只能從公開 repo 發佈。所以這裡只放網頁程式，**真實 BOM、配方、品項數量與 EMS 報表絕不進來**；範例資料留在你電腦上，從網頁上傳。

### 兩條硬規則

- **所有 API 呼叫都經過 `app.js` 的 `api()`。** 網址檢查、帶金鑰、錯誤訊息都在這一個地方，之後的畫面不各自寫 `fetch`。
- **畫面一律用 `textContent` 顯示資料，不用 `innerHTML`。** 品名、備註這些使用者輸入的文字，就算夾帶 HTML 也只會被當成文字，不會被執行。

### 金鑰不存檔

管理員金鑰只放在分頁的記憶體裡，關掉分頁就消失，不寫進 localStorage 或 cookie。後端網址不是機密，會記在瀏覽器裡，下次打開不用重填。

### 內容安全政策（CSP）

`index.html` 的 `<meta http-equiv="Content-Security-Policy">` 只允許載入同網站的 script 與樣式，連線只准 `https:` 與本機。所以 script 和樣式都放在獨立檔案，HTML 裡沒有內嵌 script 或 `style=` 屬性。GitHub Pages 不能設定回應標頭，所以用 `<meta>` 寫。

### 後端網址的限制

`app.js` 只接受 `https://` 的後端網址；本機測試例外，可以用 `http://localhost` 或 `http://127.0.0.1`。

### 檔案結構

| 路徑 | 負責 |
|---|---|
| `index.html` | 頁面結構與 CSP |
| `app.js` | API 呼叫與畫面更新 |
| `style.css` | 樣式 |
| `.nojekyll` | 讓 GitHub Pages 原樣發佈 |

### 已知限制

- 只有連線測試頁，還沒有登入與正式工作畫面（區塊 0B 之後）。
- 每次打開都要重新貼管理員金鑰（刻意的，見上）。
- Render 免費方案閒置後第一次連線可能要等約 1 分鐘。

---

# 架設 SOP / Setup Guide

## Part A. 本機開網頁

### 1. 需要的工具

Python（只用它內建的小型網頁伺服器）。後端的虛擬環境裡就有。

### 2. 起站

在這個資料夾執行：

```powershell
py -m http.server 8000 --bind 127.0.0.1
```

瀏覽器打開 `http://localhost:8000`。★ 不要直接雙擊 `index.html`：用 `file://` 打開的網頁會被後端的跨網域規則擋下。

### 3. 接後端

- 接本機後端：後端網址填 `http://localhost:5000`，後端 `.env` 的 `ALLOWED_ORIGIN` 要是 `http://localhost:8000`。
- 接雲端後端：後端網址填 `https://gfed-mrp.onrender.com`。雲端後端只准 GitHub Pages 的網域呼叫，本機網頁會被擋；要測雲端就用 Part B 的網址。

## Part B. 發佈到 GitHub Pages

1. 這支 repo 要是 **Public**：**Settings → General → Danger Zone → Change visibility**。
2. **Settings → Pages**：Source 選 **Deploy from a branch**，Branch 選 `main`、資料夾選 **`/ (root)`**，按 **Save**。
3. 等一兩分鐘，網址是 `https://pmclin-coder.github.io/GFED_MRP-web/`。
4. 之後 push 到 `main` 就會自動重新發佈。

## Part C. 設定總覽

這支 repo 沒有環境變數。跟後端相接的設定只有一個，填在後端：

| 填在哪裡 | 值 |
|---|---|
| 後端 Render 的 `ALLOWED_ORIGIN` | `https://pmclin-coder.github.io`（網域就好，不含 `/GFED_MRP-web`） |

---

# English

## GFED_MRP-web — Frontend

The web page of the GFED Production Hub: plain HTML, CSS and JavaScript, published by GitHub Pages. Right now it is **the block 0A connection test page**. This document has two independent parts; read the one you need:

- **[Project Report](#project-report)**: how the page is built and which security rules are deliberate
- **[Setup Guide](#setup-guide)**: serving the page locally and publishing to GitHub Pages

The two parts are deliberately separate; the report is background, the guide is a manual.

---

## Project Report

### What This Is

The block 0A page is a single page that proves the path "web page → Render → database" works:

1. Enter the backend URL and test the service and the database
2. Enter the admin token
3. Upload the sample data file (items + BOMs)
4. Query how much material and packaging N units of a product need

The real working screens arrive block by block from 0B on.

### System Architecture

This repo is a submodule of the meta repo `GFED_MRP`:

```
GFED_MRP/                  meta repo (submodule wrapper, never deployed)
├─ GFED_MRP-backend/       Flask API, deployed to Render
└─ GFED_MRP-web/           ← this repo: web page, published by GitHub Pages
```

```
Browser opens https://pmclin-coder.github.io/GFED_MRP-web/
  └─ app.js calls the API ──→ https://gfed-mrp.onrender.com (GFED_MRP-backend)
```

### The Repo Root Is the Website

`index.html` at the repo root is the home page; GitHub Pages publishes the root directly, with no build step and no `docs/` layer. `.nojekyll` makes GitHub Pages publish the files as they are, without Jekyll.

### Why This Repo Is Public

GitHub Pages on the free plan publishes only from public repos. So this repo holds page code only — **real BOMs, recipes, item quantities and EMS reports never go in**; sample data stays on your computer and is uploaded through the page.

### Two Hard Rules

- **Every API call goes through `api()` in `app.js`.** URL checks, the token and error messages all live in that one place; later screens do not write their own `fetch`.
- **Data is always shown with `textContent`, never `innerHTML`.** Item names, notes and other user-typed text are shown as text even if they contain HTML; nothing in them runs.

### The Token Is Never Stored

The admin token lives only in the tab's memory and is gone when the tab closes; it is never written to localStorage or a cookie. The backend URL is not a secret and is remembered by the browser so it need not be retyped.

### Content Security Policy (CSP)

The `<meta http-equiv="Content-Security-Policy">` in `index.html` allows scripts and styles from this site only, and connections only to `https:` and the local machine. That is why scripts and styles are separate files and the HTML has no inline script or `style=` attributes. GitHub Pages cannot set response headers, so the policy is written as a `<meta>`.

### Backend URL Restrictions

`app.js` accepts only `https://` backend URLs, except for local testing at `http://localhost` or `http://127.0.0.1`.

### File Structure

| Path | Responsibility |
|---|---|
| `index.html` | Page structure and CSP |
| `app.js` | API calls and screen updates |
| `style.css` | Styles |
| `.nojekyll` | Makes GitHub Pages publish files as they are |

### Known Limitations

- Only the connection test page; no sign-in or working screens yet (from block 0B on).
- The admin token must be pasted every time the page opens (deliberate, see above).
- Render's free plan sleeps when idle; the first call may take about a minute.

---

# Setup Guide

## Part A. Local Development

### 1. Tools You Need

Python (only for its small built-in web server). The backend's virtual environment has it.

### 2. Serve the Site

In this folder run:

```powershell
py -m http.server 8000 --bind 127.0.0.1
```

Open `http://localhost:8000`. ★ Do not double-click `index.html`: a page opened from `file://` is blocked by the backend's cross-origin rule.

### 3. Connect to the Backend

- Local backend: enter `http://localhost:5000`; the backend's `.env` must have `ALLOWED_ORIGIN` set to `http://localhost:8000`.
- Cloud backend: enter `https://gfed-mrp.onrender.com`. The cloud backend only accepts the GitHub Pages origin, so a local page is blocked; to test the cloud, use the URL from Part B.

## Part B. Publish to GitHub Pages

1. This repo must be **Public**: **Settings → General → Danger Zone → Change visibility**.
2. **Settings → Pages**: Source **Deploy from a branch**, branch `main`, folder **`/ (root)`**, then **Save**.
3. After a minute or two the page is at `https://pmclin-coder.github.io/GFED_MRP-web/`.
4. From then on, every push to `main` republishes it.

## Part C. Settings

This repo has no environment variables. The one setting that ties it to the backend lives on the backend:

| Where | Value |
|---|---|
| The backend's `ALLOWED_ORIGIN` on Render | `https://pmclin-coder.github.io` (origin only, without `/GFED_MRP-web`) |
