# Header M

> Header M — скелет; заметки заполняются по ходу работы.

<!-- GEN:BEGIN — собрано `jsc tools/gen-wiki.js` (2026-11-10), между маркерами руками не править -->
**Факты из кода:**
- Файлы: `js/components/header-m.js` (471 строк) + `css/components/header-m.css` (79 строк)
- Load order: 46/54 в `index.html`
- Deps: `buttons`, `popover`, `context-menu`, `tool-bar` (см. `js/_index.js`)
- Используют его: никто
- Public API: `sbMkHeaderM`, `sbMkHeaderMActions`, `sbHeaderMSyncMenu`
- COMP_CSS: `headerM`
<!-- GEN:END -->

## Заметки

—

**14.09.2026:** в доки добавлена заметка Placement: в скроллящемся контейнере хэдэр стоит вне зоны прокрутки (скроллбар не перекрывает его), верхние углы повторяют радиус контейнера. Конвенция — conventions/sticky-headers.md.

**15.09.2026:** More с только-inline действиями скрыт на широком (`is-menu-only`) — см. header-l.md.

Нижний разделитель по умолчанию совпадает с Header L: `--border-width-1` / `--border-soft`. Параметр `divider: false` отключает его явно.
