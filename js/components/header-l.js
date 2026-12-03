// ═══════════════════════════════════════════════════════════════════════════
//  HEADER L
//  CSS в css/components/header-l.css — SYNC-маркеры обязательны.
//  При правке стилей — обновить ОБА места (window.COMP_CSS и CSS-файл).
// ═══════════════════════════════════════════════════════════════════════════

window.COMP_CSS.headerL = `.sb-header-l {
  display: flex;
  width: 100%;
  min-width: var(--header-min-width);
  max-width: var(--header-max-width);
  max-height: var(--header-max-height);
  padding: var(--pad-vert-16) var(--pad-horiz-16);
  justify-content: space-between;
  align-items: center;
  border-radius: var(--radius-0) var(--radius-0) 0 0;
  border-bottom: var(--border-width-1) solid var(--border-soft);
  background: var(--background);
  container-type: inline-size;
}

.sb-header-l-left,
.sb-header-l-right {
  display: inline-flex;
  max-width: var(--nav-menu-max-width-right-content);
  min-height: var(--header-s-max-min-height);
  max-height: var(--header-s-max-min-height);
  align-items: center;
  gap: var(--gap-vert-m);
  color: var(--text-tertiary);
}

.sb-header-l-left {
  flex: 1 1 0;
  min-width: 0;
}

.sb-header-l-right {
  flex-shrink: 0;
  justify-content: flex-end;
}

.sb-header-l-right .sb-caption {
  white-space: nowrap;
}

.sb-header-l-title {
  flex: 1 1 auto;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.sb-header-l-more { flex-shrink: 0; }
/* Actions только inline (без menu-only пунктов): на широком контейнере
   More открывал бы пустое меню — прячем, пока зеркала не нужны. */
.sb-header-l-more.is-menu-only { display: none; }
.sb-header-l-menu-extra { display: none; }

@container (max-width: 768px) {
  .sb-header-l-more.is-menu-only { display: flex; }
  .sb-header-l-left,
  .sb-header-l-right     { gap: var(--gap-vert-s); }
  .sb-header-l-action    { display: none; }
  .sb-header-l-menu-extra { display: flex; }
}
.sb-header-l-narrow .sb-header-l-menu-extra { display: flex; }`;

