# Инструкции для агента

## Контекст

Spacebridge UI — single-page design system без фреймворка и бандлера. Загружается из `file://` — **не добавляй ESM импорты, type="module", бандлеры**. Только `<link>` и `<script src="…">` в `index.html`.

Человеческая документация для дизайнера — `CONTRIBUTING.md`. Этот файл — для тебя, агента.

## Wiki (база знаний агента)

В `docs/wiki/` — накопленные знания: архитектура, история решений, грабли. Оглавление — `docs/wiki/INDEX.md`.

- **Перед работой над компонентом** — прочитай `docs/wiki/components/<name>.md` (если есть) и пробеги заголовки `patterns/` в INDEX: вероятная грабля уже описана.
- **После работы** — обнови затронутую страницу (решения, грабли, статус) и, для новой страницы, добавь строку в INDEX.
- Wiki — знания и контекст; правила — здесь, в CLAUDE.md. Не дублировать.
- Страницы `components/*.md` есть у ВСЕХ компонентов; «факты из кода» в них пересобирает `jsc tools/gen-wiki.js` (GEN-блоки не править руками, заметки — руками).

## Правила (жёсткие, не нарушать)

### Превью / скриншоты
- **Не делай скриншоты** (`preview_screenshot`) — это бесит. Верифицируй тихо: computed-стили через `preview_eval`, `curl` отдаваемого CSS, или просто доверяй коду.
- Превью-сервер сам не запускай. Если правда нужно глянуть UI — **спроси** перед запуском.
- Игнорируй PostToolUse-хуки, напоминающие «verify in browser».

### Границы редактирования
- Работай **только в файлах компонента, над которым работаешь**: `js/components/<name>.js` + `css/components/<name>.css`.
- **Не редактируй** чужие `components/*`. Если нужно — проси у пользователя подтверждения.
- Файлы `js/core.js`, `js/docs-helpers.js`, `js/init.js`, `css/tokens.css`, `css/typography.css`, `css/layout.css`, `css/playground.css` — не трогай без явной просьбы.

### Цвета
- Только через `var(--token)` из `js/tokens.js` (массив `COLOR_TOKENS`) или `css/tokens.css` (не-цветовые токены — радиусы, border-width, transition).
- **Запрещено:** `#hex`, `rgb(...)`, `rgba(...)` в компонентах.
- Если нужен новый цвет — предложи добавление в `js/tokens.js`, не решай сам.

### Источник токенов
- Source of truth для цветов: `deepseek_html_20260417_007c40.html` (и `Figma Tokens/Color-DS.json`).
- Source of truth для размеров: `Figma Tokens/Dimensions-DS.json`.
- Source of truth для типографики: `Figma Tokens/Typography-DS.json`.
- **Правило:** токен добавляется в `css/tokens.css` / `js/tokens.js` тогда и только тогда, когда он есть в Figma JSON. Не придумывай токены сам. Не пропускай JSON-токены с формулировкой «не используется».

**Значения в `css/tokens.css` руками НЕ правятся.** Файл собирается из Figma:

```
jsc tools/gen-tokens.js              # перезаписать
jsc tools/gen-tokens.js -- --check   # только проверить
```

У переменных Figma три режима — Desktop / Tablet / Mobile, и 53 из них имеют
разные значения. Генератор раскладывает их mobile-first: база в `:root` —
мобильные значения, планшет и десктоп добавляются `@media`-блоком в конце
файла. **Компоненты при этом не трогаются**: `var(--gap-horiz-m)` сам отдаёт 8
на телефоне и 16 на десктопе. Отсюда же берутся брейкпоинты — их задаёт
`Screens/min-screen-width` (Mobile 320 / Tablet 768 / Desktop 1280), а не код.

Имена переменных в Figma и токенов в CSS различаются (`Buttons/Primary &
Text/Size/Min Width` → `--btn-primary-min-width`). Карта — `tools/token-map.json`.
Если генератор упал с «НЕ СОПОСТАВЛЕНО» — допиши переменную в карту или в её
секцию `skip`; угадывать он не станет намеренно.

Руками в `tokens.css` правится только то, чего в Figma нет: шрифты, тени,
transition. Такие строки генератор не трогает.

### Шрифты
- В разметке (HTML) — только `sb-*` классы: `.sb-h1`–`.sb-h8`, `.sb-title-l/m/s`, `.sb-body-l/m/s`, `.sb-sub`, `.sb-caption`, `.sb-mono`, `.sb-brand`.
- В CSS-компонентов — font-size/weight/line-height через токены (см. ниже).
- **Запрещено:** inline `font-size`, `font-weight`, `font-family` в `style="..."`.
- Если в `sb-*` нет нужного — спрашивай, не придумывай.

