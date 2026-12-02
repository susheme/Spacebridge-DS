# Spacebridge DS — Wiki агента

База знаний по подходу «LLM wiki» (Карпатый): plain-Markdown, одна страница — одна тема,
читается по потребности. Правила (жёсткие, короткие) живут в `CLAUDE.md`; здесь — знания:
архитектура, история решений, грабли.

## Протокол (для агента)

1. **Перед работой над компонентом** — открой его страницу в `components/` (если есть) и просмотри `patterns/`-заголовки ниже: вероятная грабля уже описана.
2. **После работы** — обнови затронутую страницу: новые решения, новые грабли, статус. Нет страницы — создай по образцу соседней.
3. Страницы — компактные: факты и решения, без пересказа кода. Ссылки между страницами — обычные относительные md-ссылки.
4. Знания, которые УЖЕ ведёт репо, в вики не дублируются, на них ссылаются: релизы — `CHANGELOG.md`, отложенное и известные баги — `BACKLOG.md`, **версионирование и правила для людей — `CONTRIBUTING.md`** (версия DS — только бейдж Nav Bar в `index.html`), догма с разбором кейса — `js/components/CLAUDE.md`, история компонента — `git log --oneline --follow -- js/components/<name>.js`.
5. Обновление индекса: новая страница вне components/ = одна строка в списке ниже; components-список собирается генератором.
6. **Скелеты компонентов** — `jsc tools/gen-wiki.js` пересобирает GEN-блоки «фактов из кода» (файлы, load order, deps, API) во всех `components/*.md` и этот список. Ручной текст вне маркеров не трогает. Гонять после заметных правок компонентов.

## Components

