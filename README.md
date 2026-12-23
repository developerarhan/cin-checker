# CIN & LLPIN Checker

A client-side web app for checking the format of Indian **Corporate Identification Numbers (CIN)** and **Limited Liability Partnership Identification Numbers (LLPIN)** and decoding what each valid code means. Built with React, TypeScript (strict mode), Vite, plain CSS design tokens, and Vitest — no backend, database, login, or UI library.

> **Format check only.** "Valid" means the format is correct, not that the company or LLP exists in Ministry of Corporate Affairs (MCA) records. Foreign IDs (`FCRN` / `FLLPIN`) are not supported. Everything runs locally in your browser; nothing is sent to a server.

## Features

- **Paste or upload:** Enter one number per line (supports `Ctrl+Enter` / `Cmd+Enter`), or upload a `.txt` or `.csv` file (max 5 MB) to fill the same text box.
  - For `.csv` files, the column headed `CIN` or `LLPIN` (case-insensitive) is selected; otherwise, the first column is used. Invalid values are kept visible so you can fix them.
- **Explicit check flow:** Results appear only after clicking **Check numbers** (or **Try sample data**), and hide immediately if the input is edited or replaced.
- **Exact error locations:** Invalid lines highlight the failing character range(s) with 1-based positions (for example, `Positions 7–8: "XX" is not a recognised MCA state/UT code.`).
- **LLPIN honesty:** Listing status, state, incorporation year, and company type are not encoded in an LLPIN and always show **`Not encoded`**.
- **Warnings & helpful suggestions:**
  - All-zero serial numbers (`000000` in CIN, `0000` in LLPIN) are treated as valid with a warning.
  - Lowercase input is accepted and converted to uppercase.
  - LLPINs missing a hyphen (e.g. `AAA1234`) or using an en-dash/em-dash are marked invalid with a suggested corrected form (`AAA-1234`).
- **Accessible dark UI:** Mobile-first from `360px` wide (cards on mobile, table on tablet/laptop), `color-scheme: dark`, WCAG AA contrast, icon + text status badges (`Valid` / `Invalid` / `Warning`), keyboard navigation, and `prefers-reduced-motion` support.
- **Large input handling:** Truncates very long single lines with a **Show full line** toggle and paginates 1,000+ line batches in slices of 100 rows while keeping summary counts live across all lines.

## Validation Rules Summary

### CIN (21 characters)
| Position | Rule |
|---|---|
| `1` | `L` (Listed) or `U` (Unlisted) |
| `2–6` | 5 digits (`0–9`, NIC industry code) |
| `7–8` | 2-letter MCA state/UT code (accepts paired forms `OR`/`OD`, `TG`/`TS`, `UR`/`UT`, `CT`/`CG`; see [src/data/mcaCodes.ts](src/data/mcaCodes.ts)) |
| `9–12` | 4-digit year of incorporation (`1850` to current year) |
| `13–15` | 3-letter MCA company type code (`FLC` shows `"FLC (meaning not confirmed)"`; `ULL` and `ULC` are marked unverified in code comments) |
| `16–21` | 6 digits (`0–9`, ROC registration number; `000000` warns) |

### LLPIN (8 characters)
| Position | Rule |
|---|---|
| `1–3` | 3 letters (`A–Z`) |
| `4` | ASCII hyphen `-` (missing hyphen or Unicode dash is invalid with a suggestion) |
| `5–8` | 4 digits (`0–9`; `0000` warns) |

> Note: Code definitions in [src/data/mcaCodes.ts](src/data/mcaCodes.ts) document their sources and mark unverified entries (`FLC`, `ULL`, `ULC`). Unsourced state/type alternates (`BH`, `ME`, `MI`, `PN`, `LA`, `NPO`, `NPN`) are excluded.

## Project Structure

```text
src/
├── App.tsx                       # App state, explicit check flow, filters, pagination
├── main.tsx                      # Entry point
├── data/
│   └── mcaCodes.ts               # Single source of truth for state & company type codes
├── lib/                          # Pure TypeScript validation & parsing (no React)
│   ├── types.ts                  # Discriminated union result types (no `any`)
│   ├── normalize.ts              # Line splitting, blank skipping, trim, uppercase, classifier
│   ├── validateCin.ts            # 21-char CIN validator
│   ├── validateLlpin.ts          # 8-char LLPIN validator
│   ├── checkLine.ts              # Single-line dispatcher
│   ├── checkBatch.ts             # Multi-line checker + summary counts
│   ├── parseUploadedFile.ts      # Browser-only .txt / .csv parser
│   ├── sampleData.ts             # Clearly labelled sample list
│   └── __tests__/                # Vitest unit tests (54 tests across 7 files)
├── components/                   # Small, accessible UI components
└── styles/
    ├── tokens.css                # Dark theme design tokens
    └── global.css                # Mobile-first layout & component styles
test-files/                       # Manual QA sample files + expected-results.md
```

## Getting Started

```bash
npm install
npm run dev
```

### Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start Vite dev server |
| `npm test` | Run Vitest unit tests once (`vitest run`) |
| `npm run test:watch` | Run Vitest in watch mode |
| `npm run typecheck` | Run TypeScript strict check (`tsc --noEmit`) |
| `npm run build` | Typecheck and build production bundle to `dist/` |
| `npm run preview` | Preview the production build locally |

## Manual QA Test Files

Sample files for manual upload testing live in [`test-files/`](test-files/) with hand-calculated counts and expected outcomes in [`test-files/expected-results.md`](test-files/expected-results.md):

- `valid.txt` — mix of valid CINs and LLPINs
- `mixed.txt` — valid lines, blank lines, lowercase, extra spaces, and one of each error
- `companies.csv` — `Company Name,CIN` with quoted commas and invalid entries kept visible
- `no-header.csv` — headerless CSV with numbers in the first column
- `empty.txt` — empty file rejection check
- `long-list.txt` — 1,000 lines for pagination and responsiveness
- `long-line.txt` — 200-character line for wrapping and expand toggle
- `wrong-type.pdf` — unsupported extension rejection check

## Deployment (Vercel)

- **Build command:** `npm run build`
- **Output directory:** `dist`
- No environment variables or server configuration required.
