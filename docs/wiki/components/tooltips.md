# Tooltips

> Tooltips — скелет; заметки заполняются по ходу работы.

<!-- GEN:BEGIN — собрано `jsc tools/gen-wiki.js` (2026-12-02), между маркерами руками не править -->
**Факты из кода:**
- Файлы: `js/components/tooltips.js` (323 строк) + `css/components/tooltips.css` (142 строк)
- Load order: 22/57 в `index.html`
- Deps: `status` (см. `js/_index.js`)
- Используют его: никто
- Public API: `sbMkTooltip`, `sbTipToggle`
- COMP_CSS: `tooltips`
<!-- GEN:END -->

## Заметки

**09.09.2026:** окно превью в playground — фикс-высота 256px (просьба юзера; было padding 160px сверху/снизу). Горизонтальный запас 200px под left/right-пузырь оставлен. Если paragraph-вариант top/bottom начнёт вылезать за окно — вопрос к юзеру, не к overflow:hidden.

**18.11.2026:** hover/focus и click показывают Tooltip через native Popover API (`popover=manual`) в top layer: предки с overflow/container-type не обрезают подсказку. Позиция пересчитывается при scroll/resize, ограничивается viewport, при нехватке места сторона меняется; носик сохраняет направление к триггеру. Escape закрывает подсказку. В старых браузерах без Popover API остаётся CSS fallback без гарантии top layer. Проверено в Chromium на 1440/768/390 px.
