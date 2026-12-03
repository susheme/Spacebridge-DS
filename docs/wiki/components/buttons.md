# Buttons (sbMkButton)

> Button — фабрика sbMkButton СДЕЛАНА 04.08.2026, ~150 мест мигрированы; догма Клементия закрыта полностью

<!-- GEN:BEGIN — собрано `jsc tools/gen-wiki.js` (2026-12-02), между маркерами руками не править -->
**Факты из кода:**
- Файлы: `js/components/buttons.js` (333 строк) + `css/components/buttons.css` (254 строк)
- Load order: 3/57 в `index.html`
- Deps: нет (см. `js/_index.js`)
- Используют его: `badge`, `banners`, `snackbar`, `action-bar`, `popover`, `header-xs`, `file-uploader`, `status`, `toast`, `list`, `property-list`, `table`, `section-header`, `pagination`, `datepicker`, `header-s`, `header-m`, `header-l`, `nav-bar`, `tool-bar`, `sub-nav`, `overlay`, `side-navigation`, `cards`, `side-panel`, `dialogues`, `form-login`, `wave-background`, `getting-started`
- Public API: `sbMkButton`, `sbMkButtonWithLabel`
- COMP_CSS: `buttons`
<!-- GEN:END -->

**ЗАКРЫТО 04.08.2026.** Последний долг [dogma-klementiya](../conventions/dogma-klementiya.md) погашен: фабрика
`sbMkButton` написана, ~150 рукописных мест в 22 файлах мигрированы, три
дубль-фабрики (`btnClass` в buttons.js, `actionBtn` в action-bar.js, `_toolBtn`
в table.js) снесены. Расхождение порядка классов (39 vs 12) канонизировано.
Секция из BACKLOG.md удалена.

**API:** `sbMkButton({ label, variant, size, critical, icon, iconRight, iconSize,
iconOnly, disabled, loading, href, cls, attrs, content })` + `sbMkButtonWithLabel({
...btnProps, text, side })`. Канон классов: `sb-btn` → variant → critical → size →
icon → loading → cls. Иконка без лейбла → icon-only автоматически; две иконки на
icon-only → `.sb-btn-icon-2` (68px).

**Три грабли захода:**
1. S-иконки рисуются своим path'ом из `ICON_PATHS_S`; это геометрия глифа,
   а не масштаб. У Button M по умолчанию `iconSize: 'S'`; у остальных
   размеров сохранены прежние значения. Явный `iconSize` имеет приоритет.
2. `buttons.js` пришлось двигать в `index.html` на позицию 2 (после chevron):
   badge и snackbar зовут `sbMkButton` при РЕГИСТРАЦИИ, а `sbRegister` трогает
   `config.sections` сразу — геттер `get sections()` не спасает, в отличие от
   кейса popover. Плашки самого buttons ушли на bootstrap-фолбэк `sbDocNote`.
3. `critical` у Primary ЗАМЕЩАЕТ класс варианта (`.sb-btn-critical` = primary
   flavor), у Secondary/Text — добавляется к нему. Легко сломать при рефакторе.

**Проверка без node** (его в системе нет): харнесс на `jsc`
(`/System/Library/Frameworks/JavaScriptCore.framework/Versions/A/Helpers/jsc`),
`read()` вместо fs, все файлы одним `eval` — иначе top-level `const` из core.js
не виден компонентам. См. [script-load-order](../patterns/script-load-order.md).

**Хвостов НЕТ — закрыто до нуля** (юзер потребовал доделать сразу, а не оставлять
на потом): хром DS (`core.js`, `docs-helpers.js`), все ~68 code-samples в доках,
`genCode` плейграунда и статическая theme-кнопка в `index.html` (инжектится
IIFE-скриптом, как lang switcher). `grep '<button.*class="sb-btn'` по репо = 0.

**Урок:** доки в этой DS генерируются фабрикой (`html: mkChip(...)`), а не
пишутся руками — значит захардкоженный code-sample такой же долг, как боевая
разметка. Не выделять «хвост на отмашку» там, где конвенция очевидна.

---
*Перенесено из памяти агента 07.09.2026, дословно.*

**После миграции памяти:** `ca6e6ab` — добавлен вариант Link.

Icon-only Small и Mini используют одинаковый компактный размер 24×24 и штатные отступы. Icon-only не растягивается и не сжимается во flex-контейнере; текстовый Mini сохраняет собственные ограничения ширины. Не компенсировать размеры кнопки локальным padding:0 или flex:1.

Стандартный Button имеет height и min-height по `--btn-primary-min-height`
(40 px во всех режимах Figma). Mini/Link и Icon-only Small сохраняют минимум
24 px. Legacy Text S задаёт собственный минимум 32 px.


## Button M · 32 px

`sbMkButton({ size: 'm' })` использует класс `sb-btn-md`. Высота, минимум и
максимум равны 32px для Primary, Secondary и Text. Icon-only имеет размер
32×32px; форма с двумя иконками сохраняет ширину 68px. Типографика — Button,
иконки по умолчанию — S (16px). Размер сохраняется при hover, focus, disabled,
loading и critical. Legacy `size: 's'` сохраняет поведение существующих вызовов.

В Buttons playground селектор Size содержит L · 40 px, M · 32 px и Mini · 24 px.
Он управляет текстовыми и icon-only кнопками. Link сохраняет собственную
высоту 24px: селектор недоступен, при смене варианта прежний размер восстанавливается.
Экспорт HTML/CSS отражает выбранный размер.

В NMS кнопки Header L, Header M и Sub Nav по умолчанию используют M.
Filter в Sub Nav использует Text с иконкой. Размер Action Bar — 40px,
пагинации — 24px.

Токены `Buttons/Medium/Min Height` и `Buttons/Medium/Max Height` добавлены в
локальные Dimensions для Mobile, Tablet и Desktop по решению от 02.12.2026.
Их CSS-имена: `--btn-medium-min-height` и `--btn-medium-max-height`.
Локальные JSON отмечены как pending Figma sync; файл Figma автоматически не обновляется.
