# React 19 migration plan

> Status: planned on 2026-11-27, based on a read-only assessment of `develop` at `bcafeb214`. PR 1, PR 1b and PR 2 are merged. PR 3 is in review. PR 4 has not started.

## Goal

Move the app from React 18.3.1 to React 19 in small, safe PRs.

## How to use this plan

- This plan is a guide, not a contract. Expect it to change as we learn more.
- PRs can be split, merged or added when new problems show up. There is no fixed number of PRs.
- File lists, counts and versions were true on 2026-11-27. Check them again at the start of each PR.
- When the plan changes, update this file in the same PR, so it stays true.
- Only these rules stay fixed: libraries go before React 19, every PR is safe to ship on its own, and every PR runs the standard checks.

## Ground rules

- Stay on React 18 until PR 4. Only PR 4 changes `react` and `react-dom`.
- PRs 1 to 3 upgrade libraries to versions that support both React 18 and 19. Each one ships and is tested on its own.
- PR 1b removes old libraries that React 19 does not require. It is cleanup, so it never blocks PR 4.
- One PR, one scope. Every branch starts from the latest `develop` and targets `develop`.
- `.npmrc` sets `legacy-peer-deps=true`, so npm will not warn about peer conflicts. Check versions by hand with `npm ls`.
- Install with npm 11, as `engines` in `package.json` asks. npm 10 deletes the `libc` fields from `package-lock.json`, and CI on Linux needs them to pick the right native packages. If your npm is older, use `npx -y npm@11 install ...`.
- CI does not run typecheck, and `next build` ignores type errors. Every PR checks that it adds no new `tsc` errors compared with `develop` (see [Type error check](#type-error-check)).

## PR overview and dependencies

| Step | Group | Title | Branch | Target | Depends on |
|---|---|---|---|---|---|
| Phase 0 | none | Baseline checks | none | none | none |
| PR 1 | Needed before React 19 | `chore(deps): upgrade small libraries for React 19 support` | `feature/react-19-small-libs` | `develop` | Phase 0 |
| PR 1b | Good to have | `chore(deps): remove framer-motion and prop-types` | `feature/react-19-remove-old-libs` | `develop` | Phase 0 |
| PR 2 | Needed before React 19 | `feat(deps): upgrade MUI X date pickers to v7` | `feature/react-19-date-pickers-v7` | `develop` | Phase 0 |
| PR 3 | Needed before React 19 | `feat(auth): upgrade Auth0 React SDK to v2` | `feature/react-19-auth0-v2` | `develop` | Phase 0 |
| PR 4 | Core upgrade | `feat(deps): upgrade React and React DOM to 19` | `feature/react-19-core` | `develop` | PR 1, PR 2, PR 3 merged |
| Phase 5 | none | Final regression testing | none | none | PR 4 |

```
Phase 0 (baseline)
  ├── PR 1  small libraries ──┐
  ├── PR 2  date pickers v7 ──┼──> PR 4  React 19 ──> Phase 5 (regression)
  ├── PR 3  Auth0 v2 ─────────┘
  └── PR 1b remove old libraries (cleanup, does not block PR 4)
```

- PR 1, PR 1b, PR 2 and PR 3 are independent. They can be built, reviewed and merged in any order, or in parallel.
- PR 4 starts only after PR 1, PR 2 and PR 3 are merged into `develop`. It does not wait for PR 1b. No stacked branches are needed.

### Why libraries go first

- If React 19 lands first, the old `react-content-loader` loses its animation and gradient, and Auth0 v1 and `material-ui-popup-state` v4 run on a React version they do not support.
- `.npmrc` sets `legacy-peer-deps=true`, so npm would not warn about any of this.
- Upgrading libraries first, while still on React 18, keeps every merge safe to ship. This is also the order React's own upgrade guide recommends.

## Standard checks

Every PR runs these. PR sections below only list extra checks.

- [ ] `npm run lint:errors`
- [ ] `npm test`
- [ ] `npm run build`
- [ ] `npm run build-storybook`
- [ ] `npm run test:e2e`
- [ ] No new `tsc` errors compared with `develop` (see [Type error check](#type-error-check))
- [ ] No new React warnings in the browser console on the pages this PR touches

### Type error check

`develop` already has type errors, so compare the lists, not the counts.

Commit or stash your work first, including untracked files (`git stash -u`). `tsc` compiles every `.ts` file in the folder, so an untracked file could hide an error that a clean checkout would show. Step 2 stops if any are left. Run all steps in the same shell (bash or zsh), so the function below stays defined.

1. Define a helper. It saves the full error list with line numbers. It stops if `tsc` did not finish: `tsc` exits with 0 when there are no errors and 2 when there are type errors, so any other code means it crashed or did not run.

```sh
tsc_list() {
  npx tsc --noEmit --incremental false > "$1.raw" 2>&1
  code=$?
  if [ "$code" -ne 0 ] && [ "$code" -ne 2 ]; then
    echo "tsc did not finish (exit $code). See $1.raw" >&2
    return 1
  fi
  grep "error TS" "$1.raw" | sort > "$1"
}
```

2. Start on your PR branch. Build the baseline on the commit where your branch left `develop` (the merge base), with its own packages. Using the merge base, not the latest `develop`, means changes made on `develop` after you branched never show up as your errors. Each step runs only if the one before it worked, so a failed switch or install never writes a baseline from the wrong commit:

```sh
[ -z "$(git status --porcelain)" ] && git fetch origin && git switch --detach "$(git merge-base origin/develop HEAD)" && npm ci && tsc_list /tmp/tsc-baseline.txt
```

3. Build the same list on your PR branch, with its packages installed:

```sh
git switch <your-branch> && npm ci && tsc_list /tmp/tsc-pr.txt
```

4. Compare without line numbers, so moved code does not show up as a new error. Each list is sorted again after the line numbers are removed, so errors that swap places in a file still match. Lines starting with `>` are new errors and must be fixed:

```sh
diff <(sed -E 's/\([0-9]+,[0-9]+\)//' /tmp/tsc-baseline.txt | sort) <(sed -E 's/\([0-9]+,[0-9]+\)//' /tmp/tsc-pr.txt | sort)
```

5. Compare with line numbers. Step 4 misses an error that is fixed in one place and added again in another place in the same file. Files this PR does not change keep their line numbers, so a `>` line in those files is always a new error. In files this PR changes, a `>` line is either moved code or a new error, so check each one by hand:

```sh
diff /tmp/tsc-baseline.txt /tmp/tsc-pr.txt
```

- The baseline and PR files have different names, so a PR run never overwrites the baseline. They live in `/tmp`, so they are never committed.
- Rebuild the baseline any time you merge or rebase `develop` into your branch, because that moves the merge base. Nobody needs to share the file.

---

## Phase 0: Baseline checks (no PR)

**Outcome:** Known starting numbers, so later PRs can prove nothing got worse.

### Tasks

- [x] Pull the latest `develop` and run `npm ci`
- [x] Build the type error baseline with steps 1 and 2 of [Type error check](#type-error-check) (on 2026-11-27 and again on 2026-11-30: 92 errors in 37 files)
- [x] Run `npm test` (on 2026-11-27: 25 files, 253 tests, all pass)
- [ ] Run the other standard checks and note any failure as pre-existing
- [ ] Open key pages in dev and note the existing console warnings
- [ ] Share the numbers in the PR 1 description for reference. Each PR still builds its own type error baseline from its merge base with `develop`.

---

## PR 1: Upgrade small libraries for React 19 support

**Branch:** `feature/react-19-small-libs` · **Target:** `develop` · **Depends on:** Phase 0

**Outcome:** The small libraries that break on React 19 are upgraded, while still on React 18.

### Packages

| Package | From | To | Why |
|---|---|---|---|
| `react-content-loader` | 5.1.4 | 7.1.2 | v5 sets `defaultProps` on a function component. React 19 ignores them, so the loader loses its animation and gradient. Peer range of 7.1.2: `react >=18`. |
| `material-ui-popup-state` | 4.1.0 | 5.3.7 | v4 only supports up to React 18. Peer range of 5.3.7: `react >=16.8 <20`, `@mui/material >=5 <10`. |

### Files

- `package.json`, `package-lock.json`
- `next.config.js`: adds `transpilePackages: ['material-ui-popup-state']`
- `vitest.config.mts`: adds `server.deps.inline: ['material-ui-popup-state']`

These were checked and need no change: `ProjectLoader.tsx`, `InfoIconPopup.tsx` and `CustomTooltip/index.tsx`. The imports they use (`bindHover`, `bindPopover`, `HoverPopover`, `usePopupState` from `/hooks`) are the same in v5.

### Tasks

- [x] Upgrade `react-content-loader` to 7.x
- [x] Check that v7 no longer uses `defaultProps`. It does not: v7 sets its defaults inside the component, and they match v5 (`animate`, `gradientRatio` 2, `speed` 1.2, `title`). `ProjectLoader.tsx` needs no change.
- [x] Upgrade `material-ui-popup-state` to 5.x and fix imports if paths changed. No paths changed.
- [x] Make `material-ui-popup-state` v5 load on the server and in tests. Its `.mjs` files import MUI v5 folders such as `@mui/material/Popover`, which plain Node ESM cannot resolve. Without the two config changes above, `npm run build` fails on `/sites/[slug]/[locale]/mangrove-challenge` and `YearHeader.test.tsx` fails to load.

### Testing

Results on 2026-11-30, on `develop` at `65ef98740` plus this PR:

- [x] `npm ls react react-dom react-content-loader material-ui-popup-state`: `react` and `react-dom` 18.3.1, `react-content-loader` 7.1.2, `material-ui-popup-state` 5.3.7
- [x] `npm run lint:errors`: pass
- [x] `npm test`: 25 files, 253 tests, all pass
- [x] `npm run build`: pass
- [x] `npm run build-storybook`: pass
- [x] Type error check: 92 errors on `develop` and on this PR, no new ones
- [ ] `npm run test:e2e`: not run yet
- [ ] No new React warnings in the browser console: check on the preview deploy
- [ ] Project list skeleton loader animates with the same colors: check on the preview deploy
- [ ] Info icon popup and custom tooltip open on hover and close on leave: check on the preview deploy

### Acceptance criteria

- [x] Still on React 18
- [ ] Loaders and tooltips look and behave as before

### Risks and blockers

- Low risk.
- Known small change: v7 removed the `interval` prop and animates the gradient with a slide instead of moving the stops. The short pause at the start of each shimmer sweep is gone, so the sweep runs without a break. There is no prop to bring the pause back. Colors and speed are the same.
- No blockers.

---

## PR 1b: Remove framer-motion and prop-types

**Branch:** `feature/react-19-remove-old-libs` · **Target:** `develop` · **Depends on:** Phase 0 · **Blocks:** nothing

**Outcome:** Two old libraries are gone. This is cleanup: neither one breaks on React 19, so PR 4 does not wait for it.

### Packages

| Package | From | To | Why |
|---|---|---|---|
| `framer-motion` | 2.9.5 | removed | Its peer range (`>=16.8`) allows React 19, but it is from 2020 and used in one place only. A CSS keyframe does the same job. |
| `prop-types` | 15.x | removed | `pages/_error.js` is a function component, so React 19 ignores its `propTypes`. Nothing breaks, the check just stops running. |

### Files

- `src/features/common/ContentLoaders/Projects/GlobeLoader.tsx` (plus a new SCSS module)
- `pages/_error.js`
- `package.json`, `package-lock.json`

### Tasks

- [x] In `GlobeLoader.tsx`, replace `motion.div` with a `div` and a CSS keyframe: move down 20px and back, 1s, ease-in-out, repeat forever
- [x] Keep `aria-busy` and the live region in `GlobeLoader.tsx` as they are
- [x] Remove `framer-motion` from `package.json`
- [x] Remove the `propTypes` block and import from `pages/_error.js`, then remove `prop-types` from `package.json`
- [ ] Run `npm run knip` to confirm nothing else uses the removed packages

### Testing

- [ ] Standard checks
- [ ] Globe loader bounces as before

### Acceptance criteria

- [x] `framer-motion` and `prop-types` are no longer in `package.json`
- [ ] Globe loader looks and behaves as before

### Risks and blockers

- Low risk. The globe animation is a visible change, so compare side by side. Revert this PR on its own if needed.
- No blockers.

---

## PR 2: Upgrade MUI X date pickers to v7

**Branch:** `feature/react-19-date-pickers-v7` · **Target:** `develop` · **Depends on:** Phase 0

**Outcome:** All date fields run on a date picker that supports React 19, while still on React 18.

### Packages

| Package | From | To | Why |
|---|---|---|---|
| `@mui/x-date-pickers` | 5.0.20 | 7.x | v5 and v6 only support React 18. v7 supports React 19 and still works with MUI core v5 and date-fns v2. |

MUI core v5, `date-fns` v2 and `AdapterDateFns` stay as they are.

### Files

- `src/features/user/Account/CancelModal.tsx`
- `src/features/user/Account/EditModal.tsx`
- `src/features/user/Account/PauseModal.tsx`
- `src/features/user/ManageProjects/components/DetailedAnalysis.tsx`
- `src/features/user/ManageProjects/components/ProjectCertificates.tsx`
- `src/features/user/ManageProjects/components/ProjectSpending.tsx`
- `src/theme/themeStyles.ts`
- `package.json`, `package-lock.json`

### Tasks

- [x] Upgrade `@mui/x-date-pickers` to the latest 7.x (7.29.4)
- [x] Replace `renderInput={(props) => <TextField {...props} />}` with `slotProps={{ textField: { ... } }}`
- [x] Move extra TextField props (`required`, `fullWidth`, `id`, `helperText`, `error`) into `slotProps.textField`
- [x] In `EditModal.tsx`, pass the custom `MaterialTextField` with `slots={{ textField: MaterialTextField }}`
- [x] Rename `inputFormat` to `format`
- [x] Check the MUI X v6 and v7 migration guides for any other renamed props used in these files. Found one: `CalendarPicker` is now `DateCalendar`, and its `date` prop is now `value` (`CancelModal.tsx`, `PauseModal.tsx`).
- [x] Rename theme overrides in `src/theme/themeStyles.ts` to the v7 names (`MuiDateCalendar`, `MuiYearCalendar`, `.MuiPickersYear-yearButton`) so the leaf green colours apply again. Also set `height: auto` on year-only pickers, because v7 gives `DateCalendar` a fixed 336px height that left a large gap in the dialog.
- [x] Keep `react-hook-form` wiring as it is and confirm the field value is still a `Date`. `AdapterDateFns` in v7 still uses date-fns v2 and returns `Date`.
- [x] Do not change `renderInput` in `EditProfileForm.tsx`, `DonationLinkForm.tsx` and `SpeciesListTable.tsx`. Those belong to MUI `Autocomplete`, not the date picker. The `Autocomplete` in `EditModal.tsx` is also left as it is.
- [x] Keep the field label as the dialog title. v5's `MobileDatePicker` used `label` as the toolbar title, but v7 always shows "Select date", in English for every language. Pass the same text as the label with `localeText={{ toolbarTitle: ... }}` on each `MobileDatePicker` (5 pickers in 4 files).

### Testing

Results on 2026-12-07, on `develop` at `e69bc59b0` plus this PR at `9ac41b226`:

- [x] `npm ls @mui/x-date-pickers`: 7.29.4, one copy. `react` stays 18.3.1.
- [x] `package-lock.json` keeps its 88 `libc` entries, and differs from `develop` only in the date picker entries
- [x] `npm run build`: pass
- [x] `npm run build-storybook`: pass
- [x] Type error check: 92 errors in 37 files, the same as `develop`, no new ones
- [x] ESLint, Vitest and Playwright: pass in CI on `9ac41b226`
- [ ] No new React warnings in the browser console: check on the preview deploy
- [ ] For each date field: open the picker, pick a date, hit the min and max dates, trigger the required error, submit, and confirm the saved value
- [ ] Check date display in at least English and German
- [ ] Each date dialog shows the field label as its title (for example "Year", or "Jahr" in German), not "Select date"
- [ ] Year dialogs (Project Spending, Protection started in) are compact, and the selected day and year use leaf green
- [ ] Check the mobile picker on a small screen

### Acceptance criteria

- [ ] Still on React 18
- [ ] Every date field saves the same values as before
- [ ] No `renderInput` or `inputFormat` left on date pickers

### Risks and blockers

- Medium risk. The visible changes come from v7 itself: renamed theme overrides, a fixed calendar height, and a new default dialog title. No unit tests cover these forms, so manual testing matters.
- Dates are picked from the calendar only, as before. All four fields use `MobileDatePicker`, whose field was read-only in v5 and stays read-only in v7. v7 also removes the pencil icon in the dialog, which switched to a keyboard view.
- `src/utils/language/getLanguageName.ts` still takes its `Locale` type from `@date-io/date-fns` 1.3.13. It works, but could use `Locale` from `date-fns` and drop that package later.
- No blockers.

---

## PR 3: Upgrade Auth0 React SDK to v2

**Branch:** `feature/react-19-auth0-v2` · **Target:** `develop` · **Depends on:** Phase 0

**Outcome:** Login, logout and token refresh run on an Auth0 SDK that supports React 19, while still on React 18.

### Packages

| Package | From | To | Why |
|---|---|---|---|
| `@auth0/auth0-react` | 1.12.1 | 2.31.0 | v1 only supports up to React 18 and is no longer maintained. |

### Files

- `pages/_app.tsx`
- `pages/sites/[slug]/[locale]/login.tsx`
- `pages/sites/[slug]/[locale]/profile/projects/new-project.tsx`
- `pages/sites/[slug]/[locale]/claim/[type]/[code].tsx`
- `src/features/common/VerifyEmail/VerifyEmail.tsx`
- `src/features/common/Layout/Navbar/microComponents/SignInButton.tsx`
- `src/hooks/useAuthSession.ts`
- `src/hooks/useInitializeAuth.ts`
- `src/hooks/useProfileErrorHandler.ts`
- `src/hooks/useInitializeUser.test.ts`
- `package.json`, `package-lock.json`

### Tasks

- [x] Upgrade `@auth0/auth0-react` to the latest 2.x
- [x] In `_app.tsx`, move `redirectUri` and `audience` into `authorizationParams={{ redirect_uri, audience }}`
- [x] In `_app.tsx`, add `useRefreshTokensFallback={true}` to keep today's behavior (v2 defaults to `false`)
- [x] In the 7 `loginWithRedirect` calls, move `redirectUri`, `ui_locales` and the other login params into `authorizationParams`, renaming `redirectUri` to `redirect_uri`
- [x] Add one shared helper for these 7 calls: `redirectToAuth0Login` in `useAuthSession.ts`. `useAuthSession` no longer returns `loginWithRedirect`.
- [x] In `useAuthSession.ts`, change `logout({ returnTo })` to `logout({ logoutParams: { returnTo } })`
- [x] Check that `getAccessTokenSilently` options and the `AppState` type still match v2. In v2 it returns `string | undefined`, so `useInitializeAuth.ts` stores `null` when no token comes back.
- [x] Update Auth0 mocks in hook tests if their shape changed

### Testing

- [ ] Standard checks
- [ ] On a preview deploy with the real Auth0 tenant:
  - [ ] Log in from the navbar, login page, verify email page, claim code page and new project page
  - [ ] After login, land on the page you started from
  - [ ] Log out and land on the right URL
  - [ ] Reload while logged in and stay logged in
  - [ ] Token refresh works after the access token expires
  - [ ] Impersonation works
  - [ ] Auth0 login page shows the app language (`ui_locales`)
  - [ ] A session created before the upgrade still works, or the user is asked to log in once (write down which)

### Acceptance criteria

- [ ] Still on React 18
- [ ] All auth flows above work as before on the preview deploy

### Risks and blockers

- High risk. This touches every logged-in user. Merge at a quiet time and be ready to revert.
- Blocker: the preview URL must be in the Auth0 allowed callback, logout and web origin lists.

---

## PR 4: Upgrade React and React DOM to 19

**Branch:** `feature/react-19-core` · **Target:** `develop` · **Depends on:** PR 1, PR 2 and PR 3 merged into `develop`

**Outcome:** The app runs on React 19 with no new type errors and no regressions.

### Packages

| Package | From | To |
|---|---|---|
| `react` | 18.3.1 | 19.x latest (19.3.1 on 2026-11-27) |
| `react-dom` | 18.3.1 | same as `react` |
| `@types/react` | 18.3.27 | 19.x latest |
| `@types/react-dom` | 18.3.7 | 19.x latest |

`next` stays on 16.4.6. It already supports React 19 in the Pages Router.

### Files

- `package.json`, `package-lock.json`
- `src/features/user/Profile/ContributionsMap/Markers/index.tsx`
- `src/features/user/Profile/ContributionsMap/Markers/DonationClusterMarker.tsx`
- `src/utils/superclusterConfig.ts`
- Any other file that the `tsc` diff or the codemod flags

### Tasks

- [ ] Branch from `develop` after PR 1, PR 2 and PR 3 are merged
- [ ] Upgrade the 4 packages above
- [ ] Run `npm ls react react-dom @types/react @types/react-dom` and confirm one version of each
- [ ] Run `npx types-react-codemod@latest preset-19 ./pages ./src` and review every change
- [ ] Change `RefObject<MapRef>` to `RefObject<MapRef | null>` in the 3 files above
- [ ] Fix any other new type errors from the `tsc` diff
- [ ] Do not refactor `forwardRef` or add new React 19 APIs in this PR

### Testing

- [ ] Standard checks
- [ ] Phase 5 checklist on the PR preview deploy

### Acceptance criteria

- [ ] `react`, `react-dom` and their types are on 19.x, one copy each
- [ ] No new type errors compared with `develop`
- [ ] Phase 5 passes on the preview deploy

### Risks and blockers

- Low to medium risk. The number of new type errors is unknown until install.
- React 19 no longer re-throws errors caught by error boundaries. Confirm Sentry still gets them (Phase 5).
- In dev, StrictMode renders slightly differently in React 19. Watch the console.
- Blocker: PR 1, PR 2 and PR 3 must be merged first.

---

## Phase 5: Final regression testing (no PR)

**When:** On the PR 4 preview deploy before merge, then again on staging after merge.

**Outcome:** Confidence that React 19 is safe to release.

### Checklist

- [ ] Projects map and project list, on the planet tenant and one other tenant, in at least 2 locales
- [ ] Project details: video (`react-player`), image stories (`react-insta-stories`), carousels (`react-slick`, `swiper`)
- [ ] Donation flow end to end
- [ ] Profile: contributions map, TPO projects list (`react-lazyload`), donation receipts
- [ ] Manage projects: project list (lazy loading), site geometry upload (`react-dropzone`), all date fields
- [ ] Account modals: edit, pause, cancel, reactivate
- [ ] Login, logout and token refresh
- [ ] Throw a test error on the client and on the server, and confirm each reaches Sentry once
- [ ] No hydration warnings and no new React warnings in the console

### Acceptance criteria

- [ ] Every item passes, or has an issue logged and fixed before release

---

## Good to have (not blocking)

- Replace `react-lazyload` (unmaintained, only supports up to React 18) with native lazy loading or `IntersectionObserver`.
- Replace `forwardRef` with `ref` as a prop (6 files).
- Upgrade `eslint-plugin-react-hooks` to the version with React Compiler rules.
- Fix the 92 existing type errors and add typecheck to CI.
- Review `react-insta-stories` v3 and `react-player` v3.

## No change needed

- `next` 16.4.6 already supports React 19 in the Pages Router.
- MUI core v5, Emotion, `next-intl`, `react-hook-form`, `zustand`, `react-map-gl`, `@sentry/nextjs`, Testing Library and Storybook already support React 19.
- `react-dropzone` 11 sets `defaultProps` on its component, but its hook applies the same defaults itself.
- App code uses none of the APIs removed in React 19. `forwardRef`, `Context.Provider` and `useId` keep working.
