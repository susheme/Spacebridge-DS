# Form Login

<!-- GEN:BEGIN — собрано `jsc tools/gen-wiki.js` (2026-12-02), между маркерами руками не править -->
**Факты из кода:**
- Файлы: `js/components/form-login.js` (76 строк) + `css/components/form-login.css` (39 строк)
- Load order: 55/57 в `index.html`
- Deps: `fieldsets`, `header-m`, `input`, `buttons`, `action-bar`, `banners` (см. `js/_index.js`)
- Используют его: никто
- Public API: `sbMkLoginForm`
- COMP_CSS: `formLogin`
<!-- GEN:END -->

Login composition based on the designer's Form-Login.pdf and layout supplied
on 1 December 2026. Available in DS navigation under Layout → Form Login.

## API

`sbMkLoginForm({ id, title, caption, recovery, errors, username, password })`

- `id`: unique prefix for the form, fields, feedback and submit button.
- `title`: Header M text; default `Login`. A user-line L icon sits on the right.
- `caption`: separate Caption below the header divider; default `Network Management System`.
- `recovery`: optional question-line S + DS Link; default false to match the PDF.
- `errors`: username/password field messages and a credentials boolean.
- `username`, `password`: initial values; HTML-escaped. Do not persist passwords.

The native Fieldset provides the surface, radius-16 and Shadow-L. Header M,
Text Fields, Notification Bar, Link and Action Bar are built with DS factories.
The password input uses type=password without decorative input icons, per PDF.
Labels use the shared Title S style with 8px spacing above the controls.
Required markers use the error token. The action spans the available inner width.

## Geometry

Width: `--fieldset-login-min-width` to `--fieldset-login-max-width` (320–384px).
Height: auto, bounded by `--fieldset-min-height` and `--fieldset-max-height`
(320–800px). These are the general height tokens explicitly supplied in the
layout, not the separate 640px login max-height token.
Padding: 0 vertically, 16px horizontally. Gap: `--gap-vert-m`.
Header and Action Bar provide their own vertical padding. Content can scroll
inside the height limit. The consumer controls page placement and viewport fit.

Playground controls: recovery link, default/required/invalid state.
The factory prevents form navigation but does not authenticate. Consumers attach
a submit handler; recovery behavior is also owned by the application.
Validation subscriptions and the notification expand/collapse smoothly with
prefers-reduced-motion support.

## NMS

`demo/nms-terminals/auth.js` consumes the factory with recovery enabled to retain
the requested link. Credentials remain admin/admin for the local demo. On very
narrow screens the host permits the form to fit within the page gutters rather
than enforcing a 320px width that would overflow the viewport.

Decorative waves belong to the NMS host, not this DS form. Their autonomous gold
sweep and local Primary pointer trail preserve the form instance, focus and
draft. See the [NMS background implementation and browser checks](../../../demo/nms-terminals/README.md#login-background).
