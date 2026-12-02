# Wave Background

<!-- GEN:BEGIN — собрано `jsc tools/gen-wiki.js` (2026-12-02), между маркерами руками не править -->
**Факты из кода:**
- Файлы: `js/components/wave-background.js` (122 строк) + `css/components/wave-background.css` (25 строк)
- Load order: 56/57 в `index.html`
- Deps: `buttons`, `grid-system`, `toggles`, `banners` (см. `js/_index.js`)
- Используют его: никто
- Public API: нет window-экспортов
- COMP_CSS: `waveBackground`
<!-- GEN:END -->

Decorative background for login and welcome screens. The DS playground and NMS
consume the same source in `effects/wave-background/`.

## Files and ownership

- `effects/wave-background/wave-background.js`: framework-independent SVG runtime.
- `effects/wave-background/wave-background.css`: host and wave rendering styles.
- `js/components/wave-background.js`: documentation and live playground.
- `css/components/wave-background.css`: documentation stage and static thumbnail.
- `effects/wave-background/README.md`: installation, lifecycle and browser checks.

The documentation stage CSS is not the reusable effect stylesheet. Applications
load the effect explicitly on screens that use it; the CSS-only styles package
does not supply the JavaScript runtime.

## API

`sbMountWaveBackground(root, { motion:true, interactive:true, exclude:'[data-wave-ignore]' }) → dispose`

The application owns the container's size and surface. The effect owns its SVG,
pointer response, theme updates and animation lifecycle. Call `dispose()` before
removing the host. Do not copy the implementation into a product or add duplicate
paint strokes for highlights. Preserve the reviewed 18-strand, 10s gold, 32s bend,
36s drift and 800ms trail defaults.

## Playground

Route: `#wave-background`. Wide preview host: `#sb-wave-preview`.
State keys: `theme` (`inherit`, `light`, `dark`), `motion`, `interactive`.
The scoped theme applies only to the preview. System reduced motion always
takes precedence over the Animation toggle.

`playground.onMount(preview,state)` returns the effect's disposer. `SB_PG` calls
it before replacing the preview and on route changes. No persistent DOM observer
or document pointer listener is needed by the documentation page.

Getting Started includes a static preview `#gs-wave-preview`, with the same
runtime and a route-owned disposer. Its download link reads the DS version from
the Nav Bar badge; source code stays under the current DS repository.

## Review

Verify both themes, motion/pointer controls, mobile width and route teardown.
Compare NMS against the approved appearance. Review full cycles and pointer
entry/exit in Chromium and WebKit; a static screenshot cannot establish motion
quality. Keep browser reports with the effect's existing tests.
