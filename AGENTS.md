# Cross-PC Project Workflow

- Set up OpenCode independently on each PC and clone this same GitHub repository on both machines.
- GitHub is the single source of truth for source code, project data, documentation, configuration, and important AI instructions.
- Keep important project context in version-controlled files, including this `AGENTS.md`; do not rely on local OpenCode chat or session history.
- Before working on either PC, run `git pull` to get the latest shared state.
- When work is complete, commit the intended files and run `git push` so the other PC can pick up the changes.
- Do not overwrite, revert, or discard work that originated on the other PC without approval.

## Google Drive Attachment Scope

Rick’s automatic attachment-archiving routine applies only in **bau / Google Drive (Document Uploader)**. In table-tennis chats, a file upload does not trigger Drive access or archiving. Use Drive only when Rick explicitly requests a Drive task here.

## Agent Self-Rule

At the end of every conversation (or at natural stopping points), the agent MUST:
1. Update the "Session Context" section of this file with key decisions, new rules, and current status
2. Commit this file so the other PC can pick up the context
3. Commit the updated `AGENTS.md` and `git push` it (SSH is configured on PC 1)

---

# Project: Little Kings Table Tennis

## Purpose

Static bilingual (Japanese/English) website for a table tennis club in Kanagawa, Japan. Provides club statistics, player profiles, training match results, session replay, and a player profile supplement survey.

## Architecture

```
GitHub Pages (static hosting)
├── index.html          → Main page (leaderboards, calendar, charts, sessions, players)
├── player.html?id=     → Individual player profile page
├── admin.html          → Admin CRUD tool (both branches)
├── data-client.js      → Public data API client
└── worker/             → Secure admin/API layer for Upstash Redis
```

**Data flow**: Upstash Redis → Worker API → static site reads approved data

**Admin flow**: admin.js → Worker validation → pending change → approver review → Upstash Redis

## Technology Stack

- **Frontend**: Vanilla JavaScript (no framework, no build tools)
- **Charts**: Chart.js 4.4.8 with custom `valueLabels` plugin
- **Fonts**: Barlow Condensed + Noto Sans JP (Google Fonts)
- **Hosting**: GitHub Pages (production from `main`, UAT from `uat`)
- **Backend**: Cloudflare Worker for API, authentication, validation, and approval
- **Data source**: Upstash Redis with `uat:*` and `prod:*` namespaces
- **CI/CD**: GitHub Actions pages deployment on push

## Branches

- `main` → Production (deployed to `/`)
- `uat` → UAT/Testing (deployed to `/uat/`) — contains admin tool + data/ source files

### MANDATORY Workflow: UAT First, Prod Only With Approval

**All changes go to the `uat` branch first. Never edit `main` directly.**

1. Branch from / switch to `uat`, make the change, commit, and push to `uat`
2. Let the UAT site deploy and test the change there (check `gh run list --branch uat`)
3. Report results and **wait for the user to explicitly confirm**
4. Only then promote to `main` (`git checkout uat && git merge uat`-style fast-forward, or `git push origin uat:main`) and push

Pushing to `main` without the user's explicit confirmation is a rule violation — even if the UAT test looked clean. The single exception is docs-only commits that change no site behavior (e.g. `AGENTS.md`, `.opencode/` config), which may go straight to `main` AND `uat` together so the branches stay in sync.

## Key Files

### Core (both branches)
| File | Purpose |
|------|---------|
| `app.js` (78KB) | Main page logic: leaderboards, session calendar, charts, player grid, match cards |
| `player.js` (88KB) | Player profile: stats, charts, opponent analysis, match archive |
| `insights.html` / `insights.js` | Training Insights workspace: session review, player growth, and tournament readiness |
| `styles.css` (107KB) | All styles for the entire site |
| `access-gate.js` | Password gate with 7-day localStorage TTL, bilingual (JA/EN) |
| `category-colors.js` | Color mapping for player categories (小学生/中学生/高校生/一般) |
| `Code.gs` | Google Apps Script backend: doGet (publicData), doPost (CRUD) |

### Admin/API
| File | Purpose |
|------|---------|
| `admin.js` | Admin CRUD and approval UI |
| `admin.html` | Admin tool page on both branches |
| `data-client.js` | Public and authenticated API client |
| `lookups.js` | Normalized bilingual lookup metadata |
| `worker/` | Secure Worker API implementation |

### Data files and records
| File | Content |
|------|---------|
| Upstash `*:players` | Approved player records |
| Upstash `*:matches` | Approved training match records |
| Upstash `*:clubs` | Approved club records |
| Upstash `*:pending-changes` | Pending and reviewed admin changes |

## Bilingual System

All user-visible text exists in `words.en` and `words.ja` objects inside `app.js` and `player.js`. The `language` variable (from localStorage `lk-language`, default `ja`) controls which set is used. The `t(key)` function returns the translated string.

**When adding new text**: ALWAYS add the key to BOTH `words.en` and `words.ja`.

## Player Profile Dossier Labels

The player profile page (`player.js`) uses bilingual labels for profile fields:
- `'性別 / Gender'` → maps to `['Gender','性別']`
- `'選手カテゴリ / Player Category'` → maps to `['Player Category','選手カテゴリ']`
- etc.

Values are also bilingual: `'女性 / Female'` → `['Female','女性']`, etc.

## Data Schema

### Player object (from Upstash API)
```json
{
  "playerId": "LK-0001",
  "displayName": "三田村",
  "englishName": "Mitamura",
  "gender": "Male|Female",
  "schoolLevel": "小学生|中学生|高校生|一般",
  "playingHand": "右|左",
  "grip": "シェークハンド / Shakehand|ペンホルダー / Penhold",
  "playingStyle": "ドライブ攻撃型 / Topspin attacker|...",
  "blade": "",
  "forehandRubber": "Butterfly ディグニクス09C / Dignics 09C",
  "backhandRubber": "Butterfly ディグニクス05 / Dignics 05",
  "forehandRubberType": "裏ソフト|表ソフト|粒高|アンチ",
  "backhandRubberType": "裏ソフト|表ソフト|粒高|アンチ",
  "rating": "",
  "status": "Active|Inactive"
}
```

### Match object (from Upstash API)
```json
{
  "matchId": "LKM-20260910-001",
  "matchDate": "2026-09-10",
  "event": "Little Kings Club Matches",
  "division": "Open",
  "format": "Singles",
  "player1Id": "LK-0064",
  "player1Name": "選手名",
  "player1Sets": 3,
  "player2Id": "LK-0081",
  "player2Name": "選手名",
  "player2Sets": 0,
  "winnerId": "LK-0064",
  "winnerName": "選手名",
  "score": "3-0",
  "resultStatus": "Completed|Incomplete|Void|Transcribed - review"
}
```

## Important Business Rules

- **Active players only**: public API filters `status === 'Active'`
- **Match completion**: `isComplete()` = `player1Sets >= 3 || player2Sets >= 3`
- **Training matches only**: filtered by `eventType()` checking for "club|training|練習" in event/division
- **Minimum matches for ranking**: `gameDays * matchesPerDay` (typically 2 per day)
- **Category precedence**: 小学生 → 中学生 → 高校生 → 一般 → 未設定
- **Image fallback**: `img/{playerId}.jpg` → on error → `img/NoProfilePic.jpg`
- **Password gate**: site/admin sessions issued by the Worker; no privileged token is exposed to browsers

## Git Safety

### Safe to auto-run
- `git status`, `git diff`, `git log`, `git branch`, `git show`, `git pull`

### Requires confirmation
- **ANY push to `main`** — changes must land on `uat`, be tested, then be approved by the user before promoting to production (see "MANDATORY Workflow: UAT First" under Branches). Ask every time; do not treat prior approval as standing approval.
- `git rebase`, `git revert`, force-writing history, or committing files not touched as part of the task — ask first

### Requires no confirmation
- Commit + push to `uat` — SSH is configured and the user has authorized this (2026-10-02)
- Docs-only commits that change no site behavior (may be pushed to both branches together)

### Never auto-run
- `git push --force`
- `git reset --hard`
- `git branch -D`
- Any destructive git operation

## Development Conventions

- No build step: edit files directly, commit, push
- All styles in single `styles.css` — no CSS preprocessor
- No TypeScript, no JSX — plain ES6+ JavaScript
- Chart instances stored in `charts[]` array, destroyed before re-render
- HTML generated via template literals (innerHTML) — be careful of XSS
- No unit tests — review is manual
- Profile images: `img/{playerId}.jpg` (150-280KB each), originals in `img/original/`

## Legacy Migration Files

- Google Apps Script, survey pages, repository JSON snapshots, and refresh workflows are temporary rollback/migration sources.
- Delete them only after Worker deployment, Upstash migration, and manual UAT verification succeed.

## Known Issues

- `Code.gs` `submitEquipmentSurvey_` validates rubber types as `['裏ソフト','表ソフト','粒高','アンチ']` but the survey form also offers `一枚 / OX pips` — OX submissions would be rejected server-side
- `admin.js` is client-side only — data must be manually exported and committed
- No error boundaries — a single JS error can break the entire page render

---

## Session Context

### Public International Little Kings Website (2026-12-28) — DIRECTOR PREVIEW
- Rick asked for a standalone international site and then a clickable prototype for the Little Kings representative to review. The prototype lives at `international/index.html` and is English-first with a Japanese view (`?lang=ja`), a visible director-preview label, and a review checklist. Share only the unlisted `/uat/international/` link for review; it is not linked from club navigation and carries `noindex`. Production publication and opening bookings need separate approval.
- Proposed English-first public site with a Japanese option and two homepage paths: “Train as a Player” and “Plan a Team Visit.” Include coaching and training methods, approved player/team stories, verified achievements, the regular schedule and upcoming camps, Japan travel logistics, and an enquiry flow for players, parents, coaches, and club organizers. Initial idea is enquiry-first rather than instant booking.
- Rick confirmed: any age may participate; players should compete in a local league or tournament; junior accompaniment depends on age. Coaching assignments, dates, times, fees, and language support can remain TBD. Enquiries will go to an official email or the new Little Kings International Instagram once the address and handle are confirmed. The prototype builds and copies a message draft in the browser and sends or stores nothing.
- The prototype uses the official crest, a table illustration, and descriptions of three named coaches, with no implication they are assigned to international visits. Junior profiles remain editorial placeholders. No real player photos, member data, or private notebook content; no connection to the club API, analytics, or live enrolment.
- Rick asked to lead with the club's current programme: Sunday–Thursday plus Saturday, 18:30–21:30 JST, at 海老名中学校 (Ebina) and 睦合東中学校 (Atsugi). The days are not mapped to schools; confirm venue and access with the club. Thursday/Sunday internal training matches are assigned by the coach across junior and adult levels; doubles and team matches may be added for tournament preparation or a training objective.
- Start international visits with prearranged joint training for individuals or teams on Thursdays and Sundays. List one-to-one clinics as a follow-on, subject to coach availability. Remove camps and other visitor options for now, including from the enquiry form; omit fictional match figures so the preview leads with confirmed activity. The previous bilingual preview was verified in UAT at `24e16f7`; the programme update is UAT first.
- The bilingual preview now highlights club representative/head coach Muneaki Mitamura (三田村宗明) and the club’s men’s general division record at the All Japan Club Table Tennis Championships. Butterfly and JTTA support his national results; the publisher verifies his 2024 beginner’s book and coaching role. List the Hachioji, Kobe and Iwata clinic notices as examples distinct from international availability. Butterfly documents the six-title club streak across the A and B teams, and JTTA confirms the 2024 B, 2025 A and 2026 B wins. Keep Masters, club championships and general All Japan individual events distinct, and cite confirmation on the page.
- Inspected Rick’s original Kobe clinic PDF and verified it matches the organizer’s published PDF byte for byte. The preview links to the organizer; the original was not added to the repo. The bilingual preview update is live on UAT at `fae7fc0` (Actions `52233156068`), with Chromium and WebKit checks of the published profile, results, clinics and enquiry flow.
- The follow-up adds the full six-edition sequence: 2019 men’s general Division 1 and 2022–2026 men’s general. JTTA documents the 2020 and 2021 cancellations and Mitamura’s 2023 men’s MVP; the earlier and later editions now each have a source link. No Drive access is needed for the website work.
- Rick requested marketing and visual recommendations only before changing the site. Proposed sequence: lead with a real match-day image and a clear visitor promise, immediately show national titles and Mitamura’s credentials, show what happens at a coach-arranged session, present individual/team visit paths, then detailed profiles/results, practical logistics and enquiry. Use approved real club media; keep coach assignments and visitor arrangements conditional. This is a proposal, not an approved redesign.
- For the homepage proposal, Rick confirmed an adult men’s competition team and a junior programme for boys and girls. Juniors are the core group every Thursday/Sunday match night; different adult team players join and support them depending on attendance. JTTA published boys’ and girls’ All Japan Club Championship results for Little Kings Kanagawa in 2023 and 2024 (`jtta.or.jp/tour/11836`, `/tour/24749`); the 2025 boys’ result is also verified (`/tour/30174`). The 2026 All Japan Hopes individual event lists a Little Kings Kanagawa entrant and group winner (`jtta.or.jp/tournament/league?cd=10053`, boys’ group 9). Butterfly lists a Little Kings junior girls’ singles entrant at the 2021 All Japan Championships (`takurepo/tournament/detail/016227.html`).
- Nationwide open results: Tokyo Open verifies adult and junior participation (Butterfly `takurepo/tournament/detail/027956.html`; Tokyo federation 2024 Hopes/Cubs results and 2026 boys’ cadet draw). Aichi federation’s January 2026 Goto Cup results verify Little Kings Kanagawa junior singles in boys’ Cadet/Hopes and girls’ Hopes. Waseda’s 2017 Osaka International report documents a Little Kings player in men’s singles; recent Kanagawa junior Osaka participation still needs a source. Keep the Kanagawa club affiliation and confirmed prefectural selection distinct; do not count Little Kings Okinawa or imply that the entire club represented Kanagawa at every open. Research and proposed copy only.
- Public visual references: the club’s Japanese website has a wide Ebina practice photo (`img/5.jpg`), a junior lineup (`img/b.jpg`), and adult men’s 2025 champions (`img/9999.jpg`). Butterfly’s Mitamura player profile has a strong close-up action photo; TownNews’s 2024 Masters article (`0402/2024/12/25/765966.html`) shows him practising in a gym. JTTA and Butterfly have championship photos in their event reports. No confirmed close-up of an adult team player working with a junior at a regular Thursday/Sunday match night was found. These images are references; confirm reuse rights and junior consent before adding to the international site.
- Rick approved the English-only UAT restructure and use of reference photos for director review. English leads with Mitamura in action and championship/head-coach credentials, then introduces the adult men and junior boys/girls, explains match nights and visitor options, and puts detailed records and logistics below. Three locally served WebP references are credited on-page (Butterfly action photo, club champions, wide Ebina practice); recheck publication permission before launch. Do not adapt Japanese until Rick finalizes English.
- English redesign `d8a6a94` passed UAT Actions `52258155655` (86 browser tests, 24 live smoke checks). Deployed Chromium and WebKit checks verified English across six widths and confirmed that the Japanese DOM and rendered pixels match the previous version across four widths.
- Rick asked about using match-night statistics. Calculated read-only production aggregates and shared them in chat for review. Suggested a static summary under English Match Night: defined date range, recorded Thursday/Sunday singles, distinct match participants per recorded night, and share of completed matches that ended 3–2. Exclude same-player rows; use the club’s three-games-to-win completion rule. Match participants are not attendance; current profile categories cannot establish historical junior–adult shares. No figures were added to published files and no database writes were made.
- Rick then approved adding the statistics to the English director preview. The static Match Night scorecard shows 2,236 recorded singles across 48 nights, about one in five completed matches ending 3–2, and the typical Thursday/Sunday match and participant counts for 17 May–8 Nov 2026. Keep the date range and methodology on-page; no live database connection, player-specific figures, or Japanese changes.
- English-only follow-up: requested reporting window is June 1–December 31, 2026. The interim scorecard stops at the last elapsed recorded date (November 8); the database also contains later-dated rows through December 24, so refresh and verify after year-end. Participation charts use one player per recorded night, profile categories, and an unrecorded share. Reworked the All Japan and major-open presentation; Yuka Aoki and Koki Machida are alumni candidates clearly marked TBC. English uses an unnamed Ebina school gymnasium with rail/walking estimates; exact venue instructions come after visit confirmation. Keep evidence links and PDFs in `.github/INTERNATIONAL-DIRECTOR-REFERENCES.md`, excluded from Pages, and leave Japanese intact until English is finalized.
- English director preview follow-up: all six national title cards are visible, including the 2024 A/B final and 2025 A/B double podium. JTTA confirms Ryu Hiruta and Yuka Aoki as Japan Girls’ Hopes national team coaches. Rick confirmed that Mitamura and Hiruta teach in English and that players include English-speaking international-school juniors and men’s team members working at global companies; visitor coaching assignments still depend on availability. Added the confirmed three-hour Match Night routine with two hours of match play, and simplified estimated train times to 60 minutes from Tokyo Station and 25 from Yokohama. Read-only totals now run through the latest recorded night, 24 December (2,643 singles, 55 nights); recheck after year-end. The participation pies label missing shares split evenly as estimates and retain the raw totals in the source Markdown.
- Rick refined the English visitor copy to include Japanese-speaking juniors from local schools, bilingual men’s and women’s team players, and prior international joint-training visitors (youth national teams and players, semi-pro table tennis players and world top-30 racketlon players). Individuals and teams can request Thursday, Sunday or both. The suggested plan is Thursday joint training, a Friday or Saturday private clinic based on coaching observations and player goals (subject to availability), then Sunday joint training. The schedule is a recommendation for arranged visits; the enquiry remains a draft.
- English director preview: use a horizontal 18:30–21:30 JST Match Night timeline with the six time slots and the 19:10–21:10 match block. Complete Mitamura’s profile, openly displayed career results, featured videos, book and clinics before “More Little Kings coaches.” Show his official Butterfly Contracted Players & Teams profile and the publisher’s credited book cover, and load the two requested YouTube players only on demand, with autoplay off. Mitamura links, full lesson series and source notes are in `.github/INTERNATIONAL-DIRECTOR-REFERENCES.md`. Confirm cover reuse and publication settings before public launch; no Japanese or production change.
- Rick asked to split the English competition record and major opens into Adult and Junior sections. Keep adult club titles and Sugimoto’s 2025 Shiga and 2026 Aomori National Sports Festival appearances together. Shiga’s official scorecard records one win in two matches; Aomori’s roster lists him as a reserve and the scorecards confirm he played in all three group ties. Juniors cover Kanagawa Boys’ and Girls’ Select, national club teams and national individual entries. Tokyo Open has verified adult and junior entries; the January Goto Cup is in the Junior group. Osaka’s 2017 appearance stays as a historical source only.
- The [competition source register](.github/INTERNATIONAL-DIRECTOR-REFERENCES.md) distinguishes selection for a prefectural team, Little Kings club representatives, and singles/doubles entries, and separates upcoming 2027 entries. Shiga’s official scorecard confirms 杉本和也 played twice and earned Kanagawa’s only point. Use the 2026 Boys’ Hopes division `1895`, group 9. The public repository register links to official PDFs and omits junior names; the named editorial copy was provided separately. Preserve the Japanese preview and get separate approval for public launch.
- 29 December English director preview: show 24.2 distinct recorded singles participants per match night (1,330 player-nights ÷ 55 nights), the usual 10–12-table match setup confirmed by Rick, and raw player-night counts alongside the existing estimated percentages. The reporting snapshot still ends 24 December; refresh after year-end. Use the exact attached Mitamura trophy portrait from JTTA’s higher-resolution 2025 All Japan Masters original, credited on-page. The two official video thumbnails load locally; players still load only on click, with autoplay off. Static English SEO/share tags and a 1200 × 630 thumbnail use UAT URLs and keep `noindex,nofollow`; confirm media rights and update URLs/indexing only with public launch approval.
- Treat the public site and member portal as separate. For public Match-Day Insights, publish approved club-level summaries with date ranges, sample sizes, and definitions. Do not expose member endpoints, private notebooks, youth practice times/locations outside approved public details, raw match records, persistent player aliases, or small groups that could identify players. Seek club consent and parent/guardian consent as applicable for identifiable junior profiles, images, and stories.
- Before public launch, confirm accompaniment age rules, English coaching/support, private lesson details, publicly shareable times and venues, prices, events, authorized media and achievements, contact details, and who handles enquiries. Policies/logistics from a specific existing camp page are not general offers.

### Year-End Training Camp Materials (2026-12-24)
- Archived the supplied camp materials in the family Drive. The September timetable is a separate reference and does not establish the December camp schedule. No website, club dataset, or calendar changes were requested.
- The standalone camp guide is `camp/2026/index.html` (Japanese-first) and `camp/2026/en.html` (English-first). Rick approved deploying the two pages to UAT and production with embedded maps for both 7-Eleven Zama and Goka Training Center, and bedtime labeled `就寝` (English: `Bedtime`). Both include in-page language switching, localized sharing metadata, venue photos and direct directions links. Keep the pages out of club navigation and use environment-specific canonical, alternate and social URLs.
- The review draft now includes the camp staff listed in the notice and asks players to bring indoor table tennis shoes. Pending logistics are shown alongside the relevant schedule entries instead of in a separate section.
- Added short profiles for three coaches using the supplied biographies, with the other two coaches retained as listed in the notice.
- Embedded the supplied coach portraits in the local draft and archived the original JPEGs in the existing family Drive trip folder. The schedule explicitly lists outbound and return transit.
- The guide includes a desktop table of contents and mobile shortcuts. All nine embedded images were resized and encoded as WebP; tested the guide at phone, tablet, and desktop widths.
- Latest itinerary edit is UAT-first: Day 1 arrival at 08:30 and briefing at 09:00; dinner at 19:00 on Days 1–2. Days 2–3 start with a 06:00 wake-up and 06:15 briefing/run/exercise; Day 2 practices until 11:30 and has lunch at 12:15. Day 3 keeps checkout, practices 09:00–12:00, and eats bento before leaving. Bring ¥1,000 cash for the bento and hand it to 三田村（麻）. Pickup is around 15:00 at 7-Eleven Zama. The revised table tennis practice total is 17 hours. Production requires separate approval for this itinerary.
- The camp guide has a bilingual Print / Save as PDF button. The selected language prints in two A4 portrait pages in Chromium, with the schedule and pickup details first. Print keeps addresses and directions links and hides web controls, map embeds and photos. This update is UAT-first.
- Both language views show a QR code and the full clickable link to the Japanese-first camp landing page near the title and on page one of the A4 PDF. The QR decoded correctly from both rendered PDFs. When promoting to production, update the two HTML files’ landing URLs and regenerate `camp/2026/camp-qr.png` to match the production landing page.
- Rick approved the itinerary, printing, and QR release for production. UAT `60950fc` (Actions `51697823070`) and production `4ad5f5f` (Actions `51707196572`) both passed live checks in Japanese and English. The production release changed only the two camp HTML pages and the QR image, with production URLs. Both production PDFs remain two A4 pages, and their page-one QR scans to the public landing page.
- Camp analytics is live on production `f8b0d95` (Actions `51714913623`) following approval and UAT `3466894` (Actions `51712893154`). Both language entries use the club homepage's existing Google Analytics measurement ID. The tag initializes on the public production camp directory only; UAT and local previews send no analytics. The standalone guide does not use the club sign-in gate. Verification intercepted test page views before delivery.

