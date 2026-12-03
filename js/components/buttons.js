// ═══════════════════════════════════════════════════════════════════════════
//  BUTTONS
//  CSS в css/components/buttons.css — SYNC-маркеры обязательны.
//  При правке стилей — обновить ОБА места (window.COMP_CSS и CSS-файл).
// ═══════════════════════════════════════════════════════════════════════════

window.COMP_CSS.buttons = `.sb-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--gap-horiz-s);
  height: var(--btn-primary-min-height);
  min-height: var(--btn-primary-min-height);
  padding: 0 var(--pad-horiz-16);
  min-width: var(--btn-primary-min-width);
  border-radius: var(--radius-8);
  font-family: var(--font-body);
  font-size: var(--button-font-size);
  font-weight: var(--font-weight-semibold);
  line-height: 1;
  border: var(--border-width-1-5) solid transparent;
  cursor: pointer;
  transition: background 0.15s ease, border-color 0.15s ease, color 0.15s ease, opacity 0.15s ease, filter 0.15s ease;
  white-space: nowrap;
  text-decoration: none;
  letter-spacing: var(--letter-spacing);
  box-sizing: border-box;
  position: relative;
  -webkit-font-smoothing: antialiased;
}
.sb-btn:active:not(:disabled):not(.disabled) { transform: scale(0.98); }
.sb-btn:focus-visible { outline: var(--border-width-2) solid var(--primary); outline-offset: 2px; }

/* Icons: L=24px, S=16px */
.sb-btn svg { width: 24px; height: 24px; flex-shrink: 0; }
.sb-btn-sm svg { width: 16px; height: 16px; }

/* Враппер для inline-SVG иконок из папки Icons/ */
.sb-icon-wrap {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  line-height: 0;
}
.sb-icon-wrap svg { display: block; }

/* ── Size S ── */
.sb-btn-sm { height: 32px; min-height: 32px; padding: 0 var(--pad-horiz-16); font-size: var(--body-font-size-m); min-width: 80px; }
.sb-btn-sm svg { width: 16px; height: 16px; }

/* Medium: 32px for both text and icon-only controls; existing Button typography. */
.sb-btn-md {
  height: var(--btn-medium-max-height);
  min-height: var(--btn-medium-min-height);
  max-height: var(--btn-medium-max-height);
}
.sb-btn-md svg { width: 16px; height: 16px; }

/* ── Size Mini ── 24px текстовая кнопка (Figma Buttons-Rounded-S box +
   типографика Button-Mini 12/500/10). Для плотных мест: Snackbar-действия
   (Undo / Refresh), компактные слоты. Кап ширины 68 — текст режется ellipsis. */
.sb-btn-mini {
  height: var(--btn-rounded-max-height-s);
  min-height: var(--btn-rounded-min-height-s);
  max-height: var(--btn-rounded-max-height-s);
  min-width: var(--btn-rounded-min-width);
  max-width: var(--btn-rounded-max-width);
  padding: var(--pad-vert-4) var(--pad-horiz-8);
  gap: var(--gap-horiz-xs);
  border-radius: var(--radius-4);
  font-size: var(--button-mini-font-size);
  line-height: var(--button-mini-line-height);
  font-weight: var(--font-weight-medium);
  overflow: hidden;
  text-overflow: ellipsis;
}
.sb-btn-mini svg { width: 16px; height: 16px; }

/* ── Icon-only (square: width = height) ── */
.sb-btn-icon   { flex: 0 0 auto; min-width: unset; width: var(--btn-primary-min-height); padding: 0; }
/* Icon-Only Small — 24×24, radius-4, padding 4/2, gap 0 (Figma Buttons-Rounded-S) */
.sb-btn-icon.sb-btn-sm,
.sb-btn-icon.sb-btn-mini {
  width: var(--btn-rounded-max-width-s);
  min-width: var(--btn-rounded-min-width-s);
  max-width: var(--btn-rounded-max-width-s);
  height: var(--btn-rounded-max-height-s);
  min-height: var(--btn-rounded-min-height-s);
  max-height: var(--btn-rounded-max-height-s);
  padding: var(--pad-horiz-4) var(--pad-vert-2);
  gap: var(--gap-vert-0);
  border-radius: var(--radius-4);
}
/* ── Icon-only 2 Icons ── */
.sb-btn-icon-2          { min-width: unset; width: var(--btn-rounded-max-width); padding: var(--pad-horiz-4); gap: var(--gap-horiz-xs); }
.sb-btn-icon-2.sb-btn-sm { width: 52px; padding: var(--pad-horiz-4); gap: var(--gap-horiz-xs); }
.sb-btn-md.sb-btn-icon {
  width: var(--btn-medium-max-height);
  min-width: var(--btn-medium-min-height);
  max-width: var(--btn-medium-max-height);
}
.sb-btn-md.sb-btn-icon-2 { flex: 0 0 auto; }

/* ── PRIMARY ── */
.sb-btn-primary {
  background: var(--primary);
  color: var(--background);
  border-color: transparent;
}
.sb-btn-primary:hover,
.sb-btn-primary.is-hover {
  border-color: var(--primary-hover);
  box-shadow:
    0 6px 10px -6px var(--primary-hover),
    0 2px 8px  0px var(--primary-hover),
    0 10px 20px 0px var(--primary-hover);
}

/* ── SECONDARY ── */
.sb-btn-secondary { background: var(--surface-1); color: var(--primary); border-color: transparent; }
.sb-btn-secondary:hover,
.sb-btn-secondary.is-hover {
  background: var(--primary-hover);
  border-color: transparent;
  color: var(--primary);
}

/* ── TEXT / LINK ── */
.sb-btn-text { background: transparent; color: var(--primary); border-color: transparent; min-width: unset; padding: 0 var(--pad-horiz-8); }
.sb-btn-text:hover,
.sb-btn-text.is-hover { background: transparent; border-color: var(--primary); }
/* Text Critical — overrides base .sb-btn-critical background */
.sb-btn-text.sb-btn-critical { background: transparent; color: var(--error); border-color: transparent; box-shadow: none; }
.sb-btn-text.sb-btn-critical:hover,
.sb-btn-text.sb-btn-critical.is-hover { background: transparent; border-color: var(--error); box-shadow: none; }

/* ── Variant: Link ── кнопка-ссылка (спека 04.09): бокс Rounded-S 24px,
   padding 0, radius 2, фон background; типографика Link S 14/500 c
   underline. Line-height — общий Link 14: переменной Line-Hight-S=10 в
   Figma-экспорте нет. Цвет «Color» в экспорте не зарезолвился — принят
   --primary, как у .sb-link-*. Ховер — прозрачность 0.8 (решение 04.09).
   С critical не сочетается. */
.sb-btn-link {
  background: var(--background);
  color: var(--primary);
  border-color: transparent;
  height: var(--btn-rounded-max-height-s);
  min-height: var(--btn-rounded-min-height-s);
  max-height: var(--btn-rounded-max-height-s);
  min-width: unset;
  padding: 0;
  border-radius: var(--radius-2);
  font-size: var(--link-font-size-s);
  line-height: var(--link-line-height);
  font-weight: var(--font-weight-medium);
  text-decoration: underline;
  text-underline-position: from-font;
}
.sb-btn-link:hover,
.sb-btn-link.is-hover { opacity: 0.8; }

/* ── CRITICAL (Primary flavor) ── */
.sb-btn-critical {
  background: var(--error);
  color: var(--background);
  border-color: transparent;
}
.sb-btn-critical:hover,
.sb-btn-critical.is-hover {
  border-color: var(--error-hover);
  box-shadow:
    0 6px 10px -6px var(--error-hover),
    0 2px 8px  0px var(--error-hover),
    0 10px 20px 0px var(--error-hover);
}

/* ── SECONDARY CRITICAL ── */
.sb-btn-secondary.sb-btn-critical { background: var(--surface-1); color: var(--error); border-color: transparent; }
.sb-btn-secondary.sb-btn-critical:hover,
.sb-btn-secondary.sb-btn-critical.is-hover { background: var(--error-hover); border-color: transparent; box-shadow: none; }

/* ── DISABLED — точно по Figma: серый фон, серый текст (не opacity!) ── */
.sb-btn:disabled, .sb-btn.disabled {
  background: var(--surface-1) !important;
  color: var(--border) !important;
  border-color: transparent !important;
  box-shadow: none !important;
  cursor: not-allowed;
  pointer-events: none;
}

/* ── LOADING ── */
.sb-btn-loading {
  pointer-events: none;
  cursor: default;
  color: transparent !important;
}
.sb-btn-loading > * { visibility: hidden; }
.sb-btn-loading::after {
  content: '';
  position: absolute;
  inset: 0;
  margin: auto;
  width: 16px; height: 16px;
  border: var(--border-width-2) solid var(--shadow-lg);
  border-top-color: var(--background);
  border-radius: 50%;
  animation: sb-spin 0.6s linear infinite;
}
.sb-btn-secondary.sb-btn-loading::after,
.sb-btn-text.sb-btn-loading::after {
  border-color: var(--border);
  border-top-color: var(--primary);
}
.sb-btn-secondary.sb-btn-critical.sb-btn-loading::after {
  border-color: var(--error-hover);
  border-top-color: var(--error);
}

@keyframes sb-spin { to { transform: rotate(360deg); } }

/* ── BUTTON SHOWCASE TABLE (doc page) ── */
.btn-showcase-wrap {
  overflow-x: auto;
  margin-bottom: 8px;
  border-radius: var(--radius-8);
  border: var(--border-width-1) solid var(--border);
}
.btn-showcase-table {
  width: max-content;
  min-width: 100%;
  border-collapse: collapse;
}
.btn-showcase-table th {
  padding: var(--pad-vert-8) var(--pad-horiz-24);
  color: var(--text-muted);
  background: var(--surface-1);
  border-bottom: var(--border-width-1) solid var(--border);
  white-space: nowrap;
  text-align: center;
}
.btn-showcase-table th:first-child { text-align: left; min-width: 140px; padding-left: var(--pad-horiz-16); }
.btn-showcase-table td {
  padding: var(--pad-vert-8) var(--pad-horiz-24);
  border-bottom: var(--border-width-1) solid var(--border);
  vertical-align: middle;
  text-align: center;
}
.btn-showcase-table td:first-child { text-align: left; padding-left: var(--pad-horiz-16); }
.btn-showcase-table tr:last-child td { border-bottom: none; }
.btn-showcase-table tr:hover td { background: var(--surface-2); }
.btn-variant-label {
  color: var(--text-tertiary);
  white-space: nowrap;
}
/* Composition wrapper: icon-only Secondary button + label рядом. Используется
   в Tool Bar / Header / любых slot'ах где icon-only кнопке нужен текстовый
   контекст. Label кладётся слева или справа от кнопки (контролится HTML-порядком). */
.sb-btn-with-label {
  display: inline-flex;
  align-items: center;
  gap: var(--gap-vert-s);
  padding: var(--pad-vert-0) var(--pad-horiz-0);
}
.sb-btn-with-label-text {
  color: var(--text-tertiary);
  white-space: nowrap;
}`;

