# Header L

> Header L — скелет; заметки заполняются по ходу работы.

<!-- GEN:BEGIN — собрано `jsc tools/gen-wiki.js` (2026-12-02), между маркерами руками не править -->
**Факты из кода:**
- Файлы: `js/components/header-l.js` (573 строк) + `css/components/header-l.css` (99 строк)
- Load order: 47/57 в `index.html`
- Deps: `buttons`, `popover`, `context-menu`, `tool-bar` (см. `js/_index.js`)
- Используют его: `fieldsets`
- Public API: `sbMkHeaderL`, `sbMkHeaderLActions`, `sbHeaderLSyncMenu`
- COMP_CSS: `headerL`
<!-- GEN:END -->

## Заметки

—

**14.09.2026:** в доки добавлена заметка Placement: в скроллящемся контейнере хэдэр стоит вне зоны прокрутки (скроллбар не перекрывает его), верхние углы повторяют радиус контейнера. Конвенция — conventions/sticky-headers.md.

**15.09.2026:** More-триггер без menu-only пунктов получает `is-menu-only`: на широком контейнере скрыт (открывал пустое меню), появляется вместе с зеркалами inline-действий на узком. То же — Header M/S и Section Header.

**28.09.2026:** inline-экшены принимают `variant`/`critical` (прокидываются в sbMkButton) — primary-акцент главного действия экрана; то же в Header M/S и Section Header. Зеркала в More-меню — обычные ячейки.

**24.11.2026:** Right Slot в playground содержит переключатель Search Bar (по умолчанию выключен). Поиск создаётся через sbMkSearch с iconLeft перед остальным содержимым правого слота. Экспорт кода включает разметку и CSS Search Bar при включённой опции.


## Размер кнопок действий

`sbMkHeaderLActions({ inline, more, size: 'm' })` задаёт Button M (32px)
для inline-кнопок и More. По умолчанию фабрика DS сохраняет `size: 'l'` (40px).
В NMS передаётся `size: 'm'`. Для кнопок в произвольных слотах используйте
`sbMkButton({ size: 'm', … })`; не переопределяйте геометрию через CSS хедера.


`inline[].iconLeft` добавляет иконку слева от текста кнопки и использует её
в More. `inline[].icon` сохраняет прежнюю семантику: иконка icon-only кнопки
или только пункта меню для `type: 'text'`. У размера M иконки кнопок — S (16px).