// --- HEADER L ---
// Позиционирование и поведение More-меню держит примитив Popover
// (sbMkPopover): flip у нижнего края, shift у правого, portal в <body>.
// Header L отдаёт ему только содержимое карточки и свой класс на обёртку.
// Общий список SB_DEMO_MORE_ITEMS живёт в context-menu.js.
(() => {
  function mkHeaderL({ slotLeft, title, slotRight } = {}) {
    const hasLeft  = slotLeft  != null && slotLeft  !== false && slotLeft  !== '';
    const hasTitle = title     != null && title     !== false && title     !== '';
    const hasRight = slotRight != null && slotRight !== false && slotRight !== '';

    const titleEl = hasTitle ? `<span class="sb-header-l-title sb-h5">${title}</span>` : '';
    const leftInner = (hasLeft ? slotLeft : '') + titleEl;
    const left = leftInner ? `<div class="sb-header-l-left">${leftInner}</div>` : '';
    const right = hasRight ? `<div class="sb-header-l-right">${slotRight}</div>` : '';

    return `<div class="sb-header-l">${left}${right}</div>`;
  }

  // Expose helper для будущих хедеров и dev-консоли.
  window.sbMkHeaderL = mkHeaderL;

  // ── Actions builder ──────────────────────────────────────────────
  // Renders inline action buttons (visible on wide) + the More button
  // with its always-attached dropdown card (.sb-ctx-card with cells).
  // At narrow widths, inline actions are hidden and surface inside the
  // dropdown via the .sb-header-l-menu-extra modifier (CSS-controlled).
  //
  //   inline: [{ type: 'icon', icon: 'add-line', label: 'Add' },
  //            { type: 'text', label: 'Action' }]
  //   more:   { items: [{ icon: 'file-copy-line', label: 'Copy' }, ...] }
  //   size:   'l' (40px default) | 'm' (32px) | 'mini' (24px), including More.
  //
  // If `more` is omitted but `inline` exists, a More button is still
  // rendered so narrow users have a way to access the actions.
  // inline item: { type:'icon'|'text', icon, iconLeft?, label, variant?, critical? } —
  // iconLeft adds an icon to a text button and is also used in More;
  // icon alone keeps its existing menu-only meaning for text buttons.
  // variant/critical прокидываются в sbMkButton (primary-акцент главного
  // действия экрана); зеркала в More-меню остаются обычными ячейками.
  function mkHeaderLActions({ inline = [], more, size = 'l' } = {}) {
    const inlineHtml = inline.map(a => {
      if (a.type === 'icon') {
        return sbMkButton({ icon: a.icon, size, variant: a.variant, critical: a.critical, cls: 'sb-header-l-action' });
      }
      // text button
      return sbMkButton({ label: a.label, icon: a.iconLeft, size, variant: a.variant, critical: a.critical, cls: 'sb-header-l-action' });
    }).join('');

    const hasInline = inline.length > 0;
    const moreItems = (more && more.items) || [];
    if (!hasInline && moreItems.length === 0) return '';

    // Extras = inline actions duplicated as ctx-cells, surfaced only at narrow.
    // All cells in the overflow menu use mode:'action' — clicking executes
    // the action and closes the menu, no .is-selected sticking. Each action
    // carries `icon` (used in the menu cell). For type:'icon', the same icon
    // is reused; for type:'text', `icon` is optional but RECOMMENDED when the
    // dropdown has any other iconed cells (mixing iconed/non-iconed cells in
    // the same card looks inconsistent).
    const extraCells = inline.map(a => {
      const iconLeft = a.icon || a.iconLeft;
      const cellHtml = sbMkContextCell({ iconLeft, label: a.label, mode: 'action' });
      // mkContextCell returns a <div class="sb-ctx-cell …">; inject the extra class.
      return cellHtml.replace('class="sb-ctx-cell', 'class="sb-ctx-cell sb-header-l-menu-extra');
    }).join('');

    const moreCells = moreItems
      .map(it => sbMkContextCell({ iconLeft: it.icon, label: it.label, mode: 'action' }))
      .join('');

    const moreBlock = sbMkPopover({
      wrapCls: 'sb-header-l-more' + (moreItems.length === 0 ? ' is-menu-only' : ''),
      trigger: sbMkButton({ icon: 'more-2-line', size }),
      content: sbMkContextCard(extraCells + moreCells),
      placement: 'bottom-end',
      onOpen: 'sbHeaderLSyncMenu',
    });

    return inlineHtml + moreBlock;
  }
  window.sbMkHeaderLActions = mkHeaderLActions;

  // Зеркала inline-действий в меню. @container ниже 768px прячет inline-кнопки
  // и показывает их копии в карточке — но Popover уносит карточку порталом в
  // <body>, где @container хедера её уже не достаёт. Поэтому состояние снимаем
  // с самого хедера в момент открытия: inline-кнопка скрыта → хедер узкий →
  // ставим на панель .sb-header-l-narrow (правило в header-l.css).
  window.sbHeaderLSyncMenu = function(pop, anchor) {
    const hdr = anchor.closest('.sb-header-l');
    const act = hdr && hdr.querySelector('.sb-header-l-action');
    pop.classList.toggle('sb-header-l-narrow',
      !!act && getComputedStyle(act).display === 'none');
  };

  // ── Playground content builders ───────────────────────────
  const LEFT_SYMBOL_BUILD = {
    none:      () => '',
    infoPop:   () => SB_SVG.infoPop,
    indicator: () => `<span class="sb-status-dot online"></span>`,
  };
  const LEFT_SYMBOL_CODE = {
    none:      null,
    infoPop:   '<!-- Symbol Badge: infoPop SVG 24×24 -->',
    indicator: '<span class="sb-status-dot online"></span>',
  };
  const TITLE_TEXT_L = {
    short:  'Headline',
    medium: 'Page section title',
    long:   'Very long page title that should be truncated with an ellipsis',
  };
  const RIGHT_EXTRA_BUILD = {
    none:      () => '',
    badge:     () => `<span class="sb-badge-status bs-grey">Status</span>`,
    indicator: () => `<span class="sb-status-dot online"></span>`,
  };
  const RIGHT_EXTRA_CODE = {
    none:      null,
    badge:     '<span class="sb-badge-status bs-grey">Status</span>',
    indicator: '<span class="sb-status-dot online"></span>',
  };
  // Default demo items for the More dropdown — shared with other headers
  // via window.SB_DEMO_MORE_ITEMS (defined in context-menu.js).
  const DEMO_MORE_ITEMS = window.SB_DEMO_MORE_ITEMS;

  sbRegister({
    name: 'header-l',
    title: 'Header L',
    description: sbT(
      'The largest header in the family, used at page level: it carries the page title and the page’s primary actions. Two flexible slots — Left and Right — are pushed to opposite edges of the bar. On narrow widths, inline buttons in the right slot collapse into a dropdown menu behind the More (⋯) button; the caption and status always stay visible.',
      'Самый крупный хедер семейства — уровень страницы: несёт заголовок страницы и её основные действия. Два свободных слота — Left и Right — разведены по краям. На узкой ширине inline-кнопки правого слота сворачиваются в выпадающее меню под More-кнопкой (⋯); caption и статус остаются видимыми всегда.'
    ),
    playground: {
      title: 'Header L Playground',
      wide: true,
      state: {
        backButton: false,
        leftSymbol: 'none',
        titleText: 'short',
        rightCaption: false,
        rightSearch: false,
        rightExtra: 'none',
        iconCount: '0',
        actionButton: false,
        subNav: 'none',          // none | segment | tab-bar | led
        toolBarEnable: false,
        compact: false,          // false → wide stage 1200px; true → 600px (триггерит @container < 768)
      },
      controls(pg) {
        return `${sbPgGroup('Left Slot', `
              ${pg.select('leftSymbol', [
                { value: 'none',      label: 'None' },
                { value: 'infoPop',   label: 'Info Pop-up' },
                { value: 'indicator', label: 'Indicator' },
              ], { label: 'Symbol' })}
              ${pg.select('titleText', [
                { value: 'short',  label: 'Short'  },
                { value: 'medium', label: 'Medium' },
                { value: 'long',   label: 'Long'   },
              ], { label: 'Headline' })}
              <div class="pg-toggles">
                ${pg.toggle('backButton', 'Back button')}
              </div>
          `)}
          ${sbPgGroup('Right Slot', `
              ${pg.select('rightExtra', [
                { value: 'none',      label: 'None' },
                { value: 'badge',     label: 'Badge-Status' },
                { value: 'indicator', label: 'Indicator' },
              ], { label: 'Badge / Indicator' })}
              ${pg.select('iconCount', [
                { value: '0', label: '0' },
                { value: '1', label: '1' },
                { value: '2', label: '2' },
              ], { label: 'Icon-only btns' })}
              <div class="pg-toggles">
                ${pg.toggle('rightSearch', 'Search Bar')}
                ${pg.toggle('rightCaption', 'Caption')}
                ${pg.toggle('actionButton', 'Action btn')}
              </div>
          `)}
          ${sbPgGroup('Composition', `
              ${pg.select('subNav', [
                { value: 'none',    label: 'None' },
                { value: 'segment', label: 'Segment Menu' },
                { value: 'tab-bar', label: 'Tab Bar' },
                { value: 'led',     label: 'LED Panel' },
              ], { label: 'Sub Nav' })}
              <div class="pg-toggles">
                ${pg.toggle('toolBarEnable', 'Tool Bar')}
                ${pg.toggle('compact', 'Compact')}
              </div>
          `)}`;
      },
      render(s) {
        // Constraints:
        //  • Indicator не может быть одновременно слева и справа — приоритет за левым.
        //  • Badge-Status и Indicator справа взаимоисключают друг друга — UI уже одно из.
        //  • В правом слоте суммарно ≤ 3 кнопок (Icon-Only + Action).
        const leftSym = s.leftSymbol;
        let rightExt = s.rightExtra;
        if (leftSym === 'indicator' && rightExt === 'indicator') rightExt = 'none';

        const wantIcons  = parseInt(s.iconCount, 10) || 0;
        const wantAction = !!s.actionButton;
        const totalBtns  = Math.min(3, wantIcons + (wantAction ? 1 : 0));
        const useAction  = wantAction && totalBtns > 0;
        const useIcons   = totalBtns - (useAction ? 1 : 0);

        // ── Left slot ──
        const leftParts = [];
        if (s.backButton) leftParts.push(sbMkButton({ label: 'Back', icon: 'arrow-left-s-line' }));
        const leftSymHtml = LEFT_SYMBOL_BUILD[leftSym]();
        if (leftSymHtml) leftParts.push(leftSymHtml);
        const slotLeft = leftParts.join('');

        // ── Right slot ──
        // Static parts (caption + status/indicator) precede dynamic actions.
        const staticParts = [];
        if (s.rightSearch) staticParts.push(sbMkSearch({ iconLeft: true, placeholder: 'Search' }));
        if (s.rightCaption) staticParts.push(`<span class="sb-caption" style="color:var(--text-secondary)">Additional info</span>`);
        const extraHtml = RIGHT_EXTRA_BUILD[rightExt]();
        if (extraHtml) staticParts.push(extraHtml);

        // Build inline action descriptors from playground state.
        const inline = [];
        for (let i = 0; i < useIcons; i++) {
          inline.push({ type: 'icon', icon: i === 0 ? 'add-line' : 'more-2-line', label: i === 0 ? 'Add' : 'More' });
        }
        if (useAction) inline.push({ type: 'text', label: 'Action', icon: 'arrow-right-s-line' });

        // The More button + dropdown is always rendered when there are actions
        // (or always, even when none — to demo the responsive collapse).
        const actionsHtml = mkHeaderLActions({ inline, more: { items: DEMO_MORE_ITEMS } });
        const slotRight = staticParts.join('') + actionsHtml;

        // Optional Sub Nav (4 варианта контента) + Tool Bar — дoгфуд
        // композиции с компонентами под Header'ом.
        const subNavHtml = (() => {
          if (s.subNav === 'none' || typeof sbMkSubNav !== 'function') return '';
          if (s.subNav === 'segment' && typeof sbMkSegmentMenu === 'function') {
            return sbMkSubNav({ content: sbMkSegmentMenu(['Item', 'Item', 'Item'], { selectedIndex: 1 }) });
          }
          if (s.subNav === 'tab-bar' && typeof sbMkTabBar === 'function') {
            return sbMkSubNav({ content: `<div style="width:360px">${sbMkTabBar(['Section', 'Section', 'Section'], { selectedIndex: 0 })}</div>`, variant: 'tab-bar' });
          }
          if (s.subNav === 'led' && typeof sbMkLedPanel === 'function') {
            return sbMkSubNav({ content: sbMkLedPanel([
              { name: 'CPU',   status: 'online'  },
              { name: 'NET',   status: 'warning' },
              { name: 'FAULT', status: 'error'   },
            ]), variant: 'led' });
          }
          return '';
        })();
        const toolBarHtml = s.toolBarEnable && typeof sbMkToolBar === 'function'
          ? sbMkToolBar({
              left: sbMkButton({ icon: 'add-line' }) + sbMkButton({ icon: 'more-2-line' }),
              right: sbMkButton({ icon: 'search-line' }),
            })
          : '';

        // Stage — паттерн Nav Bar:
        //   compact=false → фикс 1200px (полный desktop-вид Header'а; превью-
        //                   окно уже → горизонтальный скролл через outer
        //                   wrapper, ширина стейджа не сжимается).
        //   compact=true  → 600px по центру (< 768px container breakpoint) —
        //                   inline-кнопки сворачиваются в More, gap → 8.
        // padding-bottom на wrapper'е поглощает резервацию h-scrollbar'а
        // (anti-vertical-scrollbar, см. sbMkPreviewStage в docs-helpers.js).
        const stageStyle = s.compact
          ? 'width:100%;max-width:600px;margin:0 auto;'
          : 'width:1200px;';
        return `<div data-pg-preserve-scroll style="width:100%;overflow-x:auto;padding-bottom:var(--pad-vert-16)">
          <div style="${stageStyle}background:var(--surface-1);padding:var(--pad-vert-16);border-radius:var(--radius-12);box-sizing:border-box">
            ${mkHeaderL({ slotLeft, title: TITLE_TEXT_L[s.titleText], slotRight })}
            ${subNavHtml}
            ${toolBarHtml}
          </div>
        </div>`;
      },
      genCode(s) {
        const leftSym = s.leftSymbol;
        let rightExt = s.rightExtra;
        if (leftSym === 'indicator' && rightExt === 'indicator') rightExt = 'none';

        const wantIcons  = parseInt(s.iconCount, 10) || 0;
        const wantAction = !!s.actionButton;
        const totalBtns  = Math.min(3, wantIcons + (wantAction ? 1 : 0));
        const useAction  = wantAction && totalBtns > 0;
        const useIcons   = totalBtns - (useAction ? 1 : 0);

        // Left
        const leftLines = [];
        if (s.backButton) leftLines.push(`${sbMkButton({ content: '\\n <!-- arrow-left-s-line L -->\\n <span>Back</span>\\n' })}`);
        const leftSymCode = LEFT_SYMBOL_CODE[leftSym];
        if (leftSymCode) leftLines.push(leftSymCode);
        leftLines.push(`<span class="sb-header-l-title sb-h5">${TITLE_TEXT_L[s.titleText]}</span>`);
        const leftInner = leftLines.map(l => '    ' + l).join('\n');

        // Right
        const rightLines = [];
        if (s.rightSearch) rightLines.push(sbMkSearch({ iconLeft: true, placeholder: 'Search' }));
        if (s.rightCaption) rightLines.push(`<span class="sb-caption">Additional info</span>`);
        const extraCode = RIGHT_EXTRA_CODE[rightExt];
        if (extraCode) rightLines.push(extraCode);

        // Inline actions (visible @ wide, hidden @ narrow via .sb-header-l-action)
        for (let i = 0; i < useIcons; i++) {
          const iconName = i === 0 ? 'add-line' : 'more-2-line';
          rightLines.push(sbMkButton({ iconOnly: true, cls: 'sb-header-l-action',
            content: `<!-- ${iconName} L -->` }));
        }
        if (useAction) rightLines.push(`${sbMkButton({ content: '\\n <span>Action</span>\\n', cls: 'sb-header-l-action' })}`);

        // More button + dropdown (always rendered)
        const extraCellsCode = [];
        for (let i = 0; i < useIcons; i++) {
          const iconName = i === 0 ? 'add-line' : 'more-2-line';
          const lbl = i === 0 ? 'Add' : 'More';
          extraCellsCode.push(`<div class="sb-ctx-cell is-action sb-header-l-menu-extra" onclick="sbActionContextCell(this)">\n        <span class="sb-ctx-cell-icon-left"><!-- ${iconName} L --></span>\n        <span class="sb-ctx-cell-label sb-title-m sb-fw-semibold">${lbl}</span>\n        <span class="sb-ctx-cell-right"><span class="sb-ctx-cell-icon-check"><!-- check-line S --></span></span>\n      </div>`);
        }
        if (useAction) extraCellsCode.push(`<div class="sb-ctx-cell is-action sb-header-l-menu-extra" onclick="sbActionContextCell(this)">\n        <span class="sb-ctx-cell-icon-left"><!-- arrow-right-s-line L --></span>\n        <span class="sb-ctx-cell-label sb-title-m sb-fw-semibold">Action</span>\n        <span class="sb-ctx-cell-right"><span class="sb-ctx-cell-icon-check"><!-- check-line S --></span></span>\n      </div>`);
        const nativeCellsCode = DEMO_MORE_ITEMS.map(it =>
          `<div class="sb-ctx-cell is-action" onclick="sbActionContextCell(this)">\n        <span class="sb-ctx-cell-icon-left"><!-- ${it.icon} L --></span>\n        <span class="sb-ctx-cell-label sb-title-m sb-fw-semibold">${it.label}</span>\n        <span class="sb-ctx-cell-right"><span class="sb-ctx-cell-icon-check"><!-- check-line S --></span></span>\n      </div>`
        );
        const cardCells = extraCellsCode.concat(nativeCellsCode).join('\n      ');
        rightLines.push(`<span class="sb-popover-wrap sb-header-l-more" onclick="sbPopoverToggle(this, event)">\n      ${sbMkButton({ iconOnly: true, content: '\\n <!-- more-2-line L -->\\n' })}\n      <div class="sb-popover" role="dialog" tabindex="-1"\n           data-placement="bottom-end" data-side="bottom">\n        <div class="sb-ctx-card">\n        ${cardCells}\n        </div>\n      </div>\n    </span>`);

        const rightInner = rightLines.map(l => '    ' + l).join('\n');
        const rightBlock = rightLines.length
          ? `\n  <div class="sb-header-l-right">\n${rightInner}\n  </div>`
          : '';

        const html = `<div class="sb-header-l">
  <div class="sb-header-l-left">
${leftInner}
  </div>${rightBlock}
</div>`;
        return { html, css: COMP_CSS.headerL + (s.rightSearch ? '\n' + COMP_CSS['search-bar'] : '') };
      },
    },
    sections: [
      {
        title: sbT('Anatomy', 'Анатомия'),
        desc: sbT(
          'A single row with content pushed to opposite edges: identity on the left (an Info Pop-up and the headline), actions on the right (a status and the More button with an attached dropdown menu).',
          'Одна строка с разведённым по краям содержимым: слева идентификация (Info Pop-up и заголовок), справа действия (статус и More-кнопка с прикреплённым выпадающим меню).'
        ) + sbDocNote('Tech Info', sbT(
          '<b>Geometry:</b>'
          + '<ul><li>Root: height up to 88px, row-flex, space-between;</li><li>No border-radius, bottom border 1px (border-soft);</li><li>Slots: up to 700px each, gap 16.</li></ul>'
          + '<b>Colors:</b>'
          + '<ul><li>Background: --background.</li></ul>'
          + '<b>Typography:</b>'
          + '<ul><li>Headline: H5 (28 / 900 / 32).</li></ul>'
          + '<b>Behavior:</b>'
          + '<ul><li>Breakpoint 768px: the slot gap shrinks to 8px, right-slot inline buttons collapse behind More (⋯).</li></ul>',
          '<b>Геометрия:</b>'
          + '<ul><li>Корень: высота до 88px, row-flex, space-between;</li><li>Без скругления, нижняя граница 1px (border-soft);</li><li>Слоты: до 700px каждый, gap 16.</li></ul>'
          + '<b>Цвета:</b>'
          + '<ul><li>Фон: --background.</li></ul>'
          + '<b>Типографика:</b>'
          + '<ul><li>Headline: H5 (28 / 900 / 32).</li></ul>'
          + '<b>Поведение:</b>'
          + '<ul><li>Breakpoint 768px: gap слотов сжимается до 8px, inline-кнопки правого слота сворачиваются под More (⋯).</li></ul>'
        )) + sbDocNote('Placement', sbT(
          'In a scrolling container the header is placed outside the scroll area, as a sibling above it. The scrollbar stops at the header bottom edge and does not overlap it. Top corners repeat the container radius. Only Nav Bar collapses the radius to 0: it meets the browser window corners.',
          'В скроллящемся контейнере хэдэр размещается вне зоны прокрутки, сиблингом над ней. Полоса прокрутки упирается в нижнюю границу хэдэра и не перекрывает его. Верхние углы повторяют радиус контейнера. Радиус в 0 сворачивает только Nav Bar: он упирается в углы окна браузера.'
        )),
        preview: `<div style="background:var(--surface-1);padding:var(--pad-vert-24);border-radius:var(--radius-12);width:720px">
          ${mkHeaderL({
            slotLeft: `${SB_SVG.infoPop}`,
            title: 'Headline',
            slotRight: `<span class="sb-badge-status bs-grey">Status</span>${mkHeaderLActions({ more: { items: DEMO_MORE_ITEMS } })}`,
          })}
        </div>`,
        html: `<div class="sb-header-l">
  <div class="sb-header-l-left">
    <!-- Symbol Badge: infoPop SVG 24×24 -->
    <span class="sb-header-l-title sb-h5">Headline</span>
  </div>
  <div class="sb-header-l-right">
    <span class="sb-badge-status bs-grey">Status</span>
    <span class="sb-popover-wrap sb-header-l-more" onclick="sbPopoverToggle(this, event)">
      ${sbMkButton({ iconOnly: true, content: '<!-- more-2-line L -->' })}
      <div class="sb-popover" role="dialog" tabindex="-1"
           data-placement="bottom-end" data-side="bottom">
        <div class="sb-ctx-card">
          <!-- ctx-cells: Copy / Download / Send via email -->
        </div>
      </div>
    </span>
  </div>
</div>`,
        css: COMP_CSS.headerL,
      },
      {
        title: sbT('Title only', 'Только тайтл'),
        desc: sbT(
          'The minimal configuration — only the headline in the left slot, no right slot.',
          'Минимальная конфигурация — только заголовок в левом слоте, без правого.'
        ),
        preview: `<div style="background:var(--surface-1);padding:var(--pad-vert-24);border-radius:var(--radius-12);width:720px">
          ${mkHeaderL({
            title: 'Headline',
          })}
        </div>`,
        html: `<div class="sb-header-l">
  <div class="sb-header-l-left">
    <span class="sb-header-l-title sb-h5">Headline</span>
  </div>
</div>`,
        css: COMP_CSS.headerL,
      },
      {
        title: sbT('Navigation pattern (Back button)', 'Паттерн навигации (кнопка «Назад»)'),
        desc: sbT(
          'A typical pattern for nested pages: a Secondary button with a back arrow in the left slot; a status, a primary Action and the More button with secondary options on the right.',
          'Типичный паттерн вложенных страниц: Secondary-кнопка «назад» в левом слоте; справа — статус, primary Action и More-кнопка с второстепенными действиями.'
        ),
        preview: `<div style="background:var(--surface-1);padding:var(--pad-vert-24);border-radius:var(--radius-12);width:720px">
          ${mkHeaderL({
            slotLeft: sbMkButton({ label: 'Back', icon: 'arrow-left-s-line' }),
            title: 'Headline',
            slotRight: `<span class="sb-badge-status bs-grey">Status</span>${mkHeaderLActions({
              inline: [{ type: 'text', label: 'Action', icon: 'arrow-right-s-line' }],
              more:   { items: DEMO_MORE_ITEMS },
            })}`,
          })}
        </div>`,
        html: `<div class="sb-header-l">
  <div class="sb-header-l-left">
    ${sbMkButton({ content: '<!-- arrow-left-s-line L --> <span>Back</span>' })}
    <span class="sb-header-l-title sb-h5">Headline</span>
  </div>
  <div class="sb-header-l-right">
    <span class="sb-badge-status bs-grey">Status</span>
    ${sbMkButton({ content: '<span>Action</span>', cls: 'sb-header-l-action' })}
    <span class="sb-popover-wrap sb-header-l-more" onclick="sbPopoverToggle(this, event)">
      ${sbMkButton({ iconOnly: true, content: '<!-- more-2-line L -->' })}
      <div class="sb-popover" role="dialog" tabindex="-1"
           data-placement="bottom-end" data-side="bottom">
        <div class="sb-ctx-card">
          <!-- extras (visible @narrow): Action -->
          <!-- native: Copy / Download / Send via email -->
        </div>
      </div>
    </span>
  </div>
</div>`,
        css: COMP_CSS.headerL,
      },
      {
        title: sbT('Full slot composition', 'Полная композиция слотов'),
        desc: sbT(
          'Every slot filled: Back, an Info Pop-up and the headline on the left; a caption, a status, inline Add (icon), inline Action (text) and the More button on the right.',
          'Максимальное наполнение: слева Back, Info Pop-up и заголовок; справа caption, статус, inline Add (иконка), inline Action (текст) и More-кнопка.'
        ) + sbDocNote('Tech Info', sbT(
          '<b>Behavior:</b>'
          + '<ul><li>Below 768px: Add and Action collapse into the dropdown behind the More button, the slot gap shrinks to 8px;</li><li>The caption and status always stay visible.</li></ul>',
          '<b>Поведение:</b>'
          + '<ul><li>При ширине меньше 768px: Add и Action сворачиваются в меню под More-кнопкой, gap слотов сжимается до 8px;</li><li>Caption и статус остаются видимыми всегда.</li></ul>'
        )),
        preview: `<div style="width:100%;overflow-x:auto;padding-bottom:var(--pad-vert-16)"><div style="background:var(--surface-1);padding:var(--pad-vert-24);border-radius:var(--radius-12);width:960px">
          ${mkHeaderL({
            slotLeft: sbMkButton({ label: 'Back', icon: 'arrow-left-s-line' }) + SB_SVG.infoPop,
            title: 'Headline',
            slotRight: `<span class="sb-caption" style="color:var(--text-secondary)">Additional info</span><span class="sb-badge-status bs-grey">Status</span>${mkHeaderLActions({
              inline: [
                { type: 'icon', icon: 'add-line', label: 'Add' },
                { type: 'text', label: 'Action', icon: 'arrow-right-s-line' },
              ],
              more: { items: DEMO_MORE_ITEMS },
            })}`,
          })}
        </div></div>`,
        html: `<div class="sb-header-l">
  <div class="sb-header-l-left">
    ${sbMkButton({ content: '<!-- arrow-left-s-line L --> <span>Back</span>' })}
    <!-- Symbol Badge: infoPop SVG 24×24 -->
    <span class="sb-header-l-title sb-h5">Headline</span>
  </div>
  <div class="sb-header-l-right">
    <span class="sb-caption">Additional info</span>
    <span class="sb-badge-status bs-grey">Status</span>
    <!-- inline actions: hidden @ narrow -->
    ${sbMkButton({ iconOnly: true, content: '<!-- add-line L -->', cls: 'sb-header-l-action' })}
    ${sbMkButton({ content: '<span>Action</span>', cls: 'sb-header-l-action' })}
    <!-- More button + dropdown card -->
    <span class="sb-popover-wrap sb-header-l-more" onclick="sbPopoverToggle(this, event)">
      ${sbMkButton({ iconOnly: true, content: '<!-- more-2-line L -->' })}
      <div class="sb-popover" role="dialog" tabindex="-1"
           data-placement="bottom-end" data-side="bottom">
        <div class="sb-ctx-card">
          <!-- extras (visible @narrow): Add, Action -->
          <!-- native: Copy / Download / Send via email -->
        </div>
      </div>
    </span>
  </div>
</div>`,
        css: COMP_CSS.headerL,
      },
    ],
  });
})();