### Bandwidth-Only Production Release (2026-12-04) — LIVE
- User explicitly approved production with “go prod.” Production `main` moved from `4f14a13` to `4aac007` with just the tested bandwidth changes from UAT `6946c6f` (UAT Actions `47246978787`). Production Actions `47263978944` passed 79 browser tests and deployment; Pages publication `47264413363` succeeded. Production build info confirms `4aac007`. The older complete-opponent-history change stays in UAT; deployed production preparation files match their previous bytes.
- Existing Worker code enabled production revalidation via the single `MEMBER_DATA_REVALIDATION_PROD=true` flag after Pages published. Worker version `5e6b1aee-716c-4866-a140-32cb2c358c6a` serves both environments. Each passed seven live authorization probes (all protected anonymous/invalid-session requests returned 401 with `no-store`) and browser-verified conditional-request preflight. Read-only production Redis returned 55 bytes when unchanged; no collection bodies were exported.
- All 23 live smoke checks passed using the exact production checkout; the earlier run from UAT had one expected mismatch for UAT-only opponent history. All 20 additional 320 px live gate checks passed across Chromium and WebKit, JA/EN, and five routes. Cold logged-out mobile Home measured about 103 kB; synthetic signed-in Chromium transferred 79 kB in portraits and Home → Player → Home yielded 200/304/304. Real member sign-in and 304 behavior were not exercised. No datasets, notebook bodies, or credentials were changed or synchronized; future promotions need separate approval.

### Bandwidth Improvements (2026-12-04) — LIVE IN UAT
- User asked to fix all three findings below. The five member-gated pages now wait for valid sign-in before loading optional Barlow Condensed, charts where used, and existing analytics where configured. Japanese uses system fonts on these pages. Analytics now counts authenticated views only. The Home bookmark QR is local and lazy-loaded; the 320 px gate still fits with the system font.
- Member cards, match and leaderboard avatars, and shared Head-to-Head use 160 px WebP thumbnails; the profile hero uses an eager 480 px WebP. Other portraits load lazily where rendered in lists. Failed WebP tries the original JPEG, then the matching placeholder. Retain the JPEG source and `profile-images.js` manifest; add both WebP sizes under `img/portraits/{160,480}/` when replacing or adding a portrait (Lanczos/quality 78 for current images).
- The Worker checks membership before revalidation. Unchanged responses return a bodyless 304; read-only Redis Lua returns only the digest on a hit and an atomic snapshot on a miss. The browser keeps only an encrypted, session- and environment-scoped copy of tagged ordinary club data in the current tab, and decrypts it only after an authenticated 304. This also works in WebKit, which did not reliably revalidate cross-origin bearer responses using its native cache. Redis or browser-cache failures fall back to fresh reads. Responses stay `no-store`; Admin, notebook and legacy notebook data are excluded. Production optimization remains off unless `MEMBER_DATA_REVALIDATION_PROD=true` is explicitly authorized.
- UAT frontend `217c2d2` is live (Actions `47242670381`); all 86 browser tests and 24 live UAT smoke checks passed, plus the live gate/API boundary test in WebKit. Cold mobile Home transferred approximately 102 kB live in both languages, with zero third-party requests before sign-in. With fictional member responses, Chromium transferred 79 kB of portrait bodies initially; all 24 player-card portraits deferred until needed in Chromium and WebKit. Scrolling loads 160 px thumbnails and the profile hero is 480 px. A follow-up fixes a 2 px WebKit overflow from the fallback menu font on 320 px Insights/Tournament; all seven lifecycle tests pass in both engines, including the five narrow gates and authenticated 304 reuse with synthetic data.
- Initial Cloudflare Worker `3b3cb5ea-b047-424e-bbd0-592548d6706b` deployed with UAT-only revalidation and preflight. Anonymous/invalid-token conditional reads returned 401 with `no-store`; Admin and notebook routes remained protected. Read-only live Upstash validation saw 1,056,615 bytes stored across the ten UAT collections and a 55-byte Redis response on an unchanged snapshot, with no collection bodies returned. The interactive real-member UAT test timed out waiting for sign-in; ordinary 304 navigation passed against a synthetic Worker/API. The tested UAT baseline for the subsequent bandwidth-only production release was `6946c6f`.

### Production Bandwidth Audit (2026-12-04) — FINDINGS ONLY
- User asked why production visits use substantial bandwidth. Measured production build `4f14a13` in mobile Chromium (390 × 844, 3× DPR). A clean logged-out Home transferred about 812 kB: 467 kB Google Fonts CSS/font files, 184 kB Google Analytics script, 61 kB Chart.js, and about 100 kB from GitHub Pages. An immediate logged-out reload transferred about 1.2 kB. The tested Pages JPEG has a 600-second cache lifetime and returned a bodyless 304 when revalidated with its ETag.
- With synthetic member API responses and live production assets, cold Home transferred 2.95 MB in 14 distinct portrait files (13 player JPEGs and the shared fallback); all 24 player-card images loaded below the fold without scrolling. The sampled card displayed a 1254-pixel original at 38 CSS pixels. Immediate Home revisit reused the image bytes. In-memory encoding of all 27 current JPEGs (5.85 MB) produced 0.17 MB total at 160 px WebP and 0.45 MB total at 320 px WebP (quality 78); no assets were changed.
- Every data-backed member navigation, including warm Home → Player → Home, validates the session and refetches the full club dataset (`cache: 'no-store'` in `data-client.js`, response `no-store` in the Worker). The Worker reads ten ordinary Redis collections on each authenticated fetch in private-notebook mode. Read-only Redis string lengths total 1.46 MB uncompressed, of which 1.22 MB is training matches. This measures stored bytes, not the exact compressed browser response or billed usage. No protected record bodies, credentials, or notebooks were read; the browser used only synthetic auth/data responses.
- Recommended order: responsive, lazy-loaded WebP portraits; auth-checked dataset versioning/conditional reuse for repeat navigation (no shared member cache and no private-notebook caching); reduce first-load fonts and defer charts/optional analytics. GitHub Pages serves the portraits and site assets; Worker/Redis data and third-party assets are separate sources of bandwidth. Diagnosis only, no runtime change or production promotion requested.

### Japanese Reflections in Opponent View (2026-11-13) — CLARIFICATION NEEDED
- User requests the complete Japanese version regardless of interface language, displayed directly when viewing an opponent rather than requiring the separate Private Match Preparation page. Keep notebook access private, owner-authenticated and non-AI; do not inspect or modify real notebooks/data, and use UAT first.
- A match-specific note is explicitly tied to an opponent, but a daily reflection covers the whole day and can mention multiple opponents. Clarification is needed whether to show both match notes and same-day daily notes (clearly labelled as whole-day), match notes only, or daily notes only. The question dialog was interrupted by server restarts; no answer has been received.
- Security consideration: `player.html` currently loads Google Analytics and Chart.js from third parties, while the existing preparation page deliberately loads no third-party scripts. Do not put private note bodies into the current profile DOM without first preventing third-party script access; preserve owner verification, session revocation/clearing and no notebook writes.
- No implementation or runtime/data change has been made for this request. Prior full-history behavior remains in UAT at `2496f91`; production remains unchanged and requires new approval for any promotion.

