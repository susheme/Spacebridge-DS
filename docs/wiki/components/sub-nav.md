# Sub Nav

> Sub Nav — скелет; заметки заполняются по ходу работы.

<!-- GEN:BEGIN — собрано `jsc tools/gen-wiki.js` (2026-12-02), между маркерами руками не править -->
**Факты из кода:**
- Файлы: `js/components/sub-nav.js` (454 строк) + `css/components/sub-nav.css` (208 строк)
- Load order: 43/57 в `index.html`
- Deps: `segment-menu`, `led-panel`, `tab-bar`, `buttons` (см. `js/_index.js`)
- Используют его: никто
- Public API: `sbMkSubNav`
- COMP_CSS: `sub-nav`
<!-- GEN:END -->

## Заметки

—

## Playground

Настройки контента: None, Segment Menu, Tab Bar, LED Panel; выравнивание слева или по центру. Right Slot → Buttons включает до двух icon-only кнопок и Action btn (Secondary S). Divider управляет разделителем, Compact показывает существующий Tablet layout на сцене 600px. HTML и CSS экспорта соответствуют выбранной композиции.
