load('tests/lib/dom.js'); installDom();
var handlers=[];var oldAdd=document.addEventListener;document.addEventListener=function(t,f){handlers.push({type:t,fn:f});oldAdd(t,f)};
var host={innerHTML:''};var oldQuery=document.querySelector;document.querySelector=function(s){return s==='#dpm'?host:oldQuery(s)};
var src=read('demo/dpm/index.html'),files=[];src.replace(/src="..\/..\/([^\"]+)"/g,function(_,f){files.push(f)});
// Evaluate in one lexical scope, as classic scripts share global bindings in the browser.
eval(files.map(function(f){return read(f)}).join('\n')+'\n'+read('demo/dpm/app.js'));
function check(name){if(!host.innerHTML||/undefined|\[object Object\]|NaN/.test(host.innerHTML))throw Error('Bad render '+name);if(host.innerHTML.indexOf('sb-page-panel')<0||host.innerHTML.indexOf('sb-side-nav is-menu')<0||host.innerHTML.indexOf('sb-section-header')<0)throw Error('Missing DS shell '+name);if(/<div class="sb-card[^"]*"[^>]*><div class="sb-section-header"/.test(host.innerHTML))throw Error('Section Header in unpadded card slot '+name);if(host.innerHTML.indexOf('sb-header-l')<0||host.innerHTML.indexOf('dpm-mobile-nav')<0)throw Error('Missing responsive shell '+name);if(['page:Test suites','page:History','page:Schedule','page:Releases'].indexOf(name)>=0&&host.innerHTML.indexOf('sb-card-header')>=0)throw Error('Generic content wrapped in Card '+name);print('PASS '+name)}
check('Overview');if(host.innerHTML.indexOf('sb-header-l')<0)throw Error('Overview requires Header L');var click=handlers.filter(function(h){return h.type==='click'}).slice(-2)[0].fn;
function action(a){click({target:{closest:function(sel){return sel==='[data-action]'?{dataset:{action:a}}:null}}});check(a)}
['New run','Version presets','Test suites','Schedule','History','Releases'].forEach(function(p){action('page:'+p)});
action('page:New run');action('review');action('launch');


print('PASS contextual navigation smoke');
