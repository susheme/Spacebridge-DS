# NMS — User Terminals

Локальное демо экрана по референсу списка терминалов. Открыть index.html в браузере; сборка и установка пакетов не нужны. Переносить вместе с корневыми папками DS: ссылки на ресурсы относительные.

## Композиция

- Navigation Bar Floating; компактная навигация открывается через отдельную кнопку menu.
- Основной контент — Page panel. Groups — нативный Side Bar: радиус 12 px, рамка border-soft, без внешней тени.
- Header L: название, счётчик, Search Bar, действия. На узких контейнерах действия доступны в More, поиск открывается кнопкой-лупой через Overlay DS.
- Groups: Header M, Search Bar, Side Navigation. При ширине менее 1200px панель открывается через кнопку папки.
- Sub Nav: Segment Menu слева, Filter справа. Настройка колонок находится в шапке таблицы.
- Table и Badge-Status Mini. При ширине менее 1000px IP доступны в деталях; при ширине 600px и ниже — записи с Property List.
- Table Footer вне прокручиваемого списка. Header и Sub Nav также не прокручиваются вместе с записями.
- Формы: Fieldsets с Header L и Action Bar, критические состояния Input, штатные Notification Bar.
- Тема: общий toggleTheme() и штатная анимация/цвет солнца и луны.

## Что работает

Поиск по имени/MAC/IP/группе, фильтр Online/Offline, поиск и выбор группы, сортировка колонок, выбор строк, размер страницы и пагинация, настройка необязательных колонок таблицы, детали терминала, копирование MAC (если браузер разрешает), создание группы и терминала с проверкой обязательных полей/MAC/IPv4. Выбор колонок относится к таблице, на телефоне кнопка скрыта.

Созданные данные хранятся в localStorage под ключом nms-terminals-v1. Для сброса удалить этот ключ в DevTools. Начальный набор — 15 терминалов в двух группах (10 + 5). Новые терминалы Offline, реального подключения к устройству нет.

SLA & QoS и Statistics используют статические значения из референсов для UT-101–UT-110; отсутствующие значения обозначены — или N/A. Другие разделы NMS отключены. Уведомления и профиль показывают явное состояние локального демо.

Используется текущая сине-голубая тема DS; золотые цвета и неизвестные значки типов из внешнего GUI не копируются. Тип терминала обозначен текстом.

## Проверка

В браузере проверены 1440×960, 1024×768, 768×1024 и 393×852, светлая/тёмная темы, поиск, выбор, сортировка, детали, фильтр, создание/валидация, сохранение после перезагрузки, Columns и мобильные окна. Скролл списка независимый от шапки и футера.

Новые общие компоненты DS для этого демо не создавались: добавлены только локальные данные, обработчики и адаптивная композиция.

Layout conventions: shell gutters and content insets are 16px. Hide unused
responsive slot wrappers together with their controls to avoid empty flex gaps.
Group Range counters show online/total, including 0/0 for empty groups.
Segment Menu stays above the Sub Nav separator; only its active indicator
extends over the separator. Do not offset the entire menu with negative margin.

The Groups tree and table share the same terminal records. Group-1 starts with
10 terminals and Group-2 with 5 (UT-111–UT-115). Group selection shows its
members; terminal selection shows that terminal; All terminals clears the
navigation scope. Navigation resets table search/status filters so the chosen
records stay visible. Tree search matches group and terminal names. Range
counters always show online/total membership; the header follows the selected
navigation scope. Demo revision 2 adds the second sample group once to existing
local data without clearing user-created groups or terminals.

SLA & QoS uses the supplied 02-list-sla-qos screenshot for UT-101–UT-110:
FL CIR 1 Mb/s on UT-101, otherwise 0 bps; FL MIR 500/250/150 Mb/s
for UT-101 / UT-102–105 / UT-106–110; RL CIR 0 bps and RL MIR 30 Mb/s.
RT application is enabled; Priority is blank and IPsec is unspecified.
Rates are stored numerically for sorting. UT-111–115 and newly created terminals
show unspecified values (—) until configuration is provided. This is demo data.

Statistics mirrors 03-list-statistics for UT-101–110. FL ES/NO values:
22.8, 22.8, 22.8, 22.8, 22.6, 22.8, 22.7, 22.7, 22.6, 22.9.
RL ES/NO values: 17, 16.6, 16.6, 16.6, 17, 15.6, 16.6, 17.6, 16.6, 18.
FL MODCOD, FL bitrate, RL bitrate and Session length show N/A as supplied.
Other terminals show —. These are static sample values, not live telemetry.
Statistics supports numeric ES/NO sorting, column settings and mobile properties.

## Editing a terminal