<!-- GEN:COMPONENTS:BEGIN — список собирает `jsc tools/gen-wiki.js`, руками не править -->
- [chevron.md](components/chevron.md) — Chevron Button — скелет; заметки заполняются по ходу работы.
- [grid-system.md](components/grid-system.md) — Примитивы раскладки: Flex, Flex Item, Grid (auto-fit + minmax), Page. 12-колоночной сетки нет намеренно.
- [buttons.md](components/buttons.md) — Button — фабрика sbMkButton СДЕЛАНА 04.08.2026, ~150 мест мигрированы; догма Клементия закрыта полностью
- [badge.md](components/badge.md) — Badge — скелет; заметки заполняются по ходу работы.
- [banners.md](components/banners.md) — 4 типа (info/success/warning/error), left-marker 4px; sbDocNote рендерит именно Banner.
- [snackbar.md](components/snackbar.md) — Инверс-плашка БЕЗ inverse-токенов: фон --text-tertiary + контент --surface-1 (трюк юзера).
- [action-bar.md](components/action-bar.md) — Action Bar — скелет; заметки заполняются по ходу работы.
- [popover.md](components/popover.md) — Spacebridge DS — Popover (примитив якорного позиционирования) готов 28.07.2026; раздел Pop-Ups переименован;…
- [separators.md](components/separators.md) — Separators — скелет; заметки заполняются по ходу работы.
- [avatar.md](components/avatar.md) — Единственный размер 32px; 24px-вариант для Table Cell отложен («посмотрим позже»).
- [toggles.md](components/toggles.md) — Toggles — скелет; заметки заполняются по ходу работы.
- [checkbox.md](components/checkbox.md) — Checkbox — скелет; заметки заполняются по ходу работы.
- [radio.md](components/radio.md) — Radio — скелет; заметки заполняются по ходу работы.
- [counters.md](components/counters.md) — Counters — скелет; заметки заполняются по ходу работы.
- [kbd.md](components/kbd.md) — Keyboard Shortcut — скелет; заметки заполняются по ходу работы.
- [search-bar.md](components/search-bar.md) — В Search Bar опции iconLeft и rightSlot взаимоисключают .sb-search-btn. Используется для глобального поиска с…
- [input.md](components/input.md) — Однострочное поле; фабрики sbMkTextField/sbMkField экспортированы (потребитель — Dialogues form).
- [textarea.md](components/textarea.md) — Textarea — скелет; заметки заполняются по ходу работы.
- [password.md](components/password.md) — Password Input — скелет; заметки заполняются по ходу работы.
- [header-xs.md](components/header-xs.md) — Header XS — скелет; заметки заполняются по ходу работы.
- [file-uploader.md](components/file-uploader.md) — File Uploader — ГОТОВ (done в NAV, июль 2026): дропзона, Upload Cell (Completed/Uploading/Failed), живой…
- [tags.md](components/tags.md) — Пилюли-теги; есть clickable-режим.
- [status.md](components/status.md) — Status — скелет; заметки заполняются по ходу работы.
- [tooltips.md](components/tooltips.md) — Tooltips — скелет; заметки заполняются по ходу работы.
- [chips.md](components/chips.md) — Chips — скелет; заметки заполняются по ходу работы.
- [toast.md](components/toast.md) — Тосты + стек с Clear-чипсой.
- [info-footer.md](components/info-footer.md) — Info Footer — скелет; заметки заполняются по ходу работы.
- [list.md](components/list.md) — Standard List (Profile/Info/Control); Property List — отдельная NAV-страница, но живёт в этом же файле.
- [property-list.md](components/property-list.md) — Property List — образец нового стиля текстов DS; живёт в list.js.
- [context-menu.md](components/context-menu.md) — Контекстное меню (sbMkContextCard/Cell); нет danger-варианта ячейки — см. BACKLOG.md.
- [table.md](components/table.md) — Spacebridge DS — компонент Table (хедеры, ячейки, состояния, footer, tool bar, пагинация, kebab). Статус:…
- [section-header.md](components/section-header.md) — Заголовок секции со слотами; sticky-вариант сознательно НЕ вынесен в компонент — см. BACKLOG.md.
- [selectors.md](components/selectors.md) — Selectors / Dropdowns — скелет; заметки заполняются по ходу работы.
- [segment-menu.md](components/segment-menu.md) — Segment Menu — скелет; заметки заполняются по ходу работы.
- [tabs.md](components/tabs.md) — Tabs — скелет; заметки заполняются по ходу работы.
- [tab-bar.md](components/tab-bar.md) — Tab Bar — скелет; заметки заполняются по ходу работы.
- [toc.md](components/toc.md) — Sticky Table of Contents — скелет; заметки заполняются по ходу работы.
- [breadcrumbs.md](components/breadcrumbs.md) — Breadcrumbs — скелет; заметки заполняются по ходу работы.
- [pagination.md](components/pagination.md) — Pagination — скелет; заметки заполняются по ходу работы.
- [datepicker.md](components/datepicker.md) — Выбор одной даты: Button + Selector + Popover, существующие токены DS. Статус In Progress.
- [table-footer.md](components/table-footer.md) — Pagination (центр) + «Selected: N» (право); page-size селектора нет — см. BACKLOG.md.
- [header-s.md](components/header-s.md) — Header S — скелет; заметки заполняются по ходу работы.
- [header-m.md](components/header-m.md) — Header M — скелет; заметки заполняются по ходу работы.
- [header-l.md](components/header-l.md) — Header L — скелет; заметки заполняются по ходу работы.
- [nav-bar.md](components/nav-bar.md) — Архитектура и решения по Nav Bar: container queries, slot-padding, hover-dropdown, search compact overlay,…
- [tool-bar.md](components/tool-bar.md) — 3 слота, smart-collapse. ИЗВЕСТНЫЙ БАГ: compact-режим сломан в двух местах — детали в BACKLOG.md.
- [led-panel.md](components/led-panel.md) — LED Panel — скелет; заметки заполняются по ходу работы.
- [sub-nav.md](components/sub-nav.md) — Sub Nav — скелет; заметки заполняются по ходу работы.
- [overlay.md](components/overlay.md) — Overlay — скелет; заметки заполняются по ходу работы.
- [side-navigation.md](components/side-navigation.md) — Side Navigation в Spacebridge DS = два типа (Side Menu / Side Bar) в одном компоненте через variant
- [placeholders.md](components/placeholders.md) — Placeholders — скелет; заметки заполняются по ходу работы.
- [cards.md](components/cards.md) — Spacebridge DS Cards — 5 типов закоммичены (aa2d028, 01.09.2026), статус Incomplete; механика слотов, гочи,…
- [side-panel.md](components/side-panel.md) — Панель ленты обновлений (updates feed); демо: Header S + Search + Notification Card.
- [dialogues.md](components/dialogues.md) — Два типа с одной разметкой: alert информирует (OK, alertdialog, Esc выключен), confirm просит решение…
- [fieldsets.md](components/fieldsets.md) — Fieldsets
- [form-login.md](components/form-login.md) — Form Login
- [wave-background.md](components/wave-background.md) — Wave Background
- [getting-started.md](components/getting-started.md) — Getting Started — скелет; заметки заполняются по ходу работы.
<!-- GEN:COMPONENTS:END -->

Вне генератора (файлы не в `js/components/`):

- [updates.md](components/updates.md) — колокольчик обновлений (`js/updates.js` + `js/updates-ui.js`): лента + read/unread; закоммичен вместе с Side Panel (c3fa218)

## Infra

