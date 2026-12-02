# Getting Started

> Getting Started — скелет; заметки заполняются по ходу работы.

<!-- GEN:BEGIN — собрано `jsc tools/gen-wiki.js` (2026-12-02), между маркерами руками не править -->
**Факты из кода:**
- Файлы: `js/components/getting-started.js` (319 строк) — CSS-файла нет
- Load order: 57/57 в `index.html`
- Deps: `buttons` (см. `js/_index.js`)
- Используют его: никто
- Public API: нет window-экспортов
- COMP_CSS: нет
<!-- GEN:END -->

## Заметки

**Шкала типографики — не хардкодить значения (30.09.2026).** Meta-колонка и
copy-кнопки дважды расходились с Figma (Title M/S weight, line-height H6 и
Body L, Sub на десктопе). Причина: токены mobile-first и меняются по
брейкпоинтам, а px были вписаны руками. Теперь строки таблицы несут имена
токенов (fs/fw/lh — зеркало `css/typography.css`, Badge — `badge.css`),
значения для meta читаются `getComputedStyle` при рендере, копия отдаёт CSS
на `var(--…)`. Известное ограничение: meta показывает значения брейкпоинта
на момент рендера; при ресайзе окна обновится только после перехода на
страницу заново.

**Тема.** MutationObserver на `data-theme` обновляет свотчи и фразу
`.gs-theme-note` на месте, без ре-рендера — скролл не сбрасывается.
Стилей у `.gs-theme-note` нет, класс — только якорь для observer.

**Секция Size Tokens (30.09.2026).** Радиусы, border-width, гэпы, отступы.
Списки имён токенов захардкожены (зеркало `css/tokens.css`) — при добавлении
размерных токенов в Figma дописать сюда. Значения читаются `tok()` живьём,
клик копирует `var(--…)`. Ячейки переиспользуют `.color-swatch`; observer
темы безопасен — обходит только первые `COLOR_TOKENS.length` свотчей, а
цветовая секция в DOM раньше. Демо гэпа — полоска длиной в токен, НЕ
flex-пара: догма-тест запрещает инлайновый flex, а `sbMkFlex` не умеет
ключ `xxs` (в `GAPS` его нет — токены `--gap-*-xxs` фабрикой недостижимы).

**CSS.** Своего CSS-файла у страницы нет — вся вёрстка на docs-стилях
(`css/docs.css`: `.color-grid`, `.color-swatch`, `.typo-scale`).


## Gold Gradient

The Color Palette includes the explicitly requested Gold Gradient group from
`js/tokens.js`: `--gold-light` (#FFE998), `--gold-deep` (#57370D), and
`--gradient-gold` (90-degree light-to-deep gradient). Stops are identical in both
themes. Existing swatch rendering, theme refresh and click-to-copy support the
gradient alongside solid colors. Wave Background uses these shared stops for its
autonomous gold sweep; pointer interaction uses Primary.

## Animated Backgrounds

The Wave Background entry links to `#wave-background`, the shared GitHub source,
and the ZIP matching the Nav Bar version. Its thumbnail mounts the same effect
with `motion:false` and `interactive:false`; it has no continuous animation.
The page's `onMount()` returns the disposal function to the route lifecycle.
The reusable runtime is loaded before Getting Started in `index.html`.