// --- BUTTONS ---
(() => {
/**
 * Канонический порядок классов кнопки — ЕДИНСТВЕННЫЙ разрешённый в DS:
 *   sb-btn → variant → critical → size → icon → loading → потребительский cls
 * До появления фабрики один и тот же вариант писался в двух порядках
 * (…sb-btn-sm sb-btn-icon ×39 против …sb-btn-icon sb-btn-sm ×12).
 *
 * Critical у Primary ЗАМЕЩАЕТ класс варианта (`.sb-btn-critical` в CSS — это
 * и есть primary-flavor критикал), у Secondary/Text — добавляется к нему.
 */
function btnClass({ variant, size, critical, iconOnly, twoIcons, loading, cls }) {
  let c = 'sb-btn';
  if (variant === 'primary')   c += critical ? ' sb-btn-critical' : ' sb-btn-primary';
  if (variant === 'secondary') c += critical ? ' sb-btn-secondary sb-btn-critical' : ' sb-btn-secondary';
  if (variant === 'text')      c += critical ? ' sb-btn-text sb-btn-critical' : ' sb-btn-text';
  if (variant === 'link')      c += ' sb-btn-link';
  if (size === 'm')            c += ' sb-btn-md';
  if (size === 's')            c += ' sb-btn-sm';
  if (size === 'mini')         c += ' sb-btn-mini';
  if (iconOnly)                c += twoIcons ? ' sb-btn-icon-2' : ' sb-btn-icon';
  if (loading)                 c += ' sb-btn-loading';
  if (cls)                     c += ' ' + cls;
  return c;
}

/**
 * sbMkButton({ label, variant, size, critical, icon, iconRight, iconSize,
 *              iconOnly, disabled, loading, href, cls, attrs })
 *
 *  label      — текст кнопки. Пустой + есть icon → кнопка становится icon-only.
 *  variant    — 'primary' | 'secondary' | 'text' | 'link'   (default 'secondary')
 *               link — кнопка-ссылка Link S с underline; с critical и
 *               size не сочетается, обычно рендерится с href
 *  size       — 'l' (40px) | 'm' (32px) | 'mini' (24px), default 'l'.
 *               's' is a legacy alias: text 32px, icon-only 24px.
 *  critical   — деструктивный акцент (Delete и пр.)
 *  icon       — имя из ICON_PATHS; слева от лейбла, либо единственная иконка
 *  iconRight  — имя из ICON_PATHS; справа от лейбла. У icon-only вторая иконка
 *               даёт `.sb-btn-icon-2` (68px, две иконки — dropdown-триггер).
 *  iconSize   — 'L' | 'M' | 'S' | px. Default 'L' — как у sbIcon. НЕ выводится
 *               из size: S-иконки рисуются собственным path'ом из ICON_PATHS_S,
 *               так что подмена размера меняет геометрию глифа, а не масштаб.
 *  iconOnly   — явный override авто-вывода (нужен для кнопки без иконки и без
 *               лейбла, либо когда лейбл есть, а кнопка всё равно квадратная)
 *  href       — задан → рендерится <a>, иначе <button type="button">
 *  cls        — потребительский класс: 'sb-header-l-action', 'sb-tool-bar-action'
 *  attrs      — сырая строка атрибутов: onclick / aria-label / title / style
 *  content    — сырой inner HTML вместо сборки из icon/label. Для кнопок, где
 *               содержимое несёт собственную структуру: две иконки под
 *               CSS-переключение (Nav Bar burger), лейбл в своём span'е.
 *               Форму кнопки (в т.ч. iconOnly) при этом задаёшь явно.
 */
function mkButton(o = {}) {
  const {
    label = '', variant = 'secondary', size = 'l', critical = false,
    icon = '', iconRight = '', iconSize = size === 'm' ? 'S' : 'L', content = '',
    disabled = false, loading = false, href = '', cls = '', attrs = '',
  } = o;

  // Авто-вывод: иконка без лейбла = icon-only. Явный iconOnly перебивает.
  const iconOnly = o.iconOnly !== undefined ? !!o.iconOnly : (!label && !!icon);
  const twoIcons = iconOnly && !!icon && !!iconRight;

  const c = btnClass({ variant, size: variant === 'link' ? 'l' : size, critical, iconOnly, twoIcons, loading, cls });

  let inner;
  if (content) {
    inner = content;
  } else if (iconOnly) {
    inner = (icon ? sbIcon(icon, iconSize) : '')
          + (twoIcons ? sbIcon(iconRight, iconSize) : '');
  } else {
    inner = (icon ? sbIcon(icon, iconSize) + ' ' : '')
          + label
          + (iconRight ? ' ' + sbIcon(iconRight, iconSize) : '');
  }

  // <a> не понимает атрибут disabled — гасим классом (.sb-btn.disabled в CSS).
  if (href) {
    const dis = disabled ? ' disabled' : '';
    return `<a class="${c}${dis}" href="${href}"${attrs}>${inner}</a>`;
  }
  return `<button type="button" class="${c}"${boolAttr('disabled', disabled)}${attrs}>${inner}</button>`;
}

/**
 * sbMkButtonWithLabel({ ...btnProps, text, side })
 * Композиция «icon-only кнопка + подпись рядом» (.sb-btn-with-label).
 * Подпись стоит СНАРУЖИ кнопки, поэтому это отдельная фабрика, а не опция:
 * side — 'left' | 'right' (default) | 'both'.
 */
function mkButtonWithLabel(o = {}) {
  const { text = '', side = 'right', ...btnProps } = o;
  const btn = mkButton(btnProps);
  if (!text) return btn;
  const lbl = `<span class="sb-btn-with-label-text sb-title-m sb-fw-semibold">${text}</span>`;
  const parts = [
    (side === 'left'  || side === 'both') ? lbl : '',
    btn,
    (side === 'right' || side === 'both') ? lbl : '',
  ].filter(Boolean).join('');
  return `<span class="sb-btn-with-label">${parts}</span>`;
}

window.sbMkButton = mkButton;
window.sbMkButtonWithLabel = mkButtonWithLabel;

// A single size choice controls both text and icon-only buttons.
function pgProps(s) {
  return {
    label:     s.iconOnly ? '' : 'Button',
    variant:   s.type,
    size:      s.size || 'l',
    iconSize:  s.size === 'l' ? 'L' : 'S',
    critical:  s.critical,
    icon:      s.iconOnly ? 'add-line' : (s.iconL ? 'radar-line' : ''),
    iconRight: s.iconOnly ? (s.twoIcons ? 'arrow-drop-down-line' : '') : (s.iconR ? 'arrow-drop-down-line' : ''),
    iconOnly:  s.iconOnly,
    disabled:  s.disabled,
    loading:   s.loading,
  };
}
function pgRender(s) {
  const props = pgProps(s);
  if (s.iconOnly && (s.labelLeft || s.labelRight)) {
    const side = (s.labelLeft && s.labelRight) ? 'both' : (s.labelLeft ? 'left' : 'right');
    return sbMkButtonWithLabel({ ...props, text: 'Label', side });
  }
  return sbMkButton(props);
}
sbRegister({
  name: 'buttons',
  title: 'Buttons',
  description: sbT(
    'The Basic button component from Figma. Types: Primary, Secondary, Text. States: Hover, Disable, Loading, Critical. Icon options: left, right, icon-only. Examples: Primary — a form submit; Secondary — a Back button in a header.',
    'Компонент Basic из Figma. Типы: Primary, Secondary, Text. Состояния: Hover, Disable, Loading, Critical. Иконки: слева, справа, icon-only. Примеры: Primary — отправка формы; Secondary — кнопка Back в хедере.'
  ) + sbDocNote('Tech Info', sbT(
    '<b>Sizes:</b>'
    + '<ul><li>L: 40px;</li><li>M: 32px, with fixed minimum and maximum height; Button typography and 16px icons;</li><li>Mini: 24px — text width 40–68, Button-Mini typography (12/500/10); icon-only 24×24;</li><li>Link: fixed 24px.</li></ul>'
    + '<b>API — never hand-write the markup:</b>'
    + '<ul><li><code>sbMkButton({ label, variant, size, critical, icon, iconRight, iconSize, iconOnly, disabled, loading, href, cls, attrs, content })</code>;</li>'
    + '<li><code>sbMkButtonWithLabel({ ...btnProps, text, side })</code> — icon-only button with a caption next to it;</li>'
    + '<li>an icon with no label makes the button icon-only automatically; two icons on an icon-only button give the 68px two-icon shape;</li>'
    + '<li>the factory owns the class order — <code>sb-btn</code> → variant → critical → size → icon → loading → your <code>cls</code>.</li></ul>',
    '<b>Размеры:</b>'
    + '<ul><li>L: 40px;</li><li>M: 32px, фиксированная минимальная и максимальная высота; типографика Button, иконки 16px;</li><li>Mini: 24px — ширина текстовой кнопки 40–68, типографика Button-Mini (12/500/10); icon-only 24×24;</li><li>Link: фиксированные 24px.</li></ul>'
    + '<b>API — разметку руками не писать:</b>'
    + '<ul><li><code>sbMkButton({ label, variant, size, critical, icon, iconRight, iconSize, iconOnly, disabled, loading, href, cls, attrs, content })</code>;</li>'
    + '<li><code>sbMkButtonWithLabel({ ...btnProps, text, side })</code> — icon-only кнопка с подписью рядом;</li>'
    + '<li>иконка без лейбла делает кнопку icon-only сама; две иконки на icon-only дают форму 68px под две иконки;</li>'
    + '<li>порядок классов держит фабрика — <code>sb-btn</code> → вариант → critical → размер → icon → loading → твой <code>cls</code>.</li></ul>'
  )),
  playground: {
    title: 'Regular',
    state: { type: 'primary', size: 'l', previousSize: 'l', iconL: false, iconR: false, disabled: false, loading: false, critical: false, iconOnly: false, twoIcons: false, labelLeft: false, labelRight: false },
    controls(pg) {
      // Variant — одиночный select с label'ом (без обёртки в pg-group: один
      // контрол в группе — избыточная декорация). Modifiers / State — pg-group'ы
      // с 3 toggle'ами каждый.
      return `${pg.select('type', [
          { value: 'primary',   label: 'Primary'   },
          { value: 'secondary', label: 'Secondary' },
          { value: 'text',      label: 'Text'      },
          { value: 'link',      label: 'Link'      },
        ], { label: 'Variant' })}
        ${pg.select('size', [
          { value: 'l', label: 'L · 40 px' },
          { value: 'm', label: 'M · 32 px' },
          { value: 'mini', label: 'Mini · 24 px' },
        ], { label: 'Size' })}
        ${sbPgGroup('Modifiers', `
            <div class="pg-toggles">
              ${pg.toggle('iconL',    'Icon-L')}
              ${pg.toggle('iconR',    'Icon-R')}
              ${pg.toggle('iconOnly', 'Icon-Only')}
            </div>
          `)}
        ${sbPgGroup('State', `
            <div class="pg-toggles">
              ${pg.toggle('disabled', 'Disable')}
              ${pg.toggle('loading',  'Loading')}
              ${pg.toggle('critical', 'Critical')}
            </div>
          `)}`;
    },
    onControlChange(key, val, s) {
      if (key === 'iconOnly') {
        if (s.iconOnly) { s.iconL = false; s.iconR = false; }
        else { s.twoIcons = false; }
      }
      if ((key === 'iconL' || key === 'iconR') && val) {
        s.iconOnly = false;
      }
      if (key === 'type') {
        if (val === 'link') { s.previousSize = s.size; s.size = 'mini'; }
        else { s.size = s.previousSize; }
      }
      if (key === 'size' && s.type !== 'link') s.previousSize = s.size;
    },
    syncControls(s, container) {
      container.querySelectorAll('[data-pg-ctrl]').forEach(el => {
        const key = el.getAttribute('data-pg-ctrl');
        if (key === 'iconL' || key === 'iconR') {
          el.classList.toggle('is-disabled', !!s.iconOnly);
        }
        if (key === 'size') {
          el.disabled = s.type === 'link';
          el.closest('.pg-sel-wrap').querySelector('.sb-sel').classList.toggle('disabled', el.disabled);
        }
      });
    },
    render: pgRender,
    extraPreview(s) {
      // Контрол плейграунда на НАТИВНОМ DS-чекбоксе (был <input class="sb-checkbox">
      // — нативный инпут под чужим классом, мимо компонента). Режим static: состояние
      // живёт в SB_PG, поэтому тогл наш, а не встроенный. Лейбл встроен в компонент,
      // отдельный <label> и обёртка .pg-cb-group больше не нужны.
      const cb = (key, label) => sbMkCheckbox({
        label,
        checked: !!s[key],
        static: true,
        attrs: `onclick="SB_PG.set('buttons','${key}',!SB_PG.state('buttons').${key})"`,
      });
      if (!s.iconOnly) return '';
      return `<div class="pg-extras-row" style="display:grid;grid-template-columns:auto auto;gap:var(--gap-vert-s) var(--gap-horiz-lg);justify-content:center">
        ${cb('twoIcons', '2 Icons')}
        ${cb('labelLeft', 'Label Left')}
        ${cb('labelRight', 'Label Right')}
      </div>`;
    },
    genCode(s) {
      return { html: pgRender(s), css: COMP_CSS.buttons };
    },
  },
});
})();