- [index-structure.md](infra/index-structure.md) — зоны index.html, SYNC-блоки, COMP_CSS, цветовые токены, гочи правок
- [tokens-generator.md](infra/tokens-generator.md) — `jsc tools/gen-tokens.js`, три режима Figma → mobile-first, брейкпоинты 320/768/1280
- [figma-tokens-immutable.md](infra/figma-tokens-immutable.md) — токены не правятся под нужды playground; обёртка вместо правки
- [tests.md](infra/tests.md) — `jsc tests/run.js`, что ловят 23 проверки и чего принципиально не ловят
- [docs-i18n.md](infra/docs-i18n.md) — sbT(en,ru), sbDocNote, стиль-критерии, статус 39/40, FR отложен
- [release-checklist.md](infra/release-checklist.md) — шаги обычного пуша и релиза (бейдж → CHANGELOG → gen-pkg → тег → GitHub Release)
- [demo-app-host.md](infra/demo-app-host.md) — demo/app-host: экраны App Host фабриками DS на pkg-CSS; `jsc demo/app-host/build.js`
- [pkg-generator.md](infra/pkg-generator.md) — `jsc tools/gen-pkg.js` собирает pkg/ (npm-пакет CSS для Angular); имя пакета — плейсхолдер
- [playground-wide-mode.md](infra/playground-wide-mode.md) — wide: true, фиксы ширины preview/controls
- [playground-pg-toggles.md](infra/playground-pg-toggles.md) — единый .pg-toggles, auto-fill сетки, грабли minmax
- [playground-pg-group.md](infra/playground-pg-group.md) — sbPgGroup(), план промоушна в Fieldset

## Conventions

- [dogma-klementiya.md](conventions/dogma-klementiya.md) — только свои компоненты; времянок не делать вообще
- [reuse-existing-styles.md](conventions/reuse-existing-styles.md) — перед новым font/color/class — grep по DS
- [new-component-audit.md](conventions/new-component-audit.md) — новый компонент: сначала аудит «что есть / чего нет»
- [sticky-headers.md](conventions/sticky-headers.md) — хэдэр скроллящегося контейнера (страница/карточка) — sticky; догма юзера 14.09.2026
- [writing-style.md](conventions/writing-style.md) — инфостиль текстов документации
- [title-case.md](conventions/title-case.md) — text-transform: capitalize на заголовочных классах

## Patterns (CSS/JS-грабли)

- [flex-min-width-zero.md](patterns/flex-min-width-zero.md) — слот клипается → min-width:0 на flex:1 ребёнке
- [overlay-portal.md](patterns/overlay-portal.md) — fullscreen-оверлеи только через portal в body
- [transparent-border-reserve.md](patterns/transparent-border-reserve.md) — border: transparent на базе, вариант красит цвет
- [lineheight-clipping.md](patterns/lineheight-clipping.md) — трункейт + плотный line-height режет descender'ы; padding/margin-block фикс
- [child-over-parent-radius.md](patterns/child-over-parent-radius.md) — непрозрачный ребёнок срезает радиус родителя
- [no-cosmetic-overflow-hidden.md](patterns/no-cosmetic-overflow-hidden.md) — overflow:hidden «для защиты» клипает popover'ы
- [horizontal-scroll-previews.md](patterns/horizontal-scroll-previews.md) — широкий контент в превью — в overflow-x:auto
- [script-load-order.md](patterns/script-load-order.md) — cross-component хелперы в демо и порядок загрузки
- [border-token.md](patterns/border-token.md) — границы только --border, не --surface-2
- [grid-icon-layout.md](patterns/grid-icon-layout.md) — сетки иконок: Grid auto-fill, не flex-wrap
- [toggle-short-labels.md](patterns/toggle-short-labels.md) — лейблы тогглов в playground — одно слово
- [export-svg-button.md](patterns/export-svg-button.md) — паттерн кнопки Export SVG / Download ZIP

## Plans

- [asap-after-app-host.md](plans/asap-after-app-host.md) — ASAP-лист DS по итогам догфуда App Host: Table selectable:false, экспорт Password, uploader-адаптив, паддинги Cards, app-shell рецепт
- [dogfood-headers.md](plans/dogfood-headers.md) — затащить Header L/M/Section в хром самой DS (отдельный заход)
- [fieldset-brief.md](plans/fieldset-brief.md) — бриф заказчика на Fieldset: Framed/Plain, слоты (title/description/title-action/body), плотности, disabled; для отрисовки в Figma
- [angular-adoption.md](plans/angular-adoption.md) — свой npm-пакет стилей для будущих Angular-проектов; ngx-spacebridge не трогаем; созвон ~14–15.09.2026

- [gui-composition.md](infra/gui-composition.md) — сборка приложения из Page, Nav Bar, Side Navigation, Headers и Section Header; пример DPM.

- [Fieldsets — One Line View](components/fieldsets.md): оболочка формы, Header L + прокрутка + Action Bar.

- [Form Login](components/form-login.md): форма входа, размеры 320–384px, Header M и playground состояний.
