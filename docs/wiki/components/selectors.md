# Selectors / Dropdowns

> Selectors / Dropdowns — скелет; заметки заполняются по ходу работы.

<!-- GEN:BEGIN — собрано `jsc tools/gen-wiki.js` (2026-12-02), между маркерами руками не править -->
**Факты из кода:**
- Файлы: `js/components/selectors.js` (373 строк) — CSS-файла нет
- Load order: 27/57 в `index.html`
- Deps: `chevron`, `input`, `popover`, `context-menu` (см. `js/_index.js`)
- Используют его: `datepicker`, `fieldsets`
- Public API: `sbMkSel`, `sbMkSelRow`, `sbMkSelField`
- COMP_CSS: `selector`
<!-- GEN:END -->

## Заметки

—

18.11.2026: убрана собственная заливка `.sb-sel-right` во всех состояниях, включая selected/critical/disabled. Видна заливка родительского селектора. Chevron и разделитель не изменены. CSS: `css/components/selector.css`, зеркало `COMP_CSS.selector` синхронизировано.

18.11.2026: визуальный стиль выровнен с Text Fields / Input: radius-4, без разделителя справа, disabled border-soft/cursor not-allowed, фон background при focus/open/selected. Базовые размеры, типографика и заливки используют общие text-field токены. Правый слот остаётся прозрачным; Chevron и выбор значения сохранены.

25.11.2026: выпадающая Context Card растягивается на всю ширину панели Popover. `matchWidth` задаёт измеренную ширину селектора; длинные варианты не увеличивают панель, подписи сокращаются штатным ellipsis. Правило действует и после переноса панели в portal, включая приложения на DS.
