# Design System vs Material overrides: gaps

How the Angular Material components that the classic theme customises
(`projects/cdk/assets/styles/material`) are covered by the
[Spacebridge Design System](https://susheme.github.io/Spacebridge-DS/) and by
the library's new-design styles (`projects/cdk/assets/styles/next`).

Compared on 2026-11-01. Every Material component also takes the new design's
palette (`next/_material.scss` applies it to all of them), so an uncovered one
is not left in classic colours - it keeps Material's default shape, sizes and
spacing instead of a DS design.

Links per component:

- **Angular Material**: the component as the apps use it - API, states,
  variants and live examples.
- **Material 3 guideline**: Google's design guidance for the same component,
  where one exists - anatomy, measurements, states.
- **DS**: the component's page in the Spacebridge DS, where it has one.

## 1. Missing from the DS

Styled in the classic theme, with no page in the DS - nothing for the new
design to follow.

| Component | Classic override | New design today | Used in | Angular Material | Material 3 guideline |
|---|---|---|---|---|---|
| Datepicker (calendar) | `mat-datepicker.scss` | Styled without a DS design (`_datepicker.scss`) | Date / time fields (events filter) | [Datepicker](https://material.angular.dev/components/datepicker/overview) | [Date pickers](https://m3.material.io/components/date-pickers/overview) |
| Timepicker | `mat-timepicker.scss` | Styled as the DS dropdown card (`_select.scss`) | Date / time fields | [Timepicker](https://material.angular.dev/components/timepicker/overview) | [Time pickers](https://m3.material.io/components/time-pickers/overview) |
| Expansion panel / accordion | `mat-expansion.scss` | Not styled | Only the cdk's ui-demo | [Expansion Panel](https://material.angular.dev/components/expansion/overview) | None (no M3 component) |
| Stepper | `mat-stepper.scss` | Not styled | Not used | [Stepper](https://material.angular.dev/components/stepper/overview) | None (no M3 component) |
| Option groups (`mat-optgroup`) | `mat-optgroup.scss` | Not styled | Selects with grouped options | [Select: creating groups of options](https://material.angular.dev/components/select/overview#creating-groups-of-options) | [Menus](https://m3.material.io/components/menus/overview) (closest) |
| Chip input (`mat-chip-grid` with its input) | `mat-chips.scss` | Not styled; the DS [Chips](https://susheme.github.io/Spacebridge-DS/#chips) and [Tags](https://susheme.github.io/Spacebridge-DS/#tags) pages show display chips only | Storage number-list editor | [Chips connected to an input field](https://material.angular.dev/components/chips/overview#chips-connected-to-an-input-field) | [Chips](https://m3.material.io/components/chips/overview) (input chips) |

## 2. In the DS, not yet in the new-design styles

The DS has a design; the library has not implemented it yet.

| Component | Classic override | DS page | Used in | Angular Material | Material 3 guideline |
|---|---|---|---|---|---|
| Checkbox | `mat-checkbox.scss` | [Checkbox](https://susheme.github.io/Spacebridge-DS/#checkbox) | app-host plugin upload / delete dialogs (8 checkboxes) | [Checkbox](https://material.angular.dev/components/checkbox/overview) | [Checkbox](https://m3.material.io/components/checkbox/overview) |
| Radio | `mat-radio.scss` | [Radio](https://susheme.github.io/Spacebridge-DS/#radio) | Storage boolean, enum and identityref editors | [Radio Button](https://material.angular.dev/components/radio/overview) | [Radio button](https://m3.material.io/components/radio-button/overview) |
| Tooltip | `mat-tooltip.scss` | [Tooltips](https://susheme.github.io/Spacebridge-DS/#tooltips) | Everywhere: `matTooltip` on icon buttons, alarms, form hints | [Tooltip](https://material.angular.dev/components/tooltip/overview) | [Tooltips](https://m3.material.io/components/tooltips/overview) |
| Chips | `mat-chips.scss` | [Chips](https://susheme.github.io/Spacebridge-DS/#chips) | `_tags.scss` covers DS Tags (`mat-chip-set`) only | [Chips](https://material.angular.dev/components/chips/overview) | [Chips](https://m3.material.io/components/chips/overview) |
| Multi-select checkmarks | `mat-core.scss` (pseudo-checkbox) | [Checkbox](https://susheme.github.io/Spacebridge-DS/#checkbox) | Multi-select dropdowns | [Select: multiple selection](https://material.angular.dev/components/select/overview#multiple-selection) | [Checkbox](https://m3.material.io/components/checkbox/overview) |

## 3. Covered by both

A DS design and the library's new-design styles both exist.

| Classic override | DS page | New-design styles |
|---|---|---|
| `mat-select.scss`, `mat-autocomplete.scss`, option rows in `mat-core.scss` | [Selectors / Dropdowns](https://susheme.github.io/Spacebridge-DS/#selectors) | `_select.scss` |
| `mat-slide-toggle.scss` | [Toggles](https://susheme.github.io/Spacebridge-DS/#toggles) | `_slide-toggle.scss` |
| `mat-menu.scss` | Context Menu | `_menu.scss` |
| `mat-dialog.scss` | Dialogues | `_dialog.scss` |
| `mat-tabs.scss`, `mat-button-toggle.scss` | Tab Bar, Segment Menu, [Navigation Bar](https://susheme.github.io/Spacebridge-DS/#nav-bar) | `_tab-bar.scss`, `_segment-menu.scss`, `_nav-bar.scss` |
| `mat-table.scss`, `mat-sort.scss`, `mat-paginator.scss` | Table, Table Footer, Pagination | `_table.scss` |
| `mat-list.scss` | List | `_list.scss` |
| `mat-sidenav.scss` | [Side Navigation](https://susheme.github.io/Spacebridge-DS/#side-navigation), Side Panel | `_side-nav.scss`, `_events-panel.scss` |
| `mat-snackbar.scss` | Snackbar, Toast | `_snackbar.scss`, `_toast.scss` |

## Suggested order

1. **Tooltip, checkbox and radio**: the DS has their designs and the apps use
   them today - implement in the library.
2. **DS Chips and the chip input**: the input needs a DS design first.
3. **Datepicker, timepicker and option groups**: ask for DS designs, so the
   current styling can be checked against a spec.
4. **Expansion panel and stepper**: only once an app uses them.
