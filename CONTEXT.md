# Lovelace Growspace Manager Card — Domain Glossary

## Cultivation

**Growspace**
An enduring cultivation venue that exists independently of any one crop or operating episode. Its Grow Runs partition its historical activity without replacing its identity.
_Avoid_: run, crop, batch

**Grow Run**
A bounded, growspace-local operating episode whose records belong to one enduring Growspace. A Growspace has at most one active Grow Run; runs never overlap, their boundaries are explicitly started and completed, and a Plant may participate in different runs as it moves between growspaces.
_Avoid_: Grow Cycle, reporting window, harvest batch

**Run Participation**
One half-open interval during which a Plant occupied the Growspace of an active Grow Run. Participation opens and closes from actual Plant movement or Run boundaries; re-entry creates another interval rather than rewriting the earlier one.
_Avoid_: run membership, current growspace

**Run Participant**
A Plant with at least one Run Participation in a Grow Run. Each Plant counts once in the Run's participant total even if it has multiple participation intervals.
_Avoid_: starting plant, current plant

**Harvest Source Run**
The active Grow Run in the source Growspace when a Plant transitions into dry. That Run owns the Plant's later harvest outcome updates; without an active source Run, the outcome is unattributed.
_Avoid_: dry run, current run

**Harvest Window**
The local-date interval from the first through the last Harvest Source Plant entering dry. It is absent for a Grow Run with no harvest outcomes and displays as one date when both boundaries fall on the same day.
_Avoid_: harvest date, run completion date

**Yield** _(Grow Run)_
The sum of final dry weights from a Grow Run's Harvest Source Plants. It remains incomplete until every contributing Plant has a dry weight or is explicitly recorded as producing no usable yield; wet and trim weights are secondary outcomes.
_Avoid_: wet yield, projected yield

**Yield per Harvest Source Plant**
A Grow Run's Yield divided by the number of its Harvest Source Plants. It excludes Run Participants that never became harvest sources so replacements and non-harvested Plants do not distort the result.
_Avoid_: yield per participant, yield per starting plant

**No Usable Yield**
An explicit Harvest Source Plant outcome recording zero usable dry Yield together with a grower-supplied reason. It remains in the Harvest Source Plant denominator and loss counts; an absent dry weight remains unknown rather than zero.
_Avoid_: missing yield, zero-filled weight

**Average VPD Deviation**
The time-weighted mean absolute distance between observed VPD and the midpoint of the applicable target band, with that target resolved from the observation's Plant stage, transition blend, and day/night state. Time in the target band is a separate metric.
_Avoid_: average VPD, signed VPD error

**Water Applied**
Irrigation delivered to Plants in a Grow Run's Growspace through automated or recorded manual watering. Tank refills, evaporation, leaks, and unrelated reservoir loss are excluded, and each application has one measurement source so inferred and direct readings cannot double-count it.
_Avoid_: tank depletion, water loss, reservoir use

**Water Productivity**
A Grow Run's dry Yield in grams divided by its Water Applied in litres. Total Water Applied is neutral context; Water Productivity is the comparable efficiency outcome.
_Avoid_: water efficiency percentage, lower water use

**Run Energy**
Electricity consumed during a Grow Run's half-open operating interval by equipment attributed to its Growspace. It prefers positive deltas from cumulative energy sensors, may explicitly fall back to integrated power, detects meter resets, and is incomplete below 80 percent Metric Coverage.
_Avoid_: current power, energy baseline

**Energy Accounting Boundary**
The non-overlapping meter set whose consumption constitutes one Growspace's Run Energy. It is either one whole-Growspace meter or an explicit sum of non-overlapping device meters; a shared multi-Growspace meter requires an explicit allocation rule.
_Avoid_: all energy sensors, shared meter guess

**Energy Productivity**
A Harvest Source Run's dry Yield in grams divided by its Growspace-local Run Energy in kilowatt-hours. Energy used by downstream drying or curing Growspaces belongs to their own Runs rather than this metric.
_Avoid_: whole-crop energy efficiency, power efficiency

**Derived Run Metric**
A comparison metric calculated from other Run metrics. It exists only when every input is complete and its denominator is positive; otherwise it reports the missing prerequisite rather than a provisional value.
_Avoid_: estimated final metric, partial efficiency

**Comparison Direction**
The increase, decrease, or equality of one Run metric relative to another. Direction is neutral for totals and receives an improvement judgment only for metrics with an agreed monotonic goal.
_Avoid_: improvement arrow, score

**Mold-Risk Episode**
One inactive-to-active transition of the Growspace's mold-risk condition during a Grow Run. It counts once regardless of later resolution or notification delivery; a condition already active at Run start counts only if it clears and begins again.
_Avoid_: unresolved mold alert, mold notification

**Metric Coverage**
The proportion of a metric's required observation interval supported by valid data. Missing observations are never zero; time-series metrics below their required coverage are incomplete and receive no comparison direction.
_Avoid_: data availability flag, zero fill

**Metric Definition Version**
The identity of the calculation rules used to freeze one comparison metric. Values with different definition versions are not directly comparable and historical values are never silently rewritten.
_Avoid_: schema version, app version

**Metric Source Segment**
A contiguous portion of a Grow Run metric produced from one compatible sensor source and unit. Compatible segments may be combined, while uncovered gaps reduce Metric Coverage and overlapping or incompatible sources require explicit resolution.
_Avoid_: sensor history, merged source

**Observation Validity Window**
The maximum interval for which one time-series observation may represent a continuing value, defaulting to three times the sensor's expected update interval subject to a configurable cap. Time after that window is uncovered rather than filled from a stale value.
_Avoid_: sample interval, forward fill

**Completed Grow Run**
A Grow Run whose operating interval has ended but which may still receive linked post-harvest outcomes.
_Avoid_: closed run, finalized run

**Finalized Grow Run**
A completed Grow Run whose comparison facts are frozen and remain readable even if its Growspace or participating Plants are later removed.
_Avoid_: completed run, archived growspace

**Run Reopening**
The audited return of a Finalized Grow Run to Completed status so a grower can correct its facts before finalizing it again. It requires a grower-supplied reason.
_Avoid_: edit finalized run, silent correction

**Voided Grow Run**
A retained Grow Run declared invalid and excluded from comparisons. Only an empty Run with no attributed activity may instead be discarded entirely.
_Avoid_: deleted run, cancelled run

**Imported Run**
A historical Grow Run created directly as Finalized from a confirmed, otherwise unsaved import draft containing manually supplied summary facts. It is visibly marked as imported and participates in comparisons only for complete, definition-compatible metrics; unverifiable metrics remain incomplete.
_Avoid_: reconstructed run, inferred run

**Run Comparison**
A two-column comparison of exactly two Finalized Grow Runs belonging to the same Growspace. It defaults to the newest Run and its predecessor; cross-growspace and multi-Run comparison are outside the initial model.
_Avoid_: growspace comparison, live comparison

**Active Run Sensor**
The single lightweight Home Assistant entity that exposes one Growspace's current Grow Run for dashboards and automations. Its state is the active Run Sequence Number or `none`, with compact identity, label, start, duration, participant-count, and Run Revision attributes; detailed history remains behind the integration API.
_Avoid_: run entity collection, historical run sensor

**Grow Run State Graph**
The allowed lifecycle transitions `Active → Completed → Finalized`, `Finalized → Completed` through Run Reopening, and `Active | Completed → Voided`. Reopening never resumes the operating interval, Voided is terminal except Purge Run History, and only an activity-free Active Run may be discarded.
_Avoid_: planned run, resumed run

**Grow Run View**
The dedicated product surface for a selected Grow Run's overview, participants, performance, history, and comparison. It replaces the unversioned aggregate Grow Report as the canonical reporting surface.
_Avoid_: grow report, logbook report

**Harvest Attribution Correction**
An audited assignment of a Plant's harvest outcome to a Completed Harvest Source Run after the Plant entered dry without the intended Run active. Correcting a Finalized Grow Run requires Run Reopening first.
_Avoid_: manual yield edit, silent run assignment

**Run Boundary Correction**
An audited transactional change to one or more adjacent Grow Run boundaries that previews and transfers every affected fact and participation interval without creating overlap. Every affected Finalized Grow Run must be reopened first.
_Avoid_: date edit, independent boundary update

**Activity Fact**
An immutable, uniquely identified record emitted durably by a successful cultivation mutation and projected idempotently into Run history and summaries. Projection may retry, but the source mutation does not report success until its fact is durable.
_Avoid_: log message, Run projection

**Run Opening Baseline**
The relevant condition and equipment states captured at Grow Run start. Conditions already active are carried-in context rather than new episodes; only a later clear-to-active transition increments the Run's episode count.
_Avoid_: opening alert, initial event

**Grow Run Lifecycle Event**
An auditable event emitted when a Grow Run starts, completes, finalizes, reopens, or is voided, or when harvest attribution is corrected. Reopen, void, and correction events carry the grower-supplied reason required by their corresponding authenticated command.
_Avoid_: UI action log, card event

**Run Configuration Timeline**
The Growspace's cultivation-affecting configuration at Run start plus each later change to environmental targets, lighting, irrigation, sensor assignment, equipment control, or dimensions. Cosmetic dashboard and card settings are excluded.
_Avoid_: final configuration, card history

**Run Activity Timeline**
The durable sequence of Growspace Manager cultivation events attributed to a Grow Run, including Plant movement and lifecycle changes, watering, IPM, alerts, configuration changes, notes, harvest actions, corrections, and Run lifecycle events. Arbitrary Home Assistant state changes and raw telemetry are excluded.
_Avoid_: HA history, logbook query

**Run Media**
An image explicitly attached to a Grow Run as cover, progress, problem, or harvest context. It follows Run retention and purge rules; ordinary camera history and incidental event media are not copied into the Run.
_Avoid_: camera history, automatic snapshot archive

**Participant Identity Snapshot**
The Plant name, Strain identity and name, and Phenotype identity and name retained with a Run Participant. Corrections before finalization update it; later source renames do not rewrite a Finalized Grow Run.
_Avoid_: current plant name, live strain lookup

**Run Metadata**
The editable descriptive label, tags, goals, and retrospective notes of a Grow Run. Audited metadata edits do not require Run Reopening because they do not change identity, boundaries, attribution, or comparison facts.
_Avoid_: run facts, metric annotations

**Run Lifecycle Suggestion**
A dismissible prompt to start, complete, or finalize a Grow Run based on observed cultivation activity and outcome readiness. It never changes Run state without an explicit authorized command.
_Avoid_: automatic run transition, lifecycle automation

**Live Run Metrics**
The provisional metrics of an Active Grow Run, recalculated as facts arrive and excluded from historical comparison judgments.
_Avoid_: finalized metrics, projected yield

**Pending Run Metrics**
The provisional metrics of a Completed Grow Run while linked post-harvest outcomes may still arrive. They remain excluded from Run Comparison until finalization freezes them.
_Avoid_: final metrics, live metrics

**Run Completion Preview**
The confirmation view of a proposed completion boundary, duration, participation intervals that will close, Plants still present, missing harvest outcomes, coverage, attribution gaps, and retrospective note. Warnings do not block completion but require explicit acknowledgement when Plants or outcomes remain at risk.
_Avoid_: completion summary, automatic close

**Run Finalization Snapshot**
The exact values, canonical units, coverage, Metric Definition Versions, missing prerequisites, Participant Identity Snapshots, and configuration boundary frozen when a Grow Run is finalized. Incomplete finalization requires explicit acknowledgement and later factual changes require Run Reopening.
_Avoid_: current report, cached metrics

**Run Export**
A JSON or PDF representation of one selected Grow Run containing its identity, status, metadata, boundaries, timezone, participants, harvest outcomes, versioned metrics, configuration and activity timelines, audit history, and retained media references or thumbnails. A Finalized Grow Run exports its frozen snapshot.
_Avoid_: grow report export, live dashboard dump

**Run Lifecycle Authorization**
The permission rule that Growspace controllers may start, complete, finalize, and edit descriptive metadata, while only Home Assistant administrators may reopen, void, correct harvest attribution, or purge Run history.
_Avoid_: card-only permission, unaudited automation

**Run Audit Entry**
The immutable record of a lifecycle, correction, metadata, or purge command containing its timestamp, stable Home Assistant actor or automation/system origin, command identity, prior and resulting Run Revision, and any required reason.
_Avoid_: display-name history, logbook entry

**Run Timezone**
The IANA timezone frozen when a Grow Run starts and used for local dates, duration, daily summaries, and day/night interpretation. Canonical measurements remain grams, litres, kilowatt-hours, and kilopascals and convert only for display or export.
_Avoid_: current HA timezone, display timezone

**Unattributed Activity**
Valid cultivation activity that occurred in a Growspace while it had no active Grow Run. It does not belong to a Grow Run and is excluded from comparisons.
_Avoid_: default run, implicit run

**Unattributed Activity Ledger**
The Growspace-level facts and daily summaries retained while no Grow Run is active so a backdated Run can claim eligible activity transactionally. Its retention is configurable and defaults to 365 days; older history can only become an incomplete Imported Run.
_Avoid_: implicit run, Recorder history

**Run Sequence Number**
A monotonic display number allocated within one Growspace. Allocated numbers are never reused after a Run is voided or discarded, while the Run's opaque identity remains its stable reference.
_Avoid_: run ID, calendar run number

**Run Revision**
The monotonic version of one Growspace's Run collection used to reject stale lifecycle commands and atomically preserve the zero-or-one-active-Run rule.
_Avoid_: updated timestamp, run sequence

**Purge Run History**
The explicit administrator-authorized irreversible removal of a Finalized or Voided Grow Run. Plant or Growspace deletion never performs this purge implicitly.
_Avoid_: delete growspace, cascade delete, void run

## Repository workflow

**Pull request title**
Before creating or updating a pull request, read `.github/workflows/pr-title.yml` and format
the title as `<type>(<optional-scope>): <description>` using a type accepted there. Derive
the type and scope from the release-bearing change, then verify the final title satisfies
that workflow before handoff.

## Cards

**Growspace Manager Card** (`growspace-manager-card`)
The root dashboard card. Hosts the header, plant grid, and environment chart for a single growspace.

**Growspace Grid Card** (`growspace-grid-card`)
A standalone card showing only the plant grid for a growspace, without the header or chart.

**Growspace Subarea Card** (`growspace-subarea-card`)
A standalone card for a specific subarea within a growspace. Has its own hero section, chips, and env/device graph.

**Growspace Tank Card** (`growspace-tank-card`)
Displays live irrigation tank levels, fill visualization, depletion status, and time-to-empty.

**Growspace Analytics Card** (`growspace-analytics-card`)
Historical environment charts for a growspace.

**Growspace AI Insight Card** (`growspace-ai-insight-card`)
AI-powered cultivation insights and recommendations.

**Growspace Logbook Card** (`growspace-logbook-card`)
Event logbook with list and timeline views.

**Growspace Carousel Card** (`growspace-carousel-card`)
Cycles automatically through multiple selected growspaces.

## UI Structure

