# Wave Background integration rules

- Use `wave-background.js` and `wave-background.css` from the same DS release.
  The NMS login and DS playground consume this shared implementation; do not
  create a second renderer in an application.
- Initialize with `sbMountWaveBackground(root, options)`, retain its disposal
  callback, and call it when removing the consuming screen. In Angular,
  initialize outside `NgZone` to avoid animation-driven change detection.
- Give the host a real size and the application's chosen background. Keep
  foreground forms/navigation in `data-wave-ignore` areas or provide `exclude`.
- Use DS tokens for Primary, muted lines and gold stops. Generate the optional
  standalone `tokens.css` from `js/tokens.js`; do not hand-edit its palette.
- Preserve the approved 18 curves, 10s gold sweep, 32s bend, 36s drift and 800ms
  trail decay. Keep one painted path per curve and the bounded contact/gradient
  pool. Avoid duplicate stroke overlays, blur filters or unbounded pointer trails.
- Retain reduced-motion, touch, tab visibility, offscreen pause and disposal
  behavior. There must be no application frame loop after local effects settle.
- Preserve the foreground form instance, keyboard focus and entered values.
  Background animation must not re-render application content.
- Test complete motion cycles and pointer entry/exit in Chromium and WebKit.
  Inspect consecutive rendered frames and native-animation handoffs; a single
  screenshot or a changed DOM attribute is not evidence of smooth animation.
- Check light/dark and scoped themes, reduced motion, narrow screens, repeated
  mounts/disposals and bounded retained memory. Report the engines tested.
- Rebuild the portable ZIP with `python3 tools/package-wave-background.py`
  after changing runtime, styles, examples, tokens or instructions. Run its
  `--check` mode before distribution. Keep LICENSE, NOTICE and manifest intact.
