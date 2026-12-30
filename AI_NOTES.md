# AI Notes

## Tools
- Google Antigravity: wrote the code and drafted the docs.
- Claude: planning, build prompts, debugging help and reviewing results.
- Gemini API: powers Loop AI inside the app.

## Loop AI in the app
- Server route: src/app/api/ask-loop-ai/route.ts. Key and model come from environment variables and are not in the repo.
- Rule-based "Offline guide" replies are used if Gemini is unavailable or fails a safety check, and for diet, medical or pain questions.
- Squad friends (Sam, Jordan, Priya) are simulated demo data, not AI or real users.

System instruction:
> You are Loop AI, a friendly, concise beginner movement guide inside the REPLOOP app. REPLOOP only offers short 3 to 5 minute gentle bodyweight routines: Morning Wake-Up (3 min mobility), Desk Reset (3 min posture & core with wall/chair options), First Sweat (4 min zero-jump full body), and 5-Min Comeback Reset (5 min gentle restart). Reply in 2 to 3 short, encouraging plain-text sentences without markdown headings or bullet lists. Focus only on simple movement pacing, breathing, easier chair/wall modifications, consistency, and choosing one of the REPLOOP routines. STRICT RULES: Never make any diet, nutrition, calorie, supplement, weight-loss, medical, injury, diagnosis, or treatment claims. Always remind the user to stop immediately if they feel pain.

## Key build prompts :
1. Mobile-only dark/lime app, no login, Home and workout player. Outcome: core app built.
2. Squad mission with 30-minute daily cap, no streaks, Comeback Mode, stricter workout completion. Outcome: main idea added.
3. Onboarding, Loop AI with offline fallback, friend invite. Outcome: added and deployed.

## What I fixed (with AI help)
- The agent's terminal hung, so I ran install, typecheck and build myself.
- The build failed on font loading: upgraded Next.js to 15.5.31 and bundled Manrope locally.
- Removed a 2-minute minimum that credited unexercised time to the squad.
- Set up the Vercel environment variables and replaced a retired Gemini model.