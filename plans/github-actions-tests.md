# Plan: run the tests in GitHub Actions

Status: approved, and built on `feature/github-actions-tests`.

## Context

`CLAUDE.md` and `SPEC.md` ask for GitHub Actions to run the tests on every change, but `.github/workflows/` is empty. The study screen is merged, and the next work is the builder, so adding the checks now means the builder is tested as it goes in. This swaps steps 2 and 3 of the Proposed build order (Paul chose this). The outcome is a pass or fail check on every pull request. Nothing is published.

## Workflow

One new file, `.github/workflows/test.yml`, with one job on `ubuntu-latest`:

1. Check out the code.
2. Set up Node 24 with the npm download cache.
3. `npm install -g npm@12.2.3`, the version in `packageManager`.
4. `npm ci`
5. `npm test` (its `pretest` script generates the validator, so it runs first)
6. `npm run typecheck`
7. `npm run build`
8. `npx playwright install --with-deps chromium`
9. `npm run e2e` (`playwright.config.ts` already handles `CI`, and both projects use Chromium)
10. On failure only, upload `test-results/`, which holds the traces, kept for 7 days.

## Decisions

| # | Decision | Recommendation and why | Alternative |
|---|---|---|---|
| D1 | When it runs | Pull requests, and pushes to `main`. | Every push: runs twice for a branch with a pull request. |
| D2 | Jobs | One job. Simple, and the suite is small. | Separate unit and browser jobs: quicker feedback, but installs twice. |
| D3 | Node version | 24. Supported by Angular 22, and supported for longer than 22. | 22 matches your computer (22.24), but its support ends in April 2027. |
| D4 | npm version | Install 12.2.3, so CI installs the way your computer does. | Use the npm bundled with Node: one step fewer, but a different major version. |
| D5 | Action versions | Pin `actions/checkout` (v7.0.1), `actions/setup-node` (v7.2.0) and `actions/upload-artifact` (v7.0.2) by commit SHA, with the version in a comment. A moved tag cannot change what runs. Updates are manual. | Pin by `@v7`: gets fixes automatically, but trusts the tag. |
| D6 | Permissions | `contents: read`, no secrets. | Default token permissions: more than tests need. |
| D7 | Limits | 15 minute timeout. A newer push to a pull request cancels the older run. | No limits: a hung run can last hours. |

**Cost:** GitHub's billing docs say standard runners are free for public repositories, and this repository is public. No payment method is needed.

## Documents

- `plans/github-actions-tests.md`: a copy of this plan, written first.
- `SPEC.md`: swap steps 2 and 3 of the build order, and update the status line.
- `ARCHITECTURE.md`: replace "No workflow exists yet".
- `README.md`: one line under "Test it" saying the checks run on pull requests.

## Steps

1. Create branch `feature/github-actions-tests`.
2. Add the plan copy, the workflow and the document changes.
3. Run `npm test`, `npm run typecheck`, `npm run build` and `npm run e2e` locally.
4. Commit, push and open a pull request. **Approving this plan approves these.** You merge it.

## Verification

- All local commands pass.
- The workflow run on the pull request passes. I will read its log to confirm that the unit tests and both browser sizes actually ran. Anything that fails only on Linux gets reported before a fix that changes app behavior.

## Not included

- Publishing to Cloudflare and any credentials (step 4).
- Requiring the check before merging. This is a repository setting you can turn on after the first passing run.

## Changes made while building

- The first run on Linux found labels sticking out past the side edges of the picture, because of wider fonts. Paul approved a fix in this pull request: labels near a side now move inwards (`picture-slide.css`), with a wide-font layout test.
