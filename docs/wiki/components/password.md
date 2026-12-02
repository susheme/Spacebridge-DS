# Password Input

> Password Input — скелет; заметки заполняются по ходу работы.

<!-- GEN:BEGIN — собрано `jsc tools/gen-wiki.js` (2026-12-02), между маркерами руками не править -->
**Факты из кода:**
- Файлы: `js/components/password.js` (212 строк) + `css/components/password.css` (44 строк)
- Load order: 19/57 в `index.html`
- Deps: `input` (см. `js/_index.js`)
- Используют его: никто
- Public API: `sbPwToggle`, `sbMkPassword`, `sbMkPasswordField`
- COMP_CSS: `password`
<!-- GEN:END -->

## Заметки

—

**15.09.2026:** фабрики экспортированы — `sbMkPassword` / `sbMkPasswordField` (симметрично sbMkTextField/sbMkField); copy-paste разметки потребителями больше не нужен.

**11.11.2026:** радиус поля — `--radius-4`, Disabled border — `--border-soft`.

Блок с глазом `.sb-pw-right` без левого разделителя и собственной заливки во всех состояниях; фон задаёт само поле.