### Complete Opponent Preparation History (2026-11-09) — LIVE IN UAT
- User reported incomplete past takeaways and missing reflection dates. The previous production release limited checks to 12 dates / 30 cards and displayed at most three 400-character excerpts. This new fix is UAT-first; the earlier production approval does not authorize this change or any notebook/data sync.
- The owner-authenticated page now scans every valid saved date with at most two concurrent day reads, displays full detected language sections, and shows each currently recorded matching meeting even when the desired section or match field is missing. It keeps only selected-opponent match fields after each day response, never attributes daily/coach notes or an orphaned match to an opponent, and lets the owner expand both complete saved match fields or open the notebook date. Translation headings/boundaries may be ambiguous; the full fields provide context. The focus suggestion remains a labelled short excerpt.
- Progress, cancellation, partial-failure warnings, revalidated retry and invalid-date reporting make incomplete scans visible. Rate limits and repeated failures halt new reads; authentication failures (including non-JSON responses) clear results. The feature is still private and non-AI, and does not write notebooks or change/deploy the Worker.
- UAT behavior release **`2496f91`**, Actions **`42578339348`**, passed syntax/JSON, Worker security/private/rich tests, promotion validation, all **84 Chromium browser tests**, deployment and **24 live checks**. The full 84-test browser suite also passed locally in WebKit. All **24 live UAT checks passed without retry**, plus all five deployed opponent-preparation checks passed in WebKit; cache-busted build info confirmed `2496f91`.
- Additional 390 px deployed-source synthetic checks confirmed a failed date is reported then retried without losing other dates, older dates/full sections and a missing-heading field display correctly, language switch and hide work, daily/coach notes are excluded, zero overflow, page errors, external provider requests or real API writes. The induced synthetic HTTP 503 produced an expected console error. A fictional-only mobile screenshot was visually reviewed. No real notebook, account, credential or data was read or changed; no Worker/secret/data/production operation occurred.
- Ask the user to refresh [UAT](https://rickliky.github.io/table-tennis/uat/) and review with their own UAT notebook. UAT and production notebooks are independent, so missing production-only dates will not appear in UAT. Production remains on the previous code and requires fresh explicit approval for this fix. Durable guide: `docs/PRIVATE-REFLECTIONS.md`.

### Opponent Preparation Code-Only Production Promotion (2026-11-09) — LIVE
- User explicitly requested pushing and deploying the tested opponent-preparation **code only** to PROD. Do not copy, synchronize, import, rewrite or inspect UAT/PROD datasets, notebooks, accounts or credentials; do not deploy the shared Worker or change its secrets. This approval is for this release only.
- Before promotion, `origin/main..uat` contained only frontend, tests and documentation. UAT behavior `b00b96f` passed Actions `42570672143` (76 browser tests and 23 live checks); all private documents/responses were synthetic and intercepted. The follow-up test-only change makes opponent-preparation smoke checks choose the correct environment/session key and adds synthetic PROD-vs-UAT session-isolation coverage. No application behavior changes in that follow-up.
- UAT release `4f14a13` / Actions `42572692546` passed 77 browser tests and 23 deployed checks before promotion. Under the user's approval, `main` fast-forwarded from `8eaae02` to **`4f14a13`**; production Actions **`42573346442`** passed the complete verification and deployment. Cache-busted production build confirms `4f14a13`. The full 77-browser-test suite also passed locally in WebKit.
- All **22 separate live production synthetic checks** passed without retry, plus four further WebKit checks in JA/EN at 320/1440 px. A deployed-source synthetic profile → private-preparation → language-switch check confirmed PROD-only notebook session selection, no third-party preparation-page requests and zero overflow. Seven anonymous production ordinary/private/Admin access-boundary probes all returned 401. All notebook/Admin sessions, documents and writes in browser checks were intercepted fictional responses; actual player login and note appearance remain user acceptance.
- **No data was copied, synchronized, imported, migrated or rewritten.** No real notebook/account/credential was read or changed, no Worker deployment, secret or account change, and no AI provider/inference call occurred. UAT and PROD notebooks remain independent. Use the production site for actual notes; any future behavior promotion still requires fresh approval.

### Private Opponent Preparation (2026-11-09) — UAT FIRST
- User asked to connect reflections to Opponent Insight for next-match preparation, clarified that **English Back-Translation** and **Japanese Translation（日本語訳）** are headings inside notes, and chose **private, no AI**. Do not send real notebook content to an external provider or imply generated professional analysis or a guaranteed win.
- The Opponents view links to a separate `opponent-prep.html` without third-party scripts/analytics. It checks the selected player's private notebook session, then locally extracts short source-linked excerpts only from recorded matches against the selected opponent, including incomplete/tournament singles. It highlights a possible focus and general coaching prompts; the named English/Japanese section follows interface language, with no other-language/original fallback. Missing/unrecognized headings and ambiguous formatting can yield incomplete excerpts. Daily and coach notes are not attributed to opponents.
- At most 12 recorded meeting dates and 30 excerpt cards; owner validation before access/language switching, memory-only text, no private-data persistence, sanitized display, cancellation and clearing on background/navigation/cross-tab sign-out. The existing Worker APIs and data remain unchanged. All automated UI examples are intercepted fictional data. UAT and PROD notebooks stay independent; no Worker deployment, real notebook access, external AI, data operation or production promotion is authorized. See `docs/PRIVATE-REFLECTIONS.md` and check the latest UAT Actions run before reporting deployment.

### Incomplete Match Reflections (2026-10-18) — EXISTING BEHAVIOR VERIFIED
- User requested incomplete matches be included in reflections in the same way. Inspection confirmed existing UAT/PROD Worker includes owned incomplete training/tournament singles, and player Write/Read/Admin use the same cards/editors; Jacelyn/Kaitlyn match starters already accept incomplete scores. No runtime change or production promotion is necessary.
- Added synthetic Worker coverage in both environments for owner-second 1–2, tied 1–1 and tournament 0–0 matches: inclusion, no read-only template save, rich save/reload, unchanged scores/results, Admin parity and unrelated-match rejection. Two new browser regressions (both IDs) pass in Chromium and WebKit at 390 px: identical starter/headings/bullets, no open/language-only writes, exact match-only autosave fields, reload/Read and no winner/loser labels or overflow.
- Incomplete stays explicitly bilingual and never claims a winner; completion/ranking rules are unchanged. No real notebook/match/player/account/credential read or write, Redis operation, Worker deployment, dataset sync or production push. Tests and documentation go to UAT only; existing production support needs no rollout. Guide: `docs/PRIVATE-REFLECTIONS.md`. If the user has a missing example, ask for its date/opponent and investigate recorded context without inspecting private writing.

### Daily-First Match Reflection Production Promotion (2026-10-16) — LIVE IN PRODUCTION, CODE ONLY
- User explicitly requested **push only code to PROD, data unchanged**. This authorizes the tested daily-first layout and two-player match starter release only, not any reflection/ordinary dataset sync, real journal save, account/credential operation or unrelated pending setup.
- Clean UAT tip `459241a` / Actions `38835488614` was successful before promotion. Compared production/UAT: frontend/schema-helper/template code, tests and documentation only; no dataset/static lookup, `worker/src` or deployment-workflow changes. The shared rich helper adds a frontend document builder, with existing storage validation unchanged, so **no Worker deployment or secret change** is needed/performed.
- Under this explicit approval, `main` fast-forwarded from `30a22d8` to **`459241a`**. Production Actions **`38836031628`** passed syntax (80 JS/18 JSON), Worker/schema/migration suites, all **65 browser tests** and deployment. Cache-busted production build confirms `459241a`. All **19 live production checks passed without retry**, plus four separate WebKit checks (both IDs × JA/EN, 390 px) passed template no-op/save/reload/Read/Admin/preview and daily-first order. All browser identities/sessions/documents/saves are intercepted synthetic responses; real API probes are anonymous read-only access-boundary checks.
- **No data was copied, synchronized, imported, migrated, converted or rewritten.** No real notebook was read/written, no Upstash write or promotion/migration script ran, and no account/password/session/security setting was changed. Templates are display-only until a player's intentional edit; existing writing/clears remain unchanged. UAT/PROD journals remain independent. Current guide: `docs/PRIVATE-REFLECTIONS.md`; earlier UAT-only entries are historical for this package. Ask users to refresh production; any later promotion still needs fresh confirmation.

### Daily-First Match Days + Match Reflection Templates (2026-10-16) — LIVE IN UAT
- User requested daily reflection **always before** the individual match reflections and a starter for empty match reflections for Jacelyn/LK-0080 and Kaitlyn/LK-0002: `Match: Player A Score A - Score B Player B`, then bold `What I Did Well:` and `Things to Improve:`, each with one empty bullet. Scope is UAT first; the previous production approval covered the importer/mobile-review package only.
- Player Write/Read and fictional preview now consistently render daily before all recorded match cards, not after Thu/Sun cards. Admin daily was already first among reflections; its legacy Activity is moved below matches as in player Read, preserving historical text. No stored field is moved, rewritten or deleted.
- Shared DOM-free `Rich.matchTemplate(player,match)` generates allowlisted rich content from recorded context, owner-first/owner-perspective score, stored English names with display-name/ID fallback. No invented transliteration, score, result or winner; missing context produces no starter. Incomplete scores remain usable without winner claims. Only absent `match.<key>.en` fields for the two IDs seed in Write; existing strings/rich writing, intentionally cleared fields, Japanese/coach fields, orphan notes and future accounts stay untouched. Templates never save on open/focus/language/mode/date; intentional edits use existing guarded autosave. Practice-day and Friday rules remain unchanged. Preview uses only fictional data and demonstrates the second match's starter.
- Restricted-schema/header/fallback/escaping/invalid-context tests pass. Four new synthetic browser tests pass in Chromium and WebKit (both IDs' no-op/template edit/save/Read/reload/clear, weekday order/preview, stored-content/orphan/future-account preservation). Existing paragraph-save regression now verifies exact `Rich.text` plus schema validity: replacing a rich starter can legitimately preserve its terminal bullet rather than produce a plain string. Twelve expanded local JA/EN 320/390/1440 px smoke cases pass with intercepted docs/saves, checking daily-first, actual template text/bullets, saved-field isolation and reload/Read/Admin/preview.
- Release **`b28ea23`** / Actions **`38834383494`** passed syntax (80 JS/18 JSON), Worker/schema/migration suites, **65 browser tests**, deployment and all **19 live checks without retry**. Cache-busted UAT build confirms `b28ea23`; production remains `30a22d8`. Four additional live WebKit cases (both IDs × JA/EN, 390 px) passed the full synthetic notebook/template/save/reload/Read/Admin/preview flow. Live fictional iPhone 13 preview screenshot was visually reviewed; daily-first order, zero overflow and **zero preview API requests** confirmed. All player/Admin docs/saves are intercepted synthetic responses; zero actual notebook/match/player/account/credential read or write, no Worker deployment/Redis mutation or production promotion. Guide: `docs/PRIVATE-REFLECTIONS.md`; request UAT review and fresh PROD approval.

### Training Import + iPhone Review Production Promotion (2026-10-15) — LIVE IN PRODUCTION, CODE ONLY
- User explicitly requested **push the code to production, don't push data**. This authorizes the accumulated tested UAT importer/reference-column/readiness/automatic-source and mobile-review code only; it does not authorize any ordinary/private dataset promotion, real approval/rejection, import, migration, account/credential operation or unrelated setup. The user's preceding instruction to stop pending setup remains in force for anything outside this requested deployment.
- Compared `origin/main..uat`: changes were Admin HTML/JS/CSS, tests and documentation only (the Worker change is `worker/test-security.js`, not runtime code). No `worker/src`, dataset, static lookup or workflow changes; **no Worker deployment or secret change is needed/performed**. Latest UAT `41d1524` / Actions `38676219311` was successful before release.
- Under this request's explicit approval, `main` fast-forwarded from `baacdb0` to **`41d1524`**. Production Actions **`38695768350`** passed syntax (80 JS/18 JSON), Worker/schema/migration suites, all **61 browser tests** and deployment. Cache-busted production build confirms `41d1524`. All **19 live production checks passed without retry**, plus both JA/EN live review checks passed separately in WebKit. Browser Admin/import/notebook sessions, documents and saves are fully intercepted synthetic responses; real API checks are anonymous access-boundary reads only. Zero real import, approval/rejection or journal save.
- **No data was copied, synchronized, imported, migrated or rewritten.** No Upstash write or data-promotion script ran, and no account/password/session/security settings were changed. Existing UAT/PROD data and journals remain independent. Production guide is `docs/TRAINING-MATCH-IMPORT.md`; earlier UAT-only/pending-production headings below are historical and superseded for this package. Use production URLs and refresh iPhone Safari for the new review layout. This approval applies only to this release; future behavior promotions still require fresh confirmation.

### iPhone Review Layout (2026-10-15) — LIVE IN UAT
- User supplied an iPhone screenshot of clipped pending-change cards/tables and approval controls. Reproduced with fully mocked synthetic changes: at 320 px, the review panel extended to ~692 px because intrinsic grid/table widths, nonwrapping values and metadata forced it wider. Do not inspect or approve/reject actual pending records to test this layout.
- Fix constrains the review panel/grid items, wraps long IDs/metadata/values/status messages, and keeps mobile action buttons full-width (44+ px). A shared review-table labeller supplies JA/EN column headers and mobile labels with explicit table/row/cell semantics; phone rows use a full-width field name with labelled Before/After (or Value) beneath, while desktop keeps fixed-layout tables. Applied to all seven shared pending/detail/delete/history/record-editor table sites. No evidence is truncated/deleted, and no approval/publication/role/API behavior changes.
- Five new synthetic regressions pass in Chromium and **WebKit**: Admin/Approver × JA/EN at 320/375/390/430/768/1440 px, pending and history, card/cell/action bounds (not only document scroll width), complete long values, labelled 2/3-column evidence, confirmation cancel, exact batch/individual payloads and long retryable errors with restored buttons. All API writes are intercepted; no actual approval/rejection. Two deployed-source JA/EN read-only review smoke cases added.
- Release **`0a64a37`** / Actions **`38675395074`** passed syntax (80 JS/18 JSON), all Worker/schema/migration suites, **61 browser tests**, deployment and all **19 live checks without retry**. Cache-busted UAT build confirms `0a64a37`; PROD remains `baacdb0`. All five targeted tests also passed separately in WebKit; both live review smoke cases passed on the deployed source in WebKit. Four further live **WebKit iPhone 13 emulations** (Admin/Approver × JA/EN, 390 px) passed bounds/44 px controls with zero overflow, page errors or writes. Local and live synthetic-only review-card/grouped-batch screenshots were visually reviewed. This is Safari-engine emulation, not a physical-iPhone acceptance test.
- No real pending data, notebooks, accounts or credentials were read/modified; no real approval/rejection, Worker/Redis/production operation. Guide: `docs/TRAINING-MATCH-IMPORT.md`. Ask the user to refresh the UAT Manage/Review page in iPhone Safari and verify the new layout; UAT-only until user review and fresh production approval.

### Training Import Automatic Source + Incremental Sessions (2026-10-15) — LIVE IN UAT
- User approved auto-filling Source name and asked whether later batches of matches for the same session reuse its Session ID. Source now defaults to the literal editable `Training matches YYYY-MM-DD` based on the selected date (same saved label in JA/EN); follows valid date changes until manually customized, preserves custom labels, and regenerates an empty label on date change. Uploads retain filename provenance by replacing only the generated/empty source. Required-field, fresh-preview, duplicate, hash and approval safeguards remain unchanged; no Worker runtime change.
- Same-session explanation: reuse exact `LKS-YYYYMMDD` (or the original custom ID); new rows create a different import batch/history and append matches without replacing prior records. Existing nonblank session metadata is preserved. **Approve the earlier batch before submitting the next for the same session**, especially a new session: current Worker `/api/change` deduplicates pending changes by entity/target ID, so a second unapproved batch can move the shared pending session request. This is an existing limitation, not fixed or authorized as a backend redesign here. Added bilingual UI/guide advice; do not claim arbitrary parallel pending-batch approval order is safe.
- All **15 targeted synthetic browser tests** passed, including generated/editable/date-following sources in JA/EN, file/custom-source preservation, two sequential batches using one session and distinct match IDs, original metadata preservation and old-row blocking. Added a real Worker-code test using an in-memory Redis mock: submit/approve two sequential batches, assert one unchanged session, two distinct matches/two histories, preserved original match and untouched PROD store; it passed. Live smoke now checks automatic source with no manual source entry.
- Release **`f28abcf`** / Actions **`38669681829`** passed syntax (77 JS/18 JSON), all Worker/schema/migration suites, **56 browser tests**, deployment and all **17 live checks without retry**. Cache-busted live build confirms `f28abcf`; PROD remains `baacdb0`. Separate deployed-source JA/EN checks at 320/390/1440 px passed automatic-source preview/Submit followed by a second synthetic-approved-session import: same `LKS-20261003`, distinct batch/match IDs, unchanged original source/venue/coach metadata, zero overflow/page errors. All six change requests per case were fully intercepted synthetic responses; **zero real API writes**. Live fictional/synthetic-only 390 px settings screenshot was visually reviewed.
- No real records/private data/credentials read or written, no Worker deployment/Redis mutation/production promotion. Guide: `docs/TRAINING-MATCH-IMPORT.md`. Ask user to refresh/review UAT; use only additional rows with the same session ID after earlier approval. UAT first and fresh PROD approval remain mandatory.

### Training Import Submit Readiness (2026-10-15) — LIVE IN UAT
- Follow-up question about Source name: verified it is a human-readable provenance label saved as import-batch `sourceName`, displayed in Import history and review/audit summaries, and used as session `source` when creating a session or filling a blank source (never overwrites an existing session source). Training Insights displays that session source. It does not resolve players, calculate scores/rankings or determine the batch hash/duplicate identity. Worker currently requires it. Useful for traceability, but manual typing is not essential to match processing; optional/automatic-source behavior would be a separate UAT change, not authorized by this question. No behavior/data change made for the explanation.
- User reported being unable to click Submit reviewed batch after CSV/TSV preview in UAT. Live deployed-source reproduction with fully mocked Admin/data confirmed valid rows displayed `Ready for grouped approval.` while an empty required source silently disabled Submit; filling source afterward still required another preview without explanation. This reproduces a cause, not proof of the exact contents of the user's current input.
- UAT fix marks required settings, adds bilingual source/date help and an accessible submit status with actual blockers. Source/venue/verified-date/note edits re-evaluate readiness immediately without changing the reviewed identity hash. CSV/date/session-ID/default-format edits invalidate review with explicit re-preview guidance and advance the asynchronous preview version so older hashing cannot re-enable submission. Native metadata validity, row errors and approved/pending duplicates still block; partial-attempt resume guidance is preserved.
- Submission locks controls and captures reviewed records, restoring controls/retry on a request failure. Existing import/parser/completion/approval rules remain; no source/date inference or safeguard bypass. Added six synthetic browser regressions (JA/EN missing source and exact submit snapshots, stale edits/invalid settings/date mismatch, delayed-hash race, duplicate/partial resume, in-flight controls/failure retry), plus deployed JA/EN 320/1440 px readiness checks. Disabled buttons are visibly dimmed; ready submit status is green, and required-setting help wraps across the settings grid.
- Behavior release **`8bfbf14`** / Actions **`38595746238`** passed syntax (77 JS/18 JSON), Worker/schema/migration suites, **52 browser tests**, deployment and all **17 live checks without retry**. Cache-busted UAT build confirms `8bfbf14`; PROD remains `baacdb0`. Separate deployed-source JA/EN checks at 320/390/1440 px passed empty-source explanation, immediate source readiness, stale-CSV invalidation/re-preview and actual Submit click with three fully intercepted synthetic changes per case; **zero real API writes, overflow or page errors**. Local and live synthetic-only 390 px screenshots were visually reviewed. Initial ad-hoc JA assertion failed because PowerShell's stdin encoding replaced the expected literal with `?`; rerun using Unicode escapes passed all six cases (CI's file-based JA checks had already passed).
- No real match/session/import/private data or credential was read or modified, and no Worker/Redis/production operation is involved. Guide: `docs/TRAINING-MATCH-IMPORT.md`. Ask the user to refresh UAT, fill Source name and match Session date, and re-preview after changing CSV/session inputs; if still blocked, ask for the displayed reason/input rather than bypassing validation. Production promotion still needs fresh approval.

### Little Kings Markdown Roster Reference (2026-10-14) — READ-ONLY EXPORT
- User requested the full player-information list in chat as Markdown for import/reference, Little Kings only. Read approved **production** `prod:players`, `prod:clubs` and `prod:rubbers` through read-only Redis GETs; filter `clubId === 'CLUB-0001'` and canonical LK IDs. Current result: **89 players, 88 active and 1 inactive** (`LK-0153`, the historical Kaitlyn duplicate).
- Markdown covers all identities/IDs/Japanese and stored Romanized names/notebook aliases/status, recorded gender/category/grade/hand/grip/style, forehand/backhand rubber IDs and types with the approved rubber-name dictionary, and every saved grade-history row. Blade/rating are unrecorded for all 89; missing values are explicitly unrecorded, not inferred. Names/capitalization/history stay exactly as stored; inactive IDs must not be used for new match imports. Club ID is shared `CLUB-0001` / Little Kings.
- Output is supplied in chat only, not committed as a publicly served player-data snapshot or runtime fallback. Internal `_entityType` metadata is not a player-profile field. No external opponents, private notebook bodies/accounts/verifiers/sessions or credentials were read/exported. No database mutation, actual import, application/Worker change or production promotion occurred. The pending training-import UAT update still needs fresh production approval.

### Training Import ID + Reference Columns (2026-10-14) — LIVE IN UAT
- User requested CSV/TSV paste rows with `matchDate,player1,player1Sets,player2,player2Sets,division,matchFormat,player1Name,player2Name`; `player1`/`player2` drive lookup, while the optional `player1Name`/`player2Name` columns are reference-only and must never supply identities or saved snapshots. Scope is UAT first; the preceding PROD approval applied only to the notebook release and is not standing approval for this change.
- Import header aliases no longer treat reference-name columns as player columns, regardless of column order. Canonical player IDs take precedence over aliases; existing explicit name/alias input in `player1`/`player2` and manual unresolved-name mapping remain. Saved names still come from approved player records, never reference columns; missing/unknown player fields stay blocked even if reference names look valid. Reference cells are excluded from validation/mapping/payload/hash/issue exports.
- User example `10/3/2026` is interpreted as **October 3 (M/D/YYYY)**, normalized to `2026-10-03`; ISO dates remain supported. Invalid calendar dates and row/session mismatches stay blocked. Matching single/double quotes around matchFormat are accepted (`'Best of 5'`); the existing allowed formats, completion/duplicate/approval rules remain. Updated bilingual input help, paste example, downloadable template and Admin cache bust. No actual import/Worker/Redis/production change is authorized or performed.
- Five targeted synthetic browser tests passed: exact example submission payload/system snapshots, CSV/TSV column-order/reference/hash invariance, missing/invalid player blocking, invalid dates/scores/formats, legacy names/file upload/quoted CSV references/download/existing-duplicate blocking. Initial `5a5315a` / Actions `38578580478` passed all verification suites, 46 browser tests and 17 live checks. Visual synthetic mobile review then exposed an existing import-grid min-content width issue (document overflow checks alone missed clipped panels). Follow-up adds min-width:0 to the relevant import grid items, wrapping help and a bounded file control, plus actual panel/textarea bounding-box regressions; the preview table retains intentional internal scrolling.
- Final release **`4b5e90e`** / Actions **`38580250951`** passed syntax (77 JS/18 JSON), all Worker/schema/migration suites, **46 browser tests**, deployment and **17 live checks without retry**. Cache-busted UAT build confirms `4b5e90e`; PROD remains `baacdb0`. Live four JA/EN 320/1440 px import checks use entirely intercepted synthetic Admin/data responses, verify ID/reference/hash invariance and actual panel/textarea bounds, and send zero writes. Local/final-live synthetic 390 px input and preview screenshots were visually reviewed; no clipping/overflow/page errors remain. No real records/private writing were read or imported, no Worker/Redis/credential operation occurred. Durable guide: `docs/TRAINING-MATCH-IMPORT.md`. Ask user to review UAT and obtain fresh approval before promoting this import update to PROD.

### Rich Notebook + Templates Production Promotion (2026-10-14) — LIVE IN PRODUCTION, CODE ONLY
- User explicitly requested **push the code to production**, with **no reflection-data push**. This authorizes promoting the accumulated tested UAT code (rich editor, simplified labels/no Activity input, bilingual match cards, dated player-specific templates) and the necessary Worker support. Do not migrate/synchronize/import reflection bodies, accounts, credentials, indexes, sessions or any ordinary dataset; existing PROD writing must stay untouched.
- Release preparation removes the Worker UAT-only guards for restricted rich writes and current opponent identity names. Existing private production enablement/security secrets stay unchanged; ownership, schema/size/revision validation, legacy plain-text reads, plain activity, Admin read-only access and environment-separated keys stay enforced. No bulk conversion occurs: only a player's intentional edit can change its field's format. New synthetic PROD regressions cover rich save/read/Admin, legacy-field preservation, invalid rich rejection, stale revisions, name fallback, role/owner isolation and unchanged UAT documents.
- General deployed smoke now derives the target API environment from the site base URL, allowing the same 13-check suite to verify production as well as UAT. Release **`233294d`** passed UAT Actions **`38505702225`**: syntax/JSON, all Worker/schema/migration suites, **41 browser tests**, deployment and **13 live smoke checks**. Under this request's explicit approval, `main` was fast-forwarded from `c1ea726` to `233294d`; production Actions **`38506115215`** passed the same pre-deploy suites and deployment. Shared Worker version **`c90566ec-cca9-4821-9545-d706177e57a8`** is deployed; no secrets changed.
- Cache-busted production build confirms **`233294d`**. Separate live production validation passed all **13 checks without retry**, including both synthetic account IDs at JA/EN 320/390/1440 px, dated templates/no-op starts, rich paste/autosave/reload/Read/Admin, bilingual names/results, no preview API/persistence, and zero overflow/page errors. Production fictional mobile template screenshot was visually reviewed. Live UAT/PROD ordinary/private/Admin anonymous reads remain 401. Browser saves/documents/sessions were fully intercepted; actual player login/save remains user acceptance, not an operator real-journal test.
- **No reflection data was copied, synchronized, imported, converted or rewritten.** No actual notebook was read/written, no account/password/session reset or private/ordinary data-promotion script ran, and no ordinary dataset changed. UAT/PROD journals remain independent; use production for actual writing. This approval covers this release only; future behavior promotions still require fresh confirmation. Documentation-only completion context is synchronized to both branches.

### Player-Specific Dated Practice Templates (2026-10-14) — LIVE IN UAT
- User replaced the no-match-day starter templates: Jacelyn/LK-0080 keeps `Things to Improve`, `What I Practised Today`, `What I Noticed or Learned Today`; Kaitlyn/LK-0002 now uses `What I Did Well`, `Things to Improve`. Each bold heading has an empty bullet, preceded by the selected notebook date in English, e.g. `13 October 2026 (Tuesday)`. The example date is not hardcoded for other days; UTC formatting of the selected ISO date avoids browser-timezone drift.
- Only previously uninitialized `daily.en` on non-Friday dates with zero recorded matches is seeded in Write mode. No opening/focusing/language/mode/date-only save occurs; existing plain/rich notes and intentionally cleared fields stay untouched. Japanese/coach fields remain blank, Friday/match/future-account behavior stays unchanged. Production is unchanged; no Worker deployment, Redis/private writing, account, credential, translation or journal synchronization is authorized.
- Shared `practiceTemplate(playerId, date)` generates the restricted rich document; fictional preview uses the Jacelyn-style template with its own fictional example date. Added exact per-player/date/schema and autosave/reload/clear/preservation regressions; doubled deployed-source synthetic checks to both IDs in JA/EN at 320/390/1440 px.
- Release **`5d6a7df`** is live in UAT; Actions **`38504013810`** passed syntax/JSON, all Worker/schema/migration suites, **41 browser tests**, deployment and **13 live smoke checks** (the general gate smoke passed on retry after its first visibility timeout; all 12 notebook cases passed first try). A separate complete live rerun passed **all 13 without retry**. Cache-busted UAT build confirms `5d6a7df`; PROD remains `c1ea726`. Both players' synthetic checks validate correct selected dates/headings/empty bullets, no-op templates, formatted save/reload/clear and preservation. Live fictional-only Jacelyn-style 390 px and Kaitlyn-style 320 px screenshots were visually reviewed. Zero overflow/page errors; no real notebook/account/data read/write, Worker deployment or production change occurred. Ask user to review UAT; do not promote without fresh approval.

### Always-Bilingual Reflection Match Cards (2026-10-14) — LIVE IN UAT
- User requested that reflection match cards **always show both Japanese and Romanized names**, with win/loss in **both Japanese and English**, regardless of the interface language. Scope remains UAT-only; production requires fresh approval.
- Shared `notebook-match.js` now shows system display names first and stored Romanized names beneath for both participants, with fixed `勝ち / Win` and `負け / Loss` labels. Incomplete copy is also bilingual and claims no winner. Missing Romanized names are explicitly marked unrecorded, never automatically transliterated/invented. This applies to owner Write/Read, Admin evidence and the fictional preview; current-name Worker metadata already supports it, so no Worker/Redis/credential change is needed.
- Release **`9520c56`** is live in UAT; Actions **`38501911252`** passed syntax/JSON, Worker suites, migration validation, **41 browser tests**, deployment and all **seven live smoke checks**. Cache-busted UAT build confirms `9520c56`; production remains `c1ea726`. Owner/Admin/preview regressions cover simultaneous names/results through language changes, missing names and escaping; live intercepted-synthetic JA/EN checks pass at 320/390/1440 px with zero overflow/page errors. The live fictional 320 px match-card screenshot was visually reviewed. No actual diary, account, credential, Worker deployment or Redis change was involved. Ask user to review UAT; do not promote to PROD without fresh approval.

### Notebook Practice Template + Match Results (2026-10-14) — LIVE IN UAT
- User requested removal of the Activity (optional) input, removal of `(manual)`/`（手入力）` from language-field labels, a simple Coach feedback title without the entered-by-player suffix, the three-part practice template for Jacelyn/LK-0080 and Kaitlyn/LK-0002, and system names plus clear winner/loser labels on match days. Scope follows the active UAT-only release; production remains unchanged and requires fresh approval.
- Activity editing is removed. Previously stored activity is not deleted or patched and remains readable in player Read/Admin history. Simplified bilingual language/coach labels also apply to Admin and the fictional preview; translation remains manual, and coach notes are still not authenticated coach evaluations.
- Their previously uninitialized `daily.en` fields on non-Friday days with **zero recorded matches** display a rich template: bold `Things to Improve`, `What I Practised Today`, `What I Noticed or Learned Today`, each with an empty bullet. Japanese/coach fields stay blank. No template-only autosave/date-index record occurs; actual editing saves through normal guarded autosave. Existing plain/rich writing and explicitly saved/cleared fields are never replaced. Friday/match/future-account fields never receive the template. This is inside the existing reflection box, not a separate improvement field.
- Shared `notebook-match.js` renders current player/opponent names with explicit localized Winner/Loser labels on both sides, gold/red emphasis, and owner-perspective score. Incomplete matches explicitly have no winner. Worker UAT day/Admin reads resolve opponent IDs against approved Little Kings/external profiles, returning only identity name fields; missing identities fall back to match snapshot/ID. PROD retains the prior snapshot-name API behavior via an environment guard; no source match/profile is rewritten. Preview uses only fictional identities.
- Release **`f1ab47a`** is live in UAT; Actions **`38498892667`** passed syntax/JSON (74 JS/18 JSON), all Worker suites/schema tests, migration validation, **40 browser tests**, deployment and all **seven live smoke checks**. Cache-busted UAT build confirms `f1ab47a`. Shared Worker version `5c9d7c5d-19db-4b3a-b0f2-74926f8a1099` is deployed; no secrets changed, and production retains prior snapshot-name/plain-text behavior. New Worker regressions cover current Little Kings/external names, missing-identity fallback, no extra profile fields, Admin parity and unchanged PROD names.
- Live JA/EN 320/390/1440 px checks used fully intercepted synthetic sessions/documents/autosaves, with template no-op, no Activity input, simplified labels, current localized names, both Winner/Loser sides, incomplete no-winner, preserved rich reload/Read/Admin and preview no API/persistence. Zero overflow/page errors. Both initial IDs passed template edit/autosave/reload/clear/preservation locally. Local synthetic mobile template/result and live fictional preview screenshots were visually reviewed. Anonymous UAT/PROD ordinary/private/Admin reads remain 401; PROD build remains `c1ea726`. No real writing/profile/match/account was read or modified, no dataset/private-journal sync occurred. Ask user to review UAT; do not promote to PROD without fresh approval.

### Limited Rich-Text Notebook (2026-10-14) — LIVE IN UAT
- User explicitly requested **implement in UAT**, authorizing the limited editor recommendation. Production stays the verified plain-text notebook release; no production rich rollout, translation, account/credential operation, historical sample import or actual diary migration is authorized.
- Player/manual-language/coach fields now use locally vendored/pinned Quill 2.0.3, bold/italic/bullet/numbered lists/undo/redo, JA/EN 44 px toolbar controls and natural full-height mobile writing. Activity remains plain. Shared `notebook-rich-text.js` validates versioned insert-only text documents (`lk-rich-v1`); Worker rejects embeds/unsupported attributes/rich activity and **all PROD rich writes**, while allowing UAT rich fields under existing size/ownership/revision limits. Plain strings are not migrated on open/mode/language changes; unformatted edits remain strings. Read/Admin/conflicts use escaped allowlisted rendering.
- Clipboard HTML uses an inert-template restricted converter; supported formatting only, no raw user HTML/resource loads, images/attachments or drop. Plain text/Markdown stays literal. ChatGPT Windows select-and-copy versus Copy-button clipboard formats remain unverified on the user's device; do not promise exact preservation. Serialized autosave/save-before-navigation, offline/conflicts, session hiding and IME partial-text in-memory preservation remain; no plaintext local drafts.
- Fictional preview uses the same editor with formatted synthetic coach advice and still makes no API/session reads or writing persistence. Added schema/Worker/PROD-rejection/browser regressions and deployed-source synthetic live checks at JA/EN 320/390/1440 px. Do not print/read/write/screenshot real journals.
- Behavior release `386d6ee` is live in UAT; local/pre-deploy CI verification passed 73 JS/18 JSON, all Worker suites, migration validation and **35 browser tests**. Shared Worker version `ae394549-cd6f-460e-ad3b-eb47612ca675` is deployed with rich writes UAT-only; no security secrets changed. Actual Redis Lua rich/plain structured round-trip, field preservation, revisions/index/revocation passed on four isolated UUID-scoped synthetic test keys, removed afterward; no real notebook/account was touched.
- Initial Actions `38494552956` passed pre-deploy/deployment, but its first new smoke ran before asynchronous Pages publication and saw the prior plain-text editor. The remaining smoke cases passed. Added an exact-build wait before the new rich smoke file (rather than relying on the later general smoke). Follow-up release `4bf03a1` and Actions **`38495264621` passed the complete pre-deploy suite, all 35 browser tests, deployment and all seven live smoke checks**; cache-busted UAT build confirms `4bf03a1`. Separate live checks also passed all seven cases without retry after publication. JA/EN 320/390/1440 px checks use fully intercepted synthetic player/Admin sessions/documents/autosaves and verify formatted reload/Read/Admin, zero overflow/page errors, and zero preview API/writing persistence. Fictional-only phone/desktop screenshots were visually reviewed; deployed vendor bytes match the official asset/license SHA-256 hashes. The follow-up changes tests/documentation only, not notebook behavior.
- Live UAT/PROD anonymous ordinary/private/Admin reads still return 401. Production remains `c1ea726` (docs-only stamp over behavior `87edfcb`), with its existing plain-text inputs; PROD rich writes are explicitly rejected by Worker regressions. Existing UAT/PROD journals stay independent and were not synchronized or rewritten. Ask the user to review UAT, including ChatGPT Windows paste; do not promote/enable rich writes in PROD without fresh explicit approval.

### Notebook Formatting Recommendation (2026-10-14) — PROPOSAL ONLY
- User asked whether notebook input could support reasonable rich formatting (bold/bullets). Current reflection/coach fields remain plain text with preserved paragraphs; no application, Worker or private data changes are authorized by this question.
- Recommend a maintained vanilla-JS rich-text editor (e.g. locally vendored/pinned Quill) with a small mobile toolbar: bold, italic, bullet/numbered lists and undo/redo. Keep expanding entries, manual language versions, per-field revision-checked autosave, save-before-navigation/mode changes, and owner/Admin access boundaries. Avoid fonts/colors/tables/images/attachments and Markdown syntax for young players.
- Any implementation requires UAT-first changes across player writing, Worker validation/storage, Read/Admin rendering and regressions. Store an allowlisted, versioned structured document (e.g. restricted Delta), not arbitrary user HTML; reject embeds/unsupported formatting server-side and constrain pasted content. Preserve existing plain-text notes/leading blank lines, converting only when intentionally edited without a bulk destructive migration. Await implementation approval; production remains the verified notebook release.

### Notebook Production Rollout (2026-10-13) — LIVE IN PRODUCTION
- User explicitly requested committing/pushing all code/data to PROD and subsequently selected **Migrate existing notebooks**. This authorizes enabling production private notebooks, migrating LK-0002/LK-0080 credentials and saved writing, retaining UAT originals, copying no sessions, and overwriting no PROD notebook. Prior production prohibitions are superseded for this release only; translation and historical sample import remain unapproved.
- Read-only Redis comparison found all ten ordinary approved collections identical between environments (89 players/1,954 matches), zero pending changes, and zero legacy reflection bodies/audit records. No ordinary data rewrite is necessary. Migration preview found two UAT accounts/eight saved day documents, zero PROD private keys/accounts.
- Rollout prep removes the Admin viewer's UAT-only navigation guard and adds explicit PROD account-management flags, production owner/Admin/Approver isolation regressions, and a separate `scripts/promote-private-notebooks.js`. It atomically snapshots/validates only the two approved IDs, refuses changed UAT or any existing PROD private namespace, and applies only with `--apply --confirm-production-notebooks`. Encrypted local AES-GCM + Windows DPAPI recovery snapshot is required before migration. No sessions/rates are copied; UAT stays untouched. Do not run the ordinary overlay on private namespaces.
- UAT release `87edfcb` passed Actions `38358882729`: syntax/JSON, both Worker suites, migration validation, all **28 browser tests**, deployment and live smoke. Live UAT-source checks (including production URL/environment emulation) passed Admin-only/read-only and Approver exclusion at JA/EN 320/390/1440 px. Isolated live synthetic Lua tests passed exact migration, changed-source/destination-overwrite refusal, concurrency, preserved UAT and excluded sessions; encrypted-backup recovery round-trip passed. Synthetic test keys/files were removed.
- After these results, the user explicitly selected **Proceed with PROD cutover**. `main` was fast-forwarded from `a5f4db0` to `87edfcb`; production Actions `38359668424` passed the full pre-deploy suite and deployment. Cache-busted live build confirms `87edfcb`. The existing shared Worker was enabled for production using the `PRIVATE_REFLECTION_PROD=true` secret only; `SECURE_PROD` and other security secrets were not changed.
- The explicitly approved separate migration atomically copied **two accounts/eight saved day documents** into the previously empty `prod:private-reflection:*` namespace. Exact account/verifier/document bytes, revisions, timestamps and date indexes were verified, and UAT originals retained. No password reset, session/rate-key copy, ordinary data rewrite, pending/audit/history cleanup, or private GitHub data commit occurred. Encrypted recovery snapshot is outside git at `C:\Users\rick\AppData\Local\Temp\opencode\private-notebooks-before-prod-47c300d2-a1e7-4e46-a75e-390fae9b6de3.encrypted.json`; Windows DPAPI CurrentUser is required for recovery. Never restore it over later PROD writing without separate approval/conflict review.
- Post-cutover Redis checks confirm exact UAT/PROD snapshot parity and zero PROD sessions immediately after migration. Live UAT/PROD anonymous ordinary/private/Admin reads are 401; directories return only two public identity records with no private fields. Live production landing and intercepted-synthetic owner Read/Admin checks passed JA/EN 320/390/1440 px with zero overflow/page errors; sample sends no API requests, one intercepted synthetic autosave is save-before-Read, and no real journal was displayed/written in browser checks. Actual password login was not repeated because operator plaintext credentials were unavailable; preserved verifier equality and enabled-PROD password/session tests passed. Ask players to sign in again with their existing passwords at the PROD URL and use PROD for future writing. UAT/PROD are now independent, not continuously synchronized.

### Notebook Landing Cards + Mock Preview (2026-10-13) — LIVE IN UAT
- User requested a professional player-card landing page that scales to more accounts, an easy-setup invitation to contact Jacelyn/Kaitlyn's daddy, and a linked mock preview. Scope is UAT only; no new real accounts, private text import, translation, or production approval.
- `feedback.js` directory now uses portrait/name/ID cards with existing public `profile-images.js`/fallback, normalized Japanese/Romanized/ID search, 12-card progressive loading, and one selected-player sign-in panel near the top. Card selection focuses the password; direct player links select the form. This supersedes the old expanded-login-per-player directory, not the always-expanded journal-entry rule. Password-manager username hints use canonical IDs. No approved public-data request or private history/count/body is added to the anonymous page.
- JA/EN invitation says setup is easy and asks interested players to let Jacelyn/Kaitlyn's daddy know. `notebook-sample.html` + `notebook-sample.js` provide standalone fictional daily/match/Friday examples with Read/Write, manual language fields, auto-height text, reset, privacy explanation and return links. Demo warnings explicitly say changes are not saved and not to enter private information. No API/auth/data-client code or session reads; only the ordinary language preference persists. Mock data is explicitly authorized preview material, never a real-notebook fallback or sample import.
- Release `52032a7` is live in UAT; Actions `38355061345` passed syntax/JSON, both Worker suites, all **27 browser tests**, deployment, and live smoke. Coverage includes 37-account synthetic directory search/pagination, selected/direct sign-in, mobile portrait fallback, zero protected landing requests, and demo zero-API/session-read/body-storage checks plus existing auth/autosave/Read/Admin regressions. The compact hero puts the revised invitation above the cards without an extra recruitment panel.
- Cache-busted live build confirms `52032a7`. Live landing/sample checks passed JA/EN at 320/390/768/1440 px with zero overflow/page errors; verified 37 synthetic cards, progressive loading/search, selected-password focus, direct mobile sign-in, full preview paragraphs/auto-height, reset, Friday rest, zero sample API/session reads, and no writing persistence. Synthetic-only mobile/desktop screenshots were visually reviewed. No Worker, Upstash, credentials, accounts, or real diaries changed. PROD remains `a5f4db0`; ask the user to review UAT and do not promote without fresh approval.

### Notebook Write / Read + History (2026-10-13) — LIVE IN UAT
- User said “go ahead” after the recommended next improvements. The communicated implementation scope is the two first priorities: **Write / Read modes** and **better history navigation**. Compact day overview and reading-language/text-size controls remain proposals. Translation stays manual; no production rollout is authorized.
- `feedback.js` adds player Write/Read buttons (initially Write). Read has full escaped paragraphs, manual bilingual fields, coach/activity/orphan notes, explicit empty states, and no editable journal controls. All entries remain expanded; mode stays in memory across date/language changes. Switching blocks further input and waits for serialized saves, refusing failures/offline/expiry/conflicts without discarding text. Existing session clearing and frozen-return checks cover Read too.
- Player saved history adds month filtering without changing the open day, a global latest-saved-note shortcut (clears month only after successful navigation), immediate new-date/month updates after autosave, and save guards for history/latest navigation. No private text/date cache was introduced.
- `admin-notebooks.js` adds month-filtered saved-date arrows and a global latest shortcut. Refresh/retry preserves selected player/month/date if still present; missing entries fall back safely. Player changes clear old date metadata, empty accounts disable controls, requests remain read-only and selected-day-only. No Worker, Upstash, credential, permissions, or production changes.
- Release `cba4b43` is live; Actions `38352136243` passed syntax/JSON, both Worker suites, all **24 browser tests**, deployment, and live smoke. New coverage includes full Read paragraphs/escaping/blank/Japanese-only/orphan fields, no mode-only writes or plaintext cache, pending latest edits, failed/offline/expired/conflicting saves, Read clearing on frozen/cross-tab invalidation, immediate date/month indexing in UI, save-safe latest navigation, Admin refresh/retry context, month disappearance, and clearing metadata on failed player changes.
- Cache-busted live build confirms `cba4b43`. Live Read/Admin history checks passed JA/EN at 320/390/1440 px with zero overflow/page errors, exact paragraph preservation, save-before-Read, month/latest navigation, Read hiding on expired frozen return, and Admin refresh preserving an older month/date despite a newer saved date. All API sessions/dates/documents and the single autosave per browser run were intercepted synthetic responses; no real diary read/write, credential/account change, Worker deployment, or Redis operation occurred. Synthetic-only mobile screenshots were visually reviewed. PROD remains `a5f4db0`. Ask the user to review UAT; do not promote to PROD without fresh approval.

### Notebook Friday Rest + Weekdays (2026-10-13) — LIVE IN UAT
- User confirmed **Friday never has practice** and asked to skip Friday reflection and show weekdays with dates. This supersedes the earlier optional-Friday daily layout, not permission to delete/move existing writing.
- Player previous/next notebook-day arrows skip Fridays; the no-explicit-date default uses Tokyo's date and selects Thursday on Friday. Explicit empty Fridays display a bilingual rest message without reflection/coach/activity inputs. Existing nonempty Friday notes remain available/editable via saved history/direct dates. No Worker, credential, or Upstash changes; PROD remains unchanged.
- Localized full weekdays appear alongside the player's selected date and saved history and the Admin saved-date options/day headings; ISO request/storage values stay unchanged. Admin last-saved timestamps use Tokyo timezone and include weekday. Additional recommendations (Write/Read modes, day overview, reading-language controls, month/latest history navigation) are documented as **proposals only**, not implemented or approved.
- Release `f6d82a2` deployed successfully (Actions `38350379083`: syntax/JSON, both Worker suites, all 19 browser tests, and live smoke). Regression coverage includes Thursday↔Saturday navigation, year boundary, blocked unsynced navigation, Friday rest/no writes, historical Friday preservation, Tokyo default with a non-Japan browser timezone, and JA/EN weekday labels.
- Cache-busted live build confirms `f6d82a2`. Live player/Admin UI checks passed JA/EN at 320/390/1440 px with browser-intercepted synthetic API documents/sessions: correct weekdays, Friday-skipping arrows, no empty-Friday writing boxes, existing synthetic Friday history readable, auto-height fields, zero overflow/page errors. No real notebook read/write, credentials/account changes, Worker deployment, or Upstash operation was performed for this release. Production is still `a5f4db0`. Ask the user to review UAT; do not promote to PROD without fresh approval.

### Mobile Notebook + Admin Reading (2026-10-13) — LIVE IN UAT
- User chose **manual translation permanently unless separately requested later**, asked for always-expanded entries and full-content mobile inputs, removal of the infrastructure/encryption sentence from “Who can read this?”, and a Data Maintenance page where logged-in Admins can read all reflections. This explicitly supersedes earlier owner-only/no-Admin-reading rules for UAT; it does not authorize PROD rollout, Approver/member reading, Admin journal writes, or external translation.
- `feedback.js` now keeps daily/match/orphan entries expanded, opens directory/privacy panels by default, offers daily/matches/coach jump links, and auto-sizes text areas on typing/load/language/font/width changes. Leading blank lines and paragraphs are preserved. Mobile date controls have a dedicated layout; inputs stay 16px with 44–48px controls. Player disclosure now says the player and club administrators can read notebooks, while other players, members, and Approvers cannot; the requested infrastructure sentence is absent in JA/EN.
- `admin-notebooks.js` adds UAT Data Maintenance → **Player Notebooks / 選手ノート**, direct link `admin.html?tab=notebooks`. Read-only player/date browsing, older/newer saved dates, refresh/retry, full readable bilingual paragraphs, match evidence, orphan notes, empty states, and disabled-account access. Only selected-day content is loaded; no private bodies in ordinary datasets, audit, exports, or promotions. Sign-out/session change/frozen returns clear or hide text, abort pending requests, and revalidate access.
- Dedicated `/api/reflections/admin/players`, `/admin/dates?playerId=…`, `/admin/day?playerId=…&date=…` (all under `/api/reflections`) require server-validated Admin on every read and reject non-GET methods. Site, Approver, tampered, and player tokens cannot use them. Player APIs still enforce owner sessions. Existing UAT/prod environment separation remains; `PRIVATE_REFLECTION_PROD` must stay disabled.
- Local existing/private Worker suites and all 17 browser tests passed, covering Admin read-only role isolation, clearing/races/frozen restoration, long text resize and paragraph preservation, responsive layouts, and existing auth/autosave regressions. Deployment and live UAT checks are complete as recorded below. No real diary text was written/imported, credentials reset, or accounts provisioned for this usability change. Production is unchanged.
- UAT implementation `573e094` deployed successfully (Actions `38348058246`, 17 browser tests and live smoke). Worker version `30178b38-2998-47b9-acab-e48911a52965` is live; authenticated Admin metadata/empty-future-day checks passed, player/anonymous access is denied, non-GET Admin requests return 405, and PROD private routes remain 404. General maintenance stays 89 players/1,954 matches with no reflection bodies. Existing diaries are present; do not overwrite or log them. Live long-text UI checks must use browser-intercepted synthetic documents rather than writing/printing real journals.
- Visual mobile preview found that the existing sticky site header could cover the save-status bar. Follow-up `82884e2` measures header/status heights so status stays visible below the header and section jump links clear both bars; all 17 tests passed again. The page content stacking order is also kept below the header so scrolling text cannot cover its controls. No data or additional permissions change is involved.
- Live UAT authenticated Admin login, viewer navigation, date selection, and sign-out passed in JA/EN at 320/390/1440 px with zero overflow/page errors. Viewer dates/documents were browser-intercepted synthetic examples; real stored diaries were not printed, written, or captured in screenshots. A simulated frozen-page return with an invalid Admin session cleared the viewer and required login. Separate live read-only checks retrieved each account's latest saved day and validated document/owner/context shape locally without printing its date or writing; no export or modification occurred.
- Final behavior release `fb1c262` (including header follow-ups) is live, confirmed by cache-busted build-info. Actions `38348611933` passed all 17 browser tests, Worker suites, syntax/JSON, and live smoke. Authenticated live player checks with intercepted synthetic documents/one intercepted synthetic autosave passed JA/EN at 320/390/1440 px: all six match cards expanded, every textarea fits full content, zero overflow/page errors, password in first 900px viewport, manual-only translation, removed infrastructure sentence, unobscured sticky save status/jump targets, and successful lock. No actual notebook save was sent. PROD remains `a5f4db0` with its original gate and disabled private/Admin notebook routes (404). **Ask the user to review UAT; do not promote or enable PROD without fresh approval.**

### Translation Subscription / Free Options (2026-10-13) — RESEARCH ONLY
- User asked whether the notebook translator could use ChatGPT Pro, Google AI Pro, or free options; this is not implementation/provider/privacy authorization. Translation remains disabled. No private text was sent, and no signup, billing/key configuration, or account-credit activation occurred.
- ChatGPT Pro does not include website OpenAI API usage; billing is separate. Google AI Pro's AI Studio web benefits do not include direct Gemini API quota, but current eligible Google Developer Program Premium subscribers receive $10/month GenAI & Cloud credit with AI Pro (separate Cloud billing/activation; user's eligibility unverified). Standard Gemini Developer API under-18 restrictions still disqualify it for this youth-facing app, regardless of credits or paid tier.
- New free-allowance candidates: Google Cloud Translation standard NMT offers 500,000 characters/month free via recurring $10 credit (billing setup and usage caps needed); Azure Translator Text v3 F0 offers 2 million characters/month and No Trace on all pricing tiers. Official Google data-use FAQ says translation text is briefly held in memory and not used to train/improve translation; Microsoft says translation requests are not persistently stored or used for training. These are dedicated translation APIs, not consumer web translators or general Gemini APIs; applicability of terms/guardian and coach-content consent still requires review before private use.
- Paid DeepL remains the prior polishing-oriented candidate, not the only solution. Recommend evaluating free-allowance Google/Azure with synthetic table-tennis text before selecting; standard NMT lacks the same flexible polishing controls. Expanded comparison and official sources: `docs/PRIVATE-REFLECTION-PLAN.md`. Production remains unchanged; no translation integration is approved.

