# Applications built with Spacebridge DS

Before implementing or changing an application GUI, read [GUI composition](../docs/wiki/infra/gui-composition.md), the relevant component wiki pages, and the component factory APIs.

Start the component audit with the application shell, not the form controls:

1. Page: `sbMkPage`, with `panel: true` for a panel layout when requested.
2. Global navigation: `sbMkNavBar`, with structured logo/title/right slots.
3. Section navigation: `sbMkSideNav`; do not approximate it with a column of Buttons.
4. Screen heading: `sbMkHeaderL` for the main screen; choose Header M/S for subordinate screens.
5. Section heading: `sbMkSectionHeader`; do not substitute a bare heading for a DS section header.
6. Card titles: `sbMkCardHeader` in `sbMkCard({ header })`. Section Header inside a card: place it in `body` to retain card insets, not in the edge-to-edge header slot.
7. Only then select Tables, fields, selectors, buttons and feedback.

Use real factories, not copied component HTML or locally restyled replacements. Page CSS owns arrangement, sizing, responsive behavior and scroll boundaries; the DS owns typography, surfaces and component states.

Before delivery verify the shell contains the actual Page, Navigation, Side Navigation and Header classes, not just visually similar elements. Report new application-specific UI separately from existing DS compositions. Do not call a GUI visually verified after DOM-only tests.

Shared component changes require the user's authorization under the repository rules. New application functionality explicitly requested by the user is authorized; identify additions in the handoff.

For interactive symbols in Headers, check the whole composition: center the trigger with inline-flex, remove SVG baseline space (`display: block`), prevent shrink, set the appropriate cursor, and keep keyboard focus visible. Hover/focus overlays must not change layout dimensions. Check normal, hover and keyboard-focus states; DOM smoke tests alone do not verify alignment or clipping.

## No nested overlays

An overlay window must not open a second overlay above itself. Close or replace the current window, or navigate to the appropriate application section while retaining the draft. This includes contextual Side Panels hosted in Overlay. A tooltip is a non-modal hint, not another overlay window. Example: View schedule from the New run overlay closes the form and navigates to Schedule; the Overview calendar may open a schedule preview because no overlay is active.

Informational explanations inside forms use native Notification Bar (`sbMkNotifBar`): type info, align left, default icon, no link. Use this instead of the larger Banner for notes such as update-only support.

Form field and control-group labels (including When, Action, Repeat on and filter labels) use `sb-field-label` with its native color. Do not substitute uppercase `sb-caption` or add muted-color overrides. Preserve caption headings inside actual Section Headers.

## Theme switching standard

Projects using Spacebridge DS must reuse the DS theme control: `sbMkButton` with `id="themeBtn"`, sun-line in light mode and moon-fill in dark mode; invoke the shared `toggleTheme()` from `js/core.js`. Load `css/layout.css` for its icon animation/color rules and `css/reset.css` for `theme-switching`. Do not replace this with a plain data-theme toggle or rerender the page during the animation.

The sun inherits the Button primary color; the dark-mode moon uses `--warning`. Outgoing animation: 200ms, rotation ±180°, scale 1→0.4, fade out. Incoming: 350ms, reverse rotation/scale with the DS easing. Theme changes between the phases; transitions are temporarily suppressed to prevent flashing. Persist/recover `sb-theme` before first paint. Keep one themeBtn per page and an accessible button label. Verify both directions, colors, animation phases and draft/scroll preservation.

Search is built with `sbMkSearch`, not a Text Field with a Search label. For searchable cards, place it in the Card Header right slot; let the header wrap on narrow widths. Preserve both the query and the filtered results across rerenders.

Card Header belongs only to actual Cards. Overlay window headings use Header L/M/S/XS; do not turn a whole window into a Card just to reuse Card Header. Keep the window heading outside its scrolling content.

Choose Cards by semantic role, not by a visible border or grouped data. In DPM, setup/recurring-rule summaries are entity Cards. Version preset summaries and the creation form are framed sections, sharing the Save selection frame style. History tables, inventory, schedule timelines, creation forms, release descriptions and run details are sections or panel content, not Cards. Do not use a generic card helper as the default layout wrapper. Search belongs in Header L/M, never in Section Header; Card Header is only for genuine Cards.

Feedback uses DS Banner/Notification Bar with explicit info/success/warning/error type. No custom notice surfaces. Required/invalid inputs use native critical state, field subscription and aria-invalid; keep values and clear the error after valid input. Render feedback in the active modal when applicable, not behind its scrim. Empty search results and ordinary metadata remain content.

Searchable data sections in DPM use Header M with native Search Bar in slotRight. Section Header is the caption bar for grouping; do not place Search Bar in it.

## Review before and after GUI changes

Before editing, read applicable CLAUDE.md files, the component wiki, its factory API and actual DS examples. Identify each block's semantic role and the matching component. An arbitrary HTML slot accepting markup is not evidence that the composition is supported by the DS. Audit all equivalent uses in the application before choosing a fix.

Before delivery, review the diff for component selection, slot use, custom CSS overrides and consistency with the user's latest decisions. Then exercise the changed states and inspect browser screenshots at desktop and mobile widths. Passing structural tests does not establish design correctness. Report only the checks actually performed.

DPM Cards use the default DS appearance, including Shadow-S. Do not pass border:true or override Card shadows, padding, radius or header styling without an explicit request. A framed form section is not a Card.

## Dynamic content motion

When adding/removing rows, rules, inline editors, template panels, tree branches or form feedback, preserve the user's scroll position, draft and focus. Animate both entry and exit, including the occupied layout space; do not remove the old content before its exit can run. Animate only affected content, not the entire page. Existing DS overlays/menus retain their native transitions. Support rapid reversals and prefers-reduced-motion, with no stale snapshots, duplicate IDs or interactive departing controls. Focus new fields with preventScroll, then reveal them with the smallest necessary scroll after expansion. Verify first/last item, populated/empty state, opening/closing, repeated clicks and mobile in the browser. Section Headers keep the DS height even with actions; never lift height constraints to accommodate buttons.

## Compact dropdown labels

Avatar and other compact dropdowns use short action or destination labels (for example, `About` and `Log out`), without explanatory sentences or connection-status metadata. Use native DS Context Menu cells and Popover geometry, as in the language dropdown. Put explanations in the destination view or Info Footer; do not widen the menu to fit them.


Continuous decorative animation must be reviewed over time, including a full
loop and hover-boundary crossings. Check frame sequences for flashing and
repeated state toggles. A static screenshot, changing coordinates, or passing
structural tests does not establish smooth animation. State the tested browser
and do not claim cross-browser verification without evidence.
