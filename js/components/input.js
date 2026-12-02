// ═══════════════════════════════════════════════════════════════════════════
//  INPUT
//  CSS в css/components/input.css — SYNC-маркеры обязательны.
//  При правке стилей — обновить ОБА места (window.COMP_CSS и CSS-файл).
// ═══════════════════════════════════════════════════════════════════════════

window.COMP_CSS["input-field"] = `.sb-tf {
  display: flex; align-items: center; justify-content: space-between;
  height: var(--text-field-height-l); min-width: var(--text-field-min-width); max-width: var(--text-field-max-width);
  border-radius: var(--radius-4); border: var(--border-width-1-5) solid var(--border);
  background: var(--surface-1);
  overflow: hidden; padding-left: var(--pad-horiz-8);
  transition: border-color 0.15s, background 0.15s;
}
.sb-tf-input {
  flex: 1; min-width: 0; height: 100%;
  border: none; outline: none; background: transparent;
  font-size: var(--title-font-size-m); font-weight: var(--font-weight-regular); line-height: var(--body-line-height);
  font-family: var(--font-body);
  color: var(--text-tertiary);
}
.sb-tf-input::placeholder { color: var(--text-secondary); }
.sb-tf-right {
  flex-shrink: 0; height: 100%;
  padding: 0 var(--pad-horiz-8);
  display: flex; align-items: center; justify-content: flex-end; gap: var(--gap-horiz-s);
  background: var(--surface-1);
  border-radius: 0 var(--radius-4) var(--radius-4) 0;
  transition: border-color 0.15s, background 0.15s;
}
.sb-tf-title {
  font-size: var(--title-font-size-m); font-weight: var(--font-weight-regular); line-height: var(--body-line-height);
  font-family: var(--font-body);
  color: var(--text-secondary); white-space: nowrap;
}
/* Selected / Focus */
.sb-tf.selected, .sb-tf:focus-within {
  background: var(--background); border-color: var(--primary);
}
.sb-tf.selected .sb-tf-right,
.sb-tf:focus-within .sb-tf-right { background: var(--background); }
/* Critical */
.sb-tf.critical { background: var(--background); border-color: var(--error); }
.sb-tf.critical .sb-tf-right { background: var(--background); }
.sb-tf.critical .sb-tf-title { color: var(--error); }
/* Disabled */
.sb-tf.disabled { border-color: var(--border-soft); pointer-events: none; cursor: not-allowed; }
.sb-tf.disabled .sb-tf-input,
.sb-tf.disabled .sb-tf-title { color: var(--border); }
.sb-tf.disabled .sb-tf-right { background: var(--surface-1); }
/* Read Only */
.sb-tf.read-only { border-color: transparent; pointer-events: none; }
.sb-tf.read-only .sb-tf-input { caret-color: transparent; }
/* Line View */
.sb-tf.line-view {
  background: transparent; border: none; border-radius: 0;
  border-bottom: var(--border-width-1-5) solid var(--border); padding-left: 0;
}
.sb-tf.line-view .sb-tf-right { background: transparent; }
.sb-tf.line-view.selected, .sb-tf.line-view:focus-within { background: transparent; border-bottom-color: var(--primary); }
.sb-tf.line-view.selected .sb-tf-right, .sb-tf.line-view:focus-within .sb-tf-right { background: transparent; }
.sb-tf.line-view.critical { background: transparent; border-bottom-color: var(--error); }
.sb-tf.line-view.critical .sb-tf-right { background: transparent; }
.sb-tf.line-view.disabled .sb-tf-right { background: transparent; }
.sb-tf.line-view.disabled { border-bottom-color: var(--border-soft); }`;

window.COMP_CSS["input-field-wrap"] = `.sb-field { display: flex; flex-direction: column; width: 100%; }
.sb-field-label { font-size: var(--title-font-size-s); font-weight: var(--font-weight-bold); line-height: var(--title-line-height-s); letter-spacing: var(--letter-spacing); color: var(--text-tertiary); margin-bottom: var(--gap-vert-s); }
.sb-field-sub { font-size: var(--body-font-size-s); font-weight: var(--font-weight-regular); line-height: var(--link-line-height); color: var(--text-secondary); margin-top: 8px; }
.sb-field-sub--error { color: var(--error); }
.sb-field-desc { font-size: var(--body-font-size-m); font-weight: var(--font-weight-regular); line-height: var(--body-line-height); color: var(--text-secondary); margin-top: 4px; }
.sb-field.two-row { flex-direction: row; align-items: flex-start; gap: var(--gap-horiz-m); }
.sb-field.two-row .sb-field-left { display: flex; flex-direction: column; flex-shrink: 0; width: var(--field-label-w, auto); padding-top: var(--pad-vert-4); }
.sb-field.two-row .sb-field-left .sb-field-label { margin-bottom: 0; }
.sb-field.two-row .sb-field-right { flex: 1; display: flex; flex-direction: column; min-width: 0; }
.sb-field-group { display: flex; flex-direction: column; gap: var(--gap-horiz-m); --field-label-w: 140px; }`;