### Private Player Notebook (2026-10-13) — LIVE IN UAT, TRANSLATION ON HOLD
- The user explicitly approved implementing the non-translation redesign in UAT. `feedback.html` now uses dedicated owner authentication rather than the seven-day club gate, with optional remembered 56-day sessions (checked by default; uncheck on shared devices), date-first daily/per-recorded-match writing, manual bilingual fields only for LK-0080/LK-0002, and one daily coach-feedback block. No separate improvement box, ratings, publishing, sample imports, or external translation service. Friday/atypical days allow daily notes and actual recorded matches; this default was communicated when work started.
- `worker/src/private-reflections.js` implements restricted account management, PBKDF2 salted credentials, hashed opaque sessions, revocation, per-IP/player login limits, explicit-origin CORS, no-store responses, server-derived ownership/context, and atomic Lua revision-checked field autosave with a saved-date index. All records live in `uat:private-reflection:*`, outside ordinary collections/export/promotion. UI retains unsynced text in memory, offers explicit stale-tab conflict choices and same-player reauthentication, and blocks date changes/lock while unsynced. No plaintext local drafts; keep the page open until Saved.
- The shared Worker is deployed as version `65df2d69-0cbf-4624-a81b-a1746df491b2`; private rollout defaults to UAT only. **Do not set `PRIVATE_REFLECTION_PROD=true` or provision PROD accounts without explicit production approval.** UAT legacy reflection bodies/audit records are excluded from general APIs, and generic publishing/review/bulk-write paths are closed. PROD behavior and data remain unchanged.
- Only Jacelyn/LK-0080 and Kaitlyn/LK-0002 were enabled in UAT, both credential version 1, using the passwords already supplied privately. No passwords/verifiers are in source, public player records, fixtures, or docs. `scripts/manage-reflection-account.js` is UAT-only: Admin process credential + player ID, preview first, `--enable/--disable/--reset --apply`; already-enabled accounts are a no-op. Account controls expose no journal content. Operational details: `docs/PRIVATE-REFLECTIONS.md`.
- Before rollout, read-only checks found zero legacy reflection bodies and zero reflection audit records in both environments. Initial local verification passed syntax/JSON, existing and new Worker security tests, and 12 Playwright tests (expanded to 13 in the final release). `node worker/test-private-redis.js --live` also passed actual Redis Lua concurrent-save/field-preservation/index/revocation checks using isolated UUID-scoped synthetic keys, which were removed afterward; no live journal was used for that test. Frontend deployment and authenticated live UAT acceptance are complete as recorded below; production is not authorized.
- Authenticated live Worker checks passed for both supplied UAT accounts: valid login/session restoration/absolute 56-day expiry, six owned matches each on 2026-10-11, general Admin denial, ID-tampering denial, and sign-out revocation. UAT maintenance remains 89 players/1,954 matches; no diary text was written. Redis confirms two UAT accounts, zero PROD accounts, and zero saved journal dates for each initial account. Added a frozen-page Back/Forward restoration safeguard and regression test so cached journal text/date history is hidden until session revalidation or reauthentication.
- Initial behavior commit `6c64557` deployed successfully in UAT (Actions `38275985036`; smoke succeeded on retry after the Pages build delay). Live Jacelyn login/restoration and JA/EN checks at 320/390/1440 px found six match cards, one coach block, no overflow, and no page errors. Follow-up `211cf8c` adds frozen-page revalidation. The compact-header release `50a54f2` passed all 13 browser tests, Worker suites, syntax checks, and deployment/live smoke (Actions `38276792310`), and cache-busted live build-info confirms that exact commit.
- Final live UAT checks verified Kaitlyn's login, Saturday/Friday daily layout, remembered access, and lock; the compact release passed JA/EN at 320/390/1440 px with zero overflow, the mobile password field in the first 900 px viewport, and no page errors. A deliberately server-revoked session on a simulated frozen-page return hid diary/date history, required same-player reauthentication, and then locked successfully (the deliberate rejection produces an expected HTTP 401 console entry). No real diary text/sample was written/imported. Translation is disabled. Production still serves `a5f4db0` with its original member gate and no pre-login data request; PROD private endpoints remain 404. **Ask the user to review UAT; do not promote code/data, enable the PROD switch, or create PROD reflection accounts without fresh explicit approval.**

### Private Player Reflection Redesign (2026-10-13) — PLAN ONLY, AWAITING REVIEW
- The user requested a private, autosaving daily/per-match journal, enabled initially for Jacelyn (`LK-0080`) and Kaitlyn (`LK-0002`), with individual passwords and 56-day same-browser reflection sessions. Their passwords were supplied in chat; do not commit passwords or put them in public player data/browser code. No application, Worker, credential, or Upstash changes were made for this request.
- Draft proposal: `docs/PRIVATE-REFLECTION-PLAN.md`. Replaces public publishing with owner-only private endpoints/storage; removes reflection text from general data, admin/audit, profiles, Insights, and Tournament displays. Proposes dedicated reflection authentication (independent of the seven-day club gate), revision-checked atomic autosaving, private account enable/reset controls, and button-triggered server-side translation with provider/privacy approval still needed.
- Requested weekly layout: Mon/Tue/Wed/Sat daily note; Thu/Sun per recorded match with opponent/result. Only LK-0080/LK-0002 have English reflection originals plus Japanese versions and Japanese coach-comment originals plus English versions; future enabled players write Japanese directly. Coach-comment placement, Friday/atypical dates, and translation provider are awaiting confirmation.
- Read-only Upstash checks found zero stored session/match reflections in both environments on 2026-10-13; recheck at implementation. Existing reflection APIs are member-wide, so hiding UI alone is insufficient. `repository.js` has a no-op lock; private autosave must not reuse whole-collection read/modify/write. Private journals/accounts/sessions must stay outside ordinary UAT-to-PROD overlays.
- Seven supplied notebook JPEG paths under Downloads could not be read because external-directory permission was denied. Ask for attachments or repository copies; do not claim to have reviewed their content. Wait for the user's plan approval before implementing or changing UAT behavior/data; PROD remains unchanged.
- The user subsequently supplied typed sample notebooks (2026-10-08/10/11), sufficient for layout planning without photos. Updated the draft to a date-first page with optional expandable improvement goals, one free-form daily/per-match reflection, and one daily multiline coach-feedback block; per-match coach fields are now deferred unless requested. Preserve paragraph/numbered structure and the young player's voice in translation. Do not commit private sample bodies or import them into UAT merely because they were provided as examples.
- Typed-sample headings appear reversed: the sample labelled Kaitlyn uses ジェスリン, and the sample labelled Jacelyn uses ケイツ. Confirm ownership before historical attribution/import. Also do not guess an uncertain opponent or correct approved matches from sample prose/transcription artifacts. Plan approval, coach-field placement, optional goals/Friday, and translation provider/privacy consent remain outstanding.
- The user confirmed the typed sample headings were reversed (ジェスリン sample = Jacelyn/LK-0080; ケイツ sample = Kaitlyn/LK-0002) and coach feedback needs one daily block, not per-match boxes. Their question about “Things to improve” was answered as a proposed player next-focus field, not inferred sample authorship. Revised recommendation is to omit the extra box: next focus within player reflection, coach advice within daily coach feedback. This simplification, Friday behavior, translation provider/privacy consent, and overall implementation approval are still pending. No UAT behavior/data changes or historical sample imports are authorized yet.
- The user subsequently approved the simpler layout: **no separate “Things to improve” field**. Player observations/learning/next focus stay in the daily/per-match reflection; coach advice stays in one daily coach-feedback block. Updated the proposal only. This “yes” confirms that layout question, not authorization to implement the entire redesign or provision accounts. Translation provider/privacy consent, Friday behavior, and implementation approval remain pending.
- Translation-provider research/recommendation (2026-10-13): recommend paid DeepL API (new API Growth or actually available legacy API Pro), not free/Developer or ordinary web-translator subscriptions. EN↔JA glossary/context/custom instructions fit limited polishing; evaluate with synthetic text first. Paid terms prohibit general training use and normally retain text only for service delivery, but exceptional encrypted debugging retention can last 72 hours. Guardian/content consent, data-processing terms, regional checkout price, billing, and implementation approval remain pending; no private text was submitted to a translation provider.
- **Minor-user provider constraints:** current standard Gemini Developer API terms disallow apps directed toward/likely used by under-18s even on paid tiers. OpenAI's under-18 guidance calls for approved Zero Data Retention before processing personal data of under-13s/applicable digital-consent age; `store:false` is not ZDR. Do not bypass these by stripping only player IDs or using coding-session credentials. Details and official source links are in the draft; no API purchase/configuration or UAT behavior/data changes were made.

### UAT → Production Promotion (2026-10-12) — LIVE
- With the user's explicit approval, `main` was fast-forwarded from `fe17fd6` to `1e79818` (the 2026-10-11 training import commit). GitHub Actions run `38199501593` passed the pre-deploy suite (syntax, Worker security, 5 Playwright E2E) and the production deployment; Pages build completed and a cache-busted read of `build-info.json` confirms production serves `1e79818`.
- Data was promoted through `scripts/uat-to-prod.js --apply`: 2,908 records written, 0 failures, PROD history preserved, no `--clear-history`. The reviewed preview was a pure addition overlay — 2 players (`LK-0157`, `LK-0158`), 60 matches, 1 session (`LKS-20261011`), 1 import batch (`IMP-449FF34C85C786C8`) — with 0 changed records and 0 PROD-only conflicts. PROD now matches UAT exactly: 89 players, 1,954 training matches, 5 tournaments, 299 progress records, 3 sessions, 3 import batches, 0 pending changes.
- The first preview attempt failed with a transient Worker HTTP 503 on `/api/admin-data?environment=prod` (the enlarged audit history makes long reads intermittently slow); a plain rerun succeeded. Expect to retry reads rather than assume the environment is broken.
- Both branches remain in sync at `1e79818`. Production security is unchanged and still on (`SECURE_PROD=true`); the data promotion was written through the authenticated Worker `/api/bulk-write` endpoint, not through any anonymous path.
- Reminder: `build-info.json` at the production URL is CDN-cached — verify a release with a cache-buster query string (for example `?nocache=...`), otherwise a just-finished deploy looks like the previous build.

### Training Match Import 2026-10-11 (2026-10-12) — LIVE IN UAT
- UAT batch `IMP-449FF34C85C786C8` / `BATCH-IMP-449FF34C85C786C8` is approved: 60 singles for session `LKS-20261011` (2026-10-11), 54 `RS-001` Completed and 6 `RS-002` Incomplete (`井関て 2-0 大谷`, `岡田 1-1 加藤ふ`, `李母 1-0 繁田`, `本木 1-1 名古屋`, `向井 2-1 ケイツ`, `土屋 1-1 長島り`). 26 distinct players. UAT now has 1,954 training matches and 89 players.
- The notebook doubles row (`加藤ふ・岡田 3-2 土屋・大谷`) was explicitly excluded by the user — 60 singles only. The notebook score `李母 11-6 繁田` was recorded as `1-0` Incomplete per user instruction, so it is kept as evidence but excluded from completed statistics.
- **Two new Little Kings players were created and approved in this batch**: `LK-0157` 中村祥吾 / Shogo Nakamura (notebook 中村し) and `LK-0158` 中村謙吾 / Kengo Nakamura (notebook 中村け). The pre-existing `LK-0060` 中村 / Nakamura is a different person and was left untouched — confirm before ever attributing a notebook `中村` row to it.
- Other aliases confirmed by the user for this session: `長島む` = `LK-0091` (長島(向)/Mui), `長島り` = `LK-0138` (長島(礼)/Rei), `井関つ` = `LK-0065` (井関(月)/Tsukino), `井関て` = `LK-0156` (井関). All other notebook names resolved by exact match.
- Durable source and repeat-safe importer: `scripts/training-matches-2026-10-11.txt` and `scripts/import-training-matches-2026-10-11.js`. This importer differs from earlier ones: its default run is a **read-only preview through the Upstash REST API** (credentials from `upstash.env`), so a preview needs no admin password; `--submit-uat` / `--approve-uat` still require `ADMIN_PASSWORD` and use the Worker. Because the Worker rejects matches referencing players that are not yet approved, the script creates and approves the new player records first, then submits the match batch. Re-running after approval reports `Already approved` and makes no changes.

