# Textarea

> Textarea — скелет; заметки заполняются по ходу работы.

<!-- GEN:BEGIN — собрано `jsc tools/gen-wiki.js` (2026-12-02), между маркерами руками не править -->
**Факты из кода:**
- Файлы: `js/components/textarea.js` (225 строк) + `css/components/textarea.css` (79 строк)
- Load order: 18/57 в `index.html`
- Deps: `input` (см. `js/_index.js`)
- Используют его: никто
- Public API: `sbMkTextarea`, `sbMkTextareaField`
- COMP_CSS: `textarea`
<!-- GEN:END -->

## Заметки

—

**11.11.2026:** радиус поля — `--radius-4`, Disabled border — `--border-soft`.

**25.11.2026:** существующие фабрики доступны приложениям как `sbMkTextarea(opts)` и `sbMkTextareaField(opts, {label, subscription, description, twoRow})`. Разметка и стили не изменены.
