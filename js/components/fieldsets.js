// Fieldsets — One Line View and Two Line View.
window.COMP_CSS["fieldsets"] = `.sb-fieldset {
  display: inline-flex;
  box-sizing: border-box;
  width: 100%;
  height: var(--fieldset-max-height);
  min-width: var(--fieldset-min-width);
  max-width: var(--fieldset-max-width);
  min-height: var(--fieldset-min-height);
  max-height: var(--fieldset-max-height);
  padding: var(--pad-vert-0) var(--pad-horiz-16) var(--pad-vert-16);
  flex-direction: column;
  align-items: center;
  gap: var(--gap-vert-m);
  border-radius: var(--radius-16);
  background: var(--background);
  box-shadow: 0 10px 20px 0 var(--shadow-overlay);
}
.sb-fieldset:has(> .sb-action-bar) { padding-bottom: var(--pad-vert-0); }
.sb-fieldset > .sb-header-l,
.sb-fieldset > .sb-header-m,
.sb-fieldset > .sb-action-bar {
  flex-shrink: 0;
  width: 100%;
  min-width: 0;
  max-width: none;
}
.sb-fieldset > .sb-header-l,
.sb-fieldset > .sb-header-m { padding-inline: var(--pad-horiz-0); }
.sb-fieldset-body {
  flex: 1;
  width: 100%;
  min-height: 0;
  overflow: auto;
  overscroll-behavior: contain;
  scrollbar-gutter: stable;
}
/* Section layout responds to the form width, including inside an overlay. */
.sb-fieldset-body { container-type: inline-size; }
.sb-fieldset-sections { display: flex; flex-direction: column; gap: var(--gap-vert-m); }
.sb-fieldset-section { display: flex; flex-direction: column; align-items: stretch; gap: var(--gap-horiz-m); padding: 0; }
.sb-fieldset-section-heading { min-width: 0; }
.sb-fieldset-section-heading > .sb-section-header { min-width: 0; max-width: none; }
.sb-fieldset-description { display: block; padding: var(--pad-vert-8) var(--pad-horiz-8) 0; color: var(--text-secondary); }
.sb-fieldset-section-content {
  display: flex;
  box-sizing: border-box;
  flex-direction: column;
  align-items: flex-start;
  gap: var(--gap-horiz-m);
  min-width: 0;
  padding: var(--pad-vert-16) var(--pad-horiz-16);
  border: var(--border-width-2) solid var(--border-soft);
  border-radius: var(--radius-8);
}
.sb-fieldset-section-content > * { width: 100%; min-width: 0; }
.sb-fieldset-section-content .sb-field { min-width: 0; max-width: var(--text-field-max-width); }
.sb-fieldset-section-content .sb-tf, .sb-fieldset-section-content .sb-sel { width: 100%; max-width: var(--text-field-max-width); }
.sb-fieldset-two-line .sb-fieldset-section { flex-direction: row; align-items: flex-start; }
.sb-fieldset-two-line .sb-fieldset-section-heading { flex: 1 1 268px; }
.sb-fieldset-two-line .sb-fieldset-section-content { width: 516px; flex: 2 1 516px; }
@container (max-width: 640px) {
  .sb-fieldset-two-line .sb-fieldset-section { flex-direction: column; align-items: stretch; }
  .sb-fieldset-two-line .sb-fieldset-section-heading,
  .sb-fieldset-two-line .sb-fieldset-section-content { flex: none; width: 100%; }
}
/* Horizontal field labels share the row evenly with the control. */
.sb-fieldset-section-content .sb-field.two-row { max-width: none; align-items: center; }
.sb-fieldset-section-content .sb-field.two-row > .sb-field-left { flex: 1; width: auto; min-width: 0; padding-top: 0; }
.sb-fieldset-section-content .sb-field.two-row > .sb-field-right { flex: 1; }
@container (max-width: 360px) {
  .sb-fieldset-section-content .sb-field.two-row { flex-direction: column; align-items: stretch; }
  .sb-fieldset-section-content .sb-field.two-row > .sb-field-left,
  .sb-fieldset-section-content .sb-field.two-row > .sb-field-right { flex: none; width: 100%; }
}
`;
(() => {
  // HTML slots are trusted application markup, consistent with DS factories.
  function mkSection({ title = '', description = '', content = '' } = {}) {
    return `<div class="sb-fieldset-section"><div class="sb-fieldset-section-heading">${sbMkSectionHeader({slotLeft:'<span class="sb-caption">'+title+'</span>'})}${description ? '<span class="sb-fieldset-description sb-sub">'+description+'</span>' : ''}</div><div class="sb-fieldset-section-content">${content}</div></div>`;
  }
  window.sbMkFieldsetSection = mkSection;
  function mkFieldset({ header = {}, headerSize = 'l', body = '', sections, view = 'one-line', actions = {}, cls = '', attrs = '' } = {}) {
    const content = Array.isArray(sections) ? '<div class="sb-fieldset-sections">'+sections.map(mkSection).join('')+'</div>' : body;
    return `<section class="sb-fieldset${view === 'two-line' ? ' sb-fieldset-two-line' : ''}${cls ? ' ' + cls : ''}" ${attrs}>${headerSize === 'm' ? sbMkHeaderM(header) : sbMkHeaderL(header)}<div class="sb-fieldset-body">${content}</div>${sbMkActionBar(actions)}</section>`;
  }
  window.sbMkFieldset = mkFieldset;
  const actions = { align: 'right', buttons: [{ label: 'Cancel', variant: 'secondary' }, { label: 'Save Changes', variant: 'primary' }] };
  function demo(long, view = 'one-line', headerSize = 'l') {
    const field = () => sbMkField({value:'Input',showTitle:false},{label:'Label'});
    const sections = [
      {title:'Title',content:view === 'two-line' ? sbMkSelField({placeholder:'Input'},{label:'Label'})+sbMkField({value:'Input',showTitle:false},{label:'Label',twoRow:true})+sbMkSelField({placeholder:'Input'},{label:'Label',twoRow:true}) : sbMkGrid({min:'var(--text-field-min-width)',gap:'m',items:[sbMkSelField({placeholder:'Input'},{label:'Label'}),field(),field()]})},
      {title:'Title',content:sbMkGrid({min:'var(--text-field-min-width)',gap:'m',items:[field(),field()]})},
      {title:'Title',description:'Subscription Text',content:sbMkUploaderArea({wide:true,hint:'JSON format only, up to 50 Mb',accept:'.json'})}
    ];
    return mkFieldset({ header: { title: 'Headline' }, actions, view, headerSize, sections:long ? sections.concat(sections, sections) : sections });
  }
  sbRegister({
    name: 'fieldsets', title: 'Fieldsets',
    description: sbT('One Line View and Two Line View: Header L / Header M, scrollable sections and Action Bar.', 'One Line View и Two Line View: Header L / Header M, прокручиваемые секции и Action Bar.'),
    playground: {
      title: 'Fieldsets Playground', wide: true,
      state: { long: false, view: 'two-line', headerSize: 'l' },
      controls(pg) { return pg.select('view',[{value:'one-line',label:'One Line View'},{value:'two-line',label:'Two Line View'}],{label:'View'})+pg.select('headerSize',[{value:'l',label:'Header L'},{value:'m',label:'Header M'}],{label:'Header'})+pg.toggle('long', 'Long content'); },
      render(s) { return demo(s.long, s.view, s.headerSize); },
      genCode(s) { return { html: `<!-- sbMkFieldset({header:{title:"Headline"}, headerSize:"${s.headerSize}", view:"${s.view}", sections:[{title:"Title",content:fields}], actions:{align:"right",buttons:[{label:"Cancel"},{label:"Save Changes",variant:"primary"}]}}) -->`, css: COMP_CSS.fieldsets }; }
    },
    sections: [{ title: 'Anatomy', desc: sbT('Header L / Header M and Action Bar stay outside the scroll area. Height: 800px; width: 320–1280px, using Figma mode tokens. Two Line View places section titles on the left and content on the right; narrow forms stack them.', 'Header L / Header M и Action Bar находятся вне прокрутки. Высота 800px; ширина 320–1280px, через режимы токенов Figma. В Two Line View заголовки слева, контент справа; в узкой форме они располагаются друг под другом.'), preview: demo(false, 'two-line'), html: '<!-- sbMkFieldset({ header, body, actions }) -->', css: COMP_CSS.fieldsets }]
  });
})();