### UAT → Production Promotion (2026-10-09) — LIVE
- With the user's explicit approval to push all UAT code and data to PROD, `main` was fast-forwarded from `f9fb040` to `8b1aa32` (10 commits: security hardening `28c73e1`/`72e0165`, enforced development lifecycle `dcff2cf`/`ef5e88e`, January 2027 tournaments `e9a5f73`, the 2026-10-08 import `b9ebf11`, and the promotion-script fix `8b1aa32`). GitHub Actions run `37897062471` passed the pre-deploy suite (syntax, Worker security, 5 Playwright E2E) and production deployment; live `build-info.json` confirms commit `8b1aa32`.
- Data was promoted through `scripts/uat-to-prod.js --apply`: 2,844 records written, 0 failures, PROD history preserved, no `--clear-history`. The overlay was pure additions — 57 matches, 2 tournaments, 6 progress records, 1 session, 1 import batch — with 0 changed records and 0 PROD-only conflicts. PROD now matches UAT exactly across all 12 collections (87 players, 1,894 matches, 5 tournaments, 299 progress, 2 sessions, 2 import batches) with 0 pending changes.
- `scripts/uat-to-prod.js` now reads both sides through authenticated `/api/admin-data` and requires `ADMIN_PASSWORD` for every run. The old `/api/public-data?environment=uat` read would fail with HTTP 401 and, even with a token, filters inactive players — which could hide drift on inactive records.
- Live production verification: build `8b1aa32` served; Tournament hub shows all 5 events with the three entrants on each new event; Training Insights `?session=2026-10-08` shows 57 registered / 53 completed / 4 incomplete / 30 participants / 53 pairings / 19% close; zero console errors and zero horizontal overflow.
- **Worker `SECURE_PROD` was enabled on 2026-10-09** — this promotion covered repository code and Upstash data, and the follow-up security cutover set the `SECURE_PROD=true` Worker secret. Anonymous prod `/api/public-data`, `/api/admin-data`, `/api/pending`, and `/api/session` all return HTTP 401. Verified: site session reads 86 active players and gets 403 on admin/pending; admin and approver sessions get 200 on admin-data (87 players incl. inactive) and pending; fresh prod visitor reaches the gate, logs in, and loads data; prod Admin login opens the full editing workspace. Zero console errors or overflow. Rollback = `wrangler secret delete SECURE_PROD`.

### Training Match Import 2026-10-08 (2026-10-09) — LIVE IN UAT
- UAT batch `IMP-F84D7686E69A7C5A` / `BATCH-IMP-F84D7686E69A7C5A` is approved: 57 training matches for session `LKS-20261008` (2026-10-08), 53 `RS-001` Completed and 4 `RS-002` Incomplete (`加藤ふ 2-2 坪内父`, `李母 2-1 ケイツ`, `長島2 2-0 岡田`, `岡崎 2-1 山本`). 30 distinct players. UAT now has 1,894 training matches.
- Aliases confirmed by the user for this session: `長島2` = `LK-0091`, `加藤ふ` = `LK-0046` (加藤(史)), `加藤そ` = `LK-0064` (加藤(蒼)). All other notebook names resolved by exact match; `ケイツ` = `LK-0002`.
- Durable source and repeat-safe importer: `scripts/training-matches-2026-10-08.txt` and `scripts/import-training-matches-2026-10-08.js` (`--submit-uat` queues, `--approve-uat` queues and approves; requires `ADMIN_PASSWORD` because UAT writes now need an Admin session). Re-running after approval reports `Already approved` and makes no changes.

### January 2027 Tournament Entries (2026-10-08) — LIVE IN UAT
- Created and approved UAT tournaments `TOURNAMENT-0004` (第56回後藤杯卓球選手権大会（名古屋オープン）カデット・ホープス・カブ種目, 2027-01-09–10, スカイホール豊田) and `TOURNAMENT-0005` (令和8年度 第31回関東ホープス卓球大会, 2027-01-30–31, くまがやドーム体育館).
- Both tournaments have the same three confirmed Little Kings entrants: `LK-0046` in ホープス男子シングルス, `LK-0003` in カブ女子シングルス, and `LK-0002` in ホープス女子シングルス. No result, rank, qualification, recommendation, or elimination outcome was inferred.
- Approved progress IDs are `TP-0294`–`TP-0296` for the Goto Cup and `TP-0297`–`TP-0299` for Kanto Hopes. Repeat-safe Worker/API script: `scripts/add-january-2027-tournaments.js`.
- The script uses authenticated Worker changes and approvals, was rerun successfully as a no-op, and verified both tournaments plus all six participation records. Production was not changed.
- UAT workflow run `37644379047` passed the full pre-deploy verification and pushed the UAT artifact to `gh-pages`, but its post-deploy smoke timed out because the separate GitHub Pages build for `gh-pages` commit `094d8ba` remained queued/stalled and the public `build-info.json` still returned the prior commit. This publication issue does not affect the already-live UAT API data.

### Enforced Development Lifecycle (2026-10-07) — LIVE IN UAT
- UAT commit `dcff2cf` adds repository-owned lifecycle tooling. Root `package.json` pins Playwright `1.63.0` and Husky `9.1.7`; Chromium is installed locally through `npm run setup:dev`. The durable workflow is documented in `docs/DEVELOPMENT-LIFECYCLE.md`.
- Every commit now runs `npm run verify` through `.husky/pre-commit`. A failing syntax check, Worker authorization test, or browser test blocks the commit. The first real commit with the hook passed 53 tracked JavaScript checks, 18 JSON checks, the Worker security suite, and five Playwright browser tests.
- Mocked browser coverage verifies that all six data-backed public routes make no data request before login, authenticated requests carry bearer tokens, saved sessions are server-validated, stale sessions return to the gate, Admin receives editing navigation, Approver receives review-only navigation, sign-out clears the privileged session, and member/Admin gates have no overflow with 44+ px controls at 320, 390, and 1440 px.
- GitHub Actions now installs the pinned tooling and Chromium, runs the same `npm run verify` command before any deployment, excludes dependency/test artifacts from the published site, deploys UAT only after all checks pass, waits until `build-info.json` contains the exact pushed commit, and then runs a live smoke test. The smoke checks all anonymous UAT data boundaries return HTTP 401 and all six public routes remain behind the password gate without pre-login data requests.
- CI run `37554381253` passed the full pre-deploy suite, deployed commit `dcff2cf457f80d4fbd2d727adf594ff574d9e1fa`, and passed the post-deployment UAT smoke. Real Site/Admin/Approver credentials are intentionally not stored in GitHub, so the user remains the manual acceptance gate for authenticated live workflows and visual/content review.
- Production remains unchanged. After each successful UAT run, report the UAT URL and ask the user to inspect it; never promote to `main` without explicit approval for that release.

### Admin/API Security Hardening (2026-10-07) — LIVE IN UAT AND PRODUCTION (SECURE_PROD ENABLED 2026-10-09)
- Security review confirmed four critical authorization gaps in the prior Worker: anonymous callers could download the full approved dataset, download the complete pending/processed audit collection, submit ordinary CRUD changes, and reject individual pending changes. The Admin page also assumed the visitor was an Admin without requiring an Admin session.
- UAT commits `28c73e1` and `72e0165` close those gaps. UAT member data now requires a valid Site/Admin/Approver session and filters inactive players at the Worker; maintenance data uses a separate `/api/admin-data` endpoint requiring Admin/Approver; pending/history reads require Admin/Approver; ordinary changes require Admin; reflection submissions still allow an authenticated Site member; review/rejection requires Admin/Approver; and bulk writes require Admin.
- Data Maintenance now opens on a bilingual Admin/Approver sign-in screen, restores only a server-validated seven-day session, gives Admin the full editing workspace, limits Approver to review, and provides explicit sign-out. Public pages now validate saved sessions with `/api/session` before requesting data, attach their bearer token to the data request, and return stale sessions to the password gate without exposing data.
- Worker version `c17a1b3d-315a-4fc2-b9d9-3b4e11c8a8d2` is deployed. The rollout is environment-gated: anonymous UAT `/api/public-data`, `/api/admin-data`, and `/api/pending` return HTTP 401. On 2026-10-09 the same protection was extended to production by setting the `SECURE_PROD=true` Worker secret, so anonymous prod `public-data`, `admin-data`, `pending`, and `session` now all return HTTP 401. Authenticated prod `public-data` returns the 86 active players (inactive filtering moved from client to Worker); `/api/admin-data` returns all 87 for Admin/Approver.
- Added `worker/test-security.js` and a required CI security-test step. The suite covers member/admin/approver permissions, inactive-player filtering, protected audit history, protected CRUD/rejection/bulk writes, tampered tokens, and the production compatibility/cutover switch. GitHub Actions run `37553527519` passed syntax, security tests, and UAT deployment.
- Local mocked browser validation covered first login, no pre-login data request, authorized bearer requests, saved-session restoration, stale-session recovery, Admin sign-in/edit navigation, Approver-only review navigation, and sign-out. Live UAT confirmed the protected password/Admin screens at 320, 390, and 1440 px with zero horizontal overflow and 44+ px controls. On 2026-10-09 the live authenticated production check was also completed: anonymous endpoints all returned 401, a Site session read 86 active players and got 403 on admin-data/pending, Admin and Approver sessions got 200 (87 players incl. inactive), a fresh visitor passed the gate and loaded Home, and the prod Admin workspace opened with its full editing navigation; no real record or pending change was created.
- Production security is ON (`SECURE_PROD=true` set 2026-10-09, on top of the promoted `main` at `8b1aa32`). Follow-up hardening still outstanding: login rate limiting, replace the repository's no-op `withLock` with real cross-request serialization/atomic writes, constrain CORS, and validate every bulk-write record.

### Complete UAT Release Promoted to Production (2026-10-05) — LIVE
- With the user's explicit approval to promote all UAT code and data, `main` was fast-forwarded to tested UAT commit `16938cb`. GitHub Actions production run `37271544478` passed. This release includes the standardized How-to-Read guides, corrected 2026-10-04 training import, LK-0046/LK-0094 profile images, bilingual data-load failure screen, Tournament Intelligence workspace and shared Head-to-Head, tournament achievement highlights, normalized recorded-evidence links, LK-0064 Junior tournament results, and Japanese/Romanized player search.
- The reviewed safe data overlay had no PROD-only records and promoted 44 training matches, 5 tournament matches, one session, one import batch, the LK-0153 inactive status, and LK-0064's 5-0 Round 5 representative progress. Production now has 87 players, 1,837 training matches, 16 tournament matches, 293 progress records, one session, and one import batch.
- The Worker bulk-write script could not authenticate because the current Admin-role credential was unavailable. Under the user's explicit all-data promotion approval, the identical reviewed overlay was applied through the authorized Upstash REST connection to only the six changed PROD keys (`players`, `matches`, `tournament-matches`, `tournament-progress`, `sessions`, and `import-batches`). PROD audit history and all unchanged keys were left untouched. A pre-write backup was saved outside the repository under `C:\Users\rick\AppData\Local\Temp\opencode\prod-before-uat-promotion-2026-10-05T06-28-06-076Z.json`.
- Post-write verification through the Worker public-data API confirmed that all 12 production public collections exactly match the safe merged plan. Live production checks at 390 and 1440 px found zero page errors, console errors, failed requests, or horizontal overflow. `TOURNAMENT-0003` shows 1 Representative achievement, 2 LK cards, 86 external field cards, 6 known opponents, and 7 documented matches; Romanized match search returns LK-0064's five matches.
- Live Home search verified `Soya Kato`, `kato soya`, `Kato, Soya`, `加藤 蒼`, and `ＳＯＹＡ－ＫＡＴＯ` all resolve LK-0064. The prior UAT-only/awaiting-production entries below are historical and are superseded by this production release.

### Japanese + Romanized Player Search (2026-10-05) — LIVE IN UAT, AWAITING PROD APPROVAL
- UAT behavior commit `aadba88` centralizes player search in `data-client.js`. Every typed player search now indexes the Japanese display name and `englishName` Romanized name, plus canonical ID and existing aliases where available.
- Matching is case-insensitive, normalizes half-width/full-width characters, ignores punctuation and spacing differences, and allows search words in either order. For example, `加藤(蒼)`, `加藤 蒼`, `Soya Kato`, `kato soya`, `Kato, Soya`, and `ＳＯＹＡ－ＫＡＴＯ` all resolve LK-0064.
- The shared matcher is used by Home hero/directory search, Training Insights Player Growth, the profile directory, Tournament Field & Scouting and documented-match filters, Admin player lists, match lists, tournament progress, player comboboxes, and generic maintenance lists. Match searches supplement saved Japanese name snapshots with current Romanized player records.
- Search labels/placeholders now explicitly mention Japanese and Romanized names in both languages. Cache-bust references were updated on every page loading the shared data client.
- GitHub Actions run `37270928674` passed. Local validation used real UAT data in Japanese and English at 320, 390, and 1440 px with zero horizontal overflow or page errors. Live UAT verified Japanese, Romanized, reversed-word, punctuation, and full-width queries across Home, Training Insights, profile directory, Tournament field/matches, and Admin; there were zero failed requests or new page errors.
- No Worker code or Upstash data changed. Production remains unchanged pending explicit approval.

### Tournament Achievement Highlights (2026-10-05) — LIVE IN UAT, AWAITING PROD APPROVAL
- UAT behavior commit `8a60657` adds prominent bilingual achievement treatment to the Tournament hub, event Overview, and Little Kings view. Achievement cards/badges cover recorded Champion, Runner-up, 3rd place, 4th–8th placement, Prize winner, Finalist, Semifinalist, Quarterfinalist, Top 16, Representative, and Recommended-entry outcomes.
- Highlights use only explicit tournament-progress fields (`rank`, `result`, `qualified`, and `recommended`). They never infer an achievement from match count, wins, an incomplete bracket, or a round sequence. The event How-to-Read guide states this evidence rule.
- Added canonical selectable tournament-result lookups `TP-017` Best 8 / Quarterfinal, `TP-018` Best 4 / Semifinal, `TP-019` Finalist, and `TP-020` Prize winner, then regenerated `static-data.js`. No existing progress record was rewritten.
- Existing UAT evidence now renders 3 achievement cards / 4 badges in `TOURNAMENT-0001`, 2 Top-16 cards in `TOURNAMENT-0002`, and 1 Representative card for LK-0064 in `TOURNAMENT-0003`. Players without an achievement retain their ordinary recorded result without special emphasis.
- GitHub Actions run `37253488140` passed the syntax gate and UAT deployment. Live UAT validation covered Japanese and English, the hub and Little Kings view, all three real events, and 320, 390, and 1440 px; it found zero horizontal overflow, failed requests, or new page errors. Synthetic bilingual checks also verified all four new selectable outcomes.
- No Worker code or Upstash data changed. Production remains unchanged pending explicit approval.

### Tournament Intelligence Workspace (2026-10-05) — LIVE IN UAT, AWAITING PROD APPROVAL
- UAT behavior commit `62c247c` replaces the event-detail page with four task-led views: Overview, Little Kings, Field & Scouting, and Matches. URL state uses `?event=<ID>&view=<view>`, browser Back/Forward works, and the event overview states that saved records may not represent a complete draw or every event match.
- Overview now summarizes recorded field/division/representative/match coverage plus LK event W-L, sets, set differential, close matches, and unique opponents. Little Kings provides player-specific event W-L, sets, scoreline mix, close-match record, opponent evidence, and profile links. Matches adds player, round, result, and text filters without changing source records.
- Field & Scouting adds searchable/filterable external-opponent cards, current-event status, recorded profile/setup coverage, tournament history, documented LK meetings, and an LK-versus-field evidence matrix. Unknown information remains explicitly unrecorded; no predictions, composite ratings, inferred brackets, or complete-field claims were introduced.
- New shared `head-to-head.js` is used from Tournament, Player profiles, and Training Insights Tournament Readiness. It keeps Training and Tournament evidence in separate cards while also showing a clearly labeled combined W-L, set differential, close-match record, and underlying chronological meetings.
- GitHub Actions run `37251455094` passed the syntax gate and UAT deployment. Live UAT checks used the real dataset in Japanese and English at 320, 390, and 1440 px: all four views had zero horizontal overflow and zero new page errors; `TOURNAMENT-0003` showed 2 LK cards, 86 external field cards, 7 documented matches, and 6 known field opponents. Shared Head-to-Head opened correctly from Tournament, Player, and Training Insights with two visibly separated source summaries.
- Follow-up UAT commits `9e1a544` and `f9417ad` normalize every linked and button-based player name in recorded-evidence match cards. They remove browser-default blue/underlined links and override a legacy rule that made the first player smaller than the second; both sides now share the same 12 px/900 typography, inline display, centered alignment, hover/focus treatment, and result-aware gold/red color. GitHub Actions run `37252510305` passed, and live Overview/Matches checks at 320 and 1440 px confirmed identical computed font/display/alignment, no default-link styling, zero overflow, and zero new page errors.
- No Worker code or Upstash records were changed by this package. Production remains unchanged pending explicit approval.

### Tournament Experience Upgrade (2026-10-05) — INITIAL PACKAGE IMPLEMENTED IN UAT
- The agreed task-led Tournament Intelligence redesign preserves the current event hub, LK outcome evidence, documented match cards, searchable field data, and evidence-limitation guidance.
- Event detail should use four views: Overview, Little Kings, Field & Scouting, and Matches. The Overview summarizes data coverage and recorded event facts; Little Kings shows event-only W-L, sets, scoreline mix, close matches, and progress; Field & Scouting provides filters, opponent cards, and an LK-versus-field evidence matrix; Matches contains searchable documented evidence.
- Every external opponent should open a reusable scouting card/drawer showing identity, club, category/grade, event result or representative status, reported setup, tournament history, and documented LK meetings. Missing fields must be labeled unknown rather than inferred; use initials/club identity instead of expecting profile photos.
- Build a shared Head-to-Head component usable from Tournament, Player, and Training Insights. It should select an LK player and opponent, separate Training and Tournament records, and show W-L, set differential, close-match record, scorelines, recent meetings, and the underlying evidence. Combined totals may be optional, but source separation must remain visible.
- High-value event analysis from current data: LK event record, sets won/lost, scoreline distribution, close matches, unique opponents, documented-match count, known-versus-unknown field opponents, and qualifiers/recommended opponents. Do not introduce composite strength scores, predictions, or bracket diagrams from incomplete records.
- A later data-foundation phase should add tournament/progress `sourceUrl`, `verifiedAt`, and `coverageLevel`, plus tournament-match `division`, `roundOrder`, and optional bracket linkage before claiming full-field coverage or rendering a true bracket. That later foundation remains future work.

### LK-0064 Junior Qualifier Results (2026-10-05) — ACCEPTED IN UAT
- UAT batch `BATCH-TOURNAMENT-0003-LK-0064-20260926` for 加藤蒼也 / `LK-0064` in `TOURNAMENT-0003` has been accepted. The approved UAT collections now contain all five completed tournament matches (`TM-0012`–`TM-0016`) and the updated progress record `TP-0249`.
- Match sequence is Round 1 `3-1` 石橋悠人 / `EXT-0250`, Round 2 `3-0` 永井元気 / `EXT-0247`, Round 3 `3-2` 押田清敬 / `EXT-0207`, Round 4 `3-2` 鈴木晴大 / `EXT-0230`, and Round 5 `3-0` 柏木芳仁 / `EXT-0229`. The user explicitly confirmed that the ambiguous 鈴木 is 鈴木晴大.
- The approved progress record stores result `TP-016` (Round 5), 5 wins, 0 losses, 0 draws, `qualified: true`, `recommended: false`, and `eliminated: false`, as explicitly confirmed by the user.
- Repeat-safe source/submission script is `scripts/add-lk-0064-junior-2026-results.js`; the approved UAT data was verified through the Worker public-data endpoint. Production was not touched.

### Bilingual Data-Load Failure Screen (2026-10-05) — LIVE IN UAT, AWAITING PROD APPROVAL
- UAT behavior commit `815da7e` adds a shared full-page failure state through `data-client.js` for Home, Player, Training Insights, Tournament, Player Reflection, the profile directory, and Data Maintenance. A failed public-data request is retried once before the page is replaced by a clear service/connection message.
- The failure screen follows the saved Japanese/English preference and includes its own language switch, `Try again / もう一度試す`, `Return home / ホームへ戻る`, accessible alert semantics, heading focus, and guidance to return later if the problem continues. It does not use stale local data or confuse a valid empty dataset/missing player with a network failure.
- Data Maintenance explicitly invokes the same screen if its additional initial pending-data request fails. Shared CSS is responsive, locks background scrolling, stays below the password flow until access succeeds, and is suppressed in print.
- GitHub Actions run `37212320099` passed the syntax gate and UAT deployment. Forced HTTP 503 testing verified two request attempts, Japanese and English copy, language persistence, retry recovery, and a single visible alert across all seven data-backed page types at 320 px; Home also passed at 390 and 1440 px with zero horizontal overflow. Removing the simulated failure and using `Try again` restored the normal 24-card initial player view.
- No calculations, approved records, pending changes, Worker code, or Upstash data changed. Production remains unchanged pending explicit approval.

### Profile Images for LK-0046 and LK-0094 (2026-10-05) — LIVE IN UAT
- Added the supplied profile images `img/LK-0046.jpg` for 加藤(史) and `img/LK-0094.jpg` for 萩谷 in UAT commit `1607f70`. Both JPEGs were visually verified before commit.
- Follow-up UAT commit `7414790` adds both IDs to the explicit `profile-images.js` manifest and cache-busts that manifest on Home, Player, and Tournament pages. Without this registration, the optimized image loader deliberately selected `NoProfilePic.jpg` even though the JPEGs existed.
- GitHub Actions run `37212684958` passed. Live UAT Player checks confirmed both pages now request their own 1254×1254 JPEG, the manifest recognizes each ID, the fallback is not active, and mobile horizontal overflow is zero. Production was not changed.

### Corrected Training Match Import 2026-10-04 (2026-10-04) — LIVE IN UAT
- Final UAT batch `IMP-53327F5D41CC992A` / `BATCH-IMP-53327F5D41CC992A` was accepted. The atomic batch contains one import-history record, session `LKS-20261004`, and 44 match changes; UAT now has 1,837 approved training matches, one approved session, and one approved import batch.
- The user explicitly confirmed that the `井関2` participant in this session is 井関(月) / `LK-0065`. This event-specific confirmation overrides the current notebook alias on `LK-0156`. Other corrected mappings are `加藤2` → 加藤(蒼) / `LK-0064`, `加藤3` → 加藤(史) / `LK-0046`, and `長島2` → 長島(向) / `LK-0091`.
- The corrected batch has 39 completed matches and 5 records retained as incomplete under the existing three-set rule: `萩谷 1-0 三田村(雛)`, `李 紫妤 ケイシ 2-0 長嵐`, `望月 2-0 李(母)`, `岡田 2-1 土屋`, and `長島(向) 2-0 萩谷`.
- Superseded submissions remain only as rejected audit history: the original 42-match batch `IMP-E560F92947A58806`, an earlier submission of `IMP-53327F5D41CC992A`, and the LK-0156 identity variant `IMP-0F26B3C8361EFDFA`.
- Durable corrected source and repeat-safe importer are `scripts/training-matches-2026-10-04.txt` and `scripts/import-training-matches-2026-10-04.js`. The importer uses longer retries because the enlarged audit history caused intermittent Worker 503 responses.
- Production was not touched.

