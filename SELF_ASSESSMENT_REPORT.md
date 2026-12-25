# SELF_ASSESSMENT_REPORT.md — PA#5 Harness and AI dossier

Submitted by: Nguyễn Hoài Phú — 22120269, CSC13008 class CQ2024/31, PA#5

Submission file name: `22120269_85.zip`

The PA#4 version of this file is kept in the history at tag `pa4-submitted`.

## Self-assessment

Total I claim: 85 / 100

| # | Criterion | Max | I claim | Evidence |
|---|---|---|---|---|
| 1 | The rules file and how it changed | 15 | 14 | `CLAUDE.md`, 74 lines: commands (the same as HARNESS.md section 3 and `ci.yml`), stack, conventions, and never lists about this product (never edit or skip a test, never build SQL from strings, never call VNPay outside its sandbox). 14 commits from 2026-11-03 to 2026-12-25, one row each in HARNESS.md section 4. Lines that trace to an incident: `595e6c2` (incident 1), `f92d568` (incident 3), `83d3b52` (incidents 6 and 7), `7e8d209` (incident G), `1f385d7` (incident H). **−1:** six of the 14 commits were made on one day, 2026-12-22, some of them weeks after the incident they answer; the reason for `5b523f2` was not written down when it was committed. |
| 2 | Gates that run and can fail | 25 | 20 | `npm run format:check`, `npm run lint` and `npm test`, one command each from the root, all exit 0 (69/69 tests) in a normal clone of `cf5d896` (AI-LOG Prompt 55); output on the final commit: `checks/gates-final.txt`. CI runs the same three commands on every push (`.github/workflows/ci.yml`). Each one went red on CI and was turned green by a commit: format, run #1 → `a743800`; test, run #2 → `cca5383`; lint, run #4 → `95bf39b` (`checks/ci-runs.png`, links in HARNESS.md section 2). No `.skip`, `.only`, `eslint-disable` or `continue-on-error`. One assertion was loosened, with the reason in the message of `cca5383`. **−5:** CI, the formatter check and the server lint exist only since PA#5, so `checks/ci-runs.png` shows no run from an earlier milestone; the client lint has never been red on CI; the contract check runs only by hand; `server/test/` is neither formatted nor linted. |
| 3 | Self-review: what the harness caught | 25 | 23 | HARNESS.md section 5: seven incidents from PA#3, PA#4 and PA#5, each with what the assistant produced, the check that caught it, the commit of the fix, and the rule added or why none was needed. Caught by a gate: 1 (ESLint), 5 (CI run #2), 7 (`format:check` in a fresh clone). Incident 6 is a gate change proposed by the assistant that broke `npm test` for the marking machine while CI stayed green: `c2854d2` → `a498bad`. **−2:** incident 1 was fixed before each commit, so no commit shows the wrong code, only the AI-LOG entries and the split files; incidents 3, 4 and 6 were caught by reading, not by a gate. |
| 4 | AI-LOG.md for the whole project | 20 | 16 | `AI-LOG.md`: dated entries for PA#2, PA#3, PA#4 and PA#5, each with the tool and the request; the file changed in 81 commits from 2026-11-03 to 2026-12-25. The PA#2 and PA#3 entries are byte for byte those of `pa2-submitted` and `pa3-submitted` (checked in Prompt 46, 47). Later corrections are new dated entries (Prompt 53, 54). Concrete Changed/Rejected lines: Prompt 4, 4b, 4c (`vnp_TxnRef`), Prompt 22 (missing VNPay secrets), Prompt 32 (`${…}` in SQL), Prompt 53b. **−4:** most Rejected lines say "không có"; a Markdown formatter rewrote submitted entries during PA#4 and I restored them only in `f1c1d30`; the entries for Prompts 17–28c name the wrong database (corrected in Prompt 28); some PA#4 entries still have unfilled `[…]` placeholders. |
| 5 | Human gates | 10 | 9 | HARNESS.md section 6: eight steps that one command cannot undo (seeding the app database, push, commit, tags, zip, repository visibility, reminder e-mails, VNPay payments), with who runs each and where it is recorded; the never lines are in `499bedf` and `7e8d209`. Work I kept: the server rules in `CLAUDE.md` (`481d086`, AI-LOG 2026-12-05, no tool) and the order code sent to VNPay (AI-LOG Prompt 4, 4b, 4c, Rejected). The only env file in the history is `server/.env.example`, with placeholders; the real secrets on my machine were compared with `git log --all -p` and none appears (AI-LOG Prompt 54). **−1:** only rules stop the assistant from committing or pushing; no hook or setting blocks it, and it did both when I asked. |
| 6 | Commit history of the harness | 5 | 3 | Since 2026-12-22 each rule, gate and log change is its own commit with a reason: `595e6c2`, `06be3b8`, `e7cf8c5`, `e84c347`, `575d2a1`, `83d3b52`. **−2:** in PA#3 and PA#4 `AI-LOG.md` was mostly committed together with the feature; the CI, formatter and server lint gates all arrived between 2026-12-22 and 2026-12-25; three messages are wrong: `06be3b8` still says `<N>`, `142fee1` says Prompt 51 for Prompt 50, `8f846bf` says Prompt 54 for Prompt 53. |

## What I did not manage

- No CI before PA#5. Two tests that were wrong on Linux from the day they were written (2026-12-05) were found only on 2026-12-22, by CI run #2.
- The contract check (`node tools/check-each.mjs`) is not in CI.
- There is no pre-commit hook, and nothing but `CLAUDE.md` stops the assistant from committing or pushing.
- If `server/.env.test` is missing on my machine, `npm test` uses `server/.env` and wipes the app database. The script prints which file it uses but does not stop; only a rule forbids it (`036dc99`).
- The ESLint rule for SQL catches only a template written directly inside `query(...)`, not a string joined with `+` or built in a variable first.

## What I would do differently

- Set up CI on Linux with the first test, installed and configured like the marking machine (HARNESS.md section 7).
- Add the formatter check and `.gitattributes` on the first day, instead of one commit that reformats 58 files (`a743800`).
- Write the rule on the day of the incident. The export mistake came back in Prompts 10, 14, 15 and 34 before it became a rule in `595e6c2`.
- Commit `AI-LOG.md` separately from the code, and fill its placeholders right after each prompt.
