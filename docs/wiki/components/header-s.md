# Header S

> Header S — скелет; заметки заполняются по ходу работы.

<!-- GEN:BEGIN — собрано `jsc tools/gen-wiki.js` (2026-12-02), между маркерами руками не править -->
**Факты из кода:**
- Файлы: `js/components/header-s.js` (464 строк) + `css/components/header-s.css` (173 строк)
- Load order: 45/57 в `index.html`
- Deps: `buttons`, `popover`, `context-menu`, `tool-bar`, `search-bar` (см. `js/_index.js`)
- Используют его: `side-panel`
- Public API: `sbMkHeaderS`, `sbMkHeaderSActions`, `sbHeaderSSyncMenu`
- COMP_CSS: `headerS`
<!-- GEN:END -->

## Заметки

—

**14.09.2026:** в доки добавлена заметка Placement: в скроллящемся контейнере хэдэр стоит вне зоны прокрутки (скроллбар не перекрывает его), верхние углы повторяют радиус контейнера. Конвенция — conventions/sticky-headers.md.

**15.09.2026:** More с только-inline действиями скрыт на широком (`is-menu-only`) — см. header-l.md.

Нижний разделитель по умолчанию совпадает с Header L: `--border-width-1` / `--border-soft`. Разделитель расположен на корне Header S; у слота tabs отдельной линии нет.
