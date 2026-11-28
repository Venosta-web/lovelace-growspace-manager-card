## [1.3.3](https://github.com/Venosta-web/lovelace-growspace-manager-card/compare/v1.3.2...v1.3.3) (2026-11-28)

### Bug Fixes

* **deps:** update the shipped Zod dependency from 4.4.3 to 4.6.6 for [CVE-2023-54404](https://github.com/advisories/GHSA-mrhx-c7xc-m3w5), in which validating an oversized constrained collection could exhaust memory. Also refresh `fflate` from 0.8.2 to 0.8.3 for [GHSA-px8p-9vwx-vf98](https://github.com/advisories/GHSA-px8p-9vwx-vf98); it reaches the tree only through `@types/three` and is not bundled. ([#1056](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/1056))

## [1.3.2](https://github.com/Venosta-web/lovelace-growspace-manager-card/compare/v1.3.1...v1.3.2) (2026-11-03)

### Bug Fixes

* **irrigation:** fix settings saves rejected by Growspace Manager 1.2.4 at `active_steering_phase`. Ordinary settings saves no longer submit the live steering phase; deliberate phase overrides use `set_steering_phase` instead.

## [1.3.1](https://github.com/Venosta-web/lovelace-growspace-manager-card/compare/v1.3.0...v1.3.1) (2026-08-26)


### Bug Fixes

* **camera:** make snapshot viewer vertically scrollable ([381a974](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/381a97401456871a024523cf9cc1b24f73d4985d))
* **irrigation:** avoid echoing unchanged pump flow rate ([57b0b33](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/57b0b33c35d64b0e0b4d15b44cd5c81624b45fbd))
* **irrigation:** correct hero trigger label ([0de1dad](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/0de1dad6a89a2fbba0481c6d95088a5615c4dad0))

# [1.3.0](https://github.com/Venosta-web/lovelace-growspace-manager-card/compare/v1.2.1...v1.3.0) (2026-08-26)


### Bug Fixes

* **analytics:** keep graph wall out of card editor ([1f244d3](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/1f244d31ccaefe85eeadde609be4381bc14efd3f))
* **analytics:** make the Env Graph Wall actually fullscreen ([e49c3d4](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/e49c3d4ecb8899522ed37a483a2429374dc73921)), closes [#756](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/756)
* **camera:** preserve desktop snapshot stage height ([14e09ab](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/14e09abdfb6d242353251175e01f6cffca4a5b42))
* **crop-steering:** give P0 its own phase window ([483fa5b](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/483fa5bbb8f5fba1109fc01dc745b7039e3061c5)), closes [#7e57c2](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/7e57c2)
* **irrigation:** add pump flow rate input ([d80e219](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/d80e219da0423d40e3889962bf6a36192859e069))
* **irrigation:** expose P2 stop buffer dependency ([0291aae](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/0291aae6c3eb135bd0a144a128e70b5f8f27f092))
* **irrigation:** use resolved photoperiod boundaries ([11e54b1](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/11e54b1357406762631f1ff8714b6c223313831a))


### Features

* **analytics:** add configured Graph Wall startup ([fcf3bec](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/fcf3bec95f2f702cbb29a64706e4d00f642402f1))
* **analytics:** add the Env Graph Wall fullscreen overlay ([1a255e3](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/1a255e3f69e396791dd4048adc49c30c675385d7)), closes [#756](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/756)
* **analytics:** size custom charts to graph wall ([bb6f3a8](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/bb6f3a8d9cb1bc394bf54f339ef5c38116df9628))
* **camera:** redesign snapshot review dialog ([5585051](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/5585051a891650ce19e29520f13047a37065189d))
* **irrigation:** name this growspace's phase boundaries in the Timing explainer ([902f3c5](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/902f3c5794d0adcaed34b89e8761bab655bcf0dd)), closes [#42](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/42) [Venosta-web/growspace_manager_workspace#43](https://github.com/Venosta-web/growspace_manager_workspace/issues/43)
* localize environment analytics copy ([6730695](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/6730695f2f8afabc8bc49dbe89623a4aa9a7e9a1))

## [1.2.1](https://github.com/Venosta-web/lovelace-growspace-manager-card/compare/v1.2.0...v1.2.1) (2026-08-24)


### Bug Fixes

* **ui:** keep the help trigger beside the label it explains ([8336594](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/8336594fca019dfd63aef29e024c0b0cbc305385))

# [1.2.0](https://github.com/Venosta-web/lovelace-growspace-manager-card/compare/v1.1.11...v1.2.0) (2026-08-24)


### Features

* **irrigation:** add field help to the Steering tab's Timing and Dosing ([39786be](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/39786be2d1295c814f7ee541c2db85dcb3924e00)), closes [Venosta-web/growspace_manager_workspace#41](https://github.com/Venosta-web/growspace_manager_workspace/issues/41)

## [1.1.11](https://github.com/Venosta-web/lovelace-growspace-manager-card/compare/v1.1.10...v1.1.11) (2026-08-24)


### Bug Fixes

* promote dev to main ([bec7cbd](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/bec7cbd1185da9ca5212f88fae8f2f50231f3892))
* **release:** stop the prerelease channel rewriting the changelog ([#745](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/745)) ([3279ccf](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/3279ccf3c55143b1192bf0deb5610f2aa173226a)), closes [#711](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/711)

## [1.1.10](https://github.com/Venosta-web/lovelace-growspace-manager-card/compare/v1.1.9...v1.1.10) (2026-08-24)


### Bug Fixes

* **config:** cover empty humidity entity pickers ([#731](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/731)) ([66d95af](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/66d95af284ca0f3c9b02fd4f806b3c1059d0d097))
* **e2e:** block service workers so HA cannot reload the page mid-test ([#704](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/704)) ([734755a](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/734755ae3d6c197e62ded47ad04e4c7e71f8557d))
* **e2e:** use generated dashboard for legacy specs ([#715](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/715)) ([445d82b](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/445d82baeef726859f7eeb35a4cb0f3ae2e07117))
* **environment:** use backend aggregate hero metrics ([#740](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/740)) ([7ca5e03](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/7ca5e03073152a91a097da5faeefc7060b196ee6))
* handle empty carousel growspace filters ([#695](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/695)) ([cbcd1e1](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/cbcd1e1689867fca377ee1303974d63bfb9975c7))
* **lighting:** report simulated grow-light state ([#734](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/734)) ([e15e42f](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/e15e42f231581cfcb48fae4d39d86ac09fec8885))
* preserve HA contexts for dialog pickers ([#729](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/729)) ([00b7b0b](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/00b7b0b26d5f97552f0eb8337c5d431d0d0070d1))
* promote dev to main for the 1.1.10 release ([45e285f](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/45e285f37ca835c058ffa0d1835c60cbd0fadd1f)), closes [723-#726](https://github.com/723-/issues/726) [#730](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/730) [#722](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/722) [#742](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/742)
* **tooling:** isolate caches for shared worktrees ([#710](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/710)) ([c518187](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/c5181871ba546fecdec1a07bffd66bda5331fc42))

## [1.1.9](https://github.com/Venosta-web/lovelace-growspace-manager-card/compare/v1.1.8...v1.1.9) (2026-08-24)


### Bug Fixes

* **config:** keep a configured soil-moisture sensor pickable ([#37](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/37)) ([bfbb713](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/bfbb7130053ab70d1e2965353625b22cba23bf92))

## [1.1.6-next.7](https://github.com/Venosta-web/lovelace-growspace-manager-card/compare/v1.1.6-next.6...v1.1.6-next.7) (2026-08-24)


### Bug Fixes

* **lighting:** report simulated grow-light state ([#734](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/734)) ([e15e42f](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/e15e42f231581cfcb48fae4d39d86ac09fec8885))

## [1.1.6-next.6](https://github.com/Venosta-web/lovelace-growspace-manager-card/compare/v1.1.6-next.5...v1.1.6-next.6) (2026-08-23)


### Bug Fixes

* **config:** cover empty humidity entity pickers ([#731](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/731)) ([66d95af](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/66d95af284ca0f3c9b02fd4f806b3c1059d0d097))

## [1.1.6-next.5](https://github.com/Venosta-web/lovelace-growspace-manager-card/compare/v1.1.6-next.4...v1.1.6-next.5) (2026-08-23)


### Bug Fixes

* preserve HA contexts for dialog pickers ([#729](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/729)) ([00b7b0b](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/00b7b0b26d5f97552f0eb8337c5d431d0d0070d1))

## [1.1.6-next.4](https://github.com/Venosta-web/lovelace-growspace-manager-card/compare/v1.1.6-next.3...v1.1.6-next.4) (2026-08-23)


### Bug Fixes

* **e2e:** use generated dashboard for legacy specs ([#715](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/715)) ([445d82b](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/445d82baeef726859f7eeb35a4cb0f3ae2e07117))

## [1.1.8](https://github.com/Venosta-web/lovelace-growspace-manager-card/compare/v1.1.7...v1.1.8) (2026-08-22)


### Bug Fixes

* **e2e:** block service workers so HA cannot reload the page mid-test ([08442cf](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/08442cf57de7c4962cb0961dab391009e596b3d9))

## [1.1.7](https://github.com/Venosta-web/lovelace-growspace-manager-card/compare/v1.1.6...v1.1.7) (2026-08-22)


### Bug Fixes

* **config:** default circulation fan regulation_mode to vpd ([9057e39](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/9057e39503ec0e7cebe5976ab221e7d3a9c5160a))

## [1.1.6](https://github.com/Venosta-web/lovelace-growspace-manager-card/compare/v1.1.5...v1.1.6) (2026-08-22)


### Bug Fixes

* **design:** bring irrigation dialog nav rail onto the type ramp ([20cd11e](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/20cd11e565364155e460d442b56530c32faa6623))

## [1.1.6-next.3](https://github.com/Venosta-web/lovelace-growspace-manager-card/compare/v1.1.6-next.2...v1.1.6-next.3) (2026-08-23)


### Bug Fixes

* **tooling:** isolate caches for shared worktrees ([#710](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/710)) ([c518187](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/c5181871ba546fecdec1a07bffd66bda5331fc42))

## [1.1.6-next.2](https://github.com/Venosta-web/lovelace-growspace-manager-card/compare/v1.1.6-next.1...v1.1.6-next.2) (2026-08-22)


### Bug Fixes

* **e2e:** block service workers so HA cannot reload the page mid-test ([#704](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/704)) ([734755a](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/734755ae3d6c197e62ded47ad04e4c7e71f8557d))

## [1.1.6-next.1](https://github.com/Venosta-web/lovelace-growspace-manager-card/compare/v1.1.5...v1.1.6-next.1) (2026-08-22)


### Bug Fixes

* handle empty carousel growspace filters ([#695](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/695)) ([cbcd1e1](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/cbcd1e1689867fca377ee1303974d63bfb9975c7))

## [1.1.5](https://github.com/Venosta-web/lovelace-growspace-manager-card/compare/v1.1.4...v1.1.5) (2026-08-22)


### Bug Fixes

* **a11y:** add descriptive alt text to breeder/strain/plant images ([6ffeafd](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/6ffeafddd652cd5ddf815f3cf2344a848d9d5208))
* activate comparison metrics' env graphs when Compare is saved ([e90671a](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/e90671a51c5eac77538089b7fed4cd3648e2b3db))

## [1.1.4](https://github.com/Venosta-web/lovelace-growspace-manager-card/compare/v1.1.3...v1.1.4) (2026-08-21)


### Bug Fixes

* render tank water chart bars in SVG namespace ([4749652](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/4749652165e4704153c27db221d0f34d50b32a27))


### Reverts

* restore original visual-regression baselines ([7f39afb](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/7f39afb9fa10257d53ed12cc71b204e8076ac2d3))

## [1.1.3](https://github.com/Venosta-web/lovelace-growspace-manager-card/compare/v1.1.2...v1.1.3) (2026-08-21)


### Bug Fixes

* keep water chart bars visible ([c796e5a](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/c796e5a2feca1830e3d0717b3f7e5ff74eace25a))

## [1.1.2](https://github.com/Venosta-web/lovelace-growspace-manager-card/compare/v1.1.1...v1.1.2) (2026-08-21)


### Bug Fixes

* **ci:** run checks on release cleanup commits ([#690](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/690)) ([0a33ac5](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/0a33ac561e0532a91e0cc3aaeced5b0478b6d5bc))


### Performance Improvements

* lazy-load 3D and secondary feature bundles ([#688](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/688)) ([f7e4aad](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/f7e4aadecedf388324ceb6f242192a40a2f280c9))

## [1.1.2-next.2](https://github.com/Venosta-web/lovelace-growspace-manager-card/compare/v1.1.2-next.1...v1.1.2-next.2) (2026-08-21)


### Bug Fixes

* **ci:** run checks on release cleanup commits ([#690](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/690)) ([0a33ac5](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/0a33ac561e0532a91e0cc3aaeced5b0478b6d5bc))

## [1.1.2-next.1](https://github.com/Venosta-web/lovelace-growspace-manager-card/compare/v1.1.1...v1.1.2-next.1) (2026-08-21)


### Performance Improvements

* lazy-load 3D and secondary feature bundles ([#688](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/688)) ([f7e4aad](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/f7e4aadecedf388324ceb6f242192a40a2f280c9))

## [1.1.1](https://github.com/Venosta-web/lovelace-growspace-manager-card/compare/v1.1.0...v1.1.1) (2026-08-21)


### Bug Fixes

* stop water chart reload loop ([60c4cf2](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/60c4cf21378cfe4c70cc8a658d6564217813e546))

# 1.0.0 (2026-08-20)


* "refactor: remove legacy code and improve architecture Phase 1: Remove Legacy Migration - Remove harvestPlant string-matching logic in DataService - Remove config.compact backward compat in GrowspaceStore - Clarify VPD threshold fallback comments Phase 3: Unify Caching Strategy - Remove _deviceCache from DataService (now stateless) - GrowspaceStore.wsDataCache is single source of truth - Simplify getGrowspaceDevices to pure transformation Phase 4: Component Rendering Optimization - Add growspaceOptions memoization to GrowspaceGridController - Remove inline computation from render() method Phase 5: Code Quality - Add DEFAULTS constant with VPD/layout/chart defaults - Use DEFAULTS.VPD in growspace-env-chart thresholds BREAKING CHANGE: harvestPlant now requires exact growspace ID (no string fuzzy matching like \"My Dry Room\" → \"dry\") Tests: 901 passed, build successful" ([7860560](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/7860560a24bb30f595a5d8dd048dd38ecd592e31))


### Bug Fixes

* **a11y:** add pointer-events: auto to status icon ::before touch-area extension ([e5fd697](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/e5fd6972c161d58072a1c3032ce304132419c257))
* **a11y:** allow status icon touch-area pseudo-elements to render outside container bounds ([d917be9](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/d917be94fcf83affc2c383d38b970772c0317c8a))
* **a11y:** fix focus trap re-activation on subsequent dialog opens and add Escape key test ([8cb9ce3](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/8cb9ce3f1c3eecdd88113ab681043aa724d233c0))
* **a11y:** use explicit string values for aria-selected, fix bottom-sheet animation start opacity ([41b4aba](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/41b4aba120135f2d539d3c0360d892f9c2a8acb8))
* add cacheBust for previewLabelImage ([432c3ce](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/432c3cef16541ca8961a0394b3c77e8a90fc70a5))
* add env chart to subarea card and resolve quality issues ([fe1b469](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/fe1b46987677fa39e405b6cda78ca54850e858ef))
* add explicit types to repeat directive to resolve overload TS error ([8dbcfa1](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/8dbcfa1e11a936a9120a61fd5a08c2f291be873c))
* add row and column data to plants by parsing grid slot keys ([3938900](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/3938900fd2a7c3b8ab171d21a4b99f8ca2702a44))
* added dialog styles to add-plant-dialog ([44b6dd0](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/44b6dd04c7cb077b92c50e9793104050e54b22a9))
* added willUpdate to plant overview dialog ([6ae7405](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/6ae74054e7807453d7c5863402164dc42a841b42))
* Adjust add plant dialog coordinates to be 0-based for UI and convert to 1-based for backend. ([0252104](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/02521043e8c32f6f89174565e6d75a073214a5f9))
* Adjust growspace header grid column widths, reposition secondary strip, and refine title area max-width. ([e5aef3b](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/e5aef3b97d2aa4a9506a124661e732fb8c7bbdfd))
* align test mocks and action behavior with refactored dispatcher architecture ([600ce6e](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/600ce6ed57d99a4a5c112b9b5437a769746b00ef))
* Apply stage color to plant header and normalize stage names ([dcef6f6](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/dcef6f694bba91ae9cb489a699767b1c7630dcfe))
* bug in openAddPlant ([4ebed3f](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/4ebed3f520d485abacef785eced4f2eb090306b7))
* **card:** call correct swap_plants service ([8658fe9](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/8658fe9219b2069c7845a0b10e54e96d41abd965))
* control_dehumidifer state wasn't displayed correctly ([a2b7852](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/a2b785225ff129a9ebf3ccff2d09f5af42ef59d7))
* Correct exhaust and humidifier history fetching by using `_sensor` entity IDs instead of `_entity`. ([6593f9f](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/6593f9f83c2b55a3ebf55c8654a0c95ea70ade6f))
* Correct grow space grid position calculation to use 1-based indexing for available spots. ([8ab5bc8](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/8ab5bc84241ec6a13fd29c415863407017bc03f8))
* Correct GrowspaceStore optimistic updates by invalidating cache and ensure GrowspaceAdapter transforms plant row/col to numbers. ([90f0e20](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/90f0e20addee7c064650b63d752978fa762018fb))
* Correctly hide mobile-only action buttons on desktop and display them on mobile. ([90e44ec](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/90e44ec1d876b2904252e41891898df6ed1f42fe))
* correctly initialize chart data with the last known state at the chart's start time. ([50d4c4e](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/50d4c4e83f42522c106854a5659faba5130b6145))
* days in stage inside plantoverview now only displays stages that are actually setup ([3cb601d](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/3cb601dcc38b912cf4ad21467563fda4064d231f))
* daysInStage inside plantoverview ([d68e715](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/d68e7159eaac2b2928429f602b9760fe44f6ccd3))
* detailCard overflow issues ([99066d8](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/99066d8dc7abe72ef931b0f9d19aab2bf289e452))
* encode image paths to support special characters and improve remote image handling ([d3781cd](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/d3781cdfec35be7dcbd1eaf86f45640eb4fced8e))
* explicit unsubscribe in hostDisconnected, export GrowspaceOption type ([0451f17](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/0451f1739b3dfc7a767aa73854a0efc49e598958))
* extra bracket ([9e862cc](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/9e862ccc03fdc2fa6e3c7a29c1725ae2e3c6d378))
* fetchPreview lookup ([c5285d3](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/c5285d369de59341c0103848984570f08f20e3e6))
* flex and overflow in detailCard ([d8dbb7d](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/d8dbb7dafb97ef547079ed72b1f1e70072a01328))
* **genetics:** address PR review feedback ([83c96f2](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/83c96f29eb2ba529433bab68a1b5b8313b1ea761))
* **genetics:** call HA services directly in seed form submit handlers ([8d7d6c6](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/8d7d6c64fed460fcd8ae20fce7c9a37127b50502))
* **genetics:** limit resolveKey split to 2 parts ([23ad936](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/23ad936617b9bf88b7bfa397a266994b01b0de79))
* Growspace environment chart now fetches history data on first update. ([39dcc81](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/39dcc81af31cc6f15cf783d5e4c499800d5d3a7f))
* growspace-header mobile display env trigger ([1f6c3d7](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/1f6c3d7bf24e4ae8494cd656bc04f216e6b2b2e4))
* **gs-breeder-manager:** correct close event name and migrate to gs-dialog ([2a4e300](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/2a4e3005d42cae3eb55e73fa20e3f7f6212edbc0)), closes [#94](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/94)
* horizontalScrollMobileChips ([6b115ac](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/6b115aca9a4899fed72d06c10554d881f791953e))
* improve irrigation e2e tests with dispatchEvent click handling ([4133b1d](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/4133b1d9416309b152648c2fb781d5aa0a6c2441))
* improve plant card training indicator display ([85f1066](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/85f1066438499d7fed264f96c9d074833f69bb2e))
* Improve responsiveness of dialog button groups by adding flex-wrap and adjusting button layout on small screens. ([4b4cfff](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/4b4cfff094dc892e739c66f9c1f373526f981399))
* Improve touch scrolling behavior and layout of growspace header chips by adjusting touch-action and width properties. ([c239eda](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/c239eda53c4d0c861011b2cf217a2f0fed6ce61e))
* Initialize irrigation dialog state when the device property changes ([98baa69](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/98baa69125f7d9a1052d01e9dec07c9adae64165))
* initialize store in setConfig and guard viewController access so card appears in HA picker ([8be8523](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/8be8523eadc39be625752bd749dab1dd2228306a))
* **irrigation-dialog:** add comprehensive cleanup on dialog close ([a04355e](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/a04355e53af12f397e4d472248f7be480ec3366f))
* **irrigation-dialog:** correct rollback duration and state cleanup ([703efb2](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/703efb2e668376cfb28004b72c1fdf1fde00c7c7))
* **irrigation-dialog:** prevent state overwrite during active editing ([ac8c74a](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/ac8c74a41826258d508e55417e53168f3d42d97d))
* isEditing default true ([ba78e15](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/ba78e1572af53f3bb7137911b168af955f91ed09))
* isolate selectedDevice state per card instance ([7a5157c](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/7a5157ce8c764ac9f9694bd3ca9c2d87e6e59210))
* link-icon size ([1d04a8e](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/1d04a8e83691c21223977cc7b9869ed138f40e0a))
* Make `_subscribeToSensorUpdates` method asynchronous and await the event subscription. ([d221ed7](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/d221ed708c19578a74856464e5f140e27a9696d1))
* mobile center dialog-group-header inside detailCard ([1dd5fa7](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/1dd5fa7dc5595f8cc276fc4aaf61eeb70c30e654))
* moved menu out off horizontal envScroll ([015c06d](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/015c06ddd7c82c0e82c543b9a660afa8c8c872a8))
* overflow in row/col in detailCard ([5772a90](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/5772a90085b15485cf21975dc747b0beb4df3d0d))
* overflowIssues in Identity plantOverviewDialog ([4613b83](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/4613b83a432150aae61f58b7039c2b8ff634b732))
* pass phenotype when opening strain library from plant Edit lineage button ([bf7b0de](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/bf7b0ded71de1e1747f80d1115beb6356143c77d))
* plant-overdialog mobile responsive ([acb6a0f](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/acb6a0f46dcf7e8c1b16529764075045411a9707))
* prevent dialog closure when subarea configuration dialog is active ([de9e6e1](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/de9e6e11a65a07b290a6e69dce168be11a727c6a))
* prevent runtime errors by adding null checks for device and sensor history data during scene initialization ([fc47c7f](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/fc47c7fc15612cdf1ec74ff24926e48080fc4997))
* Prevent stale history data by removing premature loaded flag, enabling auto-refresh, and reloading on device changes. ([8495834](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/84958342da55f3ec14480cbbf05903231cb219a7))
* prevent view mode reset on config updates and implement toggle expansion action ([a17d416](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/a17d4164f3cf23d7b179710de6efdf2b2e1c946d))
* readded row/col display in plant overview dialog ([2657041](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/2657041ff06eade6b78c311115b7eb4dbda9f3da))
* remove premature setConfig throws so card appears in HA picker ([611c5bb](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/611c5bb51dca23a3104692d9b9da475b61967d30))
* remove unused childrenOf destructure and fix Bezier control points in genetics-tree-layout ([58ff8de](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/58ff8de3cc9c80023fd12f7a07477303e30e1fa2))
* removed duplicated fabmenu ([6fa7162](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/6fa716213276ca88200b1c12d8997350b344f09e))
* repair broken import chains and stale test selectors after dialog migration ([952ac12](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/952ac12954bc2a5d049d04020dca20605f538377))
* restore addStrainDialogStyles ([ae2b8e2](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/ae2b8e2710ac9d6483e11bc7d1d10a660f098744))
* restore Strainlibraryoverview styles ([50c7f5c](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/50c7f5c11d9fa92a85949aeb90d993f634bf8c41))
* revert premature nutrient-stock-chip import update (moves in Task 3) ([4755132](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/47551328d43431eedebaa85a41f7ef51ee68a993))
* sensor position panel add more devices ([f132dbd](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/f132dbdab37ee008daa3415565874473c2e3b8e3))
* some styles needed fixing after refactor ([8af6a4a](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/8af6a4aa22b7eba87b5ddf742fd1fad2d64c7f1e))
* stale DataService and missing loadSubareas on direct tab open ([683b2fa](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/683b2fa43d8246684374acc215e0c6f241360b4c))
* strainLibraryMobileDesktopStyleCeleanup ([10713e5](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/10713e50ad9283c70e3805d742ec4b5cb24fb8ab))
* targetGrowspaceId when fetching Logbook ([b448a2f](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/b448a2ffe04bc0bbef6cea19de69b04135db2b05))
* **tests:** add afterEach cleanup hooks to prevent state pollution ([51d0ccf](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/51d0ccf0c6bfc5a2e8a5be022e5d5ac6cdf96e76))
* **tests:** clear irrigation schedules in afterEach cleanup ([59f6673](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/59f6673a8b69f0d13f2d3fa29b64808a6292b9aa))
* **tests:** fix failing Playwright e2e tests ([6110c01](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/6110c01edda3fb3c2e161348154feb80af4ae945))
* **tests:** simplify afterEach cleanup to page reload ([ad9150b](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/ad9150b65c97249c6ed8b6c0d26a269dc0afdfa3))
* **theme:** fix --gm-ipm-color resolving to primary blue instead of IPM purple ([1a42c7d](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/1a42c7d6a91817375e1363091d77dedc4d944628)), closes [#9c27b0](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/9c27b0)
* **theme:** replace hardcoded IPM/PHI colors with CSS custom properties ([778e081](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/778e0818f8d0811c429a86a667a5982d273e4a04))
* **tooltip:** fix anchor-name collision, placement reflection, aria-label, viewport fallbacks ([7e78ce0](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/7e78ce053128555aa25adb962587e576a9ea7045))
* Treat light, irrigation, and drain as step and binary data in charts. ([2e35eb6](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/2e35eb638788d041dd73edd650d923c48cf0737b))
* type error in md3-text-input ([e880d22](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/e880d22b43f2575cbf669ef3148316c6d050d399))
* unify loading state management and reset default application on configuration changes in SyncService ([b7b9020](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/b7b9020fc5cb88f40bf181b63666efdc29ca6ece))
* update dialog styling and set default width to large for IPM and watering components ([1486bda](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/1486bda22217175bb2a7888b66b0ec1d8b9a9654))
* update EC target range property mapping to use feed_ec_min/max ([2c7ba2d](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/2c7ba2d7264a41a67ce88a6e935451907ecefbf6))
* updatePlant ([0a9b837](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/0a9b837aabeb7ddbadfacd018f948838da0cad1c))
* **ux:** fix stale 768px border-radius, add flex-shrink:0 to bottom sheet drag handle ([2f00070](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/2f00070fcf194e6d07ddbc2c046280a4ed850b69))
* **vision:** expose visionCheckupConfig through device attributes type and openConfigDialog ([27d7a75](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/27d7a75d51fa1a49a5d43123d84b7de57dfcc7b3))
* **vision:** hydrate vision config state and refresh data after save ([354af4e](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/354af4e1dbbb1d83cc639b7e9d34e9bcd8fbe998))
* **vision:** prefix unused parameter in _handleSaveBreeder to suppress ts warning ([a380db5](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/a380db5c7d36d846557c26308923a447d1273ba0))
* **vision:** remove unused imports in snapshots dialog ([a18823f](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/a18823f79a806ae57243120db8b08479e19966de))
* **vision:** reset vision state on growspace change and clean up import style ([f35a1e6](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/f35a1e624302a884e0f1d00d0df58ea2a401c678))
* vitest npm ci issues ([6381855](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/63818556829f18928ea58ce5ac21ec6496b63984))
* **watering:** convert NutrientEntry[] to Record<string,number> before dispatching to actions ([d9328a3](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/d9328a343e08a638472834508359901b29360bf7))
* wire focusLineage through dialog host to auto-enable lineage edit mode ([c5edd90](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/c5edd904490f5b280ab1b29874fdc953d7852e31))


### Features

*  modify the growspace header component. ([90b5bf2](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/90b5bf2f2b33d9d97dfb79349453e3abad8ead2d))
*  Plant Training & Techniques and Dialog ([aa3d982](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/aa3d98223ed248a067c6c822972e860233de0b14))
* `vpd-heatmap` now accepts a direct VPD property and `plant-timeline` passes VPD from environmental report metadata. ([fac2a14](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/fac2a143d71142635b5adece8fc6712e46e75b4e))
* 3D Heatmap refactor and optimizations ([3fc7b53](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/3fc7b5363e9a0501ae668fd648bdbba53deeffb4))
* **a11y:** add prefers-reduced-motion support across all animation styles (WCAG 2.3.3) ([fbc3be7](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/fbc3be73b4ce2c97f9ac601a2229db6dda51fdce))
* **a11y:** increase touch targets to WCAG 2.5.8 minimum for status icons, checkboxes, and dialog close button ([69087d9](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/69087d9ba207d21ea88dfc8a0c7de6492b69aac3))
* **a11y:** wire focus trap, ARIA roles, and Escape key into base dialog ([bfc75aa](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/bfc75aab7173614f3860074a524082100271b5a4))
* **actions:** add AI dispatcher group ([4c3e0d1](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/4c3e0d1022b11247216e3ab1250faec63997d363))
* **actions:** add environment, breeder, and genetics dispatcher groups ([90393a4](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/90393a4ab0cc9632cab3e49ee81654cbaf4de560))
* **actions:** add grow report dispatcher group ([2be19aa](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/2be19aa37f7a93fcb70d48ff6b20e649cd6fd7e8))
* **actions:** add plant.saveHarvestMetrics and plant.scorePhenotype ([5a64c27](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/5a64c2757e55e1f015f033316609645ea097aabb))
* **actions:** add snapshots dispatcher group with vision and camera actions ([5531a52](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/5531a5222a56868cc74127f7f36e7384c883893b))
* **actions:** expose library and nutrient groups on dispatcher ([efe0e05](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/efe0e056d84b7ae244e3a41c59373d2616fad073))
* add 'mother', 'dry', and 'cure' stages with specific VPD targets to the heatmap and improve breeder management UI and data refresh. ([eb818f0](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/eb818f015c6c10f17e224655373d2f5fec951208))
* Add 'New Strain' option to the mobile menu to initiate strain creation. ([5740e13](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/5740e13fa696c1ff1c0b46308f69080f39d9caba))
* Add `dehumidifier_control_enabled` field to growspace data. ([1e1ab67](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/1e1ab67e52b3223049d2f1ffd199414a6c7a042c))
* Add `growspace-chip` component and optimize `growspace-env-chart` with series caching and improved hover point lookup. ([9efe880](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/9efe8802ac6b1cf42b2ad47772e2213d7baf74d8))
* add `GrowspaceHistoryController` to manage history data, graph ranges, and linked graphs for growspace devices. ([47a58c5](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/47a58c567ac156fd683ef8dbddb2734d28af85ef))
* Add `last_changed`, `last_updated`, and `context` fields to growspace data and reduce config dialog minimum width. ([d7e41ff](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/d7e41ffc5582d1d7fa6769dd35275a0acff34aee))
* Add `strain-recommendation-dialog` component and refactor its integration by removing `userQuery` from global state. ([47cc8d0](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/47cc8d0cb4f892930c52d669bafc1a6afaf04c43))
* add ability to open log-pollination view in strain library with pre-filled receiver plant ID ([727ee70](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/727ee70c5b397dacee2034b989491f367d836fb6))
* add Action-dispatcher ([0f6d9d4](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/0f6d9d4d1ac7a1bc2e767caf1033531154d310c8))
* Add air exchange, VPD, and dehumidifier details to Growspace interface and adapter, and simplify growspace IDs in data service. ([6e92650](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/6e9265034c79861d9eccf4b2fc231b3e27aa2142))
* add allowedTabs configuration to ConfigDialog and implement history data fetching in GrowspaceSubareaCard ([0d9ee7e](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/0d9ee7e21c03d3e9544d10a2f87f1af892c52557))
* add auto_light_tracking and detected_lights_on_time fields to api-schema ([c6e6c06](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/c6e6c06661ef945d17312561d1f67fcab27de813))
* Add auto-refresh for history data and generalize metric fetching for all sensor types. ([5873861](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/5873861c70a67907331347c369c632c52e6417ab))
* add auto-tracking for irrigation lights based on sensor input and include associated UI updates and tests. ([db5922e](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/db5922ed5540d11cbe00bed603e85c07b7d2a3f2))
* Add autocomplete to Strain Library editor inputs ([eba726b](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/eba726babbb6a0bb705ca943e3b905d0a19288e5))
* add batch label printing dialog and UI integration for selected plants ([f878e7e](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/f878e7ec4dd6b38407b001d5f256168fc4fba9c1))
* Add batch watering functionality with new UI button and updated dialog logic to support multiple selected plants. ([8a1d2a6](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/8a1d2a67e5168c3337c2f41bc446ab108d485f7d))
* Add breeder management to strain API and update strain library dialog with new unit tests. ([0870003](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/08700033e99094f38fb77ba7a9939e38505f44b2))
* Add bulk plant editing and auto-slot finding for new plants. ([006c6b2](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/006c6b26646d67db2fc71af14a4691482c7ef8d7))
* Add circulation fan entity, history tracking, and light sensor to growspace card. ([9840571](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/9840571d4fd1374aacc1cc2349811630933810c0))
* Add color-coded VPD chart segments based on optimal, warning, and danger thresholds. ([baa76bf](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/baa76bf6026687fd68ef801c7f73467ed4e69c2b))
* Add comprehensive unit and visual regression tests for 3D renderers and utilities, and update related dialogs and components. ([a812a7f](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/a812a7f8894c276ab20161badff76a3217136608))
* Add comprehensive unit tests and enhance chart utility functions ([f5feea5](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/f5feea53c0bd2bbb2c52476c2dfa6a6e76981459))
* add comprehensive unit tests for service wrappers and timeline functionality enhancements ([d698aa3](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/d698aa35bf3303eccbdec1adb5ebae960a2834ec))
* Add conditional date fields to Add Plant dialog ([f2c7f04](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/f2c7f04f6f2964cb1019e66d9583237b0be899ba))
* Add configuration dialog and update header icons and config type for growspace manager card. ([8e50cd1](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/8e50cd1a0024353903f93e57c835c8ab022797a5))
* add configuration UI for growspaces and sensors ([d48c1d4](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/d48c1d4f7093dfc4ce7f6e6cbc7fbddae105cb8d))
* Add crop steering (VWC) configuration to the irrigation dialog. ([fea9e48](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/fea9e482b4596606bd67f395f98737443bc6f565))
* Add custom coverage report aggregator and refactor coverage scripts to CommonJS. ([bf44adf](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/bf44adfbb359d533d4a7294ec3625838d3c48cb1))
* add dehumidifer/humidfier animation ([c91895c](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/c91895c80ed3f2c100df3b6c87193d19e1495572))
* Add dehumidifier VPD threshold configuration by growth stage and update config dialog. ([b16738f](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/b16738f64bb84a698b604c7855fe2d70cf9e4f0e))
* Add direct numeric state parsing for exhaust, humidifier, and soil_moisture, and simplify dehumidifier state retrieval. ([0147d1d](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/0147d1de8f72ba155f38f4623335a519455bd849))
* add EC targets and phase trigger management features to irrigation dialog with expanded test coverage ([69034d8](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/69034d80efdaa436ebddeb2b81af780f7d59ae07))
* add empty growspace filtering, update controller for object-based state attributes, and fix click-through focus clearing ([ae94d7f](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/ae94d7fe86754797e74908b7bc816959a6a94151))
* Add end-to-end testing infrastructure with Playwright and Docker Compose, and remove old image assets. ([308e2c8](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/308e2c8932dc3fc5f74157b1c6326fe860b08740))
* add Environment slice with EnvSnapshot atom ([#116](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/116)) ([232780f](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/232780f6b34e8eeda3e14e41bb737e50edc84381))
* Add environmental report timeline event and introduce new transplant and clone dialogs. ([8928b3c](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/8928b3cc49494f1bb54d8d9e5e9f4693987230b3))
* Add environmental sensor mocking to HASS tests and update related test specifications. ([55f38fe](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/55f38fead9d2fcc8eccbd164f091779a7b5fc507))
* Add event filtering and filter chips to the growspace logbook. ([681c042](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/681c042874ba2f815c64fa503de4dc69e3ab8cac))
* Add extensive unit tests for components, dialogs, and controllers, and enhance existing chart and grid controller tests. ([19c7f84](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/19c7f84cfcc5d75224e292e1a5a1f1c9ebf44a97))
* add fallback calculation for VPD status when it is unknown ([d244d04](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/d244d04e45c0c6587d06001d01f39ae59cf26d97))
* Add fallback to full history fetch in delta update if no timestamps exist. ([f8f8dea](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/f8f8dea81002ebd7a138cf71138542695145e560))
* Add fetching and display of optimal conditions history in charts. ([fc2a782](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/fc2a78293a46ba26fee0c945e10c16937985d294))
* add filter_empty growspace option and improve lineage view node focus logic ([3ea72de](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/3ea72de69f35a58c350959733e24a94ad6257edf))
* add functionality to edit existing seed batches in the strain library dialog ([9e2ca01](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/9e2ca01e07d929f10e67f216dded896520e6a115))
* add genetics-tree-layout.ts with top-down and radial layout engines ([a90bd5d](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/a90bd5d2dee70df15c12b5a42a34f966f2f6e7ce))
* add genetics-tree-view LitElement and Tree View tab to strain library ([0665540](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/0665540d7dc8964530d49860f2d60eb6ca2a4bf2))
* add genetics-tree-view LitElement and Tree View tab to strain library ([cd4d4ce](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/cd4d4cea1be68a7e8eba40a1304ebff264b1a572))
* add getStrainLineageTree and updateStrainLineageTree to GeneticsAPI ([9437b31](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/9437b31c3872c79f33d4ca817055264b87095ff2))
* Add GitHub Actions release workflow and update build configuration for the card. ([b3a92b9](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/b3a92b96fda06824cc1e576437e7d14418074863))
* add GitHub Actions workflow for automated releases ([c4697b2](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/c4697b2b53fd9e792d7d4b493a749bbfd7c8b24b))
* Add GitHub Actions workflow for CI and unit tests for PlantUtils. ([2836504](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/2836504d6ac13936aaf242a4761aa0a308805147))
* add GitHub Actions workflow to automate releases by building and uploading assets. ([34cee40](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/34cee4038965cf1aecfdb66e07c97881368784af))
* add graph tooltips and improve layout ([6047c98](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/6047c98450703d7537356afbf5fef9fbd53aaa7e))
* Add grid controller and enhance strain library with sorted search results and improved input handling. ([9adcd39](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/9adcd39ada3883cf7c43518f0699b63f3b949b55))
* Add Growspace configuration management including new API calls, types, UI for creation and editing, and E2E tests. ([b28fcbd](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/b28fcbd826f4a6eae5668a97fee28b7541a7ef0e))
* Add growspace event logbook dialog and component to display historical events. ([d05a79a](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/d05a79a236f4ba7236cd3e83233e95e445773d3c))
* Add growspace history data handling and update access point toggle UI. ([f1444ef](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/f1444ef27bf5c7249991996f8c7f704addecda61))
* Add growspace logbook UI component and controller with updated types. ([bdb29e5](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/bdb29e5cc9b70ae87b6e78ee222265a95ed8a809))
* add growspace note input to logbook dialog ([f5eedba](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/f5eedba193cdd9094507fae75582ac609c61702c))
* Add growspace status header with stage summary and env data ([09a891c](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/09a891c4145ea833c0ae8a1f91b3916e6c6c8586))
* add growspace-analytics-ui dumb component ([99219b5](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/99219b5d533c4aa750154fa8c5717fa18466dc81))
* add growspace-header-ui dumb component ([d51aa03](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/d51aa03d5662f38bd298c6a5916cde2f670e5953))
* add growspace-subarea-card and editor ([4baee26](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/4baee269df1d926e2cea039a27b86ed79f2ab0f6))
* add growspace-toast-ui dumb component ([b75da24](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/b75da24b05cfae2ef2253b621c5d0bd0077a30c5))
* add GrowspaceCarouselCard to automatically cycle through selected growspaces ([e7894fd](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/e7894fd9bf91ffa409c740611ec4bc517b5f8930))
* add GrowspaceHeaderActionsUI tests and update loading spinner components and irrigation error handling ([9fbf3a3](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/9fbf3a3cb855c87c9eaf166b8335dc95fec78e1b))
* add GrowspaceOptionsController reactive controller ([0faf637](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/0faf63781e13b6423e3fd6d35b63478d372a984c))
* add gs-help-tooltip reusable info tooltip component ([dc6c8ad](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/dc6c8ad36be73d8f81988089c2fb4712ca8cec0d))
* Add horizontal scrolling and navigation arrows to device chips. ([4209a90](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/4209a9062a553faf31fdffa0b4136550f942c2d7))
* Add horizontally scrollable styles for device chips with hidden scrollbar and fade effect ([f72b3a0](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/f72b3a04680ac23c24d3450c9d110354e8d13087))
* add humidifier/dehumidfier model and display logic ([bb4a8ee](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/bb4a8ee6c42e349120899e6c1ba00e06cab29c13))
* add image download support and loading state to strain import dialog ([6a2b05f](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/6a2b05f0ee3485b0ee6ece14f114722ddc077fab))
* add interactive genetics lineage tree view to strain library dialog ([8fa8400](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/8fa84000f1dd75eefdf133e491b2f0bd341e299b))
* add ipm status to plant card ([bbfb7b9](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/bbfb7b9351b412a4872bf8c995bf0b6b90bb9bbb))
* Add irrigation and drain history tracking and display, and implement light history fallback. ([846a445](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/846a4455af095cb14d6109e54dba69a95492a012))
* add irrigation management dialog for configuring schedules and pump entities ([3be2eec](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/3be2eec46476bbcc9f163488c8cde9c1dc119ea7))
* add irrigation mode toggle and crop steering phase visualization to schedule tab ([2194a7f](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/2194a7fe1bdf8a268cd87c459501f954293e1d3a))
* add irrigation slice with atoms, mutators, phase derivation, and tests ([f8548c8](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/f8548c8d795b2b9d79875b70e900c65fd679a1d6)), closes [#117](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/117)
* Add irrigation tank level metric, implement video generation with Remotion, and introduce a print label dialog. ([7d7ba11](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/7d7ba1104aaf803e0b342199fa070ac0916b48c3))
* add Irrigation Tanks with warning Level ([239c4cd](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/239c4cd0399157aa1cb20ec28c334190e42e030a))
* add irrigaton/drain pumps ([3fc99ef](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/3fc99ef020b1de6a953756d80fdcd71d03f52c87))
* add is_stub to StrainEntry type and API schema ([a976389](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/a976389f50b7ab0840c696c3046d5714710be00d))
* Add keyboard navigation, compact view support, and improved optimistic plant deletion handling. ([54a41d1](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/54a41d1f533114c98a8d04916250ca28fec29ee2))
* add library filtering with stub strain toggle in StrainLibraryDialog ([188cb11](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/188cb11564ee7ea0ef52c676a39f5e7be6c687a6))
* add library integration to genetics tree and fix strain search phenotype handling ([d8ec4e6](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/d8ec4e64998a3ed3346379a173aa94cddb2c0212))
* add library/active/all filter to strain library browse and tree views ([bd34cb7](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/bd34cb7bc9c9ce95d1e55256095d31ab8b394cf4))
* add lineage tree editor — API, components, strain library dialog, plant overview ([9bee375](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/9bee375978724b3c07e0905845548315cbf34131))
* add lineage_tree support to strain API and improve genetics tree layout logic ([d8dbfcb](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/d8dbfcbc30049fe29b188811d214f739b8607527))
* add lineage_tree support to strain API and refactor genetics tree layout to radial design ([9b3027d](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/9b3027deaadba583904d431d788d638fd31fe926))
* add LineageTreeEditor component, wire strain library dialog and plant genetics tab ([3b4fbfd](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/3b4fbfdc711349dff832ee2d768d8bd39f747b6c))
* Add lint and build GitHub Actions workflow, refactor core components, and clean up old assets. ([d4f0a62](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/d4f0a62dc0545481514b635f1d54073a5335edc0))
* add lung room temperature sensors support and implement dynamic logbook container height resizing ([a9e0431](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/a9e04314d6c6102ef582c5290db2631c6cb70835))
* Add mini sparkline graphs to hero cards for historical data visualization, including data downsampling and styling. ([df1724d](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/df1724d976a27a3a71d0bd216dd02d638960aece))
* Add mobile responsiveness styles to the strain library dialog. ([620f1e8](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/620f1e85b2fd1fb5fdf50f122a93c263f838a63b))
* Add mobile-specific drag-and-drop toggle for stat chips and responsive styling. ([cd9c6be](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/cd9c6be948edfb17f4ec6a2b209435abe033d069))
* Add new Playwright tests for dialogs and strain library features, and refactor existing tests for coverage and Hass mocking. ([7b5184d](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/7b5184d03e51fa71010d4f5373720863da2d18f1))
* add Niimbot printer warm-up logic and expand UI component unit test coverage ([555d50e](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/555d50e78418a8bc408d715adc59a648a2bb063c))
* Add nutrient inventory management, error boundary, VPD heatmap, and timeline components with associated data services and tests. ([54d5579](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/54d55793c0ddb1ddf16af730ac97cfc1c4e16a4b))
* add nutrient preset management, integrating presets into the watering dialog and displaying recommendations on the plant card. ([3ce1fe0](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/3ce1fe05dadbe364df9489e96bcb4e595a63c130))
* Add nutrient presets functionality and expand test coverage for various dialogs, actions, and rendering scenarios. ([3c334e7](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/3c334e7709c13a9fdefa3341358328c6d6f81f48))
* add optimal status chip styling and refine general stat chip visual properties. ([fee9b57](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/fee9b577f44bcd804cd776e8e2e5f2cc15212400))
* Add optimistic plant updates and refactor data service to use WebSocket data directly for growspace devices. ([4475651](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/44756512237ef7ab7f1c6788b0710d208b9de1c6))
* Add pagination state, logic, and styling to the strain library dialog. ([b06aad8](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/b06aad86a7aa059749bcbbae77b951924b3f17c1))
* add plant harvest management features, expand strain editor testing, and update UI component logic. ([1fac476](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/1fac476fe2120938d9e14224589227e723b345b6))
* Add plant stats component, refactor plant focusing delegation, and adjust lifecycle hook usage. ([4df01b4](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/4df01b41a26ffd992ea054bfde4fe9994c544e3c))
* Add PlantStage and DehumidifierStage enums and update header actions. ([32d50dd](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/32d50ddd89e39523512ea0accaebac050159f273))
* Add probability formatting utility and apply it to event severity display in the logbook. ([f2f5623](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/f2f562316f7f48bb3f15005f2c8b8b75aa56fecd))
* add quick note and logbook dialogs with dynamic sizing to dialog host ([bff679c](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/bff679cedc85d8d8c3fc788c97b806b0f3ede055))
* add scale graph and composition editor for hybrid strains ([2ee76dd](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/2ee76dd34c859da1be1d8e4cb9150c9ebde525a2))
* Add scrollable header chips with navigation and enhance graph data transformation for new sensor types. ([052f12c](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/052f12c0d21b19e5e4b196428f70c1cdd173d307))
* Add Seeds & Genetics tab header to strain library dialog and include unit tests for the dialog's seeds functionality and genetics API. ([af75277](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/af75277f019fbc367945d41d3838f18fb9362dda))
* Add sensor history charts with interactive tooltips and new data types ([6089e58](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/6089e58af681314f47e468697028ee1fee05550c))
* add SensorGroupSchema and expand test coverage for AI insight card and store logic ([6683041](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/66830412e421f169abceace60be3c3f85c1452ca))
* add shared computeEditorLabel utility for card editors ([ee5082e](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/ee5082e8785219f64b3278bde605cbdd7a6e99c9))
* Add soil moisture history tracking, fetching, and display to the growspace manager card. ([be247bc](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/be247bc07d2f4b04e8a963b2e4b3082cd11ee751))
* Add soil moisture sensor support and refactor chart live data synthesis. ([e5b2217](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/e5b2217f0c561cfa195be329560b992836591a2f))
* add strain browsing, breeder management, and filtering components with updated test snapshots ([6b29413](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/6b294133fbfa0bdbcb9da2afda1ac4d863f8ff1a))
* add strain import dialog and update strain library and plant overview functionality ([84b9c76](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/84b9c76721ffbe4f1af81a530f58f6745f7df492))
* add strain lineage navigation flow to editor and sync state with library dialog ([219f4c2](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/219f4c297277b9f7e09e976743d2ccf9db45bc5f))
* Add strain recommendation dialog and prevent premature closing of strain library dialog. ([2e7b09e](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/2e7b09ebe05a6680b2a654a030bd24f281b86406))
* add strain search functionality to header actions and genetics API ([1571644](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/1571644084e83f403fd227380a63a6d5f4dffede))
* add styled startup version console log ([71fa7b0](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/71fa7b0322fce5feacf77183de77c20c8b5ab20e)), closes [#88](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/88)
* add Subarea types and data-service methods ([86b73af](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/86b73af1997ca239d4e0ea674603b4ce5f139966))
* add Subareas tab to config dialog ([0e04e0d](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/0e04e0d09a6b985b483fb71428ad459a01fb1ce1))
* Add support for dedicated exhaust and humidifier sensors. ([f499550](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/f499550f3154128dd912d4d8e52e4a0d6776a19c))
* add support for humidifier control with threshold configurations ([d93edde](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/d93eddebb5a71557ba0c12c96ff3116677a8de18))
* add support for multi-image strain galleries and update API handling accordingly ([5a71841](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/5a718411a0c61e7822c50e1f460f70768a6f253b))
* Add support for printing labels for strains by extending the print label dialog and API to accept strain-specific details. ([b3d08fb](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/b3d08fbc2ff0c0e8c237108a2a70eba4748479bf))
* Add tank-derived water usage analysis to the irrigation dialog and comprehensive unit tests for plant components. ([cf919f1](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/cf919f11e0bef045db534c67d38f0f26c0d135aa))
* add test screenshots and update strain import dialog event handling ([393b714](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/393b7142c216e310a7f2e0d7d716732ff2316a47))
* add timeline overview inside plantoverview-dialog ([97a7c33](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/97a7c33d6e961e172e4a5fd04e16130b7f270bd6))
* add UI and service calls for logging plant training events ([2588de3](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/2588de3d5102dd33696ad7b83e80e7c9748d2862))
* add undo/redo function to basic plant actions ([6f2dde6](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/6f2dde6d3130a1ce5ca7bc309f2fc0ba3286a7be))
* Add Vision Checkup feature with API integration and a dedicated UI tab in the Snapshots dialog. ([14f2593](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/14f25933dded2b8395590446325440d951d604b9))
* Add VPD status and target range display to stat chip with corresponding warning/danger styles and animation. ([f3f07c8](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/f3f07c803b7d86f497972d8c44294e19975258a0))
* add VWC and Steering tab interaction helpers to Dialogs page object ([71dd0de](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/71dd0de891e4ffc4d4a052d4bd2ff224ba5aa3e4))
* add VWC Veg & Flower E2E growspace infrastructure ([#375](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/375)) ([33cc300](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/33cc300b4fbf29f7dd1daecbe31f54558216df5e))
* add watering dialog and services for plants and growspaces ([42d33e9](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/42d33e9c613bfb9e5987f897b71d3c635de89d0f))
* added ipm action/preset ([de9d85e](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/de9d85e4818e22f62d904e957261699e1b298877))
* added test for 3D heatmap-view ([5e99e7b](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/5e99e7b85a22864705df954db4ae12b72f2d9575))
* added test for heatmap-3d view ([848086d](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/848086ddf167746a96ee6efeca6ae9f9ec7da583))
* addPlantDialog phenotype autocomplete ([221816c](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/221816c54932e19be3b5728242bcdaba52d41ad8))
* adjust strain library dialog width dynamically based on tree maximization state ([e6eb75d](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/e6eb75da55680e15cf4c2f431ff3eb4cbffc9d0f))
* **ai-insight-slice:** add AIInsight slice + migrate growspace-ai-insight-card ([#122](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/122)) ([683efeb](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/683efeb2e4f36684ae18c23490100128e7fe370f))
* Allow entity ID fallback to environment attributes when irrigation config is not found. ([69ec68e](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/69ec68e438f986b86f243f6f9f5dc2d4ed9db4ef))
* allow selecting existing images in strain editor ([b7e035e](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/b7e035e57c59ea19c37ac823e6a6862b707bab0f))
* Apply shared variables stylesheet to GrowspaceManagerCard. ([6107f96](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/6107f96fcbd0e8a186c9987cceef369a35e15e65))
* batch add Plants with starting phenotype number and amount ([ba9d98d](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/ba9d98dc7a46661674d32c015734d3e59633f9c6))
* **camera-slice:** add Camera slice + migrate CameraAPI consumers ([#120](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/120)) ([8273241](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/8273241256b244f436c3dd114c4224657c24e631))
* Centralize sensor chart configuration and improve data normalization for binary and state sensors with a new data transformer. ([a220326](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/a220326743bb65455c4d0c27b01c081e437cea08))
* circulation fan with on animation and wind on plants ([15c3b06](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/15c3b06b41070313a4710756ef6e4956623f098d))
* Compatibility analysis of Lovelace card and growspace_manager ([785c5b8](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/785c5b82e0b1366cea878c06452152044c519d31))
* conditionally filter visible plant stage days based on current dry or cure stage ([f1e2f1f](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/f1e2f1f0f501b3888dbaa81d1f9ae4d766798555))
* conditionally hide Today's Usage and Tank-Derived Water Analysis cards based on pump and sensor configuration ([f6ef05e](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/f6ef05e1af7607f37c16bca211bb83ca8faa8c68))
* conditionally render irrigation schedule and volume history sections based on data availability ([9fff326](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/9fff326d719e096a8adc03ff24c46dee1aa2327c))
* Consolidated UI Controller ([4f2a978](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/4f2a9783aa0c042723d520d8e81475b1179a681b))
* customize environmental sensors for cure and dry growspaces ([29e2d2e](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/29e2d2e6306fc8184b41815b184e25b2446e26c4))
* day/Night Report for timeline ([ea26084](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/ea260848d27939dc95e62b73ed47310d194e2d20))
* display and position mobile link button in growspace header ([db91575](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/db9157567bfc4ac28c928a0af38923765cea9ae0))
* display toggles for 3d Viewer ([d956fd3](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/d956fd3863575a6176ccaf8d7675abe07e1717bb))
* Dynamically color VPD chart series based on its current status. ([c92d843](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/c92d8439cbd7ca0586fd6d3adfc6826fd5ec7e85))
* enable cloning for flower stage and implement batch clone dialog functionality ([93c7435](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/93c74355f6c650a8c997c427cea68aae16c9b0b0))
* enable core feature flags and expand API and test coverage for dialogs and metrics ([0c9ce2d](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/0c9ce2df2fb893589e77a74670ca1fa7fcc781ee))
* enable power sensor support and add subarea-specific analytics history range handling with E2E tests ([7e3f35d](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/7e3f35d778414aea11be475ada0e416cf0fe3c0b))
* enable USE_NEW_GROWSPACE_GRID feature flag and migrate components to container pattern with new documentation ([a3d9311](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/a3d9311681b5f64e84fcf8006f0e78de87b6c4bd))
* Enhance `Strain Library` dialog mobile responsiveness by moving actions out of the footer and adjusting menu placement. ([8f0d01e](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/8f0d01e7625b2b0071e5b1d5fb8e5950520fa8c6))
* Enhance chip drag interaction for touch devices and improve horizontal scrolling. ([1912f16](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/1912f16983901a790b5fa06f8b4fe0faeb828fa7))
* enhance configuration dialog layout, styling, and vision checkup section UI with a new icon. ([a2584bb](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/a2584bbe45734e10ca0ac726e8dbea81e2129276))
* Enhance dominant plant stage display, refactor header actions and chip rendering, and immediately fetch linked graph data. ([5abebd4](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/5abebd40a03d2cb04675cba26a2f31d070f5022e))
* enhance event fetching to combine logs and alerts, and improve logbook display with categorized event colors and refined type formatting. ([d791c1a](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/d791c1a59ea1291d538cdf84db3d9e5ce843050b))
* Enhance exhaust and humidifier entity resolution, state handling, and chart display. ([ba145a6](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/ba145a6ad4bdeee096dd290b72ac57cca421e872))
* Enhance irrigation tank level display with depletion time, status, and tooltip. ([29ad3c6](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/29ad3c657c91f0ec32ea2549fe6de53386e92060))
* Enhance logbook event filtering with a new training category, expanded watering logic, and refined event card display. ([6994925](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/6994925f6c8bd618f93a5650dae4ddb11d23320c))
* enhance Strain Library Dialog input validation and chart utility robustness ([93f7589](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/93f758952e9bc29923b431b1bfb80db54f4bad4b))
* enhance UI with glassmorphism effects for dialogs, input groups, and cards, and fix a border syntax error. ([59a093a](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/59a093ac2887a39555142d4ed2114f4b41fe6c0a))
* enhanced test suite ([987474f](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/987474feaef4386fcec46673cde0f89dd4691054))
* enhanced test suite ([51b88c6](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/51b88c643fa884197d4074ae3411e80961c8b762))
* Expand unit test coverage for chart utilities, dialogs, and data processing logic. ([107e2dc](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/107e2dc1e1f75da65644ae91dfd4711316793857))
* expand unit test coverage for nutrient/IPM presets, irrigation cycles, and genetics management API delegations ([da5b4db](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/da5b4db8f916b5e6daab6a94545a24254e698cee))
* expanding graphs switches from compact to standard view mode ([af51821](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/af518214e66cd72d2bf14b49282537e22563915e))
* Expose growspace store through adapter. ([677c3bb](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/677c3bb6dcc3fbd392e60d0b5769bbed12b41342))
* extend plant slice service payloads and test coverage for IPM and plant management operations ([ac7caff](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/ac7caff364e371454354cd4ebfb0ddb7ec9ca49a))
* Fix mobile overflow and adjust font sizes ([cc54c37](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/cc54c37f009ada680b97760653b4fdb6a7eaff06))
* Flatten environment configuration in API schema and update plant slot details with defaults. ([445b856](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/445b8562535a8e1214c74c2d7d70efed50f6216a))
* FlowerFlipChip — pulsing veg-to-flower warning chip ([#111](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/111)) ([397472b](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/397472bc8852bda4ebfd8e85ef1053ab2ec658a7))
* generalize step graph handling in charts and update e2e dehumidifier configuration ([646eadf](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/646eadf976e774064af89e8d4a6da6e0fd800251))
* **genetics:** add frontend types, GeneticsAPI, DataService wiring, dialog state updates ([c2d2f78](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/c2d2f78b9e642ff2da504bf48fb0186512f81d7d))
* **genetics:** add phenotype scoring and log pollination to plant overview ([26ded46](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/26ded4620b4310a7d7a4a1a1df9ca2b67b48fdff))
* **genetics:** add Seeds & Genetics tab to strain library dialog ([9134eb8](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/9134eb89a15d518d053bcfdf40cd857a928d7ae9))
* **genetics:** breeder autocomplete and parent strain selects in Add Batch form ([3a6fb6d](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/3a6fb6d79827913a445daf1911c020500f188d74))
* **genetics:** pass genetics data from dialog-host to strain library dialog ([05502f0](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/05502f0e381889733d4bc00f7c23e26fe96e1012))
* **genetics:** plant dropdowns (flower/veg) in Log Pollination form ([02b30bc](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/02b30bc64366b2e2653ad7905289529e75c2b5d1))
* Grid slice end-to-end (issue [#115](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/115)) ([a064822](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/a064822ff2b71ecc126f5d81e52c7b897b35637c))
* hassCall seam + mutate primitive + Plant slice pilot (issue [#113](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/113)) ([94dae18](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/94dae185ff52b191809187e9385b83eaff1e4775))
* HeaderMetrics deep module (issue [#125](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/125)) ([c041137](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/c041137d94b5a2a6e59ff0a0cfd3c6e5a509c9e7)), closes [#144](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/144)
* hero multi-color stage aware svg rendering ([a7649ab](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/a7649ab50924b411832e88a0163785eb80c88dcf))
* horizontal scroll for edit mode banner and timeline action buttons ([1b653cc](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/1b653cc24808e1b157a5749c5016dff336df026c))
* Implement `GrowspaceAdapter` to transform API data, including nested environment configurations and grid-to-plant array conversion, and enhance data service to fetch growspace collections with improved schema validation. ([eafdde1](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/eafdde1820a7196f26dbca67e380913bb327218c))
* Implement `GrowspaceHistoryController` to centralize history data and graph state management across components. ([d3c02c9](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/d3c02c96e2ace3dcc1d5610d0486c8bfd07ef1cb))
* Implement `movePlantToGrowspace` in the store, pass `hass` to dialogs, and refine data service calls for plant harvest and clone movement. ([b633435](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/b63343512b6998ec29277a2998704ee9cc494ca5))
* implement a centralized dialog host component and refactor dialog styles into a shared module ([52de0a1](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/52de0a1318a3c4a060ba6766170b4372e8acc92c))
* Implement API schema validation, introduce localization utilities, and refactor data adaptation for growspace entities. ([ccfa730](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/ccfa730a2dc5c61e3d2e1ded68e38a68c32cfbd5))
* implement client-side history caching using localStorage to improve initial load times and reduce API calls. ([8e89890](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/8e898901ee82ef3087df91f0f5d24722d59e0e39))
* implement collapsible light cycle card and interactive environmental graphs ([9b0dd58](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/9b0dd5837b50bb632491932183a34acfdc029f16))
* Implement comprehensive UI and backend enhancements across the Growspace Manager Card, including new features, bug fixes, and updated visual regression tests. ([467fa85](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/467fa8539b3dd9bc1290df0c8e320569571c2bfd))
* Implement day/night specific VPD thresholds and utilize light history for accurate sparkline segmentation. ([4991038](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/499103842608cae2f5899799a730382e92144953))
* Implement day/night specific VPD thresholds based on light history and add history normalization utility. ([d4e3f82](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/d4e3f828f5b832489b00ba2a104b48999523ddff))
* implement drag-and-drop for header chips and add comprehensive unit tests for header actions and menu interactions ([dee594b](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/dee594bab1a8d9483b50bbb94c06e39cb1c91cd5))
* Implement drag-and-drop for plant cards and update editor selects to Material Design components. ([fd6883b](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/fd6883b0c9e024aabeede8fd6acc77baa75ad034))
* implement drying management features including weight/moisture logging and visual tagging via a new plant tab ([7f204cf](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/7f204cf432ad2ee747b08258439074c602129f76))
* implement dynamic tab visibility and setup hints in irrigation dialog based on device capabilities ([d24b94d](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/d24b94d07628f8f02520e21f42f56de75f477a74))
* implement GridInteraction state machine with unit tests for UI interactions ([59686ab](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/59686ab16d5f5e0e5db57226e0f26059f1eab96c))
* Implement growspace edit/delete functionality and add comprehensive plant lifecycle E2E tests. ([bc7fd02](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/bc7fd022a30257a61ddcd0c9bdfd0a89f0c0dd06))
* Implement growspace update functionality with dedicated dialog and store action, including unit tests. ([ee2565d](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/ee2565dd3bd516c0a3bd926d8a929c6dd611ca0a))
* implement GrowspaceLogbookCard with editor and improve irrigation dialog tab visibility logic ([ebab95c](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/ebab95cc9b5a7c3204dd2959bdeeadbd3e5b9686))
* implement IPM preset management and improve UI navigation for preset editors ([5e27c9e](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/5e27c9eb8b2ff29345e91c6a9072a2ac5d620d79))
* implement loading state with skeleton UI for growspace grid data and update data fetching logic. ([144f276](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/144f276d0d17ae2786d208cac1d2747a5dbd86b9))
* Implement mobile app notification service selection for growspace configuration. ([8bd7cbe](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/8bd7cbeed3e24d346a60d815e6eabd62aec35a78))
* Implement mobile drag-and-drop for plant cards and add touch event support for chart tooltips. ([926de79](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/926de7974f5484b74146043a62e3c668756868a6))
* implement mobile-responsive header layout with dynamic stage coloring and device chip re-rendering ([b4eb23d](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/b4eb23d35e6babbb77cbfc2b33183251e6485381))
* Implement multiple view modes (standard, grid-only, header-only) with config options and UI controls. ([1fc3f45](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/1fc3f45ec885918ba1de838310c57b4c9e118d0d))
* Implement nutrient preset recommendations in the watering dialog and refactor dialog UI and component imports. ([9f9ed7d](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/9f9ed7dfaae95e0ea8ae3ab732ceeb9e5e4c6647))
* Implement on-demand history data loading, triggered by the analytics component and managed with loading state flags. ([10ab49a](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/10ab49adf6b34842280e6904aa5b41319d0199ab))
* implement optimistic plant updates in plant slice and add corresponding test screenshot ([c645cb9](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/c645cb99a0fcf7a1b41eeaf3a5290ce18a2cf2b9))
* Implement optimistic UI management and refactor growspace header with new components and tests. ([06b24e2](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/06b24e2dac2ba0972a13f64ac7d57a7273272080))
* Implement optimistic UI updates for plant position swaps and moves with undo/redo support. ([a224e67](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/a224e672d7bfa207029624a51b70e43aa3169511))
* Implement plant cloning functionality and refine dialog property types and event payloads. ([ad3f307](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/ad3f3073c1de745cdc1908519356755e5251d1c0))
* Implement plant deep linking to open overview dialogs and add base URL to print label API. ([7a31195](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/7a311951a231ef0a1957f0ee787d2ebf5aea30bf))
* implement recursive lineage resolution for filtered strain trees ([fc567f1](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/fc567f1c85d8994c85bf838dae138c235d78c8d3))
* Implement robust calculated VPD sensor fallback in history and metrics, supporting both name-based and legacy UUID-based IDs. ([1e8c266](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/1e8c266395551849fccc12bbed63eee58411c95c))
* implement saving state and disable UI during strain updates ([9572cba](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/9572cba5caa7543db07aace58375108f19b58925))
* Implement store-based action dispatching, refactor plant utilities with type-based dynamic row calculation and centralized attribute mapping, and add combined history for analytics. ([b942660](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/b942660fbc1da87428765bd5df6bcedc00bcaf49))
* implement strain image upload via Base64 ([c456a5a](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/c456a5ae0c541c76a7c1d63f810878d4cbc1ad0f))
* implement time-based downsampling for sparkline and VPD charts ([3758451](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/37584514f71b5033c213903bafb2994960a5154c))
* implement two-tier fallback from entity attributes to sensor entities for environmental metrics ([9d38ad9](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/9d38ad947b8690366a5394940f19adcbc2dee3c0))
* implement VPD handling in growspace history controller and add dedicated tests. ([01d8662](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/01d8662fa0bf79cecb20dfeeeba39c7cc01aa42f))
* Improve API response handling and type safety across stores and components ([48790dc](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/48790dc5ae51dc57b7637b54b1e67b98b4345263))
* Improve dialog responsiveness and input styling for better mobile display. ([6222535](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/622253562a4d226bf4a1ee14635a00a53cbd1080))
* improve entity ID lookup by checking sensor attributes and nested observations for device entities ([e17521c](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/e17521c3640eb4c110f86c96713dd524160279c3))
* improve genetics tree interaction handling and update theme variable usage for edges and legends ([3121719](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/3121719e42052c3de16305e2124090a4b7746eee))
* Improve growspace data reliability with empty state handling and stable entity IDs, add calculated VPD and air exchange metrics, and clean up temporary files. ([4134286](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/413428681356f3b4dd3ba0fc0b42ea44097fb8d7))
* Improve history fetching with chunking and light fallback, and optimize device retrieval with sensor ID caching. ([d5f4342](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/d5f4342fb8ed9035c0ae1df8540a6efe108bb6f4))
* improve irrigation dialog responsiveness and tooltip behavior, refine API schema, and enhance keyboard action tests ([3554335](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/355433538a6f6543f415ca30aee21d8cc53ff99a))
* Improve logbook event display by adding a header with time and duration and updating card styling. ([f6306c7](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/f6306c76d1465607d4f7987f692a3b60b4801724))
* improve VPD chart Day/Night inference logic for light history edge cases and dimmer support, and add unit tests. ([824b51f](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/824b51febb8dca3b538ad7598bd1f3f42a103d84))
* increase coverage for data-store.ts ([daba564](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/daba564132c6c4a71c9d4e443ba37b1527b2f3ed))
* Increase items per page in the strain library dialog. ([b5e6a6b](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/b5e6a6bea47f5668ded921bd2f3560bea5f84755))
* Integrate Zustand devtools into the growspace store. ([b4d3011](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/b4d3011ae226d92a8ae334e80b25cd3ce9742921))
* Introduce `growspace-analytics` component to encapsulate graph rendering and update icon imports. ([66019f2](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/66019f21ce3a454b97d4c444b7c95ed04f128261))
* Introduce `HassSubscriptionController` and dedicated view components for the growspace card. ([c9ed8fb](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/c9ed8fb7d3c10df47ccd181f8b0a0534799b55b9))
* Introduce `HomeAssistantGrowspaceAdapter` and `GrowspaceDataService` for enhanced API interactions and data management. ([76aa6f0](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/76aa6f070715e5d301078e5d3537852090d336bb))
* Introduce a dialog for adding multiple plants and update related plant management APIs, actions, and UI components. ([d69d4cb](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/d69d4cbdba9283ec9327b93c5d77b5b88cc3ef5a))
* Introduce chart utilities for sparkline generation with VPD status visualization and add glassmorphism CSS variables. ([99e9b1c](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/99e9b1ce6bc80569889338f957953f116f941951))
* Introduce comprehensive MD3-inspired UI styles for components and add unit tests for metrics utilities. ([e12c10c](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/e12c10ca59271dec86279459165d6b71174a853e))
* Introduce data store, refactor growspace card to utilize it, and enhance unit test coverage for event bindings and static methods. ([5d7e7ce](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/5d7e7ce3d42819261e95399d2cd550abc0cf8f40))
* introduce device-state slice to manage normalized device snapshots from Home Assistant entities ([fa6dbf8](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/fa6dbf8512b300858ab5b80a8cd6bf0476d770cf))
* introduce Grow Master, Add Plant, and Config dialogs, and add dry/cure start dates for plants ([31dd616](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/31dd61640d99afa917aaac049aaf7546a32198c8))
* introduce growspace-view-switcher with multiple layout modes and heatmap integration ([fc0c931](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/fc0c9315f1a241cbb5ab1389a33831c9f588e15f))
* Introduce GrowspaceStore for centralized state management and UI interactions within the card. ([f45a4e0](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/f45a4e0960bd75c50ed5e2d6cc4e147b73253be7))
* introduce GrowspaceStore registry and shared store with expanded test coverage and UI component updates ([2b691aa](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/2b691aaddd7641bd0c01cda752310012dfacecc9))
* introduce GrowspaceTankCard and update irrigation dialog visibility logic ([eac7435](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/eac74359bc0906396b497cd1d51286c035bd9816))
* Introduce GrowspaceViewSwitcher component to dynamically render growspace views and add its unit tests. ([973e27a](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/973e27a9d4e961963d6552151e95eb2db6528748))
* introduce history-store to manage analytics data and actions, refactoring GrowspaceAnalytics and GrowspaceHistoryController to utilize it, and add new keyboard and dialog action stores. ([0ed1652](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/0ed1652a765a9b619795b8365519420d9018fefc))
* introduce LayoutSpec declarative layout module ([#127](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/127)) ([f67e517](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/f67e51727ad11b7944c675b1db546686f3d16a45))
* Introduce Lit Context API for `hass` and `config` properties, removing explicit passing to child components and refactoring render logic. ([eba262a](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/eba262af3a35858ded4d74a8699778794b9289d2))
* introduce new API services and related actions, components, and tests for various growspace management functionalities ([8402c58](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/8402c5886310e1175fdca546e0faf330bdd4bb04))
* Introduce new dialogs for snapshots, crop steering, EC ramp editing, and harvest scoring, and integrate harvest scoring into plant overview. ([879e6bc](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/879e6bcf4caa2423de34859af8482f178296da9a))
* introduce new Growspace Grid, Analytics, and AI Insight cards with their respective editors and tests ([36f7d07](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/36f7d078f65d289c2ef839e354b23889b564d3ca))
* introduce plant transplant mode with new UI state and dedicated panel. ([3e9fa70](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/3e9fa708e2518e5cdf0da660d31a1e862b2c22aa))
* Introduce support for multiple entities per growspace function and enhance analytics to display specific sensor data using composite keys. ([e01b530](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/e01b530fe0bc4349450c77ec00462d3387a5065b))
* Introduce timeline service and quick note input, refactor logbook controller, and add comprehensive unit and e2e tests. ([9b1ee23](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/9b1ee237f14adcb5b76c1f31584bd34aa93a0e39))
* Introduce unit support for number input and reorganize config dialog environment settings with new sections and icons. ([ebac31d](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/ebac31df25e28f7fb981d1e19fef5f4d5cdf056e))
* **irrigation-dialog:** add edit dialog UI template ([4e7d518](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/4e7d518fb2fbfb1b228073d42bf705ba63247364))
* **irrigation-dialog:** add methods to start edit mode ([cb93b65](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/cb93b659f5d43dfa7a0789c188dd2069086fe514))
* **irrigation-dialog:** Add save edited irrigation time with transaction and rollback ([6692087](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/6692087aacf4ab6def4a7158598563b7816ed85f))
* **irrigation-dialog:** add state variables for edit and undo functionality ([0528630](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/052863071d96e6f9ab6da0dd3774a25f56d14686))
* **irrigation-dialog:** add toast notification templates ([0891558](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/08915580d0368bf992b63eaee9599d0c0c1edaec))
* **irrigation-dialog:** implement delete with toast trigger ([6acccc2](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/6acccc20c89d8d0c80babf5c9a21e84a29dc5701))
* **irrigation-dialog:** implement save edited drain time with rollback ([e4c2e80](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/e4c2e8063a4986692b93a27057e5328e1d1b97ff))
* **irrigation-dialog:** implement undo delete functionality ([fc596a6](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/fc596a69e64fdbfe5ab9126b3817fe17c4d6245a))
* **irrigation-dialog:** openIrrigationDialog scroll-to-field focus animation ([#109](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/109)) ([f091a86](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/f091a8666a67e4b997abdbc5e706254fdac7845c))
* **irrigation-dialog:** replace confirm dialog with edit mode trigger ([29bbdab](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/29bbdab0491f646e03df07151e91c674765b4517))
* **irrigation:** wire up Config tab, Run Now button, telemetry, and stage analytics ([#371](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/371)) ([d0c37a3](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/d0c37a3ed58b4a25ea899766c9c9e786bd36529c))
* localize card editor schema labels ([feec599](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/feec599fb5c0e314a39b87bd6b8efa776e52125a)), closes [#90](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/90)
* **logbook-slice:** add Logbook slice + migrate timeline-service consumers ([#118](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/118)) ([8edf143](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/8edf14367b04bbb90144eef8eaab3271a6bb9c62))
* map irrigation tank properties to API payload format with conditional volume inclusion ([ae7e8b6](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/ae7e8b63362818d28918bb4242af97daa974d427))
* modify severity color logic to account for optimal sensor types ([0521665](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/052166590cfb59d277c0b06b91b12c33b288bedf))
* **mutate:** scope undo stack per growspace ([#136](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/136)) ([4d8bde2](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/4d8bde28391429e18723941d03fd091e5f916d52))
* new circulation fan module ([f408217](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/f408217a146d0adcbca085e01ea16cba63dce370))
* note image overlay ([c77fc44](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/c77fc448bda950fb4e0133b6dc8cb382fa9315e1))
* only display current stage icon in mobile view ([9d0e2a7](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/9d0e2a718316df9c69230e06c32d52e2f51f8d5a))
* optimal Chip stage aware colors ([a75fa8e](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/a75fa8ef2dcc48903ec02f1c5f18ccff5e3edf8d))
* Optimize chart tooltip rendering with requestAnimationFrame and update binary sensor header display logic ([d66205d](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/d66205d4559aec60d58871a9deba4efb200b1ece))
* Optimize history data fetching via new WebSocket endpoint and improve chart downsampling logic. ([4af0379](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/4af0379ba924e6ad0c8d0ad1f895d41e9696c350))
* pass selectedDevice ID to growspace-timeline component in logbook card ([130afe7](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/130afe7d285f4d0f07e1d8ad0f7351a1847c270c))
* per-instance grid atoms — fix singleton shared state (issue [#143](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/143)) ([8ffb537](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/8ffb537f383afcf9acba031d7c765ff144f59c6a))
* Phase 1 - Architecture refactor foundation ([76ccd23](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/76ccd23ef684b3117706603c91d797a2077e3cb0))
* Phase 2 - Plant card refactor with ViewModel pattern ([25519f1](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/25519f1a5d626638ebac04a3f1aa717f3daa7475))
* Phase 3 - Plant overview dialog refactor with ViewModel pattern ([e1dc859](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/e1dc8598889f6175d706fb0f000a153116219141))
* Plant overview dialog now dynamically displays plant data from the growspace store. ([c8a1790](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/c8a1790d8bceb0ff52358e31083c7fa2a9e140d4))
* **pollination-log:** add delete pollination with inline confirmation ([2c20a5e](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/2c20a5e93dc9c0e3e4614147f94df3c167ace93c))
* **pollination-log:** add edit pollination capability ([329bba0](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/329bba056af1e37a1786813832d7f4f27624011e))
* **pollination-log:** show strain+phenotype instead of raw plant IDs ([e674dc8](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/e674dc871275765211fe1ccd617f16ebf6db5077))
* promote dev to stable release ([#684](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/684)) ([220cd2d](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/220cd2d81d46ab6413ac654668b4d941972c494c))
* Provide autocomplete suggestions for nutrient names in preset editor and watering dialog. ([5e1a793](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/5e1a793580510de583ec6816fdea93ebff23b8d7))
* Redesign edit mode banner with icon buttons, a blurred background, and updated styling. ([8b57b70](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/8b57b70f86ee7126e07be4aa0722b08246be2cce))
* redesign GrowspaceSubareaCard with modern glassmorphism UI, improved typography, and metric icons ([9908346](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/9908346ff66bb56dceaf17207825984f05693516))
* redesign Strain Library UI with browse and editor views ([e6df5ed](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/e6df5ed10de5b16f9adfef8900410bacf3dd7eb0)), closes [#1a1a1a](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/1a1a1a)
* refactor 3d view ([67e5a1a](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/67e5a1ad705369b0f36778800213ad79a32b091b))
* Refactor growspace data parsing to use structured subsets for biological, environment, and stats metrics, and update related types and components. ([16bba4e](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/16bba4e388d30a36818e4c4c0260f4dc879db534))
* Refactor growspace header menu with new toggle switches, dehumidifier control, and updated item labels. ([3653291](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/36532916332fab9c60445675a9825808457a499d))
* refactor nano stores for ui state management ([b43f176](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/b43f176c8a842e0d5453534d326e26b477ee1ecd))
* Refactor PlantStage to an enum and add last_updated to the growspace device. ([4ab7f3b](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/4ab7f3b8d9c3159d10b7537f002949f5e1c71531))
* refactor sensor fields to arrays and add humidifier configuration support ([95054e7](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/95054e77df9f49192880d0ec9389beaf2d526980))
* Refactor UI dialog actions into dedicated store methods and enhance IPM/Training actions with selected plant context. ([93f5267](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/93f5267aefb1a46c759db94a4dd6497077379d14))
* refactor unit test from jsdom to vitest browser mode ([aa059cc](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/aa059cc44b87b4497e435ab1e8a3fc864291baca))
* refactor viewmodel and add print label functionality ([4d98da4](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/4d98da46798b0f08db27e1542cf01e087e2576fc))
* refresh data after irrigation dialog changes and load sparkline history on card initialization ([d985173](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/d985173812283245f996e231986bb9ce995bc499))
* Reimplement plant entity collection from growspace grid and refactor graph rendering to support metric sorting. ([46b1593](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/46b1593bd226efbd2110b65fec1d93c37bd297a6))
* Remove `capture='environment'` from image file inputs in quick notes and strain library dialogs. ([0b028ed](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/0b028ed8f0b9c68617ab16e12eae8a0610d27169))
* Rename event type to GrowspaceEvent and enhance logbook UI to display event severity and category. ([8989d82](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/8989d8292c7974bfb26096dffae2dd649d1c6dc9))
* replace mobile environment stats expand/collapse with horizontal scroll and fade effect. ([0b53f4a](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/0b53f4a92913a8c6c4bef24c32ebda3c9b20745e))
* replace native alerts with custom toast notifications ([627418e](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/627418e9b3a1886c2b1224106e05766d922603fc))
* replace native browser confirm with a custom dialog for strain deletion ([9661718](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/96617182c25afcfa28fc203af0ea88debf352a9e))
* Set up a new Playwright-based end-to-end test suite and update a unit test file. ([097a0a3](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/097a0a340e5e33c737b794b84d9fe10138904321))
* show phenotype in lineage tree and autocomplete dropdown ([f3bd340](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/f3bd340397d92feb0199e197712ebeb83f262ad6))
* stage awareTimlineIcon ([c7c22f6](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/c7c22f63ce7dfa52d8955194dbb835af84874389))
* standardize card editors with ha-form, add GrowspaceOptionsController, and include theme picker ([39b7106](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/39b7106d4d2d0b735292ab23b2e5ee2765d0b3f7))
* **strain-library:** add breeder delete confirmation dialog ([54a43a7](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/54a43a739f0d8c5945275b70c12b7658b344604f))
* **strain-library:** add breeder dialog state and helper method ([7c01f25](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/7c01f251957effcc901256251302683ee59c9e1f))
* **strain-library:** add Manage Breeders button to browse view ([6a650f0](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/6a650f0fafe85a7b63bae22b7432e0ace2a14bc4))
* **strain-library:** implement breeder dialog list view ([6ac1cf0](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/6ac1cf06f33a8a30fa597a82ab9ee55083b0aadf))
* **strain-library:** implement breeder editor sub-view ([173b372](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/173b3729acfe9a1535be13e1cb8722b0608e97e6))
* **strain-slice:** add Strain slice + migrate StrainAPI consumers ([#119](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/119)) ([ee45bab](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/ee45bab3d021ca08edb834b633f00a36efa47e5c))
* **subarea-slice:** add Subarea slice + migrate SubareaAPI consumers ([#121](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/121)) ([9b4d795](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/9b4d79595f6abe41e22eb3435918106b71f20fc1))
* Support separate history data for dehumidifier, exhaust, humidifier, and soil moisture metrics in environment charts. ([7326fda](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/7326fda674af8ad266056d7f76b7e897f8e19d3f))
* switch to standard view mode when entering edit mode from compact view ([73cd2f6](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/73cd2f6cfc56284a4886df1f1ecca28bf57c2c96))
* tankLevel chip now displays value with % suffix ([72042d0](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/72042d04d5d8612dd34bc47d39a9d6c7e8e095c1))
* **testing:** increase test coverage for mockup UI ([c9adb09](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/c9adb092554e7d4daf1e479214d084d3bc495112))
* timeline action buttons, batch action bar icons added ([45b472f](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/45b472f32039e7f8de4988a7e236d8035bbbd803))
* timeline notes with image and enviroment snapshot ([3334f3f](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/3334f3fa4889e67317dcf1156b79177e91c1b86f))
* **tooltip:** add help tooltip structure to all remaining dialogs ([f7a1f36](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/f7a1f367fa1277dde57be9e6f48d8c380b1f5269))
* **tooltip:** add help tooltips to crop steering dialog ([45032f6](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/45032f64b524b229d953a6c67353e18edbdbed86))
* **tooltip:** add help tooltips to EC ramp editor dialog ([f200547](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/f20054772d175bada18efbf0f2820ded91f990a4))
* **tooltip:** add help tooltips to irrigation dialog ([8cfad07](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/8cfad07a2480d89b69b023d444aa91a2b53091d9))
* **tooltip:** add help tooltips to nutrients dialog ([ca092e8](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/ca092e8c640277a62dc283e07f911e4b32abaa55))
* **tooltip:** upgrade header buttons and chips to use gs-help-tooltip ([8cb433f](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/8cb433fee3f5f1ce9a4ed35c0d0562b3a019131c))
* **ui-slice:** add slices/ui — module-level atoms and mutators ([abf9521](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/abf9521e1e767763785f596da64610d231b38b35)), closes [#123](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/123)
* Update AI assistant to support new backend services ([020257b](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/020257b69725525c1c2055715440c483d0c97bf9))
* update graph data transformer and compiled assets ([623f1d2](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/623f1d2df42f902cd27cad2a5df98cd9ee5bf9c1))
* Update growspace card data handling and add GitHub Actions cleanup workflow. ([b26dfeb](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/b26dfeb350c9709f474047db12a9714fa96e576f))
* Update growspace editor to use ID-name pairs for selection, utilizing IDs as option values. ([e850876](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/e85087693907ac8faae8ecdca020eabe58280d96))
* Update growspace header to use settings icon and remove unused properties and imports. ([6cc2be4](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/6cc2be475092873cca051b1d97647a2933be0567))
* Update Growspace Manager Card functionality and Playwright tests ([e76486b](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/e76486b68d887733846374532d33dcc9cbd0addc))
* Update growspace manager card logic, data service, and tests for bulk editing, graph time ranges, and tooltips. ([c1600f1](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/c1600f12c2d1cd6e3cc2bb98ba7be36d6c3a8f54))
* update irrigation dialog to use GrowspaceDevice object and add structured irrigation configuration` ([f6dc9fe](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/f6dc9fe0295e88155bd65a17167c806405118420))
* Update logbook severity color calculation to consider sensor type, reversing color meaning for optimal values. ([0016c2b](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/0016c2b02a3c6756a004f65f9854eb5260534d27))
* update Material Design Icons and data service logic ([a4ea39b](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/a4ea39bfd1f7f68ebbd1dc8a6d68a29c662792e3))
* update plant identity card with move functionality, growspace selection, and lineage tree import support ([9091b6a](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/9091b6a0bd888769e74351fab8d7fccd2246c1fb))
* update plant-card-empty styles to use --primary-color tokens and add unit tests ([ccf55ef](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/ccf55ef659716904650828edd6139397a28167e7))
* **ux:** implement mobile bottom sheet dialogs with slide-up animation (<600px) ([fc6c4a3](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/fc6c4a3a1ef8507a2db2d9c0d8ec1faf3d321494))
* **vision:** add vision checkup config section to config dialog ([4986009](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/498600950f3b53ebe0c2888238abf99f19dcf604))
* **vision:** add vision checkup constants and types ([36af46e](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/36af46e70f553e92ff5ada3a23aca30e78ba8d5d))
* **vision:** add Vision Checkup tab to snapshots dialog ([71aba81](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/71aba81b9aaf9f442f89c2ab8db0164f7f450d83))
* **vision:** add VisionAPI and integrate into DataService ([55de697](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/55de69750026c7c72aab76da73d0a0da2216984a))
* visualize crop steering phases and VWC targets with an interactive schedule timeline ([3370d9d](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/3370d9df9be621284ffca5082cd2d2befd88a8a6))
* wire breeder dialog to WebSocket API ([3059f5b](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/3059f5bf815b14fe6b25da47c10218167dd5f83b))
* wire footer Run Now button and live cycle timestamps ([584d153](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/584d1534c29ed666406a7eb5e604066978c2edca)), closes [#97](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/97)
* wire Phase Triggers in Crop Steering tab to backend fields ([0717486](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/071748615a28cf1d374016fd0a042bbe53023199)), closes [#98](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/98)


### Performance Improvements

* Add CSS containment for improved rendering and optimize device state updates to prevent unnecessary re-renders. ([632566c](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/632566c7c3cca1af6047f437c9509313f6fa9682))
* cache combined history data, refactor drag-and-drop handling, and remove old verification scripts. ([72d8178](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/72d81785aca31732ded60fef018041420eea7a81))
* Cache computed data in analytics and header components to improve rendering performance. ([618be9a](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/618be9ad46312b24688d1c4fda27a83331500ed8))
* Improve graph hover tooltip accuracy and performance with ResizeObserver, RAF throttling, and padding adjustments. ([5c1177b](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/5c1177bd1a9f70e6fd879d2057cfd67715b02a1d))
* Optimize chart data point min/max/sum calculation with a single-pass loop to improve performance. ([a9eb1a0](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/a9eb1a00021fce399c88d044980e114c0f09e531))
* Optimize Growspace history fetching by introducing batch API calls in the data service and controller. ([0dfe999](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/0dfe9990b952693cfdceebb9ddf54ad85383807e))
* Reduce spark chart data points for improved performance across various time ranges. ([9dbd07f](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/9dbd07f131f6b1bc00f735f98a4c60d4573405e0))


### BREAKING CHANGES

* harvestPlant now requires exact growspace ID
(no string fuzzy matching like \"My Dry Room\" → \"dry\")
Tests: 901 passed, build successful"

# [1.1.0-next.161](https://github.com/Venosta-web/lovelace-growspace-manager-card/compare/v1.1.0-next.160...v1.1.0-next.161) (2026-08-20)


### Bug Fixes

* enforce local test and typecheck hooks ([#683](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/683)) ([f63ed7c](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/f63ed7c8392fda694b901bec5ade5acadc55b1be))

# [1.1.0-next.160](https://github.com/Venosta-web/lovelace-growspace-manager-card/compare/v1.1.0-next.159...v1.1.0-next.160) (2026-08-20)


### Bug Fixes

* speed up seven-day graph loading ([#682](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/682)) ([fb64794](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/fb6479498f06b7ee59745ce8218c7d3b8563b3a3))

# [1.1.0-next.159](https://github.com/Venosta-web/lovelace-growspace-manager-card/compare/v1.1.0-next.158...v1.1.0-next.159) (2026-08-20)


### Bug Fixes

* render percentage light history as steps ([#681](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/681)) ([069d2a5](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/069d2a5b0a2a61e158efd7690ed5702aa5756fd6))

# [1.1.0-next.158](https://github.com/Venosta-web/lovelace-growspace-manager-card/compare/v1.1.0-next.157...v1.1.0-next.158) (2026-08-20)


### Bug Fixes

* **environment:** render tank consumption history bars ([#680](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/680)) ([54486ea](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/54486ea1ae68e55f992013acdb9f098d53e44d91))

# [1.1.0-next.157](https://github.com/Venosta-web/lovelace-growspace-manager-card/compare/v1.1.0-next.156...v1.1.0-next.157) (2026-08-20)


### Bug Fixes

* **editor:** show empty growspace picker state ([#679](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/679)) ([a832816](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/a8328168883fb602daa1cb7983d43bd13d3f2675))

# [1.1.0-next.156](https://github.com/Venosta-web/lovelace-growspace-manager-card/compare/v1.1.0-next.155...v1.1.0-next.156) (2026-08-20)


### Bug Fixes

* **subarea:** migrate growspace config key ([#678](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/678)) ([8f0e9ca](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/8f0e9ca750795a4da3504c5fcf031ff439462e6e))

# [1.1.0-next.155](https://github.com/Venosta-web/lovelace-growspace-manager-card/compare/v1.1.0-next.154...v1.1.0-next.155) (2026-08-19)


### Bug Fixes

* **editors:** route ai-insight & tank editors through GrowspaceOptionsController ([#677](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/677)) ([192f8e4](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/192f8e4271be969c9e4f458e732a4e5b4f229868)), closes [#672](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/672)

# [1.1.0-next.154](https://github.com/Venosta-web/lovelace-growspace-manager-card/compare/v1.1.0-next.153...v1.1.0-next.154) (2026-08-18)


### Bug Fixes

* **config:** give ha-entity-picker a min-height floor in the Sensors tab ([#676](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/676)) ([8db0cd6](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/8db0cd651e6bc6f549aaef13e347933b4ea4aaea)), closes [#673](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/673)

# [1.1.0-next.153](https://github.com/Venosta-web/lovelace-growspace-manager-card/compare/v1.1.0-next.152...v1.1.0-next.153) (2026-08-18)


### Bug Fixes

* **dialogs:** seed AddPlantDialog from the clicked cell's row/col ([#671](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/671)) ([adf26b3](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/adf26b381cae1a3a6cee86581785d973f1b009a1))

# [1.1.0-next.152](https://github.com/Venosta-web/lovelace-growspace-manager-card/compare/v1.1.0-next.151...v1.1.0-next.152) (2026-08-18)


### Bug Fixes

* **e2e:** close the .env.test gitignore gap and the substrate_ec_sensors drift ([#669](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/669)) ([f48c5a7](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/f48c5a7f41b258ec68a36d6e3f7b141339b3bfeb))
* **e2e:** provision simulated sensors and fix stale VWC strategy test ([#670](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/670)) ([e3be433](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/e3be433c808ae3b92157d031a54fb67be9cbfd37)), closes [#640](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/640) [#639](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/639) [#641](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/641) [#f44336](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/f44336) [#2196f3](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/2196f3) [#hex](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/hex)

# [1.1.0-next.151](https://github.com/Venosta-web/lovelace-growspace-manager-card/compare/v1.1.0-next.150...v1.1.0-next.151) (2026-08-17)


### Bug Fixes

* **environment:** optimistically patch device state on humidity control toggle ([#668](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/668)) ([118a65c](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/118a65cbded31cc5364ccde78dace487693bb38b))

# [1.1.0-next.150](https://github.com/Venosta-web/lovelace-growspace-manager-card/compare/v1.1.0-next.149...v1.1.0-next.150) (2026-08-17)


### Bug Fixes

* **environment:** make the 3D tank's liquid and label resolve to one colour ([#641](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/641)) ([#667](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/667)) ([0ebb4fc](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/0ebb4fc3caa92f1498b43c28fd2b284d9ec82f53)), closes [#640](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/640) [#639](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/639) [#f44336](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/f44336) [#2196f3](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/2196f3) [#hex](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/hex)

# [1.1.0-next.149](https://github.com/Venosta-web/lovelace-growspace-manager-card/compare/v1.1.0-next.148...v1.1.0-next.149) (2026-08-17)


### Bug Fixes

* **environment:** feed the VPD cloud shader and its legend from one ramp ([#640](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/640)) ([#666](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/666)) ([219a9c4](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/219a9c45ac169153559d309e224a96965ffc24fc)), closes [#639](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/639)

# [1.1.0-next.148](https://github.com/Venosta-web/lovelace-growspace-manager-card/compare/v1.1.0-next.147...v1.1.0-next.148) (2026-08-17)


### Bug Fixes

* **environment:** take the ramp's optimal stop from the status green ([#663](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/663)) ([7181f5c](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/7181f5cc84aeeddd41a7a5e0c30388564960a247)), closes [640/#641](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/641) [#639](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/639)

# [1.1.0-next.147](https://github.com/Venosta-web/lovelace-growspace-manager-card/compare/v1.1.0-next.146...v1.1.0-next.147) (2026-08-17)


### Bug Fixes

* **arrange:** convert plant layout positions at the backend seam ([#662](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/662)) ([5c44faa](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/5c44faa2fdf7275699d72472a7265ddb2c14b59f))

# [1.1.0-next.146](https://github.com/Venosta-web/lovelace-growspace-manager-card/compare/v1.1.0-next.145...v1.1.0-next.146) (2026-08-17)


### Bug Fixes

* **design:** decide and migrate the colour roles the palettes could not answer ([#661](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/661)) ([898cb4d](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/898cb4d4337e9df99a91a912a73b58d91447ccfd)), closes [#634](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/634) [#hex](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/hex) [#555](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/555) [#555555](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/555555) [#4caf50](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/4caf50) [#4caf50](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/4caf50) [#639](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/639) [#639](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/639) [#4caf50](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/4caf50) [#2196f3](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/2196f3) [#03a9f4](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/03a9f4) [#2196F3](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/2196F3) [#26c6da](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/26c6da)

# [1.1.0-next.145](https://github.com/Venosta-web/lovelace-growspace-manager-card/compare/v1.1.0-next.144...v1.1.0-next.145) (2026-08-17)


### Bug Fixes

* **design:** document and migrate the three categorical palettes the js bucket held ([#659](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/659)) ([b154b4e](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/b154b4e55a8799d42ce62dbaeaacd078d9692f3f)), closes [#634](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/634) [#hex](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/hex) [#555](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/555) [#555555](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/555555) [#4caf50](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/4caf50) [#4caf50](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/4caf50) [#639](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/639) [#639](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/639) [#4caf50](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/4caf50)

# [1.1.0-next.144](https://github.com/Venosta-web/lovelace-growspace-manager-card/compare/v1.1.0-next.143...v1.1.0-next.144) (2026-08-16)


### Bug Fixes

* **design:** resolve the VPD heatmap ramp at draw time ([#639](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/639)) ([#658](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/658)) ([44bc722](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/44bc72273a73f5b4364da67d8dc4c1ef32843aab)), closes [#ff9800](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/ff9800) [#ffa726](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/ffa726)

# [1.1.0-next.143](https://github.com/Venosta-web/lovelace-growspace-manager-card/compare/v1.1.0-next.142...v1.1.0-next.143) (2026-08-16)


### Bug Fixes

* **design:** put the sub-floor caption sizes on the xs token ([#657](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/657)) ([b2d0e70](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/b2d0e705595db2ee9ddb314ac1e22b072ad10729)), closes [#591](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/591) [#610](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/610) [#590](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/590)

# [1.1.0-next.142](https://github.com/Venosta-web/lovelace-growspace-manager-card/compare/v1.1.0-next.141...v1.1.0-next.142) (2026-08-16)


### Bug Fixes

* **design:** migrate the js-held colour data through the token seam ([#656](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/656)) ([b49fd2d](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/b49fd2ddfe7bc90fdf4518a76ff6ab7cfbe44627)), closes [#ffeb3b](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/ffeb3b) [#7986cb](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/7986cb) [#632](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/632) [#ffc107](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/ffc107) [#ffeb3b](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/ffeb3b) [#3f51b5](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/3f51b5) [#ff9800](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/ff9800) [#hex](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/hex) [#634](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/634) [#ff9800](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/ff9800) [#4CAF50](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/4CAF50) [#hex](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/hex) [#576](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/576) [#hex](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/hex) [#2196f3](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/2196f3) [#009688](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/009688) [#hex](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/hex)

# [1.1.0-next.141](https://github.com/Venosta-web/lovelace-growspace-manager-card/compare/v1.1.0-next.140...v1.1.0-next.141) (2026-08-16)


### Bug Fixes

* **design:** migrate the gradient stops to the gradient tokens ([#655](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/655)) ([6aedcab](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/6aedcabd57d84bc34268df7feb353df045637f25)), closes [#388e3c](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/388e3c) [#4caf50](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/4caf50) [#632](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/632) [#649](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/649) [#4caf50](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/4caf50) [#1e1e1e](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/1e1e1e) [#45a049](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/45a049) [#4caf50](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/4caf50)

# [1.1.0-next.140](https://github.com/Venosta-web/lovelace-growspace-manager-card/compare/v1.1.0-next.139...v1.1.0-next.140) (2026-08-16)


### Bug Fixes

* **design:** migrate the css and inline colour literals to tokens ([#654](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/654)) ([e8aa867](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/e8aa867c8d65285c08f86205a984f5caa32145f6)), closes [#576](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/576) [#ffc107](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/ffc107) [#631](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/631)

# [1.1.0-next.139](https://github.com/Venosta-web/lovelace-growspace-manager-card/compare/v1.1.0-next.138...v1.1.0-next.139) (2026-08-16)


### Bug Fixes

* **ai:** drop allow-custom-entity from the agent setup banners ([#653](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/653)) ([3e4bf02](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/3e4bf02145de40a645dc3f25c617b06e3543812a)), closes [#599](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/599) [#642](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/642)

# [1.1.0-next.138](https://github.com/Venosta-web/lovelace-growspace-manager-card/compare/v1.1.0-next.137...v1.1.0-next.138) (2026-08-16)


### Features

* **irrigation:** pick the tank sensor with the shared entity picker ([#652](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/652)) ([eb8c1c9](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/eb8c1c9f963b1221b1f70c59989120629ba378de))

# [1.1.0-next.137](https://github.com/Venosta-web/lovelace-growspace-manager-card/compare/v1.1.0-next.136...v1.1.0-next.137) (2026-08-16)


### Features

* **subarea:** pick subarea entities with the shared config field ([#651](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/651)) ([7d9a02d](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/7d9a02d721aa91c853a43993ac4387adce762910))

# [1.1.0-next.136](https://github.com/Venosta-web/lovelace-growspace-manager-card/compare/v1.1.0-next.135...v1.1.0-next.136) (2026-08-16)


### Features

* **config:** pick entities with ha-entity-picker instead of a datalist ([#650](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/650)) ([f70edc7](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/f70edc7a8f760ae76ab466f00c3b4b33774fa951)), closes [#544](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/544)

# [1.1.0-next.135](https://github.com/Venosta-web/lovelace-growspace-manager-card/compare/v1.1.0-next.134...v1.1.0-next.135) (2026-08-16)


### Bug Fixes

* use dark foregrounds for filled controls and toasts ([#649](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/649)) ([60e0ac1](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/60e0ac16acefe4db78fd5d416d4d070d35c9d0c7))

# [1.1.0-next.134](https://github.com/Venosta-web/lovelace-growspace-manager-card/compare/v1.1.0-next.133...v1.1.0-next.134) (2026-08-16)


### Features

* **design:** decide the colours with no home in the design system ([#646](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/646)) ([38c3b37](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/38c3b37aea1a7bc446762096202846a357612576)), closes [#631](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/631) [#ffc107](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/ffc107) [#90a4ae](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/90a4ae) [#632](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/632) [#3](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/3) [#631](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/631) [#634](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/634)

# [1.1.0-next.133](https://github.com/Venosta-web/lovelace-growspace-manager-card/compare/v1.1.0-next.132...v1.1.0-next.133) (2026-08-16)


### Bug Fixes

* **design:** resolve the fallbacks that contradict the token they back ([#644](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/644)) ([27449bf](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/27449bfbb85c412d6d299c17717df815017bf4aa))
* strain library save validation error ([#645](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/645)) ([40f60ab](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/40f60abd13fcb41569b69e04054cd0961b8516f7))

# [1.1.0-next.132](https://github.com/Venosta-web/lovelace-growspace-manager-card/compare/v1.1.0-next.131...v1.1.0-next.132) (2026-08-16)


### Features

* **design:** add the colour roles the migration could not invent ([#637](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/637)) ([92d43b0](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/92d43b07bdd6af184c90569d9cb2fffb3b7fa514)), closes [#576](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/576)

# [1.1.0-next.131](https://github.com/Venosta-web/lovelace-growspace-manager-card/compare/v1.1.0-next.130...v1.1.0-next.131) (2026-08-15)


### Bug Fixes

* **config:** bring config dialog interiors onto the token contract ([#629](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/629)) ([571c4be](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/571c4bef41cd2a39355289e174333eaf64a55fdc)), closes [#539](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/539) [625/#627](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/627) [#546](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/546)

# [1.1.0-next.130](https://github.com/Venosta-web/lovelace-growspace-manager-card/compare/v1.1.0-next.129...v1.1.0-next.130) (2026-08-15)


### Bug Fixes

* **config:** make config tab interiors survive a 390px viewport ([#627](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/627)) ([d464589](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/d4645896a0c849e4006f5656721685458e37adeb)), closes [#540](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/540) [#545](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/545)

# [1.1.0-next.129](https://github.com/Venosta-web/lovelace-growspace-manager-card/compare/v1.1.0-next.128...v1.1.0-next.129) (2026-08-15)


### Bug Fixes

* **design:** make destructive buttons render destructively ([#626](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/626)) ([e1eb96b](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/e1eb96bc913f931dbbeb61c2b6df4d69eb1cb830)), closes [#f44336](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/f44336) [#550](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/550) [#550](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/550)

# [1.1.0-next.128](https://github.com/Venosta-web/lovelace-growspace-manager-card/compare/v1.1.0-next.127...v1.1.0-next.128) (2026-08-15)


### Bug Fixes

* **a11y:** give every animating component reduced-motion coverage ([#622](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/622)) ([1b566d4](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/1b566d4a34289e8a2c0131b9f26d924ce22eb9d9))

# [1.1.0-next.127](https://github.com/Venosta-web/lovelace-growspace-manager-card/compare/v1.1.0-next.126...v1.1.0-next.127) (2026-08-15)


### Bug Fixes

* **design:** drain EC status card uses the documented top accent bar ([#619](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/619)) ([4d1af34](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/4d1af34062b55c776c273d46674eb4f98801b3b2)), closes [#575](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/575)

# [1.1.0-next.126](https://github.com/Venosta-web/lovelace-growspace-manager-card/compare/v1.1.0-next.125...v1.1.0-next.126) (2026-08-15)


### Performance Improvements

* **design:** fill bars animate transform against a fixed track ([#617](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/617)) ([cb2cc86](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/cb2cc867075c679fd77870c1d015f50fe015a511))

# [1.1.0-next.125](https://github.com/Venosta-web/lovelace-growspace-manager-card/compare/v1.1.0-next.124...v1.1.0-next.125) (2026-08-15)


### Bug Fixes

* **design:** resolve the keep-and-document detector findings ([#616](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/616)) ([432782c](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/432782c00a36e2854b98c6463370b2a358c532bb))

# [1.1.0-next.124](https://github.com/Venosta-web/lovelace-growspace-manager-card/compare/v1.1.0-next.123...v1.1.0-next.124) (2026-08-15)


### Features

* **design:** give the portalled dialog host its own token scope ([#610](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/610)) ([73b9831](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/73b983142b3171bfeeaacb9076e13cf2dc36b5f5)), closes [#591](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/591) [#f44336](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/f44336) [#f44336](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/f44336)

# [1.1.0-next.123](https://github.com/Venosta-web/lovelace-growspace-manager-card/compare/v1.1.0-next.122...v1.1.0-next.123) (2026-08-15)


### Features

* **design:** generate design tokens from one typed source ([#607](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/607)) ([928e485](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/928e485dcafa885533f9a031753bccae5297e8b5)), closes [#d32f2f](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/d32f2f) [#ef5350](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/ef5350) [#ff5252](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/ff5252) [#69f0ae](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/69f0ae) [#4caf50](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/4caf50)

# [1.1.0-next.122](https://github.com/Venosta-web/lovelace-growspace-manager-card/compare/v1.1.0-next.121...v1.1.0-next.122) (2026-08-14)


### Features

* **strain-library:** add actionable empty states ([#561](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/561)) ([#588](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/588)) ([063ebe6](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/063ebe6bf7850a77d2de3e8f3f30ff6be3abfe90))

# [1.1.0-next.121](https://github.com/Venosta-web/lovelace-growspace-manager-card/compare/v1.1.0-next.120...v1.1.0-next.121) (2026-08-14)


### Features

* **strains:** give Strain Library actions a clear hierarchy ([#587](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/587)) ([18ce169](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/18ce169568d257569fe878898ab062f201981290)), closes [#560](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/560) [#560](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/560)

# [1.1.0-next.120](https://github.com/Venosta-web/lovelace-growspace-manager-card/compare/v1.1.0-next.119...v1.1.0-next.120) (2026-08-14)


### Bug Fixes

* keep failed strain saves recoverable ([#585](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/585)) ([a942794](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/a9427943314d54c6bbf96e29fa0a159b76515922))

# [1.1.0-next.119](https://github.com/Venosta-web/lovelace-growspace-manager-card/compare/v1.1.0-next.118...v1.1.0-next.119) (2026-08-14)


### Bug Fixes

* **climate:** harden critical temperature cutoff ([#578](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/578)) ([eee23a6](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/eee23a6bd239626b8c3feef043aa76adcfbe34e2))

# [1.1.0-next.118](https://github.com/Venosta-web/lovelace-growspace-manager-card/compare/v1.1.0-next.117...v1.1.0-next.118) (2026-08-14)


### Features

* **a11y:** make the Strain Library browse-to-save flow accessible ([#563](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/563)) ([fa01bda](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/fa01bda1cadaa4444dc064adff97ae2ec383fcde)), closes [#558](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/558)

# [1.1.0-next.117](https://github.com/Venosta-web/lovelace-growspace-manager-card/compare/v1.1.0-next.116...v1.1.0-next.117) (2026-08-14)


### Features

* **config:** unify notification settings design ([#562](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/562)) ([abe1a3c](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/abe1a3c10fad03a64314ea1d1ac26a28f32d3078))

# [1.1.0-next.116](https://github.com/Venosta-web/lovelace-growspace-manager-card/compare/v1.1.0-next.115...v1.1.0-next.116) (2026-08-14)


### Bug Fixes

* **config:** guard dirty drafts on Escape ([#556](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/556)) ([408a77c](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/408a77cec4a355b4b5cdb7ed737b3b6ddad4c1a5)), closes [#549](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/549)

# [1.1.0-next.115](https://github.com/Venosta-web/lovelace-growspace-manager-card/compare/v1.1.0-next.114...v1.1.0-next.115) (2026-08-14)


### Features

* **climate:** consolidate stage VPD overrides ([#554](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/554)) ([e97584a](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/e97584ad58b2ff8676a6b0fa763aa7da6c2a16cb))

# [1.1.0-next.114](https://github.com/Venosta-web/lovelace-growspace-manager-card/compare/v1.1.0-next.113...v1.1.0-next.114) (2026-08-14)


### Bug Fixes

* **config-dialog:** keep the context bar on the growspace being edited ([#553](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/553)) ([2d80f9c](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/2d80f9c449b4ed6144ec06e044438b6b883d0a22)), closes [#548](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/548)

# [1.1.0-next.113](https://github.com/Venosta-web/lovelace-growspace-manager-card/compare/v1.1.0-next.112...v1.1.0-next.113) (2026-08-14)


### Bug Fixes

* **config:** unify stage colours and restore clone ([#551](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/551)) ([4e696a7](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/4e696a7c93014263ad457264502d6260c7810aad))

# [1.1.0-next.112](https://github.com/Venosta-web/lovelace-growspace-manager-card/compare/v1.1.0-next.111...v1.1.0-next.112) (2026-08-13)


### Features

* **header:** unify mobile growspace reading flow ([#536](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/536)) ([503b9c6](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/503b9c63a869d6d7f564a8df5b5634addd8a7afb))

# [1.1.0-next.111](https://github.com/Venosta-web/lovelace-growspace-manager-card/compare/v1.1.0-next.110...v1.1.0-next.111) (2026-08-13)


### Bug Fixes

* **tasks:** harden guided arrange and compare flows ([#535](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/535)) ([184d0a3](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/184d0a3ff01079e1efa2ff70706fba861f454a65))

# [1.1.0-next.110](https://github.com/Venosta-web/lovelace-growspace-manager-card/compare/v1.1.0-next.109...v1.1.0-next.110) (2026-08-13)


### Features

* **header:** prioritize growspace status and next action ([#534](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/534)) ([961c396](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/961c3960b078ac85bcc1395f8a670cbb838f3178))

# [1.1.0-next.109](https://github.com/Venosta-web/lovelace-growspace-manager-card/compare/v1.1.0-next.108...v1.1.0-next.109) (2026-08-13)


### Features

* **header:** add guided arrange and compare flows ([#533](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/533)) ([4d7222e](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/4d7222ecdfce1c8ba0c2c75ee8ac14f2cbf8c4c3))

# [1.1.0-next.108](https://github.com/Venosta-web/lovelace-growspace-manager-card/compare/v1.1.0-next.107...v1.1.0-next.108) (2026-08-13)


### Bug Fixes

* make Vitest coverage opt-in ([#531](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/531)) ([5132125](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/513212535a687cc42acff044d7a7296ce6d29004))

# [1.1.0-next.107](https://github.com/Venosta-web/lovelace-growspace-manager-card/compare/v1.1.0-next.106...v1.1.0-next.107) (2026-08-13)


### Features

* **header:** make controls keyboard accessible ([#530](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/530)) ([4d229e0](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/4d229e069441c6316685de31dc4ef5728d3266eb))

# [1.1.0-next.106](https://github.com/Venosta-web/lovelace-growspace-manager-card/compare/v1.1.0-next.105...v1.1.0-next.106) (2026-08-13)


### Features

* **header:** make growspace status perceivable without color or motion ([#527](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/527)) ([fc435db](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/fc435db7b7a2562ca852980dc0fc21c53fa14a9a)), closes [#522](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/522)

# [1.1.0-next.105](https://github.com/Venosta-web/lovelace-growspace-manager-card/compare/v1.1.0-next.104...v1.1.0-next.105) (2026-08-13)


### Features

* **config:** compose environment saves from dirty groups ([#521](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/521)) ([4ac1b54](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/4ac1b54779ff28613f580abc19f9b3c72e354ac8)), closes [growspace_manager#586](https://github.com/growspace_manager/issues/586) [#505](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/505) [#519](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/519)

# [1.1.0-next.104](https://github.com/Venosta-web/lovelace-growspace-manager-card/compare/v1.1.0-next.103...v1.1.0-next.104) (2026-08-12)


### Bug Fixes

* move Remove Environment into a proper danger zone ([#517](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/517)) ([3cbcbd5](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/3cbcbd53f6c238bf04ea225f965ce57280e89810))

# [1.1.0-next.103](https://github.com/Venosta-web/lovelace-growspace-manager-card/compare/v1.1.0-next.102...v1.1.0-next.103) (2026-08-12)


### Bug Fixes

* **config:** make config rail keyboard accessible ([#516](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/516)) ([f594192](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/f59419240710be25881ad60e19a8cafe5505009f))

# [1.1.0-next.102](https://github.com/Venosta-web/lovelace-growspace-manager-card/compare/v1.1.0-next.101...v1.1.0-next.102) (2026-08-12)


### Bug Fixes

* **config:** make environment save gate honest ([#515](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/515)) ([b413649](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/b4136494a426cbfc1f7b15be7f00c3f9d11f918f))

# [1.1.0-next.101](https://github.com/Venosta-web/lovelace-growspace-manager-card/compare/v1.1.0-next.100...v1.1.0-next.101) (2026-08-12)


### Bug Fixes

* **config:** guard unsaved environment changes ([#514](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/514)) ([e2edd52](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/e2edd529b1925ad2469e0e6923c19349b1fc86f9))

# [1.1.0-next.100](https://github.com/Venosta-web/lovelace-growspace-manager-card/compare/v1.1.0-next.99...v1.1.0-next.100) (2026-08-12)


### Features

* **config:** configure and preview the Acceptable Moisture Band ([#503](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/503)) ([8e88e99](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/8e88e99ea8b6e4edd87a5585ecbae060665651fc)), closes [#501](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/501) [#580](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/580)

# [1.1.0-next.99](https://github.com/Venosta-web/lovelace-growspace-manager-card/compare/v1.1.0-next.98...v1.1.0-next.99) (2026-08-12)


### Bug Fixes

* **notifications:** surface unrecognised timed-notification triggers ([#502](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/502)) ([dd17e01](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/dd17e01cf08505a9404e561de633bd585725f83e)), closes [#500](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/500)

# [1.1.0-next.98](https://github.com/Venosta-web/lovelace-growspace-manager-card/compare/v1.1.0-next.97...v1.1.0-next.98) (2026-08-12)


### Bug Fixes

* **notifications:** generate timed-notification ids outside secure contexts ([#499](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/499)) ([460b241](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/460b241efc46873b44452babba675fb48e3d22a5))

# [1.1.0-next.97](https://github.com/Venosta-web/lovelace-growspace-manager-card/compare/v1.1.0-next.96...v1.1.0-next.97) (2026-08-11)


### Bug Fixes

* **schema:** declare the full Irrigation Strategy so settings survive hydration ([#495](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/495)) ([e5ec26b](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/e5ec26b71f5cab45cafacf3b85f06ba3a2b36be5)), closes [#487](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/487)

# [1.1.0-next.96](https://github.com/Venosta-web/lovelace-growspace-manager-card/compare/v1.1.0-next.95...v1.1.0-next.96) (2026-08-11)


### Bug Fixes

* **schema:** restore volume_mode_capable through the irrigation wrapper ([#494](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/494)) ([fd93277](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/fd932772011b621f1a25e97887300b03380b3d9d)), closes [#491](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/491) [#486](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/486)

# [1.1.0-next.95](https://github.com/Venosta-web/lovelace-growspace-manager-card/compare/v1.1.0-next.94...v1.1.0-next.95) (2026-08-11)


### Bug Fixes

* **release:** restore HACS bundle in release tags ([#492](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/492)) ([097fbd3](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/097fbd34c214537670e170da5de1f4a22942478d))

# [1.1.0-next.94](https://github.com/Venosta-web/lovelace-growspace-manager-card/compare/v1.1.0-next.93...v1.1.0-next.94) (2026-08-11)


### Bug Fixes

* **water-usage:** derive the wire type from its schema so liters_today survives ([#490](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/490)) ([401aff1](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/401aff1eed82b695f265442f8a229b399f53bdde)), closes [#484](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/484)

# [1.1.0-next.93](https://github.com/Venosta-web/lovelace-growspace-manager-card/compare/v1.1.0-next.92...v1.1.0-next.93) (2026-08-11)


### Bug Fixes

* **env-graph:** show circulation fan percentages ([#483](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/483)) ([222ef2b](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/222ef2b31b9452ba3afd97c2d94ae4bd8d29fdd3))

# [1.1.0-next.92](https://github.com/Venosta-web/lovelace-growspace-manager-card/compare/v1.1.0-next.91...v1.1.0-next.92) (2026-08-08)


### Bug Fixes

* **substrate-chart:** stop clamping Pore/Bulk EC and the projection ([#482](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/482)) ([1044e28](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/1044e28c4f623bfcc4547b5d7aae52d3dcfda9b7))

# [1.1.0-next.91](https://github.com/Venosta-web/lovelace-growspace-manager-card/compare/v1.1.0-next.90...v1.1.0-next.91) (2026-08-08)


### Features

* **env-graph:** carry multi-sensor grouping structurally ([#479](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/479)) ([f7dd7f2](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/f7dd7f202eb620dad5eb74cfd2c6c0544750ff81)), closes [#473](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/473) [#471](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/471)

# [1.1.0-next.90](https://github.com/Venosta-web/lovelace-growspace-manager-card/compare/v1.1.0-next.89...v1.1.0-next.90) (2026-08-08)


### Features

* **env-graph:** derive VPD bands in value space ([#478](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/478)) ([9ec7ebc](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/9ec7ebcc39b6145f49839fffa668c81c0d337d2d))

# [1.1.0-next.89](https://github.com/Venosta-web/lovelace-growspace-manager-card/compare/v1.1.0-next.88...v1.1.0-next.89) (2026-08-08)


### Features

* **env-graph:** derive step shapes and axes from descriptors ([#477](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/477)) ([e61e4ee](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/e61e4ee095b3d8f352b2fcd4a1a5898ad385bbfc))

# [1.1.0-next.88](https://github.com/Venosta-web/lovelace-growspace-manager-card/compare/v1.1.0-next.87...v1.1.0-next.88) (2026-08-08)


### Features

* **env-graph:** derive fan and light through descriptors ([#476](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/476)) ([54ed015](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/54ed015c31aa39deb3fb27d87bfcb584a46fb9d5))

# [1.1.0-next.87](https://github.com/Venosta-web/lovelace-growspace-manager-card/compare/v1.1.0-next.86...v1.1.0-next.87) (2026-08-08)


### Features

* **env-graph:** derive temperature through Metric Descriptor + Env Series ([#475](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/475)) ([04c3fb0](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/04c3fb075fb1a1736b96d554a2de6a1df07cfde7)), closes [#467](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/467) [#472](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/472)

# [1.1.0-next.86](https://github.com/Venosta-web/lovelace-growspace-manager-card/compare/v1.1.0-next.85...v1.1.0-next.86) (2026-08-08)


### Bug Fixes

* **date-input:** split datetime-local into separate date and time inputs ([#465](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/465)) ([b856134](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/b8561349b67d798a8dd6449addf13b76d90b44d7))

# [1.1.0-next.85](https://github.com/Venosta-web/lovelace-growspace-manager-card/compare/v1.1.0-next.84...v1.1.0-next.85) (2026-08-08)


### Bug Fixes

* regenerate lockfile with npm 10 so the Release job can npm ci ([#462](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/462)) ([45e3e67](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/45e3e670087f80833afda772ab421e9e6236f423)), closes [#460](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/460) [#461](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/461) [#460](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/460) [pre-#460](https://github.com/pre-/issues/460)


### Features

* render infiltration state and shot-suppression reason ([23e1c89](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/23e1c89f10ba4022f94488f2aca081933ec52f6e)), closes [#459](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/459) [#458](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/458)

# [1.1.0-next.84](https://github.com/Venosta-web/lovelace-growspace-manager-card/compare/v1.1.0-next.83...v1.1.0-next.84) (2026-07-07)


### Bug Fixes

* forward notificationService in edit-growspace-submit handler ([c85b237](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/c85b237fb1e1b0680f4d015ab7beb2ba81c1046e))

# [1.1.0-next.83](https://github.com/Venosta-web/lovelace-growspace-manager-card/compare/v1.1.0-next.82...v1.1.0-next.83) (2026-07-07)


### Features

* **config:** AC Infinity Port Pre-fill on the four actuator roles ([#445](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/445)) ([6df9c6f](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/6df9c6feca7ccdb2603bbac100706f21b1a47147)), closes [#446](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/446)
* **config:** AC Infinity Port Pre-fill on the grow light tab ([#446](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/446)) ([7f9b197](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/7f9b1974117c8ba996f023991edcf6e2fbe24331))
* **config:** Duplicate Port Warning when one port spans two roles ([#447](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/447)) ([68d2645](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/68d2645763d72e7afe7372b73258585a81e78091))

# [1.1.0-next.82](https://github.com/Venosta-web/lovelace-growspace-manager-card/compare/v1.1.0-next.81...v1.1.0-next.82) (2026-07-06)


### Bug Fixes

* resolve add-plant target growspace from payload, not dead global ([#437](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/437)) ([13bfad1](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/13bfad1deba2407fbf94105f0135a4ff0c005ee2)), closes [#342-344](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/342-344)
* resolve IPM + crop-steering target growspace from per-card selection ([#440](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/440)) ([8845546](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/8845546dba2f60451f4715938296689af554ffb6)), closes [#437](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/437) [#342-344](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/342-344)

# [1.1.0-next.81](https://github.com/Venosta-web/lovelace-growspace-manager-card/compare/v1.1.0-next.80...v1.1.0-next.81) (2026-07-06)


### Bug Fixes

* send explicit clears in configure_environment payload (GSM ADR-0026) ([efc1bdc](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/efc1bdc9b97000ecd602b6c2bf8765e71832c608)), closes [#522](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/522)

# [1.1.0-next.80](https://github.com/Venosta-web/lovelace-growspace-manager-card/compare/v1.1.0-next.79...v1.1.0-next.80) (2026-07-06)


### Features

* **growlight:** show dimmable grow light brightness as a percentage ([b083583](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/b08358307476f4e84289ed258ca2400937fd0e3f))

# [1.1.0-next.79](https://github.com/Venosta-web/lovelace-growspace-manager-card/compare/v1.1.0-next.78...v1.1.0-next.79) (2026-07-05)


### Bug Fixes

* **growlight:** light chip reflects grow light actuators; restrict picker to light/switch ([7f38777](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/7f387779f70358f5a21a4b011ba6f71c787af78a)), closes [#428](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/428)
* **growlight:** render the light chip for a single on/off actuator ([d696614](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/d696614a5a70c60c0636e6d4877159a7af07516d))

# [1.1.0-next.78](https://github.com/Venosta-web/lovelace-growspace-manager-card/compare/v1.1.0-next.77...v1.1.0-next.78) (2026-07-05)


### Bug Fixes

* **test:** close the flower-flip test block after the dev merge ([0b24e95](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/0b24e950f79695efb8e95e8ad617d1d506c6fd50))


### Features

* **config:** move lights-on editing to the Growlights tab ([#431](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/431), [#432](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/432), [#433](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/433)) ([48a211f](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/48a211f43e63094023dbb1c5c8f2afb3e122ec74))

# [1.1.0-next.77](https://github.com/Venosta-web/lovelace-growspace-manager-card/compare/v1.1.0-next.76...v1.1.0-next.77) (2026-07-04)


### Features

* **config:** grow light wire schema ([#428](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/428)) ([df78dc0](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/df78dc0db5f55086411e329c6266bbd652ecdb2e))
* **config:** Growlights tab UI ([#428](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/428)) ([804dc92](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/804dc92f287083af56f1fe4d36b0fe71cabd393c))
* **config:** send grow light config on environment save ([#428](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/428)) ([cb1f3fb](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/cb1f3fb0108eec2934057b362ada7b09ac9ca291))
* **config:** thread grow light through the env draft + 3 seeders ([#428](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/428)) ([d885f52](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/d885f52b895e25ff3581f3710943b69f2787a197))

# [1.1.0-next.76](https://github.com/Venosta-web/lovelace-growspace-manager-card/compare/v1.1.0-next.75...v1.1.0-next.76) (2026-07-04)


### Bug Fixes

* **ui:** expand header-only view to standard when a chip activates its graph ([e60ed18](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/e60ed18989e0fdc8f6532ed69daf08116d03dfcb))

# [1.1.0-next.75](https://github.com/Venosta-web/lovelace-growspace-manager-card/compare/v1.1.0-next.74...v1.1.0-next.75) (2026-07-02)


### Bug Fixes

* **ui:** per-card grid overlay mode ([#407](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/407)) ([4e6194c](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/4e6194c60fec7cdf9c6abfdc8558acff4590caed))

# [1.1.0-next.74](https://github.com/Venosta-web/lovelace-growspace-manager-card/compare/v1.1.0-next.73...v1.1.0-next.74) (2026-07-01)


### Bug Fixes

* **ui:** per-card plant selection + edit mode ([#406](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/406)) ([e2a71f8](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/e2a71f82e550e24fc442261424c7027d66d77b30)), closes [#409](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/409)

# [1.1.0-next.73](https://github.com/Venosta-web/lovelace-growspace-manager-card/compare/v1.1.0-next.72...v1.1.0-next.73) (2026-07-01)


### Features

* **snapshots:** click-to-enlarge lightbox for vision checkup snapshots ([6900b5c](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/6900b5c1b35cd6dd61fe1b8ef97a79b2a57d5a82)), closes [#412](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/412)

# [1.1.0-next.72](https://github.com/Venosta-web/lovelace-growspace-manager-card/compare/v1.1.0-next.71...v1.1.0-next.72) (2026-07-01)


### Features

* **snapshots:** render persisted vision checkup snapshots in result detail ([f085e9e](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/f085e9eaba696863f9364f6c8cf654111b8ccbe0)), closes [#411](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/411)

# [1.1.0-next.71](https://github.com/Venosta-web/lovelace-growspace-manager-card/compare/v1.1.0-next.70...v1.1.0-next.71) (2026-07-01)


### Features

* **config:** warn on AC Infinity Automated Mode Conflict ([09b0c74](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/09b0c74e922d634ac96f2e3d043e5d9246de3f37)), closes [#418](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/418)

# [1.1.0-next.70](https://github.com/Venosta-web/lovelace-growspace-manager-card/compare/v1.1.0-next.69...v1.1.0-next.70) (2026-07-01)


### Bug Fixes

* **header:** show AC Infinity current-power in device chips ([6854b90](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/6854b9034d08c8626e9c1987be759d8110ebfc08))

# [1.1.0-next.69](https://github.com/Venosta-web/lovelace-growspace-manager-card/compare/v1.1.0-next.68...v1.1.0-next.69) (2026-07-01)


### Features

* **config:** AC Infinity device editor in the Climate & Humidity tabs ([#410](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/410)) ([b479f6a](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/b479f6a8e85006d3efa61a9d81161d03fba470f5)), closes [#510](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/510) [#510](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/510)

# [1.1.0-next.68](https://github.com/Venosta-web/lovelace-growspace-manager-card/compare/v1.1.0-next.67...v1.1.0-next.68) (2026-07-01)


### Bug Fixes

* make growspace view mode per-card instead of page-global ([2bb5c91](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/2bb5c91b88296b8465ddba6642a7644acd468d3e))

# [1.1.0-next.67](https://github.com/Venosta-web/lovelace-growspace-manager-card/compare/v1.1.0-next.66...v1.1.0-next.67) (2026-06-30)


### Features

* **irrigation:** add card-derived "Per plant / day" KPI to Tank-Derived Water Usage ([#402](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/402)) ([c814e97](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/c814e97bc8139e3b25a97e093141ad8ed322b272))

# [1.1.0-next.66](https://github.com/Venosta-web/lovelace-growspace-manager-card/compare/v1.1.0-next.65...v1.1.0-next.66) (2026-06-29)


### Bug Fixes

* **carousel:** restore growspace auto-selection in carousel inner card ([7cec72c](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/7cec72c2e05019004ac5eb69bcfb550e49d314db))

# [1.1.0-next.65](https://github.com/Venosta-web/lovelace-growspace-manager-card/compare/v1.1.0-next.64...v1.1.0-next.65) (2026-06-29)


### Features

* **irrigation:** recognize tank-based mode (gravity/manual, no pump) ([b31ae04](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/b31ae0427e432703e6570a3c4b5630ed8837ab12))
* **irrigation:** relabel Pump Configuration as optional in tank-based mode ([139dde2](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/139dde25e1410967ec8632b1b1b5f34acbfaa52b))

# [1.1.0-next.65](https://github.com/Venosta-web/lovelace-growspace-manager-card/compare/v1.1.0-next.64...v1.1.0-next.65) (2026-06-29)


### Features

* **irrigation:** recognize tank-based mode (gravity/manual, no pump) ([b31ae04](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/b31ae0427e432703e6570a3c4b5630ed8837ab12))
* **irrigation:** relabel Pump Configuration as optional in tank-based mode ([139dde2](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/139dde25e1410967ec8632b1b1b5f34acbfaa52b))

# [1.1.0-next.65](https://github.com/Venosta-web/lovelace-growspace-manager-card/compare/v1.1.0-next.64...v1.1.0-next.65) (2026-06-29)


### Features

* **irrigation:** recognize tank-based mode (gravity/manual, no pump) ([b31ae04](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/b31ae0427e432703e6570a3c4b5630ed8837ab12))
* **irrigation:** relabel Pump Configuration as optional in tank-based mode ([139dde2](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/139dde25e1410967ec8632b1b1b5f34acbfaa52b))

# [1.1.0-next.65](https://github.com/Venosta-web/lovelace-growspace-manager-card/compare/v1.1.0-next.64...v1.1.0-next.65) (2026-06-29)


### Features

* **irrigation:** recognize tank-based mode (gravity/manual, no pump) ([b31ae04](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/b31ae0427e432703e6570a3c4b5630ed8837ab12))
* **irrigation:** relabel Pump Configuration as optional in tank-based mode ([139dde2](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/139dde25e1410967ec8632b1b1b5f34acbfaa52b))

# [1.1.0-next.64](https://github.com/Venosta-web/lovelace-growspace-manager-card/compare/v1.1.0-next.63...v1.1.0-next.64) (2026-06-28)


### Bug Fixes

* **water-analytics:** render 24h chart from full-data buckets_24h ([170cb59](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/170cb5922faf6cc9bcec6762aae3ca5287231f4d))

# [1.1.0-next.63](https://github.com/Venosta-web/lovelace-growspace-manager-card/compare/v1.1.0-next.62...v1.1.0-next.63) (2026-06-26)


### Features

* **config-dialog:** save, round-trip, and fire notifications-tab settings ([7bcde09](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/7bcde0927f158f8d0c826933ee88822861c60b54))

# [1.1.0-next.62](https://github.com/Venosta-web/lovelace-growspace-manager-card/compare/v1.1.0-next.61...v1.1.0-next.62) (2026-06-23)


### Features

* **config-dialog:** add LST offset input with live VPD preview ([779fbb4](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/779fbb4981c801bc574642e05e71edf5e9dbd774))

# [1.1.0-next.61](https://github.com/Venosta-web/lovelace-growspace-manager-card/compare/v1.1.0-next.60...v1.1.0-next.61) (2026-06-18)


### Bug Fixes

* **test:** stop vitest browser-mode deadlock from importOriginal on cyclic ui barrel ([7b47ff0](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/7b47ff0ba5ca1f686c1b9dc90ce2b9163fa17316))


### Features

* **plant:** add waterGrowspace mutator with cross-slice nutrient refetch ([#341](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/341)) ([29b69d8](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/29b69d89485d3ac3bce1f3968ad9c0c905ccc598))

# [1.1.0-next.60](https://github.com/Venosta-web/lovelace-growspace-manager-card/compare/v1.1.0-next.59...v1.1.0-next.60) (2026-06-18)


### Features

* **dialogs:** self-fetch on open for the 3 fetch-coupled dialogs ([#339](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/339)) ([a8cbfe3](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/a8cbfe397df589172a67d5d9fe5ef6e73500d6cb))

# [1.1.0-next.59](https://github.com/Venosta-web/lovelace-growspace-manager-card/compare/v1.1.0-next.58...v1.1.0-next.59) (2026-06-17)


### Bug Fixes

* guard fire-and-forget service calls against unhandled rejections ([a3945b7](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/a3945b734e5c364bb9c0ab596f6ac977271b4dfa))

# [1.1.0-next.58](https://github.com/Venosta-web/lovelace-growspace-manager-card/compare/v1.1.0-next.57...v1.1.0-next.58) (2026-06-17)


### Bug Fixes

* **adr-0022:** restore isLoading$ atom write in BootstrapController ([1e60f4b](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/1e60f4bd804d47c9d5cfdf1c8091238a8803c970))


### Features

* **adr-0022:** delete legacy read/bootstrap stack (Step 4, [#330](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/330)) ([5e4fd8b](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/5e4fd8b79834ceeb28d6c0e6b5cde59be13cfa88)), closes [#328](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/328)
* **adr-0022:** repoint irrigation-dialog off DataService ([0cc68cc](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/0cc68cccc8015e365ec16ca853f6f606cf13e3c2)), closes [#330](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/330)

# [1.1.0-next.57](https://github.com/Venosta-web/lovelace-growspace-manager-card/compare/v1.1.0-next.56...v1.1.0-next.57) (2026-06-17)


### Features

* **adr-0022-step2:** build hydrate orchestrator + Bootstrap controller, wire growspace-grid-card ([c9c3aea](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/c9c3aeaf9b9ed4bfb23539b30e73763529eaa120))
* **adr-0022-step3b:** complete Bootstrap hydration cutover off SyncService/DataService ([8d5676c](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/8d5676c41f2b7d2e89b8fd12d3cb6a6501a73fca))

# [1.1.0-next.56](https://github.com/Venosta-web/lovelace-growspace-manager-card/compare/v1.1.0-next.55...v1.1.0-next.56) (2026-06-17)


### Bug Fixes

* **build:** resolve TS warnings in hass-call, irrigation schema, and history-store tests ([779bc17](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/779bc17b995f6fd13722393088e6403c1f1cc69c))


### Features

* **adr-0022-step3a:** repoint config-dialog, heatmap-3d, subarea-card off DataService ([#328](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/328)) ([7fe76d2](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/7fe76d2e447a80635957c07d6faae2ccfcc3709c))

# [1.1.0-next.55](https://github.com/Venosta-web/lovelace-growspace-manager-card/compare/v1.1.0-next.54...v1.1.0-next.55) (2026-06-17)


### Features

* add lungroomTempSensors support and implement IrrigationAnalytics schema and test coverage ([de1b634](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/de1b634278b9abfb6d5e08cc7471363656693b9b))
* **adr-0022-step1:** fill read gaps via hassCall seam ([5319a31](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/5319a3141077c3dc2284343f0a3e272eeee6a9db))

# [1.1.0-next.54](https://github.com/Venosta-web/lovelace-growspace-manager-card/compare/v1.1.0-next.53...v1.1.0-next.54) (2026-06-16)


### Features

* **camera:** shared live-camera capture for note & strain photos ([824613c](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/824613c238b1ddd52738a9fd6cb9352af20c8e6e))

# [1.1.0-next.53](https://github.com/Venosta-web/lovelace-growspace-manager-card/compare/v1.1.0-next.52...v1.1.0-next.53) (2026-06-16)


### Features

* **climate:** Exhaust Fan Controller panel in config dialog ([#319](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/319)) ([f92b89c](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/f92b89c09649d15f972acb2bf9ac7eda52720389)), closes [growspace_manager#488](https://github.com/growspace_manager/issues/488)

# [1.1.0-next.52](https://github.com/Venosta-web/lovelace-growspace-manager-card/compare/v1.1.0-next.51...v1.1.0-next.52) (2026-06-15)


### Features

* surface aggregate water use via Tank-Derived Water Chip ([#321](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/321)) ([57c8ca7](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/57c8ca74131652b3c4ffc8460f24938976b6d819))

# [1.1.0-next.51](https://github.com/Venosta-web/lovelace-growspace-manager-card/compare/v1.1.0-next.50...v1.1.0-next.51) (2026-06-15)


### Features

* **irrigation:** decompose steering tab into per-tab adapter (ADR-0019) ([b88499d](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/b88499d8771550d6727043ec0f0a38d096dc7eae))

# [1.1.0-next.50](https://github.com/Venosta-web/lovelace-growspace-manager-card/compare/v1.1.0-next.49...v1.1.0-next.50) (2026-06-15)


### Features

* **irrigation:** decompose substrate_ec tab into per-tab adapter (ADR-0019 + ADR-0017) ([3fed2fd](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/3fed2fd9f1fae086bce47667c4da649cdfa47556))

# [1.1.0-next.49](https://github.com/Venosta-web/lovelace-growspace-manager-card/compare/v1.1.0-next.48...v1.1.0-next.49) (2026-06-15)


### Features

* **irrigation:** decompose config tab into per-tab adapter (ADR-0019) ([0a1a5fd](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/0a1a5fd1b4f0f49c4051d1394ceefbf3a7df8204))
* **irrigation:** decompose water_analytics tab into per-tab adapter (ADR-0019) ([abda929](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/abda92918d204d2ba8c52b0b34cf0d13721a30e6))

# [1.1.0-next.48](https://github.com/Venosta-web/lovelace-growspace-manager-card/compare/v1.1.0-next.47...v1.1.0-next.48) (2026-06-15)


### Features

* **irrigation:** decompose drain_ec tab into per-tab adapter (ADR-0019) ([4b236b3](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/4b236b3202d25c0631cbfdc8cf2e1a8094874363)), closes [#303](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/303)

# [1.1.0-next.47](https://github.com/Venosta-web/lovelace-growspace-manager-card/compare/v1.1.0-next.46...v1.1.0-next.47) (2026-06-15)


### Features

* **irrigation:** add schedules tab Component (ADR-0019) ([62a7aa7](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/62a7aa78a2d12ca80be8e613d1c57fe71c9264ca))
* **irrigation:** add schedules tab ViewModel factory (ADR-0019) ([ad3765b](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/ad3765b794b8cd0856b29a5971834b48475c83a8))
* **irrigation:** wire schedules tab into the Dialog Shell (ADR-0019) ([28d791c](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/28d791c14cc5d0868c321fcf5eb39fe1755c517f))

# [1.1.0-next.46](https://github.com/Venosta-web/lovelace-growspace-manager-card/compare/v1.1.0-next.45...v1.1.0-next.46) (2026-06-14)


### Features

* **irrigation:** decompose ec_ramp tab into per-tab ViewModel adapter ([#297](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/297)) ([9dc70d8](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/9dc70d84576d536b5af5c6e65d86b5776c9bd405)), closes [#296](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/296)

# [1.1.0-next.45](https://github.com/Venosta-web/lovelace-growspace-manager-card/compare/v1.1.0-next.44...v1.1.0-next.45) (2026-06-14)


### Features

* **irrigation:** decompose tanks tab into per-tab ViewModel adapter ([#296](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/296)) ([734828d](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/734828d892a75a9c25794689eeac1e24e11f8388))

# [1.1.0-next.44](https://github.com/Venosta-web/lovelace-growspace-manager-card/compare/v1.1.0-next.43...v1.1.0-next.44) (2026-06-14)


### Features

* **irrigation:** decompose overview tab into per-tab ViewModel adapter ([158238d](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/158238dfdfe6262a52bf56c14e2a79688f0a2680))

# [1.1.0-next.43](https://github.com/Venosta-web/lovelace-growspace-manager-card/compare/v1.1.0-next.42...v1.1.0-next.43) (2026-06-14)


### Features

* **strain-editor:** live in-app camera capture for gallery ([7e0c9be](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/7e0c9be68b5e597262d7dbdfbc6f9759b1898140))

# [1.1.0-next.42](https://github.com/Venosta-web/lovelace-growspace-manager-card/compare/v1.1.0-next.41...v1.1.0-next.42) (2026-06-13)


### Bug Fixes

* lifecycle dates are datetime through one card seam ([8144588](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/81445884c8b1572519b11dc63f5eab8a8c083143))

# [1.1.0-next.41](https://github.com/Venosta-web/lovelace-growspace-manager-card/compare/v1.1.0-next.40...v1.1.0-next.41) (2026-06-13)


### Bug Fixes

* optimistic device-strategy bridge + Substrate & EC component tests ([677e86e](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/677e86e14adc07892824f2e1614438bf9bf29374))
* validate pore-EC band on save in Substrate & EC tab ([#286](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/286)) ([63a7de7](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/63a7de746a6a3122a69079d841f5d8f79696f0c0))


### Features

* Command Center Substrate & EC tab ([#286](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/286)) ([2258907](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/22589078a7c70a40051e84af78c1baa8cfb4f38f))

# [1.1.0-next.40](https://github.com/Venosta-web/lovelace-growspace-manager-card/compare/v1.1.0-next.39...v1.1.0-next.40) (2026-06-13)


### Features

* Command Center Overview tab — measured steering diagnostics ([#279](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/279)) ([6cd2707](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/6cd2707fc083757ef456a50fbde20ed358899efe))

# [1.1.0-next.39](https://github.com/Venosta-web/lovelace-growspace-manager-card/compare/v1.1.0-next.38...v1.1.0-next.39) (2026-06-13)


### Features

* Command Center Steering tab — mode selector + per-phase shot params ([#278](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/278)) ([7c5d484](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/7c5d484d8976438fcc3c93634b22ea18d514fd80))

# [1.1.0-next.38](https://github.com/Venosta-web/lovelace-growspace-manager-card/compare/v1.1.0-next.37...v1.1.0-next.38) (2026-06-13)


### Features

* Crop Steering Command Center in the Irrigation Dialog ([#277](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/277)) ([63da1b5](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/63da1b5dc5f2f627d34e8685d471e2e5857e5969))

# [1.1.0-next.37](https://github.com/Venosta-web/lovelace-growspace-manager-card/compare/v1.1.0-next.36...v1.1.0-next.37) (2026-06-12)


### Features

* **subareas:** payload-driven subarea snapshots for all growspaces ([537e17c](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/537e17cfa2ee6bf3dbc07b32fec94fe9d2419ebe)), closes [Venosta-web/growspace_manager#441](https://github.com/Venosta-web/growspace_manager/issues/441)

# [1.1.0-next.36](https://github.com/Venosta-web/lovelace-growspace-manager-card/compare/v1.1.0-next.35...v1.1.0-next.36) (2026-06-12)


### Features

* **subarea-card:** derive history metricEntities from the EnvSnapshot entityIds ([bbc4bda](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/bbc4bda32898b218c2a9227ccb94d055a3cddcd6)), closes [#268](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/268)

# [1.1.0-next.35](https://github.com/Venosta-web/lovelace-growspace-manager-card/compare/v1.1.0-next.34...v1.1.0-next.35) (2026-06-12)


### Features

* **device-state:** adapter split + subareaDeviceSnapshots$; subarea device chips go atom-sourced ([c59483c](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/c59483c6c6b377e1a0a724f1915c8e65d977745a)), closes [#267](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/267) [#265](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/265) [#266](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/266)

# [1.1.0-next.34](https://github.com/Venosta-web/lovelace-growspace-manager-card/compare/v1.1.0-next.33...v1.1.0-next.34) (2026-06-12)


### Features

* **environment:** adapter split + subareaEnvSnapshots$; subarea hero/secondary chips go atom-sourced ([ab67eca](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/ab67eca8589b9ce99814dc1cbf76fb24bd58c2fe)), closes [#266](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/266)

# [1.1.0-next.33](https://github.com/Venosta-web/lovelace-growspace-manager-card/compare/v1.1.0-next.32...v1.1.0-next.33) (2026-06-12)


### Bug Fixes

* **irrigation-dialog:** catch mutator failures in save/run handlers ([155b90e](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/155b90ecc308959ac732861b118046cc55b4de7c))
* **irrigation-dialog:** prevent duplicate dialog rendering across multiple card portals ([375eec4](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/375eec439ef72961d8f607717bbf1687b8ae7d48))


### Features

* **dialogs:** add MutationRunController and applying status contract ([56d7fc8](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/56d7fc83634e04de9b22157c572a709a7d00b1f7))
* **dialogs:** add SaveRequested/Resolved/Failed events to irrigation SM ([eacdf8c](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/eacdf8ce4a8a2fca46a2ad0e6f6dbc6a0d0a3181))
* **header:** derive device chips from DeviceSnapshot in HeaderMetrics ([3da0647](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/3da064739581f2745bc2fa87e6d9aca49594c9db)), closes [#265](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/265)
* implement comprehensive undo/redo support for plant actions and add unit test coverage for dialog components ([02ceee2](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/02ceee2b8f2ced37405fec8e76e0d93d3eaf2847))

# [1.1.0-next.32](https://github.com/Venosta-web/lovelace-growspace-manager-card/compare/v1.1.0-next.31...v1.1.0-next.32) (2026-06-09)


### Features

* add irrigation and growth stage properties to growspace header container and component ([3d2fc60](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/3d2fc60b552622bc8f84986a2d19542e9a4479e9))
* extend phase bar to show repeating daily segments at 7d range ([3de2a72](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/3de2a72c7af64044475e5e6a8b2f07df47247d20))

# [1.1.0-next.31](https://github.com/Venosta-web/lovelace-growspace-manager-card/compare/v1.1.0-next.30...v1.1.0-next.31) (2026-06-08)


### Bug Fixes

* update tests broken by hero-chip shadow DOM and conditional rendering changes ([dc7b964](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/dc7b96484aad0e182b01cbdaa8db87ce56e39f7c))


### Features

* implement rolling window mode for crop steering day chart in analytics UI ([34a9bb3](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/34a9bb3885d48055ccd214309ee0d422bf68675e))

# [1.1.0-next.30](https://github.com/Venosta-web/lovelace-growspace-manager-card/compare/v1.1.0-next.29...v1.1.0-next.30) (2026-06-08)


### Bug Fixes

* adjust chart padding and dynamic VWC axis scaling for crop steering day chart ([5130f1c](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/5130f1c1e501b6860e7c393115a6d0c835a260bf))


### Features

* add pump-based conditional UI rendering and improved metric color logic ([ac00ca4](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/ac00ca486216bd26249e76dd2a82c920e37c701e))
* conditionally render hero chips and apply filtering to header metrics ([00b7ec2](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/00b7ec2a60a414155a465111db83e46da4ce0e9f))
* implement CropSteeringDayChart and migrate Steering Phase metric to header hero ([a7ee4d8](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/a7ee4d89316e26be5afbe86e4e6fd08bad5aeb96))

# [1.1.0-next.29](https://github.com/Venosta-web/lovelace-growspace-manager-card/compare/v1.1.0-next.28...v1.1.0-next.29) (2026-06-07)


### Features

* add projected shot window support to irrigation telemetry and footer UI ([8340080](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/83400806f80311e3a1b61d51add7ba4c7b1e05ee))

# [1.1.0-next.28](https://github.com/Venosta-web/lovelace-growspace-manager-card/compare/v1.1.0-next.27...v1.1.0-next.28) (2026-06-07)


### Features

* add interactive tooltip and cursor to substrate model chart in irrigation dialog ([1b3e75d](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/1b3e75d50b95dda62f3204185c15f2508ce1a287))

# [1.1.0-next.27](https://github.com/Venosta-web/lovelace-growspace-manager-card/compare/v1.1.0-next.26...v1.1.0-next.27) (2026-06-07)


### Features

* add substrate model projection and improve axis scaling in crop steering chart ([1ec5713](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/1ec57133b6ca96498999f8e284ad4ae76665bdb6))

# [1.1.0-next.26](https://github.com/Venosta-web/lovelace-growspace-manager-card/compare/v1.1.0-next.25...v1.1.0-next.26) (2026-06-07)


### Bug Fixes

* address crop steering review feedback (midnight wrap, stale poller closure) ([bef7051](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/bef70514199a5eb8d90e91f10f59f7c11b5fe057))


### Features

* add crop steering phase chips and update irrigation dialog logic ([b88126c](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/b88126cd3ca60b266dba800b460d5530995c3b5a))
* add Pore EC / Bulk EC traces and legend to Crop Steering Day Chart ([87533d1](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/87533d1c2975f577df186a73c9e97a67ca3cb987)), closes [#253](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/253)
* make steering phase chip independently hidable ([a6fef7e](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/a6fef7e9d502070d7a79c571689d204faf26c5ed))
* replace modeled VWC sparkline with real Crop Steering Day Chart (slice 1) ([bfd679e](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/bfd679ea0cca8ebeee19b179dd2c13a934ce1e5b)), closes [#03a9f4](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/03a9f4)

# [1.1.0-next.25](https://github.com/Venosta-web/lovelace-growspace-manager-card/compare/v1.1.0-next.24...v1.1.0-next.25) (2026-06-06)


### Bug Fixes

* conditionally render drain schedule only when drain pump entity is present ([38b8115](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/38b8115bfcdf319ede5dad32cabb76ad1d3788b1))

# [1.1.0-next.24](https://github.com/Venosta-web/lovelace-growspace-manager-card/compare/v1.1.0-next.23...v1.1.0-next.24) (2026-06-06)


### Bug Fixes

* persist vpdOptimalOverrides through save to backend ([23bb9f7](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/23bb9f711d3466d92516128551fa5d0497bb1ede))
* replace CSS Anchor Positioning with JS fallback in gs-help-tooltip ([#247](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/247)) ([b5b552e](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/b5b552e1b36e983f0a7b4695635bce525091a83b))
* use orange-red mix for not-optimal (warning) chip color ([fd55d89](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/fd55d892f100f0caf2541fcf0d06c4c1d3d509db)), closes [#ffa726](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/ffa726) [#ef5350](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/ef5350)


### Features

* add vpd-optimal-overrides-table component ([#243](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/243)) ([9d86636](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/9d8663670f0356b45e4a2b867c8b59bb1f810357))
* rename VWC Parameters to Targets P2 in crop steering tab ([e79586a](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/e79586a6f9f84a0177760a255c5916b3315dde96))
* VPD Targets tab — full end-to-end wiring ([#244](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/244)) ([1af8b08](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/1af8b083cbb96998b69b71d62ea18cba650cee63))

# [1.1.0-next.23](https://github.com/Venosta-web/lovelace-growspace-manager-card/compare/v1.1.0-next.22...v1.1.0-next.23) (2026-06-05)


### Bug Fixes

* **vision:** map vision_checkup_config from backend response in adapter ([7ba0e4b](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/7ba0e4bba133abeb14bcf2fd5ce30f636c09e49c))


### Features

* add Substrate EC section header in config dialog ([230f427](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/230f427f4bd708b21f7954e4601bf50aab591f69)), closes [#241](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/241)
* group vwc p2 configuration options ([6edba51](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/6edba5111836bbcef72c03f171e3df48b246a9ef))
* implement notifications tab for AI auto-alerts configuration and update associated dialog logic ([5fab25d](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/5fab25d76c27d4ad3a4245404e3be5bb315c6afa))
* **notifications:** add notifications tab state machine to config dialog SM ([eec1380](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/eec13800e5c827c183094a89b62b721c1a3362a9))
* **notifications:** add Timed Notifications CRUD UI to config dialog ([7da2b8e](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/7da2b8ed25ee85e1eba1cee3efd679e60b2c6b42)), closes [#238](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/238)
* **notifications:** render global settings panel with Save in config dialog ([86f41a9](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/86f41a98acbbace64a665ee3ad7dcdf4baa9bebf)), closes [#237](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/237)
* remove ai_auto_alerts from Growmaster Settings Panel ([9738b08](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/9738b08de1788417913fdf37744317ff74e277b9)), closes [#239](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/239)
* replace substrate_ec with bulk_ec / pore_ec split ([2b0c692](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/2b0c692e65aff3d3fcc4dbab0fe51f75ce246368))

# [1.1.0-next.22](https://github.com/Venosta-web/lovelace-growspace-manager-card/compare/v1.1.0-next.21...v1.1.0-next.22) (2026-06-05)


### Bug Fixes

* **vision:** wire Save Configuration FAB to vision config submit and remove duplicate in-section button ([968511f](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/968511f854b49ab54d2c291d1f99b54a49cf4b15))

# [1.1.0-next.21](https://github.com/Venosta-web/lovelace-growspace-manager-card/compare/v1.1.0-next.20...v1.1.0-next.21) (2026-06-05)


### Bug Fixes

* **humidity:** correct stage keys, show kPa units, and load defaults ([9975e22](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/9975e22471bd006828175b96bfbacbd4f9c4ffb5))
* **humidity:** include humidifier/dehumidifier control flags in save payload ([adfe0c0](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/adfe0c0e7bf54bc5801891e4397f0c9334d307bd))

# [1.1.0-next.20](https://github.com/Venosta-web/lovelace-growspace-manager-card/compare/v1.1.0-next.19...v1.1.0-next.20) (2026-06-05)


### Bug Fixes

* **subareas:** keep config-dialog alive during card reload to prevent flash and SM reset ([4410f79](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/4410f794b36841c2cfcd13fe22cec78930c714d6))

# [1.1.0-next.19](https://github.com/Venosta-web/lovelace-growspace-manager-card/compare/v1.1.0-next.18...v1.1.0-next.19) (2026-06-05)


### Bug Fixes

* **subareas:** snapshot configEnvData at dialog-open time to prevent SM reset on hass updates ([222c3f4](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/222c3f4f0f21e3b19c053cd939808ebe1760621b))

# [1.1.0-next.18](https://github.com/Venosta-web/lovelace-growspace-manager-card/compare/v1.1.0-next.17...v1.1.0-next.18) (2026-06-05)


### Bug Fixes

* expand to standard view when entering edit mode from header-only mode ([1dcff0e](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/1dcff0e4a2f293f88b32cd6b5f6ed0f20fea16fb))
* **fan-controller:** snap cleared VPD override slot to default; extend deriveDefaultStage ([1b4918e](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/1b4918ed531a697a8fdd156ce4cb57768dfc9a16))
* fetch history for calculated VPD sensors when no explicit VPD sensor is configured ([0bb28d2](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/0bb28d2e1aabf7d7eb3c92790550873e44270819))
* **stage-vpd:** clearing an input now removes the stage override instead of silently ignoring ([ca3e569](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/ca3e5694b003ee81b178fd088ca80541965d14c9))


### Features

* add stage selector to New Plant wizard schedule step ([78cabc3](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/78cabc324e0c3fe819a2c51d1adfbc416bbf3925))
* add stage-aware VPD configuration toggle to fan settings ([ef122a4](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/ef122a4b68ba03e5434937047cf0e3e9c2a3076e))
* **chips:** allow hiding chips by type via card editor ([8fa9795](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/8fa979592f8d049f17cfa5a81e51426ddaaadf21))
* **environment:** add tank-water-chart + route MetricKey.WATER in analytics UI ([66978bf](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/66978bffe177666ee3f3ca2cf70a54f4a3961f86)), closes [#231](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/231)
* **irrigation:** conditionally show Cycle Parameters and Skip During Dark based on crop steering mode ([1d68549](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/1d68549ea6ea595040839c6179229eefb02bb96d))
* **metrics:** wire tank-derived water chip end-to-end ([3293a74](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/3293a74dec2ace9c6ac919661635325b304bd3b4))
* stage VPD overrides table in fan controller config ([#228](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/228)) ([20c524e](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/20c524e4e62ba7d3862ba3c8ae240cd2e8da3ae8))
* sum multiple power/energy sensors instead of showing "Multiple" ([585c0d9](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/585c0d98c5a9a6ac99e30f18a06778ae17e9b004))

# [1.1.0-next.17](https://github.com/Venosta-web/lovelace-growspace-manager-card/compare/v1.1.0-next.16...v1.1.0-next.17) (2026-06-04)


### Bug Fixes

* **device-state:** handle numeric states in light sensor and on/off normalizers; add coverage tests ([e56416f](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/e56416f48aed56797c683e72b6ff1ee73093c7a7))
* improve sensor data normalization and handling for fan entities and boundary values ([c46d220](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/c46d220f2448b75cafa467469468f93ad0b680ce))
* update nutrient selection logic and styling in nutrient presets editor ([d52f848](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/d52f8489dc272506a170a18c8fb665ffa498affc))


### Features

* add component tests and visual regression screenshots for FeedAndWaterDialog ([954ba73](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/954ba7313b05d3e02b29b287d1d6eb85cd4cf366))
* add LabelPreview Lit component with real QR, layout modes, and snapshot tests ([2db3086](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/2db308627b5b102c056dc65669f7b2d647f79d8f)), closes [#209](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/209)
* add library error handling and display to AddPlantsDialog during batch submission ([7ed40d6](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/7ed40d6c9ed002d7a0f8798d2c958c389584a6e6))
* add optional nutrient fields to updateNutrientStock service and tests ([8b949ae](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/8b949aedf99b462028c1d39b0d10e421a8385d38))
* add PrinterStatusStrip shared component with getPrinters helper ([ba0028a](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/ba0028a7a6798ef22bd39f4fb210487dc72241c0))
* add sensor mapping constants for substrate EC, runoff EC, drain volume, and irrigation flow ([ae1ac73](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/ae1ac7366a7f0914219c831b456f30cecbfcc757))
* add status strip, size selector, and density to BatchPrintLabelDialog (issue [#212](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/212)) ([a7432b3](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/a7432b32f3822fb05e69487e3c4cc54f9188710a))
* add support for power, ph, and feed_ec metrics to history store and mapping configurations ([4d353dc](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/4d353dc62f854610dca16b831f055420cd5fe3cc))
* add week, ec_target, ph_target to NutrientPresetsSchema and mutator ([#409](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/409)) ([c574a6d](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/c574a6d9b1e644240a58955305d02195caefd554))
* **fan-controller:** panel UI + save flow ([#221](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/221)) ([556fa57](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/556fa57ca817e20bb00c556df6879b60ab8cd633))
* **fan-controller:** wire CirculationFanConfig data pipeline ([#220](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/220)) ([1d71875](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/1d718751c2ae12db992346bc48f5700017a521f8))
* Feed & Water Dialog - Watering tab end-to-end ([#215](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/215)) ([6bc5df7](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/6bc5df73e1f6fb17a7bf29c31eadb454b2e18fff))
* Feed & Water Dialog shell + SM scaffold ([#214](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/214)) ([630a8c5](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/630a8c5ab58949f959dc6bd17b3f7d3756df55b9))
* **feed-and-water-dialog:** port inventory tab SM from nutrient dialog ([#216](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/216)) ([5c0ddd1](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/5c0ddd119dae39865e7275ec1ac2b7c719999660))
* **feed-and-water-dialog:** port presets tab SM from nutrient dialog ([#217](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/217)) ([25016fa](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/25016fa3e3969e23205d992d5f4637a09cecfb8f))
* **feed-and-water:** retire growspace-watering-dialog-ui and nutrient-dialog ([#219](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/219)) ([31036f6](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/31036f653567f3310200bf66e1b66578df1cd358)), closes [#218](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/218)
* implement fan entity percentage detection and display in metrics and charts ([6863cf4](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/6863cf436b727767dd3c3e4b5cd088a28d6fad89))
* improve add-plants batch error handling and add registration tests for custom cards ([1d1534f](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/1d1534fe81691231e230af9b3819977536cff8aa))
* include circulationFanConfig in environment configuration payload and service call ([7b66d30](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/7b66d30990293d16fce18423400d6e5aa3aff86f))
* nutrients dialog UI rewrite — left-rail nav + master/detail ([#213](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/213)) ([85f9fc9](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/85f9fc982be2032c2d28e55c71424b7dd0fce168))
* rework PrintLabelDialog to Layout A (issue [#211](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/211)) ([1be4df4](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/1be4df497a7473ff13a659d139664f67ba0dc5ad))
* support orphaned nutrient rows by adding name tracking and UI badges for missing stock items. ([4f77193](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/4f77193cbdb7325e9ad0b63179bdcf35be48dad3))
* support percentage-based light sensor readings in env charts ([0371eaf](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/0371eaf7734488ce1ff640b45435c9ce35f968a7))
* switch NutrientPreset items to nutrient_id references ([#410](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/410)) ([374a17d](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/374a17d64138c24075f916335f73c39420790e5e))

# [1.1.0-next.16](https://github.com/Venosta-web/lovelace-growspace-manager-card/compare/v1.1.0-next.15...v1.1.0-next.16) (2026-05-30)


### Features

* implement grow report export and fetch functionality in growspace slice and remove legacy report API tests ([564d45d](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/564d45d8892b4986f6f7652ed5e614d9eace10b3))

# [1.1.0-next.15](https://github.com/Venosta-web/lovelace-growspace-manager-card/compare/v1.1.0-next.14...v1.1.0-next.15) (2026-05-30)


### Features

* implement Genetics slice with schemas and tests while consolidating legacy API modules ([17a584f](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/17a584f5eaf3beaaa3aba8470ff759858533aa2c))

# [1.1.0-next.14](https://github.com/Venosta-web/lovelace-growspace-manager-card/compare/v1.1.0-next.13...v1.1.0-next.14) (2026-05-30)


### Bug Fixes

* ensure edit mode banner remains visible during transplant mode ([51e2985](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/51e2985150823775819159fb702817d1df087822))


### Features

* add support to toggle transplant mode and update edit banner visibility ([78f881b](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/78f881bc17629d2e35c8e37b7674238a78a2ac3e))

# [1.1.0-next.13](https://github.com/Venosta-web/lovelace-growspace-manager-card/compare/v1.1.0-next.12...v1.1.0-next.13) (2026-05-30)


### Features

* add library-tag and field-hint styles and update button color variables in seeds-genetics-tab ([5d33dfd](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/5d33dfd894285077363301c11ed1c6742a0a70f5))

# [1.1.0-next.12](https://github.com/Venosta-web/lovelace-growspace-manager-card/compare/v1.1.0-next.11...v1.1.0-next.12) (2026-05-30)


### Features

* remove Mark All Read button and add no-pad class to inbox layout with accompanying tests ([13ee296](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/13ee2968ef163cfdca961530710b1982223b8b91))

# [1.1.0-next.11](https://github.com/Venosta-web/lovelace-growspace-manager-card/compare/v1.1.0-next.10...v1.1.0-next.11) (2026-05-29)


### Features

* implement responsive inbox panel with dedicated mobile variant and updated tests ([74b0e6e](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/74b0e6e92cfefba185949229fad873f5ffea0959))

# [1.1.0-next.10](https://github.com/Venosta-web/lovelace-growspace-manager-card/compare/v1.1.0-next.9...v1.1.0-next.10) (2026-05-29)


### Features

* implement breeder manager state machine and add corresponding unit tests ([619d384](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/619d384b40234ba68e6954e16a29f9b171b1ed05))

# [1.1.0-next.9](https://github.com/Venosta-web/lovelace-growspace-manager-card/compare/v1.1.0-next.8...v1.1.0-next.9) (2026-05-29)


### Features

* add crop steering dialog and update state machine logic ([bdf7188](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/bdf718862f5a1d275a6ab4ffefcbd1e19c8bc875))

# [1.1.0-next.8](https://github.com/Venosta-web/lovelace-growspace-manager-card/compare/v1.1.0-next.7...v1.1.0-next.8) (2026-05-29)


### Features

* implement AddPlantDialog state machine for improved dialog logic and testability ([5317683](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/531768333926aa0ae9682aa7a91371364751042d))

# [1.1.0-next.7](https://github.com/Venosta-web/lovelace-growspace-manager-card/compare/v1.1.0-next.6...v1.1.0-next.7) (2026-05-29)


### Features

* add seeds genetics dialog and update transplant state machine to support idle entry point ([054c8b4](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/054c8b4b426200f8ba8ae80aa8447927994cbfa1))

# [1.1.0-next.6](https://github.com/Venosta-web/lovelace-growspace-manager-card/compare/v1.1.0-next.5...v1.1.0-next.6) (2026-05-29)


### Bug Fixes

* disable edit mode when initiating transplant mode in grid and manager cards ([165556e](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/165556eb0b4a274e8cd299eac83a93e7e5ac284b))

# [1.1.0-next.5](https://github.com/Venosta-web/lovelace-growspace-manager-card/compare/v1.1.0-next.4...v1.1.0-next.5) (2026-05-29)


### Features

* add briefingError state to GmBriefingPanel with retry functionality and UI handling ([4c4db3a](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/4c4db3ab177fb387b3e6d6d70758efa45fce5aa9))

# [1.1.0-next.4](https://github.com/Venosta-web/lovelace-growspace-manager-card/compare/v1.1.0-next.3...v1.1.0-next.4) (2026-05-29)


### Features

* **inbox:** add Mark All Read button with click handler ([4e63ffe](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/4e63ffef67cdd6ffb300a882d839cefc22995edf)), closes [#182](https://github.com/Venosta-web/lovelace-growspace-manager-card/issues/182)
* update relative timestamp display and add visual regression tests for mark-all-read functionality ([66769b3](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/66769b3da5dac9153c6f99621648494f86139ae9))

# [1.1.0-next.3](https://github.com/Venosta-web/lovelace-growspace-manager-card/compare/v1.1.0-next.2...v1.1.0-next.3) (2026-05-29)


### Bug Fixes

* handle rate_limited errors in AI services by displaying a UI toast instead of throwing exceptions ([fda3404](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/fda34044a994f688290cbdef40a2d6fbbe4f1ca0))
* make description field nullable in AI insight schema ([eaaf64a](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/eaaf64a93335839f0a99ca888ffe6da6fc48b91b))
* prevent redundant controller initialization in GrowspaceDialogHost with an idempotency guard and added unit tests. ([083f3cb](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/083f3cb3ef9f32a64d02481bb1e814a821de1680))
* set min-height to 90vh in grow-master-dialog to prevent layout collapse ([9e0cb40](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/9e0cb40340797cb95765ec0a7b778e6775f2b61b))
* update ec_target_ranges property keys to match API schema in growspace-adapter unit tests ([e6a8eed](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/e6a8eed403b5f64db3f846fdb132449259fd5679))


### Features

* add image attachment support, error handling, and message bubble thumbnails to chat panel ([fc8cb5e](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/fc8cb5e80b5eeed9a3efa2a0a2c3bd816844fe9a))
* add new conversation button to chat panel with reset functionality ([2409da3](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/2409da3605ffed9949106c1d28810154e1737105))
* add refresh briefing action and pass growspace identifiers to dialog host ([8422994](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/84229940e66e0f94baf30ce18b0df5aecf664d42))
* add settings panel and navigation to grow-master-dialog with configuration save support ([b5ddbb2](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/b5ddbb26b7b8eee21f503d61dd5a1a803674c4ac))
* add strain import dialog and update related unit tests ([483a2d9](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/483a2d9ff0add45685135a73af77860a1d6c49b4))
* add UI handling for unconfigured AI agent across chat, briefing, and inbox panels ([5b740b1](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/5b740b129886d54aecbd26fdefe70205477ffdc7))
* implement AI agent configuration flow with entity picker in briefing and chat panels ([971249d](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/971249d8c830b0aa7bc5e35b45211c84de7dd9f5))
* implement AI chat panel with mode-switching UI and add cross-reference support for pollination donors ([399a363](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/399a363e9d8b0b5eeb1812fdba3b31959c88dea1))
* implement conversation thread pinning and automatic eviction for AI insight chats ([85a0515](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/85a05158c6d480562eb63c7337f9668fb24c2bcb))
* implement conversation, alert management, and briefing functionality in AI insight slice ([58fec35](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/58fec356846036228a5f3c83cc391cc4b94ce1f5))
* implement inbox and briefing panels with associated test coverage and UI components ([b339578](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/b339578281f8c67e7aefc2d9c6ee113a87ab1b3d))
* implement tab navigation logic and add unit tests for briefing panel ([a10335f](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/a10335f3ac85a89d56bd4b3eef439a519fb89211))
* implement three-mode AI shell with chat, briefing, and inbox support in GrowMasterDialog ([67a59b8](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/67a59b881791088e3bffa80ee5cd3bbfe273fd18))

# [1.1.0-next.2](https://github.com/Venosta-web/lovelace-growspace-manager-card/compare/v1.1.0-next.1...v1.1.0-next.2) (2026-05-27)


### Features

* implement undo functionality with toast notifications and Ctrl+Z keyboard support ([2410f12](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/2410f122a82265577f2e45d2ca13f21a6d6da717))

# [1.1.0-next.1](https://github.com/Venosta-web/lovelace-growspace-manager-card/compare/v1.0.31...v1.1.0-next.1) (2026-05-26)


### Features

* automate versioning and releases using semantic-release on main and dev branches ([2f26dfb](https://github.com/Venosta-web/lovelace-growspace-manager-card/commit/2f26dfb11d2b05d0d3b259f2087e933e786c0c72))

# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.30-alpha.1] - 2026-01-16

### Added
- Integrated AI assistant (Grow Master) for context-aware gardening advice
- Smart irrigation management with crop steering strategies
- Strain recommendation system based on environmental conditions
- Integrated Pest Management (IPM) dialog with customizable presets
- Dehumidifier automation with stage-specific VPD/humidity setpoints
- Real-time environmental analytics with historical sparklines
- Light cycle history visualization
- Undo/Redo system for plant operations
- Keyboard shortcuts for power users
- Glassmorphism design with premium aesthetics
- Mobile-responsive layout with adaptive list view
- Batch plant operations (watering, training, deletion)
- Drag-and-drop plant repositioning
- Strain library with visual genetics management
- Nutrient inventory tracking
- Timeline and logbook features

### Fixed
- TypeScript build errors in dialog host
- ESLint unused variable warnings
- Empty interface type definitions
- Regex escape character warnings
- **Test failures in `growspace-header.spec.ts`** - Added missing `loadHistoryOnDemand` mock to history store (28/28 tests now passing)

### Changed
- Migrated to Nanostore state management
- Improved type safety across codebase
- **Enhanced type safety in `plant-timeline.ts`** - Replaced 14 `any` type assertions with proper discriminated union type narrowing for `PlantTimelineEvent`
- Enhanced error handling in API calls

## [Unreleased]

### Planned
- Multi-language support
- Dark mode refinements
- Additional chart types for analytics
- Complete type safety improvements across all components
