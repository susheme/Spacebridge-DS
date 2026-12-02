/* Local demo authentication only. Production must validate a server session. */
(() => {
 'use strict';
 let signedOut=false;
 let disposeBackground=()=>{};
 try{signedOut=sessionStorage.getItem('nms-signed-out')==='true';}catch(e){}
 function setSignedOut(value){signedOut=value;try{sessionStorage.setItem('nms-signed-out',String(value));}catch(e){}}
 window.nmsAuth={
  loggedOut:()=>signedOut,
  disposeBackground(){disposeBackground();disposeBackground=()=>{};},
  logout:()=>setSignedOut(true),
  mount(root,nav,onLogin){
   document.title='Log in · Spacebridge NMS';
   const form=sbMkLoginForm({id:'nms',recovery:true});
   root.innerHTML='<div class="nms-top nms-auth-top">'+nav+'</div><main class="nms-auth-main">'+sbMkPage({cls:'nms-auth-page',content:form})+'</main>';
   disposeBackground=sbMountWaveBackground(root,{exclude:'.sb-form-login,.nms-top'});
   const loginForm=root.querySelector('form'),user=root.querySelector('#nms-username'),pass=root.querySelector('#nms-password'),feedback=root.querySelector('.sb-form-login-feedback');
   const submit=root.querySelector('.sb-action-bar button');submit.id='nms-login-submit';submit.type='submit';
   user.autocapitalize='none';user.spellcheck=false;
   function error(input,message){
    input.setAttribute('aria-invalid',String(!!message));
    input.closest('.sb-tf').classList.toggle('critical',!!message);
    const sub=root.querySelector('#'+input.id+'-error');if(message)sub.textContent=message;sub.parentElement.classList.toggle('is-visible',!!message);
    sub.parentElement.classList.toggle('sb-field-sub--error',!!message);
   }
   for(const input of [user,pass])input.addEventListener('input',()=>{if(feedback.classList.contains('is-visible')){error(user,'');error(pass,'');}else error(input,'');feedback.classList.remove('is-visible');});
   pass.addEventListener('keydown',caps);pass.addEventListener('keyup',caps);
   pass.addEventListener('blur',()=>{if(pass.getAttribute('aria-invalid')!=='true')root.querySelector('#nms-password-error').parentElement.classList.remove('is-visible');});
   function caps(e){if(pass.getAttribute('aria-invalid')!=='true'){const sub=root.querySelector('#nms-password-error');sub.textContent='Caps Lock is on.';sub.parentElement.classList.toggle('is-visible',e.getModifierState('CapsLock'));}}
   loginForm.addEventListener('submit',e=>{
    e.preventDefault();
    const missingUser=!user.value.trim(),missingPass=!pass.value;
    error(user,missingUser?'Enter your username.':'');error(pass,missingPass?'Enter your password.':'');
    feedback.classList.remove('is-visible');
    if(missingUser||missingPass){(missingUser?user:pass).focus({preventScroll:true});return;}
    if(user.value.trim()!=='admin'||pass.value!=='admin'){
     error(user,'');error(pass,'');
     user.setAttribute('aria-invalid','true');pass.setAttribute('aria-invalid','true');
     user.closest('.sb-tf').classList.add('critical');pass.closest('.sb-tf').classList.add('critical');
     feedback.classList.add('is-visible');pass.focus({preventScroll:true});return;
    }
    pass.value='';setSignedOut(false);document.title='User Terminals · Spacebridge NMS';onLogin();
   });
   user.focus({preventScroll:true});
  }
 };
})();