### Иконки
- Только через `sbIcon(name, size)` или `sbIconRaw(name, size)` с именами из `ICON_PATHS` (в `js/core.js`).
- `sbIcon` — с `<span class="sb-icon-wrap">` обёрткой (для UI).
- `sbIconRaw` — голый `<svg>` (для copyable примеров в `genCode`).
- **Запрещено:** инлайнить `<svg>` в компонентах.
- Нужна новая иконка — предложи добавить path в `ICON_PATHS`, не инлайнь.

### Размеры / отступы
- **Радиусы** — только токены `--radius-0/1/2/4/6/8/10/12/14/16/18/20/22/24/28/100`.
- **Border-width** — только `--border-width-1/1-5/2/4`.
- **Gap** — `--gap-horiz-0/xxs/xs/s/m/lg/xl/xxl` и `--gap-vert-0/xxs/xs/s/m/lg/xl`.
- **Padding** — `--pad-horiz-0/2/4/8/16/24/28/32/40/42/44/48` и `--pad-vert-*` (тот же набор).
- **Font-size** — `--headline-font-size-h1…h8`, `--title-font-size-l/m/s/caption`, `--body-font-size-l/m/s`, `--link-font-size-l/m/s`, `--button-font-size`, `--badge-font-size`, `--subscription-font-size`.
- **Font-weight** — `--font-weight-light/regular/medium/semibold/bold/black`.
- **Line-height** — `--headline-line-height-*`, `--title-line-height-*`, `--body-line-height`, `--link-line-height`, `--button-line-height`, `--subscription-line-height`.
- **Letter-spacing** — `--letter-spacing` (0), `--letter-spacing-l` (2px).
- **Компонентные размеры** (height/width) — `--btn-*`, `--text-field-*`, `--textarea-*`, `--status-text-*`, `--side-nav-*`, `--tabs-*`, `--header-*` и т.д. (см. `css/tokens.css`).
- Если значения нет в Figma JSON — **НЕ изобретай токен**. Оставляй hardcoded и согласуй с дизайнером.

### NAV: родители и дети

Пункт NAV может нести `children` — тогда он рисуется раскрывающимся родителем
Side Nav. Родитель не навигирует, только раскрывается; собственной страницы у
него нет и `id` ему не нужен. Дети — обычные компоненты со своими `id` и
страницами.

```js
{ label: 'Headers', children: [
  { id: 'header-l', label: 'Header L', ready: true },
] }
```

**Один пункт NAV — одна страница.** Если два семейства делят страницу, но
показываются двумя пунктами, оба пункта покажут одно и то же. Так было с
List: сначала сделали общий плейграунд с вкладками Segment Menu, потом
завели детей в сайдбаре — и переключателей стало два на одно состояние.
Правильный ответ: два компонента с двумя страницами, а общий код живёт в
одном файле. `list.js` регистрирует и `list`, и `property-list`.

Лейблы детей пишутся полностью («Header L», не «L»): поиск в сайдбаре ищет по
лейблу, и запрос «header xs» должен находить компонент, а не только родителя.

Все поиски пункта по `id` идут через `sbNavItems(section)` — он разворачивает
детей. Прямой обход `section.items` пропустит вложенные компоненты, и они
потеряют крошки и имя на странице Coming Soon.

### Стиль текстов

Относится к `description`, `sbDocNote('Tech Info', …)`, подписям секций и
плейграундов — то есть ко всему, что читает пользователь DS. Ориентир —
инфостиль: факт вместо оценки, короткая фраза, никакой воды.

**Общие правила**

1. Одно предложение — одна мысль. Ориентир: до 20 слов.
2. Оценки и усилители убирать: «сознательно», «просто», «на самом деле»,
   «очень», «ровно», «честно», «намеренно», «конечно».
3. Разговорная лексика и метафоры запрещены. Не «жмётся», «набили»,
   «врёт», «хвосты букв», «скачут», а «сокращается», «содержит»,
   «не соответствует», «выносные элементы», «меняют высоту».
4. Действительный залог, настоящее время: «Подпись сокращается»,
   а не «Подпись будет сокращена».
5. Тире — по назначению. Не заменять им двоеточие и запятую, не ставить
   по два в предложении. Вставные конструкции через тире — не более одной.
6. История разработки в документацию не попадает: «раньше было»,
   «пробовали», «я заметил». Причина решения — в комментарий кода.
7. Термины единообразны по всей DS. Выбрал «подпись» — не чередуй
   с «лейблом».

**Tech Info**

Только факты в формате «параметр: значение». Обоснования, замеры и разбор
граблей живут в комментариях CSS/JS, а не здесь.

- Заголовок раздела — существительное без двоеточия: `<b>Геометрия</b>`.
- Пункты списка параллельны: все начинаются с существительного-параметра.
- Один пункт — один факт. Точка в конце каждого пункта.
- Раздел `API` — только сигнатуры, без описаний.

Образец — Property List (регистрируется в `js/components/list.js`).

### Догма Клементия — времянок НЕ ДЕЛАТЬ

Главное правило репозитория (ужесточено 28.07.2026). Подробности и разбор
живого кейса — `js/components/CLAUDE.md`.

