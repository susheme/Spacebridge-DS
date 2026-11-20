# DevOps Pipeline Manager — local GUI

Open `demo/dpm/index.html` directly in a browser. No build, server, network or dependencies required. Assets and components are loaded from this checkout. Interface language: English, matching DS and domain terminology.

Implemented: overview by setup; test/update configuration and review; local demo run creation; history search/status filters and run details; version preset creation; searchable test inventory and saved suites; missing test IDs; partial functional duration estimates; reuse of run snapshots; strict presets from successful demo runs; recurring weekly schedule with preview and possible overlap warnings; light/dark mode. Browser storage key: `dpm-demo-v1`.

## Existing DS

Uses `sbMkPage({ panel: true })`, `sbMkSideNav`, `sbMkHeaderL` (all screens), `sbMkSectionHeader`, `sbMkNavBar`, `sbMkButton`, `sbMkCard` with `sbMkCardHeader`, `sbMkTextField`, `sbMkCheckbox`, `sbMkTableFull` and the repository's typography, colors, dimensions and icons. `app.css` provides application layout and responsive composition; no shared DS component was modified.

## New application UI

The weekly setup planner is new application-specific UI, not a registered DS component: seven weekday columns, setup rows, run windows and possible-overlap indicators. Its content uses DS typography and tokens. The run summary and configuration flow are compositions of existing cards and buttons.

## Explicit prototype assumptions

- All data is illustrative. No Jenkins, GitLab, test-orchestrator or ReportPortal requests. Queued runs stay queued; no fabricated live execution.
- Schedule uses a recurring week in the displayed browser time zone; rules are saved only after review. All windows use 60 demo minutes, to be replaced by Jenkins history. No reservation or setup lock. Midnight spillovers and multi-day runs need a later timeline iteration.
- Component inventory (PHS, MCD, NCC, NMS) is illustrative; version values are editable text, not a live GitLab inventory. Traffic XLSX entries represent inventory items, not a working XLSX importer.
- Update-only is a demo flow pending orchestrator confirmation. Release assembly remains an explanatory screen until workflow rules are agreed.
- Strict snapshots are allowed only for Passed demo runs; failed/partial policy remains open. Run snapshots preserve version/test values when reused.
- Storage is local to this browser. No backend, authentication or multi-user synchronization.

## Validation

Run from repository root:

```
/System/Library/Frameworks/JavaScriptCore.framework/Versions/A/Helpers/jsc demo/dpm/smoke.js
/System/Library/Frameworks/JavaScriptCore.framework/Versions/A/Helpers/jsc tests/run.js
```

Smoke renders all screens using actual DS factories, then reviews and submits a local demo run. Browser layout verification is recorded below.

Overview groups content under three Section Headers: Setups, Recent runs (latest five, no filters), Configurations. Setup and configuration entities use Cards with Card Header; the recent-run table sits directly in the Page panel. Full search and filtering remain in History.

Card Header right slots use Text Badges (`sbMkBadgeText`) for setup cards and run details. Run tables use Badge-Status Mini. Section Header actions use Secondary Mini buttons.

Section Header actions retain Secondary Mini styling with an application-scoped `max-width: none` and `flex-shrink: 0`: full navigation labels exceed the shared Mini width cap. Shared Buttons styles are unchanged.

Responsive shell: below 1024px the desktop Side Navigation is replaced by a Nav Bar menu icon. The same navigation opens in the DS Overlay (Escape, backdrop dismissal, focus trap). A close button is included. Above 1024px the sidebar returns; crossing the breakpoint closes the overlay. Page minimum width is relaxed locally so the phone layout fits; tables and the weekly planner scroll within their own regions. Cards form a single column on phones.

Navigation uses the sidebar (mobile menu on narrow screens), without Breadcrumbs. All screen headings use Header L. Browser Back/Forward restore section and contextual panel state within the current session.



