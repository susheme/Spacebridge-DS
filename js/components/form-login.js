// Form Login — composition of Fieldset, Header M, Input, Link and Action Bar.
// CSS mirror is generated below from css/components/form-login.css.
window.COMP_CSS.formLogin = `.sb-form-login {
  width: var(--fieldset-login-max-width);
  min-width: var(--fieldset-login-min-width);
  max-width: var(--fieldset-login-max-width);
  margin: 0;
}
.sb-form-login > .sb-fieldset {
  width: 100%;
  min-width: 0;
  max-width: var(--fieldset-login-max-width);
  height: auto;
  min-height: var(--fieldset-min-height);
  max-height: var(--fieldset-max-height);
  padding: var(--pad-vert-0) var(--pad-horiz-16);
  align-items: flex-start;
  gap: var(--gap-vert-m);
}
.sb-form-login .sb-fieldset-body { scrollbar-gutter: auto; }
.sb-form-login-fields { display: flex; flex-direction: column; gap: var(--gap-vert-m); }
.sb-form-login-caption { color: var(--text-secondary); margin-bottom: var(--gap-vert-m); }
.sb-form-login .sb-tf, .sb-form-login .sb-pw { width: 100%; min-width: 0; }
.sb-form-login-required { color: var(--error); }
.sb-form-login > .sb-fieldset > .sb-action-bar { padding-inline: var(--pad-horiz-0); }
.sb-form-login-recovery { display: flex; align-items: center; gap: var(--gap-horiz-s); color: var(--primary); }
.sb-form-login-recovery svg { display: block; }
.sb-form-login .sb-field-sub { display: grid; grid-template-rows: 0fr; opacity: 0; margin-top: 0; transition: grid-template-rows .18s ease, opacity .18s ease, margin-top .18s ease; }
.sb-form-login .sb-field-sub > span { min-height: 0; overflow: hidden; }
.sb-form-login .sb-field-sub.is-visible { grid-template-rows: 1fr; opacity: 1; margin-top: var(--gap-vert-s); }
.sb-form-login-feedback { display: grid; grid-template-rows: 0fr; opacity: 0; visibility: hidden; transition: grid-template-rows .18s ease, opacity .18s ease, visibility .18s; }
.sb-form-login-feedback-inner { min-height: 0; overflow: hidden; }
.sb-form-login-feedback .sb-notif-bar { margin-top: var(--gap-vert-m); }
.sb-form-login-feedback.is-visible { grid-template-rows: 1fr; opacity: 1; visibility: visible; }
.sb-form-login-recovery { margin-top: var(--gap-vert-m); }
@media (prefers-reduced-motion: reduce) {
  .sb-form-login-feedback, .sb-form-login .sb-field-sub { transition: none; }
}`;
(() => {
  const encode = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  function mkLoginForm({ id = 'login', title = 'Login', caption = 'Network Management System', recovery = false, errors = {}, username = '', password = '' } = {}) {
    const prefix = encode(id);
    function field(key, label, value, placeholder) {
      const inputId = prefix + '-' + key;
      const labelHtml = label + ' <span class="sb-form-login-required" aria-hidden="true">*</span>';
      return sbMkField({ value: encode(value), showTitle: false, critical: !!errors[key] }, {
        label: labelHtml, subscription: '<span id="'+inputId+'-error">'+encode(errors[key] || '')+'</span>'
      }).replace('<input ', '<input id="'+inputId+'" name="'+key+'" required autocomplete="'+(key==='password'?'current-password':'username')+'" aria-invalid="'+!!errors[key]+'" aria-describedby="'+inputId+'-error" ')
        .replace('type="text"', 'type="'+(key==='password'?'password':'text')+'"')
        .replace('placeholder=""', 'placeholder="'+placeholder+'"')
        .replace('<span class="sb-field-label">', '<label class="sb-field-label" for="'+inputId+'">')
        .replace(labelHtml+'</span>',labelHtml+'</label>')
        .replace('class="sb-field-sub', 'class="sb-field-sub'+(errors[key]?' is-visible':''));
    }
    const fields = '<div class="sb-form-login-fields">'+(caption?'<p class="sb-caption sb-form-login-caption">'+encode(caption)+'</p>':'')+
      field('username','Username',username,'Enter user name')+field('password','Password',password,'Enter the password')+'</div>';
    const feedback = '<div class="sb-form-login-feedback'+(errors.credentials?' is-visible':'')+'" aria-live="polite" aria-atomic="true"><div class="sb-form-login-feedback-inner">'+sbMkNotifBar({type:'error',align:'left',text:'Incorrect username or password.'})+'</div></div>';
    const link = recovery?'<div class="sb-form-login-recovery">'+sbIcon('question-line','S')+sbMkButton({label:'I forgot the password',variant:'link'})+'</div>':'';
    const content = sbMkFieldset({headerSize:'m',header:{title:encode(title),slotRight:sbIcon('user-line','L')},body:fields+feedback+link,actions:{align:'center',buttons:[{label:'Log in',variant:'primary'}]}})
      .replace(sbMkButton({label:'Log in',variant:'primary'}), sbMkButton({label:'Log in',variant:'primary',attrs:' id="'+prefix+'-submit"'}).replace('type="button"','type="submit"'));
    return '<form id="'+prefix+'-form" class="sb-form-login" aria-label="'+encode(title)+'" novalidate onsubmit="event.preventDefault()">'+content+'</form>';
  }
  window.sbMkLoginForm = mkLoginForm;
  sbRegister({
    name:'form-login', title:'Form Login',
    description:sbT('Login form with Header M, credential fields and a full-width primary action.', 'Форма входа с Header M, полями учётных данных и основной кнопкой на всю ширину.'),
    playground:{
      title:'Form Login Playground',
      state:{recovery:false,state:'default'},
      controls(pg){return pg.toggle('recovery','Password recovery')+pg.select('state',[{value:'default',label:'Default'},{value:'required',label:'Required fields'},{value:'invalid',label:'Invalid credentials'}],{label:'State'});},
      render(s){return mkLoginForm({id:'login-preview',recovery:s.recovery,username:s.state==='invalid'?'admin':'',errors:s.state==='required'?{username:'Enter your username.',password:'Enter your password.'}:s.state==='invalid'?{credentials:true}:{}});},
      genCode(s){return {html:'<!-- sbMkLoginForm({ id: "login", recovery: '+s.recovery+' }) -->',css:COMP_CSS.formLogin};}
    }
  });
})();