### Standardized How-to-Read Guides (2026-10-04) — LIVE IN UAT, AWAITING PROD APPROVAL
- UAT behavior commit `1d347f7` standardizes every How to Read / 見方・使い方 guide across Home, Player, Training Insights, and Tournament. All entry buttons now share the same label and styling, and all guide content follows the same bilingual sequence: `Read the data / データの読み方`, `Use it for / 活用方法`, and `Do not conclude / 判断できないこと`.
- New shared `how-to-read.js` is the single renderer for modal guides, expandable `<details>` guides, and inline guides nested inside Head-to-Head/category dialogs. This removes the previous page-specific markup while preserving metric-specific guidance and limitations.
- Player-page guidance was reorganized into the shared structure for profile overview, form/activity, growth, performance trends, win-rate trends, sets, statistics, category rank, competitiveness, opponents, archive, Head-to-Head, and tournament readiness. Home, Insights, and Tournament guidance uses the same visual and semantic layout.
- The responsive layout uses three guide columns on larger screens and one stacked column on mobile. Follow-up wrapping fixes prevent Head-to-Head result dots and long English growth-signal labels from creating narrow-screen overflow.
- GitHub Actions run `37208350029` passed the syntax gate and UAT deployment. Local and live UAT checks covered English and Japanese at 320, 390, and 1440 px plus Tournament detail and inline Head-to-Head help; all tested guides had the same three sections, zero page/dialog horizontal overflow, and zero console errors.
- No calculations, match records, reflections, pending changes, Worker code, or Upstash data changed. Production remains unchanged pending explicit approval.

### Administrator Publishing for Player Reflections (2026-10-03) — LIVE IN UAT AND PROD
- UAT behavior commit `c642a7d` changes the user-facing workflow for both session and match reflections from approval to administrator publishing. A submitted reflection waits to be published for member visibility; publication explicitly does not approve, endorse, or evaluate what the player wrote.
- The reflection page now uses `Submit for publishing` / `公開を依頼する`, explains that an administrator publishes the reflection, and labels visible records as `Published` / `公開済み`. The same published terminology is used on Player profiles and Training Insights.
- Data Maintenance separates the concepts: reflection cards use `Publish / 公開`, `Do Not Publish / 公開しない`, `Awaiting publication`, and `Published`; ordinary matches, players, sessions, imports, and other data changes retain `Approve / 承認`. Bulk data approval excludes reflections so it cannot publish them accidentally.
- The underlying validated pending-change mechanism and stored `accepted` status remain unchanged for compatibility and audit history; this package requires no Worker change. Only the reflection-facing meaning and controls changed.
- Local mocked validation covered Japanese and English member wording, mixed reflection/data queues, publication confirmation, the existing `POST /api/approve` payload, data-only bulk approval, 390 px layout, and zero console errors. Live UAT build `c642a7d` passed on Reflection, Player, Training Insights, and Data Maintenance; Reflection also passed at 320 and 1440 px with zero horizontal overflow or console errors.
- With the user's explicit approval, the package was fast-forwarded to production at `c3400bb`. GitHub Actions run `37127675533` passed the syntax gate and production deployment; Pages publication run `37127686696` also passed. Live production checks confirmed the Japanese and English publishing wording on Reflection, published terminology on Player and Training Insights, the publication-aware Data Maintenance state, zero horizontal overflow, and zero console errors.
- No real reflection or pending record was created. UAT and PROD both remain at zero pending changes and zero pending reflections.

### Accumulated UAT Release Promoted to Production (2026-10-03) — LIVE
- With the user's explicit approval, the complete tested UAT package was promoted to production in merge commit `47d2b12`. The branches had diverged only through duplicate documentation history, so the merge preserved both histories and used the tested UAT tree as the release content.
- This release includes the UAT audit remediation and Phase 1 experience work, Training Insights, opponent-context analysis, session operations and comparisons, rapid entry and recovery, player/session/match reflections, persistent seven-day login, the repeat-safe Training Match Import Center, global Back to Top control, and the plain-language interpretation guides documented below.
- GitHub Actions run `37120838252` passed the syntax gate and production deployment for behavior release `47d2b126be4086bfb753fa878dfc043c54eab10c`; later synchronized documentation-only commits do not change the released site behavior.
- Production smoke checks passed at 390 px for Home, Player, Training Insights, Tournament, Player Reflection, Data Maintenance, and the supplement redirect: core routes returned HTTP 200, settled horizontal overflow was zero, the member password control remained in the first viewport, and no console errors occurred. The authenticated content had already passed the broader bilingual/multi-viewport UAT validation recorded below.
- Because the Pages workflow intentionally uses `keep_files: true`, obsolete production-root artifacts were removed directly from `gh-pages` in cleanup commit `057a123`: `player-profile-supplement.js`, `player-profile-supplements.json`, and `public-data.json`. All three now return HTTP 404; the valid `player-profile-supplement.html` redirect remains HTTP 200.
- This was a code/site promotion only. No Upstash records, matches, sessions, reflections, import batches, or pending changes were created or modified.
- The next major product priority remains Admin/API security hardening, followed by automated smoke/schema/backup and record-count safeguards. The older `LIVE IN UAT, AWAITING PROD APPROVAL` headings below are historical package records and are superseded by this production-release entry.

### Plain-Language Data Interpretation Guides (2026-10-03) — LIVE IN UAT, AWAITING PROD APPROVAL
- UAT behavior commit `b7161df` audits the major member-facing statistics and analysis areas and adds bilingual, task-focused guidance. GitHub Actions run `37117561762` passed the syntax gate and UAT deployment; production remains unchanged.
- Home now explains Club Pulse and Club Statistics in addition to the existing ranking, session, volume, player-profile, and Head-to-Head guides. The guidance defines completion, match participation versus attendance, close-match rate, unique pairings, profile reporting coverage, intended uses, and conclusions the data cannot support.
- Player pages now expose direct help for Form & Activity, Growth Summary, and Tournament Readiness alongside the existing trend, win-rate, set, rank, statistics, opponent, archive, and Head-to-Head help. The Form guide explicitly notes that its cards use different periods; Growth and Readiness direct readers to underlying matches and coach discussion.
- Each Training Insights view now has a collapsible `How to read and use this analysis` guide organized as `Read the data`, `Use it for`, and `Do not conclude`. Session guidance separates recorded/completed matches and match participation/attendance; Growth explains its 5-match windows, sample thresholds, opponent context, and limitations; Readiness defines field coverage, evidence sources, priorities, and unknowns.
- Training Insights labels such as `Improving`, `Downward`, and `Stable` were replaced with neutral higher/lower/similar recent set-differential wording. This aligns the workspace with coach-arranged opponent context and avoids presenting a result sample as a development grade.
- Tournament overview and event detail pages now explain participant totals, badges, recorded versus potentially incomplete fields, documented matches, preparation coverage, and why prior results do not predict a future match.
- Corrected the Match-Day Volume guide: its gold line includes all recorded matches, including incomplete records, rather than completed matches only. No calculations, records, thresholds, matches, or Upstash data were changed.
- Local and live UAT validation passed in English and Japanese across Home, Player, all three Training Insights views, and Tournament list/detail at 320, 390, 768, 1024, and 1440 px. All guides opened correctly, settled page overflow was zero, and no console errors occurred.

### Coach-Arranged Opponent Context (2026-10-03) — LIVE IN UAT, AWAITING PROD APPROVAL
- UAT behavior commit `37198b7` updates the Player page so falling win rate or set differential is not presented as automatic player regression. GitHub Actions run `37115917901` passed the syntax gate and UAT deployment; production site code remains unchanged.
- Performance win-rate charts and the Opponents dashboard now show a bilingual `Coach-arranged challenge context` notice: coaches select training opponents for development, so lower results may reflect a planned move to stronger opposition rather than reduced ability.
- The page does not claim that stronger opposition caused a particular result because current records do not contain a coach-assigned difficulty rating. Readers are directed to opponent identities, scorelines, set differential, and category mix before interpreting change.
- Evaluative labels such as `Improving signal`, `Downward signal`, and `Stable signal` were replaced with neutral descriptions of higher, lower, or similar recent results/set differential. Selected-opponent comparisons explicitly describe repeated meetings with the same opponent and are not treated as an overall growth rating.
- Growth Summary methodology and Win Rate / Opponent Progress help text now carry the same interpretation rule. No statistics, thresholds, historical matches, or opponent assignments were changed.
- Local and live UAT validation passed in Japanese and English at 320, 390, 768, 1024, and 1440 px with zero settled page overflow or console errors. In-page language switching keeps one correctly translated context notice without duplication.

### Training Match Import & Data Quality Center (2026-10-03) — LIVE IN UAT, AWAITING PROD APPROVAL
- UAT behavior commits `a5d96f3`, `7548824`, and `ae00b50` add a bilingual Training Match Import workspace for UTF-8 CSV/TSV file upload or direct paste. GitHub Actions run `37115197681` passed the syntax gate and UAT deployment; production site code remains unchanged.
- Import preview resolves canonical IDs, display names, English names, notebook aliases, and explicit manual mappings across active Little Kings players and external opponents. Ambiguous/unresolved names stay blocked and expose ranked suggestions rather than being guessed.
- Validation blocks missing/invalid scores, invalid or mismatched dates, same-player matches, unsupported formats, exact approved duplicates, duplicate input rows, and exact records pending in another batch. It warns without blocking for incomplete three-set-rule records, unusual scores, same-day rematches, and repeated pairings within the import.
- Every resolved input receives a SHA-256-based `IMP-…` batch ID and deterministic `LKM-…` match IDs. Submission creates one import-history record, one session create/update when needed, and separate match changes under a shared batch ID for grouped approval. A partially interrupted submission safely resumes the same batch; a complete pending or approved import is blocked from repeating.
- The preview provides row-level status, an error/warning CSV download, a downloadable source template, a 1,000-row limit, and durable approved/pending/rejected import history. Existing approved records are never rewritten silently.
- Worker version `84570c8b-7fcd-4664-b694-e9951d643029` adds the `import-batches` collection, immutable batch-history validation, deterministic hash/ID checks, and approval-time atomic completeness checks. An import batch cannot be approved unless all declared match changes and its session are present; already approved hashes cannot be approved again.
- Local mocked validation covered exact duplicates, unresolved-name mapping, blank and invalid scores/dates, grouped request payloads, deterministic repeat behavior, and interrupted-batch recovery. Live UAT passed in English and Japanese at 320, 390, 768, 1024, and 1440 px with 44 px controls, zero page overflow, and zero console errors. Error downloads and the cache-busted asset were verified live.
- No test import, session, match, or pending change was created. UAT remains at 87 total / 86 active players, 1,793 training matches, zero approved sessions, zero import batches, and zero pending changes.

### Next Whole-Product Priority (2026-10-03) — PROPOSED
- Stop adding reflection features and avoid more isolated charts until the administration/security/data-quality foundation is strengthened.
- Highest priority: Admin/API security hardening. Require a valid Admin session for normal CRUD submissions, Admin/Approver authentication for pending/history access and review, authenticated cancellation/rejection, and an authenticated all-records maintenance endpoint separate from the member-facing active-data endpoint. Keep the new seven-day same-browser login so stronger security does not add repeated login friction.
- Pair security work with an Import & Data Quality Center: CSV/paste preview, source templates, player/opponent resolution, unresolved-name queue, exact and near-duplicate detection, score/format/session validation, grouped batch approval, downloadable error output, and repeat-safe import history. Never silently rewrite approved records.
- Add reliability after import: automated UAT browser smoke tests for login/data load/core routes, Worker schema-contract checks, pre-change Upstash backup/export, health indicators, and deploy-time regression checks for key record counts.
- Analytics should then focus on trustworthy filters and evidence exports rather than new composite ratings: arbitrary date ranges, session/category/opponent filters, method notes, sample-size indicators, and CSV/print evidence links. Existing comparison, growth, readiness, and session charts are already broad enough.
- Before starting another large package, review the accumulated UAT behavior changes and promote them to production only with explicit user approval.

### Persistent Approver Login (2026-10-03) — LIVE IN UAT, AWAITING PROD APPROVAL
- UAT behavior commit `acf347d` removes the repeated approver-login requirement on page reload and return visits. GitHub Actions run `37098731428` passed the syntax gate and UAT deployment; production site code remains unchanged.
- Admin now detects a saved `lk-admin-session`, checks its decoded role/expiry locally, validates its signature and status through authenticated `GET /api/session`, and automatically restores Approver Review mode. Invalid, malformed, or expired tokens are removed and the normal Data Maintenance workspace opens without a failed-login loop.
- Site, Admin, and Approver Worker sessions now all last seven days on the same browser. Explicit Sign Out immediately removes the saved admin/approver token. The login dialog states the seven-day behavior in Japanese and English.
- Worker version `253f33bc-b288-41ee-9761-91553e7edb7c` adds the session-validation endpoint and seven-day admin/approver expiry. Unauthenticated `/api/session` requests return HTTP 401. No Upstash data or pending changes were created.
- Local and live UAT validation covered first restoration, repeated reload restoration, explicit sign-out, malformed/expired-token cleanup, bilingual retention notice, and responsive layout. Live UAT build `acf347d` restored Approver mode on consecutive page loads with zero page overflow or console errors.

### Session Operations, Comparison, and Reporting (2026-10-03) — LIVE IN UAT, AWAITING PROD APPROVAL
- UAT behavior commit `d2aa638` adds a first-class `sessions` collection, Session Manager, grouped rapid-entry approval, arbitrary two-date comparison, new charts, and print/PDF reporting. GitHub Actions run `37097524985` passed the syntax gate and UAT deployment; production site code remains unchanged.
- Session records store `sessionId`, date, venue, session type, match format, source, verification date, coach goal, and coach note. Historical matches were not rewritten or inferred: all 39 current training dates correctly show `Metadata unrecorded` until a session record is explicitly submitted and approved.
- Data Maintenance now has a Sessions tab. Each date shows recorded/completed match counts, match participants, records linked by session ID, date-only/unlinked records, incomplete records, possible exact duplicates, and unusual scores. A session opens its date-filtered match list or a shareable Training Insights report. Shared source/verification/coach metadata is no longer copied into newly entered match records; legacy match values remain untouched.
- Rapid Session Entry now submits one session change plus all match changes under a common `BATCH-<sessionId>-<timestamp>` ID. Approvers see grouped session batches and can approve/reject a complete batch through `/api/approve-batch`; individual review remains available. Processed history can create a new corrective/restore request without deleting the original audit record.
- Training Insights accepts `?session=YYYY-MM-DD&compare=YYYY-MM-DD#session`. It compares recorded/completed volume, participants, participant overlap, unique/repeated pairings, close-match rate, workload bands, scoreline distribution, and common-player average set differential. Comparisons are explicitly contextual rather than improvement claims because participant/opponent mixes may differ.
- New visualizations are a stacked scoreline comparison, common-player dumbbell chart, selected/comparison workload bars, category recorded/completed matrix, and 39-date activity heatmap. The bilingual print/PDF view keeps session metadata, KPIs, workload, data-quality warnings, and the two comparison charts while suppressing navigation and long evidence sections.
- Worker version `387e457d-71d5-4487-ad9e-49909ed7273f` adds session validation, `sessions` public data, batch IDs, correction references, and authenticated atomic-style batch review. Invalid session payloads return HTTP 400; unauthenticated batch approval returns HTTP 401. UAT and PROD currently have zero approved session records, and UAT has zero pending changes; no test data was created.
- Local mocked validation covered session create payloads, rapid session+match batch submission, grouped approver rendering/request payloads, correction design, URL persistence, chart rendering, print media, and session-to-match navigation. Live UAT passed at 320, 390, 768, 900, 1024, and 1440 px with zero horizontal overflow or console errors. Latest 2026-10-01 session health remains 60 recorded, 57 completed, 28 match participants, 60 date-only/unlinked, 3 incomplete, 0 duplicate candidates, and 0 unusual scores.

### Per-Match Player Reflections (2026-10-03) — LIVE IN UAT, AWAITING PROD APPROVAL
- UAT behavior commit `6753bba` keeps the existing session reflection and adds an optional Match Reflection mode for both training and tournament matches. GitHub Actions run `37094723958` passed the syntax gate and UAT deployment; production site code remains unchanged.
- Match reflections are one approved record per player/match with deterministic IDs (`MRF-T-<trainingMatchId>-<playerId>` or `MRF-O-<tournamentMatchId>-<playerId>`). They capture what worked, the main difficulty, an optional adjustment attempted, and the next-match plan; training and tournament sources remain explicit and separate.
- The bilingual reflection page filters the match selector to records in which the chosen active Little Kings player actually participated. Each option and context card shows date, opponent, player-perspective score, result, and training event or tournament/round. Players with no records see a disabled empty state rather than an invalid form.
- Training match cards link to the exact reflection through the Head-to-Head dialog. Tournament result cards expose a direct reflection link for each Little Kings participant. Approved match reflections also appear in player-profile Overview, selected-date Training Insights, the reflection history, and collapsible tournament-match evidence.
- Worker version `a3e27f64-8174-46ca-bfe8-cc771ba75af7` adds the `match-feedback` Upstash collection and approval support. It requires site/admin/approver authentication and validates the source match, player participation, deterministic ID, opponent/name snapshots, date, player-perspective score/result, member visibility, required text, and field lengths.
- UAT currently has 1,793 training matches, 11 tournament matches, and zero approved session or match reflections; no test data or pending change was created. LK-0093 live selection showed 148 training matches and 2 tournament matches. Unauthenticated match-reflection submission returns HTTP 401.
- Local mocked validation covered create/update payloads, approved rendering, pending-review rendering, direct training/tournament links, empty states, session-mode regression, and bilingual switching. Live UAT passed at 320, 390, 768, 900, 1024, and 1440 px with zero settled page overflow or console errors and 44 px mode controls.

### Rapid Draft Recovery and Player Self-Feedback (2026-10-03) — LIVE IN UAT, AWAITING PROD APPROVAL
- UAT behavior commits `2992f3e` and `626a0aa` add environment-scoped rapid-entry recovery and bilingual player self-feedback. GitHub Actions runs `37089969435` and `37090161307` passed the syntax gate and UAT deployment; production site code remains unchanged.
- Rapid Session Entry autosaves shared metadata, the in-progress match, and reviewed matches in localStorage for up to seven days. Reloading restores the batch, locks shared metadata while reviewed matches exist, recalculates warnings in the current language, and offers an explicit discard action. Successful batch submission clears the saved draft.
- New `feedback.html` lets an active Little Kings player select a recorded training date and submit effort (1–5), confidence (1–5), what went well, next focus, and an optional note. Individual identity is not verified, so the form explicitly tells members to select only their own name.
- Reflections use deterministic IDs (`FB-YYYYMMDD-LK-NNNN`), one approved reflection per player/date, and the normal pending-change approval flow. Approved reflections are visible to all password-authorized club members on the reflection page, selected-session Training Insights, and player-profile Overview; they are clearly labeled as player-written rather than coach evaluation, official score, or attendance.
- Worker version `e6d7e69d-cbd8-4bf8-8f3b-1482a2c33998` adds the `session-feedback` Upstash collection, requires a valid site/admin/approver session for submissions, and validates canonical player/date/session IDs plus recorded training dates. Current site/admin/approver sessions all use the later seven-day access window.
- UAT currently has zero approved reflections, 86 active player choices, and 39 recorded training dates. No test feedback or pending change was created. Unauthenticated submission was verified to return HTTP 401.
- Local and live validation passed at 320, 390, 768, 900, 1024, and 1440 px with zero settled page overflow or console errors. It covered create/update request payloads, site-token authorization headers, pending-review rendering, bilingual switching, 44 px rating controls, profile/Insights links, draft restore/discard, current-entry restore, and metadata locking. The follow-up commit fixes the browser's newer `pattern` regex handling for session IDs.

### Global Back to Top Control (2026-10-03) — LIVE IN UAT, AWAITING PROD APPROVAL
- UAT behavior commit `15d403c` adds one shared bilingual Back to Top control through `access-gate.js` on Home, Player, Tournament, Training Insights, supplement directory, and Data Maintenance pages. GitHub Actions run `37086482698` passed the syntax gate and deployment; production remains unchanged.
- The control stays hidden near the top or on short pages, appears after meaningful scrolling, uses a 44 px minimum touch target, avoids the fixed environment badge, and updates between `TOP` / `上へ` with an accessible label.
- Scrolling is smooth by default and immediate when the visitor requests reduced motion. The control is hidden behind the password gate and in print output.
- Local validation across all six page types at 320, 390, and 1440 px found zero horizontal overflow, no environment-badge overlap, and no console errors. The button returned the page to the top and hid again correctly.
- Live UAT validation on Training Insights passed at 320, 390, 768, 1024, and 1440 px with a 44 px touch target, zero horizontal overflow, no badge overlap, correct hide/show behavior, successful return to the page top, and zero console errors.

### Session Trends, Pairing Heatmap, and Rapid Entry (2026-10-03) — LIVE IN UAT, AWAITING PROD APPROVAL
- UAT behavior commit `e8ea9c3` adds the approved Session Trend + Pairing Heatmap + Rapid Session Entry package. GitHub Actions run `37076813150` passed the syntax gate and deployment; production remains unchanged.
- Session Insights now compares the latest 12 training dates with recorded-match volume, match participants, completion rate, and close-match rate. Selecting a chart date opens that session. The selected session also shows a four-band recorded-workload distribution (1, 2–3, 4–5, and 6+ matches per participant).
- The pairing heatmap compares the selected session's participants across the latest six training dates. Cell intensity represents recorded meeting count, zero-count cells are not links, and evidence cells open the relevant player/opponent view. The matrix scrolls internally on narrow screens.
- Admin Rapid Session Entry defaults to Tokyo's date, deterministic `LKS-YYYYMMDD`, and `Best of 5`; locks shared session metadata while reviewed matches exist; offers recent/session player quick picks, Swap Players, Clone Match, Save & Add Next, and a compact batch review.
- Rapid-entry review flags possible exact duplicates, repeated pairings, scores above three sets, and records excluded as incomplete under the existing three-set rule. Historical records and completion logic are unchanged. Batch submissions create separate pending changes with collision-safe IDs and stop safely if a request fails.
- Local mocked-data validation passed in English and Japanese at 320, 390, 768, 1024, and 1440 px with zero page overflow or console errors. It verified chart date navigation, internal heatmap scrolling, metadata locking/unlocking, quick picks, clone flow, duplicate/repeat/unusual/incomplete warnings, and batch submission cleanup.
- Live UAT validation passed at 320, 390, 768, 1024, and 1440 px with zero page overflow or console errors. The latest session shows 60 recorded matches, 28 match participants, 57 pairings, 21% close matches, workload bands of 2 / 3 / 20 / 3 players, a 28×28 heatmap with a highest repeat count of 4, and 18 recent-player quick picks in Rapid Session Entry.