Use the row menu → Edit terminal, or Edit terminal in the details view.
The editor is a non-modal Fieldset page with Header L, Segment Menu, native
fields/selectors/toggles and a fixed Action Bar. Back and Cancel return to the
list; unsaved changes require Stay / Leave without saving in a DS confirmation
dialog. Tree navigation and browser Back share the guard; reload/close uses the
browser's unsaved-change prompt. Form tabs preserve the draft. Save validates
required fields, unique names/MACs, IPv4/masks, DHCP range order, and CIR≤MIR,
then updates local storage, table and tree. Storage failure keeps the draft open.

Networking and DHCP follow the supplied reference. The demo forward-link list
contains S2X-1430250000. SLA rates support bps/Mb/s display without changing the
underlying bit rates; QoS exposes the known RT application flag. Misc edits the
description. Networking includes NAT rules and static routes with native Tables,
inline rule editors, enable toggles, and add/delete actions. UT-101 starts with
the two NAT rules from the full reference; static routes start empty. Changes
belong to the terminal draft and persist only with Save. Validation checks IPv4
addresses/masks, ports (Any or 1–65535), route metric and port interface.
SLA has forward/return rates, constant rate, RT application, terminal priority,
and group summaries including the draft. Group capacities are reference demo
values; disabled overrides retain terminal values, with group inheritance left
to the backend. Templates are explicit demo profiles copied from existing
terminals. Terminal Priority and Priority Queue use manual entry pending the
real option catalog. QoS rules support inline CRUD and DSCP/IP/port validation.
IPSec has an enable switch, server/terminal IPs and ports; disabled fields retain
values. Misc edits TX power, type, coordinates and the native DS Textarea. No server configuration is submitted.

Editor sections animate height changes over 240 ms when rules or inline forms are added, edited or removed. Refresh preserves the editor scroll position and focused input. Rule editors receive focus without an immediate browser scroll; a minimal smooth scroll reveals the field after expansion. `prefers-reduced-motion` disables this motion. Keep spacing inside the scrollable content stack so Header L and Action Bar meet the scroll viewport directly.

Dynamic sections now retain inert outgoing snapshots for a 240 ms exit and animate entering sections and height changes. The same transition helper covers list and group-tree updates. Reduced motion skips transitions. Configuration uses native Header M without divider and scrolls with the form.

Groups uses the native Side Bar surface and scrolling body, without a Page or
Fieldset wrapper: 12 px container radius, border-soft border, no outer shadow.
The Navigation drawer uses Side Menu with its native Shadow-L. Both
retain DS row radii (4 px) and native hover/selected states. Group range counters
remain visible on hover because this demo does not expose row edit/delete actions.

Side Menu slides over the full viewport in the native DS Overlay, with scrim, focus trap, Escape and backdrop dismissal. Groups remains a non-modal drawer. Below 1200 px, Groups slides in and pushes the main content; at 600 px and below it overlays only the content area, leaving the top Navigation Bar accessible. Close buttons and Escape dismiss the drawers. Entry and exit take 240 ms; reduced motion disables transitions. The Header overflow action uses Primary.

Compact Header search uses the native Nav Bar search-overlay pattern. The search icon opens Search Bar at the top; closing applies the query to the list. The open Groups panel hides its Header trigger. Its collapse action uses side-bar-line S. Header titles ellipsize when space is limited.

## Admin - Notifications

Admin is now available in the same application through the shared navigation. The admin.js and admin.css modules are loaded by index.html. Alarms and Events each contain 15 reference records. Filtering, sorting, CSV export, pagination, columns, details and local shelving/purge are supported. Notification changes last until reload. Navigation away from a terminal draft uses the existing unsaved-changes confirmation.

Всплывающие формы используют sbMkFieldset({headerSize:'m'}) — Header M; основная страница редактирования сохраняет Header L. Icon-only кнопки используют размеры DS, без локальных переопределений ширины и padding.

### Notification filters

The filter window is 480 × 564 CSS px on desktop, constrained to the viewport with 16px outer margins. Header M and Action Bar stay outside the scrolling body.

Alarms/Events filters use a DS Overlay + Fieldset with Header M, native Input,
Selector, Datepicker, Search and Action Bar components. Dates accept yyyy-MM-dd;
times use HH:mm and the same clock as the displayed notification timestamps.
Empty time bounds mean the beginning/end of the selected day. Records without a
raised date are excluded when a date range is active. Apply commits the draft;
Clear all clears the draft, and closing discards it. Invalid ranges show a DS
Notification Bar. Filtering and exports operate on local demo records only.

Desktop navigation is centered against the entire Navigation Bar. Admin uses
the native dropdown for SLA Profiles & Templates, Accounts, Backups and Settings;
these destinations currently display explicit placeholders. Clicking Admin opens Notifications; its chevron (or Arrow Down on the focused
button) opens the section dropdown. Notifications are also accessible through the bell button.
