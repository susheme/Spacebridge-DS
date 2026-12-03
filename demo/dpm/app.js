/* DPM local prototype. All controls and surfaces use existing Spacebridge factories. */
(() => {
const $=s=>document.querySelector(s), esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const setups=[{name:'Setup Alpha',note:'Integration · 10.24.1.10',status:'Available'},{name:'Setup Beta',note:'Traffic lab · 10.24.1.20',status:'Running tests'},{name:'Setup Gamma',note:'Release validation · 10.24.1.30',status:'Available'}];
const inventory=[{id:'FT-101',name:'Component health check',mins:4},{id:'FT-102',name:'NCC failover recovery',mins:18},{id:'FT-103',name:'NMS configuration sync',mins:9},{id:'FT-104',name:'PHS registration',mins:7},{id:'FT-105',name:'MCD upgrade compatibility',mins:null},{id:'TR-01',name:'Baseline throughput · XLSX',traffic:true},{id:'TR-02',name:'Peak load · traffic suite',traffic:true}];
const seed={presets:[{name:'Release candidate 2.8',versions:['2.8.0-rc.3','3.14.2','5.6.1','1.12.0']},{name:'Stable baseline',versions:['2.7.4','3.13.0','5.5.2','1.11.6']}],suites:[{name:'Smoke & connectivity',ids:['FT-101','FT-103','FT-104']},{name:'Full regression',ids:inventory.map(t=>t.id)},{name:'Legacy validation',ids:['FT-101','FT-099']}],runs:[{id:'DPM-1042',setup:'Setup Beta',preset:'Release candidate 2.8',suite:'Full regression',status:'Running',date:'18 Nov, 09:30',versions:['2.8.0-rc.3','3.14.2','5.6.1','1.12.0'],ids:inventory.map(t=>t.id)},{id:'DPM-1041',setup:'Setup Alpha',preset:'Stable baseline',suite:'Smoke & connectivity',status:'Passed',date:'17 Nov, 18:00',versions:['2.7.4','3.13.0','5.5.2','1.11.6'],ids:['FT-101','FT-103','FT-104']},{id:'DPM-1040',setup:'Setup Gamma',preset:'Release candidate 2.8',suite:'Full regression',status:'Failed',date:'17 Nov, 14:00',versions:['2.8.0-rc.3','3.14.2','5.6.1','1.12.0'],ids:inventory.map(t=>t.id)}],schedules:[{setup:'Setup Alpha',preset:0,suite:0,days:[0,2,4],time:'09:00'},{setup:'Setup Beta',preset:0,suite:1,days:[1,3],time:'10:00'}]};
let db;try{db=JSON.parse(localStorage.getItem('dpm-demo-v1'))||seed}catch(e){db=seed}let page='Overview',setup=0,preset=0,suite=0,mode='Tests',review=false,detail=null,notice='',testSelection=['FT-101'],days=[0,2,4],search='',filter='All',previewSchedule=null;
let modal=null, runSnapshot=null, returnAction=null, scheduleTab=0, timing='now', editingSchedule=null;
const drafts={}, scrolls={};
let fieldErrors={}, noticeType='info', storageWarning='';
const feedback=(message,type='info')=>sbMkNotifBar({type,align:'left',text:esc(message)});
const noticeView=()=>notice?'<div role="status">'+feedback(notice,noticeType)+'</div>':'';
function remember(){document.querySelectorAll('.dpm-main input[id], #dpm-context input[id]').forEach(el=>drafts[el.id]=el.value);const area=$('.dpm-panel-scroll');if(area)scrolls[page]=area.scrollTop;}
function presetValue(){return modal==='run'&&runSnapshot?runSnapshot.preset:db.presets[preset]}
function suiteValue(){return modal==='run'&&runSnapshot?runSnapshot.suite:db.suites[suite]}
function route(){return {page,modal,detail,review,scheduleTab,timing,editingSchedule};}
function recordRoute(){if(window.history&&window.location)window.history.pushState(route(),'',window.location.href);}
const save=()=>{try{localStorage.setItem('dpm-demo-v1',JSON.stringify(db))}catch(e){storageWarning='Browser storage unavailable; changes last for this session.'}};
const btn=(label,action,variant='secondary',disabled=false)=>sbMkButton({label,variant,size:'s',disabled,attrs:`data-action="${esc(action)}"`});
const statusBadge=label=>sbMkBadgeStatus({label:esc(label),mini:true,color:({Available:'green','Running tests':'blue',Passed:'green',Failed:'red',Running:'blue',Queued:'grey'})[label]||'grey'});
const cardBadge=label=>sbMkBadgeText({label:esc(label),variant:({Available:'success','Running tests':'primary',Passed:'success',Failed:'error',Running:'primary',Queued:'pending'})[label]||'primary'});
const sectionButton=(label,action)=>sbMkButton({label,variant:'secondary',size:'mini',cls:'dpm-section-action',attrs:`data-action="${esc(action)}"`});
const entityCard=(title,body,subtitle='',right='')=>sbMkCard({header:sbMkCardHeader({title,subtitle,right}),body:'<div class="dpm-stack">'+body+'</div>'});
// Sections group page content; Cards represent individual domain entities.
const section=(title,body,subtitle='',right='',cls='')=>'<section class="dpm-data-section dpm-stack '+cls+'" aria-label="'+esc(title)+'">'+sbMkSectionHeader({slotLeft:'<span class="sb-caption">'+esc(title)+'</span>',slotRight:right})+(subtitle?text(subtitle):'')+body+'</section>';
const searchableSection=(title,body,subtitle='',search='')=>'<section class="dpm-data-section dpm-stack" aria-label="'+esc(title)+'">'+sbMkHeaderM({title:esc(title),slotRight:search})+(subtitle?text(subtitle):'')+body+'</section>';
const field=(label,id,value='',placeholder='',twoRow=false)=>sbMkField({value:esc(drafts[id]??value),placeholder:placeholder||undefined,showTitle:false,critical:!!fieldErrors[id]},{label,twoRow,subscription:fieldErrors[id]?esc(fieldErrors[id]):undefined}).replace('<input ',`<input id="${id}" aria-label="${label}" aria-invalid="${!!fieldErrors[id]}" `);
const table=(titles,rows)=>'<div class="dpm-table">'+sbMkTableFull({selectable:false,columns:titles.map(title=>({title,flex:150})),rows})+'</div>';
const text=t=>`<p class="sb-body-m">${t}</p>`;
const components=['PHS','MCD','NCC','NMS'];
const versions=v=>table(['Component','Version'],components.map((c,i)=>[c,esc(v[i])]));
const selectedSuite=()=>suiteValue();
const missing=ids=>ids.filter(id=>!inventory.some(t=>t.id===id));
const estimate=ids=>{const ts=inventory.filter(t=>ids.includes(t.id));return ts.filter(t=>!t.traffic).reduce((n,t)=>n+(t.mins||0),0)+' min'+(ts.some(t=>!t.traffic&&!t.mins)?' · partial estimate':'')+(ts.some(t=>t.traffic)?' · traffic excluded':'')};
function options(label,key,values,selected){return `<div class="dpm-stack"><span class="sb-field-label">${label}</span><div class="dpm-row">${values.map((v,i)=>btn(v,`${key}:${i}`,i===selected?'primary':'secondary')).join('')}</div></div>`}
function runSelect(label,key,values,index,value){
 let n=0;
 return sbMkSelField({value:esc(value||values[index]),options:values.map(esc)},{label,twoRow:true})
  .replace(/class="sb-ctx-cell(?=[ " ])/g,match=>'data-action="'+key+':'+(n++)+'" '+match);
}
function runForm(){
 const sections=[];
 if(review){
  sections.push({title:'Run configuration',content:text('<b>'+esc(setups[setup].name)+'</b> · '+esc(setups[setup].note))+text(mode==='Tests'?'Install versions and run tests':'Update components only')+text(timing==='weekly'?'Every '+days.map(d=>dayNames[d]).join(', ')+' at '+esc(drafts['schedule-time']??'09:00')+' · '+timeZone:'One run, immediately after confirmation.')});
  sections.push({title:'Component versions',description:esc(presetValue().name),content:versions(presetValue().versions)});
  if(mode==='Tests')sections.push({title:'Tests',content:text(esc(selectedSuite().name))+text(selectedSuite().ids.length+' selected tests / traffic suites · '+estimate(selectedSuite().ids))});
  sections.push({title:'Before starting',content:sbMkNotifBar({type:'info',align:'left',text:'Demo only. No Jenkins job will be submitted.'})+sbMkNotifBar({type:'info',align:'left',text:'Estimated occupancy does not reserve or block this setup.'})+btn('View schedule','schedulepage')});
 }else{
  sections.push({title:'Execution',content:(editingSchedule===null?options('When','timing',['Run now','Repeat weekly'],timing==='weekly'?1:0):text('Repeat weekly'))+(timing==='weekly'?sbMkNotifBar({type:'info',align:'left',text:'Install component versions and run tests.'}):options('Action','mode',['Tests','Update setup'],mode==='Tests'?0:1))});
  if(timing==='weekly')sections.push({title:'Weekly schedule',description:timeZone,content:'<div class="dpm-stack"><span class="sb-field-label">Repeat on</span><div class="dpm-row">'+dayNames.map((d,i)=>sbMkButton({label:d,variant:days.includes(i)?'primary':'secondary',size:'mini',attrs:'data-action="day:'+i+'" aria-pressed="'+days.includes(i)+'"'})).join('')+'</div></div>'+field('Start time (HH:MM)','schedule-time','09:00','',true)});
  sections.push({title:'Configuration',description:'Choose the setup and reusable configuration.',content:runSelect('Setup','setup',setups.map(s=>s.name),setup)+runSelect('Version preset','preset',db.presets.map(p=>p.name),preset,runSnapshot?.preset.name)+(mode==='Tests'?runSelect('Test suite','suite',db.suites.map(s=>s.name),suite,runSnapshot?.suite.name):sbMkNotifBar({type:'info',align:'left',text:'Update-only support in the orchestrator is not yet confirmed.'}))+(runSnapshot?sbMkNotifBar({type:'info',align:'left',text:'Using the saved run snapshot. Choosing a preset or suite replaces it.'}):'')+(mode==='Tests'&&missing(selectedSuite().ids).length?feedback('Unavailable test IDs: '+missing(selectedSuite().ids).join(', ')+'. Edit this suite before running.','warning'):'')});
 }
 const actions={align:'right',buttons:[{label:review?'Back':'Cancel',onClick:"dpmRunAction('"+(review?'back':'closecontext')+"')"},{label:review?(timing==='weekly'?'Save schedule':'Start run'):'Review configuration',variant:'primary',disabled:mode==='Tests'&&missing(selectedSuite().ids).length>0,onClick:"dpmRunAction('"+(review?(timing==='weekly'?'saveschedule':'launch'):'review')+"')"}]};
 return sbMkFieldset({cls:'dpm-run-dialog',view:'two-line',header:{title:review?(timing==='weekly'?'Review schedule':'Review run'):(editingSchedule!==null?'Edit recurring run':'New run'),slotRight:sbMkButton({icon:'close-line',size:'s',attrs:'data-action="closecontext" aria-label="Close panel"'})},body:noticeView()+'<div class="sb-fieldset-sections">'+sections.map(sbMkFieldsetSection).join('')+'</div>',actions});
}
function history(){const runs=db.runs.filter(r=>(filter==='All'||r.status===filter)&&[r.id,r.setup,r.preset,r.suite].join(' ').toLowerCase().includes(search.toLowerCase()));return '<div class="dpm-history dpm-search-section">'+searchableSection('Run history',options('Status','filter',['All','Running','Queued','Passed','Failed'],['All','Running','Queued','Passed','Failed'].indexOf(filter))+table(['Run','Setup','Configuration','Status','Started'],runs.map(r=>[btn(r.id,'detail:'+r.id,'text'),r.setup,esc(r.suite||'Update only'),statusBadge(r.status),r.date]))+(runs.length?'':text('No matching runs.')),'',sbMkSearch({inputId:'run-search',placeholder:'Search runs',iconLeft:true}).replace('<input ','<input aria-label="Search runs" '))+'</div>'}
function runDetail(){const r=db.runs.find(r=>r.id===detail);return '<div class="dpm-stack">'+statusBadge(r.status)+text(r.setup+' · '+r.date)+text(esc(r.preset)+' / '+esc(r.suite||'Update only'))+versions(r.versions)+text('Test snapshot: '+esc((r.ids||[]).join(', ')||'No tests'))+feedback('Jenkins and ReportPortal links will appear after integration. This demo has no external run.')+'<div class="dpm-row">'+btn('Close','closecontext')+btn('Reuse configuration','reuse:'+r.id)+btn('Save strict preset','strict:'+r.id,'secondary',r.status!=='Passed')+'</div>'+feedback('Strict presets are enabled here only for successful demo runs. Rules for incomplete and failed runs require agreement.')+'</div>'}
function presets(){return '<div class="dpm-columns"><div class="dpm-stack">'+db.presets.map((p,i)=>section(p.name,versions(p.versions)+btn('Use for run','usepreset:'+i),'','','dpm-framed-section')).join('')+'</div>'+section('Create version preset',field('Preset name','preset-name')+components.map((c,i)=>field(c+' version','version-'+i,db.presets[0].versions[i])).join('')+btn('Save preset','savepreset','primary')+sbMkNotifBar({type:'info',align:'left',text:'Version inventory is demo data. Enter a version directly; live GitLab search will require integration.'}),'','','dpm-framed-section')+'</div>'}
function suiteSummary(){
 const known=inventory.filter(t=>testSelection.includes(t.id));
 const mins=known.filter(t=>!t.traffic).reduce((n,t)=>n+(t.mins||0),0);
 const notes=[];
 if(known.some(t=>!t.traffic&&!t.mins))notes.push('The duration estimate is incomplete: some functional tests have no timing data.');
 if(known.some(t=>t.traffic))notes.push('Traffic suites are excluded from the duration estimate.');
 if(missing(testSelection).length)notes.push('Unavailable test IDs: '+missing(testSelection).join(', ')+'.');
 return sbMkPropertyList({items:[{label:'Selected tests / suites',value:String(testSelection.length)},{label:'Estimated duration',value:mins+' min'}]})+notes.map(n=>feedback(n,'warning')).join('');
}
function suites(){
 const editor='<div class="dpm-columns"><div class="dpm-search-section">'+searchableSection('Test inventory','<div id="inventory">'+testRows(drafts['test-search']||'')+'</div>','',sbMkSearch({inputId:'test-search',placeholder:'Search tests',iconLeft:true}).replace('<input ','<input aria-label="Search test inventory" '))+'</div>'+
 section('Save selection',field('Suite name','suite-name')+'<div id="suite-summary" class="dpm-stack">'+suiteSummary()+'</div><div class="dpm-row">'+btn('Save test suite','savesuite','primary')+'</div>','','','dpm-framed-section')+'</div>';
 const rows=db.suites.map((s,i)=>[esc(s.name),String(s.ids.length),estimate(s.ids).split(' · ')[0]+(missing(s.ids).length||s.ids.some(id=>{const t=inventory.find(t=>t.id===id);return t&&!t.traffic&&!t.mins})?' · partial':''),sbMkButton({label:'Load',variant:'secondary',size:'mini',attrs:'data-action="editsuite:'+i+'" aria-label="Load '+esc(s.name)+' selection"'})]);
 const warnings=db.suites.map(s=>missing(s.ids).length?feedback(s.name+': unavailable test IDs '+missing(s.ids).join(', ')+'. Load the selection to resolve them.','warning'):'').join('');
 return editor+section('Saved test suites',table(['Suite name','Tests / suites','Estimated duration','Action'],rows)+feedback('Duration covers functional tests only. Traffic suites are excluded; partial estimates have missing timing data or unavailable tests.')+warnings);
}
function testRows(q){return inventory.filter(t=>(t.id+' '+t.name).toLowerCase().includes(q.toLowerCase())).map(t=>'<div class="dpm-test">'+sbMkCheckbox({label:esc(t.id+' · '+t.name),checked:testSelection.includes(t.id),managed:true,attrs:`data-test="${t.id}"`})+'<span class="sb-sub dpm-muted">'+(t.traffic?'Traffic':t.mins?t.mins+' min':'No estimate')+'</span></div>').join('')||text('No matching tests.')}
const timeZone=Intl.DateTimeFormat().resolvedOptions().timeZone;
const dayNames=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
function week(includePreview=true){let h='<div class="dpm-week"><div class="dpm-week-cell dpm-week-head sb-caption">Setup / time</div>'+dayNames.map(d=>'<div class="dpm-week-cell dpm-week-head sb-caption">'+d+'</div>').join('');setups.forEach(s=>{h+='<div class="dpm-week-cell sb-title-s">'+s.name+'</div>';dayNames.forEach((d,i)=>{const jobs=db.schedules.concat(includePreview&&previewSchedule?[previewSchedule]:[]).filter(j=>j.enabled!==false&&j.setup===s.name&&j.days.includes(i));const conflict=jobs.some((a,x)=>jobs.some((b,y)=>x!==y&&Math.abs(minutes(a.time)-minutes(b.time))<60));h+='<div class="dpm-week-cell'+(conflict?' conflict':'')+'">'+jobs.map(j=>text((j===previewSchedule?'Preview · ':'')+'<b>'+j.time+'</b> ~ '+endTime(j.time)+'<br>'+esc(db.suites[j.suite].name))).join('')+(conflict?feedback('Possible overlap','warning'):'')+'</div>'})});return h+'</div>'}
function minutes(t){const p=t.split(':').map(Number);return p[0]*60+p[1]}function endTime(t){const n=(minutes(t)+60)%1440;return String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0')}
function weeklySchedule(){return section('Weekly schedule',text('Recurring week · local time · estimated occupancy, not a reservation')+'<div class="dpm-table">'+week()+'</div>'+feedback('Demo estimate: 60 min per run. Production duration will come from Jenkins history. Overlaps warn of possible conflicts and never block a setup.'))}
function recurringSchedule(){return section('Recurring runs', (db.schedules.length?sbMkGrid({min:'min(100%, var(--card-min-width))',gap:'m',cls:'dpm-recurring-grid',items:db.schedules.map((j,i)=>entityCard(esc(j.setup),text(esc(db.presets[j.preset].name)+' / '+esc(db.suites[j.suite].name))+text(j.days.map(d=>dayNames[d]).join(', ')+' · '+j.time+' · '+esc(j.timeZone||timeZone))+'<div class="dpm-row">'+btn('Edit','editschedule:'+i)+btn(j.enabled===false?'Enable':'Disable','toggleschedule:'+i)+btn('Remove','removeschedule:'+i,'text')+'</div>','',sbMkBadgeText({label:j.enabled===false?'Disabled':'Enabled',variant:j.enabled===false?'pending':'success'})))}):text('No recurring runs yet.')))}
function schedule(){return scheduleTab===0?weeklySchedule():recurringSchedule();}
function overview(){
 const section=(id,title,content,action='')=>'<section class="dpm-overview-section dpm-stack" aria-label="'+title+'" data-overview-section="'+id+'">'+sbMkSectionHeader({slotLeft:'<span class="sb-caption">'+title+'</span>',slotRight:action})+content+'</section>';
 const setupCards='<div class="dpm-cards">'+setups.map((s,i)=>entityCard(s.name,
   text('<span class="dpm-muted">'+s.note+'</span>')+btn('Configure run','usesetup:'+i),'',cardBadge(s.status))).join('')+'</div>';
 const recent=db.runs.slice(0,5);
 const runTable=recent.length?table(['Run','Setup','Configuration','Status','Started'],recent.map(r=>[
   btn(r.id,'detail:'+r.id,'text'),r.setup,esc(r.suite||'Update only'),
   statusBadge(r.status),r.date
 ])):text('No runs yet. Start a new run to see its status here.');
 const configurations='<div class="dpm-configurations">'
   +'<div class="dpm-stack">'+text(db.presets.length+' saved version presets')+btn('View version presets','page:Version presets')+'</div>'
   +'<div class="dpm-stack">'+text(db.suites.length+' saved test suites')+btn('View test suites','page:Test suites')+'</div>'+'</div>';
 return section('setups','Setups',setupCards,sbMkButton({variant:'secondary',size:'s',icon:'calendar-event-line',iconSize:'S',attrs:'data-action="showschedule" aria-haspopup="dialog" aria-controls="dpm-schedule-preview" aria-label="View schedule" title="View schedule"'}))
   +section('recent-runs','Recent runs',runTable)
   +section('configurations','Configurations',configurations);
}
function releases(){
 const passed=db.runs.filter(r=>r.status==='Passed');
 return feedback('Release builds are not available yet. The build workflow is still being defined.')+
 section('Successful test runs',text('Open a run to inspect the tested component versions and save them as a strict version preset.')+
 (passed.length?table(['Run','Setup','Version preset','Test suite','Started'],passed.map(r=>[btn(r.id,'detail:'+r.id,'text'),esc(r.setup),esc(r.preset),esc(r.suite||'Update only'),esc(r.date)])):text('No successful test runs yet. Completed runs with Passed status will appear here.')));
}
function render(){
 ['dpm-mobile-nav','dpm-context','dpm-schedule-preview'].forEach(id=>{const old=document.getElementById(id);if(old&&old.id===id){sbOverlayClose(old);clearTimeout(old._sbReturnT);old.remove();}});
 const nav=['Overview','Version presets','Test suites','Schedule','History','Releases'];
 const theme=document.documentElement.dataset.theme==='dark'?'moon-fill':'sun-line';
 const top=sbMkNavBar({button:sbMkButton({icon:'menu-line',cls:'dpm-burger',attrs:'data-action="menu" aria-label="Open navigation" aria-haspopup="dialog" aria-controls="dpm-mobile-nav"'}),logo:'<span class="sb-brand dpm-brand">SPACEBRIDGE</span>',logoCompact:'<span class="sb-brand dpm-brand">SB</span>',logoTitle:'<span class="sb-caption dpm-muted">| DevOps Pipeline Manager</span>',rightSlot:[sbMkButton({icon:theme,attrs:'id="themeBtn" data-action="theme" aria-label="Switch color theme" title="Switch color theme"'})]});
 const navigation=sbMkSideNav({embedded:true,variant:'menu',tree:[{role:'section-header',slotLeft:'<span class="sb-caption">WORKSPACE</span>'},...nav.map(n=>({label:n,selected:n===page,onClick:"dpmNavigate('"+n+"')"}))],footer:'<span class="sb-sub dpm-muted">Demo workspace · local data</span>'});
 const descriptions={
   Overview:'View setup availability, recent runs and saved configurations.',
   'New run':'Choose a setup, component versions and tests, then review and start a run.',
   'Version presets':'Save named sets of component versions and reuse them across setups.',
   'Test suites':'Create reusable sets of functional and traffic tests. Resolve missing tests before running.',
   Schedule:'Plan weekly runs and check possible overlaps. Estimated occupancy does not reserve a setup.',
   History:'Find previous runs, inspect their parameters and reuse saved configurations.',
   Releases:'Inspect successful test runs and preserve their component versions. Release builds are not available yet.'
 };
 const infoText=detail?'Inspect the saved versions, tests and status of this run.':review?'Check the setup, component versions and tests before confirming the run.':descriptions[page];
 const info=sbMkTooltip({trigger:'<span class="dpm-info-trigger" tabindex="0" aria-label="About this section" aria-describedby="dpm-section-tip">'+SB_SVG.infoPop+'</span>',text:esc(infoText),variant:'para',pos:'bottom'})
   .replace('class="sb-tooltip-wrap"','class="sb-tooltip-wrap dpm-info-tooltip"')
   .replace('role="tooltip"','role="tooltip" id="dpm-section-tip"');
 const header=sbMkHeaderL({slotLeft:info,title:page,slotRight:page==='New run'?'':sbMkButton({label:'New run',variant:'primary',iconRight:'add-line',attrs:'data-action="page:New run"'})});
 const mobile=sbMkOverlay({id:'dpm-mobile-nav',cls:'dpm-mobile-menu',placement:'top',content:'<div class="dpm-mobile-sheet">'+sbMkHeaderM({title:'Navigation',slotRight:sbMkButton({icon:'close-line',attrs:'data-action="closemenu" aria-label="Close navigation"'})})+navigation+'</div>'});
 const schedulePreview=sbMkOverlay({id:'dpm-schedule-preview',cls:'dpm-schedule-overlay',content:sbMkPage({
   panel:true,cls:'dpm-schedule-dialog',content:sbMkHeaderM({title:'Weekly schedule',slotRight:sbMkButton({icon:'close-line',size:'s',iconSize:'S',attrs:'data-action="closeschedule" aria-label="Close schedule"'})})+
   '<div class="dpm-schedule-body dpm-stack">'+text('Estimated occupancy · local time')+feedback('Possible overlaps are warnings. Setups are not reserved or blocked.')+'<div class="dpm-table sb-scroll-region" tabindex="0" role="region" aria-label="Weekly setup schedule">'+week(false)+'</div>'+feedback('Demo estimate: 60 min per run. Actual estimates will come from Jenkins history.')+'</div>'
 })}).replace('role="dialog"','role="dialog" aria-label="Weekly schedule"');
 const subnav=page==='Schedule'?'<div class="dpm-schedule-subnav">'+sbMkSubNav({align:'left',content:sbMkSegmentMenu(['Weekly schedule','Recurring runs'],{selectedIndex:scheduleTab})})+'</div>':'';
 const content=page==='Overview'?overview():page==='New run'?runForm():page==='Version presets'?presets():page==='Test suites'?suites():page==='Schedule'?schedule():page==='History'?history():releases();
 const close=sbMkButton({icon:'close-line',size:'s',iconSize:'S',attrs:'data-action="closecontext" aria-label="Close panel"'});
 const successful=db.runs.filter(r=>r.status==='Passed');
 const modalContent=modal==='run'?runForm():modal==='detail'?noticeView()+runDetail():modal==='passed'?table(['Run','Setup','Started'],successful.map(r=>[btn(r.id,'detail:'+r.id,'text'),r.setup,r.date])):'';
 const context=modal?sbMkOverlay({id:'dpm-context',cls:modal==='run'?'dpm-run-overlay':'dpm-details-overlay',content:modal==='run'?modalContent:sbMkSidePanel({cls:'dpm-detail-panel',header:sbMkHeaderS({title:modal==='passed'?'Successful runs':detail,topRight:true,slotRight:close}),content:modalContent})}):'';
 $('#dpm').innerHTML='<header class="dpm-top">'+top+'</header><div class="dpm-layout"><aside class="dpm-nav">'+navigation+'</aside><main class="dpm-main">'+sbMkPage({panel:true,cls:'dpm-page',content:header+subnav+'<div class="dpm-panel-scroll dpm-stack">'+(modal?'':noticeView())+(storageWarning?feedback(storageWarning,'warning'):'')+content+'</div>'})+'</main></div>'+mobile+schedulePreview+context;
 document.querySelectorAll('input[id]').forEach(el=>{if(Object.prototype.hasOwnProperty.call(drafts,el.id))el.value=drafts[el.id];});
 const area=$('.dpm-panel-scroll');if(area)area.scrollTop=scrolls[page]||0;
 if(modal)sbOverlayOpen('#dpm-context');else if(returnAction){const source=document.querySelector('[data-action="'+returnAction+'"]');if(source)source.focus({preventScroll:true});returnAction=null;}
 document.querySelectorAll('.dpm-nav .sb-side-nav-row.is-item, .dpm-mobile-menu .sb-side-nav-row.is-item').forEach(row=>{row.setAttribute('tabindex','0');row.setAttribute('role','link');if(row.classList.contains('is-selected'))row.setAttribute('aria-current','page');});
}
window.dpmRunAction=act;
window.dpmNavigate=function(name){act('page:'+name)};
function act(a){const [k,...rest]=a.split(':'),v=rest.join(':');if(k==='showschedule'){if(modal){act('schedulepage');return}sbOverlayOpen('#dpm-schedule-preview');return}if(k==='closeschedule'){sbOverlayClose('#dpm-schedule-preview');return}if(!modal&&document.activeElement?.dataset?.action)returnAction=document.activeElement.dataset.action;remember();const previousRoute=JSON.stringify(route());notice='';noticeType='info';fieldErrors={};if(k==='menu'){sbOverlayOpen('#dpm-mobile-nav');return}if(k==='closemenu'){sbOverlayClose('#dpm-mobile-nav');return}if(k==='page'){if(v==='New run'){modal='run';runSnapshot=null;detail=null;review=false;timing='now';editingSchedule=null}else{page=v;modal=null;detail=null;review=false}}if(k==='schedulepage'){page='Schedule';modal=null;detail=null;review=false;scheduleTab=0}if(k==='scheduletab'){scheduleTab=Number(v);scrolls[page]=0}if(k==='closecontext'){modal=null;detail=null;review=false}if(k==='theme'){toggleTheme();return}if(k==='info')notice='Interactive local prototype. No real jobs are started. Changes are saved in this browser.';
if(['setup','preset','suite'].includes(k)){if(k!=='setup')runSnapshot=null;if(k==='setup')setup=+v;if(k==='preset')preset=+v;if(k==='suite')suite=+v;review=false}if(k==='mode'){mode=+v?'Update':'Tests';if(mode==='Update')timing='now';review=false}if(k==='timing'){timing=+v?'weekly':'now';if(timing==='weekly'){mode='Tests';runSnapshot=null}review=false}if(k==='review'){if(timing==='weekly'&&(!days.length||!/^([01]\d|2[0-3]):[0-5]\d$/.test(drafts['schedule-time']??'09:00'))){if(!/^([01]\d|2[0-3]):[0-5]\d$/.test(drafts['schedule-time']??'09:00'))fieldErrors['schedule-time']='Enter a valid time (HH:MM).';if(!days.length){notice='Choose at least one day.';noticeType='error'}}else review=true;}if(k==='back')review=false;
if(k==='launch'){const r={id:'DPM-'+Date.now().toString().slice(-6),setup:setups[setup].name,preset:presetValue().name,suite:mode==='Tests'?selectedSuite().name:null,ids:mode==='Tests'?[...selectedSuite().ids]:[],versions:[...presetValue().versions],status:'Queued',date:new Date().toLocaleString('en-GB')};db.runs.unshift(r);save();modal='detail';detail=r.id;notice='Demo run queued locally. No external job was started.'}
if(k==='allruns'){filter='All';search='';page='History';modal=null;detail=null;drafts['run-search']=''}if(k==='filter')filter=['All','Running','Queued','Passed','Failed'][+v];if(k==='detail'){detail=v;modal='detail'}if(k==='passed'){modal='passed';detail=null}if(k==='usesetup'){timing='now';editingSchedule=null;setup=+v;runSnapshot=null;modal='run';detail=null;review=false}if(k==='usepreset'){timing='now';editingSchedule=null;preset=+v;runSnapshot=null;modal='run';detail=null;review=false}
if(k==='reuse'){timing='now';editingSchedule=null;const r=db.runs.find(r=>r.id===v);runSnapshot={preset:{name:r.preset,versions:[...r.versions]},suite:{name:r.suite||'No tests',ids:[...r.ids]}};setup=setups.findIndex(s=>s.name===r.setup);mode=r.suite?'Tests':'Update';detail=null;modal='run';review=false;}
if(k==='strict'){const r=db.runs.find(r=>r.id===v);if(r.status!=='Passed')return;db.presets.push({name:r.id+' · verified snapshot',versions:[...r.versions],source:r.id});save();noticeType='success';notice='Strict demo preset saved from '+r.id}
if(k==='savepreset'){const name=$('#preset-name input')?.value||$('#preset-name')?.value;const vals=components.map((c,i)=>$('#version-'+i).value.trim());if(!name?.trim()||vals.some(v=>!v)){if(!name?.trim())fieldErrors['preset-name']='Enter a preset name.';vals.forEach((v,i)=>{if(!v)fieldErrors['version-'+i]='Enter a version.'})}else{db.presets.push({name:name.trim(),versions:vals});save();noticeType='success';notice='Version preset saved.'}}
if(k==='editsuite'){delete drafts['suite-name'];testSelection=[...db.suites[+v].ids];render();$('#suite-name').value=db.suites[+v].name+' copy';return}
if(k==='savesuite'){const name=$('#suite-name').value.trim();if(!name||!testSelection.length){if(!name)fieldErrors['suite-name']='Enter a suite name.';if(!testSelection.length){notice='Select at least one test.';noticeType='error'}}else if(missing(testSelection).length){testSelection=testSelection.filter(id=>!missing(testSelection).includes(id));noticeType='warning';notice='Unavailable IDs removed. Review and save again.'}else{db.suites.push({name,ids:[...testSelection]});save();noticeType='success';notice='Test suite saved.'}}
if(k==='addrecurring'){modal='run';detail=null;review=false;timing='weekly';mode='Tests';editingSchedule=null;runSnapshot=null;}
if(k==='editschedule'){const j=db.schedules[+v];editingSchedule=+v;setup=setups.findIndex(s=>s.name===j.setup);preset=j.preset;suite=j.suite;days=[...j.days];drafts['schedule-time']=j.time;modal='run';detail=null;review=false;timing='weekly';mode='Tests';runSnapshot=null;}
if(k==='toggleschedule'){db.schedules[+v].enabled=db.schedules[+v].enabled===false;save();}
if(k==='day')days=days.includes(+v)?days.filter(d=>d!==+v):[...days,+v].sort((a,b)=>a-b);
if(k==='saveschedule'){const time=drafts['schedule-time']??'09:00';if(!/^([01]\d|2[0-3]):[0-5]\d$/.test(time)||!days.length||mode!=='Tests'){if(!/^([01]\d|2[0-3]):[0-5]\d$/.test(time))fieldErrors['schedule-time']='Enter a valid time (HH:MM).';notice='Select at least one day and a valid test configuration.';noticeType='error';}else if(missing(selectedSuite().ids).length){noticeType='warning';notice='Resolve unavailable tests before scheduling.';}else{const entry={setup:setups[setup].name,preset,suite,days:[...days],time,timeZone,enabled:editingSchedule===null?true:db.schedules[editingSchedule].enabled!==false};if(editingSchedule===null)db.schedules.push(entry);else db.schedules[editingSchedule]=entry;save();modal=null;detail=null;review=false;previewSchedule=null;noticeType='success';notice='Recurring schedule saved. No run has been started.';}}
if(k==='removeschedule'){db.schedules.splice(+v,1);save()}if(JSON.stringify(route())!==previousRoute)recordRoute();render();const invalid=document.querySelector('[aria-invalid="true"]');if(invalid)invalid.focus();}
document.addEventListener('click',e=>{const segment=e.target.closest('.dpm-schedule-subnav .sb-segment-menu-item');if(segment){act('scheduletab:'+Array.from(segment.parentElement.querySelectorAll('.sb-segment-menu-item')).indexOf(segment));return}const b=e.target.closest('[data-action]');if(b&&!b.disabled)act(b.dataset.action);const cb=e.target.closest('[data-test]');if(cb){const id=cb.dataset.test;testSelection=testSelection.includes(id)?testSelection.filter(x=>x!==id):[...testSelection,id];$('#inventory').innerHTML=testRows($('#test-search').value);$('#suite-summary').innerHTML=suiteSummary()}});
document.addEventListener('keydown',e=>{if(e.target.matches('.dpm-nav .sb-side-nav-row.is-item, .dpm-mobile-menu .sb-side-nav-row.is-item')&&['Enter',' '].includes(e.key)){e.preventDefault();e.target.click();return;}if(e.target.matches('[data-test]')&&['Enter',' '].includes(e.key)){e.preventDefault();e.target.click()}});
document.addEventListener('input',e=>{if(e.target.id){drafts[e.target.id]=e.target.value;if(fieldErrors[e.target.id]&&(e.target.id==='schedule-time'?/^([01]\d|2[0-3]):[0-5]\d$/.test(e.target.value):e.target.value.trim())){delete fieldErrors[e.target.id];e.target.setAttribute('aria-invalid','false');e.target.closest('.sb-tf')?.classList.remove('critical');e.target.closest('.sb-field')?.querySelector('.sb-field-sub--error')?.remove();}}if(e.target.id==='test-search')$('#inventory').innerHTML=testRows(e.target.value);if(e.target.id==='run-search'){const pos=e.target.selectionStart;search=e.target.value;render();$('#run-search').focus();$('#run-search').setSelectionRange(pos,pos)}});
if(window.matchMedia){const compact=window.matchMedia('(max-width: 1024px)');compact.addEventListener('change',()=>sbOverlayClose('#dpm-mobile-nav'));}
if(window.history&&window.location){
 window.history.replaceState(route(),'',window.location.href);
 window.addEventListener('popstate',e=>{if(!e.state||!e.state.page)return;remember();page=e.state.page;modal=e.state.modal;detail=e.state.detail;review=!!e.state.review;scheduleTab=e.state.scheduleTab||0;timing=e.state.timing||'now';editingSchedule=e.state.editingSchedule??null;render();});
}
// Overlay Escape/backdrop close must clear application modal state too.
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&modal&&!document.getElementById('dpm-schedule-preview')?.classList.contains('is-open')){remember();modal=null;detail=null;review=false;recordRoute();}});
document.addEventListener('click',e=>{if(e.target.matches && e.target.matches('#dpm-context > .sb-overlay-scrim')){remember();modal=null;detail=null;review=false;recordRoute();}});
render();
})();