### Training Insights and Data Foundations (2026-10-03) — LIVE IN UAT, AWAITING PROD APPROVAL
- UAT behavior commits `f71c898`, `db42bcb`, and `c162962` are deployed at `/uat/`; GitHub Actions run `37024661105` passed the syntax gate and Pages deployment. Production code remains unchanged.
- New bilingual `insights.html` / `insights.js` provides three task-led views: Session Insights, Player Growth, and Tournament Readiness. Navigation now exposes Training Insights across Home, Player, Tournament, and supplement pages, including working mobile menus and live language updates.
- Session Insights separates recorded workload from completed statistics, uses the existing three-set completion rule, shows participation (never calls it attendance), close-match rate, scoreline distribution, player workload/record/set differential, sample-aware change versus the previous five, attention signals, stale match activity, recurring pairings, and expandable underlying match records.
- Player Growth uses transparent rolling indicators rather than a composite score or official rating: last-10 W-L and set differential, current five versus previous five (`3+3` minimum and `±0.5` signal threshold), scoreline distribution, opponent diversity, match-day-normalized results, recorded-match activity across the latest six club dates, and opponent-category mix. Lists initially render 12 players and expand progressively.
- Player Performance now includes the same compact Growth Summary with evidence strength, rolling comparison, match-day normalization, recent recorded-match activity, category mix, and direct access to underlying matches and the full workspace.
- Tournament Readiness keeps training and tournament records distinct while showing field size, known head-to-head coverage, missing scouting data, recent training form, known-opponent W-L with training/event source counts, and representative/recommended priority opponents. Six cards render initially and expand on demand.
- Historical records are not rewritten and the UI labels missing `sessionId` / `matchFormat` as unrecorded. New training matches default to Tokyo's current date, deterministic `LKS-YYYYMMDD` session ID, and `Best of 5`; Admin also accepts optional `source`, `verifiedAt`, `coachGoal`, and `coachNote` fields.
- Worker validation for session ID, match format, verified date, and metadata lengths was deployed as Worker version `a654d34c-ce13-4394-b61b-b56997f8dda3`. Invalid session IDs, unsupported formats, non-ISO verification dates, and overlong metadata are rejected.
- Live UAT verification passed in Japanese and English at 320, 390, 768, 1024, and 1440 px with zero settled horizontal overflow or console errors. Latest-session KPIs are 60 recorded, 57 completed, 3 incomplete, 28 match participants, 57 unique pairings, and 12 close matches (21%). UAT Player Growth shows 86 active players through progressive rendering.

### Phase 1 Product Experience Upgrade (2026-10-02) — LIVE IN UAT, AWAITING PROD APPROVAL
- UAT behavior commit `8af1c5b` is deployed at `/uat/`; GitHub Actions run `36991109529` passed the syntax gate and Pages deployment. Nothing from this package has been promoted to `main`.
- Match records remain exactly as entered. A training match contributes to completed statistics only when `player1Sets >= 3 || player2Sets >= 3`; Admin Overview currently identifies 69 below-three-set records as retained but excluded, not as records to bulk-correct.
- Data Maintenance now opens on a responsive Overview with active-player, training-match, approval, and latest-session KPIs; a Data Health queue links to score/status and player-completeness filters; quick-create actions and recent approvals are visible at a glance.
- Player maintenance adds active/inactive and profile-completeness filters plus completion percentages. Completed player statistics now use the same three-set rule. Editors have sticky save actions, an unsaved-change indicator, navigation warnings, and a browser unload warning.
- Home now combines player search with a compact Club Pulse showing latest-month completed matches, completion rate, close-match rate, unique pairings, and a per-session comparison. Session Replay is collapsed by default and opens from the latest-session link; detailed insights and the volume chart use progressive disclosure.
- Player profiles now use Overview, Performance, Opponents, and Matches views. Overview is substantially shorter, direct hash links work, chart resizing is safe when Performance opens, and all existing analytics/archive content is retained.
- Follow-up UAT fix `3967edc` removed a legacy CSS rule that hid the new Opponents view. The tab now displays monthly/yearly most-played, most-beaten, and most-lost-to lists with W/L history dots and opponent profile links; live mobile verification found 2 period panels, 30 links, zero overflow, and zero console errors.
- Live UAT Playwright verification passed at 320, 390, 768, 1024, and 1440 px with zero horizontal overflow or console errors. UAT shows 86 active/1 inactive players, 1,793 matches over 39 dates, and 57 completed + 3 incomplete matches on 2026-10-01.

### Opponent Improvement Trends (2026-10-02) — LIVE IN UAT, AWAITING PROD APPROVAL
- UAT behavior commit `4e2ec4c` replaces the standalone monthly/yearly lists with a selected-opponent improvement dashboard. It combines monthly match volume, win rate, and average set differential; set differential is the primary early-progress signal because movement from 0-3 to 2-3 can appear before win rate changes.
- The dashboard includes overall W-L, set differential, 3-2/2-3 conversion, evidence strength, recent five versus previous five, scoreline progression, first-win/decisive-win/streak milestones, direct Head to Head access, and a collapsible six-active-month all-opponents matrix.
- Only matches complete under the three-set rule are included. Confidence is visible (`1-2` low, `3-5` medium, `6+` stronger); improvement/decline requires at least 3 matches in both comparison windows and an average-set-differential change of at least `±0.5`. Empty calendar months are gaps, not zero performance.
- Live UAT verification passed in Japanese and English at 320, 390, 768, 1024, and 1440 px with zero page overflow or console errors. Low-sample opponents show `More matches needed` rather than a trend claim, the matrix scrolls internally on mobile, and Head to Head opens for the selected opponent.

### Next Product Analysis Recommendations (2026-10-02) — PROPOSED
- Naming confirmed by the user: the workspace is **Training Insights / 練習分析**, not `Coach Session Review`, so it remains relevant to coaches, players, and parents. This is the highest-value next package and should summarize session participation, match workload, close matches, recurring rematches, notable set-differential movement, and players with low or stale activity; every signal must link back to the underlying matches.
- Add a Player Growth Summary using rolling 10-match set differential, current versus previous five, session-normalized results, scoreline distribution, activity consistency, opponent diversity, and category/opponent mix. Keep these transparent and sample-aware; do not collapse them into a single development score or official rating.
- Add a Tournament Readiness workspace for entered Little Kings players: field coverage, known head-to-heads, priority opponents, recent form, and missing scouting data. Keep training and tournament results separate.
- Information architecture should remain task-led: concise Home for members/parents, current four-view Player page, dedicated Training Insights workspace for analysis/triage, Tournament hub for preparation, and Admin for data quality. Avoid turning Home into a dense analytics dashboard.
- Data foundation before deeper analytics: explicit match format (`Best of 3`, `Best of 5`, `Short practice`), stable session ID, optional coach goal/note, and source/verification metadata. Current data cannot support point-by-point, serve/receive, rally-length, deuce, or true attendance analysis; do not imply those insights without collecting the required data.

### UAT Audit Remediation (2026-10-02) — LIVE, AWAITING PROD APPROVAL
- UAT behavior commits `b03995c`, `e8422a6`, `ee61ee8`, and `f599174` are deployed. Nothing from this remediation has been promoted to `main`.
- The password gate now blocks public-data requests until site login succeeds. Direct supplement-page login uses the Worker URL, the password controls appear in the first mobile viewport, and the long club introduction is collapsed by default.
- The obsolete Google Apps Script/static-JSON supplement workflow was retired. `player-profile-supplements.html` reads approved Upstash data through `data-client.js`; `player-profile-supplement.html` is now a safe redirect to the player editor in Data Maintenance.
- Public lookup IDs no longer leak from audited home/profile renderers. Profile images use `profile-images.js` so players without photos load `NoProfilePic.jpg` directly instead of causing dozens of 404 requests.
- Progressive rendering is live: home initially shows 12 of 60 latest-session matches and 24 of 86 player cards; LK-0093 initially shows five match days (32 cards instead of 153); Admin initially renders 100 of 1,793 match rows. Tournament fields are collapsed by default and searchable.
- Responsive/accessibility fixes are live: no horizontal overflow at 320, 390, 768, 1024, or 1440 px in audited views; Admin approver modal locks body scroll and closes on Escape; Admin has an `<h1>` and labeled status filter; visible charts have accessible labels; invalid player IDs hide all empty profile sections.
- Live Playwright verification found zero console errors, failed asset/image requests, or raw `GD-*`/`PH-*`/`PS-*`/`GH-*`/`SL-*` values on the audited UAT pages. Home initial DOM dropped from 4,098 to about 1,500 nodes; mobile overflow is zero; expansion controls restore full lists on demand.
- Cache-bust tokens `?v=20261002-audit2` and `audit3` are intentionally applied to changed CSS/JS references so GitHub Pages does not combine old cached assets with new HTML.
- One-time `gh-pages` cleanup commit `2703627` removed 10 obsolete files under `/uat/`: old admin JSON, `lookups.js`, `opencode.jsonc`, legacy supplement JS/JSON, `public-data.json`, `rubbers.js`, old build script, and `temp_matches.json`. All return 404; the replacement singular supplement redirect returns 200. Production-root stale files were not touched because production promotion has not been approved.
- Duplicate-player change `CHANGE-1790919051810` was accepted: `LK-0153.status` is now `ST-002`. The Worker still returns all 87 player records from `/api/public-data`, so `data-client.js` now filters inactive players on non-Admin pages while Admin retains all records; the public UI correctly shows 86 active players. Long term, split active-only `/api/public-data` from an authenticated all-records Admin endpoint.
- Admin match pagination now sorts all filtered records newest-first before taking the first 100; it also displays each date's full result count and opens the newest record by default.
- Before production: obtain explicit user approval for this release, promote UAT code to `main`, then remove equivalent obsolete production-root published files without deleting valid content.

### Product UX and Analytics Review (2026-10-02)
- Durable roadmap: `docs/PRODUCT-UX-ROADMAP.md`. It covers visitor/coach information architecture, player-profile navigation, recommended statistics, Data Maintenance overview and health queue, import workflow, API/schema foundations, visual direction, and phased delivery.
- Current UAT evidence: 86 active players, 1,793 training matches, 1,700 complete under the 3-set rule, 93 incomplete, 39 training dates, average 24 match participants/date, 3 tournaments, 293 tournament progress records, and 290 external opponents.
- Data completeness limits advanced analysis: 39 active players lack category, 47 lack hand/grip/style, 48 lack forehand/backhand rubber, 72 lack grade, and only 24 have profile photos.
- Data-quality review found 42 legacy `Verified` scores of 2-0, 2-1, or 1-0. Do not bulk-change them: add an explicit match format (`Best of 3`, `Best of 5`, `Short practice`) and review whether these are valid short-format matches.
- Recommended next UAT package: (1) Admin Overview + Data Health queue, (2) compact Home hero/search + Club Pulse, (3) player-profile Overview/Performance/Opponents/Matches views, and (4) sticky editor actions, dirty-state warning, and status/completeness filters.

### Data Rules (CRITICAL)
- **Upstash Redis is the SOLE golden source of truth** for ALL data — never load from local files at runtime
- **ALL golden source data is in Upstash**: clubs, players, matches, externalOpponents, tournaments, tournamentMatches, tournamentProgress, **rubbers**, sessions, sessionFeedback, matchFeedback
- `data-client.js` populates rubber globals (`window.RUBBERS`, `window.RUBBER_DB`, `window.RUBBER_NAME_TO_ID`) from the Upstash API response — no static `rubbers.js` script tag needed
- Local `backup/` files are **offline-only reference** — never used at runtime, never used as fallback
- Always push data changes to Upstash via Worker API (`/api/change`) after modifying data
- Always commit and push code changes to git so the other PC can pick them up
- When the agent modifies data, it should push to Upstash AND commit + push to git (no manual user push needed)

### Rubber System (Implemented)
- 203 unique rubbers with IDs (`RB-0001` etc.), bilingual canonical names, type, brand
- **Golden source**: Upstash Redis (`*:rubbers` key) — served via Worker `/api/public-data`
- Player data stores rubber IDs (e.g., `RB-0002`), not free-text names
- Admin editor uses `<select>` dropdowns (not `<datalist>`) — works on iPad Safari
- `rubberIdByName()` helper resolves old text names from Upstash to IDs for backward compatibility
- `rubberName()` helper resolves IDs to display names in admin diffs and player profiles
- `data-client.js` builds rubber globals from API response — no script tag dependency
- `admin.js` and `player.js` reference `window.RUBBER_DB` and `window.RUBBERS` directly (not captured at load time)

### Rubber Data Flow
1. **Upstash Redis** (`*:rubbers`) — golden source
2. Worker `/api/public-data` → includes `rubbers` array in response
3. `data-client.js` `loadPublicData()` → builds `window.RUBBERS`, `window.RUBBER_DB`, `window.RUBBER_NAME_TO_ID` from API response
4. `admin.js` and `player.js` reference globals directly (after API load, not at script load time)

### Admin Data Loading
- Admin page loads ALL data from Upstash via `loadPublicData()` → Worker `/api/public-data`
- Worker supports entity types: `clubs`, `players`, `matches`, `externalOpponents`, `tournaments`, `tournamentMatches`, `tournamentProgress`, `rubbers`, `sessions`, `sessionFeedback`, `matchFeedback`
- Training matches entity type (`trainingMatch`) is NOT supported by the Worker — cannot push via migration script
- Pending changes require approver login to accept; reject is public

### Migration Script
- `scripts/migrate-to-upstash.js` — pushes local `data/*.json` to Upstash via Worker API
- Supports: clubs, external opponents, tournaments, tournament progress, players, **rubbers**
- Does NOT support training matches (Worker entity type not registered)
- Each push creates a pending change that must be approved in the Data Maintenance page

### Backup Structure
- `backup/uat/` and `backup/prod/` — offline-only reference snapshots
- Files named `*.json.YYYY-MM-DD` (e.g., `players.json.2026-09-18`)
- Generated by `scripts/export-from-upstash.js` — exports current Upstash data
- These files are **NEVER used at runtime or as fallback**

### Cross-PC Setup (Other PC)
- After `git pull`, the other PC needs:
  1. `opencode auth login` → select aihubmix → enter API key (auth is local, not in git)
  2. OR set `GOOGLE_API_KEY` environment variable for Google Gemini free tier
  3. OpenCode config (`opencode.json`) is in the repo — will be picked up automatically

### SSH Configured on PC 1 (2026-10-02)
- SSH key `~/.ssh/id_ed25519` (ed25519, no passphrase) registered with GitHub as `rick-pc1-2026-10-02` (key ID 165123503)
- Remote is `git@github.com:rickliky/table-tennis.git` (SSH) — `git pull` / `git push` work non-interactively
- `~/.ssh/config` points github.com at the key with `UserKnownHostsFile ~/.ssh/known_hosts_github` (the old `known_hosts` file is ACL-locked and unusable — do not delete it)
- GitHub CLI (`gh`) is installed and authenticated as `rickliky` (scopes: repo, admin:public_key)
- **Agent MAY commit and push directly without asking** (user instruction, 2026-10-02) — still pull before working, and never force-push or use destructive git operations
- PC 2 still needs its own key: generate one, then add it via `gh api user/keys` after `gh auth login`

### Dev Tooling: Playwright + Syntax Gate + Upstash MCP (2026-10-02)
- **Playwright MCP** configured in `opencode.json` (msedge, headless, isolated). Lets the agent load the live UAT/prod site, read console errors, and snapshot the DOM before asking for approval — this is what makes the UAT-first rule testable rather than trust-based.
- **Upstash MCP** (`upstash-redis`) also in `opencode.json`, credentials via `{env:UPSTASH_REDIS_REST_URL}` / `{env:UPSTASH_REDIS_REST_TOKEN}`.
  - Credentials are stored in **`upstash.env` (gitignored, never committed)** and as Windows User-scope env vars.
  - `opencode.json` is **publicly served** at `rickliky.github.io/table-tennis/opencode.json` — NEVER inline a secret there; always use `{env:...}` substitution.
  - The OpenCode service must be restarted (`opencode service restart`) after setting the env vars, or MCP servers inherit a stale environment and fail with "No database configured".
- **CI syntax gate**: `scripts/check-syntax.js` validates every tracked `.js` (`node --check`) and `.json` (`JSON.parse`). `pages.yml` runs it **before** both deploy steps, so a broken file cannot deploy. Skip list: `node_modules`, `.wrangler`, `.playwright-mcp`, `package-lock.json`, and `.gs` (GAS-only globals).
  - Run locally: `node scripts/check-syntax.js` (exit 0 = clean, exit 1 = broken file listed).
- **Repo/publish cleanup**: `worker/node_modules` (1655 files, 166.9 MB), `worker/.wrangler` (21 files), and the 0-byte `worker/migration.json` were tracked AND publicly served. All untracked + gitignored, then purged from `gh-pages` (published site went 3660 → 307 files).
  - `keep_files: true` in `pages.yml` means untracking alone does NOT remove already-published files — a `gh-pages` deletion commit is required, and only after `main` has the fix (otherwise the next prod deploy re-adds them).
  - Root `migration.json` (776 KB, valid) is intentional and must be kept.

### UAT UX/Functional Audit (2026-10-02) — FINDINGS ONLY, NO FIXES YET
- Playwright audit covered desktop (1440 px), mobile (390 px), narrow mobile (320 px), and tablet (768/1024 px) across home, player, tournament, supplement directory/form, and admin pages. Core navigation, language switching, search, leaderboard tabs, tournament expansion, admin filters, and player-to-admin shortcuts work.
- **Broken direct login:** `player-profile-supplements.html` and the legacy singular form omit `api-config.js`; their password form posts to `https://rickliky.github.io/api/login` (404) instead of the Worker. A first-time visitor opening either page directly cannot log in.
- **Legacy live form is orphaned:** `player-profile-supplement.html` / `.js` are served from stale `gh-pages` files but do not exist on `main` or `uat`. They use stale `public-data.json` (83 players vs current 87) and submit to Google Apps Script, outside the Upstash golden-source flow. OX rubber responses are rejected by `Code.gs`, while `mode:'no-cors'` still shows a success screen (silent data loss).
- **Stale published files:** UAT serves 10 files absent from the `uat` branch: `admin-players.json`, `admin-training-matches.json`, `lookups.js`, `opencode.jsonc`, singular supplement HTML/JS, `public-data.json`, `rubbers.js`, `scripts/build-public-data.js`, and `temp_matches.json` (about 3.2 MB total). PROD root also serves singular supplement HTML/JS and `public-data.json`. `keep_files:true` preserves deleted files indefinitely.
- **Lookup IDs leak publicly:** home search/directory cards display `GD-001`, `PH-001`, `PS-001`, `GH-001`, and `INVERTED` (157 visible value spans in the audited state). Player archive cards display `SL-001`–`SL-004` in 132 category labels. Dossier/latest-session labels resolve correctly; these renderers do not.
- **Duplicate player regression:** `LK-0153` (ケイツ) is still `ST-001` active despite the documented merge/inactivation into `LK-0002`. It shares notebook name ケイツ, is searchable, and inflates the displayed total to 87, while only 86 directory cards render.
- **Excessive rendering/page length:** home mobile renders 60 match cards + 86 player cards (43,648 px; 4,098 DOM nodes); LK-0093 profile renders 153 match cards (50,126 px; 6,363 nodes); admin renders all 1,793 training rows (12,830 nodes; internal list scroll height 211,788 px). Pagination/lazy rendering/collapsed defaults are needed.
- **Admin mobile layout:** at 390 px the document overflows 13 px; at 320 px it overflows 80 px. Approver login and tournament tabs clip; Clubs/Manage require an unhinted horizontal swipe; the match heading/search also clip awkwardly.
- **Password-gate UX:** on 390 px the password input begins around 1,263 px down after long notices/club introduction. The full underlying page/API/images load behind the fixed overlay; the gate is visual rather than a data-access boundary.
- **Other UX/accessibility issues:** invalid/missing player IDs show an error hero but leave empty chart/stat/archive controls visible; supplement-directory mobile header is cramped; latest tournament card says `88 PARTICIPANT`; admin login overlay does not lock background scroll or close on Escape; chart canvases lack accessible labels/fallback; admin status select has no label and admin has no `<h1>`; many mobile controls are below the recommended 44 px target; missing profile photos cause 62 home, 29 profile, and 3 tournament 404 requests per audited load (fallback works).
- No code or data fixes were made during this audit. Await user prioritization before implementation; all behavior changes must follow UAT-first promotion.

### Branch Workflow Rule (2026-10-02) — MANDATORY
- **All code/data changes go to `uat` first, get tested on the UAT site, then require the user's explicit per-change confirmation before pushing to `main`.**
- The agent may commit and push to `uat` freely, but **any push to `main` must be asked about each time** — prior approval is not standing approval.
- Exception: docs-only commits (no site behavior change) may go to both branches together to keep them in sync.
- At the time of this rule, `main` and `uat` were fast-forwarded to the same commit `5a3ce3c`, so they start in sync.

### SSH Auto-Commit/Push Enabled (2026-10-02)
- PC 1 now has full SSH access: `~/.ssh/id_ed25519` (ed25519, no passphrase) registered with GitHub as `rick-pc1-2026-10-02` (key ID 165123503)
- Remote switched from HTTPS to `git@github.com:rickliky/table-tennis.git` — `git pull`/`git push` run non-interactively with no credential prompt
- The legacy `~/.ssh/known_hosts` file is ACL-locked (cannot be read, rewritten, or deleted) — `~/.ssh/config` bypasses it with `UserKnownHostsFile ~/.ssh/known_hosts_github`. Leave that locked file alone.
- GitHub CLI installed (`winget install GitHub.cli`, v2.102.0) and authenticated as `rickliky` with `repo` + `admin:public_key`; used to register the SSH key via `gh api user/keys`
- **New rule**: the agent commits and pushes directly on its own — no more asking the user to push. `git pull` first, and destructive git commands remain forbidden.
- PC 2 still needs setup: `ssh-keygen -t ed25519`, then `gh auth login` + `gh api user/keys` to register its key, then `git remote set-url origin git@github.com:rickliky/table-tennis.git`