// --- INPUT ---
(() => {
  const CLEAR_ICON = SB_GLYPHS.clear;

  function mkTf(opts = {}) {
    const { value = 'Input', placeholder, selected, critical, disabled, readOnly, lineView, showTitle = true, title = 'Title', fieldMode } = opts;
    let cls = 'sb-tf';
    if (selected)  cls += ' selected';
    if (critical)  cls += ' critical';
    if (disabled)  cls += ' disabled';
    if (readOnly)  cls += ' read-only';
    if (lineView)  cls += ' line-view';
    // placeholder: true → демо-текст 'Placeholder'; строка → свой текст.
    const inputVal    = placeholder ? '' : value;
    const inputPH     = placeholder ? (typeof placeholder === 'string' ? placeholder : 'Placeholder') : '';
    const widthCls  = fieldMode ? 'sec-w100' : 'sec-narrow';
    const onInput     = `oninput="var b=this.closest('.sb-tf').querySelector('.sb-tf-clear');if(b)b.style.display=this.value.length?'flex':'none'"`;
    const clearBtn    = `<button class="sb-tf-clear" style="background:none;border:none;cursor:pointer;color:var(--text-secondary);display:none;padding:0;align-items:center" onclick="var i=this.closest('.sb-tf').querySelector('input');i.value='';i.dispatchEvent(new Event('input'));i.focus()">${CLEAR_ICON}</button>`;
    const rightEl     = showTitle
      ? `<div class="sb-tf-right">${clearBtn}<span class="sb-tf-title">${title}</span></div>` : '';
    return `<div class="${cls} ${widthCls}"><input class="sb-tf-input" type="text" value="${inputVal}" placeholder="${inputPH}" ${onInput}>${rightEl}</div>`;
  }

  function mkField(tfOpts = {}, fOpts = {}) {
    const { label, subscription, description, twoRow } = fOpts;
    const inputEl = mkTf({ ...tfOpts, fieldMode: true });
    if (!label && !subscription) return mkTf(tfOpts);
    const subEl = subscription
      ? `<span class="sb-field-sub${tfOpts.critical ? ' sb-field-sub--error' : ''}">${subscription}</span>`
      : '';
    if (twoRow) {
      return `<div class="sb-field two-row">
        <div class="sb-field-left">
          ${label       ? `<span class="sb-field-label">${label}</span>` : ''}
          ${description ? `<span class="sb-field-desc">${description}</span>` : ''}
        </div>
        <div class="sb-field-right">
          ${inputEl}
          ${subEl}
        </div>
      </div>`;
    }
    return `<div class="sb-field">
      ${label ? `<span class="sb-field-label">${label}</span>` : ''}
      ${inputEl}
      ${subEl}
    </div>`;
  }

  // Экспорт фабрик (09.09.2026, для Dialogues type='form'/sbShowPrompt):
  // потребители собирают поле фабрикой, а не копией разметки (Догма Клементия).
  window.sbMkTextField = mkTf;
  window.sbMkField = mkField;

  sbRegister({
    name: 'input',
    title: 'Input',
    description: sbT(
      'A single-line text field. Two variants: Filled and Line View. States: Default, Placeholder, Selected, Critical, Disabled, Read Only. Label, Subscription and a 2-row layout supported. Example: a device name field in a settings form.',
      'Однострочное текстовое поле. Два варианта: Filled и Line View. Состояния: Default, Placeholder, Selected, Critical, Disabled, Read Only. Поддерживает Label, Subscription и 2-row лейаут. Пример: поле имени устройства в форме настроек.'
    ) + sbDocNote('Tech Info', sbT(
      '<b>Geometry:</b>'
      + '<ul><li>Height: 32px;</li><li>Border-radius: 4px.</li></ul>',
      '<b>Геометрия:</b>'
      + '<ul><li>Высота: 32px;</li><li>Border-radius: 4px.</li></ul>'
    )),
    playground: {
      title: 'Input Playground',
      wide: true,
      state: { placeholder: false, selected: false, critical: false, disabled: false, readOnly: false, lineView: false, showTitle: true, showLabel: false, showSub: false, twoRow: false, showDesc: false },
      controls(pg) {
        // 2 группы: State (включая Line View — визуальный вариант) / Anatomy.
        // Style-группу с одним Line View сложили в State, чтобы не плодить
        // микро-группу из одного контрола.
        return `${sbPgGroup('State', `
              <div class="pg-toggles">
                ${pg.toggle('placeholder', 'Placeholder')}
                ${pg.toggle('selected',   'Selected')}
                ${pg.toggle('critical',   'Critical')}
                ${pg.toggle('disabled',   'Disable')}
                ${pg.toggle('readOnly',   'Read Only')}
                ${pg.toggle('lineView',   'Line View')}
              </div>
          `)}
          ${sbPgGroup('Anatomy', `
              <div class="pg-toggles">
                ${pg.toggle('showTitle',  'Title')}
                ${pg.toggle('showLabel',  'Label')}
                ${pg.toggle('showSub',    'Subscription')}
                ${pg.toggle('twoRow',     '2 Rows',       { requires: 'showLabel' })}
                ${pg.toggle('showDesc',   'Description',  { requires: 'showLabel' })}
              </div>
          `)}`;
      },
      render(s) {
        const fOpts = {
          label:        s.showLabel ? 'Label' : null,
          subscription: s.showSub   ? 'Subscription text' : null,
          description:  s.showDesc && s.twoRow ? 'Description text' : null,
          twoRow:       s.twoRow && s.showLabel,
        };
        return `<div style="width:100%;max-width:360px">${mkField(s, fOpts)}</div>`;
      },
      genCode(s) {
        const fOpts = {
          label:        s.showLabel ? 'Label' : null,
          subscription: s.showSub   ? 'Subscription text' : null,
          description:  s.showDesc && s.twoRow ? 'Description text' : null,
          twoRow:       s.twoRow && s.showLabel,
        };
        const css = (s.showLabel || s.showSub)
          ? COMP_CSS["input-field"] + '\n' + COMP_CSS["input-field-wrap"]
          : COMP_CSS["input-field"];
        return { html: mkField(s, fOpts), css };
      },
    },
    sections: [
      {
        title: sbT('With Title', 'С тайтлом'),
        desc: sbT(
          'All states with right content (a title): Default, Placeholder, Selected (with a clear button), Critical, Disabled, Read Only.',
          'Все состояния с правым контентом (Title): Default, Placeholder, Selected (с кнопкой очистки), Critical, Disabled, Read Only.'
        ),
        preview: `${sbMkFlex({ dir: 'col', gap: 'm', full: true, maxWidth: '360px', content: `${mkTf({ value: 'Default' })}
          ${mkTf({ placeholder: true })}
          ${mkTf({ selected: true, value: 'Selected' })}
          ${mkTf({ critical: true, value: 'Error' })}
          ${mkTf({ disabled: true, value: 'Disabled' })}
          ${mkTf({ readOnly: true, value: 'Read only' })}` })}`,
        html: `<!-- Default -->\n<div class="sb-tf">\n  <input class="sb-tf-input" type="text" value="Input">\n  <div class="sb-tf-right"><span class="sb-tf-title">Title</span></div>\n</div>\n\n<!-- Placeholder -->\n<div class="sb-tf">\n  <input class="sb-tf-input" type="text" placeholder="Placeholder">\n  <div class="sb-tf-right"><span class="sb-tf-title">Title</span></div>\n</div>\n\n<!-- Selected -->\n<div class="sb-tf selected">...</div>\n\n<!-- Critical -->\n<div class="sb-tf critical">...</div>\n\n<!-- Disabled -->\n<div class="sb-tf disabled">...</div>`,
        css: COMP_CSS["input-field"],
      },
      {
        title: sbT('No Title', 'Без тайтла'),
        desc: sbT(
          'The same states without the right content.',
          'Те же состояния без правого контента.'
        ),
        preview: `${sbMkFlex({ dir: 'col', gap: 'm', full: true, maxWidth: '360px', content: `${mkTf({ value: 'Default', showTitle: false })}
          ${mkTf({ placeholder: true, showTitle: false })}
          ${mkTf({ selected: true, value: 'Selected', showTitle: false })}
          ${mkTf({ critical: true, value: 'Error', showTitle: false })}
          ${mkTf({ disabled: true, value: 'Disabled', showTitle: false })}
          ${mkTf({ readOnly: true, value: 'Read only', showTitle: false })}` })}`,
        html: `<div class="sb-tf">\n  <input class="sb-tf-input" type="text" value="Input">\n</div>`,
        css: COMP_CSS["input-field"],
      },
      {
        title: 'Line View',
        desc: sbT(
          'The minimal look — a bottom line only. Used in tables and compact forms.',
          'Минималистичный вид — только нижняя линия. Используется в таблицах и компактных формах.'
        ),
        preview: `${sbMkFlex({ dir: 'col', gap: 'm', full: true, maxWidth: '360px', content: `${mkTf({ lineView: true, value: 'Default' })}
          ${mkTf({ lineView: true, placeholder: true })}
          ${mkTf({ lineView: true, selected: true, value: 'Selected' })}
          ${mkTf({ lineView: true, critical: true, value: 'Error' })}
          ${mkTf({ lineView: true, disabled: true, value: 'Disabled' })}
          ${mkTf({ lineView: true, readOnly: true, value: 'Read only' })}` })}`,
        html: `<div class="sb-tf line-view">\n  <input class="sb-tf-input" type="text" value="Input">\n  <div class="sb-tf-right"><span class="sb-tf-title">Title</span></div>\n</div>`,
        css: COMP_CSS["input-field"],
      },
      {
        title: sbT('With Label & Subscription', 'С Label и Subscription'),
        desc: sbT(
          'The label sits above the field, the subscription below it. Both are optional and combine independently.',
          'Label располагается над полем, Subscription — под ним. Оба опциональны и комбинируются независимо.'
        ),
        preview: `${sbMkFlex({ dir: 'col', gap: 'lg', full: true, maxWidth: '360px', content: `${mkField({ value: 'Default' }, { label: 'Label' })}
          ${mkField({ value: 'Default' }, { subscription: 'Subscription text' })}
          ${mkField({ value: 'Default' }, { label: 'Label', subscription: 'Subscription text' })}
          ${mkField({ critical: true, value: 'Error' }, { label: 'Label', subscription: 'Subscription text' })}` })}`,
        html: `<div class="sb-field">\n  <span class="sb-field-label">Label</span>\n  <div class="sb-tf">...</div>\n  <span class="sb-field-sub">Subscription text</span>\n</div>`,
        css: COMP_CSS["input-field"] + '\n' + COMP_CSS["input-field-wrap"],
      },
      {
        title: sbT('2-row Layout', 'Двухрядный layout'),
        desc: sbT(
          'The label on the left, the input on the right. The label column width is set via --field-label-w on the parent; .sb-field-group aligns the labels automatically.',
          'Label слева, Input справа. Ширина колонки Label задаётся через --field-label-w на родителе; .sb-field-group выравнивает лейблы автоматически.'
        ),
        preview: `<div class="sb-field-group sec-xl">
          ${mkField({ value: 'Default' },                                         { label: 'Label', twoRow: true })}
          ${mkField({ value: 'Default' },                                         { label: 'Label', subscription: 'Subscription text', twoRow: true })}
          ${mkField({ value: 'Default' },                                         { label: 'Label', description: 'Description text', subscription: 'Subscription text', twoRow: true })}
          ${mkField({ value: 'Default' },                                         { label: 'Label', description: 'Description text', twoRow: true })}
        </div>`,
        html: `<!-- Используй .sb-field-group для выравнивания лейблов -->\n<div class="sb-field-group">\n  <div class="sb-field two-row">\n    <div class="sb-field-left">\n      <span class="sb-field-label">Label</span>\n      <span class="sb-field-desc">Description text</span>\n    </div>\n    <div class="sb-field-right">\n      <div class="sb-tf">...</div>\n      <span class="sb-field-sub">Subscription text</span>\n    </div>\n  </div>\n</div>`,
        css: COMP_CSS["input-field"] + '\n' + COMP_CSS["input-field-wrap"],
      },
    ],
  });
})();
