# REPLOOP

**Small Reps. Daily Momentum.**

REPLOOP is a mobile-first Next.js demo app (`max-w-[430px]`) for short, guided beginner bodyweight workouts. There is no login and no database; user state is stored locally in `localStorage`.

> **Demo data notice:** Squad friends (**Sam**, **Jordan**, and **Priya**) are simulated, hardcoded seed entries in [`src/lib/squad.ts`](src/lib/squad.ts). There is no multiplayer backend.

## Tech Stack

From [`package.json`](package.json):

- **Framework:** Next.js `^15.5.31` (App Router)
- **UI:** React `^19.3.1`, `react-dom` `^19.3.1`, `lucide-react` `^0.475.0`
- **Styling:** Tailwind CSS `^3.4.17`, PostCSS `^8.4.49`, Autoprefixer `^10.4.20`
- **Font:** `@fontsource-variable/manrope` `^6.0.0` (loaded locally as `"Manrope Variable"`)
- **Language / Tooling:** TypeScript `^5.7.3` (`strict: true`), ESLint `^8.57.1`, `eslint-config-next` `^15.5.31`

## What the App Does

### Routes

| Route | Source | Behavior |
| --- | --- | --- |
| `/` | [`src/app/page.tsx`](src/app/page.tsx) | Welcome / Demo landing screen with 3 feature highlights, saved session count (when `> 0`), and **Explore Demo** button. Navigates to `/onboarding` if `onboarding.status === "pending"`, otherwise `/home`. Does not read the `?invite=squad` query param. |
| `/onboarding` | [`src/app/onboarding/page.tsx`](src/app/onboarding/page.tsx) | Optional setup form for nickname (max 24 chars), daily time (`3m`, `5m`, `10m`), and equipment (`none`, `chair`, `mat`). Shows a live recommended workout preview. **Skip** sets status to `"skipped"` (unless already `"completed"`). |
| `/home` | [`src/app/home/page.tsx`](src/app/home/page.tsx) | Dashboard with time-of-day greeting (plus optional nickname), total wins and weekly active days pill, hero workout card (**One Small Win**, **Today's Win Done**, or **Comeback Mode**), **Preview: 4 days away** demo toggle, 7-day activity grid, **Ask Loop AI** card, and the 3 core **Beginner loops**. |
| `/workout/[id]` | [`src/app/workout/[id]/page.tsx`](src/app/workout/[id]/page.tsx) | Guided workout player statically generated for all 4 workout IDs (unknown IDs render [`src/app/not-found.tsx`](src/app/not-found.tsx)). |
| `/squad` | [`src/app/squad/page.tsx`](src/app/squad/page.tsx) | Shared 90-minute weekly mission, interactive SVG **Squad World**, simulated friend breakdown, local cheer reactions (`clap`, `power`, `spark`), and **Invite a friend** share/copy link button (`/?invite=squad`). |
| `/progress` | [`src/app/progress/page.tsx`](src/app/progress/page.tsx) | 4 summary metric cards, 7-day activity bar chart, deduplicated session log, **Start Next Session** link, and two-step **Reset local demo data** control. |
| `POST /api/ask-loop-ai` | [`src/app/api/ask-loop-ai/route.ts`](src/app/api/ask-loop-ai/route.ts) | Single-turn movement tips endpoint backed by the Gemini `generateContent` REST API when configured, with rule-based safety guardrails and offline fallback. |

Bottom navigation ([`src/components/BottomNav.tsx`](src/components/BottomNav.tsx)) links between **Home** (`/home`), **Squad** (`/squad`), and **Progress** (`/progress`).

### Guided Workouts

Defined in [`src/lib/workouts.ts`](src/lib/workouts.ts):

| ID | Title | Focus | Moves | Sum of Move Durations | `estimatedMinutes` |
| --- | --- | --- | --- | --- | --- |
| `morning-wake-up` | Morning Wake-Up | Mobility | 5 | 180s (`3 min`) | 3 |
| `desk-reset` | Desk Reset | Posture & Core | 4 | 150s (`2:30`) | 3 |
| `first-sweat` | First Sweat | Full Body | 5 | 210s (`3:30`) | 4 |
| `comeback-reset` | 5-Min Comeback Reset | Comeback | 5 | 300s (`5 min`) | 5 |

- **Recommendation rule (`pickRecommendedWorkoutId`):** `equipment === "chair"` with `dailyTime !== "10m"` picks `desk-reset`; `dailyTime === "3m"` picks `morning-wake-up`; otherwise picks `first-sweat`. Without saved preferences, `computeStats` rotates through `WORKOUTS[totalSessions % WORKOUTS.length]`.
- **Comeback Mode:** Appears on `/home` when the **Preview: 4 days away** toggle is on, or when the user has not completed a session today and `daysSinceLastSession >= 3`. It offers `comeback-reset` and greets `Welcome back, {nickname || "Riya"}.`.
- **Player behavior ([`src/components/WorkoutPlayer.tsx`](src/components/WorkoutPlayer.tsx)):**
  - Auto-starts on mount with a circular SVG countdown ring, segmented progress bar, form cue, breathing note, and toggleable easier option.
  - Tracks active time only (in ms, excluding paused intervals and 0-second gaps) sampled every `200ms`.
  - Intermediate moves auto-advance after `550ms` when their timer reaches `0`.
  - **Complete Workout** and **Replay move** unlock only on the final move after its timer reaches `0`.
  - Exiting early opens a confirmation dialog and does not log the session.
  - Each mounted player gets a unique `sessionId`, protected by an in-memory `completedRef` lock and repository deduplication so each session counts once.

### Simulated Squad World

Defined in [`src/lib/squad.ts`](src/lib/squad.ts) and rendered by [`src/components/SquadWorld.tsx`](src/components/SquadWorld.tsx):

- **Weekly goal:** `90 min` (`WEEKLY_MISSION_MINUTES = 90`).
- **Daily cap:** `30 min` per member per local day (`MAX_DAILY_MEMBER_MINUTES = 30`).
- **Simulated members (hardcoded seeds):**
  - **Sam** (`SM`, `isDemoFriend: true`): `30` min base, last active `"2 days ago"`, initial reactions `{ clap: 2, power: 1, spark: 1 }`
  - **Jordan** (`JR`, `isDemoFriend: true`): `30` min base, last active `"Yesterday"`, initial reactions `{ clap: 3, power: 2, spark: 0 }`
  - **Priya** (`PR`, `isDemoFriend: true`): `29` min base, `todayMinutes: 12`, last active `"Today"`, initial reactions `{ clap: 2, power: 1, spark: 2 }`
  - **Riya** (`RY`, `isSelf: true`, replaced by saved onboarding nickname if set): `0` base min; computed from the user's completed sessions over the last 7 local days (`Math.ceil(durationSec / 60)` per session, capped at `30` min/day). Initial reactions `{ clap: 1, power: 0, spark: 1 }`.
- Because the 3 simulated friends start at `30 + 30 + 29 = 89` min, completing 1 user workout unlocks the `90 min` milestone and **Everyone contributed** badge.
- **World stages:** Stage 1 (`Quiet Seed`, `< 30` min), Stage 2 (`First Sprouts`, `30–59` min), Stage 3 (`Grove Awakening`, `60–89` min), Stage 4 (`Full Bloom`, `>= 90` min).
- **Celebrations & cheers:** Auto-plays a confetti burst once when unlocked (`celebrationSeen` flag), with a manual **Replay** button. Toggling cheer reactions updates local state and triggers a floating emoji pulse in the SVG scene.
- **Invite flow:** Tries `navigator.share`, then `navigator.clipboard.writeText`, then `document.execCommand("copy")`, then displays a selectable URL (`${window.location.origin}/?invite=squad`).

### Ask Loop AI

Implemented in [`src/components/AskLoopAiCard.tsx`](src/components/AskLoopAiCard.tsx), [`src/lib/loopAi.ts`](src/lib/loopAi.ts), and [`src/app/api/ask-loop-ai/route.ts`](src/app/api/ask-loop-ai/route.ts):

- Shows 3 quick-question chips: `"Which loop fits today?"`, `"Make moves easier"`, and `"Restart after days off"`.
- Accepts free-text questions up to `360` characters and sends `{ question, context }` (nickname, dailyTime, equipment, recommendedWorkoutTitle, totalSessions). Note: `POST /api/ask-loop-ai` only includes `recommendedWorkoutTitle`, `dailyTime`, `equipment`, and `totalSessions` in the prompt sent to Gemini.
- **Guardrails before calling Gemini:** Regex checks (`DIET_PATTERN`, `MEDICAL_OR_PAIN_PATTERN`) intercept diet, nutrition, weight-loss, pain, injury, and medical questions and return a rule-based offline reply instead.
- **Gemini call:** Reads `GEMINI_API_KEY` and `GEMINI_MODEL` from server environment variables. Calls `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent` with `x-goog-api-key`, `temperature: 0.4`, `maxOutputTokens: 400`, `cache: "no-store"`, and an `8000ms` timeout.
- **Output check & fallback:** If either env var is missing, the request fails/times out, the output is empty, or `isUnsafeAiOutput()` matches diet/weight-loss/medical claims, it returns a rule-based reply labeled **Offline guide**. Successful Gemini replies pass through `ensurePainStopReminder()` and are labeled **Loop AI**.
- Displays the safety note: `"Stop if you feel pain. No diet or medical advice."`

### Local Persistence

Implemented in [`src/lib/repository.ts`](src/lib/repository.ts) behind the `RepLoopRepository` interface in [`src/lib/types.ts`](src/lib/types.ts):

- Stored under `localStorage` key `reploop:state:v2` (falls back to reading legacy key `reploop:state:v1` if `v2` is absent).
- Sanitizes loaded state, trims nicknames to 24 characters, validates enums and reaction counts, and deduplicates `completedSessions` by `sessionId`.
- Date bucketing and rolling 7-day calculations in [`src/lib/stats.ts`](src/lib/stats.ts) use the browser's local timezone (`YYYY-MM-DD`).
- **Reset local demo data** on `/progress` clears saved sessions, onboarding state, squad reactions, `celebrationSeen`, and `previewDaysAway`, removes `reploop:state:v1`, sets `hasSeenWelcome: true`, and records `lastResetAt`.

## Styling & Accessibility

- Dark theme tokens in [`tailwind.config.ts`](tailwind.config.ts) and [`src/app/globals.css`](src/app/globals.css): `#050706` background, `#0E1410`→`#151F16` card gradient, `#B7FF00` accent, `#101800` accent ink, `#F4F7F2` primary text, `#A4AEA5` secondary text.
- `PrimaryButton` / `PrimaryLinkButton` ([`src/components/PrimaryButton.tsx`](src/components/PrimaryButton.tsx)) is commented to keep one primary lime button visible per screen.
- Includes `@media (prefers-reduced-motion: reduce)` rules that collapse animation and transition durations.
- Uses semantic labels and ARIA attributes (`aria-label`, `aria-live`, `aria-pressed`, `aria-current`, `role="switch"`, `role="dialog"`, `role="img"`).

## Scripts & Configuration

Scripts defined in [`package.json`](package.json):

```bash
npm run dev       # next dev
npm run build     # next build
npm run start     # next start
npm run lint      # next lint
npm run typecheck # tsc --noEmit
```

Optional server environment variables for live **Ask Loop AI** responses (if omitted, the app uses the rule-based offline guide):

```env
GEMINI_API_KEY=
GEMINI_MODEL=
```
