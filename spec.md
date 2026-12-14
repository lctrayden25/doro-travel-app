# Dora（暫定名稱）— 旅遊真實移動成本與時間試算器

> **品牌命名備選：** `Dora`（點對點出發）、`Doro`（Door + Go / 日文「道路」）、`DoorGo`、`Klyp`

---

## 一、 專案目標與商業定位（Product Vision）

### 1. 核心痛點與切入點

許多旅客規劃自由行時只看 Google Maps 的純車程，卻忽略了現實中的「隱形摩擦力」：

- **真實時間成本：** 平均候車時間、櫃檯排隊換票時間、車站內拖大件行李步行與上下樓梯轉乘的額外耗時。
- **多人分攤臨界點：** 單人搭電車最便宜，但當「3–4 人同行 + 多件大行李」時，預約機場接送包車的每人平均成本往往比搭機場快線（如 N'EX、Skyliner）更低且門到門直達。
- **周遊券回本試算：** 協助旅客精準計算跨城交通 Pass 是否划算。

### 2. 為什麼這是一個好切入點？

- **低競爭、常青長尾流量：** 純文字旅遊攻略極多，但具備「互動參數試算（人數/行李）」並為每組起訖點產生獨立程式化 SEO（pSEO）頁面的工具型網站極少。
- **高意圖變現（Monetization）：**
  - **展示型廣告：** Google AdSense（常青搜尋流量）。
  - **高轉換聯盟行銷（Affiliate）：** 在試算結果旁依據使用者的選擇，精準推薦 Klook / KKday 交通票券、機場接送包車、eSIM 網路方案與行李寄送服務。

---

## 二、 技術架構與資料流（Architecture）

採用 **「Google Sheets 維護資料 + Build-time 靜態 JSON 化 + Next.js pSEO 靜態生成」** 架構，確保零維運成本、極致頁面載入速度與最佳搜尋引擎收錄表現。

- **全端框架：** Next.js (App Router, SSG / ISR)
- **樣式與 UI：** Tailwind CSS + shadcn/ui
- **資料庫 / CMS：** Google Sheets（透過公開 CSV 連結同步轉為靜態 JSON）
- **託管部署：** Vercel 或 Cloudflare Pages

### 專案目錄結構（無 `src/` 扁平化架構）

```text
Dora-Travel-App/
├── app/                            # Next.js App Router 頁面
│   ├── layout.tsx                  # 全站共用版型（Navbar, Footer）
│   ├── page.tsx                    # 首頁（熱門路線入口、快速搜尋器）
│   ├── sitemap.ts                  # 動態生成所有 pSEO 路線的 sitemap.xml
│   └── [country]/
│       └── [city]/
│           └── [routeSlug]/        # 動態路由，例如：/jp/tokyo/narita-to-shinjuku
│               └── page.tsx        # pSEO 落地頁（含 generateStaticParams 與 SEO Meta）
├── components/
│   ├── calculator/
│   │   ├── TransportCalculator.tsx # Client Component：人數/行李調整與即時排序引擎
│   │   └── RouteOptionCard.tsx     # 單一交通方式對比卡片（含標籤與聯盟 CTA）
│   └── seo/
│       └── RouteFaqSchema.tsx      # 自動生成 Google FAQPage JSON-LD 結構化資料
├── data/
│   └── routes.json                 # 同步腳本自動生成的結構化路線資料
├── lib/
│   ├── calculator-engine.ts        # 純函數計算引擎（總耗時、總價、包車黃金交叉點判定）
│   └── data-loader.ts              # 讀取 routes.json 並依起訖點分組的工具函數
├── scripts/
│   └── sync-sheets.mjs             # Google Sheets CSV 自動抓取與型別轉換腳本
├── types/
│   └── transport.ts                # TypeScript 介面定義
├── .env.local                      # 存放 GOOGLE_SHEET_ROUTES_CSV_URL
├── package.json
└── tsconfig.json
```
