# Header M

> Header M — скелет; заметки заполняются по ходу работы.

<!-- GEN:BEGIN — собрано `jsc tools/gen-wiki.js` (2026-12-02), между маркерами руками не править -->
**Факты из кода:**
- Файлы: `js/components/header-m.js` (498 строк) + `css/components/header-m.css` (86 строк)
- Load order: 46/57 в `index.html`
- Deps: `buttons`, `popover`, `context-menu`, `tool-bar` (см. `js/_index.js`)
- Используют его: `fieldsets`, `form-login`
- Public API: `sbMkHeaderM`, `sbMkHeaderMActions`, `sbHeaderMSyncMenu`
- COMP_CSS: `headerM`
<!-- GEN:END -->

## Заметки

—

**14.09.2026:** в доки добавлена заметка Placement: в скроллящемся контейнере хэдэр стоит вне зоны прокрутки (скроллбар не перекрывает его), верхние углы повторяют радиус контейнера. Конвенция — conventions/sticky-headers.md.

**15.09.2026:** More с только-inline действиями скрыт на широком (`is-menu-only`) — см. header-l.md.

Нижний разделитель по умолчанию совпадает с Header L: `--border-width-1` / `--border-soft`. Параметр `divider: false` отключает его явно.

## Optional subtitle

`sbMkHeaderM({ title, subtitle, slotLeft, slotRight, divider })` supports a
subtitle below the headline. The playground exposes a **Subtitle** toggle.
The subtitle uses Body M and `--text-secondary` (#8798AD in the light theme).
The heading stack uses `--gap-vert-s`: 8px at every breakpoint. With a subtitle,
the header and its left slot can grow vertically; long subtitles wrap.
Without a subtitle, existing row-height constraints remain unchanged.

The title retains H6 typography and horizontal ellipsis. Vertical padding adds
space for glyph descenders outside the font's line box, preventing clipping.


## Размер кнопок действий

`sbMkHeaderMActions({ inline, more, size: 'm' })` задаёт Button M (32px)
для inline-кнопок и More. По умолчанию фабрика DS сохраняет `size: 'l'` (40px).
В NMS передаётся `size: 'm'`. Для кнопок в произвольных слотах используйте
`sbMkButton({ size: 'm', … })`; не переопределяйте геометрию через CSS хедера.
