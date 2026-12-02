/* Local NMS screen. DS owns surfaces and controls; this file owns demo data. */
(() => {
'use strict';
const root = document.getElementById('nms');
let section='Terminals';
const escape = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const suffixes = ['52','07','d9','2e','17','93','68','7c','5a','bd'];
const seed = suffixes.map((suffix,i)=>({
 id:i+101, name:'UT-'+(i+101), status:'Online', group:'Group-1',
 mac:'00:09:ce:c0:'+ (i===9?'0b':'0a') +':'+suffix,
 traffic:'172.16.'+(i+101)+'.1', oam:'10.1.16.'+(i+101),
 type:[0,7].includes(i)?'Mobile':[1,9].includes(i)?'Residential':i===5?'Enterprise':'Terminal',
 description:'', sla:'—', qos:'—', rx:'—', tx:'—'
}));
const extraSeed=Array.from({length:5},(_,i)=>({...seed[0],id:111+i,name:'UT-'+(111+i),group:'Group-2',type:'Terminal',mac:'00:09:ce:c1:00:'+String(i+1).padStart(2,'0'),traffic:'172.16.'+(111+i)+'.1',oam:'10.1.16.'+(111+i)}));
let records=[...seed,...extraSeed], groups=['Group-1','Group-2'];
try { const saved=JSON.parse(localStorage.getItem('nms-terminals-v1')); if(saved?.records&&saved?.groups){records=saved.records;groups=saved.groups;
 if(saved.demoRevision!==2){
 if(!groups.includes('Group-2'))groups.push('Group-2');
 extraSeed.forEach(r=>{let id=Math.max(115,...records.map(x=>x.id))+1;const copy={...r};
 if(records.some(x=>x.id===copy.id||x.name===copy.name)){copy.id=id;copy.name='UT-'+id;}
 records.push(copy);});
 localStorage.setItem('nms-terminals-v1',JSON.stringify({records,groups,demoRevision:2}));
 }} } catch(e) {}
// Reference screenshot values are demo configuration, not live telemetry.
records=records.map(r=>{
 const n=Number(r.name.replace(/^UT-/,''));
 if(n<101||n>110||!/^UT-\d+$/.test(r.name))return r;
 return {flCir:n===101?1000000:0,flMir:n===101?500000000:n<=105?250000000:150000000,
 rlCir:0,rlMir:30000000,rtApplication:true,priority:'',ipsec:null,
 flEsNo:[22.8,22.8,22.8,22.8,22.6,22.8,22.7,22.7,22.6,22.9][n-101],
 rlEsNo:[17,16.6,16.6,16.6,17,15.6,16.6,17.6,16.6,18][n-101],
 flModcod:'N/A',flBitrate:'N/A',rlBitrate:'N/A',sessionLength:'N/A',...r};
});
const qosColumns=[['FL CIR','flCir'],['FL MIR','flMir'],['RL CIR','rlCir'],['RL MIR','rlMir'],['RT application','rtApplication'],['Priority','priority'],['IPsec','ipsec']];
const statisticsColumns=[['FL ES/NO','flEsNo'],['RL ES/NO','rlEsNo'],['FL MODCOD','flModcod'],['FL bitrate','flBitrate'],['RL bitrate','rlBitrate'],['Session length','sessionLength']];
const statisticsValue=(r,key)=>r[key]==null?'—':r[key]==='N/A'?'<span class="nms-unavailable">N/A</span>':escape(r[key]);
const rateKeys=new Set(['flCir','flMir','rlCir','rlMir']);
function qosValue(r,key){
 const value=r[key];
 if(value==null)return '—';
 if(rateKeys.has(key))return value===0?'0 bps':(value/1000000)+' Mb/s';
 if(key==='rtApplication')return value?'<span class="nms-rt" role="img" aria-label="Enabled">'+SB_SVG.checkCircle+'</span>':'Disabled';
 return escape(value);
}
let query='', group='All terminals', groupQuery='', tab=0, status='All', sort='name', ascending=true, page=1, pageSize=20;
let hiddenColumns=new Set(), selected=new Set(), errors={}, modal='', detailId=null;
let activeTerminal=null, expandedGroups=new Set(groups);
let groupsOpen=false;
let notice='', noticeType='info';
let viewport=window.innerWidth;
const tabs=['Operation','SLA & QoS','Statistics'];
const button=(label,action,icon='',variant='secondary',size='s',cls='')=>sbMkButton({
 label, icon, iconSize:size==='mini'?'S':'L', variant, size, cls, attrs:' data-action="'+escape(action)+'"'+(!label?' aria-label="'+escape(action.split(':')[0])+'"':'')
});
const clickableTitle=(label,action)=>'<span class="sb-title-s nms-clickable-title" role="button" tabindex="0" data-action="'+escape(action)+'">'+escape(label)+'</span>';
const row=(items,cls='')=>sbMkFlex({items,gap:'s',align:'center',wrap:true,cls});
const badge=r=>sbMkBadgeStatus({label:r.status,mini:true,color:r.status==='Online'?'green':'grey'});
const search=(id,placeholder,value)=>sbMkSearch({inputId:id,placeholder,iconLeft:true})
 .replace('<input ','<input aria-label="'+placeholder+'" value="'+escape(value)+'" ');
const check=(id,checked,mixed=false)=>sbMkCheckbox({managed:true,checked,indeterminate:mixed,attrs:'data-action="select:'+id+'" aria-label="'+(id==='all'?'Select visible terminals':'Select terminal '+id)+'"'});
function persist(){try{localStorage.setItem('nms-terminals-v1',JSON.stringify({records,groups,demoRevision:2}));}catch(e){notice='Browser storage is unavailable. Changes last for this session.';noticeType='warning';}}
const scopedRecords=()=>records.filter(r=>(group==='All terminals'||r.group===group)&&(activeTerminal===null||r.id===activeTerminal));
function matching(){
 return scopedRecords().filter(r=>(status==='All'||r.status===status)&&
 [r.name,r.mac,r.traffic,r.oam,r.group].join(' ').toLowerCase().includes(query.toLowerCase()))
 .sort((a,b)=>((rateKeys.has(sort)||['flEsNo','rlEsNo'].includes(sort))?((a[sort]??-1)-(b[sort]??-1)):String(a[sort]).localeCompare(String(b[sort]),undefined,{numeric:true}))*(ascending?1:-1));
}
const visible=()=>matching().slice((page-1)*pageSize,page*pageSize);
function props(r){return sbMkPropertyList({items:[
 {label:'Status',value:badge(r)},{label:'Type',value:escape(r.type)},
 ...[['MAC address',r.mac],['Group',r.group],['Traffic IP',r.traffic],['OAM IP',r.oam],['Description',r.description||'—']].map(([label,value])=>({label,value:escape(value)})),
 ...qosColumns.map(([label,key])=>({label,value:qosValue(r,key)})),
 ...statisticsColumns.map(([label,key])=>({label,value:statisticsValue(r,key)}))
]});}
function context(items,trigger){return sbMkPopover({trigger,placement:'bottom-end',content:sbMkContextCard(items.map(([label,action,icon])=>
 sbMkContextCell({label:escape(label),iconLeft:icon,mode:'action',clickable:false})
 .replace('<div ','<div role="button" tabindex="0" data-action="'+escape(action)+'" ')).join(''))});}
function more(r){return context([['Edit terminal','edit:'+r.id,'pencil-line'],['View details','detail:'+r.id,'arrow-right-s-line'],['Copy MAC address','copy:'+r.id,'file-copy-line']],
 button('','Terminal actions:'+r.id,'more-2-line'));}
function groupNav(withHeading=true){
 const needle=groupQuery.trim().toLowerCase();
 const action=value=>escape('nmsAction('+JSON.stringify(value)+')');
 const range=items=>({value:items.filter(r=>r.status==='Online').length,max:items.length});
 const branches=groups.map(g=>{
 const members=records.filter(r=>r.group===g);
 const children=members.filter(r=>g.toLowerCase().includes(needle)||r.name.toLowerCase().includes(needle)).map(r=>({
 role:'item',label:escape(r.name),status:r.status==='Online'?'online':'offline',selected:activeTerminal===r.id,
 onClick:action('terminal:'+r.id)
 }));
 return {role:'group',label:escape(g),counter:range(members),selected:group===g&&activeTerminal===null,
 expanded:!!needle||expandedGroups.has(g),children,name:g};
 }).filter(g=>!needle||g.name.toLowerCase().includes(needle)||g.children.length);
 const filtered=[{label:'All terminals',icon:'folder-open-line',counter:range(records),selected:group==='All terminals'&&activeTerminal===null,onClick:action('group:All terminals')},...branches];
 let branchIndex=0;
 return sbMkSideNav({variant:'bar',
 header:sbMkHeaderM({title:'Groups',divider:false,slotRight:button('','Add group','add-line')+button('','Close groups','side-bar-line','secondary','mini','nms-groups-close')}),
 toolBar:search(withHeading?'group-search':'mobile-group-search','Filter groups',groupQuery),
 tree:filtered,
 footer:branches.length?'':'<p class="sb-body-m">No matching groups.</p>'
 }).replace(/onclick="sbSideNavRow\(this, true, false\)"/g,()=> 'onclick="'+action('branch:'+branches[branchIndex++].name)+'"');
}
const adminSections=['Notifications','SLA Profiles & Templates','Accounts','Backups','Settings'];
function navbar(login=false){
 return sbMkNavBar({floating:true,
 button:login?'':button('','Navigation','menu-line','secondary','l','nms-menu'),
 logo:'<img class="nms-logo" src="../../products-names/Logo Only=False, One String=True, Label=True, Name=Spacebridge.svg" alt="Spacebridge">',logoCompact:'<span class="sb-brand nms-brand">NMS</span>',
 logoTitle:'<span class="sb-caption nms-product-caption">| NMS</span>',
 tabs:login?[]:['Monitoring','HUB Equipment','Frequency Plan','Terminals','Admin'].map(label=>({label,selected:label===section||(label==='Admin'&&adminSections.includes(section)),disabled:!['Terminals','Admin'].includes(label),...(label==='Admin'?{hasChevron:true,menuItems:adminSections.map(name=>({label:name,selected:section===(name==='Notifications'?'Admin':name)}))}:{})})),
 rightSlot:[...(login?[]:[button('','Notifications','notification-3-line','secondary','l')]),
 sbMkButton({icon:document.documentElement.dataset.theme==='dark'?'moon-fill':'sun-line',attrs:' id="themeBtn" data-action="theme" aria-label="Switch theme"'}),
 ...(login?[button('Classic Design','Classic Design','','secondary','l')]:[]),
 ...(login?[]:[context([['About','About'],['Classic Design','Classic Design'],['Log out','Log out']],sbMkAvatar({initials:'G',attrs:'role="button" tabindex="0" aria-label="User menu"'}))])]
 });
}
function title(){
 const actions=context([['Add terminal','Add terminal','add-line'],['Add group','Add group','folder-line']],
 button('','Page actions','more-2-line','primary','s','nms-more'));
 return sbMkHeaderL({title:'<span class="nms-heading-text" title="User Terminals">User Terminals</span><span class="sb-body-s nms-count">'+scopedRecords().filter(r=>r.status==='Online').length+' online / '+scopedRecords().length+' total</span>',
 slotLeft:button('','Groups','folder-line','secondary','s','nms-groups-trigger'),
 slotRight:button('','Search terminals','search-line','secondary','mini','nms-search-trigger')+'<div class="nms-header-search">'+search('terminal-search','Search terminals',query)+'</div>'+
 button('Add terminal','Add terminal','add-line','primary','s','nms-header-action')+
 button('Add group','Add group','folder-line','secondary','s','nms-header-action')+actions
 });
}
function subnav(){
 let index=0;
 const segments=sbMkSegmentMenu(tabs,{selectedIndex:tab}).replace(/onclick="sbSelectSegmentItem\(this\)"/g,()=> 'data-action="tab:'+(index++)+'"');
 return sbMkSubNav({left:segments,right:row([
 button(status==='All'?'Filter':'Filter · '+status,'Filter','filter-line')
 ],'nms-sub-actions')});
}
function table(){
 const items=visible(), all=items.length>0&&items.every(r=>selected.has(r.id)),some=items.some(r=>selected.has(r.id));
 const columns=[{title:check('all',all,some&&!all),width:40,key:''},{title:tab!==0?'Name':'Name & type',flex:145,key:'name'},
 {title:'Status',width:90,key:'status'}];
 if(tab===0){
 columns.push({title:'MAC address',flex:155,key:'mac'},{title:'Group',flex:110,key:'group'});
 if(viewport>=1000)columns.push({title:'Traffic IP',flex:130,key:'traffic'},{title:'OAM IP',flex:125,key:'oam'});
 if(viewport>=1280)columns.push({title:'Description',flex:100,key:'description'});
 }else if(tab===1)columns.push(...qosColumns.map(([title,key])=>({title,key,flex:key==='rtApplication'?125:85})));
 else columns.push(...statisticsColumns.map(([title,key])=>({title,key,flex:key==='sessionLength'?145:110})));
 for(let i=columns.length-1;i>=0;i--)if(hiddenColumns.has(columns[i].key))columns.splice(i,1);
 columns.push({title:button('','Columns','settings-3-line').replace('aria-label="Columns"','aria-label="Table settings"'),width:48,key:''});
 let h=0;
 return sbMkTableFull({selectable:false,columns:columns.map(c=>({...c,type:'html',sort:c.key===sort?(ascending?'asc':'desc'):undefined})),rows:items.map(r=>columns.map((c,i)=>{
 if(i===0)return check(String(r.id),selected.has(r.id));
 if(i===columns.length-1)return more(r);
 if(c.key==='name')return '<div class="nms-name">'+clickableTitle(r.name,'detail:'+r.id)+(tab!==0?'':'<span class="sb-sub">'+escape(r.type)+'</span>')+'</div>';
 if(c.key==='status')return badge(r);
 if(tab===2)return '<span class="sb-title-s">'+statisticsValue(r,c.key)+'</span>';
 if(tab===1)return '<span class="sb-title-s nms-qos-value">'+qosValue(r,c.key)+'</span>';
 if(c.key==='group')return clickableTitle(r.group,'group:'+r.group);
 return '<span class="sb-title-s">'+escape(r[c.key]||'—')+'</span>';
 }))}).replace(/onclick="sbTableSort\(this\)"/g,()=>{
 const c=columns[h++];return c.key?'data-action="sort:'+c.key+'" tabindex="0" aria-label="Sort by '+c.title+'"':'';
 });
}
function mobileList(){
 const items=visible(),all=items.length>0&&items.every(r=>selected.has(r.id));
 return '<div class="nms-mobile-list'+(tab!==0?' nms-qos-list':'')+'">'+row([check('all',all,items.some(r=>selected.has(r.id))&&!all),'<span class="sb-field-label">Select visible terminals</span>'])+
 items.map(r=>'<article class="nms-record" aria-label="'+escape(r.name)+'">'+
 row([check(String(r.id),selected.has(r.id)),clickableTitle(r.name,'detail:'+r.id),'<span class="sb-sub">'+escape(r.type)+'</span>',badge(r),more(r)],'nms-record-head')+
 (tab===0?sbMkPropertyList({items:[{label:'MAC address',value:escape(r.mac)},{label:'Group',value:escape(r.group)},
 {label:'Traffic IP',value:escape(r.traffic)},{label:'OAM IP',value:escape(r.oam)}]}):
 sbMkPropertyList({items:tab===1?qosColumns.map(([label,key])=>({label,value:qosValue(r,key)})):statisticsColumns.map(([label,key])=>({label,value:statisticsValue(r,key)}))}))+'</article>').join('')+'</div>';
}
function footer(){
 const total=matching().length,pages=Math.max(1,Math.ceil(total/pageSize));
 return sbMkTableFooter({left:'<span class="sb-body-m">'+(total?((page-1)*pageSize+1):'0')+' of '+total+'</span>',
 center:selected.size?row(['<span class="sb-body-s">'+selected.size+' selected</span>',button('Clear','Clear selection','','text')]):'',
 right:row([sbMkPagination({currentPage:page,totalPages:pages,onPage:"nmsPage({N})"}),
 sbMkSel({value:String(pageSize),options:['10','20','50']}).replace(/class="sb-ctx-cell(?=[ "])/g,(m)=>m)])});
}
function content(){
 const list=matching();page=Math.min(page,Math.max(1,Math.ceil(list.length/pageSize)));
 return (notice?sbMkNotifBar({type:noticeType,align:'left',text:escape(notice)}):'')+
 (list.length?(viewport<=600?mobileList():'<div class="nms-table'+(tab!==0?' nms-qos-table':'')+'">'+table()+'</div>'):
 '<div class="nms-empty"><p class="sb-title-l">No matching terminals</p><p class="sb-body-m">Try another search or reset the filters.</p>'+button('Reset filters','Reset filters')+'</div>');
}
function field(label,id,value=''){
 return sbMkField({showTitle:false,value:escape(value),critical:!!errors[id]},{label,subscription:errors[id]})
 .replace('<input ','<input id="'+id+'" aria-label="'+label+'" aria-invalid="'+!!errors[id]+'" ');
}
function close(){const searchClosed=modal==='Search terminals';sbOverlayClose('#nms-overlay');modal='';errors={};if(searchClosed||viewport!==innerWidth){viewport=innerWidth;render();}}
function open(kind,id){
 groupsOpen=false;syncDrawers();
 if(modal)close();
 modal=kind;detailId=id||null;errors={};
 const holder=document.getElementById('nms-modal');
 holder.innerHTML=sbMkOverlay({id:'nms-overlay',content:modalBody(),cls:'nms-overlay'+(kind==='Navigation'?' nms-navigation-overlay':kind==='Search terminals'?' sb-nav-bar-search-overlay':''),placement:kind==='Search terminals'?'top':'center'});
 sbOverlayOpen('#nms-overlay');
 // Overlay portals synchronously; explicitly animate the first mounted frame.
 if(kind==='Navigation'&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
  document.querySelector('#nms-overlay > .sb-overlay-content').animate(
   [{transform:'translateX(calc(-100% - 16px))'},{transform:'translateX(0)'}],
   {duration:200,easing:'cubic-bezier(.2,0,0,1)'});
 }
}
function modalBody(){
 if(modal==='Navigation')return navigationDrawer();
 if(modal==='Search terminals')return search('compact-terminal-search','Search terminals',query)+button('','Close','close-line','secondary','s');
 if(modal==='Unsaved changes')return sbMkDialogue({type:'confirm',title:'Unsaved changes',message:'Leave this page and discard your changes?',buttons:[{label:'Stay',onClick:"nmsAction('Close')"},{label:'Leave without saving',critical:true,onClick:"nmsAction('editorDiscard')"}]});
 let body='',heading=modal,save='',form=false;
 if(modal==='detail'){
 const r=records.find(x=>x.id===detailId);heading=r.name;body=button('Edit terminal','edit:'+r.id,'pencil-line')+props(r);save='';
 }else if(modal==='Add terminal'){form=true;body=field('Terminal name','name')+field('MAC address','mac')+field('Traffic IP','traffic')+field('OAM IP','oam')+
 sbMkSelField({value:escape(groups[0]||'Ungrouped'),options:groups.map(escape)},{label:'Group'});save='Create terminal';
 }else if(modal==='Add group'){form=true;body=field('Group name','name');save='Create group';
 }else if(modal==='Filter'){body='<span class="sb-field-label">Status</span>'+row(['All','Online','Offline'].map(s=>button(s,'status:'+s,'',status===s?'primary':'secondary')));save='';
 }else if(modal==='Columns'){body=sbMkNotifBar({type:'info',align:'left',text:'Choose optional table columns. Narrow screens show the essential columns; terminal details always contain all properties.'})+
 (tab===1?qosColumns:tab===2?statisticsColumns:[['MAC address','mac'],['Group','group'],['Traffic IP','traffic'],['OAM IP','oam'],['Description','description']]).map(([label,key])=>
 sbMkCheckbox({label,checked:!hiddenColumns.has(key),managed:true,attrs:'data-action="column:'+key+'"'})).join('');
 }else body=sbMkNotifBar({type:'info',align:'left',text:modal==='Notifications'?'No notifications. This is a local demo without a server connection.':'Local NMS prototype built from Spacebridge DS components. Changes are stored in this browser.'});
 return sbMkFieldset({cls:'nms-dialog',headerSize:'m',header:{title:heading,slotRight:button('','Close','close-line')},
 body:'<div class="nms-stack'+(form?' nms-form':'')+'">'+body+'</div>',actions:{align:'right',buttons:[
 {label:save?'Cancel':'Close',onClick:"nmsAction('Close')"},...(save?[{label:save,variant:'primary',onClick:"nmsAction('Save')"}]:[])
 ]}});
}
// Non-modal editor: draft is independent of stored records and survives tab changes.
let editor=null, pendingEditorExit=null, listScroll=0;
const editTabs=['Networking','SLA','QoS Rules','IPSec','Misc'];
const slaKeys=['flCir','flMir','rlCir','rlMir','constantRate'];
const editorDirty=()=>!!editor&&JSON.stringify(editor.draft)!==editor.original;
function startEditor(id){
 const record=records.find(r=>r.id===id);if(!record)return;
 listScroll=document.querySelector('.nms-scroll')?.scrollTop||0;
 if(modal)close();
 const draft=structuredClone({forwardLink:'S2X-1430250000',mode:'Router',dnsCache:false,
 trafficMask:'24',oamMask:'32',dhcp:false,gateway:'',rangeStart:'',rangeEnd:'',dns:'',natRules:record.id===101?[{enabled:true,external:'192.168.1.30/28',port:'Any',lan:'192.168.1.31/29',mapPort:'1'},{enabled:false,external:'192.168.2.30/30',port:'2',lan:'192.168.2.31/31',mapPort:'3'}]:[],staticRoutes:[],qosRules:[],overwriteQos:true,constantRate:0,ipsecServer:'192.168.88.1',ipsecPort:'500',ipsecAddress:'10.99.0.1',ipsecListenPort:'500',maxTxPower:'0',coordinates:record.id===101?'45.46, -73.715':'',...record});
 editor={id,draft,original:JSON.stringify(draft),tab:0,view:'one-line',units:'Mb/s',errors:{},macUnlocked:false};
 history.pushState({nmsEditor:id},'');render();
 document.querySelector('.nms-editor .sb-header-l-title')?.setAttribute('tabindex','-1');
 document.querySelector('.nms-editor .sb-header-l-title')?.setAttribute('role','heading');
 document.querySelector('.nms-editor .sb-header-l-title')?.setAttribute('aria-level','1');
 document.querySelector('.nms-editor .sb-header-l-title')?.focus({preventScroll:true});
}
function finishEditor(next){
 if(modal)close();editor=null;pendingEditorExit=null;
 history.replaceState({nmsList:true},'');render();
 document.querySelector('.nms-scroll').scrollTop=listScroll;
 if(next)act(next);
}
function requestEditorExit(next=''){
 if(!editorDirty()){finishEditor(next);return;}
 pendingEditorExit=next;if(modal)close();open('Unsaved changes');
}
function editField(label,key,opts={}){
 const value=opts.value??editor.draft[key]??'';
 const error=editor.errors[key];
 return sbMkField({showTitle:!!(opts.unit||opts.title),title:opts.title||opts.unit||'',value:escape(value),disabled:!!opts.disabled,critical:!!error},
 {twoRow:!!opts.twoRow,label:escape(label)+(opts.required?' *':''),subscription:error||opts.help||''})
 .replace('<input ','<input '+(opts.disabled?'disabled ':'')+'id="edit-'+key+'" data-edit="'+key+'" aria-label="'+escape(label)+'" aria-invalid="'+!!error+'"'+(opts.required?' aria-required="true"':'')+(opts.number?' inputmode="decimal"':'')+' ');
}
function editSelect(label,key,options,disabled=false,twoRow=false){
 return '<div data-edit-select="'+key+'">'+sbMkSelField({disabled,value:escape(editor.draft[key]||''),placeholder:!editor.draft[key],options:options.map(escape),critical:!!editor.errors[key]},
 {label:escape(label),twoRow,subscription:editor.errors[key]||''})+'</div>';
}
function editToggle(label,key,disabled=false){return sbMkToggle({label,disabled,on:!!editor.draft[key],inputAttrs:'data-edit-toggle="'+key+'"'});}
const editGrid=items=>sbMkGrid({min:'240px',gap:'m',items});
const editSection=(title,content,slotRight='')=>{
 const section=sbMkFieldsetSection({title,content}).replace('<div ', '<div data-motion-section="'+escape(title)+'" ');
 if(title==='Configuration')return section.replace(sbMkSectionHeader({slotLeft:'<span class="sb-caption">'+title+'</span>'}),sbMkHeaderM({title,divider:false}));
 return slotRight?section.replace(sbMkSectionHeader({slotLeft:'<span class="sb-caption">'+title+'</span>'}),sbMkSectionHeader({slotLeft:'<span class="sb-caption">'+title+'</span>',slotRight})):section;
};
const ruleFields={qosRules:[['Priority queue','queue'],['Description','description'],['DSCP value (decimal)','dscp'],['Source IP address','source'],['Source port','sourcePort'],['Destination IP address','destination'],['Destination port','destinationPort']],natRules:[['NAT (external) IP address','external'],['NAT port','port'],['MAP (LAN) IP address','lan'],['MAP port','mapPort']],staticRoutes:[['Destination','destination'],['Next hop IP address','nextHop'],['Metric','metric'],['Port interface','interface']]};
const validIPv4=v=>typeof v==='string'&&/^\d{1,3}(\.\d{1,3}){3}$/.test(v)&&v.split('.').every(n=>Number(n)<=255);
const validCIDR=v=>{const [ip,mask,...rest]=String(v).split('/');return !rest.length&&validIPv4(ip)&&(mask===undefined||(/^\d+$/.test(mask)&&Number(mask)<=32));};
function ruleErrors(kind,r){
 const e={};
 if(kind==='qosRules'){
 if(!r.queue.trim())e.queue='Enter a priority queue.';
 if(!/^\d+$/.test(r.dscp)||Number(r.dscp)>63)e.dscp='Enter a DSCP value from 0 to 63.';
 for(const key of ['source','destination'])if(!/^any$/i.test(r[key])&&!validCIDR(r[key]))e[key]='Enter Any or a valid IPv4 address/mask.';
 for(const key of ['sourcePort','destinationPort'])if(!/^any$/i.test(r[key])&&(!/^\d+$/.test(r[key])||Number(r[key])<1||Number(r[key])>65535))e[key]='Enter Any or a port from 1 to 65535.';
 }else if(kind==='natRules'){
 for(const key of ['external','lan'])if(!validCIDR(r[key]))e[key]='Enter an IPv4 address with an optional mask (0–32).';
 for(const key of ['port','mapPort'])if(!/^any$/i.test(r[key])&&(!/^\d+$/.test(r[key])||Number(r[key])<1||Number(r[key])>65535))e[key]='Enter Any or a port from 1 to 65535.';
 }else{
 if(!validCIDR(r.destination))e.destination='Enter an IPv4 destination with an optional mask (0–32).';
 if(!validIPv4(r.nextHop))e.nextHop='Enter a valid IPv4 address.';
 if(!/^\d+$/.test(r.metric))e.metric='Enter a non-negative integer.';
 if(!r.interface.trim())e.interface='Enter a port interface.';
 }return e;
}
function rulesSection(kind){
 const nat=kind==='natRules',qos=kind==='qosRules', title=qos?'Traffic prioritization':nat?'NAT rules':'Static routes', label=qos?'QoS rule':nat?'NAT rule':'static route', rules=editor.draft[kind];
 const toggle=(r,i,key,label)=>sbMkToggle({on:!!r[key],inputAttrs:'data-rule-kind="'+kind+'" data-rule-index="'+i+'" data-rule-toggle="'+key+'" aria-label="'+label+' '+(i+1)+'"'});
 const columns=[...(!qos?[{title:'Enabled',width:110}]:[]),...(!nat&&!qos?[{title:'IPsec enabled',width:160}]:[]),...ruleFields[kind].map(([title])=>({title,flex:qos?180:title.includes('address')?230:130})),{title:'',width:88}].map(c=>({...c,type:'html'}));
 const table=sbMkTableFull({selectable:false,columns,rows:rules.map((r,i)=>[...(!qos?[toggle(r,i,'enabled','Enabled')]:[]),...(!nat&&!qos?[toggle(r,i,'ipsec','IPsec enabled')]:[]),...ruleFields[kind].map(([,key])=>escape(r[key]||'—')),row([button('','ruleEdit:'+kind+':'+i,'pencil-line'),sbMkButton({icon:'delete-bin-line',variant:'secondary',critical:true,size:'s',attrs:'aria-label="Delete rule" data-action="ruleRemove:'+kind+':'+i+'"'})])])});
 let form='';
 if(editor.ruleEdit?.kind===kind){
 const i=editor.ruleEdit.index,r=rules[i],errors=editor.ruleErrors||{};
 form=editGrid(ruleFields[kind].map(([label,key])=>sbMkField({showTitle:false,value:escape(r[key]),critical:!!errors[key]},{label:escape(label)+(key==='description'?'':' *'),subscription:errors[key]||''}).replace('<input ','<input id="rule-'+key+'" data-rule-kind="'+kind+'" data-rule-index="'+i+'" data-rule-field="'+key+'" aria-label="'+escape(label)+'" aria-invalid="'+!!errors[key]+'" ')))+button('Done','ruleDone');
 }
 return editSection(title,'<div class="nms-rule-table" data-rules="'+kind+'">'+table+'</div>'+(!rules.length?'<p class="sb-sub">No '+(qos?'QoS rules':title.toLowerCase())+'.</p>':'')+form,button('Add '+label,'ruleAdd:'+kind,'add-line','secondary','mini','nms-rule-add'));
}

