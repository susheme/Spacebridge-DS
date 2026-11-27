/* NMS Admin: local reference dataset; no backend operations. */
(()=>{
'use strict';
let root;
window.nmsAdminMount=host=>{root=host;render();};
const esc=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const btn=(label,action,icon='',critical=false)=>sbMkButton({label,icon,iconSize:'S',size:label?'s':'mini',variant:'secondary',critical,attrs:`data-admin-action="${action}" aria-label="${esc(label||action)}"`});
const types=[['fpga_failure_alarm','MCD4','fpga_failure_alarm'],['operational_status_notification','MCD4','operational_status_notification'],['process-down','PHS','DATAPLANE PHS is down'],['traffic-buffer-is-full','GSE_ENCAP','The traffic buffer is full'],['traffic-buffer-is-almost-full','GSE_ENCAP','The traffic buffer is almost full'],['qos-route-non-transmitting','QOS','A forward-link route is offered traffic while its QoS node is not transmitting.'],['no-signaling-data','PROCESS_NCC_MSG_CMT','Terminal logon flapping: rapid re-logon storm detected (terminal repeatedly disconnects and re-logs)'],['no-signaling-data','PROCESS_MCD_MSG_TERMINAL','Terminal logon flapping: rapid re-logon storm detected (terminal repeatedly disconnects and re-logs)'],['no-signaling-data','PROCESS_MCD_LOGON_FLAP','Terminal logon flapping: rapid re-logon storm detected (terminal repeatedly disconnects and re-logs)'],['memory-usage-is-too-high','MEMPOOL2','Memory usage is too high in mempool 2'],['memory-usage-is-too-high','MEMPOOL1','Memory usage is too high in mempool 1'],['fl-backpressure-shedding','GSE_ENCAP','FL backpressure: intentional best-effort/bulk shedding to keep the MOD1250 FIFO out of overflow'],['communication-lost','PROCESS_NCC_MSG','Communication lost with modulator'],['communication-lost','PROCESS_MCD_MSG','Communication lost with modulator'],['communication-lost','MOD1250_0','Communication lost with modulator']];
let alarms=types.map(([type,resource,text],i)=>({id:'A'+(i+1),severity:'Cleared',date:i<3?'2026-11-26 '+['11:15:29','07:15:52','06:59:03'][i]:'',origin:i<2?'MCD':i===2?'ESTELLA':'PHS',type,resource,text,status:i<3?'Not closed':'Not occurred',shelved:false}));
const times=['11:15:31','11:15:29','11:14:31','11:14:30','11:10:01','11:09:59','11:09:41','11:09:39','11:09:30','11:09:28','11:06:00','11:05:59','11:05:31','11:05:29','11:04:51'];
const events=times.map((t,i)=>({id:'E'+(i+1),severity:i%2?'Minor':'Info',date:'2026-11-26 '+t,origin:'MCD',type:'fpga_failure_alarm',resource:'MCD4',text:i%2?"Alarm severity changed to minor with text 'demux_alarms_ifft_sat'":'Alarm severity changed to cleared'}));
let tab=0,page=1,size=20,query='',severity='All',origin='All',status='All',fromDate='',toDate='',fromTime='',toTime='',sort='date',asc=false,hidden=new Set(),modal='';
const badge=(label,color='grey')=>sbMkBadgeStatus({label:esc(label),color,mini:true});
const dataset=()=>tab?events:alarms;
const matches=()=>dataset().filter(r=>(severity==='All'||r.severity===severity)&&(origin==='All'||r.origin===origin)&&(status==='All'||(status==='Shelved'?r.shelved:status==='Cleared'?!!r.date:r.status===status))&&(!fromDate||(r.date&&r.date>=fromDate+' '+(fromTime||'00:00')+':00'))&&(!toDate||(r.date&&r.date<=toDate+' '+(toTime||'23:59')+':59'))&&Object.values(r).join(' ').toLowerCase().includes(query.toLowerCase())).sort((a,b)=>String(a[sort]??'').localeCompare(String(b[sort]??''))*(asc?1:-1));
const columns=()=>[['Severity','severity',112],[tab?'Date & time':'Last raised','date',174],['Origin','origin',90],['Type','type',205],['Resource','resource',180],...(!tab?[['Status','status',170]]:[]),[tab?'Text':'Description','text',300]].filter(c=>!hidden.has(c[1]));
function value(r,k){if(k==='severity')return badge(r.severity,r.severity==='Minor'?'red':r.severity==='Info'?'blue':'grey');if(k==='origin')return sbMkBadgeText({label:r.origin});if(k==='date')return esc(r.date||'Not occurred');if(k==='status')return '<div class="adm-inline">'+(r.date?badge('Cleared','green'):'')+badge(r.shelved?'Shelved':r.status,r.shelved?'blue':r.date?'red':'grey')+'</div>';return `<span title="${esc(r[k])}">${esc(r[k])}</span>`;}
function render(){const items=matches();page=Math.min(page,Math.max(1,Math.ceil(items.length/size)));const shown=items.slice((page-1)*size,page*size),cols=columns();let ix=0;
const sub=sbMkSubNav({left:sbMkSegmentMenu(['Alarms','Events'],{selectedIndex:tab}).replace(/onclick="sbSelectSegmentItem\(this\)"/g,()=>`data-admin-action="tab:${ix++}"`),right:btn(query||severity!=='All'||origin!=='All'||status!=='All'||fromDate||toDate?'Filter · active':'Filter','Filter','filter-line')});
let table=sbMkTableFull({selectable:false,columns:[...cols.map(([title,key,width])=>({title,type:'html',...(key==='text'?{flex:width}:{width}),sort:sort===key?(asc?'asc':'desc'):undefined})),{title:btn('','Columns','settings-3-line'),type:'html',width:40}],rows:shown.map(r=>[...cols.map(c=>value(r,c[1])),btn('','detail:'+r.id,'arrow-right-s-line')])});let ci=0;table=table.replace(/onclick="sbTableSort\(this\)"/g,()=>ci<cols.length?`data-admin-action="sort:${cols[ci++][1]}"`:'');
root.innerHTML=sbMkPage({panel:true,cls:'adm-page',content:sbMkHeaderL({title:'Notifications',slotRight:sbMkHeaderLActions({inline:[{type:'text',label:'Export',icon:'download-2-line'},...(!tab?[{type:'text',label:'Shelving',icon:'time-line'},{type:'text',label:'Purge',icon:'delete-bin-line',critical:true}]:[])]})})+sub+'<div class="adm-scroll">'+(items.length?table:'<div class="adm-empty sb-body-l">No matching notifications. '+btn('Reset filters','Reset')+'</div>')+'</div>'+sbMkTableFooter({left:`<span class="sb-body-s">${items.length?(page-1)*size+1:0}–${Math.min(page*size,items.length)} of ${items.length}</span>`,right:sbMkSel({value:String(size),options:['10','20','50']})+sbMkPagination({currentPage:page,totalPages:Math.max(1,Math.ceil(items.length/size)),onPage:'adminPage({N})'})})})+'<div id="adm-modal"></div>';
root.querySelectorAll('.sb-header-l-action,.sb-header-l-menu-extra').forEach(el=>el.dataset.adminAction=el.textContent.trim());
root.querySelectorAll('.sb-th[data-admin-action]').forEach(el=>el.tabIndex=0);
root.querySelectorAll('.sb-table-footer .sb-ctx-cell').forEach((el,i)=>el.dataset.adminAction='size:'+['10','20','50'][i]);

}
function close(){const update=modal==='Shelving';sbOverlayClose('#admin-overlay');modal='';if(update)render();}
const field=(label,id,v)=>sbMkField({showTitle:false,value:esc(v)},{label}).replace('<input ',`<input id="${id}" `);
function open(kind){document.querySelectorAll('#admin-overlay:not(.is-open)').forEach(el=>{clearTimeout(el._sbReturnT);el.remove();});modal=kind;let body='',title=kind,actions=[{label:'Close',onClick:'adminAction("Close")'}];
if(kind==='Filter'){
 title=tab?'Filter Events':'Filter Alarms';
 const hint=text=>sbMkTooltip({trigger:'<span class="adm-filter-info" tabindex="0" aria-label="'+esc(text)+'">'+SB_SVG.infoPop+'</span>',text,pos:'bottom',variant:'para'});
 const input=(label,id,value,type='text',placeholder='')=>{
 const picker=type==='date'?sbMkPopover({trigger:sbMkButton({icon:'calendar-event-line',iconSize:'S',size:'mini',attrs:`aria-label="Choose ${label.toLowerCase()}"`}),content:sbMkContextCard('<div data-filter-date="'+id+'">'+sbMkDatepicker({inline:true,value})+'</div>',{cls:'sb-datepicker-popup-card'})}):'';
 let control=sbMkField({showTitle:type==='date'||type==='time',title:type==='time'?sbIcon('time-line','S'):picker,value:esc(value)},{label:type==='time'?'':type==='date'?label.replace(' date',''):label}).replace('<input ',`<input id="${id}" aria-label="${label}" `).replace('placeholder=""',`placeholder="${type==='date'?'yyyy-MM-dd':type==='time'?'HH:MM':placeholder}"`);
 if(type==='time')control=control.replace('<input ','<input inputmode="numeric" maxlength="5" ');
 return control;
 };
 const select=(label,id,value,options)=>{
 const placeholder=id==='filter-origin'?'Select Origin':id==='filter-severity'?'Current Alarm Severity':'Alarm Status';
 return sbMkSelField({value,placeholder:value==='All',options},{label}).replace('Select an option...',placeholder).replace('class="sb-sel-pop"',`class="sb-sel-pop" id="${id}" data-placeholder="${placeholder}"`);
 };
 body= '<div class="sb-field"><div class="sb-field-label">Contains text '+hint('Search across notification origin, type, resource and description.')+'</div>'+sbMkSearch({inputId:'filter-query',placeholder:'Search Text',iconLeft:true}).replace('<input ',`<input aria-label="Contains text" value="${esc(query)}" `)+
 '</div>'+
 '<div class="sb-field-label">Time and Date Range</div><div class="adm-filter-range">'+
 '<div class="adm-stack">'+input('From date','filter-from-date',fromDate,'date')+input('From time','filter-from-time',fromTime,'time')+'</div>'+
 '<div class="adm-stack">'+input('To date','filter-to-date',toDate,'date')+input('To time','filter-to-time',toTime,'time')+'</div></div>'+
 select('Origin','filter-origin',origin,['All','MCD','ESTELLA','PHS'])+
 select('Severity','filter-severity',severity,tab?['All','Info','Minor']:['All','Cleared','Critical','Major','Minor','Warning'])+
 (!tab?select('Status '+hint('Cleared describes the alarm condition; Not closed describes its acknowledgement state.'),'filter-status',status,['All','Cleared','Not closed','Not occurred','Shelved']):'')+
 '<div id="filter-error" role="alert" hidden></div>';
 actions=[{label:'Clear all',onClick:'adminAction("Clear draft")'},{label:'Apply',variant:'primary',onClick:'adminAction("Apply")'}];
}
else if(kind==='Columns')body=columnsAll().map(([label,key])=>sbMkCheckbox({label,checked:!hidden.has(key),managed:true,attrs:`data-column="${key}"`})).join('');
else if(kind.startsWith('detail:')){const r=dataset().find(r=>r.id===kind.split(':')[1]);title='Notification details';body=sbMkPropertyList({items:Object.entries(r).filter(([k])=>!['id','shelved'].includes(k)).map(([label,v])=>({label:label==='text'?'Description':label==='date'?(tab?'Date & time':'Last raised'):label.charAt(0).toUpperCase()+label.slice(1),value:esc(v||'Not occurred')}))});}
else if(kind==='Purge'){body=sbMkNotifBar({type:'warning',align:'left',text:'Remove cleared alarms from this local demo? Events are retained. Reloading restores the reference data.'});actions=[{label:'Cancel',onClick:'adminAction("Close")'},{label:'Purge cleared alarms',critical:true,onClick:'adminAction("Confirm purge")'}];}
else if(kind==='Shelving'){body=sbMkNotifBar({type:'info',align:'left',text:'Shelving is simulated locally. Choose alarms to mark as shelved; no server settings are changed.'})+alarms.map(r=>sbMkCheckbox({label:esc(r.type+' · '+r.resource),checked:r.shelved,managed:true,attrs:`data-shelve="${r.id}"`})).join('');}

else body=sbMkNotifBar({type:'info',align:'left',text:'You are viewing Notifications. This demo contains the records visible in the supplied screenshots.'});
const holder=document.getElementById('adm-modal');holder.innerHTML=sbMkOverlay({id:'admin-overlay',content:sbMkFieldset({cls:'adm-dialog'+(kind==='Filter'?' adm-filter-dialog':''),headerSize:'m',header:{title,slotRight:btn('','Close','close-line')},body:'<div class="adm-stack">'+body+'</div>',actions:{align:kind==='Filter'?'center':'right',buttons:actions}})});sbOverlayOpen('#admin-overlay');}
function columnsAll(){const keep=hidden;hidden=new Set();const result=columns();hidden=keep;return result;}
window.adminPage=n=>{page=n;render();};
window.adminAction=action=>{
if(action==='theme'){toggleTheme();return;}if(action==='Close'){close();return;}
if(action==='Clear draft'){
 document.querySelectorAll('#admin-overlay input').forEach(el=>el.value='');
 document.querySelectorAll('#admin-overlay .sb-sel-pop').forEach(el=>{el.querySelector('.sb-sel-val').textContent=el.dataset.placeholder;el.querySelector('.sb-sel').classList.add('placeholder');el.querySelector('.sb-sel').classList.remove('selected');});
 document.querySelectorAll('#admin-overlay .sb-ctx-cell').forEach(el=>el.classList.remove('selected'));
 document.getElementById('filter-error').hidden=true;return;
}
if(action==='Apply'){
 const val=id=>document.getElementById(id).value;
 const fd=val('filter-from-date'),td=val('filter-to-date'),ft=val('filter-from-time'),tt=val('filter-to-time');
 const validDate=v=>!v||(/^\d{4}-\d{2}-\d{2}$/.test(v)&&!Number.isNaN(Date.parse(v))&&new Date(v).toISOString().slice(0,10)===v);
 const validTime=v=>!v||/^([01]\d|2[0-3]):[0-5]\d$/.test(v);
 const error=!validTime(ft)||!validTime(tt)?'Enter valid times in HH:MM format.':!validDate(fd)||!validDate(td)?'Enter valid dates in yyyy-MM-dd format.':(ft&&!fd)||(tt&&!td)?'Choose a date for each specified time.':fd&&td&&(fd+' '+(ft||'00:00')>td+' '+(tt||'23:59'))?'The end of the range must be after its start.':'';
 if(error){const el=document.getElementById('filter-error');el.innerHTML=sbMkNotifBar({type:'error',text:error});el.hidden=false;return;}
 query=val('filter-query');fromDate=fd;toDate=td;fromTime=ft;toTime=tt;
 const sel=id=>{const el=document.querySelector('#'+id+' .sb-sel');return !el||el.classList.contains('placeholder')?'All':el.querySelector('.sb-sel-val').textContent;};
 severity=sel('filter-severity');origin=sel('filter-origin');status=sel('filter-status');close();page=1;render();return;
}
if(action==='Reset'){query=fromDate=toDate=fromTime=toTime='';severity=origin=status='All';page=1;if(modal)close();render();return;}
if(action==='Confirm purge'){close();alarms=alarms.filter(r=>r.severity!=='Cleared');render();return;}
if(action==='Export'){const rows=matches();const keys=['severity','date','origin','type','resource',...(tab?[]:['status']),'text'];const csv=[keys,...rows.map(r=>keys.map(k=>r[k]||''))].map(r=>r.map(v=>'"'+String(v).replace(/"/g,'""')+'"').join(',')).join('\r\n');const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));a.download=tab?'NMS-Events.csv':'NMS-Alarms.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);return;}
if(action.startsWith('tab:')){tab=+action.split(':')[1];page=1;severity=origin=status='All';hidden.clear();render();return;}
if(action.startsWith('sort:')){const k=action.split(':')[1];asc=k===sort?!asc:true;sort=k;render();return;}
if(action.startsWith('size:')){size=+action.split(':')[1];page=1;render();return;}
open(action);
};
document.addEventListener('sb-date-change',e=>{const box=e.target.closest('[data-filter-date]');if(!box)return;document.getElementById(box.dataset.filterDate).value=e.detail.value;sbPopoverCloseAll();});
document.addEventListener('click',e=>{const b=e.target.closest('[data-admin-action]');if(b)adminAction(b.dataset.adminAction);const c=e.target.closest('[data-column]');if(c){hidden.has(c.dataset.column)?hidden.delete(c.dataset.column):hidden.add(c.dataset.column);close();render();}const s=e.target.closest('[data-shelve]');if(s){const r=alarms.find(r=>r.id===s.dataset.shelve);r.shelved=!r.shelved;}});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){if(modal==='Shelving')setTimeout(render,220);modal='';}if((e.key==='Enter'||e.key===' ')&&e.target.matches('[data-admin-action]:not(button)')){e.preventDefault();adminAction(e.target.dataset.adminAction);}});
})();