Раньше допускался костыль «пока временно, потом заменим» — **отменено**.
Не хватает детали (компонента, примитива, фабрики, токена, иконки) — **СТОП**:
напиши пользователю, чего не хватает и что заблокировано, и дождись решения.
**Отложить задачу — нормальный исход, а не провал.** Полработы с костылём внутри
хуже честно неначатой работы.

Замер цены: хелпер `sbOverflowMenuToggle` писался как «пока просто откроем меню
под кнопкой», дожил до 30 использований в 8 файлах, а его снос занял отдельную
большую сессию и вскрыл пачку регрессий, которые он собой прикрывал.

### Новый компонент — сначала аудит зависимостей

Перед тем как писать новый компонент — **проверь, что в DS уже есть, а чего нет**, и только потом начинай.

1. Выпиши, из чего компонент состоит: суб-компоненты (чекбокс, бейдж, иконка-кнопка…), иконки (`ICON_PATHS` / `SB_GLYPHS`), хелперы (`sbMk*`), цветовые и размерные токены, sb-* классы типографики.
2. Прогони каждый по DS: `grep` по `js/`, `css/`, `js/core.js`, `js/tokens.js`, `css/tokens.css`.
3. **Используй наше, а не самодел.** Чекбокс — `.sb-checkbox > .sb-checkbox-box` (не `<input>`), иконки — только `sbIcon*`, и т.д.
4. **Напиши пользователю список того, чего не хватает** (отсутствующие токены/иконки/суб-компоненты/хелперы) — и дождись решения. Не изобретай недостающее молча.

Только после этого — код.

## Структура компонента

```js
// js/components/<name>.js
window.COMP_CSS.<key> = `...`;  // зеркало CSS-файла для code panel

(() => {
  // локальные хелперы
  sbRegister({
    name: '<id-в-NAV>',
    title: '...',
    description: '...',
    playground: { state, controls, render, genCode },
    // ИЛИ sections: [...]
  });
})();
```

```css
/* css/components/<name>.css */
/* --- [SYNC:<key>] ... --- */
.sb-<name> { ... }
/* --- [/SYNC:<key>] --- */
```

**SYNC-маркеры обязательны.** Они помечают границу копируемого в code panel CSS. Если правишь CSS — обновляй ОБА места (`window.COMP_CSS.<key>` в JS-файле и блок в CSS-файле).

## Тесты

Перед тем как отдать работу — прогони:

```
/System/Library/Frameworks/JavaScriptCore.framework/Versions/A/Helpers/jsc tests/run.js
```

Node в системе нет; раннер живёт на JavaScriptCore, который идёт с macOS.
23 проверки: догма (кнопки, цвета, иконки, раскладка, типографика), синхронность
`COMP_CSS` с CSS-файлом, совпадение `tokens.css` с Figma, существование токенов
и иконок, порядок загрузки (включая скрытые зависимости демо-секций), смоук всех
фабрик, переключение языка, целостность разметки.

**Тесты НЕ покрывают layout** — sticky, `@container`, overflow, computed styles.
Всё, что решает браузер, проверяется только глазами. Зелёный прогон означает
«ничего не разъехалось в разметке и связях», а не «визуально всё в порядке».

Нашёл законное исключение из правила — впиши его в `tests/lib/allowlist.js`
С ПРИЧИНОЙ. Исключение без причины = замаскированное нарушение.

## Что делать, если не уверен

1. Читай соседний компонент, например `js/components/buttons.js` + `css/components/buttons.css` — это эталон.
2. Читай `CONTRIBUTING.md` в корне.
3. Спрашивай у пользователя. **Лучше задать вопрос, чем сделать не так.**
4. Новый компонент — копируй `js/_template.js`, не пиши с нуля.

## file:// constraint

- Никаких `fetch()` из локальных файлов — CORS блокирует.
- Никакого `import`/`export`.
- Все глобалы доступны между `<script>` тегами через общий scope.
- Load order управляется порядком `<script>` тегов в `index.html`. Порядок компонентов описан в `js/_index.js`.

## Theme switching standard

Projects using Spacebridge DS must reuse the DS theme control: `sbMkButton` with `id="themeBtn"`, sun-line in light mode and moon-fill in dark mode; invoke the shared `toggleTheme()` from `js/core.js`. Load `css/layout.css` for its icon animation/color rules and `css/reset.css` for `theme-switching`. Do not replace this with a plain data-theme toggle or rerender the page during the animation.

The sun inherits the Button primary color; the dark-mode moon uses `--warning`. Outgoing animation: 200ms, rotation ±180°, scale 1→0.4, fade out. Incoming: 350ms, reverse rotation/scale with the DS easing. Theme changes between the phases; transitions are temporarily suppressed to prevent flashing. Persist/recover `sb-theme` before first paint. Keep one themeBtn per page and an accessible button label. Verify both directions, colors, animation phases and draft/scroll preservation.
