# GUI composition with Spacebridge DS

## Choose the shell first

Build applications from the DS's page-level components as well as its controls. A column of Buttons is not Side Navigation; a heading plus a button is not Header L.

| Responsibility | Factory |
| --- | --- |
| Global product bar | `sbMkNavBar` |
| Page width, gutters and panel surface | `sbMkPage({ panel: true })` |
| Application sections and selected route | `sbMkSideNav({ embedded: true, tree })` |
| Main screen title and actions | `sbMkHeaderL` |
| Subordinate screen title and actions | `sbMkHeaderM` / `sbMkHeaderS` |
| Section label and local actions | `sbMkSectionHeader` |
| Individual entity card | `sbMkCard` |

## Panel composition

```js
const screen = sbMkPage({
  panel: true,
  content: sbMkHeaderL({
    title: 'Overview',
    slotRight: sbMkButton({
      label: 'New run', variant: 'primary',
      attrs: 'data-action="new-run"'
    })
  }) + '<div class="app-panel-scroll">' + content + '</div>'
});
const navigation = sbMkSideNav({
  embedded: true,
  tree: [{ label: 'Overview', selected: true,
           onClick: "navigateTo('overview')" }]
});
```

Put Nav Bar above the application body. Place Side Navigation alongside Page. Keep the panel Header outside `.app-panel-scroll`. The host provides a bounded height, `min-height: 0` on flex ancestors, and `overflow: auto` on the content area. Follow `conventions/sticky-headers.md` for scroll ownership.

When navigation removes the focused control, focus the destination heading with `tabindex="-1"` and `.sb-focus-destination`. Return focus to the initiating control when it is still available. A scroll region that needs a Tab stop uses `.sb-scroll-region` with an accessible label. Its keyboard focus appears along the top edge of the region. Interactive controls keep their own focus indicators.

Do not replace Page's width and gutter tokens with arbitrary page widths. Host overrides may remove a Header's demo max-width or align its upper corners to the panel. Keep these overrides scoped to the application.

## Navigation Bar

Use structured `logo`, `logoCompact`, `logoTitle`, and `rightSlot`. The title is caption typography, not another page heading. Theme switching uses `sbMkButton({ icon: 'sun-line' })` / `moon-fill`, with an accessible label. Do not add decorative notification or language controls without implementing their behavior.

## Composition checklist

- Map every shell role and control to an existing factory before writing markup.
- Use the selected route to drive Side Navigation's selected state and the screen Header title.
- Card titles use `sbMkCardHeader` in the `header` slot. A Section Header inside a card belongs in `body`, where Cards supplies the insets. Do not put a Section Header directly in the edge-to-edge `header` slot. Avoid duplicate headings for the same section.
- Use DS typography, color and dimension tokens; application CSS should primarily arrange components.
- Check narrow layouts, long names, empty/disabled states and menu clipping.
- Run structural tests separately from browser layout verification; report what was actually checked.
- List genuinely new application-specific widgets, with their reason and dependencies.

Local example: `demo/dpm/index.html`, `demo/dpm/app.js`, `demo/dpm/app.css`. This example demonstrates composition; its domain data and schedule are prototypes, not shared DS contracts.

## Card heading placement

```js
// Card title: Card Header owns its padding.
sbMkCard({
  header: sbMkCardHeader({ title: 'Setup Alpha' }),
  body: content
});

// Section bar inside a card: the body owns the outer padding.
sbMkCard({
  body: '<div class="app-stack">'
    + sbMkSectionHeader({ slotLeft: '<span class="sb-caption">Run history</span>' })
    + content + '</div>'
});
```

`app-stack` only supplies vertical gap via DS tokens. Do not compensate for a wrong slot by overriding the shared Cards or Section Header CSS.

## No nested overlays

An overlay window must not open a second overlay above itself. Close or replace the current window, or navigate to the appropriate application section while retaining the draft. This includes contextual Side Panels hosted in Overlay. A tooltip is a non-modal hint, not another overlay window. Example: View schedule from the New run overlay closes the form and navigates to Schedule; the Overview calendar may open a schedule preview because no overlay is active.

Form informational notes use Notification Bar (`sbMkNotifBar({type: "info", align: "left", text})`), with the default icon and no link. This is the selected treatment for short explanations such as DPM update-only support.

Form field and control-group labels (including When, Action, Repeat on and filter labels) use `sb-field-label` with its native color. Do not substitute uppercase `sb-caption` or add muted-color overrides. Preserve caption headings inside actual Section Headers.

## Theme switching standard

Projects using Spacebridge DS must reuse the DS theme control: `sbMkButton` with `id="themeBtn"`, sun-line in light mode and moon-fill in dark mode; invoke the shared `toggleTheme()` from `js/core.js`. Load `css/layout.css` for its icon animation/color rules and `css/reset.css` for `theme-switching`. Do not replace this with a plain data-theme toggle or rerender the page during the animation.

The sun inherits the Button primary color; the dark-mode moon uses `--warning`. Outgoing animation: 200ms, rotation ±180°, scale 1→0.4, fade out. Incoming: 350ms, reverse rotation/scale with the DS easing. Theme changes between the phases; transitions are temporarily suppressed to prevent flashing. Persist/recover `sb-theme` before first paint. Keep one themeBtn per page and an accessible button label. Verify both directions, colors, animation phases and draft/scroll preservation.

Card Header belongs only to actual Cards. Overlay window headings use Header L/M/S/XS; do not turn a whole window into a Card just to reuse Card Header. Keep the window heading outside its scrolling content.

Choose Cards by semantic role, not by a visible border or grouped data. In DPM, setup/recurring-rule summaries are entity Cards. Version preset summaries and the creation form are framed sections, sharing the Save selection frame style. History tables, inventory, schedule timelines, creation forms, release descriptions and run details are sections or panel content, not Cards. Do not use a generic card helper as the default layout wrapper. Search belongs in Header L/M, never in Section Header; Card Header is only for genuine Cards.

Feedback uses DS Banner/Notification Bar with explicit info/success/warning/error type. No custom notice surfaces. Required/invalid inputs use native critical state, field subscription and aria-invalid; keep values and clear the error after valid input. Render feedback in the active modal when applicable, not behind its scrim. Empty search results and ordinary metadata remain content.

Searchable data sections in DPM use Header M with native Search Bar in slotRight. Section Header is the caption bar for grouping; do not place Search Bar in it.

DPM Cards use the default DS appearance, including Shadow-S. Do not pass border:true or override Card shadows, padding, radius or header styling without an explicit request. A framed form section is not a Card.

## Dynamic content motion

When adding/removing rows, rules, inline editors, template panels, tree branches or form feedback, preserve the user's scroll position, draft and focus. Animate both entry and exit, including the occupied layout space; do not remove the old content before its exit can run. Animate only affected content, not the entire page. Existing DS overlays/menus retain their native transitions. Support rapid reversals and prefers-reduced-motion, with no stale snapshots, duplicate IDs or interactive departing controls. Focus new fields with preventScroll, then reveal them with the smallest necessary scroll after expansion. Verify first/last item, populated/empty state, opening/closing, repeated clicks and mobile in the browser. Section Headers keep the DS height even with actions; never lift height constraints to accommodate buttons.

NMS reference: `demo/nms-terminals/app.js`, captureMotion/transitionContent/refreshEditor. Configuration uses Header M without divider inside the scrollable Fieldset body; Header L and Action Bar stay outside it.