// Group capacities are reference demo values; no backend allocation is implied.
function groupSla(){return {flCir:10000000,flMir:600000000,rlCir:10000000,rlMir:200000000};}
function slaBody(){
 const d=editor.draft,disabled=!d.overwriteQos;
 const rate=(label,key)=>editField(label,key,{required:true,number:true,disabled,unit:editor.units,value:d[key]==null?'':Number.isFinite(Number(d[key]))?Number(d[key])/(editor.units==='Mb/s'?1000000:1):d[key]});
 const links=sbMkGrid({cls:'nms-sla-sections',min:'300px',gap:'m',items:[editSection('Forward link',sbMkGrid({cls:'nms-sla-fields',gap:'m',items:[rate('CIR','flCir'),rate('MIR','flMir'),editField('Terminal priority','priority',{disabled})]})),editSection('Return link',sbMkGrid({cls:'nms-sla-fields',gap:'m',items:[rate('CIR','rlCir'),rate('Constant rate','constantRate'),rate('MIR','rlMir'),'<div class="nms-control-toggle">'+editToggle('RT application','rtApplication',disabled)+'</div>']}))]});
 const capacity=groupSla(),members=records.filter(r=>r.group===d.group&&r.id!==editor.id).concat(d);
 const totals=sbMkGrid({cls:'nms-sla-sections',min:'280px',gap:'m',items:['fl','rl'].map(link=>editSection('Group '+link.toUpperCase()+' SLA',sbMkPropertyList({items:['Cir','Mir'].map(part=>{const key=link+part,known=members.filter(r=>Number.isFinite(Number(r[key]))&&r[key]!=null),sum=known.reduce((a,r)=>a+Number(r[key]),0),scale=editor.units==='Mb/s'?1000000:1;return {label:part.toUpperCase(),value:'<span'+(sum>capacity[key]?' class="nms-over-capacity"':'')+'>'+sum/scale+' of '+capacity[key]/scale+' '+editor.units+' total'+(known.length<members.length?' (partial)':'')+'</span>'};})})))});
 const templates=editor.showTemplates?editSection('Use a template',sbMkNotifBar({type:'info',align:'left',text:'Demo profiles from existing terminals. Applying a profile changes this draft only.'})+row(records.filter(r=>r.flMir!=null).slice(0,3).map(r=>button(r.name+' profile','slaTemplate:'+r.id)))):'';
 return editSection('QoS profile',editToggle('Overwrite group QoS profile','overwriteQos')+(!d.overwriteQos?sbMkNotifBar({type:'info',align:'left',text:'Terminal overrides are disabled. Group profile values are managed outside this demo; saved terminal values are retained.'}):''),button('Use a template','slaTemplates','search-line','secondary','mini','nms-rule-add'))+templates+links+totals+sbMkNotifBar({type:'info',align:'left',text:'Group totals include this draft. Capacity limits are demo values from the reference.'});
}
function editorBody(){
 const d=editor.draft;
 const configuration=editSection('Configuration',editGrid([
 editField('Name','name',{required:true}),editSelect('Group *','group',groups),editSelect('Forward link *','forwardLink',['S2X-1430250000'])
 ]));
 let i=0;
 const nav=sbMkSubNav({left:sbMkSegmentMenu(editTabs,{selectedIndex:editor.tab}).replace(/onclick="sbSelectSegmentItem\(this\)"/g,()=> 'data-action="editTab:'+(i++)+'"')});
 let body='';
 if(editor.tab===0){
 const address=(label,key,mask)=>sbMkGrid({cls:'nms-address-fields',items:[editField(label,key,{required:true}),editField('Mask',mask,{required:true,number:true})]});
 const macAction=(action,icon,label,critical=false)=>sbMkButton({icon,variant:'secondary',size:'s',critical,attrs:'data-action="'+action+'" aria-label="'+label+'"'});
 const macButtons=editor.macUnlocked?macAction('confirmMac','check-line','Confirm MAC address')+macAction('cancelMac','close-line','Cancel MAC address changes',true):macAction('editMac','pencil-line','Edit MAC address');
 const macField=editField('MAC address','mac',{required:true,disabled:!editor.macUnlocked,title:macButtons});
 body=editSection('Network',sbMkGrid({cls:'nms-network-controls',gap:'m',items:[
 editSelect('Mode','mode',['Router','Bridge']),
 '<div class="nms-control-toggle">'+editToggle('DNS cache','dnsCache')+'</div>'
 ]})+sbMkFlex({cls:'nms-network-identifiers',gap:'m',wrap:true,align:'start',items:[
 '<div class="nms-mac-field nms-network-mac">'+macField+'</div>',
 sbMkGrid({cls:'nms-network-addresses',gap:'m',items:[
 address('Data port IP address','traffic','trafficMask'),address('OAM IP address','oam','oamMask')]})]}))+
 editSection('DHCP',editToggle('Enable DHCP server','dhcp')+editGrid([
 editField('Default gateway','gateway',{required:d.dhcp,disabled:!d.dhcp}),
 editField('Start range IP address','rangeStart',{required:d.dhcp,disabled:!d.dhcp}),
 editField('End range IP address','rangeEnd',{required:d.dhcp,disabled:!d.dhcp}),
 editField('DNS IP address','dns',{required:d.dhcp,disabled:!d.dhcp})]))+
 rulesSection('natRules')+rulesSection('staticRoutes');
 }else if(editor.tab===1){body=slaBody();
 }else if(editor.tab===2){body=rulesSection('qosRules');
 }else if(editor.tab===3){
 body=editSection('IPSec options',editGrid([
 editField('IPSec server IP address','ipsecServer',{required:true,disabled:!d.ipsec}),
 editField('IPSec server port','ipsecPort',{required:true,number:true,disabled:!d.ipsec}),
 editField('UT IPSec IP address','ipsecAddress',{required:true,disabled:!d.ipsec}),
 editField('UT IPSec listen port','ipsecListenPort',{required:true,number:true,disabled:!d.ipsec})]),editToggle('Enable IPSec','ipsec'));
 }else body=editSection('Misc',editGrid([
 editField('Max TX power','maxTxPower',{required:true,number:true,unit:'dBm'}),
 editSelect('Type','type',[...new Set(['Business','Mobile','Residential','Enterprise','Terminal',d.type])]),
 editField('Coordinates','coordinates',{help:'Latitude, longitude'})])+
 sbMkTextareaField({value:escape(d.description||'')},{label:'Description'}).replace('<textarea ','<textarea id="edit-description" data-edit="description" aria-label="Description" '));
 return '<div class="nms-stack">'+configuration+'<div class="nms-edit-tabs">'+nav+'</div>'+body+'</div>';
}
function editorView(){
 const original=records.find(r=>r.id===editor.id);
 const units=editor.tab===1?'<div data-edit-units>'+sbMkSel({value:editor.units,options:['bps','Mb/s']})+'</div>':'';
 const viewButton=sbMkButton({label:editor.view==='two-line'?'One Line View':'Two Line View',variant:'secondary',size:'mini',cls:'nms-view-button',attrs:'data-action="editorView" aria-label="Toggle Two Line View" aria-pressed="'+(editor.view==='two-line')+'"'});
 return sbMkFieldset({cls:'nms-editor',view:editor.view,header:{slotLeft:button('','editorBack','arrow-left-s-line').replace('aria-label="editorBack"','aria-label="Back to terminals"'),
 title:'<span>Edit user terminal</span><span class="sb-body-s nms-count">'+escape(original.name)+'</span>',slotRight:viewButton+units},
 body:(editor.errors.storage?sbMkNotifBar({type:'error',text:editor.errors.storage}):'')+editorBody(),actions:{align:'right',buttons:[{label:'Cancel',onClick:"nmsAction('editorBack')"},{label:'Save',variant:'primary',onClick:"nmsAction('editorSave')"}]}});
}
let editorMotion=0;
function focusEditorField(selector){
 const field=document.querySelector(selector),body=document.querySelector('.nms-editor>.sb-fieldset-body');
 if(!field||!body)return;
 field.focus({preventScroll:true});
 const r=field.getBoundingClientRect(),v=body.getBoundingClientRect();
 const offset=r.bottom>v.bottom-16?r.bottom-v.bottom+16:r.top<v.top+16?r.top-v.top-16:0;
 if(offset)body.scrollTo({top:body.scrollTop+offset,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
}
// Capture before mutation: departing content must survive until its exit finishes.
function captureMotion(scope,selector,key){
 return new Map(Array.from(scope?.querySelectorAll(selector)||[]).filter(el=>!el.closest('[data-motion-ghost]')).map(el=>[key(el),{
  node:(()=>{const clone=el.cloneNode(true);clone.querySelectorAll('[data-motion-ghost]').forEach(e=>e.remove());return clone;})(),html:(()=>{const clone=el.cloneNode(true);clone.querySelectorAll('[data-motion-ghost]').forEach(e=>e.remove());return clone.innerHTML;})(),height:el.getBoundingClientRect().height,
  index:Array.from(el.parentElement.children).indexOf(el),
  parentPath:(()=>{const path=[];let n=el.parentElement;while(n&&n!==scope){path.unshift(Array.from(n.parentElement.children).indexOf(n));n=n.parentElement;}return path;})(),
  gap:getComputedStyle(el.parentElement).rowGap==='normal'?'0px':getComputedStyle(el.parentElement).rowGap
 }]));
}
function transitionContent(scope,selector,key,before){
 if(!scope||matchMedia('(prefers-reduced-motion: reduce)').matches)return [];
 const motions=[],options={duration:240,easing:'cubic-bezier(.2,0,0,1)'};
 const current=new Map(Array.from(scope.querySelectorAll(selector)).map(el=>[key(el),el]));
 const play=(el,frames,done)=>{const animation=el.animate(frames,options);motions.push(animation.finished.catch(()=>{}).then(done||(()=>{})));};
 const ghost=node=>{node.inert=true;node.setAttribute('aria-hidden','true');node.dataset.motionGhost='';
  [node,...node.querySelectorAll('*')].forEach(e=>{for(const attr of Array.from(e.attributes))if(attr.name==='id'||attr.name.startsWith('data-')||attr.name.startsWith('on'))e.removeAttribute(attr.name);});node.dataset.motionGhost='';return node;};
 before.forEach((old,id)=>{
  if(current.has(id))return;
  // Removed sections keep their place (and gap) while collapsing.
  const parent=old.parentPath.reduce((node,index)=>node?.children[index],scope);if(!parent)return;
  const el=ghost(old.node);parent.insertBefore(el,parent.children[old.index]||null);el.style.overflow='clip';
  play(el,[{height:old.height+'px',opacity:1},{height:'0px',opacity:0,marginBottom:'-'+old.gap}],()=>el.remove());
 });
 current.forEach((el,id)=>{
  if(el.parentElement.closest(selector))return;
  const old=before.get(id),height=el.getBoundingClientRect().height;
  if(old&&old.html===el.innerHTML)return;
  if(!old){const gap=getComputedStyle(el.parentElement).rowGap;el.style.overflow='clip';play(el,[{height:'0px',opacity:0,marginBottom:gap==='normal'?'0px':'-'+gap},{height:height+'px',opacity:1,marginBottom:'0px'}],()=>el.style.removeProperty('overflow'));return;}
  // Crossfade only changed content, with an inert snapshot above it. No blank frame.
  const overlay=ghost(old.node);Object.assign(overlay.style,{position:'absolute',inset:'0',width:'100%',height:old.height+'px',margin:'0',pointerEvents:'none',zIndex:'1'});
  const previousPosition=el.style.position;el.style.position='relative';el.append(overlay);
  play(overlay,[{opacity:1},{opacity:0}],()=>{overlay.remove();el.style.position=previousPosition;});
  if(Math.abs(old.height-height)>1){el.style.overflow='clip';play(el,[{height:old.height+'px'},{height:height+'px'}],()=>el.style.removeProperty('overflow'));}
 });
 return motions;
}
function refreshEditor({focus,animate=true}={}){
 const body=document.querySelector('.nms-editor>.sb-fieldset-body'),top=body?.scrollTop||0;
 const key=el=>el.dataset.motionSection;
 const before=captureMotion(body,'[data-motion-section]',key);
 const active=document.activeElement,focusId=active?.id,selection=active?.selectionStart;
 const action=active?.dataset.action;
 const generation=++editorMotion;
 render();const target=document.querySelector('.nms-editor>.sb-fieldset-body');if(!target)return;
 const motions=animate?transitionContent(target,'[data-motion-section]',key,before):[];
 target.scrollTop=top;
 if(!focus){const el=focusId?document.getElementById(focusId):action?Array.from(target.querySelectorAll('[data-action]')).find(el=>el.dataset.action===action):null;
  if(el){el.focus({preventScroll:true});if(selection!=null&&el.setSelectionRange)el.setSelectionRange(selection,selection);}}
 Promise.all(motions).then(()=>{if(generation===editorMotion&&focus)focusEditorField(focus);});
}
function macError(value){
 if(!/^([0-9a-f]{2}:){5}[0-9a-f]{2}$/i.test(value))return 'Enter six hexadecimal pairs.';
 if(records.some(r=>r.id!==editor.id&&r.mac.toLowerCase()===value.toLowerCase()))return 'This MAC address is already used.';
 return '';
}
function saveEditor(){
 const d=editor.draft, e={};
 for(const kind of ['natRules','staticRoutes','qosRules'])for(let index=0;index<d[kind].length;index++){
 const errors=ruleErrors(kind,d[kind][index]);if(Object.keys(errors).length){editor.tab=kind==='qosRules'?2:0;editor.ruleEdit={kind,index};editor.ruleErrors=errors;refreshEditor({focus:'#rule-'+Object.keys(errors)[0]});return;}
 }
 const ip=v=>typeof v==='string'&&/^\d{1,3}(\.\d{1,3}){3}$/.test(v)&&v.split('.').every(n=>Number(n)<=255);
 const ipv=v=>v.split('.').reduce((a,n)=>a*256+Number(n),0);
 if(!d.name.trim())e.name='Enter a name.';
 else if(records.some(r=>r.id!==editor.id&&r.name.toLowerCase()===d.name.trim().toLowerCase()))e.name='This name is already used.';
 if(!groups.includes(d.group))e.group='Choose a group.';
 if(!d.forwardLink)e.forwardLink='Choose a forward link.';
 const macIssue=macError(d.mac);if(macIssue)e.mac=macIssue;
 for(const key of ['traffic','oam'])if(!ip(d[key]))e[key]='Enter a valid IPv4 address.';
 for(const key of ['trafficMask','oamMask'])if(!/^\d+$/.test(String(d[key]))||Number(d[key])>32)e[key]='Use a mask from 0 to 32.';
 if(d.dhcp){
 for(const key of ['gateway','rangeStart','rangeEnd','dns'])if(!ip(d[key]))e[key]='Enter a valid IPv4 address.';
 if(!e.rangeStart&&!e.rangeEnd&&ipv(d.rangeStart)>ipv(d.rangeEnd))e.rangeEnd='End address must be after the start address.';
 }
 for(const key of slaKeys)if(d.overwriteQos&&d[key]==null)e[key]='Enter a rate.';else if(d[key]!=null&&(!Number.isFinite(Number(d[key]))||Number(d[key])<0))e[key]='Enter a non-negative rate.';
 for(const [cir,mir] of [['flCir','flMir'],['rlCir','rlMir']])if(d[cir]!=null&&d[mir]!=null&&Number(d[cir])>Number(d[mir]))e[cir]='CIR must not exceed MIR.';
 if(d.ipsec){for(const key of ['ipsecServer','ipsecAddress'])if(!ip(d[key]))e[key]='Enter a valid IPv4 address.';
 for(const key of ['ipsecPort','ipsecListenPort'])if(!/^\d+$/.test(d[key])||Number(d[key])<1||Number(d[key])>65535)e[key]='Enter a port from 1 to 65535.';}
 if(String(d.maxTxPower).trim()===''||!Number.isFinite(Number(d.maxTxPower)))e.maxTxPower='Enter a numeric power in dBm.';
 if(d.coordinates.trim()){const c=d.coordinates.split(',').map(x=>x.trim());if(c.length!==2||c.some(x=>x===''||!Number.isFinite(Number(x)))||Math.abs(Number(c[0]))>90||Math.abs(Number(c[1]))>180)e.coordinates='Use latitude −90…90, longitude −180…180.';}
 editor.errors=e;
 if(Object.keys(e).length){
 const first=Object.keys(e)[0];editor.tab=slaKeys.includes(first)?1:first.startsWith('ipsec')?3:['maxTxPower','coordinates'].includes(first)?4:0;if(e.mac)editor.macUnlocked=true;refreshEditor();
 document.getElementById('edit-'+Object.keys(e)[0])?.focus();return;
 }
 const updated={...d,name:d.name.trim()};
 const next=records.map(r=>r.id===editor.id?updated:r);
 try{localStorage.setItem('nms-terminals-v1',JSON.stringify({records:next,groups,demoRevision:2}));}
 catch(err){editor.errors.storage='Changes could not be saved in this browser. Your draft is still open.';refreshEditor();return;}
 records=next;expandedGroups.add(updated.group);
 if(activeTerminal===updated.id)group=updated.group;
 notice='Terminal saved locally.';noticeType='success';finishEditor();
}

function navigationDrawer(){
 return sbMkSideNav({variant:'menu',header:sbMkHeaderM({title:'Navigation',slotRight:button('','Close navigation','close-line')}),tree:['Monitoring','HUB Equipment','Frequency Plan','Terminals','Admin',...adminSections].map(label=>({label,selected:label===section,disabled:!['Terminals','Admin',...adminSections].includes(label),onClick:"nmsAction('section:"+(label==='Notifications'?'Admin':label)+"')"}))});
}
function syncDrawers(){
 root.classList.toggle('groups-open',groupsOpen);
 const groupsPanel=root.querySelector('.nms-groups');
 if(groupsPanel){groupsPanel.inert=innerWidth<1200&&!groupsOpen;groupsPanel.setAttribute('aria-hidden',String(groupsPanel.inert));}
 root.querySelectorAll('[data-action="Groups"]').forEach(e=>e.setAttribute('aria-expanded',String(innerWidth>=1200||groupsOpen)));
}
function setDrawer(kind,opened){
 groupsOpen=opened;
 syncDrawers();
 const target=opened?'.nms-groups button':'[data-action="Groups"]';
 root.querySelector(target)?.focus({preventScroll:true});
}

function bindNavigation(){
 root.querySelectorAll('.sb-nav-btn').forEach(el=>{
  if(el.textContent.trim()==='Terminals')el.onclick=()=>act('section:Terminals');
  if(el.textContent.trim()==='Admin'){
   const wrap=el.closest('.sb-nav-btn-dropdown');wrap.onmouseenter=null;wrap.onmouseleave=null;
   el.onclick=e=>{if(e.target.closest('.sb-nav-btn-chevron')){sbNavBarDropdownClick(el);return;}sbPopoverCloseAll();act('section:Admin');};
   el.onkeydown=e=>{if(e.key==='ArrowDown'){e.preventDefault();sbNavBarDropdownClick(el);}};
  }
 });
 root.querySelectorAll('.sb-nav-btn-dropdown .sb-ctx-cell').forEach((el,i)=>{el.onclick=()=>{sbPopoverCloseAll();act('section:'+(adminSections[i]==='Notifications'?'Admin':adminSections[i]));};});
}
function render(){
 nmsAuth.disposeBackground();
 if(nmsAuth.loggedOut()){nmsAuth.mount(root,navbar(true),()=>{section='Terminals';render();});return;}
 if(section==='Admin'||adminSections.includes(section)){
 root.innerHTML='<div class="nms-top">'+navbar()+'</div><div class="nms-layout"><main class="nms-main" id="nms-admin-content"></main></div><div class="nms-info">'+sbMkInfoFooter({align:'center',slots:[{text:'© 2026 Spacebridge'},{text:'NMS · Local demo'},{text:'No server connection'}]})+'</div><div id="nms-modal"></div>';
 bindNavigation();
 const host=document.getElementById('nms-admin-content');
 if(section==='Admin')nmsAdminMount(host);
 else host.innerHTML=sbMkPage({panel:true,cls:'adm-page',content:sbMkHeaderL({title:escape(section)})+'<div class="adm-scroll">'+sbMkNotifBar({type:'info',text:'This section is not implemented yet.'})+'</div>'});
 return;
 }
 const motionSelector='.nms-scroll,.nms-groups .sb-side-nav-body';
 const motionKey=el=>el.classList.contains('nms-scroll')?'list':'tree';
 const before=!editor?captureMotion(root,motionSelector,motionKey):new Map();
 const scroller=document.querySelector('.nms-scroll'),scrollTop=scroller?.scrollTop||0;
 const active=document.activeElement,focusId=active?.id,start=active?.selectionStart;
 root.innerHTML='<div class="nms-top">'+navbar()+'</div><div class="nms-layout"><aside class="nms-groups">'+
 groupNav()+'</aside><main class="nms-main">'+
 (editor?editorView():sbMkPage({panel:true,cls:'nms-page',content:title()+'<div class="nms-mobile-search">'+search('mobile-terminal-search','Search terminals',query)+'</div>'+subnav()+
 '<div class="nms-scroll">'+content()+'</div><div class="nms-footer">'+footer()+'</div>'}))+'</main></div>'+
 '<div class="nms-info">'+sbMkInfoFooter({align:'center',slots:[{text:'© 2026 Spacebridge'},{text:'NMS · Local demo'},{text:'No server connection'}]})+'</div><div id="nms-modal"></div>';
 bindNavigation();
 syncDrawers();
 if(document.querySelector('.nms-scroll'))document.querySelector('.nms-scroll').scrollTop=scrollTop;
 document.querySelectorAll('.nms-table .sb-trow').forEach((el,i)=>el.classList.toggle('is-selected',selected.has(visible()[i]?.id)));
 if(focusId){const el=document.getElementById(focusId);if(el){el.focus({preventScroll:true});if(start!=null)el.setSelectionRange(start,start);}}
 document.querySelectorAll('.nms-groups .sb-side-nav-row').forEach(e=>{e.tabIndex=0;e.setAttribute('role','button');});
 document.querySelectorAll('.nms-footer .sb-ctx-cell').forEach((e,i)=>e.dataset.action='size:'+['10','20','50'][i]);
 if(!editor&&!active?.matches('input'))transitionContent(root,motionSelector,motionKey,before);
}
function saveForm(){
 const values={};document.querySelectorAll('#nms-overlay input[id]').forEach(e=>values[e.id]=e.value.trim());
 errors={};
 if(!values.name)errors.name='Enter a name.';
 if(modal==='Add group'&&groups.includes(values.name))errors.name='This group already exists.';
 if(modal==='Add terminal'){
 if(records.some(r=>r.name.toLowerCase()===values.name.toLowerCase()))errors.name='This terminal name already exists.';
 if(!/^([0-9a-f]{2}:){5}[0-9a-f]{2}$/i.test(values.mac))errors.mac='Enter six hexadecimal pairs separated by colons.';
 if(records.some(r=>r.mac.toLowerCase()===values.mac.toLowerCase()))errors.mac='This MAC address already exists.';
 for(const id of ['traffic','oam'])if(!/^\d{1,3}(\.\d{1,3}){3}$/.test(values[id])||values[id].split('.').some(n=>Number(n)>255))errors[id]='Enter a valid IPv4 address.';
 }
 const chosen=document.querySelector('#nms-overlay .sb-sel-val')?.textContent||groups[0]||'Ungrouped';
 if(Object.keys(errors).length){
 document.querySelector('#nms-overlay .sb-overlay-content').innerHTML=modalBody();
 Object.entries(values).forEach(([id,value])=>document.getElementById(id).value=value);
 const groupValue=document.querySelector('#nms-overlay .sb-sel-val');if(groupValue)groupValue.textContent=chosen;
 document.getElementById(Object.keys(errors)[0]).focus();return;
 }
 if(modal==='Add group'){groups.push(values.name);notice='Group created.';}
 else {const id=Math.max(...records.map(r=>r.id),100)+1;records.push({...values,id,status:'Offline',group:chosen,type:'Terminal',description:'',sla:'—',qos:'—',rx:'—',tx:'—'});notice='Terminal created locally. Status remains Offline until connected.';}
 noticeType='success';persist();close();render();
}
async function act(action){
 const [kind,...parts]=action.split(':'),value=parts.join(':');
 if(kind==='theme'){toggleTheme();return;}
 if(kind==='Classic Design')return;
 if(kind==='Log out'){if(editor){requestEditorExit(action);return;}sbPopoverCloseAll();if(modal)close();nmsAuth.logout();render();return;}
 if(nmsAuth.loggedOut())return;
 if(kind==='Notifications'){act('section:Admin');return;}
 if(kind==='section'){if(editor){requestEditorExit(action);return;}if(modal)close();section=value;groupsOpen=false;render();return;}
 if(kind==='editorDiscard'){const next=pendingEditorExit;finishEditor(next);return;}
 if(kind==='editorBack'){requestEditorExit();return;}
 if(kind==='editorSave'){saveEditor();return;}
 if(kind==='slaTemplates'){editor.showTemplates=!editor.showTemplates;refreshEditor();return;}
 if(kind==='slaTemplate'){const source=records.find(r=>r.id===Number(value));for(const key of [...slaKeys,'priority','rtApplication'])if(source[key]!=null)editor.draft[key]=source[key];editor.draft.overwriteQos=true;editor.showTemplates=false;refreshEditor();return;}
 if(kind==='ruleAdd'||kind==='ruleEdit'){
 const [collection,index]=parts;
 if(editor.ruleEdit){const current=editor.ruleEdit,errors=ruleErrors(current.kind,editor.draft[current.kind][current.index]);if(Object.keys(errors).length){editor.ruleErrors=errors;refreshEditor({focus:'#rule-'+Object.keys(errors)[0]});return;}}
 if(kind==='ruleAdd')editor.draft[collection].push(collection==='qosRules'?{queue:'',description:'',dscp:'0',source:'Any',sourcePort:'Any',destination:'Any',destinationPort:'Any'}:collection==='natRules'?{enabled:true,external:'',port:'Any',lan:'',mapPort:'Any'}:{enabled:true,ipsec:false,destination:'',nextHop:'',metric:'0',interface:''});
 editor.ruleEdit={kind:collection,index:kind==='ruleAdd'?editor.draft[collection].length-1:Number(index)};editor.ruleErrors={};refreshEditor({focus:'[data-rule-field]'});return;
 }
 if(kind==='ruleDone'){const current=editor.ruleEdit;editor.ruleErrors=ruleErrors(current.kind,editor.draft[current.kind][current.index]);if(!Object.keys(editor.ruleErrors).length)editor.ruleEdit=null;refreshEditor();return;}
 if(kind==='ruleRemove'){const [collection,index]=parts;editor.draft[collection].splice(Number(index),1);if(editor.ruleEdit?.kind===collection){if(editor.ruleEdit.index===Number(index))editor.ruleEdit=null;else if(editor.ruleEdit.index>Number(index))editor.ruleEdit.index--;}refreshEditor();return;}
 if(kind==='editorView'){editor.view=editor.view==='two-line'?'one-line':'two-line';refreshEditor({animate:false});return;}
 if(kind==='editTab'){editor.tab=Number(value);refreshEditor({animate:false});return;}
 if(kind==='editMac'){editor.macBeforeEdit=editor.draft.mac;editor.macUnlocked=true;refreshEditor();document.getElementById('edit-mac')?.focus();return;}
 if(kind==='cancelMac'){editor.draft.mac=editor.macBeforeEdit??JSON.parse(editor.original).mac;delete editor.errors.mac;editor.macUnlocked=false;refreshEditor();return;}
 if(kind==='confirmMac'){
 const error=macError(editor.draft.mac);if(error){editor.errors.mac=error;refreshEditor();document.getElementById('edit-mac')?.focus();return;}
 delete editor.errors.mac;editor.macUnlocked=false;refreshEditor();return;
 }
 if(editor&&['group','branch','terminal','edit','Add terminal','Add group'].includes(kind)){requestEditorExit(action);return;}
 if(kind==='edit'){startEditor(Number(value));return;}

 if(kind==='Navigation'){open('Navigation');return;}
 if(kind==='Search terminals'){open(kind);return;}
 if(kind==='Groups'){setDrawer('groups',!groupsOpen);return;}
 if(kind==='Close navigation'){close();return;}
 if(kind==='Close groups'){setDrawer('groups',false);return;}
 if(kind==='Close'){const update=modal==='Columns';close();if(update)render();return;}
 if(kind==='Save'){saveForm();return;}
 if(kind==='column'){hiddenColumns.has(value)?hiddenColumns.delete(value):hiddenColumns.add(value);document.querySelector('#nms-overlay .sb-overlay-content').innerHTML=modalBody();return;}
 if(['Add terminal','Add group','Filter','Notifications','About','Columns'].includes(kind)){open(kind);return;}
 if(kind==='detail'){open('detail',Number(value));return;}
 if(kind==='copy'){try{await navigator.clipboard.writeText(records.find(r=>r.id===Number(value)).mac);notice='MAC address copied.';noticeType='success';}catch(e){notice='Clipboard unavailable. Open terminal details to select and copy the address.';noticeType='info';}}
 if(kind==='group'||kind==='branch'){
 activeTerminal=null;group=value;query='';status='All';page=1;
 if(kind==='branch'){expandedGroups.has(value)?expandedGroups.delete(value):expandedGroups.add(value);}
 else if(value!=='All terminals')expandedGroups.add(value);
 if(modal)close();
 }
 if(kind==='terminal'){activeTerminal=Number(value);group=records.find(r=>r.id===activeTerminal).group;expandedGroups.add(group);query='';status='All';page=1;if(modal)close();}
 if(kind==='tab'){tab=Number(value);sort='name';ascending=true;page=1;}
 if(kind==='status'){status=value;page=1;close();}
 if(kind==='size'){pageSize=Number(value);page=1;}
 if(kind==='sort'){ascending=sort===value?!ascending:true;sort=value;}
 if(kind==='select'){const ids=value==='all'?visible().map(r=>r.id):[Number(value)];const remove=ids.every(id=>selected.has(id));ids.forEach(id=>remove?selected.delete(id):selected.add(id));}
 if(kind==='Clear selection')selected.clear();
 if(kind==='Reset filters'){activeTerminal=null;query='';status='All';group='All terminals';page=1;}
 render();
}
window.nmsAction=act;window.nmsPage=n=>{page=n;render();};
document.addEventListener('click',e=>{
 const el=e.target.closest('[data-action]');
 if(el){const action=el.dataset.action;if(action.startsWith('Terminal actions')||action==='Page actions')return;act(action);}
});
document.addEventListener('keydown',e=>{
 if((e.key==='Enter'||e.key===' ')&&e.target.matches('[data-action]:not(button)')){e.preventDefault();act(e.target.dataset.action);}
 if((e.key==='Enter'||e.key===' ')&&e.target.matches('.sb-side-nav-row')){e.preventDefault();e.target.click();}
 if(e.key==='Escape'&&!modal){if(groupsOpen)setDrawer('groups',false);return;}
 if(e.key==='Escape'){const update=modal==='Columns'||modal==='Search terminals';modal='';if(update)setTimeout(render,0);}
});
document.addEventListener('input',e=>{
 if(editor&&e.target.dataset.ruleField){const {ruleKind,ruleIndex,ruleField}=e.target.dataset;editor.draft[ruleKind][Number(ruleIndex)][ruleField]=e.target.value;delete (editor.ruleErrors||{})[ruleField];return;}

 if(editor&&e.target.dataset.edit){const key=e.target.dataset.edit;editor.draft[key]=slaKeys.includes(key)?(e.target.value.trim()===''?null:Number.isFinite(Number(e.target.value))?Number(e.target.value)*(editor.units==='Mb/s'?1000000:1):e.target.value):e.target.value;delete editor.errors[key];return;}

 if(e.target.id==='compact-terminal-search'){query=e.target.value;page=1;return;}
 if(['terminal-search','mobile-terminal-search'].includes(e.target.id)){query=e.target.value;page=1;render();}
 if(e.target.id==='group-search'){groupQuery=e.target.value;render();}

});
document.addEventListener('click',e=>{if(e.target.matches('#nms-overlay > .sb-overlay-scrim')){const update=modal==='Columns'||modal==='Search terminals';modal='';if(update)render();}});
document.addEventListener('change',e=>{
 if(editor&&slaKeys.includes(e.target.dataset.edit)){refreshEditor();return;}
 if(editor&&e.target.dataset.ruleToggle){const {ruleKind,ruleIndex,ruleToggle}=e.target.dataset;editor.draft[ruleKind][Number(ruleIndex)][ruleToggle]=e.target.checked;return;}

 if(editor&&e.target.dataset.editToggle){editor.draft[e.target.dataset.editToggle]=e.target.checked;refreshEditor();}
});
document.addEventListener('click',e=>{
 if(!editor)return;
 const cell=e.target.closest('.sb-sel-panel .sb-ctx-cell');if(!cell)return;
 const uid=cell.closest('.sb-popover').id.replace('sb-sel-pop-','');
 const wrap=document.querySelector('.sb-sel-pop[data-sel="'+uid+'"]');
 const field=wrap?.closest('[data-edit-select]');
 const value=cell.querySelector('.sb-ctx-cell-label')?.textContent.trim();
 if(field){editor.draft[field.dataset.editSelect]=value;delete editor.errors[field.dataset.editSelect];if(field.dataset.editSelect==='group')setTimeout(refreshEditor,0);}
 if(wrap?.closest('[data-edit-units]')){editor.units=value;setTimeout(refreshEditor,0);}
});
window.addEventListener('beforeunload',e=>{if(editorDirty()){e.preventDefault();e.returnValue='';}});
window.addEventListener('popstate',()=>{
 if(!editor)return;
 if(editorDirty()){history.pushState({nmsEditor:editor.id},'');requestEditorExit();}
 else finishEditor();
});
let resizeTimer;window.addEventListener('resize',()=>{clearTimeout(resizeTimer);resizeTimer=setTimeout(()=>{if(modal)return;viewport=innerWidth;if(nmsAuth.loggedOut())return;if(viewport>=1200)groupsOpen=false;render();},120);});
render();
})();
