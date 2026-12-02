# Wave Background

Reusable SVG background from Spacebridge DS. Eighteen thin curves bend slowly,
with an autonomous gold sweep. A fine pointer creates a local deformation and a
fading Primary trail on the curves. The NMS login and DS playground use this
same runtime.

The portable ZIP contains the runtime, styles, a standalone example, optional
color tokens, agent instructions, a hash manifest, LICENSE and NOTICE. It needs
no framework, build step, external animation library or network connection.
The archive uses the DS version recorded in `manifest.json`.

## Quick start

Extract the ZIP and open `example.html`. It works directly with `file://`.
Example options are available through its query string:

- `example.html?theme=dark`: dark palette.
- `example.html?interactive=false`: autonomous waves without pointer effects.
- `example.html?motion=false`: static waves.

For an application, load the shared CSS and script, then mount into an existing
container with a non-zero height:

```html
<!-- Omit tokens.css if the host already supplies Spacebridge DS colors. -->
<link rel="stylesheet" href="wave-background/tokens.css">
<link rel="stylesheet" href="wave-background/wave-background.css">
<script src="wave-background/wave-background.js"></script>

<main id="login-page">
  <div data-wave-ignore><!-- Your form or navigation --></div>
</main>
<script>
  const disposeWaves = sbMountWaveBackground(
    document.getElementById('login-page'),
    { motion: true, interactive: true }
  );
  // Call disposeWaves() when this page/component is removed.
</script>
```

The host sets its own size and background color. The runtime adds a positioned,
isolated clipping context. Decorative waves remain behind the host's content,
ignore pointer hit testing and are hidden from assistive technology.

## API

```js
const dispose = sbMountWaveBackground(element, {
  motion: true,
  interactive: true,
  exclude: '[data-wave-ignore]'
});
dispose();
```

| Option | Default | Behavior |
| --- | --- | --- |
| `motion` | `true` | Enables ambient drift, bending and the gold sweep. `false` also disables pointer effects. |
| `interactive` | `true` | Enables local pointer deformation and the Primary trail. Ambient motion remains independent. |
| `exclude` | `'[data-wave-ignore]'` | CSS selector for foreground areas where pointer effects end. |

`dispose()` is safe to call more than once. Call it when navigating away or
destroying a consuming component. It releases animations, listeners and observers.

The effect uses these existing DS color tokens:
`--primary`, `--text-secondary`, `--gold-light`, `--gold-deep`.
The optional `tokens.css` supplies their current light/dark values plus
`--surface-1` for the standalone example. The package builder generates those
values from `js/tokens.js`; do not maintain a separate palette by hand.

Apply `data-theme="light"` or `data-theme="dark"` to the document or a wrapping
container. The effect follows inherited token values and observes theme changes.

## Angular integration

Copy the runtime and CSS into the application's assets. Add the CSS to the
application's styles and load `wave-background.js` as a classic global script.
Existing DS consumers keep their usual token styles. No npm package is required.

Initialize outside Angular's zone so decorative animation frames do not trigger
application change detection. Dispose when the route/component is destroyed:

```ts
import {
  AfterViewInit, Component, ElementRef, NgZone, OnDestroy, ViewChild
} from '@angular/core';

declare function sbMountWaveBackground(
  root: HTMLElement,
  options?: { motion?: boolean; interactive?: boolean; exclude?: string }
): () => void;

@Component({
  selector: 'app-login-page',
  template: '<main #page><section data-wave-ignore><!-- Login form --></section></main>',
  styles: ['main { min-height: 100svh; background: var(--surface-1); }']
})
export class LoginPage implements AfterViewInit, OnDestroy {
  @ViewChild('page', { static: true }) page!: ElementRef<HTMLElement>;
  private disposeWaves?: () => void;

  constructor(private zone: NgZone) {}

  ngAfterViewInit(): void {
    this.zone.runOutsideAngular(() => {
      this.disposeWaves = sbMountWaveBackground(this.page.nativeElement);
    });
  }

  ngOnDestroy(): void {
    this.disposeWaves?.();
  }
}
```

## Motion and resource behavior

- Gold sweep: 10 seconds. Curve bend: 32 seconds. Whole-ribbon drift: 36 seconds.
- Local deformation: up to 5.5 CSS px within a 110px horizontal radius.
- Pointer response: approximately 100ms. Primary trail fade: 800ms.
- History: four sampled contacts plus the current contact; fixed reusable gradients.
- Idle motion: native SVG/CSS. JavaScript frames run only during local interaction and decay.
- Reduced motion: static rendering, including disabled pointer effects.
- Hidden tab or offscreen host: paused animation and cleared interaction work.
- Touch/coarse pointer: autonomous motion without hover effects.

Keep the approved timings and rendering approach when integrating. The runtime
uses one painted path per curve; filters and duplicate highlight strokes are
not needed. Mount it only on screens that use this background.

## Source, verification and distribution

Source: [Spacebridge DS / Wave Background](https://github.com/susheme/Spacebridge-DS/tree/main/effects/wave-background).
The main DS `@spacebridge-ds/styles` distribution remains CSS-only; this effect's
JS and CSS are distributed together as a separate ZIP in the same DS release.

From a repository checkout:

```sh
python3 tools/package-wave-background.py
python3 tools/package-wave-background.py --check
```

The builder creates `downloads/spacebridge-wave-background-<DS version>.zip` and
its `.zip.sha256` checksum. It reads the version from the DS Nav Bar badge and
copies the actual runtime sources. File order, timestamps and permissions are
fixed, so unchanged inputs produce identical archive bytes. `manifest.json`
contains SHA-256 hashes for the included files.

Browser regression scripts live under `tests/browser/` in the repository. They
cover actual wave pixels and geometry, animation cycles, interaction decay,
themes, reduced motion, narrow screens and cleanup. Validate in the consuming
application too, particularly after changes to its sizing or theme scope.

License: Apache-2.0. Distribute the included LICENSE and NOTICE with the files.
