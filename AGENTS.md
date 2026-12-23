# CIN & LLPIN Checker

## Goal
A web page where CAs, lawyers and business owners paste a list of CINs and LLPINs
(one per line) and see what each one means. It must be usable the first time
with no instructions, and look ready to go live on filesure.in.

## Results for each line
- Valid or not; if not, exactly what is wrong and where
- Company or LLP
- Listed or unlisted
- State
- Year of incorporation
- Company type
An LLPIN does not encode listing status, state, year or type. Never guess them; show "Not encoded".
"Valid" means the format is correct, not that the company exists. Say this on the page.

## Input
- Primary: paste or type, one number per line
- Secondary: upload a .txt or .csv file, which fills the same text box
- Files are read in the browser only. Nothing is sent to a server.

## Tech stack
- React + TypeScript (strict mode), built with Vite
- Plain CSS with design tokens. No UI library.
- Vitest for tests
- No backend, database or login. Deploy on Vercel (build: `npm run build`, output: `dist`)

## Code rules
- Validation logic is pure TypeScript in `src/lib/`, separate from components
- State and company type codes live in one data file, with sources in comments
- No `any`. Small components with clear names.
- Write tests for every validation rule

## Design rules
- Mobile-first; works from 360px wide
- Never show validity by colour alone; add an icon or text
- Keyboard accessible, readable contrast
- Handle empty input, wrong input, very long lines and 1,000+ lines

## How to work
- Show a plan and wait for approval before large changes
- Work in small steps; run tests and the build after each
- Do not invent CIN rules. If unsure, say so and ask.
- Ask before adding a package or deleting files