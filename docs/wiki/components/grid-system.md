# Grid System

> Примитивы раскладки: Flex, Flex Item, Grid (auto-fit + minmax), Page. 12-колоночной сетки нет намеренно.

<!-- GEN:BEGIN — собрано `jsc tools/gen-wiki.js` (2026-12-02), между маркерами руками не править -->
**Факты из кода:**
- Файлы: `js/components/grid-system.js` (497 строк) + `css/components/grid-system.css` (170 строк)
- Load order: 2/57 в `index.html`
- Deps: нет (см. `js/_index.js`)
- Используют его: `cards`, `side-panel`, `fieldsets`, `wave-background`
- Public API: `sbMkFlex`, `sbMkFlexItem`, `sbMkGrid`, `sbMkPage`
- COMP_CSS: `grid-system`
<!-- GEN:END -->

## Заметки

Релиз 1.14.0 (04.08.2026). Колоночной сетки на 12 долей нет сознательно: в приложении важна ширина блока, а не доля макета.

- `91bbc49` — 44 inline flex-декларации мигрированы на `sbMkFlex`; `7c63cdd` — gapX/gapY, `.sec-col`/`.sec-row` сняты с docs CSS.
- `b4a08b2` — фикс слипания кнопок тулбара; `2096ebc` — доки про то, что реально делает stretch.
- Статус Incomplete — ждёт взгляда дизайнера.

**30.09.2026:** Page получил вариант `panel: true` — контент кладётся на `.sb-page-panel` (--background, radius-8, Shadow-S как у Cards, паддинги 16, flex-колонка gap-m) поверх поля --surface-1. Опция, не дефолт (решение юзера): экрану из карточек панель вредит — карточка и панель одного цвета. Промоушн клея `demo-panel` из demo/app-host (демо мигрировано на опцию в тот же день); связано с пунктом 6 ASAP ([../plans/asap-after-app-host.md](../plans/asap-after-app-host.md)) — панель теперь штатная, app-shell рецепту осталась механика прибитых зон и скролла. Демо панели в доксайте лежит на серой подложке `.sb-gs-field` (вне SYNC): превью доксайта белое, панель на нём не видна.

**15.09.2026:** Page получил пределы ширины из Figma: `--content-min-width` (392/800/800) и `--content-max-width` (2000/3000/5000) вместо `--screens-max-screen-width`. Ниже минимума контент не сжимается — горизонтальный скролл отдаёт scroll-контекст страницы. Попутно из Figma доехали правки `--gap-vert-xs` (2→4) и `--nav-bar-max-width` (700→2000).