**Setup Checklist** (`growspace-setup-checklist`, #973)
What the main card shows in place of an empty grid until a growspace has its core configuration: one step per offered [[Setup Module]] plus "Add or import plants", ending in "Dashboard ready", with AI, Vision, label printing and TC listed separately as extras. Each step opens the dialog that already configures it; the checklist edits nothing itself except which modules are offered and which [[Setup Preset]] is stamped. Lights, air and plants are core; climate, irrigation and substrate are optional and never block "Dashboard ready". A growspace with a stamped preset keeps it until the offered core steps are done. One that was never stamped — made before presets, or a canonical room — shows it only while fresh (no plants, nothing mapped), so an established tent never grows one. It replaces the grid while there are no plants and sits above it once there are, and steps aside for a task or a transplant, which need the grid. Derived purely by `deriveSetupChecklist` (`features/setup/setup-checklist.ts`).
_Avoid_: onboarding wizard, empty state

**Setup Preset**
The kind of room a growspace is (`simple_soil_tent` … `curing_room`), declared by the backend and stamped there (GSM ADR-0064): choosing one rewrites the growspace's [[Setup Module]]s once and then survives as a label. The card names presets and asks before a re-stamp, because re-stamping discards the grower's own "Not using this" choices; it holds no copy of the table. Never writes a cultivation target.

**Setup Module**
One subsystem the [[Setup Checklist]] can offer — `lights`, `air`, `climate`, `irrigation`, `substrate`. Carried on `GrowspaceDevice.setupModules`; `null` (never stamped) offers them all. "Not using this" and "Offer again" edit one module through `update_growspace`'s partial `setup_modules`.

**Hero Card**
The large metric display at the top of the main card and subarea card. Shows an aggregated sensor value (e.g. temperature, VPD). Clicking a hero card opens the Env Graph for that metric. Implemented in `growspace-header-hero-ui.ts`. Each hero item is itself a [[Chip]] (carries a `MetricKey`), so it can be hidden via `hidden_chips` the same way a regular chip can — there is no separate hero-specific visibility setting. When every hero metric is hidden, the hero deck collapses entirely rather than rendering empty. The VPD hero icon colour is stage-and-cycle-aware: the Environment slice resolves [[EnvSnapshot]]'s `vpdStatus` from the overview entity's backend-computed `vpd_status` (falling back to the current-period `vpd_target_*` / `vpd_danger_*` thresholds); the backend pre-computes those per grow stage (veg, flower, etc.) and day/night cycle, so the frontend gets both dimensions for free.

**Chip** (also: Badge)
A small metric indicator rendered below the hero section. Each chip maps to a `HeaderChip` (defined in `header-metrics/index.ts` — the single definition since the legacy `metrics-utils.ts` was deleted in #269) and carries a `MetricKey`. Activating a chip ordinarily opens its Env Graph; chips have no user-defined order.

**Steering Phase Chip**
A [[Chip]] that appears in place of the regular irrigation next-time chip when [[Crop Steering]] is active. Carries `MetricKey.STEERING_PHASE` (`'steering_phase'`) — distinct from `MetricKey.IRRIGATION` — so it can be hidden independently via `hidden_chips`. Displays the active phase label and next phase-transition time (e.g. `P3 · 07:30`). Built by `_steeringChipValue()` in the [[HeaderMetrics module]].

When [[Crop Steering (VWC)]] is active, this chip moves out of the secondary strip and is _promoted to the hero deck_ — it does not appear in both places (rendered alongside the env-metric hero chips, not in the secondary strip). It is a "special" hero item: clicking it follows [[Custom Graph Routing]] — instead of toggling the standard inline [[Env Graph]], it opens the [[Crop Steering Day Chart]] inline, in the same graph slot.

**Field Help**
An explanation attached to one configuration control, or to one section of them: a `{ label, content }` pair — the words plus the subject they name — surfaced by `gs-help-tooltip` as an info trigger that opens a popover. The pairing is the point: `label` becomes the trigger's accessible name, so binding the two together stops a call site wiring one field's sentence to another field's label. Numeric fields carry it directly (`md3-number-input`'s optional `help` property, rendered in the field's top-right corner); headings and read-only rows place the trigger themselves. Content is plain text for a single control and may be markup for a section explainer, which is what lets the Steering tab's Timing explainer draw the photoperiod rather than describe it in sequence. For a feature area with enough of this copy to read as a body of writing, the strings live together as plain data in that area's `help-copy.ts` rather than inline at each call site — see ADR-0046, which also records why `localize`/`en.json` is not that home.

Copy is static text with one exception: the Timing explainer names the growspace's own [[Phase Windows]] boundaries — lights-on, P0's end, the **Scheduled P3 Boundary** (and the **Actual P3 Boundary** once Auto-Advance P2→P3 has moved it), lights-off. Those times are derived in the Steering tab's viewmodel through the same `computePhases` the [[Phase Strip]] draws from, over the resolved photoperiod (`resolvedDayHours`), and the copy module still holds only the naming. With no lights-on to anchor the day the explainer falls back to a schematic bar and shows no times, because an unanchored day has no boundaries to name.

**Context Chip**
A tag attached to a composed message that provides contextual scope — growspace, time range, or sensor — so the [[Conversation Agent]] can ground its response. Displayed in the Composer bar of the [[Growmaster Dialog]] Chat panel; removable individually. Distinct from the environment metric Chip in the header.

**Safety Chip**
The irrigation controller's state beside the growspace name in the main-card header — `idle`, `ready`, `running`, `inhibited`, `fault` or `emergency_stop`, plus the reason that decides it — coloured by severity (card#974, backend GSM#783/#791). Tapping it opens its detail: every structured reason, how long it has held, and the operator controls (Emergency Stop first, Acknowledge Fault, Reset Safety, Arm/Disarm Irrigation). It is not a [[Chip]]: it carries no `MetricKey`, cannot be hidden through `hidden_chips`, and opens no [[Env Graph]]. Its read side is the safety slice (`src/slices/safety`), which finds `sensor.<gs>_irrigation_controller` and its sibling switches and button through the entity and device registries by `translation_key` and the growspace device identifier, and derives the view from `hass.states` on every render — no atom, and nothing optimistic, because a safety state the card showed ahead of the backend is the failure these controls exist to prevent. It lives in the entry bundle rather than a lazy chunk so that a stale HACS install, which loses the dialog chunks first, cannot take the Emergency Stop with them.

**Plant Grid Cell**
A single plant slot in the grid. Interactions (watering, selecting, transplanting) are driven by the store state machine — not generic Lovelace actions.

**Env Graph**
An inline historical chart that appears when a Hero Card or Chip is clicked, showing sensor data over time for that metric. Toggled via `_toggleEnvGraph` / `_toggleMetricGraph`. Its render input is [[Env Series]] (value space); `<growspace-env-chart>` owns the geometry and nothing else — it derives no series of its own and reads no `hass.states`, taking the [[Metric Descriptor]] table as a property from `growspace-analytics.container` (#472). [[Guide Mark]]s are drawn from that same table's [[Metric Target]]s, so a graph never reads a target off the device itself. With no history in the window it renders **one** message, in the empty pane, naming the metric and the range — the header still names the graph so it can be closed, but the reading slot beside it stays empty rather than repeating "No Data" over the same fact (#868).

**EnvSnapshot**
A normalized point-in-time view of a _growspace's_ sensor values (one snapshot per growspace — not per subarea), exposed as an atom by the Environment slice. The single place that reads `hass.states` for environmental sensors. Covers the full sensor set from the config dialog: air metrics (temperature, humidity, VPD, CO₂, DLI, optimal conditions), substrate/medium metrics (soil moisture, substrate temperature), and irrigation monitoring metrics (pH, feed EC, bulk EC, pore EC, runoff EC, drain volume, irrigation flow, power, energy). Multi-sensor fields carry a `SensorReadings` object (`avg`, `perSensor`, `entityIds`) to support the "Multiple + per-sensor" chip display pattern. Cards and derived modules subscribe to it instead of reaching into `hass`.

**HeaderMetrics module**
Pure derived module that, given a `(growspaceId, viewContext)`, returns `{ hero, chips }` for rendering. `viewContext` is `'main' | 'subarea' | 'analytics'` — the main and subarea cards get both hero and chips; the analytics card gets chips only. Inputs are `EnvSnapshot`, plant state, irrigation state, and the device-state slice's `DeviceSnapshot` — all atom-sourced; per its own documented constraint it never touches `hass`/`hass.states`. It fully replaced the legacy `MetricsUtils` (`metrics-utils.ts`, deleted in #269): hero, secondary, and device chips (exhaust, fan, humidifier, dehumidifier, lights, and — main view only, read off the irrigation config — the irrigation and drain pumps, #1006) for both the main and subarea views all come from `computeHeaderMetrics()`, with subareas computed over their subarea-scoped env/device snapshots (#266/#267). `HeaderChip` and `DominantStageInfo` are defined here — this module is their only source.

**Metric Descriptor**
The per-`MetricKey` record of everything both a [[Chip]] and an [[Env Graph]] must know about a metric: its backing sensor entities as structured `{ entityId, name }` pairs (not `'metric:entityId'` strings), display unit, colour, title, chart type (line vs step), axis scale (fixed bounds or auto), and its [[Metric Target]]s — the normalized guide-mark records that **absorb** what was a raw, VPD-only day/night threshold field (ADR-0050). Derived by `computeMetricDescriptors()` in `slices/metric-descriptors/`. It covers **every metric in `METRIC_CONFIG`** — a closed set, and the same set `history-store` fetches within, so an absent key means "not a metric", never "not migrated". Like the [[HeaderMetrics module]] it takes **explicit data parameters and reads no atoms**. Unlike HeaderMetrics it is not atom-_only_: it takes its inputs the way `computeEnvSnapshot(device, hassStates)` and the [[Hydration orchestrator]] do — **pure of `hass` injection, with a `hass.states` snapshot passed as an argument**. That difference is forced, not stylistic: HeaderMetrics is atom-only because everything it needs already sits on the snapshots, whereas three of the descriptor's inputs sit on no atom today — the day/night VPD threshold table (`EnvSnapshot` carries only the resolved `vpdStatus`; `day_vpd_target_*` / `night_*` are read off `overviewEntityId`), the light sensor's `unit_of_measurement` (`DeviceSnapshot` holds a _display_ string like `"70%"`, not the unit), and the per-sensor `friendly_name` used for multi-sensor series titles. What _is_ already atom-covered: `DeviceEntry.entityIds` supplies the fan/light/exhaust/humidifier entities, and [[Fan Entity Mode]]'s type facet is id-derived, so fan axis scale and the `%` unit need no state lookup at all. Note also that the available inputs differ by `viewContext` — the growspace adapter leaves the four hero metrics' `SensorReadings` null, while the subarea adapter populates them. It is the **single owner of metric→entity resolution**, subsuming `history-store`'s `METRIC_ENTITY_KEYS` / `getEntityIdsForMetric` (which now delegates to `resolveMetricEntityIds`), so the multi-sensor grouping is carried structurally rather than flattened into a `':'`-joined key that every consumer re-parses. (No conflict with ADR-0005: that ADR keeps _transport_ — `getHistory` / `getBatchHistory` / `getHistoryStats` — in `history-store`; metric→entity mapping is not transport.) Three consumers make this a real seam rather than a hypothetical one: `history-store` (which entities to fetch), the [[HeaderMetrics module]] (chip and hero display), and [[Env Series]] (graph shaping) — one table decides unit, colour and axis, so a chip and its own graph cannot disagree.
_Resolves an ambiguity:_ VPD status was derived twice — the Environment slice's `_resolveVpdStatus` (current value, `vpd_target_*`/`vpd_danger_*`) and the chart's own threshold lookup (historical points, with a `day_`/`night_` split and a night-falls-back-to-day rule the slice lacks). These are not redundant — the slice answers "status _now_", the chart needs a threshold _function_ over past points with `ChartUtils.getIsDay` deciding day vs night per point — but the threshold _table_ was duplicated, and the Metric Descriptor now owns it. See ADR-0030.
_Avoid_: metric config (that is `METRIC_CONFIG`, one of its inputs), metric spec.

**Phase Chart Series**
The value-space render input of the [[Steering Phase Chip]]'s VWC chart: `{ points: { atMs, vwc }[], window: { startMs, spanMs }, min, max, targetVwc, triggerVwc, currentVwc }` — timestamps and VWC percent only, **no pixels and no SVG paths**, the same split [[Env Series]] made. Built by the pure `computePhaseChartSeries(history, targetVwc, triggerVwc)` in `features/environment/phase-chart-series.ts`, alongside `computePhaseWindowSegments` (the [[Phase Windows]] laid over the chart's own time window, day-aligned, repeated per calendar day on `7d`) and `samplePhaseChartAt` (the scrub lookup, by fraction of the window rather than by pixel offset); `growspace-header-hero-ui` owns the chart's width and height and turns all three into SVG and percentage offsets at render. The trace is `VwcSample[]` so the same points also feed `resolveSaturationCrossing`, which decides the P1→P2 boundary the phase bar draws — one parse of the history, so the bar cannot disagree with the line above it (#826).
_Avoid_: "phase chart builder" (the pre-split private method, which returned path strings and pixel-space Y coordinates against a hardcoded 300 × 68).

**Env Series**
The value-space render input of an [[Env Graph]]: per series `{ id, title, color, unit, points: { time, value, meta }[], min, max, avg, chartType, darkPeriods, vpdBands?, guideBands?, guideLines?, sensor? }` — `sensor` present only on a multi-sensor metric's series, carrying the `{ entityId, name }` ref it traces — domain units and timestamps only, **no pixels and no SVG paths**. The window's photoperiods are resolved **once per call**, so every series' [[Guide Mark]] steps and its [[Dark Period]] shading are cut from one list. Built by the pure `computeEnvSeries(descriptors, histories, range, now)` in `features/environment/env-series.ts`, alongside the existing pure `crop-steering-model.ts`; `<growspace-env-chart>` owns width and height and turns Env Series into path strings at render time. Keeping geometry out of the derivation is what makes multi-sensor grouping, step-vs-line detection, per-metric axis scaling and the VPD day/night status bands assertable without mounting the element — the private-field reaches (`(element as any)._renderSeries`, `_computeGraphSeries`) that the pre-split shape forced on its tests are gone, and `env-chart.spec` now covers only scrolling, tooltips, observers, event dispatch and the no-data render (#472). See ADR-0030.
_Avoid_: `GraphSeries` (the pre-split type, which carried `path` and pixel-space `vpdSegments`).

**Open Env Graph**
A metric currently in `activeEnvGraphs` — one whose [[Env Graph]] is showing. The set is what a [[Chip]] or Hero Card toggles, what `growspace-analytics.container` renders from, and what the [[Env Graph Wall]] is live-bound to.

**Env Graph Wall**
A desktop-only fullscreen presentation of every [[Open Env Graph]] at once, so a grower can dedicate a browser tab to environment monitoring. Main-card and subarea-card Wall use remains ephemeral, while a standalone [[Growspace Analytics Card]] may explicitly declare itself to start as a Wall after every reload; this declaration is dashboard configuration, never remembered click state. The Wall closes when no Env Graph remains open and is unavailable while any card task state is non-idle.
_Avoid_: **expanded graph** — collides with the header-expanded view mode (`ViewMode.HEADER` / `toggleHeaderExpansion`).

**Device Graph**
Variant of the Env Graph for device-type metrics (e.g. irrigation device state). Same toggle mechanism.

**Dark Period**
A stretch of an [[Env Graph]]'s window during which the growlights were off, shaded low-contrast behind the gridlines. Every Env Graph has it, including one carrying no [[Guide Mark]] at all: a stepping mark with no visible reason to step reads as a rendering glitch, a temperature chart's nightly dip is otherwise left for the grower to infer, and shading that appeared only when a target happened to step would come and go with unrelated config changes. It is the unlit complement of the photoperiods a step line is cut on, taken from that one list rather than resolved a second time — a mark and the shading beneath it cannot disagree about when night began if neither of them asked separately. A growspace with no light history has none, and its marks fall back to their day values. Carried per series as `darkPeriods` on [[Env Series]], in time space only.
_Avoid_: "night" (the shading follows the growlights, which need not follow the clock), lights-off period (names the boundary, not the stretch).

**Scrub Readout**
What an [[Env Graph]] reports at the instant the pointer is over, and the cursor that locates it: `<chart-scrub-tooltip>`. **One component serves every entry point** — a standalone Env Graph mounts it itself, a [[Curated Combo]] mounts it across both of its panes with the Env Graph delegating through a `chart-scrub` event, and the [[Tank Water Chart]]'s usage pane mounts it too. Whether a metric happens to have a combo recipe is an editorial claim about which metrics pair with which context (ADR-0051) and decides nothing about how its scrub reads; before #866 it decided the markup, the clock and the cursor's thickness. A scrub *is* one instant, so the moment is printed **once, as the readout's heading**, on the clock the user's Home Assistant locale asks for. Rows carry no timestamp of their own: a row reading an [[Interval Metric]] bucket rather than the instant says so with its swatch, a bar where a moment row has a dot — the shape each was read off in the pane below. Row values are formatted by the [[Env Graph]] family's one formatting owner (`metric-value-format.ts`, #855), never by the readout. The readout owns a fixed-dark ground and takes `on-overlay` foreground roles for it (ADR-0039); the cursor is drawn on the chart's own theme-owned pane instead, so it takes a theme-owned rule colour.
_Avoid_: tooltip (it is not hover help — it reads the chart at a position), hover readout.

**Guide Mark**
A horizontal reference drawn across an [[Env Graph]] to say where a metric's reading *should* sit. Exactly three kinds, and the kind is a property of the underlying configuration rather than of the chart: [[Optimal Band]], [[Setpoint]], [[Limit]]. Resolved from a [[Metric Target]] on the [[Metric Descriptor]], never read off the device by a chart. A guide mark whose configuration is period-indexed (VPD, humidifier thresholds) is drawn as a **step line** that jumps at lights-on and lights-off, with its label anchored to the segment under the current time — a flat line would sit at a value that was wrong for half of a 24h or 7d window. See ADR-0048.
_Avoid_: target line, threshold line (both name one kind and get used for all three).

**Optimal Band**
The [[Guide Mark]] for a region a grower wants a metric to stay inside — a biological optimum, not a controller's behaviour. Drawn as a tinted region with dashed edges in the metric colour, and the only kind that carries inline **value** labels (a [[Setpoint]] is labelled by name, a [[Limit]] not at all). Sourced from paired bounds: the VPD day/night target window, `soilMoistureBand`, [[Pore EC Target Band]], `ecTargetRanges`. A controller hysteresis pair is **not** one — see [[Setpoint]].
_Avoid_: optimal range, target band (the latter is taken by [[Pore EC Target Band]], a specific one).

**Setpoint**
The [[Guide Mark]] for a single value a controller acts on. Drawn as one dashed line in the metric colour, looser than a band edge's dash so it is not read as a [[Limit]], and labelled with its **name** rather than its value — a metric routinely carries several from different sources, and which line is which is the thing a grower cannot recover from the chart. Sourced from `temperature_target` / `humidity_target` / `vpd_target` on the fan configs, from the irrigation **Saturation Target** and **P2 trigger threshold**, and from each half of a `{on, off}` hysteresis pair — which renders as **two setpoints, never an [[Optimal Band]]**, because `{on, off}` describes what the controller does and not where the grower wants the metric to sit. A fan's `tolerance` rides along on the record as the controller's **deadband**, drawn as a faint region with no edges of its own: `target ± tolerance` says how far the metric may drift before the controller responds, which is not a preference and must not be drawn as a band. Normalized only where the controller is acting: a disabled fan, a signal a circulation fan is not regulating on, and an appliance the card does not control all yield no setpoint.
_Avoid_: target (ambiguous across all three kinds).

**Limit**
The [[Guide Mark]] for a boundary that should not be crossed. Drawn in the status colour with a tighter dash, and — unlike the other two kinds — carries no inline label, because a danger boundary is read as a region by colour and its exact value belongs in the scrub tooltip. Sourced from `vpdThresholds.danger*`, `critical_temp_low`/`_high`, `warningLevel`, `moldThreshold`, `stressThreshold`, `haltOnRunoffEcThreshold`. **Limits are not unioned into the value axis**: a threshold far from the data would flatten the real trace, so an off-scale limit renders as an edge chevron instead. [[Optimal Band]] and [[Setpoint]] marks *are* unioned in, so they cannot clip to the frame edge.
_Avoid_: danger line, alarm threshold.

**Metric Target**
The normalized record a [[Guide Mark]] is drawn from, carried per metric on the [[Metric Descriptor]] as `targets: MetricTarget[]`. It is where five differently-shaped device-config values become one thing a chart can draw: paired bounds, `target + tolerance`, `{min, max}`, `{on, off}` per stage and period, and bare scalars. Several targets on one metric is the normal case rather than a conflict — VPD alone can hold its optimal window, its danger bounds, a fan's control setpoint and both appliances' switching thresholds — so each record carries a stable `id` and the chart tells them apart by it. Two of the bare scalars are not normalized: `targetRunoffPercent` has no `MetricKey` to mark, and the growspace payload does not carry `dli_target_veg` / `dli_target_flower` at all. Typed by guide-mark kind, and **always** period-indexed: a source that does not vary with the photoperiod resolves `day` and `night` to the same numbers, so a consumer never asks whether this particular target steps — it compares the two. Absorbs the descriptor's former raw `vpdThresholds` field rather than sitting beside it — a raw field next to a normalized array guarantees VPD gets drawn from one and every other metric from the other. Resolving `ecTargetRanges` needs `biologicalMetrics.granularStage`, which is why the descriptor reads it. See ADR-0050.

**Curated Combo**
A fixed pairing the card asserts belongs in one chart — a primary metric plus the secondaries that give it context (temperature with exhaust duty, VPD with temperature and humidity). Its own `AnalyticsItem` type, **orthogonal to [[Metric Comparison]]**: a combo makes an editorial claim about which metric is primary and which is context, where a Comparison is a grouping the grower owns and can dismantle. The recipe set is a hard-coded table beside `METRIC_CONFIG`, not card YAML. Its geometry follows from its secondaries' data shape — see [[Instantaneous Metric]], [[Interval Metric]] and ADR-0049, ADR-0051. Rendered by `<metric-combo-chart>`, which does not draw the primary itself: it mounts the ordinary `<growspace-env-chart>` — [[Guide Mark]]s, [[Dark Period]] shading and scrub included — then either projects interval bar panes through a `secondary-pane` slot or hands instantaneous context to the Env Graph as faint traces on a labelled second value axis. All are drawn against one window, computed by the combo and handed to the Env Graph as `chartWindow`, because two now-anchored windows resolved a moment apart are a silently misaligned axis. Routing is on the `AnalyticsItem` type rather than on a `MetricKey` (unlike [[Custom Graph Routing]]): the pairing is what the type carries, and the item's `metrics` is the combo's flat *identity* — what keys the render and says what history is needed — while its structure stays in the recipe.

A recipe holds a **list** of [[Combo Secondary]] contexts in render order, and a secondary the growspace has no sensor for drops out on its own, so a combo degrades one context at a time rather than all-or-nothing. Seven recipes ship: Temperature and CO2 with exhaust duty, Humidity with humidifier *and* dehumidifier duty, Soil Moisture with irrigation duty, Pore EC with the runoff-minus-feed EC delta, Energy with power, and VPD with instantaneous Temperature and Humidity overlays. Interval panes are derived by `computeComboIntervalPane` in `features/environment/combo-series.ts`, in value space only; instantaneous overlays use the ordinary [[Env Series]] path.
_Avoid_: combo chart, default comparison, seeded comparison.

**Combo Secondary**
One contextual metric in a [[Curated Combo]]. An [[Instantaneous Metric]] becomes a faint overlay on the labelled second value axis. An [[Interval Metric]] becomes a subordinate pane and may be read `relativeTo` another metric so the pane reports the *difference* — feed EC against runoff EC says whether the substrate is accumulating salt, which neither absolute trace says alone. What an interval bar is depends on the metric's axis: one with a fixed axis reports **duty**, the time-weighted mean over the bucket as a percentage of its own full scale, because that is what a grower reads an actuator by; one that scales to its data has no full scale to be a percentage of and reports the mean in its own unit, as does every delta (the difference of two duties is percentage points, not duty). A duty pane is read against an absolute **0–100**: stating a full scale is what duty means, and using it is what makes the two duty panes of one combo comparable with each other and a pane comparable with itself across time ranges — peak-scaled, a fan holding 55% and a fan pinned at 100% are the same wall of full-height bars. A pane carrying a reading in its own unit has no such ceiling, so holding back headroom would shrink every bar for nothing and its tallest bar spends the box. A recipe may also name a `limitOf` — *where* a configured ceiling comes from on the growspace, never the number — and where one resolves it, and not the metric's own ceiling, is the pane's scale, drawn as a dashed rule the bars are read against. The bars still fit when they breach whichever ceiling applies, and the cap says which one it is.
_Avoid_: sub-chart, mini chart, sparkline, secondary pane (when the context overlays).

**Instantaneous Metric**
A metric with a meaningful value at a point in time (temperature, humidity, VPD, EC, tank level). As a [[Curated Combo]]'s secondary it may **overlay** the primary on a second value axis, the way the [[Crop Steering Day Chart]] overlays EC on VWC. Informally the *stock* half of a stock/flow pair.

**Interval Metric**
A metric whose value is an aggregate over a time bucket (fan duty, litres drawn, kWh, irrigation shots). As a [[Curated Combo]]'s secondary it always takes **its own pane, drawn as bars** — a bar has no value at an instant, so overlaying one on a line's value axis is a category error rather than a legibility trade-off. This is the whole rule for combo geometry: two panes is the primitive, and an [[Instantaneous Metric]] secondary is the exception that earns an overlay. A secondary pane gets a cap rather than a value axis, reading whatever that pane's scale is — see [[Combo Secondary]] for the 0–100 a duty pane is read against, for the peak a metric with no full scale falls back to, and for the configured ceiling that displaces both. Informally the *flow* half of a stock/flow pair. See ADR-0049.

## Interaction Model

**Arrange**
A card-scoped task mode for drafting Plant Grid Cell positions within one growspace. Moving onto an occupied cell swaps the two plants; Done atomically persists the complete draft only when its baseline is still current, while Cancel discards it without writing, and Arrange cannot be active at the same time as Compare.
_Avoid_: Edit Mode, rearrange header

**Compare**
A card-scoped task mode for choosing two to four currently visible, graphable metrics in a Metric Comparison. While active, metric activation changes the provisional comparison instead of opening or closing an ordinary Env Graph; Done persists the draft, Cancel discards it, and Compare cannot be active at the same time as Arrange.
_Avoid_: Link Mode, mobile link

**Metric Comparison**
A user-specific, growspace-scoped group of two to four visible metrics whose Metric Descriptors resolve backing entities and whose Env Graphs can render together over the growspace's shared graph range. Multiple disjoint Metric Comparisons may exist for one growspace, but a metric belongs to at most one; comparisons synchronize across main Growspace Manager Card instances and browser tabs and survive dashboard reloads without becoming shared dashboard configuration. It has an opaque stable identity; its members use canonical metric order, and its display label is derived from those members rather than entered by the grower. Closing its chart preserves the comparison, while editing membership or deleting it requires Compare.
Its chart normalizes each series to that series' own min/max and therefore renders no shared value axis; this is labelled as normalized rather than hidden, and normalizing to each metric's [[Optimal Band]] instead is the intended replacement (ADR-0052). Distinct from a [[Curated Combo]], which the card asserts rather than the grower.
_Avoid_: graph link, linked graph group, curated combo

**Select Plants**
A card-scoped task mode for choosing plants before applying one or more immediately persisted bulk plant actions. It is distinct from Arrange: plant activation changes selection in Select Plants, while plant movement is available only in Arrange; Done or Escape clears selection and exits.
_Avoid_: Edit Mode

**Arrangement Draft**
The provisional complete mapping of plants to Plant Grid Cells during Arrange. It carries the layout baseline it was created from so a concurrent growspace change is rejected instead of overwritten.
_Avoid_: pending moves, edit state

**Store-Driven Interaction**
Clicks on Plant Grid Cells dispatch actions through the nanostores-based UI store. The store manages selection, watering confirmation, and transplant mode as a state machine — owned by the [[GridInteraction slice]]. No generic Lovelace `tap_action` is used here.

**Graph Toggle Interaction**
Clicks on Hero Cards and Chips call `_toggleEnvGraph` / `_toggleMetricGraph`, which open or close the Env Graph inline. This interaction is internal to each card — not exposed as a Lovelace action.

**Chip Graph Linking**
The legacy interaction in which dragging one Chip onto another immediately calls `store.history.linkGraphs(source, target)`. Guided Compare replaces this interaction by making the Metric Comparison provisional until Done. There is no visual chip reorder because no chip-position state exists.
_Avoid_: Use this interaction in new work; Metric Comparison is the canonical model.

## View Modes

**ViewMode** (`src/features/environment/constants.ts`)
Enum controlling the layout of the main card:

- `standard` — full dashboard (header + grid + chart)
- `compact` — grid only
- `header` — header only
- `heatmap` — grid with metric overlay

**GridOverlayMode**
When `ViewMode.HEATMAP` is active, overlays the grid cells with a colour gradient for a chosen metric (`temperature`, `humidity`, `vpd`, `bio_status`).

**LayoutSpec**
Declarative description of a ViewMode: `{ slots: ('header' | 'grid' | 'chart')[], overlay?: GridOverlayMode }`. A single `<growspace-view>` component reads the spec for the current ViewMode and renders the slots. HEATMAP is `{ slots: ['grid'], overlay: 'temperature' }` — a composition, not a sibling file. Adding a view mode is a config entry. Lives in the UI slice alongside ViewMode.

**Default Equipment Placement**
The 3D heatmap's behaviour of showing equipment at a sensible type-aware position when the grower has not yet placed it. Computed at render time from the equipment type, its index among its peers, and the tent dimensions — never persisted until the grower drags the item, which writes a real coordinate that overrides the default. Applies to lights, exhaust, circulation fans, humidifiers, dehumidifiers, pumps, and tanks. **Sensors are deliberately excluded** — their position is the heatmap's interpolation sample point, so a guessed position would produce a misleading field; sensors stay opt-in (invisible until placed). The concrete per-type coordinates live in ADR-0024, not here.

## AI / Growmaster

**Growmaster Dialog** (`grow-master-dialog`)
The full-screen AI assistant modal. Contains four panels — Chat, Briefing, Inbox, and Settings — navigated via a side rail. Opened by the Growmaster button in the card header. The Settings nav item sits at the bottom of the rail, visually separated from the three content panels, using a gear icon and no color accent.

**Conversation Agent**
A Home Assistant entity in the `conversation` domain (e.g. `conversation.claude`, `conversation.openai`) that the Growmaster uses to generate responses. Stored as `assistant_id` in the integration's `ai_settings` config entry options. When none is configured, the briefing reports `ai_available: false` and both the Chat and Briefing panels display an inline `ha-entity-picker` so the user can select and save an agent without leaving the dialog.

**AI Enabled State**
Component-level boolean (`ai_enabled`) stored in the integration's `ai_settings` config entry options. Applies to all growspaces equally — it is not per-growspace. Fetched once via `growspace_manager/get_ai_status` when the card first connects to hass and stored in the `aiEnabled$` atom (`atom<boolean | null>(null)`; `null` = not yet fetched). Updated to `true` immediately when the user saves a Conversation Agent via `save_ai_agent`. Chat and Inbox panels read from `aiEnabled$` directly to gate their content and show the agent selector — they do not derive this from the per-growspace briefing. The Briefing panel reads `ai_available` from the briefing response instead, since it only renders after a briefing is fetched.

**AI Available**
`ai_available` field embedded in every `AIBriefing` response. Mirrors [[AI Enabled State]] but is carried per-briefing so the Briefing panel can gate its own content without a separate atom read.

**AI Briefing**
A snapshot generated by the backend (via the configured [[Conversation Agent]] or Bayesian fallback) and cached per-growspace in `aiBriefing$`. Contains `summary_text`, `headline`, `kpis`, `recommendations`, `confidence`, `drawn_from`, `generated_at`, and `ai_available`. The Briefing panel fetches it lazily on open and on explicit Regenerate. When `ai_available` is `false` the backend produced the summary from Bayesian binary-sensor data only; recommendations will be empty.

**Recommendation**
A single actionable item inside an [[AI Briefing]]. Carries `title` (one concise action line), `description` (1–2 sentences of reasoning), `impact` (`high` | `medium` | `low`), and an optional `suggested_action`. Impact reflects genuine urgency — `high` is the most urgent risk, `low` is the strongest positive signal. Tabs in the Briefing panel use impact as a filter: Risk Watch shows `high`, What's Going Well shows `low`, Morning Briefing shows all. Empty filtered tabs ("No high-impact risks flagged") are correct when everything is genuinely medium.

**Briefing Tabs**
The left rail of the Briefing panel lists four views scoped to the current [[AI Briefing]]: **Morning Briefing** (full view — all [[Recommendation]]s), **Risk Watch** (filtered to `impact: high`), **What's Going Well** (filtered to `impact: low`), and **7-day Forecast** (placeholder — predictive forecast not yet implemented).

**Growmaster Settings Panel**
The fourth panel in the [[Growmaster Dialog]], reached via the gear icon at the bottom of the nav rail. Exposes the user-facing fields from the integration's global `ai_settings` config entry options — all except `vision_debug_enabled` (diagnostic, reserved for the HA options flow) and `ai_auto_alerts` (moved to the [[Notifications Tab]]). Fields are grouped into four sections: **Core** (`ai_enabled`, `assistant_id`), **Responses** (`notification_personality`, `max_response_length`), **Vision** (`vision_explainer_sees_image`), and **Briefings** (`briefing_interval_minutes`, `briefing_trigger_entities`, `ai_task_entity_id`). Changes are persisted via an explicit Save button rendered in the dialog footer when the Settings panel is active. The settings are global — they apply to all growspaces, not just the one the dialog was opened from; scheduling a Vision Checkup remains growspace-local.

**AI Settings Draft**
The in-flight, unsaved state of the [[Growmaster Settings Panel]] form. Lives in local component or atom state scoped to the dialog's lifetime. Draft values survive rail-tab switches within the same dialog session — switching from Settings to Chat and back preserves edits. The draft is discarded when the dialog closes. Nothing is written to the backend until the user explicitly hits Save.

**Vision Checkup**
One growspace observation task containing one [[Vision Capture Result]] per configured camera. Its `completed`, `partial` or `failed` outcome describes the task's operation; it has no aggregate cross-camera fusion verdict.
_Avoid_: Vision diagnosis, AI verdict, checkup result

**Vision Capture Result**
The evidence shown for one camera capture: image availability, quality, visual comparison, environmental evidence, fusion, trend, model provenance and optional explainer prose. It has no severity or symptom field; presentation tone comes from the fusion contract.
_Avoid_: AI analysis, plant-health result, severity result

**Vision Service Status**
The integration-provided `ready`, `unavailable` or `incompatible` state of Growspace Vision, including the active model version when known. The card renders it read-only, leaves schedule editing available, and permits **Run now** only while ready.
_Avoid_: Connected toggle, App configuration, health probe

**Vision History**
One newest-first timeline containing V1 [[Vision Checkup]] envelopes and clearly marked [[Legacy Vision Checkup Result]]s. Pagination counts checkups, while each V1 item may contain several capture results.
_Avoid_: Capture history, AI findings list

**Legacy Vision Checkup Result**
A frozen cloud-era result discriminated as `legacy_cloud_v1` and rendered with a visible **Legacy cloud analysis** label. Its original severity and issues are historical attribution only and never restyled as V1 fusion evidence.
_Avoid_: Migrated result, V1 result

**Vision Configuration Panel**
The growspace-local camera and schedule section in the config dialog's Vision tab, topped by read-only [[Vision Service Status]]. It never owns the service endpoint, bearer token, scoring thresholds or model selection.
_Avoid_: Vision App settings, model settings

**Vision Evidence Panel**
The second surface of the Camera Snapshots dialog, reached by the view switch beside **Captures**. It renders [[Vision Service Status]] as its head and one [[Two-Channel Ledger]] per [[Vision Capture Result]], and it is never gated on the presence of `/local/` snapshot files — the two surfaces share a camera, not a data source.
_Avoid_: Vision tab, findings panel, analysis view

**Two-Channel Ledger**
The presentation of one [[Vision Capture Result]]: a gate strip carrying Frame Quality Result and Baseline State, two sibling columns — _what the camera saw_ and _what the sensors measured_ — that never merge, and the [[Evidence Fusion Outcome]] band beneath them as the only place both channels are named. Structural, not editorial: the columns receive separate inputs, so environmental risk cannot be reported as visible plant stress.
_Avoid_: Evidence card, verdict card, two-column view

**Anomaly Score Sentence**
The only surface form of the Anomaly Score — "further from this camera's recent history than 27 of the 30 frames in its baseline". Never a numeral badge, never a gauge. The decimal, the raw distance and the Comparison Confidence live behind the **Numbers behind this** disclosure, beside the statement that the score is not a probability. Withheld entirely when no baseline member count is available, because there is then no denominator to rank against.
_Avoid_: Anomaly percentage, confidence score, risk score

**Evidence Fusion Outcome**
The band naming both channels for one capture, explicitly as co-occurrence. `partial` coverage says at least one channel could not speak; an absent outcome takes the [[Quiet Tone]] and says why it is absent.
_Avoid_: Overall verdict, combined severity

**Quiet Tone**
The tone for the absence of evidence, deliberately outside the `calm | watch | alert` ramp. An unavailable channel, a not-yet-ready baseline and a missing fusion outcome all take it, because colouring absence as calm is the "unavailable reads as fine" failure the evidence presentation exists to prevent.
_Avoid_: Neutral, disabled, no data

**Capture Continuity Break Banner**
The equipment-class banner above the gate strip, shown while a `capture_continuity_break` Triage Alert is `condition_active` for that camera. Coloured off the severity ramp on purpose so a camera fault cannot read as a plant verdict, and it names no cause and no plant condition. Its data does not travel in the `evidence_v1` projection — it is joined from the growspace's Triage Alerts by `camera_id`.
_Avoid_: Camera error, capture failure alert

## Localization

**Translation Key**
A dot-separated string in the format `section.key`, resolved by the `localize()` function in `src/localize/localize.ts`. Language data lives in `src/localize/languages/`.

## Store

**GrowspaceDataStore**
Nanostores-based reactive store holding plant data (devices, strain library, config) for a growspace. Uses lazy initialization — only activates when it has subscribers. Nutrient domain data (presets, IPM presets, inventory, EC ramp curves) has been migrated to the [[Nutrient Slice]] and is no longer stored here.

## Environment Control

**Circulation Fan Controller**
The backend closed-loop controller (`CirculationFanCoordinator`) that automatically regulates circulation fan speed to a target value. Configured via `CirculationFanConfig` (a sub-object of `EnvironmentConfig`). The controller polls every 10 seconds, reads the active sensor, linearly maps the error to a fan speed between `min_speed` and `max_speed`, and optionally overlays a sinusoidal wind effect. Enabled/disabled independently of the circulation fan entity list — the entities may be assigned without the controller being active. Distinct from exhaust fan control, which is not closed-loop.

**Fan Regulation Mode**
The control variable the [[Circulation Fan Controller]] targets: `vpd`, `humidity`, or `temperature`. Exactly one mode is active at a time; switching mode changes which target+tolerance pair is used. In VPD mode, a temperature override (critical_temp_low / critical_temp_high) can override the computed speed to min or max when the measured temperature leaves a safe band. The override fields are only evaluated in VPD mode.

**Fan Controller Panel**
The config dialog panel (inside the Climate tab, between the Climate Control panel and the Humidity Control panel) that exposes all `CirculationFanConfig` fields: enabled toggle, regulation mode selector, active-mode target+tolerance pair, VPD-mode-only temperature override sub-section (collapsed by default), min/max speed, dynamic wind settings (period + amplitude revealed when wind*enabled is toggled on), and — when Stage-Aware VPD is on — the [[Stage VPD Overrides Table]]. Disabled fields are greyed out when `enabled` is false, not hidden. A dirty circulation config is part of an [[Environment Change]] and rides inside its sparse `configure_environment` payload as `circulation_fan_config`; there is no separate circulation action in this save path. Contrast the [[Exhaust Fan Controller Panel]], whose config uses the dedicated second action.

**Exhaust Fan Controller**
The backend controller (`ExhaustFanCoordinator`) regulating exhaust fan speed. Configured via `ExhaustFanConfig` (a sub-object of `EnvironmentConfig`). Unlike the [[Circulation Fan Controller]] it has **no [[Fan Regulation Mode]]** — exhaust demand is always _combined_ (temperature, humidity, and VPD targets are all live simultaneously) — and **no wind effect**. Otherwise shares the same field vocabulary: `enabled`, `min_speed`/`max_speed`, per-metric target+tolerance, `stage_vpd_enabled` + `stage_vpd_overrides`, and `critical_temp_low`/`high`/`hysteresis`. Source-air gating reuses the existing `minimum_source_air_temperature` + lung-room sensors (no new fields). `ExhaustFanConfig` is an independent backend dataclass, **not** a subclass of `CirculationFanConfig`.

**Exhaust Fan Controller Panel**
The config dialog panel in the Climate tab rendered **directly below** the [[Fan Controller Panel]] (circulation). Mirrors its look but for `ExhaustFanConfig`: enabled toggle; [[Stage VPD Overrides Table]] (always available — no VPD-mode gate, since there is no mode); all three target+tolerance pairs shown at once (combined demand); min/max speed inputs; and a collapsed-by-default **Critical Temperature** expander holding low/high/hysteresis. When Stage-Aware VPD is on, the VPD target relabels to "Fallback VPD Target" and the overrides table appears — same behaviour as the circulation panel's VPD mode. **No** regulation-mode selector and **no** wind controls. Persistence differs from circulation: `configure_environment` does not accept `exhaust_fan_config`, so [[Environment Change]] invokes `configure_environment` first and the dedicated `configure_exhaust_fan` action second, then refreshes. Failure rejects without rollback and retains the caller's draft and dirtiness for retry.

**AC Infinity Device** (also: AC Infinity Port)
A fan/humidifier actuator that exposes **no single `fan`/`switch` entity** and so cannot ride the plain entity multi-selects. It is driven as a _bundle_: a mode `select` entity + a speed `number` entity + an on-speed value (1–10). Configured per role — the [[Fan Controller Panel]] and [[Exhaust Fan Controller Panel]] each hold an _array_ of them (`circulation_fan_ac_infinity_devices` / `exhaust_fan_ac_infinity_devices`), and the Humidity tab holds `humidifier_`/`dehumidifier_ac_infinity_devices`. Rendered by the shared `renderAcInfinityDevices` helper: one bordered "Port N" card per bundle (mode picker, speed picker, on-speed) plus an add button. **Identity rule:** an entity counts as AC Infinity only when its entity-registry `platform` is `ac_infinity` — the mode picker offers `select.*` and the speed picker `number.*` entities _of that platform only_ (read from `hass.entities[eid].platform`, an untyped-but-present runtime field on the frontend hass object). An already-saved entity is always kept in its picker's option list even if it no longer matches the filter (e.g. the integration is unavailable), so existing configs never render blank. Bundles can be filled in one step via [[Port Pre-fill]]. See ADR-0022 _in the integration repo_ for the backend bundle model.

**Automated Mode Conflict**
When a bound [[AC Infinity Device]] port's mode `select` sits in one of the controller's self-running modes — any state other than `Off`/`On` (e.g. `Auto`, `VPD`, `Timer to On/Off`, `Cycle`, `Schedule`) — the AC Infinity controller/cloud keeps re-asserting the port and Growspace Manager's `On`/`Off` writes do not reliably stick. This is a limitation of the `ac_infinity` integration, not GSM, and GSM cannot fix it (the setting lives on the device/app). The config dialog surfaces a **passive, non-blocking warning** beside the port's mode picker whenever the selected `select` reads a non-`Off`/`On` state, telling the user to take that device out of its automated mode in the AC Infinity app/entity. Detection is **card-side and reactive** — a value derived live from `hass.states[modeEntity].state`, so it fires on fresh selection _and_ on dialog reopen for a port left in an automated mode, and clears live once the mode changes. Applies to all four roles (`circulation`/`exhaust`/`humidifier`/`dehumidifier`). `unavailable`/`unknown` are treated as "not automated" (no warning), matching the backend `ACInfinityDriver.is_on()` rule. The device is named from the device-registry name (friendly-name fallback), and the message includes the current mode string. See the identical _Automated Mode Conflict_ term in the integration `CONTEXT.md`.

**Port Pre-fill**
The device-picker affordance on every [[AC Infinity Device]] editor (grow light tab + the four actuator roles): the user picks an `ac_infinity` _device_ (a port) and the card resolves the bundle's member entities from the frontend entity registry, matching by `device_id` + `platform === 'ac_infinity'` + `translation_key` + domain (`select`/`active_mode` → mode; `number`/`on_power` → speed/power; `time`/`schedule_mode_on_time`/`schedule_mode_off_time` → on/off time; `switch`/`sunrise_timer_enabled` + `number`/`sunrise_timer_minutes` → sunrise). Picking a device **overwrites all role fields**: resolved roles are filled, unresolved roles are _cleared_ (never left stale from another port) with an inline warning naming what wasn't found (disabled entities don't appear in `hass.entities`, so they resolve as missing). Pure UI sugar — the saved config remains the explicit entity bundle; resolution happens only at the moment of the pick, never at save time or runtime, and a mis-resolution degrades to the manual pickers. The picker is ephemeral (not part of the environment draft — no seeder involvement); on dialog reopen it displays the device derived live from the saved mode entity's `device_id`. Only devices exposing an `ac_infinity` `active_mode` select are listed (what makes a device a controllable port, vs. the controller parent device). See card ADR-0028; amends the "one picker rejected" verdict of integration ADR-0024.

**Duplicate Port Warning**
A passive, non-blocking warning (same conventions as [[Automated Mode Conflict]]) rendered when a port's mode entity appears in more than one role bundle within the growspace's environment draft — e.g. the same port configured as both exhaust fan and dehumidifier, where two GSM controllers would fight over one device. Draft-scoped: it does not detect the same port claimed by a _different growspace_.

**Fan VPD Stage**
The nine stage keys used exclusively by the [[Stage VPD Overrides Table]] and the backend's `FAN_VPD_STAGE_DEFAULTS`: `seedling`, `clone`, `mother`, `veg`, `flower_early`, `flower_mid`, `flower_late`, `dry`, `cure`. Distinct from `PlantStage` (the 7-value plant lifecycle enum used on `PlantEntity.stage`): `PlantStage` has a single `flower` value, whereas Fan VPD Stage splits flower into three sub-stages. Do not use `PlantStage` for VPD override keys — the string values don't match.

**VPD Optimal Targets** (formerly "VPD Optimal Overrides Table")
The VPD Targets tab of the config dialog, for editing per-stage VPD optimal windows. Has four values per stage: `day.low`, `day.high`, `night.low`, `night.high`. Works with `VpdOptimalOverrides` (`Record<string, { day: { low, high }, night: { low, high } }>`). Unoverridden stages display values from `VPD_OPTIMAL_STAGE_DEFAULTS` (mirroring the backend's primary `VPD_OPTIMAL_THRESHOLDS` ranges keyed through `_OVERRIDE_STAGE_MAP`). Rendered **inline in `config-dialog.ts`** (`_renderVpdTargetsSection`) as a per-[[Fan VPD Stage]] accordion that reuses the humidity tab's "Thresholds per Stage" `acc-*` styles: one collapsible card per stage with a stage-colour dot, a collapsed Day/Night range summary, and an expanded Day/Night column grid of `md3-number-input` fields, plus a "Reset all to defaults" button. The standalone `<vpd-optimal-overrides-table>` component that previously owned this UI was deleted in favour of the inline accordion. Sparse-merge/reset semantics are unchanged (only edited stages present; clearing a slot snaps it back to that stage's default). Distinct from [[Stage VPD Overrides Table]], which holds a single `{day, night}` target per stage for the fan controller.

**Stage VPD Overrides Table**
A sub-component (`<stage-vpd-overrides-table>`) rendered inside the [[Fan Controller Panel]] (circulation, VPD mode only) and the [[Exhaust Fan Controller Panel]] (always available — no mode gate) when `stage_vpd_enabled` is true. Displays one row per [[Fan VPD Stage]] (9 rows total), each with a Day and Night number input (min 0.1, max 3.0, step 0.01). Inputs are pre-populated from `stage_vpd_overrides` when an override exists, or from the local `FAN_VPD_STAGE_DEFAULTS` const otherwise. Every input change writes the full `{ day, night }` pair for that stage into the local overrides draft (sparse — only edited stages are present). Clearing an input snaps that slot back to the `FAN_VPD_STAGE_DEFAULTS` value for that stage while preserving the other slot's override. A "Reset all to defaults" button clears the entire overrides draft and re-renders from defaults; it does not persist until the user saves the dialog. Toggling Stage-Aware VPD off hides the table but preserves the draft — re-enabling it restores the edited state. Emits a single `overrides-change` custom event carrying the new sparse dict.

**Fan Entity Mode**
The display and graph scale behaviour for a fan chip, determined by the entity domain at runtime (not a static config flag). Three modes:

- **HA fan entity** (`fan.*` domain): chip shows `percentage` attribute as `"70%"` (or `"Off"` when state is `off`); graph Y-axis is 0–100, unit `%`.
- **Speed sensor** (numeric state, domain not `fan.*`): chip shows raw integer (e.g. `"5"`); graph Y-axis is 0–10, no unit suffix.
- **Binary fan** (switch / input_boolean / other non-numeric): chip shows `"On"` / `"Off"`; graph is binary 0/1.

Fan Entity Mode has **two facets**, derived differently and consumed by different sites:

- **Type facet** — id-domain-derivable (`fan.*` → ha-fan; `switch`/`input_boolean`/`binary_sensor` → binary; else → speed-sensor). Stable and availability-independent. The graph **Y-axis** depends only on this (it never reads entity state — it splits the configured `entityId`).
- **Reading facet** — state-derived (`on` / `percentage` / `value`), varies per history point. The **chip display** and the **per-point normalized graph value** depend on this.

**`classifyFanEntity`** _(device-state slice)_
The single classifier for both facets: `classifyFanEntity(entityId, entity) → FanReading`. It is the one place that inspects a fan entity; the three render sites are pure mappers over its output (`→ chip display string`, `→ axis scale`, `→ normalized value`) and never re-touch the entity. Lives in `slices/device-state/` (the domain owner of `_normalizeFanDevice`); `env-chart.ts` and `chart-utils.ts` import it (a `util → slice` direction already established by `chip-filter.ts`). Replaces the previous split where the full three-way classification lived only in `computeDeviceSnapshot` (chip) while `env-chart.ts` _approximated_ it with an ad-hoc `_resolveFanEntityDomain`/`_resolveFanScale` id-check (now deleted — the axis consumes `FanReading.kind`).

**`FanReading`**
The discriminated union `classifyFanEntity` returns: `{ kind: 'ha-fan'; available; on; percentage: number | null } | { kind: 'speed-sensor'; available; value } | { kind: 'binary'; available; on }`. `percentage` is raw/unrounded (`null` when an HA fan is on but reports no `percentage` attribute, so the chip mapper falls back to `"On"` and the graph value to `100`); the chip mapper rounds for display. `kind` is the **type facet** (always present, id-derived, type-stable); `available` + the payload are the **reading facet** (`available: false` when the entity is missing/unavailable). There is deliberately **no** `kind: 'unavailable'` variant — an unavailable fan still has a known type, which the axis needs, so unavailability is a flag on the reading, not a loss of kind. `FanReading` is the test surface for all fan-mode behaviour: classify once from `(entityId, state)`, assert the three trivial mappers against the union.

Detection (the type facet) keys off the entity domain; the reading facet reads `attributes.percentage` and the parsed state. See ADR-0008.

## Architecture

**Slice**
A vertical module keyed to a domain concept (Plant, Grid, Irrigation, Environment, Logbook, Strain, Camera, Subarea, AIInsight, GridInteraction, UI, Growspace, Genetics, Nutrient). A slice owns its nanostore atoms, its [[Mutator]]s, its zod schemas, and its hassCall sites. Cards import atoms (read) and mutators (write) from slices; they never reach into the HA `hass` object directly. Slices replace the older `store/{actions,atoms,dispatcher}` + `services/api/*API` split.

Small domains (≤3 mutators, no atoms of their own) are absorbed into a semantically related slice rather than given a standalone one. UI dialog placement does not determine domain ownership. Specifically: vision checkup operations live in the Camera slice; grow report operations live in the Growspace slice; history transport tests live in the existing `history-store` (see [[hassCall seam]]). See ADR-0005.

**Mutator**
An exported async function on a slice that wraps a single call to [[mutate]]. Example: `waterPlant(id, ml)` in the Plant slice. The mutator is the public write API of the slice; the [[Action]] it builds is private.

**Action**
The value passed to [[mutate]]: `{ type, payload, optimistic, inverse, apply }`. Slice provides what changes; the primitive owns when. Actions are not exported.

**`mutate` primitive**
Shared orchestrator that runs the action's optimistic update, calls `apply` (which goes through [[hassCall seam]]), records the `inverse` on the undo stack, and triggers sync. Replaces `undo-redo-manager.ts` + `sync-service.ts` as standalone services.

**Non-optimistic mutation**
A [[Mutator]] that does **not** go through [[mutate]] — a bare `callService`/`hassCall` on the [[hassCall seam]] with no optimistic update and no undo-stack entry. The deciding fork for _every_ slice write: _does this write have a single local atom to optimistically mutate, and is undo meaningful?_ If yes → `mutate()` with `optimistic`+`inverse` (e.g. the Growspace slice's `updateGrowspace`, which edits one device in `devices$` and can roll back). If no → non-optimistic (the Growspace slice's `addGrowspace`/`removeGrowspace`: a growspace is **collection-level**, bootstrap-fed across ~7 slices with no single atom to mutate, and Ctrl+Z-to-resurrect-a-growspace is undesirable — so the write fires through the seam and the next [[Hydration orchestrator]] pass reflects it). Recording this keeps callers from forcing a no-op `optimistic`/`inverse` pair onto collection CRUD just to fit the primitive.

**`showError` helper** _(UI slice)_
The shared error half of the retired `withAction` wrapper: a UI-slice toast helper carrying the WSError-code→friendly-message table (`coordinator_not_ready` → "Integration not loaded…", etc.) and the `toUserMessage` fallback. When the [[ActionDispatcher]]'s per-site orchestration moves inline (a `catch` does `showError(e, 'Failed to remove growspace')`), this preserves the one genuinely-shared bit of `withAction` without making the plain `showToast` secretly error-aware. The per-site success-toast + `closeDialog` glue is _not_ shared — it inlines at each call site (see the [[ActionDispatcher]] retirement).

**hassCall seam**
The single transport seam to Home Assistant: `hassCall(command, params, schema)`. Lives in `services/`. Replaces the per-domain `*API extends BaseAPI` classes. Every backend call in the codebase goes through this one function; the schema is the contract.

**Cross-slice mutation**
A mutator that affects more than one slice's atoms (e.g. transplant touches Plant + Grid; harvest touches Plant + Logbook). Lives in the slice that owns the primary write and updates sibling atoms via small exported setters on those slices. The mutate primitive does _not_ understand multi-slice atomicity — that's the slice author's responsibility. A sibling effect is not always an optimistic atom _setter_: when the backend derives the sibling change (e.g. a growspace watering that consumed nutrients decrements stock server-side), the cross-slice effect is a **backend-truth refetch** — the mutator awaits the sibling slice's fetch (`waterGrowspace` → Nutrient slice's `fetchNutrientInventory()`) inside `apply`. The refetch stays _in the mutator_ for locality (every watering caller gets correct inventory) — it is domain coupling, not the per-site UI orchestration that inlines at call sites. `waterGrowspace` is the one write step 3 must _add_ (modelled on the Plant slice's `waterPlant`: `mutate()` with no-op `optimistic`/`inverse`, used only for the undo-stack entry + commit toast); every other domain action is already a wrapper over an existing slice mutator and only needs repointing.

**Hydration orchestrator**
The app-global module (`services/hydrate.ts`) that turns one fetched growspace collection into populated slice atoms: `hydrate(collection, hassStates)` transforms the raw WS collection **once** (via the surviving `GrowspaceAdapter.transformGrowspace`) and calls every slice's **bootstrap setter** (`setDevices`, `setPlants`, `setEnvSnapshot`, `setIrrigationConfig`, `setTankLevels`, `setSubareaEnvSnapshot`, …). It is the single fan-out to ~7 slices and the **single writer** of the device list, so it lives in its own composer rather than inside any one slice — a [[Cross-slice mutation]] is for a primary write touching 1–2 siblings; a 7-slice fan-out folded into the Growspace slice would make it a hub. Distinct from [[mutate]] (which syncs _one_ optimistic write); this is the _read/bootstrap_ counterpart. Pure of Lit and of `hass` injection — its only inputs are the collection and a `hass.states` snapshot — so it is tested with a fake collection and no host. The bootstrap setters it calls are the seam every slice already documents as "called by SyncService"; the orchestrator replaces `sync-service.ts`'s `updateDevicesState` fan-out, the Growspace slice's self-contained `fetchGrowspaceData` (today it transforms and writes only `growspaceDevices$`), and the [[DataService]] read path they ran on. Subsuming both is also the moment to reconcile the two parallel device atoms — `growspaceDevices$` (Growspace slice) and `devices$` (Grid slice).
_Avoid_: putting the fan-out in the Growspace slice, or letting it read `hass` directly (it takes `hassStates` as an argument).

**Bootstrap controller**
A per-card Lit `ReactiveController` (`src/controllers/`) that owns the _per-card_ half of the old `SyncService`: the card config, the default-growspace auto-select (`_defaultApplied`), the watched-entity optimization set, and the loading flag. It fetches the whole collection once at bootstrap; after that, a new state object for a growspace's overview sensor (whose attributes are that growspace's payload) refetches just that growspace's payload into the cached collection, and any other watched-entity change re-hydrates the cache against `hass.states`. Either way it calls the [[Hydration orchestrator]]. Its in-flight guard queues rather than drops: `refresh()` settles only once a fetch that began after it has landed (ADR-0022, amended); everything after the first collection — the queue and a page-wide batcher through which every card asking in the same task shares one request — is a lazy LiveSync (`services/growspace-fetch.ts`). Peer to the other per-card controllers (`hass-subscription-controller`, `polling.controller`). The split is deliberate: app-global domain hydration lives in the orchestrator (testable without a host); per-card UI state lives here (tested by driving `hass` against a host). Replaces `SyncService`'s per-card responsibilities; `SyncService` and its [[DataService]] dependency are then deleted.

**DataService** _(legacy — being retired)_
The pre-slice facade (`services/data-service.ts`) that instantiated the six `*API extends BaseAPI` classes and is still the live read/bootstrap path for the old `store/*`, `sync-service`, and three UI files. It fails the deletion test — it is a per-card pass-through, not a seam: hass injection already centralizes in the [[hassCall seam]]'s `setHass()`, its cache lives one layer down in `GrowspaceAPI` (and ADR-0005 reassigns it to slice atoms), and it is instantiated per-card so it coordinates nothing. Its write methods are already duplicated by slice mutators; its reads either have slice homes or are the last gap to fill. End-state: deleted along with the `*API` classes and `base-api.ts`, replaced by the [[Hydration orchestrator]] + [[Bootstrap controller]] on the seam. Completes ADR-0001 for the read/bootstrap path.

**ActionDispatcher** _(legacy — being retired)_
The pre-slice _write_-path counterpart to [[DataService]] (`store/core/action-dispatcher.ts`, reached as `store.actions.*` from ~22 cards/dialogs/containers, ~199 call sites). It is a shallow module that **conflates two modules wearing one coat**: a _domain-write_ router and a _UI-reaction_ router. The domain half already migrated — the `*-actions.ts` files it delegates to are now thin wrappers over the slice [[Mutator]]s (`plant-actions.ts` imports 32 slice symbols, `environment-actions.ts` 15). What survives in the wrapper is **UI orchestration glued to the write** (`ctx.ui.*` ×75, `refreshData` ×31, `closeDialog` ×11). It fails the deletion test only because that glue has no home _in the dispatcher's shape_ — but the glue is **call-site-specific, not domain-specific** (proven by `environment.configure`'s two sites diverging: one closes the dialog and toasts, the other only `console.error`s). So the honest split is: **domain writes → slice Mutators; UI reactions → the UI slice + the calling container/dialog** (orchestration lives at the UI seam, never in a write layer). Of the ~199 `store.actions.*` calls, **96 (`.actions.ui.*`) are pure UI-state ops** that re-point to existing `slices/ui` setters with no orchestration question; the remaining ~103 domain calls move their per-site orchestration inline (preserving shared error messaging via the UI slice's [[`showError` helper]]). Every `*-actions.ts` is now a wrapper over an _existing_ slice [[Mutator]] — there is **no** unmigrated domain still needing a slice: `growspace-actions.ts` duplicates the Growspace slice's `addGrowspace`/`updateGrowspace`/`removeGrowspace` (repointing also _fixes_ legacy `updateGrowspace`'s optimistic-without-inverse rollback bug), and `device-actions.ts`'s `handleDeviceChange` is just `grid.setSelectedDevice` (a Tier-1 UI re-point, not a domain). End-state: `ActionDispatcher`, `ActionContext`, `withAction`, and `store/**/*-actions.ts` deleted; completes ADR-0001 for the write path (the [[DataService]] entry's counterpart). Retire low-risk-first: the 96 UI-leaf re-points, then repoint the growspace/device CRUD to the existing slice mutators, then repoint+inline-orchestrate the remaining already-delegating domains.

**Active growspace** _(per-card selection)_
Which growspace a card is currently showing/acting on. Selection is **per-card only**: `makePerCardGridSlice()` mints an isolated `$selectedDevice` atom that every [[GrowspaceDataStore]] owns (`store.grid.$selectedDevice`), written by `handleDeviceChange` → `setSelectedDevice` and by every [[Bootstrap controller]]. Per-card isolation is deliberate so carousel and standalone cards don't clobber each other's selection (same motivation as the page-global-UI-state fixes, #406/#407/#408). **Any code that resolves the active growspace reads the per-card atom (or an explicit `growspaceId` threaded through the dialog payload) — there is no module-global selection.** A page-global `selectedDeviceId$` atom + `gridSlice` facade used to coexist; after the [[ActionDispatcher]] retirement (#342–344) nothing wrote it, so every reader that still consulted it silently broke — the add-plant save ("No growspace selected"), the no-arg IPM open, and the crop-steering toggle. Those readers were repointed to the per-card atom (ADR-0027, #437/#440) and the dead global was then removed (#438). Historical note: the retirement-era bug was invisible because the dialog _rendered_ the right growspace (its `render()` always read the per-card atom) while the write path read the dead global.
_Avoid_: replacing it with a new per-domain "command" layer — that re-absorbs the per-site orchestration variation and reconstructs the dispatcher under a new name.

**Dialog self-fetch on open**
The rule that makes a dialog-open a _pure UI fact_: `openDialog({ type })` only sets [[the active-dialog atom]]; the dialog component fetches the data it needs itself (in `connectedCallback` / first render), the same lazy on-subscribe pattern the slices already use. Replaces the legacy `open*Dialog` helpers that glued a data fetch onto the open call (`openIPMDialog` → `fetchIPMPresets`, plus `openAddPlantDialog`, `openStrainRecommendationDialog`, `openNutrientPresetsDialog` — 4 of 18 `open*` helpers). The point is to _remove_ the UI-op⊕domain-fetch conflation rather than relocate it: a self-fetching dialog is also self-sufficient to test (mount it, assert it fetches), and every site that opens it stays a one-line UI call.

**Dialog Portal Identity**
Which dialog-host portal a dialog belongs to, carried as `portalId` in its open payload. One page-global `activeDialog$` feeds every portal, and a card mounts one per `growspace-manager-card` / `growspace-grid-card`, so a dialog that names no portal renders in all of them — two carousel cards stacked two irrigation dialogs (#913). The opener captures the opening card's `store.instanceId`: a store is created once per card and handed to both its subtree and its portal, so the store instance *is* the portal identity. ADR-0055, the same bind-at-open-time rule [[Active growspace]] follows for the target growspace (ADR-0027). **Fails open twice over** — a payload naming no portal, or naming one that is not mounted, renders everywhere — because several cards provide the store context without mounting a portal of their own (analytics, subarea, tank, logbook, AI-insight) and a dialog that opens nowhere is worse than one that opens twice. `slices/ui/dialog-portals.ts` holds the mounted-portal registry, which is reactive because portals mount lazily on the first dialog open. Adoption is per dialog: only the irrigation dialog names its portal today. **Not** the device-ownership test beside it in the host, which suppresses a portal whose `devices` lacks the payload's growspace — that one cannot separate two portals, because `makePerCardGridSlice` computes `devices` from the page-global `devices$`.
_Avoid_: "multi-instance portal guard" for the device-ownership test — that name is what hid #913.

**GridInteraction slice**
Owns the [[Store-Driven Interaction]] state machine for Plant Grid Cells as a discriminated-union atom: `idle | selected | confirming-water | transplanting`. Peer to Plant and Grid slices, not a subset of either. Cards subscribe to it for selection highlighting and confirmation UI.

**Tab ViewModel**
The deep module behind a decomposed dialog tab: a pure factory `createXTabViewModel($sm, …deps the tab actually reads) → ReadableAtom<XTabViewModel>` that `computed`s a tab's entire render input — derived values, labels, validation flags, disabled/visible state, and the tab's projected interaction/draft sub-state — into one atom. `$sm` (the [[DialogStateMachine]] atom) is the one mandatory input: every dumb [[Tab Component]] needs its draft/edit sub-state projected in, so the factory always folds `$sm` and exposes e.g. `editing: { index, draft } | null` rather than handing the component a raw `$sm`. The remaining deps — the [[Dialog Capabilities atom]] and/or specific slice atoms — are **opt-in per tab, included only when that tab reads them** (an unused `$caps` parameter is a false dependency). E.g. the read-only overview tab folds no draft, and the tanks tab takes `($sm, $tankLevels, …)` with no `$caps`. One factory per tab; each subscribes only to the atoms its tab needs (e.g. the Tanks tab VM does not re-derive when the Steering draft changes). The interface is the `XTabViewModel` shape; the derivation is the implementation. This is where the leverage of dialog decomposition concentrates — not in the [[Tab Component]] that renders it. Modelled on the proven `features/plants` ViewModel factory (`createStablePlantOverviewViewModel`). The Irrigation Dialog is the first dialog decomposed this way (`features/irrigation/viewmodels/`); reference adapters land overview-tab first (read-only, proves derivation) then tanks-tab (first draft tab, proves the intent→SM→effect loop).

**Tab Component**
A dumb presentational custom element (`<irrigation-steering-tab>`) for one decomposed dialog tab: `@property .vm: XTabViewModel` in, [[Tab Intent]]s out, **no `@state()` of its own**. All draft and interaction state lives in the [[DialogStateMachine]] (b1), so a Tab Component owns nothing — the [[Dialog Shell]] may lazily render only the active tab and unmounting on tab-switch loses no draft. Its test surface is exactly `{ vm-in, named-intents-out }`: mount with a hand-built VM, assert it emits the right intent on a gesture — no SM, no host, no slices. Distinct from `features/plants` presentational components, which _do_ hold local `@state()`; that local-state pattern is deliberately **not** propagated into decomposed dialogs.

**Tab Intent**
A semantic UI-intent `CustomEvent` a [[Tab Component]] emits (e.g. `edit-tank-requested`, `cancel-edit`), describing _what the user did_, not _what the SM should do_. The [[Dialog Shell]] owns the translation table from Tab Intent → [[DialogStateMachine]] event. Keeps the SM event vocabulary out of the nine Tab Components, so a tab's contract is a small, SM-ignorant event set (chosen over passing a `dispatch` fn down, which would leak the SM event union into every tab).

**Dialog Shell**
The host container of a decomposed dialog (`features/irrigation/containers/irrigation-dialog.container.ts`), reduced to wiring: it owns the [[DialogStateMachine]] atom, the [[MutationRunController]], the [[Dialog Capabilities atom]], the shell ViewModel (nav rail / rail-group visibility / footer / active tab / toast), translates each [[Tab Intent]] into an SM event, and renders the active [[Tab Component]] with its [[Tab ViewModel]]. During migration it renders extracted tabs (`<irrigation-x-tab .vm=…>`) alongside still-inline `_renderXTab()` methods, so decomposition proceeds strictly tab-by-tab with both forms coexisting.

**Dialog Frame**
The chrome every dialog renders inside: Home Assistant's `ha-dialog` surface wrapped with the card's glass container and standard header — icon, heading, subtitle, a `header-extra` slot, the close button — and one content slot below it. `gs-dialog` is the only Dialog Frame, and there is meant to be exactly one: it owns nothing about a dialog's content, tabs, drafts or saving — a tabbed dialog places a [[Tab Strip]] in the content slot itself — and inherits scrim, stacking, Escape and focus handling from `ha-dialog` rather than reimplementing them. A decomposed dialog's [[Dialog Shell]] *renders* a Dialog Frame; the two are different layers.
_Avoid_: shell, dialog shell, base dialog, dialog layout — for this meaning; "shell" belongs to [[Dialog Shell]].

**Tab Strip**
The horizontal `tablist` — `gs-tab-strip` — a tabbed dialog places at the top of its [[Dialog Frame]]'s content slot: one Tab stop (roving tabindex), ←/→ with Home/End, and automatic activation — moving to a tab selects it. It owns the tabs and nothing below them: whether the panels render only while active or, like Tissue Culture's surfaces (ADR-0055), stay mounted is the dialog's business. Not a **nav rail** — the vertical, grouped navigation of the config and irrigation dialogs — and not a **view switch**, the segmented control that swaps one view for another (the snapshots dialog's Captures / Vision Checkup, the genetics tree's mode toggle). The Dialog Frame never renders one itself (ADR-0060).
_Avoid_: tab bar, tabs header.

**Dialog Capabilities atom**
A single shared `computed` atom holding a dialog's cross-tab derived state — visibility gates (e.g. the Crop-Steering rail group's `(hasSoilMoisture || hasStrategy) && hasPump`, ADR-0016), server-authoritative capability flags (`volume_mode_capable`, ADR-0017), and cross-tab labels (Sizing-Mode relabelling the Steering tab's shot fields). It is a peer input to both the [[Dialog Shell]]'s shell VM and every [[Tab ViewModel]] — **never** re-derived per tab. This is the seam that lets per-tab ViewModels exist without re-fragmenting the cross-tab coupling ADR-0016/0017 deliberately consolidated.

**Config Dialog decomposition (planned — ADR-0019 extended)**
The Config Dialog (`dialogs/config-dialog.ts`, ~3,959 lines, 13 tabs) is the next dialog to decompose into [[Tab ViewModel]]s + [[Tab Component]]s following the Irrigation Dialog's pattern. Its [[DialogStateMachine]] half already exists (`dialogs/config-dialog-sm.ts` extends `DialogStateMachine<ConfigTabId, ConfigTabStates>`); what is missing is the per-tab `createXTabViewModel($sm, …deps)` factories, the dumb `<config-x-tab>` components, and the reduced [[Config Dialog Shell]]. The one structural difference from the Irrigation Dialog is the [[Shared Environment Draft]]: six of the thirteen tabs (`sensors`, `climate`, `humidity`, `irrigation`, `vision`, `vpd_targets`) do **not** own independent sub-state — they all project and mutate one `environment` draft state. Per ADR-0019 this is still **one factory per tab** (each `computed`s its own slice of the shared draft + its own derived values), **not** a merged "environment mega-VM". Decomposition order lands an _independent-draft_ tab first — **Notifications** (its own `NotificationsDraft` / `SAVE_NOTIFICATIONS` / `isNotificationsDirty`), the true analog of irrigation's Tanks tab — to prove the gesture→intent→effect loop _before_ taking on the env-save knot; then a single env tab (Sensors) to prove shared-draft projection, then Climate to prove the conditional second service call. The tab-switch dirty guard (`requestTabSwitch` / `discardAndSwitch` / `isActiveTabDirty`) is [[Config Dialog Shell]] wiring, not per-tab state.

**Config Dialog Shell**
The Config Dialog's [[Dialog Shell]] owns the Config Dialog state, navigation, dirty guard, and Save gestures. Environment saves submit the [[Shared Environment Draft]] state for an [[Environment Write Plan]]; the Shell does not compose Home Assistant action payloads.

**Entity Field** _(decided — ADR-0034, not yet built)_
Any config-dialog field whose value is one or more Home Assistant entity IDs — single-valued (a
growspace's overview entity) or multi-valued (its temperature sensors). Today every one is a raw text
input over a `<datalist>` of entity IDs. Each is to _become_ the corresponding Home Assistant picker —
`ha-entity-picker` single-valued, `ha-entities-picker` multi-valued — so the grower reads friendly
names, icons and area context rather than entity IDs, and cannot commit a value that names no entity.
The picker is the field, not an affordance bolted onto one; the #541 chip list is retired from the
primary path and survives only as the fallback. An Entity Field owns forcing the picker's chunk to
register (a card-editor `getConfigElement()` round trip) and falls back to the whole datalist chip
control if it never arrives. Candidate entities come from `entityOptions(domains, deviceClass)`,
passed as `entityFilter`, never from the picker's own domain filtering, so the picker and the
fallback cannot disagree about what is eligible.

**Unresolved Entity Reference** _(decided — ADR-0034, not yet built)_
A saved entity ID that no longer names a live entity — renamed, removed, or belonging to an
integration that is currently unavailable. An [[Entity Field]] is to display these flagged but **never
drop them**: only the grower removes a reference. Silently discarding one on save would lose
configuration the grower never touched. [[AC Infinity Device]] pickers already follow this rule by
keeping an already-saved entity in their option list even when it no longer matches the platform
filter. Home Assistant's picker handles this natively: a row whose value resolves to nothing renders
_"Unknown entity selected"_ rather than a blank box, and the value passes through every mutation
untouched, so the grower removes it deliberately — by clearing its row — or not at all.

**Shared Environment Draft**
The single `EnvironmentDraftState` on `ConfigDialogSM` holds complete values, a [[Dirty Write Set]], and the seeded baseline used to detect divergence for discard. `features/config/environment-draft.ts` owns defaults, canonical device seeding, edits, atomic groups, reseeding, and transport-neutral plans. The env-group tabs remain independent [[Tab ViewModel]] projections of its values. An open dialog seeds once so background refresh cannot clobber edits. ADR-0061 records this seam.

**Ephemeral expander state stays Shell-`@state`** _(carve-out, ADR-0019)_
Pure expand/collapse/accordion view state — the Climate tab's Temperature-Override and Critical-Temperature expanders (`_fanTempOverrideExpanded` / `_exhaustCriticalTempExpanded`), the Humidity tab's per-stage accordion (`_openHumidityStageId`), and the VPD-targets tab's per-stage accordion (`_openVpdStageId`) — lives as **[[Config Dialog Shell]] `@state`**, _not_ in the SM. The dumb [[Tab Component]] emits a toggle [[Tab Intent]] (`toggle-fan-temp-override`, `toggle-exhaust-critical-temp`, `toggle-stage`); the Shell flips its own `@state` and the flag is projected into the [[Tab ViewModel]]. This satisfies the no-`@state` component contract while keeping ephemeral view fluff out of the persistent SM. The ADR-0019 "draft/edit state → SM" rule targets _draft_ state (the inline-edit-after-CANCEL bug class); expanders have no draft semantics, so they are deliberately exempt. Both accordion tabs (Humidity #360, VPD Targets #363) followed this carve-out, each moving its read logic + stage list to the VM (`readThreshold`, `getVpdOptimal`) and forwarding `{ key, …, value }` edit intents the Shell merges against the live draft.

The Humidity tab adds two related patterns: (1) the two control-enable toggles are ordinary [[Shared Environment Draft]] fields and also fire an immediate `setHumidifierControl` / `setDehumidifierControl` backend service — so the component emits a `set-humidifier-control` / `set-dehumidifier-control` intent and the draft transition updates values and returns immediate command intent, which the Shell executes through the existing mutator. (2) Per-stage threshold edits forward `{ stage, cycle, point, value }` (the `stage` being the `DehumidifierStage`/`HumidifierStage` enum _value_ Record key the VM supplies, distinct from the display `id`); the Shell merges against the live draft via the retained `_updateThreshold` / `_updateHumidifierThreshold`. The threshold-read logic + stage list + defaults moved to `humidity-tab.viewmodel.ts` (exported `readThreshold`), so the read is pure and unit-tested at its new home.

**Climate fan/exhaust config edits — Shell merges against the live draft**
The Climate [[Tab Component]] (`<config-climate-tab>`) forwards a _partial_ fan/exhaust edit via `fan-config-changed` / `exhaust-config-changed` intents; the [[Config Dialog Shell]] merges it against `this._sm.environment.values.circulationFanConfig` (resp. `exhaustFanConfig`) and dispatches `UPDATE_ENV_DRAFT`. This (rather than the component merging against its own `.vm` prop and emitting the whole config) is what makes synchronous multi-field edits accumulate: the Shell reads the live, just-updated draft on each merge, whereas the component's `.vm` prop only refreshes on the next async render. The component still never reads the SM — it forwards a field partial; the merge-against-live-draft is the Shell's.

**Config Tanks tab — a hybrid (env-draft list + own sub-state)** _(`<config-tanks-tab>`, #364)_
The Config Dialog's Tanks tab is the first **independent-draft** tab decomposed, but it is really a _hybrid_: the tank **list** lives in `environment.values.irrigationTanks` (so the tab rides the [[Environment Change]] like the env-cluster tabs — add/delete dispatch `UPDATE_ENV_DRAFT`), while the inline add/edit **draft** is its own `tabs.tanks.sub` SM sub-state (`idle | adding | editing`, like the Notifications tab). The [[Tab ViewModel]] projects both — formatted list rows from the env draft, the open editor from the sub-state. The dumb component emits `add-/edit-/delete-tank-requested`, `tank-draft-changed`, `cancel-tank`, `save-tank-requested`; the Shell keeps `_openAddTank` / `_editTank` / `_deleteTank` / `_saveTank` / `_cancelTank` (which dispatch the `BEGIN_ADD_TANK` / `BEGIN_EDIT_TANK` / `COMMIT_TANK` SM events) as the intent handlers. **Not** the Irrigation _dialog_'s `<irrigation-tanks-tab>`, which edits live [[Tank Levels]] through the Irrigation slice — this one edits [[Tank Config]] in the config dialog's env draft (see [[Tank Config vs Tank Levels]]).

**Environment Write Plan** _(ADR-0061)_
An ordered, transport-neutral command sequence planned from the [[Shared Environment Draft]]. It always routes to one growspace, carries only dirty buffered fields, and appends a dedicated Exhaust Fan command only when that configuration was edited. The command adapter maps values to Home Assistant wire keys and executes in order; the Dialog Host refreshes and presents success only after execution completes. Separate draft plans drive the Vision Save and immediate humidity controls.

**Environment Change** _(superseded by ADR-0061)_
ADR-0047's former end-to-end request interface combined draft policy, wire mapping, command execution, and refresh. Its remaining command adapter translates an [[Environment Write Plan]] or a narrow [[Tank Config Change]]; draft lifecycle and write selection now belong to the draft module.

**Environment Save Composer** _(superseded)_
The earlier pure function that composed `configure-environment-submit` event details. Its policy is now part of [[Shared Environment Draft]] planning.

**Dirty Write Set** _(ADR-0032; ADR-0061)_
The set of top-level [[Shared Environment Draft]] keys the grower edited. It lives in the draft state beside complete values. Presence records intent independently of truthiness and seeded-value divergence, so `null`, `''`, `[]`, and `{}` can clear while untouched seeded values stay out of a write plan. Editing back may leave write intent while the discard guard reports no divergence. Reseeding after success clears the set; failure retains it for retry. The draft module classifies every field at compile time as routing, buffered, dedicated, immediate, or part of an atomic group.

**Atomic Dirty Group** _(accepted ADR-0032; implementation #519)_
A set of interdependent draft keys that becomes dirty and persists as one unit. `soilMoistureMin` plus `soilMoistureMax` is the first group: editing or clearing either marks both, and Save emits a valid numeric pair or two `null` values, never one bound. A dirty incomplete or invalid pair blocks Save.

## Irrigation

**Irrigation config ownership (migration in progress)**
The [[Irrigation slice]] (`irrigationConfigs$`) is the intended owner of a growspace's `IrrigationConfig` read-model, mirroring how it already owns tank levels. `irrigationConfigs$` is bootstrap-fed from `sync-service` and its mutators are the canonical write path. `GrowspaceDevice.irrigationConfig` is the _legacy_ read-model being retired — it is not a fresh field. The two are kept consistent on optimistic writes by a [[Cross-slice mutation]]: the irrigation mutators patch `irrigationConfigs$` and also call the Grid slice's `patchDeviceIrrigationConfig` setter, so the ~14 remaining `device.irrigationConfig` readers (header chip, crop-steering model, 3D equipment renderer) stay correct until they migrate to `irrigationConfigs$`. Once all readers move, drop the bridge and remove `irrigationConfig` from `GrowspaceDevice`. This completes ADR-0001 for the irrigation domain (supersedes the old `store/growspace/irrigation-actions.ts` → `OptimisticManager` → `DataService` path).

**Irrigation Command** _(accepted ADR-0054; implementation card#817)_
One requested change to a growspace's irrigation **configuration** — its settings or its strategy — expressed as the named mutator a caller actually means (`saveIrrigationSettings`, `updateIrrigationStrategy`, `toggleIrrigationMode`, `setProgramAutoAdvance`, `setSteeringPhase`, `applySteeringMode`) and compiled by one internal module (`slices/irrigation/irrigation-command.ts`). The module owns [[Irrigation Field Ownership]], the omission and clearing rules, the wire payload, strict outbound validation, the optimistic projection onto both the [[Irrigation slice]]'s read model and `GrowspaceDevice`, and the inverse that restores both. Its command union is deliberately not exported. Schedule collections, per-stage EC target ranges, Drain Monitoring, drain readings, manual cycles, analytics, the [[Recipe Stamp]] and [[Irrigation Program]] stamps, and hydration are outside it. The backend counterpart is growspace_manager's Irrigation Change seam (its ADR-0046), which draws the same boundary.

**Irrigation Field Ownership** _(accepted ADR-0054)_
The total classification of every `IrrigationStrategy` field and every settings field an [[Irrigation Command]] may carry: a **wire** field with its snake-case action key and its clearing rule, the nested Substrate Profile that **expands** onto the action's two flat keys, or a field another operation owns — **observed** by the backend (the detected lights-on time) or written by a **stamp** (the declared Steering Mode, the [[Recipe Stamp]], the [[Irrigation Program]] binding). Totality is enforced by the type checker, so a new strategy field without a classification is a compile error rather than a value dropped in silence. Non-writing owners are dropped rather than refused, because the Steering tab's draft is seeded from the whole strategy and legitimately carries them — and dropping is what keeps a strategy save from blanking a stamped mode locally.

**Irrigation clearing rules** _(accepted ADR-0054)_
`undefined` omits a field and leaves the growspace's stored value alone. `null` clears, but only where the Home Assistant action defines a clear: `soilTriggerPercent`, `dailyVolumeCapLiters`, `maxCyclesPerDay` and `haltOnRunoffEcThreshold` on settings, `poreEcTargetMin` and `poreEcTargetMax` on strategy. A null pump entity is the one asymmetry — "no pump" in the domain, the empty string on the wire, which is what the action has always read that way. Every other null is refused by name before anything is projected or sent, because the backend seam refuses a field it does not own by name and forwarding the null would turn that into a service trace naming a wire key no control is labelled with.

**Tank Config vs Tank Levels**
Two facets carried by a single `IrrigationTank` object, not two types. **Tank Config** is the user-editable identity of a tank — `sensorEntity`, `name`, `warningLevel`, `volumeLiters`, `staleAfterMinutes`; **Tank Levels** is live backend-derived telemetry and never belongs to a write. Every Tank Config write restates the whole item and the backend rebuilds it from what was sent, so a Tank Config field the card cannot read is reset by any edit; that is why `staleAfterMinutes` (the tank's staleness window, ADR-0050, `0` = never stale) is read back and sent whenever it is known.

**Tank Config Change**
An [[Environment Change]] that replaces the complete Tank Config collection while excluding Tank Levels. It is the narrow write intent used by the Irrigation Dialog when it does not own a [[Shared Environment Draft]].

**Custom Graph Routing**
The general rule, of which [[Tank Water Chart]] and [[Crop Steering Day Chart]] are the two known instances: certain `MetricKey`s always render a dedicated chart component in place of the generic [[Env Graph]] when their chip/hero item is clicked, rather than the standard sensor-history view. The routing check lives at the render site (e.g. `_renderItem` keyed on `item.metrics[0]`, or the hero's click handler keyed on the chip's `MetricKey`) and swaps in the dedicated component instead of `<growspace-env-chart>`. New cases should follow this same shape: a standalone chart component + a `MetricKey`-keyed routing check, not a one-off conditional buried in the generic Env Graph.

**Aggregate Water Use**
The backend's single canonical per-growspace water-use figure for the calendar day (liters since local midnight), surfaced as `water_usage.liters_today` → `waterUsage.litersToday` in the growspace payload. Per ADR-0017 (`growspace_manager`) it is **additive**: manual watering **+** the chosen measurement source — tank-derived inference in [[Tank-Derived Water Mode]], pump-cycle estimate otherwise (the two measurement sources are mutually exclusive, never summed). The card treats this as an opaque, authoritative total: it displays the figure verbatim and never re-derives a tank-only number client-side (see the adapter passthrough in `growspace-adapter.spec.ts`).

**Today's Usage** (a.k.a. **Liters Today KPI**)
The **pump-only** KPI block at the top of the Water Analytics tab (`irrigation-water-analytics-tab.ts`, `_renderTodaysUsage`): "Liters today", "Per plant / day", "Water efficiency", "Avg runoff". The whole section is gated on `vm.hasPump` — a grower with no irrigation/drain _pump entity_ never sees it. "Liters today" itself is the live `waterUsage.litersToday`, i.e. the [[Aggregate Water Use]] figure, which per `growspace_manager`'s ADR-0017 folds in manual watering on top of the measurement source; "Per plant / day" is the backend's cycle-average `liters_per_plant_per_day` (`figures.cycle / plantCount / daysSinceCycleStart`, **not** a today figure). Despite the legacy "Tank-Derived Water Chip" name this is **not** a secondary-header [[Chip]] — no `MetricKey.WATER` chip is built in the header-metrics slice.

**Accepted tradeoff (gate narrowed to `hasPump` only):** earlier the section was gated `hasPump || hasTank` so a gravity-fed grower could see the additive `litersToday`. That was reversed: for a [[Tank-Derived Water Mode|tank-only]] grower the whole block is now hidden and their water headline is the Tank-Derived card's "Consumed today" (see [[Tank-Derived Water Usage]]). Consequence, knowingly accepted: a tank-only grower loses the _additive_ figure (so manual watering done from a separate source is no longer surfaced anywhere) and the manual-log "Avg runoff" number. `hasPump` (a pump entity is configured) is independent of [[Tank-Derived Water Mode]] (tanks present, no flow/drain sensors); a pump+tank grower sees both this block (pump per-plant) and the Tank-Derived block (tank per-plant) — they measure different things. Separately, `MetricKey.WATER` routes to a [[Tank Water Chart]] (`growspace-analytics-ui.ts`), which fetches its own bucketed history and does not read `litersToday`.

**Tank-Derived Water Usage**
The KPI block shown for a grower with tank sensors + history (`_renderTankDerivedUsage`, gated on `hasTankSensors && hasTankHistory`): "Consumed today", "Last 7 days", "Avg per day", and **"Per plant / day"**. The per-plant figure is **card-derived, not from the backend** — `tankAvgPerDay / device.plants.length` (renders "—" when either is 0), deliberately mirroring the displayed "Avg per day" ÷ plant count so the two rows reconcile by eye, and matching the cycle-average basis of the pump per-plant figure in [[Today's Usage]] rather than a noisy partial-day "today" number. Plant count uses the same population as the backend (`get_growspace_plants` = `len(plants)`), so no backend change is needed (card-only, respects the API→store→atom→card layering).

**Tank-Derived Water Mode**
The client-inferred condition under which a growspace's water is measured from tank-level deltas rather than a meter: `irrigationTanks.length > 0` AND the growspace is not fully metered (a supply [[Flow Meter]], or one on every zone, outranks the tank: growspace_manager ADR-0064 item 3) AND no `drain_volume_sensors`. It gates the [[Tank Water Chart]] history aggregation and selects tank-derived inference as the measurement source in [[Aggregate Water Use]]. Note (`growspace_manager`'s ADR-0017): being in this mode no longer means the reported `litersToday` is tank-derived _only_ — manual watering is always added on top, so a grower hand-watering from a separate source is counted in addition to the tank-level drop.

**Tank Water Chart** (`tank-water-chart`)
A separate chart component rendered in place of [[Env Graph]] when `MetricKey.WATER` is the active metric and the growspace is in [[Tank-Derived Water Mode]]. Fetches pre-bucketed consumption data from the backend via `growspace_manager/get_tank_water_history` (aggregated across all qualifying tanks). Supports the same 1h / 6h / 24h / 7d range selector as the standard [[Env Graph]]. Renders as a bar/area chart of liters consumed per time bucket. Routing ([[Custom Graph Routing]]): `_renderItem` in `growspace-analytics-ui.ts` checks `item.metrics[0] === MetricKey.WATER` and renders `<tank-water-chart>` instead of `<growspace-env-chart>`.

**`growspace_manager/get_tank_water_history`**
New WebSocket command that returns pre-bucketed consumption data for all qualifying tanks of a growspace, aggregated into a single series. Accepts `growspace_id` and `range` (`'1h' | '6h' | '24h' | '7d'`). For 1h/6h/24h returns 15-minute buckets (sliced from `TankWaterTracker.get_history_24h()`); for 7d returns hourly buckets from `TankWaterTracker.get_history_7d()`. Aggregates across all tanks whose `volume_liters` is configured and no flow/drain sensors are set (same predicate as [[Tank-Derived Water Mode]]).

**Irrigation Method**
The growspace's irrigation _hardware_ shape, distinct from [[Irrigation Mode]] (which is the delivery _behaviour_: Manual Schedule vs Crop Steering). Derived client-side on the shared [[Dialog Capabilities]] atom (`dialog-capabilities.ts`) as `irrigationMethod: 'pump' | 'tank' | 'none'` — `'pump'` when a pump/drain entity is configured, else `'tank'` when at least one [[irrigation tank|Tank]] exists (a gravity-fed or manual drip setup, overlaps [[Tank-Derived Water Mode]]), else `'none'`. The Irrigation Dialog uses it to **recognise tank-based growers as configured** rather than nagging them to add a pump: in `'tank'` mode the [[Dialog Shell|dialog]]'s setup hints show a positive "Tank-based irrigation detected" acknowledgement and suppress the pump-centric Schedules/Crop-Steering nags, the Config tab's **Pump Configuration** section is relabelled as optional ("Irrigation Pump (optional)" + a tank-based note) so the two `None` selects don't read as missing requirements, and the [[Liters Today KPI]] surfaces (gated on `hasPump || hasTank`). A `'tank'` method has **no actuator**, so crop-steering _actuation_ and the Schedules/Run-Now/Behaviour panels stay gated on `hasPump` (ADR-0016) — the pump is framed as the path to _enabling_ those, not a missing requirement. (Scope note: read-only crop-steering diagnostics remain pump-gated for now; surfacing them for pumpless tank+soil-moisture setups would need an ADR-0016 amendment.)

**Irrigation Mode**
The two mutually exclusive ways a growspace can receive water. Switched via a toggle in the Schedules tab of the Irrigation Dialog, saved immediately on toggle. Distinct from [[Irrigation Method]] (the hardware shape: pump vs tank).

**Manual Schedule**
User-defined list of timed irrigation and drain events (`irrigationTimes`, `drainTimes`). Each entry has a time-of-day and a duration in seconds. Editable in the Schedules tab when Irrigation Mode is Manual.

**Crop Steering (VWC)**
Automated irrigation mode driven by volumetric water content (VWC) targets rather than a fixed schedule. When active, the backend fires shots dynamically based on soil moisture readings and phase logic; the frontend shows a read-only Phase Window bar instead of the editable schedule.

**Phase Windows** (P0 / P1 / P2 / P3)
The four daily phases that structure a Crop Steering day, all derived from the growspace's `IrrigationStrategy` settings:

- P0 — Activation: the hold after lights-on, lasting `p0DurationMinutes`. **No shots fire in it** — the substrate is left to dry back and the first shot lands at its end (`SteeringPhaseMachine` returns P0 with no shot request; `computeCropSteeringCycle` puts the first shot at `lightsOn + p0DurationMinutes`)
- P1 — Ramp-up: shots fire until substrate reaches the **Saturation Target** (`targetVwcPercent`)
- P2 — Maintenance: shots fire when VWC drops below the **P2 trigger threshold** — either the **P2 Direct Trigger** (`soilTriggerPercent`) if set, or `targetVwcPercent − maintenanceDrybackPercent` (the **Maintenance Dryback**) otherwise
- P3 — Dry-back: no irrigation; nominally starts `p2StopBeforeLightsOffMinutes` before lights-off (**Scheduled P3 Boundary**), but may start earlier when **Auto-Advance P2→P3** fires (**Actual P3 Boundary**). The authoritative start time is `phase_changed_at` on `IrrigationConfig`; fall back to the scheduled boundary when absent.

Three of the four boundaries are clock-driven and derive from the strategy alone. The **P1→P2 boundary** is not: the backend flips the moment measured VWC reaches the Saturation Target, and — unlike the P3 transition — never stamps that moment anywhere (`phase_changed_at` is written for `"p3"` only, and `active_steering_phase` collapses P0 into `"p1"`, so it cannot distinguish the two either). The card therefore re-derives it from the same measurement the backend watched: `findSaturationCrossing` / `resolveSaturationCrossing` in `crop-steering-model.ts` return the minute-of-day of the first VWC reading at or above the target inside the shot window, and `computePhases` takes it as `saturationReachedAt`. With no crossing — no history, or the target not reached yet — P1 owns the whole shot window and P2 is a zero-width window: nothing has been observed reaching the target, so P2 has not begun. Views keep its legend chip and skip drawing it.

Under [[Skip P2]] the P1→P2 boundary becomes the P1→P3 one and P2 is zero-width for a different reason.

**Skip P2** (`skipP2AfterP1`)
The `IrrigationStrategy` opt-in (default off) that sends a completed P1 straight to P3, so P2 never runs — the card's half of the backend rule of the same name. `computePhases` reads it: P3 starts where P1 completed and P2 comes back zero-width with `skipped: true` and the target `Skipped`, and `computeCropSteeringCycle` takes the same `saturationReachedAt` so the shot window closes there rather than at the P2 Stop Buffer. With no measured crossing there is no completion to move P3 to, and the projected day is drawn exactly as it would be without the option — the honest picture, the card having nothing yet to say about when P1 ends.

The distinction the UI has to carry is **bypassed, not cleared**: the P2 setpoints are still stored and still shown, so the Steering tab renders them disabled and dimmed with the reason, and the [[Crop Steering Day Chart]]'s legend keeps the P2 chip struck through instead of dropping it. A phase that vanished would read as one that was never configured. It is a steering-**draft** field, unlike the phase-trigger toggles it sits beside in Phase Triggers (which write the config draft), because the projected day has to follow the toggle before anything is saved (`strategyOverride`, growspace_manager_workspace#130).

**Projected Shot Window** (`projected_shot_window`)
The crop-steering counterpart to the manual-mode `next_scheduled_cycle` value, surfaced as "Next" in the Irrigation Dialog's `.dlg-footer`. Where manual mode shows a single point-in-time read off a configured schedule, Crop Steering has no fixed schedule to read — so this is a `{ start, end }` range (e.g. "Next 14:15–14:50") representing the backend's best estimate of when the next shot will fire. Bounded by operational guardrails rather than statistical confidence intervals, with phase-specific anchors for both ends of the range:

- **Earliest**: `now + shotIntervalMinutes` cooldown in P0/P1/P2 (or tomorrow's window start, whichever is later, when close to day's end); tomorrow's P0/P1 start when currently in P3
- **Latest**: end of the _current_ phase's relevant boundary — P0 end for P0, the (single, shared) P2-stop time for both P1 and P2, and tomorrow's P2-stop when currently in P3

This produces a meaningful, verifiable-against-the-chart range from day one — no sensor-history training period required — and leaves room for a future VWC-depletion-rate model to narrow the range within these same bounds. When the current phase is P3 (Dry-back, no shots fire), the whole window rolls forward to anchor on tomorrow's P0/P1/P2 windows rather than collapsing to "now". Named "projected" — not "scheduled" — deliberately: it signals an estimate bounded by guardrails, not a guarantee read off a configured schedule, echoing the "live + projected" hedging language already established by the [[Crop Steering Day Chart]] (see its note on history vs. projection).

**Crop Steering Day Chart** (`.cs-model`, titled "Substrate model · live + projected")
A standalone component (e.g. `<crop-steering-day-chart>`, extracted from its original embedded home in `irrigation-dialog.ts` so it can be shared) rendered in two places: the **Crop Steering Schedule** panel of the Schedules tab (Irrigation Dialog), and — in place of the standard [[Env Graph]] — when the promoted [[Steering Phase Chip]] is clicked from the hero. One component, one source of truth for both contexts; mirrors the [[Tank Water Chart]] extraction pattern. The chart resolves the [[Irrigation Strategy]] it draws itself, from its optional `strategyOverride` property when a host sets one and from `device.irrigationStrategy` otherwise. The Irrigation Dialog passes its unsaved steering draft, so the panel is a live preview of settings the grower has changed but not yet saved; the chip's inline graph sets nothing and draws what is running.

The component has two windowing modes, switched by its `rollingWindow` boolean property (see ADR-0013):

- **Photoperiod-anchored mode** (`rollingWindow = false`, the dialog's mode — its default and only mode before ADR-0013): stacks three sections top-to-bottom, all sharing the same `lightsOnMin − 120` axis anchor so phase boundaries, shot markers, the now-line, and traces all line up on one timeline: the [[Phase Strip]], the [[Shot Track]] (hidden via `hideShotTrack` — see [[Shot Track]] for why), and the trace area described below. Sourced from the calendar-day-bucketed `get_crop_steering_history` WS command (ADR-0010).
- **Rolling-window mode** (`rollingWindow = true`, used in the analytics view's chip-inline graph slot): behaves like the rest of the [[Env Graph]]s — a rolling now-minus-range → now axis driven by the [[Time Range Selector]] (1h/6h/24h/7d), sourced from the same `sensorHistory`/`combinedHistory` the generic graphs use (multiple sensors of one category are bucketed client-side and averaged into a single line, preserving this chart's one-line-per-metric look rather than the generic per-sensor breakout). The [[Phase Strip]] appears only for the `24h` range, re-anchored to the rolling axis (so it may show partial phase blocks at either edge); it's hidden for `1h`/`6h`/`7d`. The now-line is omitted (it would always sit at the window's right edge). The [[Shot Track]] stays governed by `hideShotTrack` independent of this mode.

The combined live-history-plus-projection visualization plotted in the chart's trace area: Plots measured **Substrate VWC**, **Pore EC**, and **Bulk EC** as solid line traces — colored per the canonical `METRIC_CONFIGS` palette (`#03a9f4` / `#ef5350` / `#ff7043` respectively) — across the same single photoperiod-anchored day as the sections above it. VWC reads off a left axis and both EC traces off a right one (VWC % vs EC mS/cm have incomparable ranges); the two scales share gridlines and each labels the same tick fractions in its own units. Both domains are the **union of the data and the relevant [[Guide Mark]]s**, so a target can never clip to the frame edge and a real reading is never flattened against one. The live **Readout** (`.cm-readout`, top-right of the chart) shows the current value of each configured trace next to a color dot — this is the chart's color-to-trace legend; the [[Crop Steering Legend]] below the chart does not duplicate it. Pore EC and Bulk EC traces (and their `.cm-readout` entries) are omitted when the growspace has no sensors of that category — Soil Moisture (VWC) is always present because it's mandatory to enable [[Crop Steering (VWC)]] at all. Multi-sensor categories plot the aggregated average, not per-sensor breakouts. Faint dashed guide lines mark the **Saturation Target** (`targetVwcPercent`) and the calculated P2 trigger threshold so the user can read actual-vs-intended at a glance. Both are drawn as [[Setpoint]]s under ADR-0048 — one `6 4` dash at one weight, each unioned into its own axis — with the trigger bound to `--phase-p2` rather than to the metric colour, so it agrees with the [[Phase Strip]] above it and stays readable beside the target line (ADR-0047). Sourced via the dedicated `growspace_manager/get_crop_steering_history` WebSocket command (see ADR-0010 — mirrors the `get_tank_water_history` pattern of bucketing on the backend rather than reusing the rolling-window `history-store`, since this view needs a fixed calendar-day axis anchored to lights-on rather than a rolling 1h/6h/24h/7d range). Returns 5-minute buckets; the dialog polls it every 5 minutes while the Schedules tab is active so the trace's tail extends as the day progresses.

**Note on history vs. projection (drift, settled — projection stays):** This chart originally replaced a **Modeled VWC Sparkline** (a synthetic sine-wave with no sensor connection) specifically because "real data is strictly more informative... a fabricated trace next to real ones would mislead." That principle was never formally walked back, but `_generateSubstrateProjection` (a synthetic dashed/faded forecast line, seeded from the latest live reading or the configured target when no live data exists) was added back in later — drift, not a deliberate reversal. Decided to keep the projection as-is; it's clearly distinguished from history (dashed/faded vs. solid) and only covers the _forward_ portion of the day, so it doesn't reintroduce the original "fabricated trace mixed with real data" concern.

**History line continuity:** The live trace connects straight across buckets with no reading (`value: null` from `crop_steering_history.py`'s 5-minute bucketing — happens whenever the sensor didn't report a significant state in that window) rather than breaking into disconnected fragments at each gap. This matches the original design intent (`generateSubstrateModel` in the Stitch design prototype produced one continuous path because its synthetic data had no gaps) — a real sensor's reporting cadence is sparser, and rendering a broken-up trace looked like missing/non-rendering data rather than a legitimate, if imperfectly sampled, history.

**Phase Strip** (`.cs-phase-strip`)
A row of labeled blocks spanning the photoperiod-anchored day, rendered as the topmost section of the [[Crop Steering Day Chart]] — Dark (pre-lights-on / post-lights-off) blocks bookending the [[Phase Windows]] (P0–P3), each block showing its label, name, time range, and target. A phase whose window is zero-width (P2 before the Saturation Target is reached, or bypassed entirely under [[Skip P2]]) is skipped rather than drawn as a sliver; the legend beside the chart is where a bypassed phase stays visible. Owned by the chart component itself (not a separate sibling element a host must place), so it appears consistently wherever the chart does — the Irrigation Dialog's Schedule panel and the chip's inline graph slot alike. Shares the chart's `lightsOnMin − 120` axis anchor so phase boundaries line up with the [[Shot Track]] and traces beneath.

**Shot Track** (`.cs-track`)
The middle section of the [[Crop Steering Day Chart]], stacked between the [[Phase Strip]] and the substrate-model trace area: a photoperiod-anchored timeline showing the lit-period band, dashed phase-window backgrounds, an hour grid, each computed irrigation shot as a colored block (dimmed once it has passed), and the now-line. Owned by the chart component, gated by its `hideShotTrack` property — shown in the Irrigation Dialog's Schedule panel (where the precise shot-by-shot timing matters) and suppressed in the chip's inline graph slot (where the chart is read as a compact at-a-glance summary, not a scheduling tool). Shares the same axis anchor as the Phase Strip and trace area so all three line up.

**Crop Steering Legend** (`.cs-legend` / `.cs-leg-chip`)
The chip row beneath the [[Crop Steering Day Chart]]. Distinct purpose from the chart's `.cm-readout`: the readout already supplies the color-to-trace mapping for whatever is configured, so the legend's only job is to flag what's _missing_. A `.cs-leg-chip` therefore renders **only** for a metric that has no configured sensors — muted (`opacity: 0.4`), with copy like "Pore EC not configured — add it in Environment Settings". A configured metric (including Substrate VWC, which is always configured) gets no legend chip at all. The Phase Window legend chips (phase color + label + shot count) are a separate row and unaffected by this rule.

**Auto-Advance P2→P3** (`autoAdvanceP2ToP3` / `auto_advance_p2_to_p3`)
An optional flag on `IrrigationStrategy`. When enabled, the backend transitions `active_steering_phase` from `"p2"` to `"p3"` as soon as it determines P2 irrigation should stop — which may be before the clock-based Scheduled P3 Boundary. The exact moment of transition is recorded in `IrrigationConfig.phase_changed_at`.

**`phase_changed_at`** (`IrrigationConfig`)
ISO-8601 timestamp recording the wall-clock time when `active_steering_phase` last changed to `"p3"`. `null` until the first P3 transition in the current day. The Schedules tab uses this as the **Actual P3 Boundary** when drawing the crop steering timeline, falling back to the Scheduled P3 Boundary when absent.

**P2 Thresholds** (Steering tab)
The three controls that govern when P2 fires, all grouped together in the Steering tab:

- **Saturation Target P1 (%)** (`targetVwcPercent`) — the VWC ceiling P1 ramps toward; P2 begins the moment this is reached
- **Maintenance Dryback (%)** (`maintenanceDrybackPercent`) — how far VWC may fall in P2 before a shot fires; the calculated P2 trigger is `Saturation Target − Maintenance Dryback`
- **P2 Direct Trigger (%)** (`soilTriggerPercent`, optional) — if set, replaces the calculated trigger with a fixed threshold; useful when you prefer an absolute floor rather than a relative dryback

**Safety Caps** (Config tab, visible only when Crop Steering is enabled)
Hard limits applied on top of the steering logic: **Daily Volume Cap (L)** and **Max Cycles / Day**. Neither initiates watering — they only stop the steering logic from exceeding the configured bounds. Leave blank to disable.

**Drain Schedule**
Time-based drain events that run regardless of Irrigation Mode. Always editable in the Schedules tab.

**EC Ramp Curves**
Named, reusable curves that define how the target EC value should ramp over time (e.g. across a grow week range). Each curve is a list of `ECRampPoint` entries (week + target EC). Curves are stored globally (not per-growspace) and managed in the EC Ramp tab of the Irrigation Dialog. The tab is only visible when the growspace has a pump, an irrigation schedule, and at least one EC sensor. Saves are per-curve and immediate — curves do not participate in the Irrigation Dialog's unified footer Save.

**Crop Steering Command Center**
Per [[ADR-0016]], the **top NAV group of the Irrigation Dialog** (not a separate dialog) and the single owner of _all_ steering configuration and measured steering diagnostics. Three tabs: **Overview** (read-only measured metrics — Overnight Dryback, EC Trend, steering score vs. declared Steering Mode intent, phase state), **Steering** (Steering Mode selector + stamped targets, per-phase P1/P2 shot parameters, P2 Thresholds, phase override), and **Substrate & EC** (Substrate Profile, Shot Sizing Mode, Pore EC Target Band, EC Modulation, feed-EC target ranges). The standalone `crop-steering-dialog` was retired entirely (ADR-0016 inverted #277); the crop-steering metric chip now opens the Irrigation Dialog on its `overview` tab. The Irrigation Dialog also keeps the irrigation-wide surfaces outside this group: schedules, tanks, EC ramp, manual mode, Config-tab Safety Caps. See the backend glossary for the steering domain terms.

**Capability Unlock Hint**
The gating UX rule for the [[Crop Steering Command Center]]: a feature whose sensor prerequisites are missing ([[Sensor-Gated Capability]] in the backend glossary) renders **visible but locked**, with a one-line prerequisite hint ("Add a pore EC sensor to enable") — never hidden, never editable-but-inert. Generalizes the existing [[Crop Steering Legend]] precedent of muted "not configured" chips.

**Substrate Profile**
The growing medium description on a growspace's [[Irrigation Strategy]]: a **media type** (`coco` | `rockwool` | `soil`) and **liters per pot**. Considered _configured_ once liters-per-pot is positive. A configured profile is one of the two prerequisites for [[Volume Mode]] (the other is a positive pump flow rate). Edited on the [[Substrate & EC Tab]].

**Shot Sizing Mode**
Whether per-phase shot sizes are expressed in raw pump **Seconds** or as a percent of substrate volume (**Volume Mode**). The mode is a single growspace-level setting toggled on the [[Substrate & EC Tab]]; switching it relabels the P1/P2 shot-parameter fields on the **Steering** tab (seconds ↔ %). Seconds is the default and always available; see [[Volume Mode]] for the gate on the other option. Backend ADR-0011.

**Volume Mode**
The non-default [[Shot Sizing Mode]] in which shots are sized as a percent of total substrate volume. A [[Capability Unlock Hint]]–gated capability: selectable only when the backend reports `volume_mode_capable` (a configured [[Substrate Profile]] **and** a positive pump flow rate). When locked, the hint names the missing prerequisite — "Set liters per pot…" when the profile is unconfigured, otherwise "Set a pump flow rate…".

**Pore EC Target Band**
An explicit min/max pore-EC range (mS/cm) on the [[Irrigation Strategy]] that [[EC Modulation]] steers toward. **Deliberately distinct from the per-stage feed-EC ranges** (`ECTargetRange`): pore EC legitimately runs above feed EC when stacking, so the two are never conflated — the [[Substrate & EC Tab]] renders them as separate, visually-separated sections. Edited on the [[Substrate & EC Tab]].
_Avoid_: feed EC band, EC target range (those are the feed-side ranges).

**EC Modulation**
An opt-in capability that nudges feed EC toward the [[Pore EC Target Band]]. A [[Capability Unlock Hint]]–gated capability: locked with a hint when the growspace has no pore-EC sensors configured. Inert (modulation factor exactly 1.0) whenever it is disabled, or the band is unset, or pore-EC sensors are absent — so enabling it without a band is harmless. Backend ADR for #447.

**Substrate & EC Tab**
The third tab of the [[Crop Steering Command Center]] (`substrate_ec`). Owns, top-to-bottom: [[Substrate Profile]], [[Shot Sizing Mode]] toggle, [[Pore EC Target Band]], [[EC Modulation]] toggle, and the existing per-stage feed-EC target ranges (kept at the bottom, visually separated from the pore-EC band). All gated controls follow the [[Capability Unlock Hint]] rule.

**Irrigation Recipe**
A grower-authored, reusable snapshot of one growspace's irrigation settings, held in a **global** library every tent can see. The card reads it off `irrigation.recipes` on the growspace payload it already has — the same library on every payload, so there is no separate fetch — and hydration sets it once into the Irrigation slice's `irrigationRecipes$`. A recipe carries exactly one `kind`: `crop_steering` (the [[Irrigation Strategy]] setpoints) or `schedule` (times, durations, caps). Applying is a server-side stamp, so the identity and the [[Recipe Provenance]] are all the card needs to *apply* one; the setpoints are read on exactly one surface, the [[Recipe Library Editor]], where a grower corrects them. They are carried wire-shaped rather than camelised, because the editor sends the changed ones straight back under the same names. GSM owns the shape and the rules — see growspace_manager's CONTEXT.md and ADR-0045.
_Avoid_: irrigation preset (a preset is a table that ships with the product, like the [[Steering Mode]] one), irrigation profile (collides with [[Substrate Profile]]).

**Recipe Provenance**
The authoring context stamped onto an [[Irrigation Recipe]]: media type, liters per pot, pump flow rate, and the stage + week it was saved in. In the card it does exactly two things — it **orders** the [[Recipe Tab]]'s picker and pre-selects what the picker opens on, and it names the authoring medium when that differs from the target's. It never filters, never gates, and never blocks: applying a flower-week-3 recipe to a week-5 tent is a supported deliberate act. `stage` is null (and the week meaningless) when the authoring growspace held no live plants.

**Recipe Stamp**
What a growspace records when an [[Irrigation Recipe]] is applied to it: `appliedRecipeId` and `recipeAppliedAt` on the [[Irrigation Strategy]], plus the derived `appliedRecipeDrifted` beside them. Both ids null means **never applied** — a real third state, not a default. Applying always writes, so re-applying the recipe already showing is the way back after hand-tuning. Drift is computed by the backend on read (recipes are held by reference, so a hash stamped at apply time would go stale when the recipe itself changed); `null` means the question does not apply — nothing was ever applied, or the applied recipe has since left the library. The card renders those three answers and derives none of them.

**Recipe Tab**
The Irrigation Dialog's `recipes` tab — the whole [[Irrigation Recipe]] story in one place: the [[Recipe Stamp]] this growspace carries, the picker that applies another, and the form that saves the current settings as a new one. Saving lives here rather than on the tabs it snapshots because it is one gesture over all of them. Pump-gated, like every other tab whose subject needs an actuator. Two exclusions that are not the same rule: the picker offers only the half the growspace is running (a recipe is never half-applied, and the backend refuses the other), surfacing the count it left out rather than shortening the list silently; [[Recipe Provenance]] only ever orders.

**Recipe Library Editor**
The standalone surface for the [[Irrigation Recipe]] library itself — browse every saved recipe, rename one, correct the values it stores, delete it. Reached from the header menu's Setup group, beside Nutrients, and takes **no growspace**: the library is global, so this edits recipes as objects, while the [[Recipe Tab]] is where one growspace gets one. That split is why nothing here filters, orders or gates by a tent, and why both kinds are always listed. `recipe-library-dialog.container.ts` owns the `RecipeLibrarySM` and the two mutations; `recipe-library.viewmodel.ts` derives the rows and the form; `irrigation-recipe-library.ts` renders it. An edit is **sparse** — only the fields the grower actually changed are sent, so a rename travels with no values — and it changes no growspace: applying is by value, so a tent that carries the recipe keeps its numbers and simply starts reading as drifted. Deleting is never refused and never cascades; the confirmation names the [[Irrigation Program]]s whose slots point at the recipe, because a slot with no recipe holds rather than watering wrongly. That list is the editor's one reason to read the program library, and naming plans is all it ever does with it.

**Irrigation Program**
A whole-run plan assigning [[Irrigation Recipe]]s to `(stage, week)` slots, held in a **global** library exactly as the recipe library is and read off `irrigation.programs` on the growspace payload the card already has; hydration sets it once into the Irrigation slice's `irrigationPrograms$`. A slot carries a `recipeId` and nothing else — recipes are held **by reference**, so correcting one recipe corrects every plan using it, and a slot naming a deleted recipe becomes a gap rather than cascading. A growspace follows one through an explicit `irrigationProgramId` on its [[Irrigation Strategy]]; assigning writes that one id and **no setpoint**, so picking a plan from a dropdown cannot change what a pump does that same minute. GSM owns the shape and every rule — see growspace_manager's CONTEXT.md and ADR-0045.
_Avoid_: irrigation schedule (means [[Irrigation Schedule]] — the times a pump fires), feed chart.

**Program Hold**
The [[Irrigation Program]] layer's single safe default: when the plan has no unambiguous instruction, nothing changes and the payload says why. The card **renders** the cause and derives none of it — `no_position`, `no_slot`, `program_complete`, `recipe_missing`, `drifted`, `not_applicable` — each with its own heading on the [[Program Tab]], because the behaviour being identical in every case is exactly why a finished run must not read as a broken plan. The cause set has already grown once, so the wire value is read as a plain string and narrowed: an unrecognised cause becomes `null` and the backend's own `detail` sentence carries the meaning, rather than failing the parse of a whole growspace payload.
_Avoid_: skip (implies the week was passed over rather than deliberately left alone), fail.

**Program Progression**
What the program layer will *do* about a growspace's current position, at `irrigation.program.progression` as `{state, hold, detail}` — `up_to_date`, `available`, `due`, or `held` with a [[Program Hold]] cause. It is the **same resolution** the backend's own refresh acts on, which is why the card reads it and never re-derives it: a card that computed its own answer could say a week is held while the tick stamps it. `detail` is the backend's grower-facing sentence and is always rendered, so even an answer the card does not recognise still says something true. The one thing the card does derive is the drift **annotation** — the fields it can compare like-for-like between the applied recipe and the live growspace — and only ever on top of a `drifted` verdict the backend has already given; it stays silent about [[Substrate-Relative Shot Storage]], whose stored unit depends on the growspace.
_Avoid_: auto-apply (names the happy path only, and the holds are the point).

**Program Tab**
The Irrigation Dialog's `program` tab — one growspace's whole relationship with the plan it follows: the assigned program, the week it is in, what that week calls for, what the plan holds next, the auto-advance opt-in, and the [[Program Progression]] answer above all of it. Pump-gated, like the [[Recipe Tab]] beside it. "Next" follows the **run**, not the week number: a plan crosses stages, so veg week 4 is followed by flower week 1 and the tab says whether what it found is literally next week. Turning auto-advance **on** while a program is assigned is confirmed first — it is not a preference that takes effect later, it makes the week the growspace is already in due — and turning it off is not, because it takes something away. `program-tab.viewmodel.ts` derives it; `irrigation-program-tab.ts` renders it.

**Program Library Editor**
The standalone surface for the [[Irrigation Program]] library — browse every plan, build one, edit its slots, delete it. Reached from the header menu beside [[Recipe Library Editor]], and takes **no growspace** for the same reason: a plan exists whether or not any tent follows it. The detail is a **grid** with a column per stage and a row per week, and that is the design rather than a layout: a position the plan says nothing about is rendered as an empty cell, because a grower has to be able to see that week 4 is empty — that emptiness is the [[Program Hold]] that makes the tent hold. Saving replaces the plan's whole slot list, so the draft carries what the grid is showing and a cell the grower emptied is gone precisely because it is not sent. `program-library-dialog.container.ts` owns the `ProgramLibrarySM`; `program-library.viewmodel.ts` builds the grid; `irrigation-program-library.ts` renders it.

**Irrigation Zone**
A set of grid cells watered together through their own valves, steered on one elected Control Probe (growspace_manager ADR-0057, ADR-0059). Every growspace starts with one. Zones are a **scope over the irrigation dialog, not a new place** (growspace_manager ADR-0066): with two or more, the content header carries **Whole tent · Zone 1 · …** where the growspace pill was. Overview and Schedules read the chosen scope. Whole tent lists each zone’s schedule. Selecting a zone shows its own strategy or timed irrigation entries, and time edits name that zone. Drain times remain shared. When a pump serves multiple zones and the Steering tab is hidden, Overview appears under **Daily Cycle** so timed schedules still have a shared supply view. Zones never appear on the main card's plant grid. A single-zone grower sees nothing new except the `probe_unresponsive` banner. `zone-scope.viewmodel.ts` derives the scope; `irrigation-zone-scope.ts` renders it.
_Avoid_: area, subarea (a Subarea is an environment region, not a watering unit)

**Zone Headline**
The one status a zone shows — its scope glyph, its status text and its banner — derived from the zone's own facts and stored nowhere, with one precedence: holding or replaying, then substituting, then watering, then queued, then the active mode (steering or timed schedule). Timed zones show the number of daily times in place of a steering phase and omit the steering target. Holds that stop the whole growspace (the cap, a Fault, the emergency stop, an operator hold) are **never** read off a zone; they show once, on the safety chip. Stamping them on every zone hid the one that was also replaying on a failed probe.
_Avoid_: zone state (the backend's `state` carries the growspace's holds)

**Degraded Control**
A zone whose Control Probe cannot be trusted — stale, unavailable, implausible or `probe_unresponsive` — and which therefore holds its VWC shots, or replays a [[Reference Day]] when set to (growspace_manager ADR-0062). Carried as `degraded_control { cause, since }` on the zone. A healthy witness standing in with a learned offset is *substituting*, not degraded.

**Replay Fallback**
A degraded zone set to `degraded_fallback: replay` repeating its [[Reference Day]]'s shots at 80%, never into P0 or P3, until its probe recovers. The holding banner's link turns it on through `update_irrigation_zone` behind the layout revision guard.

**Reference Day**
The most recent clean, compatible past day whose confirmed steering shots a [[Replay Fallback]] would repeat. Reported on the zone even while it holds, so the banner can name it.

**Delivery Attempt**
One request the pump was asked for, kept durably for seven days whatever became of it: queued, sent, suppressed, aborted or completed (growspace_manager ADR-0055). The card reads one growspace's day of them through `get_delivery_attempts` (`slices/irrigation/delivery-attempts.ts`); a drain belongs to no zone.

**Dispensed Volume**
What a growspace's daily caps are charged with: one cycle and its litres for every Delivery Attempt whose pump confirmed ON that local day (growspace_manager ADR-0054). The payload carries the totals as `volume_dispensed_today` and `cycles_today`; `chargedByZone` splits a day the same way.

**Supply Claim**
A zone's place in the shared supply's queue: it says only that the zone is due, with its `due_at` and what asked (schedule, steering, fallback or a Manual Run, which goes to the front). At the front the zone decides afresh (growspace_manager ADR-0061). The card reads the claims, in service order, and the zone the pump is serving off the payload's `supply`; it never infers either from a zone's `state`, so a backend that does not report the supply reads as "Not reported", not as idle.

**Whole-tent Pump Card**
What Overview shows of the shared supply on the **Whole tent** scope (growspace_manager ADR-0066 item 2): the zone the pump is serving, the next [[Supply Claim]] with its due time, and the [[Dispensed Volume]] meter, "Toward daily cap X / Y L · n / m cycles", stacked by zone colour. Beside it, the **Zones** list: each zone's phase, VWC, litres today and [[Zone Headline]], a row opening that zone's scope. The daily cap is a growspace-wide hold, so it is said here once and never stamped on a zone. The split by zone comes from the day's [[Delivery Attempt]]s (`get_delivery_attempts`), summed as the backend charges its cap — one cycle and its litres per attempt charged that day; the label keeps the payload's own totals, and any part the day does not itemise yet is a neutral segment rather than a share guessed onto a zone. `whole-tent.viewmodel.ts` derives it; `irrigation-whole-tent.ts` renders it.
_Avoid_: pump status (the safety chip owns the controller's state)

**Flow Meter**
A sensor placed on the **supply** or on **one irrigation zone**, at most one per placement (growspace_manager ADR-0064 items 1–2), configured as `flow_meters: [{ entity_id, placement }]`; it replaced `irrigation_flow_sensors`, which the card no longer edits or reads. Whether it reads a running total or a rate, and in what unit, is Home Assistant's own metadata, judged only by the backend: the Config Dialog's Irrigation tab never repeats that rule, it shows the backend's refusal beside the meters when a save is refused. The header's Flow chip and the Flow Rate graph read that same metadata for one thing only, which meters read a rate (`flow-meter.ts`): each shows in its own unit, and a running total is never drawn as a flow, so a growspace with only cumulative meters has neither. The editor offers a meter only placements no other meter holds, so a duplicate cannot be drafted. `irrigation-tab.viewmodel.ts` derives it; `config-irrigation-tab.ts` renders it.
_Avoid_: flow sensor (the retired, unplaced field)

**Calibration Confidence**
Each zone's verdict on its configured flow rate, judged from its last metered shots: **Verified**, **Disputed** or **Unverified** (growspace_manager ADR-0064 item 6), with the sample count it was judged from. It rides the growspace's `calibration.zones`, not the zone, and every irrigation surface says it one way, `Verified · 5 samples` (`confidenceLabel`). A Disputed zone's fix is a Calibration Proposal, which stays in Home Assistant's Repairs; the card only says one is waiting there.

**Tank–Pump Disagreement**
A growspace-wide signal, judged after each local midnight, that the tank's drop and the pump's figure for the day differ by more than 25% and 1 L; two disagreeing days raise it and two agreeing ones clear it (growspace_manager ADR-0064 item 9). The card shows its state, the backend's own sentence and its last days; a growspace with no tank that has a volume has none to show.

**Unattributed Flow**
Water a [[Flow Meter]] read outside every delivery window of its own, per meter and local day for 7 days (growspace_manager ADR-0064 item 10). Shown, never alerted on, and never part of [[Dispensed Volume]].

**Calibration Card**
What Overview shows of the growspace's `calibration` block on the **Whole tent** scope, or a growspace's only zone: each zone's [[Calibration Confidence]], the [[Tank–Pump Disagreement]] and each meter's [[Unattributed Flow]]. A zone's own scope shows its stage on its status card instead. A backend that predates the block, or a growspace with no meter and no tank to compare against, shows no card. `calibration.viewmodel.ts` derives it; `irrigation-calibration.ts` renders it.

**Irrigation Dialog SM**
A single root state machine that owns the Irrigation Dialog's interaction state. Tab (`overview | steering | substrate_ec | schedules | config | ...`) is the top-level state; each tab has substates for editing rows and pending confirmations (e.g. Phase Window changes). Tab switches are guarded by per-tab "dirty" predicates. The dialog component renders the SM; data writes go through the Irrigation slice's mutators. Replaces the 35 sibling `@state()` flags in `irrigation-dialog.ts`. The same tab-keyed shape applies to the Config and Strain Library dialogs; both satisfy [[DialogStateMachine]]. The [[Strain Editor SM]] follows a different (tab-free) shape and does not satisfy `DialogStateMachine`. Strain Library and Strain Editor SMs land together because the library hosts the editor and their dirty predicates are coupled.

**Strain Editor SM**
The state machine for `strain-editor-view.ts`, extracted into `strain-editor-view-sm.ts`. Unlike the tabbed dialog SMs, this SM has no `activeTab` — the editor is a single-scroll form. Shape: `{ draft: Partial<StrainEntry>; history: Partial<StrainEntry>[]; status: Status; toast?: string; sub: SubState }`. `history` is the lineage drill-down stack — entries are pushed when the user navigates to a related strain and popped on Back. `status` is `idle | applying | done | error` (no `confirming` — there is no pre-save confirm step). `sub` is a single mutually-exclusive discriminated union covering all overlay states: `idle | cropping | lineage-editing | importing { replace: boolean } | seedfinder | breeder-list | breeder-editing { draft: BreederDraft } | breeder-confirm-delete { name } | photo-menu`. `BreederDraft` is imported from `gs-breeder-manager-sm.ts` — the Strain Editor SM does not define its own breeder draft type. Async-fetched data (`_lineageTree`) stays outside the SM — the component passes it as a render-time argument. Does not satisfy [[DialogStateMachine]].

**Breeder Manager SM**
The state machine for `gs-breeder-manager.ts`, extracted into `gs-breeder-manager-sm.ts`. Canonical owner of `BreederDraft` — the type is exported from here and imported by the [[Strain Editor SM]]. No `activeTab`; uses `activeView: 'list' | 'editor'` instead. Shape: `{ activeView: 'list' | 'editor'; views: { list: ListViewState; editor: EditorViewState }; status: Status; toast?: string }`. `ListViewState` is `{ sub: { kind: 'idle' } | { kind: 'confirm-delete'; name: string } }`. `EditorViewState` is `{ draft: BreederDraft; sub: { kind: 'idle' } | { kind: 'uploading' } }`. `BreederDraft` is `{ name: string; logo: string; originalName: string | null }` — `originalName: null` means a new breeder is being created; a non-null string is the original name being edited (used to route the save to `update-breeder` vs `save-breeder`). `status` is `idle | applying | done | error` (no `confirming` — the delete confirmation lives in `views.list.sub`). Logo upload is a two-step event: `LOGO_UPLOAD_STARTED` sets `views.editor.sub` to `uploading` (disabling Save); `LOGO_UPLOAD_RESOLVED { base64 }` sets the draft logo and returns sub to `idle`. After `SAVE_RESOLVED`, SM returns to `activeView: 'list'` and sets a toast — the dialog stays open. Events are SCREAMING_SNAKE_CASE. Does not satisfy [[DialogStateMachine]] (no tab-guard, no `confirm-discard`).

**Genetics Tree Layout**
The pure layout/graph module `genetics-tree-layout.ts` beneath the [[Genetics Tree View SM]]: `buildIndex`, the three layout algorithms (`layoutTopDown`, `layoutSubgraph`, `layoutBreederGrouped`), the lineage set operations (`ancestorsOf`, `descendantsOf`, `motherLineOf`), and the SVG edge-path helpers (`edgePath`, `edgePathCurve`). Already a deep seam — pure functions over `TreeNode[]`, no Lit, fully unit-tested. The SM's `chooseLayout`/`visibleNodes`/highlight selectors compose over this; the layout module itself is untouched by the SM extraction.

**Genetics Tree View SM**
The state machine for the shared `genetics-tree-view.ts` component, to be extracted into `genetics-tree-view-sm.ts`. A plain **functional** SM (`createInitialSM()` / `transition(sm, event)` + pure selectors) like the [[Strain Editor SM]] — **not** nanostore-backed (it is a shared component, not a store-backed dialog) and **does not satisfy** [[DialogStateMachine]] (no tabs). Replaces the component's scattered sibling `@state()` flags, which partition into three classes with different fates:

- **Navigation / filter / selection → SM state:** `mode` (`tree | lineage | families`), `focalId`, `breederFilter`, `collapsed` (Set), `selectedId`, `search`, `genFilter`. Two filter tiers live here: `breederFilter` + `collapsed` are **relayout-affecting** (they feed the pure `visibleNodes` selector and the `chooseLayout` decision), whereas `search` / `genFilter` / `selectedId` are **decoration-only** (highlight/dim + the `hasActiveFilters` "show Reset" derivation — no relayout). The pure selectors (`visibleNodes`, `chooseLayout`, `ancestorSet`/`descendantSet`/`highlightSets`, `hasActiveFilters`) are the leverage and the test surface — assert transition sequences instead of screenshotting the component.
- **Viewport ephemera → stays component `@state`:** `panX/panY`, `scale`, `viewW/viewH`, plus non-reactive `dragging`/`didPan`. Carve-out per [[Ephemeral expander state stays Shell-`@state`]] — pan/zoom has no draft semantics. `hoverId` is also component-local (transient pointer state) and is **passed into** the highlight selector as a parameter rather than promoted into SM state.
- **The seam-crossing flag → a generation counter.** The old `_userHasInteracted` boolean (re-armed by navigation, disarmed by viewport gestures, read to decide auto-refit) is replaced by a monotonic `reframeGen` on the SM: the SM bumps it on every re-arming transition (mode change; focal change via double-click / isolate / clear-focus / jump-to; and **`breederFilter`**, normalized into the re-arming set — the old code force-refit on breeder without re-arming, an oversight). The component owns `panGen`, pins it to `sm.reframeGen` on any pan/zoom, and auto-refits when `reframeGen > panGen` — so "auto-frame after navigation, hold the camera after manual pan" survives the split with no shared boolean. **Resize stays a component-local always-refit rule**, orthogonal to the counter and never touching the SM (it is a viewport-input change, not a layout-content change). The pure layout/graph functions in [[Genetics Tree Layout]] (`genetics-tree-layout.ts`) are unchanged — already a deep seam beneath this.

**Config Dialog SM**
The state machine for `config-dialog.ts`, extracted into `config-dialog-sm.ts`. Seeded from a `GrowspaceDevice`. Tabs: `growspaces | notifications | sensors | climate | humidity | irrigation | tanks | vision | heatmap | subareas`. Key design decisions: (1) Sensors/Climate/Humidity/Irrigation/Vision all share a single flat `EnvironmentDraft` — they save together in one event. Exception: device control-enable flags (`control_humidifier`, `control_dehumidifier`) are excluded from `EnvironmentDraft` — they are written immediately via dedicated services (`set_humidifier_control`, `set_dehumidifier_control`) on toggle, not bundled with the environment save. The component holds these as private `@state()` fields initialized from entity attributes. (2) Tab-switch dirty guards apply only to the Growspaces tab, because it is the only tab with an independent save event that can be silently lost. (3) Root `status` is minimal: `idle | confirm-discard { pendingTab }`. (4) Growspaces tab `sub` is a four-way discriminated union with draft fields inlined: `idle | adding { name; rows; plantsPerRow; notificationService } | editing { growspaceId; name; … } | confirm-delete { growspaceId; name }`. (5) Tanks inline form, sub-dialog open/close state (sensor-group-dialog, subarea-config-dialog), and the subareas add/delete-confirm overlays all live in per-tab `sub` state. Async state (`_subareas`, `_subareasLoading`) stays outside the SM. Satisfies [[DialogStateMachine]].

**Notifications Tab**
The second tab in the [[Config Dialog SM]] (`notifications`), immediately after `growspaces`. Owns all global notification delivery configuration: cooldown durations (critical, warning, recovery), escalation delay, min stress duration before a critical fires, warning persistence threshold, the `ai_auto_alerts` toggle (moved here from the [[Growmaster Settings Panel]]), and the [[Timed Notification]] list. Has its own Save button and dirty guard — it does not share the environment tabs' unified save. Reads initial values from the `notification_settings` dict and `timed_notifications` list embedded in the `GrowspaceDevice` payload on dialog open. Saves via a single `growspace_manager/save_notification_settings` WebSocket command that atomically updates `notification_settings` and `ai_settings.ai_auto_alerts` in config entry options.

**Notification Settings**
The global dict (`notification_settings`) stored in config entry options. Holds the user-configured values for cooldown durations, escalation delay, min stress duration, and warning persistence. The hardcoded values in `const.py` serve as fallbacks when a key is absent.

**Timed Notification**
A day-count-triggered push alert configured by the user. Fields: `id` (UUID), `message`, `trigger_type` (plant lifecycle stage: `clone_start | veg_start | flower_start | dry_start`), `day` (integer), `growspace_ids` (multi-select). Stored as a list under `timed_notifications` in config entry options. CRUD is inline in the [[Notifications Tab]] — no sub-dialog. Distinct from Bayesian-triggered alerts ([[Triage Alert]]) which fire automatically on sensor state changes.

**Add Plant Dialog SM**
The state machine for `add-plant-dialog.ts`, extracted into `add-plant-dialog-sm.ts`. Tabs: `add | clone | seedling`. The `add` tab owns a 3-step wizard modeled as its `sub` discriminated union: `step-identity | step-source | step-schedule`. The `clone` and `seedling` tabs share a single `TransplantTabState` type (identical draft shape: `selectedPlantId`, `row`, `col`; sub is always `idle`). Root `status` is `idle | applying | done | error` — `confirming` is present in the type for SM consistency but the component transitions through it immediately (no confirm overlay). Draft on the `add` tab carries a `stage` field (one of the 7 `PlantStage` values: seedling, clone, mother, veg, flower, dry, cure) plus all date fields. The Schedule step shows a stage selector at the top; below it, a single date field — the start date for the selected stage, defaulting to today. Changing the stage clears all date fields and resets the newly selected stage's date to today. The submit payload populates only the selected stage's date field (all others are sent as empty); the backend infers the final stage from that date via `calculate_plant_stage`. The default stage is seeded from `growspaceName` in `setInitialState` via a pure `deriveDefaultStage(growspaceName)` helper — the SM itself is growspace-ignorant. `strainQuery` lives in the add-tab draft (not local component state) because it drives wizard validation. `SiblingPlantSelected` carries derived fields only (`strain`, `phenotype`, `cloneStart`) — not a full `PlantEntity`. Save submits via `CustomEvent` dispatch upward to the parent card; the SM owns `applying → done/error` transitions but not the transport. Does not satisfy [[DialogStateMachine]] (no `confirm-discard` tab-guard — the dialog is opened fresh each time from a specific grid cell).

**Crop Steering Dialog SM** _(retired — [[ADR-0016]])_
Historical: the state machine for the standalone `crop-steering-dialog.ts`, both of which ADR-0016 deleted when steering moved into the [[Crop Steering Command Center]] nav group of the Irrigation Dialog. Recorded for context on the pre-consolidation shape. Seeded from a `GrowspaceDevice`. Tabs: `diagnostics | settings`. `diagnostics` is read-only — no draft, sub always `idle`; sensor entity values are passed as render-time arguments (same pattern as `_lineageTree` in [[Strain Editor SM]]). `settings` owns `{ phase: Phase; ecTargetRanges: ECTargetRange[] }` as its draft and a `SettingsSubState` discriminated union: `idle | confirm-phase { pending: Phase } | phase-applying | ec-applying | error { source: 'phase' | 'ec'; message: string }`. Phase changes are critical and write to the backend immediately on confirm (`confirm-phase → phase-applying → idle + toast`) — they are not bundled with the EC save. EC target range changes are buffered in the draft and committed via an explicit Save (`ec-applying → idle + toast`). Success for both resolves to `idle` with a `SET_TOAST` event; no `done` sub-state. Root `status` is `idle | confirm-discard { pendingTab }` — the dirty guard fires only when leaving `settings` with unsaved EC target range changes. Satisfies [[DialogStateMachine]].

**Inbox Panel SM**
The state machine for `inbox-panel.ts`, extracted into `inbox-panel-sm.ts`. Owns the Inbox panel's interaction state: `activeFilter` (the active filter chip — `all | action | watch`), `selectedId` (the currently-selected [[Triage Alert]] id, or `null`), `readIds` (set of alert ids the user has opened — purely local, never persisted), `status`, and `toast`. Does not satisfy [[DialogStateMachine]] — the inbox has no navigation tabs with per-tab draft state, so the tabs wrapper adds no value. `status` is a flat discriminated union: `idle | adding-note { text } | confirming { action: SuggestedAction } | applying | error { message }`. `confirming` is entered only when the user clicks Apply on a `suggested_action` — Resolve (with or without a note) goes straight through `applying`. No `done` status — success resolves to `idle` with `SET_TOAST`. `selectedId` resets to `null` on filter switch and on `SaveResolved`. `readIds` grows on `AlertSelected` and `MarkAllRead`; it never shrinks (resolved alerts just disappear from the list via the slice). Events are intent-shaped: `FilterSelected`, `AlertSelected`, `MarkAllRead`, `AddNoteOpened`, `NoteChanged`, `ResolveRequested`, `ActionApplyRequested`, `ActionApplyConfirmed`, `ActionApplyCancelled`, `SaveResolved`, `SaveFailed`, `SET_TOAST`, `ErrorDismissed`. Alert data itself (`TriageAlert[]`) is not owned by the SM — it comes from atoms and is passed as a render-time argument. Does not satisfy [[DialogStateMachine]].

**DialogStateMachine**
A shared TypeScript interface (type-level only — no runtime import) satisfied by [[Irrigation Dialog SM]] and [[Config Dialog SM]] (formerly also the now-retired [[Crop Steering Dialog SM]]). Shape: `{ activeTab: TTabId; tabs: TTabStates; status: { kind: 'idle' } | { kind: 'confirm-discard'; pendingTab: TTabId } | { kind: 'applying'; action: string; params: unknown }; toast: string | undefined }`. Lives in `src/dialogs/dialog-sm.ts`. Extracted when the Config SM became the second use. The `applying` variant is consumed by the [[MutationRunController]] — see [[ADR-0015]].

**MutationRunController**
A Lit `ReactiveController` (`src/dialogs/mutation-run-controller.ts`) that owns the **gesture→mutation seam** for stateful dialogs. Dialog event handlers stay synchronous and only dispatch an intent (e.g. `SaveRequested { action, params }`), which moves the [[DialogStateMachine]] `status` to `applying { action, params }`. On `hostUpdated`, the controller runs `host.effects[status.action](status.params)` (effects are a host-exposed `Record<Action, (params) => Promise<void>>`; the `transition` function stays pure), then dispatches `SaveResolved` (→ `idle` + success `SET_TOAST`) or `SaveFailed` (→ `idle` + error `SET_TOAST`), guarding against double-fire while in flight. Because handlers contain no `await`, leaking a rejection or stranding `applying` is structurally impossible — this is the enforced replacement for per-handler `try/catch`. Params travel **in the status** (not in closures) so a post-render effect cannot read sub-state that a handler already cleared. Reference implementation: `irrigation-dialog.ts`; other dialogs adopt incrementally. Failure is a transient toast (no persistent `error`/retry state in v1). See [[ADR-0015]].

## Grow Light Controller

The Config Dialog's Growlights tab: enable/power/sunrise controls plus the plain-entity and AC Infinity configurator pickers. It also **owns the edit surface for the lights-on time** — the crop-steering photoperiod anchor (`IrrigationStrategy.lightsOnTime`). Although `lightsOnTime` remains a _strategy_ field (not a `GrowLightConfig` field), this tab is where the user sets it, because lights-on is conceptually a property of the light schedule. The input is placed **outside** the controller's enable-gate, so a crop-steering-only user with no grow-light controller configured can still set the anchor. Unlike the rest of the tab — which buffers into the [[Shared Environment Draft]] and persists on the dialog's Save via `configure_environment` — lights-on **persists immediately** on change via `updateIrrigationStrategy(id, { lightsOnTime })` (a field-by-field partial merge, so it never clobbers other strategy fields). The [[Steering Tab]] displays lights-on **read-only** with a hint pointing here. See ADR-0026.

## Light Cycle Tracking

An opt-in sub-feature of Crop Steering (`IrrigationStrategy.autoLightTracking`). When enabled, the backend listens for the light sensor's off→on transition and records the time as `detectedLightsOnTime` on the strategy. The VWC coordinator resolves lights-on time as `detectedLightsOnTime ?? lightsOnTime`. The user's manually configured `lightsOnTime` is never overwritten. The `lightsOnTime` value is _edited_ on the [[Grow Light Controller]] tab (Config Dialog); the auto-tracking **toggle** and the `detectedLightsOnTime` **read-out** remain in the Steering tab of the Irrigation Dialog, shown alongside the now-read-only lights-on display.

## Lifecycle Timestamp

A plant stage-start value (`seedling_start`, `mother_start`, `clone_start`, `veg_start`, `flower_start`, `dry_start`, `cure_start`) — the moment a plant entered a stage. Represented as a timezone-aware ISO 8601 datetime string (date _and_ time), never date-only, across input, validation, and wire. The card owns this contract in one place: `lifecycle-timestamp.ts`, with `fromBackend(value)` (backend ISO → `datetime-local` input value, also tolerant of legacy date-only values without a UTC-midnight off-by-one) and `toWire(inputValue)` (input value → verbatim wire string, or `null` when empty). `md3-date-input` displays via `fromBackend`; `mapDialogToApiPayload` serialises via `toWire`. The seam guarantees the format, so there is no "set both date and time" save-time validation — `datetime-local` cannot emit a partial value. The backend stores and returns the same datetime string (growspace_manager ADR-0013). Distinct from drying-tab `date` inputs (`WeightEntry`/`MoistureEntry`), which stay date-only.

## Photoperiod Flip

The event when a growspace's plants transition from veg (18h photoperiod) to flower (12h photoperiod), detected when `Plant.flower_start == today`. Triggers a HA notification and surfaces a **FlowerFlipChip** in the card header.

## FlowerFlipChip

A pulsing warning chip rendered to the left of the Optimal Conditions chip in the secondary chip strip. Visible from the day `flower_start` is reached for any plant in the growspace; persists until explicitly dismissed (dismiss keyed to `growspaceId + flowerStart`). Since editing lights-on moved to the [[Grow Light Controller]] tab (ADR-0026), clicking it opens the **Config Dialog** on the Growlights tab via `openConfigDialog(device, ConfigTab.GROWLIGHT, 'lightsOnTime')` — the chip fires _at flower-flip_ to prompt the user to **set** lights-on, so it must land on the editable tab, not the Steering tab's read-only display. The tab is seeded through the payload's `currentTab` → the dialog's `initialTab`; the third arg is a `scrollToField` deep-link threaded through the dialog to the `<config-growlight-tab>`, which scrolls the lights-on input into view and pulses it once with `var(--primary-color)` (a one-shot `field-pulse`, mirroring the irrigation dialog's field-pulse). The scroll+pulse runs inside the Growlights component itself because the target `[data-scroll-target="lightsOnTime"]` lives in that component's own shadow root.

## Grow Master Dialog

The AI assistant dialog (`grow-master-dialog`). Uses the Design A shell (sidebar rail + sticky header/footer, same structure as Config Dialog and Irrigation Dialog) with three modes switchable via the rail:

All three panels are scoped to the **single growspace** the dialog was opened from. Data from other growspaces is never shown.

- **Chat** — threaded multi-turn conversation backed by a `Conversation Thread`. Left rail shows only threads belonging to this growspace. Composer supports context chips (growspace, time range, sensors) and photo attachment via the existing image pipeline.
- **Briefing** — AI-generated summary scoped to this growspace ([[AI Briefing]]). Left rail lists briefing types and scope filters. Fetched lazily — cached value is reused if present; "Regenerate" forces a fresh fetch.
- **Inbox** — filterable list of [[Triage Alert]]s scoped to this growspace. Alerts are bucketed by Severity: `"danger"` → Action filter, `"warning"` → Watch filter, `"info"` → All only. Detail pane shows AI reasoning (when available) or Bayesian reasons, KPI snapshot, and suggested actions.

## Triage Alert

A persistent record created by the backend [[Alert Monitor]] when a Bayesian binary sensor (`stress` or `mold`) transitions off→on. Always carries Bayesian reasons; optionally enriched with AI reasoning when an AI assistant is configured. Wire format fields (as consumed by `TriageAlertSchema`): `id`, `growspace_id`, `type`, `severity`, `bayesian_reasons`, `ai_reasoning`, `timestamp` (Unix epoch int), `resolved`, `resolution_note`, plus optional `title`, `description`, `kpis`, `suggested_actions`, `snapshot_entity_id`.

**Severity** — the urgency level of a Triage Alert, computed by the backend at serialization time:

- `"danger"` — immediate action required (maps to the **Action** Inbox filter)
- `"warning"` — monitor closely (maps to the **Watch** Inbox filter)
- `"info"` — informational only (visible in **All** only)

Current mapping: `stress → danger`, `mold → warning`.

## Logbook Event

A wire-format record (`LogbookEntrySchema`, a.k.a. `GrowspaceEvent` in legacy code) shown in the [[Growspace Logbook Card]]. Fields: `growspace_id`, `category`, `sensor_type`, `start_time`/`end_time`/`duration_sec`, `severity`, `reasons`, `timestamp`, plus optional `notes`/`images`/`tags`/`plant_id`/`metadata`/`event_id`.

**Logbook Event `severity` is unrelated to Triage Alert `Severity`** (above) — different field, different shape, different meaning. It's a raw number in `[0, 1]` whose meaning depends on the event's `sensor_type`:

- For most sensor types it's a magnitude-of-concern: higher means worse (colored success → warning → error as it falls).
- For **positive-direction metrics** — `sensor_type` values matching `optimal`, `watering`/`water`/`irrigation`, `drain`, or `nutrient` — higher means better (e.g. irrigation severity of 0.95 means "reached 95% of saturation target", a good outcome). These are colored on an inverted scale: `>= 0.9` → success, `>= 0.75` → warning, else → error.

## Conversation Thread

A persistent record of a multi-turn dialogue in Chat mode. Fields: `thread_id` (UUID), `growspace_id`, `messages` (array of `ConversationMessage`), `pinned` (boolean, default false), `updated_at` (Unix ms — set on create and each `sendMessage`). Stored in the `conversationThreads$` atom (keyed by `thread_id`) and persisted to the backend via `growspace_manager/save_conversation_threads`. The active thread per growspace is tracked separately in `activeThreadId$` (keyed by `growspace_id`). Threads are hydrated from the backend each time the [[Growmaster Dialog]] opens.

**Thread retention is per-growspace:** at most `MAX_PINNED_THREADS` (10) pinned threads and `MAX_RECENT_THREADS` (20) unpinned threads are kept per growspace. Eviction is enforced on the frontend before each backend save — oldest unpinned threads (by `updated_at`) are dropped first. Pinned threads are never evicted. Attempting to pin beyond the cap triggers a toast error.

**Thread rail layout:** the Chat panel left rail shows two labeled sections — "Pinned" (only when ≥1 pinned thread exists) and "Recent" (unpinned threads). Pinned threads are sorted by `updated_at` descending within their section.

## Suggested Action Card

A UI element rendered inside an AI chat bubble when the backend returns a [[Suggested Action]]. Shows the action description, target entity, and two buttons: **Dismiss** (removes the card) and **Apply** (calls the HA service via the slice mutator). Only rendered when `suggestedAction` is present in the message.

## Testing

**Fixture Builder**
Domain-keyed test helpers in `src/testing/fixtures.ts` that construct canonical instances of domain types with sensible defaults. Builders: `aPlant(overrides?)` → `PlantEntity`; `aGrowspace(overrides?)` → `{ growspaceId, name, rows, cols }` (a lightweight seed, not a HA entity); `anEnvSnapshot(overrides?)` → `EnvSnapshot`. All builders accept `Partial<T>` overrides merged into defaults — tests express only the delta that matters.

**Card Test Harness**
A setup-eliminator in `src/testing/render-card.ts`: `renderCard(tag, { hass, growspace, atoms })` → `{ element, query, click }`. Hides `customElements.define`, `vi.mock`, `fixture`, and atom pre-seeding boilerplate. Returns generic DOM helpers only — domain-named helpers (`clickChip`, `expectEnvGraph`) are defined locally in each card's test file. Includes `aHass(overrides?)` — a helper that builds a HA-shaped `hass` object (states, callService, callWS, etc.) with sensible defaults for card mounting. `aHass` is infrastructure, not a domain fixture — it does not belong in the [[Fixture Builder]] family.

**Co-location Convention**
Pure module tests (state machines, slices, utilities — anything that does not call `fixture()`) live next to their source file as `src/foo/foo.test.ts`. Tests that mount Lit components via `fixture()` live in `tests/`. The split is enforced by the rule: _if it touches the DOM, it goes in `tests/`_. Applies to new test files only — existing tests are not migrated.

## Seeds & Genetics

**Seed Batch**
A recorded inventory entry for a batch of cannabis seeds. Fields: `batch_id`, `strain_name`, `breeder`, `quantity`, `acquisition_date`, `generation` (e.g. F1, S1, BX1), optional parent strains (`parent_1_strain`, `parent_1_phenotype`, `parent_2_strain`, `parent_2_phenotype`), optional `lineage` string, optional `notes`. Can be sown into a growspace to create plants. Linked to a [[Pollination Event]] via `result_seed_batch_id` when seeds are harvested from that event.

**Pollination Event**
A recorded cross-pollination between a donor plant (male / pollen donor) and a receiver plant (female / seed bearer). Fields: `event_id`, `date`, `donor_plant_id`, `receiver_plant_id`, optional `notes`, optional `result_seed_batch_id` (set when seeds are harvested from this event). The donor is either a [[Live Donor]] or a [[Library Donor]].

**Live Donor**
A pollination donor identified by a live plant's UUID (`plant_id`). The plant is currently tracked in a growspace and appears in the plants list. Distinguished from a [[Library Donor]] by the absence of `||` in the `donor_plant_id`.

**Library Donor**
A pollination donor identified by a strain library entry using the `"strain||phenotype"` key format. Used to record genetic lineage from a pollen source that is not tracked as a live plant. Distinguished from a [[Live Donor]] by the presence of `||` in the `donor_plant_id`.

**Sowing**
The act of linking an existing plant to its origin [[Seed Batch]] (`sow_seed` service). Records which batch a plant was grown from: sets `plant.seed_batch_id`, copies the batch's `generation` into `plant.genetics.generation`, and decrements `batch.quantity` by one. Rejected if `batch.quantity` is already zero. Distinct from physically germinating seeds — sowing is a retroactive provenance annotation on an already-existing plant record. Overwriting an existing link is allowed (e.g. to correct a labelling mistake).

**Unlinking (Seed Batch)**
Clearing a plant's origin [[Seed Batch]] association (`unlink_seed_batch` service). Sets `plant.seed_batch_id` to null. Does not restore batch quantity (the physical seed was used regardless). Does not alter `plant.genetics.generation` (generation may have been set independently or remain as a historical record).

**Plant Sex**
The biological sex of an individual plant: `"male"`, `"female"`, or `"hermaphrodite"`. Stored as `plant.sex` — a per-plant field, distinct from the strain-library `sex` column which records the typical sex of a strain. Determined by observation during the grow and set via the `set_plant_sex` service.

**Seeds-Genetics Tab SM**
The state machine for `seeds-genetics-tab.ts`, extracted into `seeds-genetics-tab-sm.ts`. Owns the tab's interaction state: `activeView` (the active sub-view), `views` (one typed state object per sub-view), `status` (`{ kind: 'idle' }` — no discard guard), and `toast`. Sub-views: `list | add-batch | log-pollination | harvest`. `add-batch` handles both creating and editing a [[Seed Batch]], discriminated by `editingBatchId: string | null` in the view state. `log-pollination` handles both creating and editing a [[Pollination Event]], discriminated by `editingEventId: string | null`. Delete confirmations and the inline Sow form live in the list view's `sub` discriminated union. Async lifecycle (`applying | error`) lives in each sub-view's `sub` — not at root. Validation logic lives in exported pure helpers (`validateBatchDraft`, `validatePollinationDraft`, `validateHarvestDraft`) — not in `transition()`. Does not satisfy [[DialogStateMachine]].

## Print Label

**Label Field**
One of nine configurable data rows that can appear on a printed thermal label: strain name (always shown), phenotype, breeder, lineage, start date, stage & age, plant ID, logo, QR code. Each field except strain name is independently toggled on/off in both the Print Label Dialog and the Batch Print Labels Dialog. Note: the approved design mockup labels these "Breeder" (= phenotype) and "Genetics" (= breeder) — the canonical names in this codebase are phenotype and breeder respectively.

**Label Size**
The physical roll dimensions selected for printing: 50×30, 40×30, 50×50, 50×80, or 50×15 mm. Affects both the frontend preview layout and the `width`/`height` values sent to the Niimbot `print` service.

**Print Density**
User-selectable ink darkness: Light, Normal, or Dark. Mapped to a numeric `density` value for the Niimbot service call.

**QR Target**
The URL encoded in the label's QR code. Options: HA deep link to the plant, or raw plant UUID.

**Label Derivation** (`dialogs/print-label-logic.ts`)
The one place a plant becomes a label: it finds the plant across the active growspaces (by
`plant_id`, falling back to the entity id without its `sensor.` prefix), reads every
[[Label Field]] value off that plant's attributes with the calling dialog's own state as
fallback and the empty string when neither has it, and builds the [[QR Target]] URL. Both
the Print Label Dialog and the Batch Print Labels Dialog read it, so one plant yields one
label whichever dialog is printing — a label that differed between the single and batch
paths is one the grower could not trust. The two dialogs likewise share one printer list,
`getPrinters` from `printer-status-strip.ts`, for the same reason.

**Batch Print Labels Dialog** (`batch-print-label-dialog`)
The multi-plant form for printing the same selected [[Label Field]] choices,
[[Label Size]], [[Print Density]], and [[QR Target]] on every selected plant and
copy. It previews one selected plant at a time and navigates between plants; the
Print Label Dialog previews one plant and offers the same controls for that one
plant.

## Tissue Culture

**Pairing**
A curated association between a Phenotype and a Culture Medium, with grower-supplied notes. It refers to the medium itself rather than one medium version; grouping by medium or phenotype presents the same set of Pairings.
_Avoid_: medium version pairing, separate phenotype pairing

## Nutrients

**Feed & Water Dialog** (`feed-and-water-dialog`)
The combined modal for recording a watering event and managing nutrient inventory and feeding presets. Replaces the standalone `growspace-watering-dialog-ui` and the previous two-tab [[Nutrient Dialog]]. Uses the Design A shell with a three-item left nav rail: **Watering**, **Inventory**, **Presets**. A persistent "Record Watering" footer button is visible on all three tabs. Opened from two entry points with context-aware default tabs: the watering action (plant grid / header) opens on the Watering tab; the nutrient management entry point opens on the Presets tab. Interaction state is owned by [[Feed & Water Dialog SM]].

**Feed & Water Dialog SM**
The state machine for `feed-and-water-dialog.ts`. Extends [[DialogStateMachine]] with `activeTab: 'watering' | 'inventory' | 'presets'`. The Watering tab owns `{ draft: WateringDraft; sub: WateringSubState }` where `WateringDraft` holds `volume`, `selectedPresetId`, and `customNutrients` (ad-hoc entries, hidden behind a toggle by default). The Inventory and Presets tabs carry the same `NutrientTabState` shape as the previous [[Nutrient Dialog SM]]. A `confirm-discard` guard fires when switching tabs while `sub.kind === 'editing'` and the draft is dirty. The "Record Watering" footer button is disabled (blocked) while any tab has `sub.kind === 'editing'` — the cultivator must save or discard the edit first.

**Nutrient Dialog** (`nutrient-dialog`)
Superseded by [[Feed & Water Dialog]]. Previously the standalone modal for managing nutrient inventory and feeding presets.

**Nutrient Dialog SM**
Superseded by [[Feed & Water Dialog SM]]. The state machine for the retired `nutrient-dialog.ts`.

**NutrientStock Type Color**
Each [[NutrientStock]] `type` value maps to a fixed accent color used for the bottle icon in the Inventory master list: `base` → `--primary-color`; `bloom` → `#e91e63`; `calmag` → `#ff9800`; `root` → `#795548`; `additive` → `#9c27b0`; `microbe` → `#00bcd4`. Derived at render time — no user-configurable color field.

**Low Stock**
A [[NutrientStock]] whose fill level (`current_ml / initial_ml`) is ≤ 0.25 (25%). Surfaces as a Stock Indicator in the Nutrient Dialog nav rail. No separate threshold field — computed from existing `current_ml` and `initial_ml`.

**Nutrient Orphan**
A preset item whose `nutrient_id` no longer matches any entry in the current [[NutrientInventory]]. Displayed in the preset's nutrient-mixing table with a warning indicator (amber icon + strikethrough name). The preset is not blocked from saving; the orphan is not silently hidden. The user must manually remove or replace the orphaned item.

**Nutrient Dialog Navigation**
The Inventory and Presets sections each use **drill-down** navigation: selecting an item in the master list replaces the list with a detail view (no side-by-side split). `selectedId !== null` + `sub.kind === 'idle'` = read-only detail; `sub.kind === 'editing'` = edit form. `selectedId === null` + `sub.kind === 'editing'` = new-item form. The dialog's max-width (600px) minus the 72px nav rail leaves insufficient room for a side-by-side split at typical viewport sizes.

**Nutrient Presets Container** (`growspace-nutrient-presets-editor.container`)
Pure pass-through container that subscribes to `nutrientInventory$` and threads the live inventory value into `growspace-nutrient-presets-editor-ui` for dropdown population and [[Nutrient Orphan]] detection. Does not fetch — the [[Nutrient Dialog]] shell owns all fetching (`fetchNutrientInventory`, `fetchNutrientPresets`) on open.

## Design System

**Design Token**
A named design value — colour, type step, radius, elevation, spacing — authored **exactly once** in `src/styles/tokens.ts` as a typed TypeScript constant. Both consumers are generated from it: the lit `css` custom-property block the components read at runtime, and the YAML frontmatter palette in `DESIGN.md` that documents it. Generation runs one way, TypeScript → CSS and TypeScript → YAML, so the doc is a derived artifact and cannot drift from the runtime — the drift that caused #564 and everything after it. A token is reachable from CSS declarations, inline `style=` attributes and gradient stops; reaching it from plain TypeScript means importing the constant, not writing `var()`. See ADR 0035.

**Motion Token**
A duration or easing curve, authored in `tokens.ts` alongside every other [[Design Token]] and named on the MD3 scale — `--md3-motion-duration-short1…4` (50/100/150/200ms), `-medium1,2` (250/300ms), `-long1,2` (400/500ms), plus `--md3-motion-easing-standard` and `-emphasized`. The two easings deliberately hold the _same_ value: MD3's emphasized curve is a two-part spline no single CSS `cubic-bezier()` can express, so Material Web collapses it to the standard curve. The set has existed since #607 but carried `doc: null`, so it reached the runtime and never the design doc — which is why the [[Fill Bar]]s each invented their own timing instead. See ADR 0037.

**Fill Bar**
A proportional readout drawn as a fixed **track** with a scaled **fill** inside it. The track owns the geometry — height, `overflow: hidden`, radius — and the fill is `transform: scaleX(<fraction>)` from `transform-origin: left`, never a `width` percentage; the fill carries no radius of its own, because the track already clips to shape and `scaleX` would distort one. Two sites deviate for reasons recorded at the call site, not here: the tank card's liquid (children pinned to the animated edge) and the strain hue-genetics bar (two flex segments splitting one track, so there is no fixed track to scale against). See ADR 0037.

**Binding Context**
Where a colour literal sits in the code, which decides whether a [[Design Token]] can reach it at all: a CSS declaration inside a `css` template, an inline `style=` attribute in a template, a gradient stop, or a plain JS data string in a viewmodel, constants file or model. The axis colour work is sorted by — hue tells you _which_ token a site wants, binding context tells you whether a token is even available, and only the second predicts whether a migration is mechanical. `var()` is inert in the JS-data context, so those sites import from `tokens.ts` instead.

**Token Fallback Form**
Writing `var(--ha-token, #hex)` rather than a bare token reference, so the site defers to the Home Assistant theme and renders the literal only when HA defines nothing. Correct and intentional wherever the card should follow the user's HA theme. It was also **mandatory** in `src/dialogs/*` until #579 gave the portal a [[Portal Token Scope]]; bare references are fine there now, except for the two [[Card-Only Token]] names. Two failure modes are distinct and tracked separately: the fallback contradicting the token it backs (`var(--primary-color, #03a9f4)` where primary is `#4caf50`, #608), and a literal that equals a _different_ token's value (#580).

**Portal Token Scope**
The `:host` block `growspace-dialog-host` declares, generated from `tokens.ts` as `portalVariables`. The host remains outside the card subtree, even though it is mounted below Home Assistant's root context provider, so it inherits none of the card's custom properties — without this block a bare `var(--font-size-sm)` under `src/dialogs/` resolves to nothing and the text renders at its inherited size. Carries every token except the [[Card-Only Token]] names, with references to those resolved to their card values so nothing in the block depends on a name it does not declare. See ADR 0036.

**Card-Only Token**
A token withheld from the [[Portal Token Scope]] because Home Assistant defines a custom property of the same name — `--divider-color` and `--error-color`, the only two of 94. Inside the card they shadow the user's theme; declaring them on the portal would take the dialogs' dividers and error colour away from that theme too. The shadowing itself is unresolved: renaming them is a migration of its own, tracked with #608.

**Series Slot**
One of four ordinal categorical accent colours (`--series-1` … `--series-4`) used in order for chart series and KPI tile accents. Deliberately ordinal rather than semantic, because the call sites — `_kpiCard` in the Water Analytics tab — assign them positionally, not per metric. Not derived from the primaries with `color-mix` the way the status tokens are: derivation is only approximate, would cost pixel-identity across ~30 sites, and would collapse two distinct tints of the same hue.

**Painted Surface**
A surface whose colour is written as a resolved value rather than a CSS reference — a 2D canvas via `ctx.fillStyle`, a GLSL `vec3`, a `THREE` material. The one [[Binding Context]] no `var()` can reach and the generated `token` map only half reaches, since a [[Token Fallback Form]] entry comes back as the literal string `var(--info-color, #2196f3)`. Painted surfaces read their colours from the DOM immediately before painting, so they follow the Home Assistant theme like everything else. See ADR 0040.

**Paired Legend**
The DOM element that names the colours of a [[Painted Surface]] — a swatch row, a gradient strip, a floating label. The pair is the unit of correctness: a legend and the surface it describes must resolve to the same colour, and because the legend is the reachable half, it is the half that is right whenever they disagree. Tokenising a legend on its own is how the two come apart, which is what happened to the VPD heatmap and the 3D tank before ADR 0040.

**Environment Ramp**
The five-stop scale every environment visualisation shares — `--gm-info-deep`, `--gm-info-color`, `--gm-status-optimal`, `--gm-status-warning`, `--gm-error-color` — running from far-below-target through optimal to far-above. Semantic rather than ordinal, unlike a [[Series Slot]], because each stop means something the call sites act on. The VPD heatmap uses the middle four; the 3D view and its shader use all five. Authored once as role descriptors holding token names, so a canvas, a legend and a uniform cannot hold three opinions about it. Its optimal and warm stops are the status green and the status warning — not the brand accent and not the flowering stage — so a component using the ramp has to compose `status.styles.ts` for those names to be in scope.

**Fixed Dark Ground**
A background the card paints dark _regardless_ of the Home Assistant theme — a glass overlay, a `rgba(0,0,0,x)` scrim, the 3D view's WebGL canvas, or a saturated status fill. It decides which foreground token a site may use: the [[Design Token]]s `--text-primary` … `--text-disabled` defer to the HA theme and resolve to `#212121` under a light one, so on a fixed dark ground they render near-black on near-black. Those grounds take `--on-overlay-primary/-secondary/-muted` and the `--on-primary`/`--on-error` fill roles instead, which hold literal values on purpose. The rule at a call site is not about the hue: look at what the text sits on, and match the foreground's theme-following to the background's. See ADR 0039.

**3D View Accent**
`--accent-3d` and its hover and idle steps, the accent shared by the 3D growspace view's DOM chrome and the three.js scene it controls. `THREE.Color` takes a resolved value, so `var()` cannot reach the scene half — both renderers import the generated `token` map instead, which is what keeps a control and the highlight it produces from drifting apart. The narrow case of the canvas/DOM pairing that a shared authored value can close; the VPD ramp is the wide case, where the scene half is GLSL. See ADR 0039 and #581.

**Accepted Exception**
A colour literal that is permanently correct as a literal, allowlisted in `ACCEPTED_EXCEPTIONS` in `scripts/audit-design-tokens.mjs` by file plus the hexes carrying the accepted role, and so excluded from the migration's zero. Two things qualify: a surface that must _not_ follow the theme (the printed label's ink, a `<video>` letterbox), and [[Illustration Material]]. Keyed by hex rather than line number because line numbers drift; scoped to the role rather than the file so a role-carrying literal added beside one still counts. Distinct from a literal merely out of the audit's reach — a three.js `0x` number or a CSS colour keyword was never in the count. See ADR 0042 §6.

**Illustration Material**
A colour describing what a drawn object is made of rather than what it means — the tank card's slate shell and its rust warning variant, or the three.js scene's floor and housings. It carries no role, nothing else in the card can reuse it, and the semantic bit it appears to carry is held elsewhere (the tank's warning state is in the liquid, not the shell). A token nothing can reuse is not a token, so this is an [[Accepted Exception]] rather than a sub-palette.

**Light Cycle Pair**
`--cycle-day` / `--cycle-night`, the one pair used wherever the light cycle is _reported_ — timeline and logbook entries, the humidity tab's columns, the lights-on/off equipment icon. Day carries the Tertiary "Amber Light" value that already drove the grow-light controller accent, so the report and the control agree. Three different pairs across five call sites before it existed, three of those sites on an Indigo 500 that measures 2.43:1 on `--surface`. See ADR 0042 §2.

**Now Marker**
`--marker-now`, the current-time cursor on the day charts, and the one chart colour deliberately outside the data palette. A cursor crosses every band, so any data hue reads as a band where it overlaps one — and the `#ff9800` both charts used was exactly the P3 band it lands in. See ADR 0042 §1.

## Build

**Publishing Interface**
The single release operation that prepares a card release and validates its stable or prerelease artifact plan. Verification evaluates both channels without publication or repository-history changes. Publication invokes semantic-release, reports `published` or `no-release`, and owns the idempotent follow-up commit and push that remove tagged bundles from `main` or `dev`. GitHub Actions supplies the forge adapter; semantic-release and Git sit behind internal adapter seams.
_Avoid_: release workflow steps, copied publishing-policy checks, release preflight script

**E2E Runtime Harness**
The repository-owned interface for running the Home Assistant Playwright suite. In
managed mode it owns card build, runtime assembly, lifecycle ordering, verification,
failure evidence, and cleanup around a disposable Home Assistant container; in attached
mode it verifies an already-running Home Assistant before invoking Playwright. GitHub
Actions is an adapter that owns only forge checkouts, tool setup, caching, explicit
checkout-root selection, invocation, and upload of the harness's stable artifact directory.
_Avoid_: CI E2E script, GitHub E2E lifecycle

**`__VERSION__`**
Build-time constant injected by the bundler. Holds the card's semver version string for startup logging and diagnostics.

## Cross-repo contract

**Contract Fixture**
The GSM repo's golden growspace payload (`tests/fixtures/contract/growspace_payload.json` there), serialized from a maximally populated growspace, fetched from two refs: GSM `main` and the latest GSM release. Card CI compares its key set against the [[Wire Shape]] tree, with a different verdict per ref — against `main` a fixture key the schema does not declare is drift and fails; against the release ref the check runs the other way, failing only when the schema _requires_ a key the released backend does not send. (Not a strict parse: production schemas strip unknown keys, because [[hassCall seam|hassCall]] throws on parse failure and a strict schema would blank the card on the next backend release. ADR 0031 amends ADR 0029.)

**Backward-Safe Card Change**
A card change whose declared [[Wire Shape]]s require no key the **release-ref** [[Contract Fixture]] lacks, proving it works against the GSM version users actually run — in practice, that every field newer than the release is `.optional()`. The only sanctioned exception to the GSM-first landing order; a PR green on `main` but red on the release ref waits for the next GSM release. Pattern named after the env-clear fix (#439).

**Wire Shape**
A named object on the GSM contract, described **exactly once** as a zod schema in its owning [[Slice]], with its TypeScript type derived via `z.infer` — never a hand-written `Serialized*` twin joined by a cast, which is how fields came to be "present" in TypeScript while zod stripped them at runtime. A Wire Shape declares **every field the backend emits**, including ones the card never reads (marked as such), so the [[Contract Fixture]] diff can tell drift from deliberate omission. Inbound shapes **strip** unknown keys — the only mode where reading an undeclared field is a compile error, since on zod 4 `.passthrough()`/`z.looseObject()` infer an index signature that silently permits it. Outbound request payloads are **strict** instead: the card authors them, so an unknown key is a card-side bug, and stripping one silently drops a field the card meant to send. See ADR 0031.

**Opaque Region**
A licensed hole in a [[Wire Shape]] — a spot left deliberately unvalidated instead of declared field-by-field. Two classes qualify. **Opaque-by-arity**: an open-ended collection whose element count is user-driven (`daily_readings`, `irrigation_tanks`, `sensor_groups`, `active_events`), where a stricter element type would let one malformed row fail the whole `get_data` parse — trading a missing field for a blank card. **Non-GSM**: shapes from a backend the project does not own and the [[Contract Fixture]] cannot reach, such as `HistoryPointSchema` over HA's REST history API. The test is blast radius, not ownership — a singular object the card never reads has no amplification, so it gets declared (`max_daily_readings`). Written as an explicit exemption with its reason at the call site, never as residual `.passthrough()`.
