# Tooling dependency audit for #1060

The full npm audit on 2026-12-08 counted 40 affected packages on card `dev` at
`c7aada8d`. The updated lockfile has 25, all in development tooling. npm counts
packages affected indirectly by a vulnerable dependency too, so package totals
and counts of unique advisory IDs differ.

| Audit | Critical | High | Moderate | Low | Total |
| --- | ---: | ---: | ---: | ---: | ---: |
| PR #1053 baseline, full tree | 1 | 5 | 51 | 3 | 60 |
| Fresh `dev` baseline, full tree | 1 | 4 | 35 | 0 | 40 |
| Updated lockfile, full tree | 0 | 4 | 21 | 0 | 25 |
| Updated lockfile, shipped tree | 0 | 0 | 0 | 0 | 0 |

[Original CI audit](https://github.com/Venosta-web/lovelace-growspace-manager-card/actions/runs/43520127372/job/132212001986)

## Fixed

- ESLint and other tooling now resolve `cross-spawn` 7.1.2. All three
  `cross-spawn` advisories cleared.
- ESLint 10.16.0 and typescript-eslint 8.75.0 resolve `minimatch` 11.0.12
  through ESLint, `@eslint/config-array`, and
  `@typescript-eslint/typescript-estree`. The publishing copy of `minimatch`
  remains open below.
- Vitest, its Playwright browser provider, and its two coverage providers
  resolve to 5.0.5. The `@vitest/browser`, `@vitest/ui`, and
  `@vitest/mocker` advisories cleared.

## Deferred

The production Rollup build reaches `html-minifier-next` 2.1.8 through
`@lit-labs/rollup-plugin-minify-html-literals` 0.2.0, whose range is `^2.1.3`.
The 9.1.3 override skipped minification on several Lit files because template
placeholders no longer matched. That build failed release validation, and
removing the plugin also failed the release minification check. Follow up when
Lit supports a patched minifier, or evaluate a replacement against template
rendering, HACS release validation, and the existing bundle budget.
[GHSA-9wmg-23wv-h297](https://github.com/advisories/GHSA-9wmg-23wv-h297)

Publishing reaches the other three packages through
`semantic-release` 25.0.3 → `@semantic-release/npm` 13.1.5 → `npm` 11.21.3.
npm ships these copies inside its own tarball. 11.21.3 was the latest release
in the plugin's supported npm 11 range at the time of this audit.

| Bundled dependency path under `npm/node_modules` | Follow-up | Advisories |
| --- | --- | --- |
| `glob` 13.0.6 | Update the publishing dependency chain when it bundles a patched glob and re-audit the bundled copy. | [GHSA-3g3m-2fjr-6pw4](https://github.com/advisories/GHSA-3g3m-2fjr-6pw4), [GHSA-qxr8-q827-836c](https://github.com/advisories/GHSA-qxr8-q827-836c), [GHSA-c6wh-w8c3-cv3g](https://github.com/advisories/GHSA-c6wh-w8c3-cv3g) |
| `minimatch` 10.2.5 | Recheck the bundled copy when npm ships a patched minimatch, even if the lint copy remains clean. | [GHSA-g3hv-75wg-m249](https://github.com/advisories/GHSA-g3hv-75wg-m249), [GHSA-c859-jr93-m5j4](https://github.com/advisories/GHSA-c859-jr93-m5j4) |
| `tar` 7.5.22 | Update the publishing dependency chain once it bundles tar 8.0.2 or newer and verify both publishing plans on Node 22. | [GHSA-25mm-r35j-6hgm](https://github.com/advisories/GHSA-25mm-r35j-6hgm), [GHSA-mhqm-9wj8-w7r4](https://github.com/advisories/GHSA-mhqm-9wj8-w7r4), [GHSA-jmj2-9c5q-vw73](https://github.com/advisories/GHSA-jmj2-9c5q-vw73), [GHSA-hqgx-p3r3-2cfg](https://github.com/advisories/GHSA-hqgx-p3r3-2cfg), [GHSA-gvrf-jx37-rjv5](https://github.com/advisories/GHSA-gvrf-jx37-rjv5), [GHSA-6wwr-g865-f46r](https://github.com/advisories/GHSA-6wwr-g865-f46r), [GHSA-4pf9-5fpx-xmr6](https://github.com/advisories/GHSA-4pf9-5fpx-xmr6), [GHSA-3wwj-8j6r-q339](https://github.com/advisories/GHSA-3wwj-8j6r-q339), [GHSA-98v3-7xjr-fg83](https://github.com/advisories/GHSA-98v3-7xjr-fg83), [GHSA-wpwg-r92p-fjjh](https://github.com/advisories/GHSA-wpwg-r92p-fjjh), [GHSA-rgjp-p5j7-w36x](https://github.com/advisories/GHSA-rgjp-p5j7-w36x), [GHSA-qv2w-fc3h-pm27](https://github.com/advisories/GHSA-qv2w-fc3h-pm27), [GHSA-p96f-8xj2-g85p](https://github.com/advisories/GHSA-p96f-8xj2-g85p), [GHSA-mpg7-vg3p-wc3m](https://github.com/advisories/GHSA-mpg7-vg3p-wc3m), [GHSA-ffhw-4r4q-5cwv](https://github.com/advisories/GHSA-ffhw-4r4q-5cwv), [GHSA-7c32-79xj-j3jp](https://github.com/advisories/GHSA-7c32-79xj-j3jp), [GHSA-72fp-85cc-g945](https://github.com/advisories/GHSA-72fp-85cc-g945), [GHSA-ph3c-p786-j4rp](https://github.com/advisories/GHSA-ph3c-p786-j4rp), [GHSA-xm6h-2993-3ch9](https://github.com/advisories/GHSA-xm6h-2993-3ch9), [GHSA-9hmx-4f52-v64x](https://github.com/advisories/GHSA-9hmx-4f52-v64x), [GHSA-9239-v992-p74f](https://github.com/advisories/GHSA-9239-v992-p74f), [GHSA-5qxq-cgm8-6j7r](https://github.com/advisories/GHSA-5qxq-cgm8-6j7r), [GHSA-343g-5v7x-x325](https://github.com/advisories/GHSA-343g-5v7x-x325) |

Repeat the full and shipped audits with `npm run audit:ci`, and use
`npm audit --json` for the individual advisory IDs and lockfile paths.