Header L uses Symbol Badges “Info Pop-up” (`SB_SVG.infoPop`) with the native Paragraph Tooltip (`sbMkTooltip`) on hover or keyboard focus. Each section has a short contextual description; the symbol has no Button wrapper. The New run action has a trailing add-line icon.

The Overview calendar opens a read-only weekly schedule in the DS Overlay. View schedule in the New run overlay closes that window and navigates to Schedule. They preserve the current section, sidebar selection, scroll and form values. Escape, close and backdrop return to the same context. Schedule in Side Navigation opens the full editor.

## Contextual navigation

- Run links open a DS Side Panel over the current section; the list, filters and page scroll remain in place.
- New run / Configure run / Use for run open an Overlay form, preserving the originating section. Submission shows the new run in Side Panel.
- Reuse configuration fills a draft with the exact version/test snapshot; it does not add presets or suites to the library.
- Releases shows successful runs in a contextual panel.
- Named text-field drafts persist across rerenders, theme changes and navigation during the session. This is in-memory draft persistence, not recovery after reload.
- Browser history stores section, panel and review state without changing the URL (avoids the DS documentation hash router). Library actions explicitly labelled View all still navigate.

Validated in Chromium: details from Overview, reuse without library writes, submit without changing section, theme/day changes preserving input, browser Back/Forward, return to draft, and mobile run form.

Side Navigation contains destinations only. New run is a contextual action in screen Headers and setup cards, not a navigation item (including mobile navigation).

Schedule uses the native left-aligned Sub Nav + Segment Menu: Weekly schedule and Recurring runs. New run is one shared form with Run now and Repeat weekly modes. Repeat weekly adds days, time and the browser time zone, then reviews and saves a rule without starting a run. Recurring runs lists rules with Edit, Disable/Enable and Remove actions; Add recurring run opens the shared form in weekly mode. Editing updates the existing rule. Disabled rules do not appear on the timeline. Weekly update-only is unavailable pending orchestrator confirmation. No nested overlay windows are allowed.

Unified flow verified in Chromium at 1440px and 390px: required time validation, day changes retain time, creating a rule does not create a run, editing does not duplicate it, disabling removes it from the timeline, and Run now still creates one demo run. Desktop and mobile screenshots inspected; 23 DS checks and DPM smoke pass. No new shared DS components added for this flow.

New run uses the shared Fieldsets Two Line View with Header L and Action Bar. Its stable height is min(800px, viewport minus 16px top/bottom insets) across modes and review. Only the Fieldsets body scrolls; header, close button and footer stay visible. A stable scrollbar gutter prevents content-width jumps.

New run configuration is grouped into Execution, Configuration and (when enabled) Weekly schedule. Setup/preset/suite use native live Selector fields with side labels. The review step shows setup, versions, tests and timing in Fieldsets sections. Cancel/Back and Review/Start/Save live in the native Action Bar. No new DS component was added for this migration. Chromium verification covers selector changes, weekly create/edit, enable/disable, immediate run, 390px layout and stationary footer during inner scroll.

Typography audit: form/filter labels use sb-field-label consistently; test duration metadata uses sb-sub; Section Headers, tables and navigation retain their native DS typography. Text fields preserve DS maximum widths. Form Notification Bar text wraps locally in DPM so narrow cards do not truncate explanatory text. Checked all six destinations at 1440px and 390px, including label styles and horizontal overflow.

Theme switching reuses core toggleTheme and the original #themeBtn styles/animations, including yellow moon, shared sb-theme persistence and no application rerender.

New run dialog: desktop width 833px, height 800px; constrained to viewport with outer insets on smaller screens, with inner scrolling.

Breadcrumb wrapper uses flex alignment and a body-line-height minimum so icon-only Overview and text paths reserve the same height without inline baseline shifts.

Releases explicitly marks build functionality as unavailable and lists successful runs directly. Run details allow inspection and saving a strict version preset; a passed run is not presented as an approved release.