### Recent Changes (This Session)
- **Admin combo boxes now use IDs** with bilingual labels
  - `toOpts()` builds `{id, name}` objects from `static-data.js` instead of stripping IDs
  - `resolveFieldValue()` converts old text values to IDs for backward compat
  - `lookupName()` resolves IDs to bilingual display names for diffs/history
  - `displayValue()` shared function for all diff/create displays
  - All fields: gender, schoolLevel, playingHand, grip, playingStyle, status, grade, round, result, resultStatus, rubberType
  - All static/*.json source files now have both `nameJa` and `nameEn` fields
  - `bilingual()` detects pre-bilingual `name` fields (containing " / ")
  - Old Upstash data (text values) still works — resolved to IDs on load
- **Static data**: `static-data.js` is the single source for all lookup values (IDs + bilingual names)
- **Rubber system**: 203 rubbers with IDs, bilingual canonical names, type, brand
  - `data/rubbers.json` → generates `rubbers.js` via build script
  - Player data stores rubber IDs (e.g., `RB-0002`)
  - `rubberIdByName()` backward compat for old text names
  - `rubberName()` resolves IDs to display names
- **Admin UI fixes**: 
  - Fixed rubber type dropdown (was empty — `opt()` used `x.name` instead of `x.id` for option values)
  - `select()` now handles object options with `{id, name}` for bilingual labels
  - Entity editor rubber dropdown now falls back to all rubbers when type is empty
  - Approver role now only sees "PENDING CHANGES" and "HISTORY" tabs (not all tabs)
  - Approver login overlay redesigned: vertical layout, larger inputs, description text, backdrop blur
  - LK-0086 rubber reference fixed (RB-0156 → RB-0155 after merge)
- **Player/External player merge**: DONE — two tabs share the same editor: "OUR PLAYERS" (Little Kings, clubId=CLUB-0001) and "OTHER PLAYERS" (external opponents). Same entity types, same editor, filtered by tab.

### UAT Release Readiness (2026-09-20)
- Admin navigation is organized as five top-level tabs: Matches, Players, Tournaments, Clubs, and Manage; related views use sub-tabs.
- Match result statuses use lookup IDs (`RS-001` Completed and `RS-002` Incomplete) in the admin editor. `resultStatusId()` preserves compatibility with legacy Upstash text values such as `Verified`, `Complete`, and `Transcribed - review` for filters, badges, and statistics.
- Worker validation accepts both Little Kings players and external opponents for training and tournament matches. Tournament matches use `tournamentId`, `player1Id`, and `player2Id`; tournament progress uses `tournamentId` and `playerId`.
- Before promoting UAT to production: deploy the Worker with the validation update, manually verify the live UAT UI in a browser, and approve any pending Upstash changes.
- Processed UAT audit history can be cleared only through Worker `POST /api/clear-history`; it requires an approver/admin session and preserves all `pending` changes.

### Tournament Calendar Fix (2026-09-20)
- Tournament page calendar now starts on the first tournament's month instead of the current month.
- Fixes the issue where a May 2026 tournament showed a September 2026 calendar.
- `renderCalendar()` initializes `currentMonth` from the earliest tournament date, not `new Date()`.

### Bilingual Fixes (2026-09-20)
- **app.js**: `t('win')`/`t('loss')` → `phrase('win')`/`phrase('loss')` (tooltips were always blank)
- **app.js**: Session calendar weekdays now bilingual (日月火水木金土 vs SMTWTFS)
- **app.js**: Monthly category ranking eyebrow and aria-label now bilingual
- **player.js**: `localizeProfileDossier()` handles all three label formats (bilingual, English-only, Japanese-only)
- **player.js**: "HOW TO READ" dialog eyebrow now bilingual
- **tournament.js**: Rank suffix bilingual (1st/2nd/3rd vs 1位/2位/3位)
- **tournament.js**: Plural `s` only appended in English mode (was showing `参加者s`)
- **tournament.html**: Language toggle shows opposite language; loading text bilingual
- **admin.js**: Diff table headers bilingual (Field/項目, Before/変更前, After/変更後, Value/値)
- **admin.js**: Count labels bilingual (matches/試合, tournaments/大会, etc.)
- **admin.js**: Filter labels bilingual (FROM/開始, TO/終了, STATUS/ステータス)
- **admin.js**: Approver login overlay bilingual
- **admin.js**: History action/status labels bilingual (NEW/新規, ACCEPTED/承認済み, etc.)
- **admin.js**: Day-of-week abbreviations bilingual
- **admin.js**: Nav links, subtitle, editor headings all bilingual
- **admin.js**: Pending/processed summary text bilingual

### Public Lookup Display Rule (2026-09-20)
- Public pages must never render stored lookup IDs (for example `GD-001`, `SL-001`, `PS-001`, `GH-001`, or `INVERTED`) as user-facing text.
- Load `static-data.js` before public page scripts and resolve lookup values by ID, legacy name, `nameJa`, or `nameEn`.
- Display `nameJa` in Japanese and `nameEn` in English; this also merges legacy text records and new ID-based records into one statistics group.
- Applied to the index statistics/setup summaries, player-profile dossier fields, and tournament-progress result labels.
- Leaderboard, ranking, session-matchup, player-grid, and active-player category groupings must normalize `schoolLevel` through the same lookup before grouping; otherwise legacy text values and IDs create duplicate categories such as `小学生` and `SL-001`.

### Main Navigation Language Rule (2026-09-20)
- `access-gate.js` injects the Tournament and Data Maintenance links into the main-page navigation after the static HTML loads.
- These injected links must use the current `lk-language` at creation and be refreshed by `app.js` whenever the language toggle changes; never hardcode them in English.

### Training Match Transcription (2026-09-20)
- Transcribed 54 training matches for 2026-09-17 from handwritten notebook images.
- All player names resolved via `displayName` or overrides (ジェイス=LK-0080, ケイツ=LK-0002, etc.).
- 50 matches had `resultStatus: 'Complete'` pushed as pending updates; 4 are genuinely incomplete (no 3-set winner).
- LK-0002 notebookName updated from "ケイシ" to "ケイツ" (pending approval).
- LK-0153 (ケイツ) was a duplicate — user chose to merge into LK-0002 (李 紫妤 ケイシ) and inactivate LK-0153.
- **9/20 transcription**: 45 matches from 荻窪 session. 38 complete, 7 incomplete, 1 draw (福原 2-2 繁田). New players: LK-0154 (岸), LK-0155 (伊従). 長嶺=長嵐(LK-0152), 平田=岡田(LK-0093).

### Admin Match Filter Redesign (2026-09-20)
- Two-row filter layout: Row 1 = player name search (🔍 + text input, filters as you type); Row 2 = date range + status + tournament dropdown.
- Player search matches against player1Name, player2Name, player1Id, player2Id (case-insensitive substring).
- CSS: `.admin-match-filters` is now `flex-direction: column`; `.admin-match-filter-row` for each row.
- Tournament filter is dynamically read from DOM (`detailRow.querySelector('.player-combobox')`) since it's conditionally rendered.

### UAT→PROD Migration Completed (2026-09-20)
- **Full data replacement**: All UAT data pushed to PROD via `/api/bulk-write` endpoint (direct overwrite, no pending changes).
- **PROD data**: 84 players, 1,561 matches, 44 external opponents, 19 clubs, 1 tournament, 47 progress records, 171 rubbers.
- **Worker deployed** with new `/api/bulk-write` admin endpoint for direct collection overwrites.
- **Code merged**: `uat` → `main` (140 commits), GitHub Pages deployed.
- **All category values** normalized to IDs (SL-001–SL-004) in both UAT and PROD.
- 39 players remain unassigned a category — these are mostly inactive/external players.
- Legacy match statuses (Verified, Complete, Transcribed - review) mapped to canonical IDs via `legacyStatusMap` in admin filter.
- **Match completion rule enforced**: 60 matches with < 3 sets were incorrectly marked Verified/Complete → corrected to Incomplete. Rule: `isComplete()` = `player1Sets >= 3 || player2Sets >= 3` (best-of-5, 3 sets to win).
- **Head-to-head setup fix**: `player.js` head-to-head dialog now resolves lookup IDs (PS-001→ドライブ攻撃型, GH-001→横書きショートハンドル, etc.) via `lookupValue()`.

### Player Profile UAT Redesign (2026-09-21)
- Player profiles now lead with a compact three-column identity block: dossier, portrait, and key all-time/latest records.
- The latest match day remains immediately below the profile, followed by bilingual in-page navigation for latest session, statistics, trends, and archive.
- Existing charts, period statistics, tactical matchup analysis, head-to-head views, and full archive are retained; this is a presentation-only UAT change.

### Leaderboard Controls Fix (2026-09-21)
- Index leaderboard tabs and period arrows use delegated click handling rather than direct element handlers, so Month/Year switching and period navigation remain functional after redraws and on touch browsers.
- The yearly leaderboard avatar observer must detect an avatar immediately before a direct player link as well as one before its parent wrapper; otherwise it repeatedly injects portraits and freezes the page.
- Yearly podium rows now use the same `<b>` + `recordSummary()` structure as monthly rows, so avatar, name, and win/loss record align identically in the grid layout.

### Build Info Deployment Fix (2026-09-21)
- `build-info.json` is explicitly unignored and committed. This lets the Pages workflow publish its generated build stamp; the nested UAT `.gitignore` negation also overrides the stale root `gh-pages` ignore rule for `uat/build-info.json`.

### Admin Match Reset Fix (2026-09-21)
- RESET button now explicitly resolves `record.resultStatus` through `resultStatusId()` before setting the `<select>` value, preventing blank result status after reset.
- CLEAR button defaults to `completedStatusId` instead of leaving the select empty.

### Player Profile Lookup Resolution (2026-09-21)
- Opponent playing hand, grip, style, rubber type, and category labels now resolve through `lookupValue()` across all player profile sections: session card details, opponent insight tooltips, period setup analysis, and tactical matchup profile.

### Lookup Data Normalization (2026-09-21)
- Added `scripts/normalize-lookup-ids.js`, which converts legacy player and external-opponent lookup text to canonical `static-data.js` IDs through Worker pending changes.
- UAT normalization is approved and verified: all player and external-opponent lookup values now use canonical IDs, eliminating separate source groups such as `右` and `PH-001`.
- The matching 87 PROD changes are pending approval: 43 Little Kings players and 44 external opponents. No identity or match data changes.

### Analytics Upgrade (2026-09-21)
- Index now has Activity & Competition insights: latest-month activity versus prior month, participation, close-match share, most-active players with opponent diversity, and category matchup volumes.
- Player profiles add Form & Activity insights: last-10 form, 3–2/2–3 close-match record, unique opponents, and sessions attended.
- Head-to-head views add set differential, close-match record, recent-five form, and shared-opponent count alongside their existing timeline, streak, history, and setup context.

### Player-to-Admin Shortcuts (2026-09-21)
- Each player profile offers Add Training Match and Edit Player Profile shortcuts. URL parameters route Admin directly to the training-match form with that player preselected, or to the matching player editor.

### Tournament Data Corrections (2026-09-21)
- 2026全農杯 data was recreated as `2026年度全農杯日本卓球選手権大会（ホープス・カブ・バンビの部）県予選会` (2026-05-03, 川崎市多摩スポーツセンター).
- Its 47 listed finishers have 28 representatives: 3 recommended (`鈴木希華`, `茂田悠稀`, `森本夏愛`) plus the source-sheet representative placements. 茂田翔紀 is ホープス男子1位, not recommended; 三浦健人 is not a representative.
- Corrected external-player names include 下田さくら, 鈴木梨楓, 内田結衣, 中間琴海, 茂田翔紀, 森本陽喜, 蒋修逸, 酬醐宙, 倉田東弥, 森本夏愛, and 鈴木伶奈.
- Admin editor now has `rank`, `recommended`, and `qualified` fields for tournament progress.
- Tournament page displays 推薦 badge for recommended players and 代表 badge for all representatives.

### Tournament Scouting (2026-09-21)
- Tournament detail pages now turn tournament fields into preparation briefs for Little Kings: field size, known vs. unscouted opponents, and representative/recommended priority opponents with documented LK scorelines.
- Tournament details render documented tournament match results by stage; player profiles render an LK-only Tournament Preparation / Field Readiness card for divisions they entered.
- Tournament preparation metrics deliberately remain separate from club-training leaderboards and training statistics; tournament and training results are used only as opponent-scouting context.

### Cadet Boys Results and Tournament UI (2026-09-22)
- UAT tournament `TOURNAMENT-0002` now has verified published-result progress records for Cadet 13U Boys (7 representatives) and Cadet 14U Boys (8 representatives plus 2 recommended players). Little Kings involvement is recorded for `LK-0005` (13U), `LK-0009` (14U Top 16), and `LK-0046` (14U Top 16).
- Added lookup `TP-011` for bilingual `ベスト16 / Top 16` tournament outcomes in `static/tournament-results.json` and regenerated `static-data.js`.
- The boys’ full bracket fields are not yet imported: currently UAT contains result/Little Kings records only, not all 105 13U and 143 14U participants. A review CSV exists locally for the supplied bracket PDF; do not use it as runtime data.
- Tournament index/detail UI was refreshed: Competition Hub hero and featured event, event scoreboards, division navigation/panels, Little Kings outcomes, and source-club snapshots. Card outcomes now use `rank`, `recommended`, and `result` instead of the obsolete `seed` field.

### Grade Lookup Display Fix (2026-09-22)
- Stored grade IDs such as `GR-002` must never be shown to users. Public player profiles and tournament field tables resolve them through the bilingual `grades` lookup (`2年生` / `2nd year`).
- Admin player-list and grade-history displays resolve grade IDs to labels; its dynamic grade selector and annual progression now retain grade IDs as values while showing labels.

### Tournament Match Results Presentation (2026-09-22)
- Documented tournament matches now appear immediately after the tournament overview and Little Kings highlights, before notes and full division fields.
- The former dense match rows are score cards that show round/date, both players, winner emphasis, and the score; LK names remain links to player profiles.
- Match cards prefer the full name snapshot saved on each tournament-match record (`player1Name` / `player2Name`) over a potentially abbreviated current profile display name.
- Tournament match results use the same `match-card` layout as internal training results (date, tournament-round badge, W/L markers, score, and context) rather than a separate tournament-only card pattern.
- Each Little Kings tournament highlight card now summarizes any documented event matches for that player: win/loss record, match count, and player-perspective scoreline(s).

### Recent Training Match Promotions (2026-09-27)
- The 65 verified matches from 2026-09-24 and 62 verified matches from 2026-09-27 were accepted in UAT and promoted to PROD through `scripts/uat-to-prod.js`.
- PROD now has 1,733 matches. The 2026-09-27 batch (`LKM-20260927-001`–`062`) is live and verified: 59 `RS-001` Completed and 3 `RS-002` Incomplete (`岡田 2-0 山本`, `福原 2-0 井関2`, `萩谷 2-0 ケイツ`).
- Import inputs and repeat-safe UAT scripts: `scripts/training-matches-2026-09-27.txt` and `scripts/import-training-matches-2026-09-27.js`.

### Training Match Import (2026-10-01)
- The 60 2026-10-01 training matches (`LKM-20261001-001`–`060`) were accepted in UAT and promoted through the safe PROD overlay. `scripts/import-training-matches-2026-10-01.js` / `scripts/training-matches-2026-10-01.txt` are repeat-safe.
- A subsequent approved UAT correction updated `LKM-20261001-007`, `LKM-20261001-041`, and `LKM-20261001-058` in PROD on 2026-10-02. The corrected opponent is 長島(向); UAT and PROD were verified identical after the safe overlay.
- 諏訪光 is confirmed as `LK-0090` (current display name 諏訪免). The duplicate `土屋 3-2 石塚` source row is intentionally imported once. Three short scores (`坪内父 2-0 金子`, `向井 1-1 吉川`, `岡崎 2-0 下田`) are `RS-002` Incomplete; the remaining 57 are `RS-001` Completed.

### UAT/PROD Data Alignment (2026-09-27)
- On user confirmation, treated UAT as final and reran the full `scripts/uat-to-prod.js` collection sync. The five differing 2026-09-27 match records now match UAT in PROD, including the UAT-recorded 諏訪鬼 identities.
- Post-sync audit found zero record-level differences across clubs, players, matches, external opponents, tournaments, tournament matches, tournament progress, and rubbers.
- **Future promotion rule:** never replace PROD collections with UAT collections directly. `scripts/uat-to-prod.js` now defaults to a diff-only preview, reports UAT-only/changed/PROD-only IDs, preserves PROD-only records, and overlays UAT records only with explicit `--apply`. It also preserves PROD history unless `--clear-history` is explicitly supplied.
- Applied the safe overlay on 2026-10-01: no PROD-only records existed. UAT added `LK-0156` (井関) and updated `LK-0065`, `LK-0090`, five 2026-09-27 matches, and `TP-0261`; all collections now use the UAT version for matching IDs without deleting PROD-only records.
- PROD→UAT synchronization on 2026-10-01 mirrored the current PROD player collection only after comparison found no UAT-only player records. It brought UAT profiles for 笹岡 (`LK-0088`), 青山 (`LK-0032`), and 諏訪免 (`LK-0090`) into exact parity with PROD, including canonical equipment, grade, category, and grade-history updates.

### Grade-History Normalization (2026-09-27)
- Player grade-history entries must store canonical lookup IDs while public UI resolves those IDs to bilingual labels. Directly displaying `GR-001` / `SL-002` is a renderer defect, not a reason to denormalize stored data.
- `scripts/normalize-lookup-ids.js` now normalizes nested `gradeHistory[].grade` and `gradeHistory[].schoolLevel` values. The 10 UAT player normalization changes (including 金子 / `LK-0016`) were accepted and synced to PROD; blank historical grades remain blank and are never inferred.
- `player.js` now resolves grade-history values through `lookupValue('grade', ...)` and `lookupValue('schoolLevel', ...)`, matching the profile dossier display rule. The fix is merged into both `main` and `uat`; pushing each branch deploys its respective site.

### Junior Tournament Field (2026-10-01)
- UAT tournament `TOURNAMENT-0003`: `令和8年度 全日本卓球選手権大会（ジュニアの部）神奈川県予選会`, 2026-09-26 at ひらつかサン・ライフアリーナ, Junior Boys singles only, 9 representative places.
- Stage one submitted 107 UAT changes: tournament, 23 school/club records, and 83 external players. After acceptance, submitted the 88 Junior Boys field/progress records (`TP-0206`–`TP-0293`) as a second UAT-review batch.
- Documented results for LK-0093 (岡田琉生明) are accepted in UAT: `TM-0010` Round 2, 3-1 win over 荒井日夏太 (`EXT-0263`, 綾瀬高); `TM-0011` Round 3, 1-3 loss to 吉川隼人 (`EXT-0265`, 日大高). The accepted tournament, field, and matches were promoted to PROD through `scripts/uat-to-prod.js`.
- Promotion wrote 78 clubs, 86 Little Kings players, 290 external opponents, 3 tournaments, 11 tournament matches, and 293 progress records. Before overwrite PROD had 87 Little Kings players; one PROD-only player was removed because UAT (the approved source) contained 86. Confirm intended player counts before future full collection overwrites.

### Tournament Progress Editor (2026-10-01)
- UAT `admin.js` tournament-progress editor now includes division, rank, result, recommended, qualified, wins, losses, draws, and eliminated alongside tournament/player selection.
- Tournament and player controls are ID-backed searchable comboboxes. They store IDs and present the current language’s primary name with ID as secondary context. Result stores a tournament-result lookup ID and displays the preferred-language label.
- Division is a text combobox seeded with the selected tournament’s known divisions. On save, player name, club name, school level, and grade snapshots are refreshed automatically from the selected player; they are not free-text editable history fields.
- Fixed the progress-editor render failure: the division input’s datalist is assigned with `setAttribute('list', ...)`, not the read-only HTMLInputElement `list` property.
- Added canonical tournament-result lookup IDs `TP-012`–`TP-016` for `1回戦`–`5回戦` (`Round 1`–`Round 5`), so the Progress Result dropdown remains ID-backed and bilingual.

### Admin Save Context (2026-10-01)
- UAT `admin.js` now preserves the current top-level tab, sub-tab, selected record, and page scroll position after saving training matches, tournament matches, tournament progress, players, clubs, tournaments, and external players. `refreshWorkspace(stayId)` sets selection before reload so the current editor remains open whenever the saved record is already public.
- Tournament Progress now has a live text search across player name/ID, tournament, division, and club, in addition to the existing ID-backed tournament and player filters. Combobox selection events also refresh the list immediately.
- Tournament Progress layout places its filters/search above the Add Progress button, with the result list below both controls.

### Player ID Display (2026-10-01)
- UAT player profiles now include the canonical player ID in the dossier (`Player ID` / `選手ID`) so it can be copied and used in admin/data references.

### Player-to-Admin Shortcuts (2026-10-02)
- The player-profile Edit Player Profile shortcut uses `editPlayer=<LK-ID>`. Admin recognizes this explicit launch parameter (while retaining legacy `playerId` links), selects the exact player editor, and scrolls it into view on narrow layouts.

### OpenCode 2 CLI + VS Code Setup (2026-10-02, PC 1)
- Installed `@opencode/cli` **v2.0.21** globally with npm → `C:\Users\rick\AppData\Roaming\npm\opencode.ps1`.
- **npm 11 blocks postinstall scripts**, so a plain `npm install -g @opencode/cli` does NOT select the native binary. Use:
  `npm install -g --allow-scripts=@opencode/cli @opencode/cli`
- Windows package managers (winget/scoop/choco) are **not supported** by OpenCode — use npm, the curl installer, or the standalone binary zip.
- Visual Studio Code **1.140.0** (User setup) installed via `winget install --id Microsoft.VisualStudioCode -e --source winget`.
- Extension `sst-dev.opencode-v2` **v0.1.1** ("OpenCode Beta", the V2 extension) installed via `code --install-extension sst-dev.opencode-v2`.
- No `opencode auth login` needed — credentials (Google Gemini API key, OpenAI OAuth) are already in the shared SQLite DB used by the Desktop app (`opencode auth list` confirms).
- **The VS Code extension `sst-dev.opencode-v2` is NOT usable with CLI 2.0.21** — do not debug it again. Verified four faults: (1) its sidebar view never registers a provider (`registerWebviewViewProvider` = 0 hits → "There is no data provider registered"); (2) `spawn("opencode", ...)` without `shell:true` fails with ENOENT on Windows because npm only creates `.cmd`/`.ps1` shims; (3) it waits for a stdout line starting with `opencode server listening` while v2 prints `server listening on ...`; (4) it calls the **V1** server API (`/config`, `/session`, `/agent`, `/project/current`) while V2 serves `/api/*` behind `OPENCODE_PASSWORD` auth. Two local patches were applied to `dist\extension.js` (backup `dist\extension.js.bak`) for faults 2–3, but fault 4 is architectural — extension updates overwrite patches anyway.
- **Working path in VS Code: run `opencode` in the integrated terminal** (full TUI).
- Other editors (Zed/JetBrains/Neovim) connect through ACP: configure them to run `opencode acp`. Docs: https://opencode.ai/v2/docs/cli/acp
- V2 docs are the source of truth: https://opencode.ai/v2/docs/ (`/docs/` paths without `/v2/` are V1).

### Agents Shared Between Desktop GUI and CLI (2026-10-02)
- **Agents are config files, not GUI state.** The Desktop GUI and the CLI/TUI read identical files, so GUI agents need **no setup** to be reused in VS Code — just launch `opencode` from the project root.
- Verified by running `opencode serve` with `cwd` = project and querying `/api/agent`: **all 12 agents load**.
  - From `opencode.json` legacy `agent` map: `gemini-flash`, `gemini-lite`, plus `build`/`plan` overrides
  - From `.opencode/agents/*.md`: `debugger`, `pro-specialist`, `reviewer`
  - Builtins: `build`, `plan`, `general`, `explore` (+ hidden `compaction`, `title`, `summary`)
  - From `.opencode/commands/*.md`: `draft-plan`, `final-plan`, `free-build`
- **Folder matters.** Launching from `C:\Users\rick` returns only the 7 builtins and drops every custom agent — discovery walks from cwd up to the project root.
- Global `~/.config/opencode/opencode.jsonc` currently holds only a plugin; `~/.config/opencode/agents/` does not exist. Create that directory to make an agent available in every project.
- V1 syntax still works: `agent`/`provider`/`permission` (singular) are normalized in memory, and V1 agent frontmatter `permission:` auto-translates to `permissions`. No rewrite required.
- **`compaction.tail_turns` is ignored in V2** (accepted-but-unsupported field) — the project's `opencode.json` sets `tail_turns: 15`; use `compaction.keep.tokens` if a token budget is wanted.
- Verification recipe: `opencode serve --port <N>` with cwd = project, then `opencode api get /api/agent --server <url>` with env `OPENCODE_PASSWORD=<password printed by serve>`. Auth is `OPENCODE_PASSWORD`, **not** `Authorization: Bearer`. Agents load asynchronously — poll for a few seconds before concluding they are missing.

### TUI Model Default and Keybinds (2026-10-02)
- `opencode.json` now sets top-level `"model": "opencode/mimo-v2.6-flash-free"` (matches the Desktop GUI's selected model). Verified: a plain `opencode run` with no `--model` flag prints `build · mimo-v2.6-flash-free`, so the top-level `model` **overrides** `agent.build.model` (`google/gemini-3.8-flash`).
- The CLI shares the GUI's model catalog — **65 models**: 9 free OpenCode Zen (incl. `mimo-v2.6-flash-free`, `longcat-2.5-preview-free`), 18 OpenAI (incl. `gpt-5.6-sol`, `gpt-5.6-terra`, `gpt-6-luna`, `gpt-6.1-sol`), 38 Google. No extra authentication required — credentials live in the shared SQLite DB.
- Agents still pin their own models and those are independent of the session model: `build`/`gemini-flash` → `gemini-3.8-flash`, `plan`/`gemini-lite` → `gemini-3.5-flash-lite`, `debugger`/`reviewer` → `openai/gpt-5.6-luna`, `pro-specialist` → `openai/gpt-5.5-pro`.
- Keybinds (leader = `ctrl+x`): `ctrl+x m` or `/models` → model list; `ctrl+x a` → agent list; `shift+tab` → next agent; `ctrl+p` → command palette; `f2` → cycle recent models; `ctrl+f` → favorite (inside model dialog); `ctrl+a` → provider list (inside model dialog).
