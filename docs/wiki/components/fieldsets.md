# Fieldsets

<!-- GEN:BEGIN — собрано `jsc tools/gen-wiki.js` (2026-12-02), между маркерами руками не править -->
**Факты из кода:**
- Файлы: `js/components/fieldsets.js` (111 строк) + `css/components/fieldsets.css` (77 строк)
- Load order: 54/57 в `index.html`
- Deps: `header-l`, `header-m`, `action-bar`, `grid-system`, `section-header`, `input`, `selectors`, `file-uploader` (см. `js/_index.js`)
- Используют его: `form-login`
- Public API: `sbMkFieldsetSection`, `sbMkFieldset`
- COMP_CSS: `fieldsets`
<!-- GEN:END -->

One Line View / Two Line View — оболочка формы по спецификации пользователя от 18.11.2026.

- Фабрика: `sbMkFieldset({ header, headerSize, body, sections, view, actions, cls, attrs })`.
- `header` — параметры выбранного штатного `sbMkHeaderL` или `sbMkHeaderM`, `actions` — параметры штатного `sbMkActionBar`; `body` — доверенная HTML-разметка потребителя.
- `headerSize: 'l' | 'm'` выбирает Header L (по умолчанию) или Header M независимо от One/Two Line View. В playground доступен селектор Header. Параметры слотов передаются через `header` по API выбранного хедера; для Header M поддерживается `divider:false`.
- Высота 800px через `--fieldset-max-height`; min-height 320px. Ширина 100% в пределах существующих Figma-токенов 320–1280px (Mobile max 1024px).
- Padding 0/16/16/16, gap m, radius 16, background, Shadow-L. Перепутанные horiz/vert имена в экспорте приведены к конвенции CSS DS.
- Header L / Header M и Action Bar вне прокручиваемого body. Оба хедера без дополнительных горизонтальных отступов: их обеспечивает оболочка.
- Это не Overlay: модальность и ограничение по высоте viewport задаёт потребитель. Интеграция в DPM выполняется отдельным этапом.
- API Action Bar пока предоставляет массив buttons и align, без независимого левого слота сброса. Этот слот на референсе ещё не реализован; не подменять Action Bar собственной разметкой.

Каталог: Layout → Fieldsets, статус In Progress. Примеры используют Section Header, поля Input/Selector и Upload Area из DS. Полный состав опций шапки и Action Bar с референса пока не воспроизведён.

Проверка: 23 теста DS; Chromium — ширина 320/1280px, высота 800px, внутренний scroll с неподвижными шапкой и действиями.

## Two Line View — 18.11.2026

`view: 'two-line'` располагает заголовок слева, группу справа. `view: 'one-line'` (default) размещает заголовок над группой. `sections: [{ title, description?, content }]` собирает секции через `sbMkFieldsetSection`; если sections не передан, сохраняется свободный body.

Секция: flex, align-start, gap m, padding 0. Контент: column, align-start, padding 16, gap m. Ширина 516px — базис flex; левый базис 268px взят из пропорции референса. Группа имеет border-soft 2px и radius 8 по видимой рамке референса. При ширине тела <=640px колонки складываются вертикально. Это адаптация контейнера, не новый токен Figma. Сетка полей собирается штатным Grid System.

Chromium: проверены ширины 1280 и 320, направление секций, отсутствие горизонтального переполнения и неподвижность Header L/Action Bar при внутреннем скролле. 23 теста DS проходят.

Ограничения полей: не отменять `--text-field-max-width` (Mobile 320 / Tablet 400 / Desktop 808px). Input/Selector в примерах сгруппированы штатным sbMkGrid с минимумом `--text-field-min-width`; помещающиеся поля идут в одной строке, остальные переносятся. Метки над контролами.

В Two Line View можно смешивать поля с верхней меткой и штатные `sbMkField` / `sbMkSelField` с `{label, twoRow:true}`. Горизонтальная строка: метка слева, контрол справа, колонки равные; ограничение max-width остаётся на контроле. При ширине тела <=360px метка переносится наверх. One Line View сохраняет поля в адаптивном ряду.

При наличии прямого дочернего Action Bar нижний padding оболочки равен 0: нижний отступ обеспечивает сам Action Bar. Без Action Bar сохраняется базовый padding-bottom 16px.

## Login dimension tokens

The Dimensions mode exports define a separate login size range, identical in
Mobile, Tablet and Desktop: width 320–384px; height 320–640px.
Generated variables: `--fieldset-login-min-width`, `--fieldset-login-max-width`,
`--fieldset-login-min-height`, `--fieldset-login-max-height`.
These tokens describe login composition bounds; the default Fieldset continues
using its existing `--fieldset-*` dimensions.

The [Form Login](form-login.md) composition uses the login width tokens and the
general 320–800px height limits, as explicitly specified in its supplied layout.
