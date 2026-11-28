// Synthetic DOM and transport only. No HA, broker or motor connection.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const web=path.join(__dirname,'../dovit_bridge/web'),ids={};
function el(id){return ids[id]??= {value:'',checked:false,hidden:false,disabled:false,textContent:'',children:[],handlers:{},
 append(...items){this.children.push(...items);},replaceChildren(...items){this.children=items;},
 addEventListener(key,handler){(this.handlers[key]??=[]).push(handler);},fire(key){for(const fn of this.handlers[key]||[])fn();}};}
let requests=[],pending=false,delayed=null,delayValidation=false;
const source={revision:'revision-1',maps:{shutters:{20:{name:'<Private name>',travel_time_up:27,travel_time_down:24}}},pending:false};
const data={session:'session-1',draft_token:'token-1',connected:true,diagnostics:{dovit:{state:'connected',reconnects:0},mqtt:{state:'connected'},
 alarms:{configured:2,missing:1,sync_requested:true,fresh:false},cover_details:[{id:'20',timed:true,reference_revision:1,can_reference:true,reference_valid:false,stored_position:75}]}};
const context=vm.createContext({$:el,apiOnline:true,data,AbortSignal:{timeout:()=>null},t:key=>key,time:value=>value,
 node:(tag,text,cls,raw)=>({tag,textContent:text,raw}),setText:(element,text)=>{element.textContent=text;},
 fetch:async(url,options)=>{
  if(!options||options.method!=='POST')return {ok:true,json:async()=>({...source,pending})};
  const body=JSON.parse(options.body);requests.push({url,body,headers:options.headers});
  if(url.endsWith('/validate')&&delayValidation)return await new Promise(resolve=>{delayed=resolve;});
  if(url.endsWith('/save'))pending=true;
  return {ok:true,json:async()=>({identity_changed:false,pending})};
 }});
vm.runInContext(fs.readFileSync(path.join(web,'cover-tools.js'),'utf8'),context);
const run=code=>vm.runInContext(code,context);
(async()=>{
 for(const text of ['1','600','27.5','27,5']){context.numberText=text;assert.ok(run('coverNumber(numberText)')!==null);}
 for(const text of ['0','.9','601','Infinity','NaN','-2','1e2','27 seconds','','0x10']){context.numberText=text;assert.equal(run('coverNumber(numberText)'),null);}
 await run('loadCoverConfiguration()');
 assert.ok(run('coverConfiguration'),el('cover-form-status').textContent);
 el('cover-select').value='20';el('cover-select').onchange();
 assert.equal(el('cover-up').value,27);assert.equal(el('cover-down').value,24);
 assert.equal(el('cover-measured').checked,false);assert.equal(el('cover-apply').disabled,true);
 assert.equal(el('cover-select').children[1].textContent,'<Private name>','Names are text, never HTML');
 el('cover-measured').checked=true;el('cover-measure-reference').checked=true;el('cover-endpoint').value='100';
 await el('cover-check').onclick();assert.equal(el('cover-review').hidden,false);
 assert.equal(el('cover-apply').disabled,true,'Preview does not authorize saving');
 el('cover-apply-confirm').checked=true;el('cover-apply-confirm').onchange();assert.equal(el('cover-apply').disabled,false);
 el('cover-up').value='28,5';el('cover-up').fire('input');assert.equal(el('cover-review').hidden,true);
 await el('cover-check').onclick();el('cover-apply-confirm').checked=true;el('cover-apply-confirm').onchange();
 await el('cover-apply').onclick();
 assert.equal(requests.at(-1).url,'api/devices/save');assert.equal(requests.at(-1).body.travel_time_up,28.5);
 assert.equal(requests.at(-1).body.id,'20');assert.equal(requests.at(-1).body.confirm,true);
 assert.equal(requests.at(-1).headers['X-Dovit-Token'],'token-1');assert.equal(el('cover-check').disabled,true);
 assert.equal(el('cover-form-status').textContent,'cover_pending');
 pending=false;await run('loadCoverConfiguration()');el('cover-select').value='20';
 delayValidation=true;const waiting=el('cover-check').onclick();
 await Promise.resolve();el('cover-down').value='30';el('cover-down').fire('input');
 delayed({ok:true,json:async()=>({identity_changed:false})});await waiting;
 assert.equal(el('cover-review').hidden,true,'An old response cannot authorize a modified draft');delayValidation=false;
 el('cover-reference-confirm').checked=true;el('cover-reference-confirm').onchange();assert.equal(el('cover-reference').disabled,false);
 el('cover-reference-endpoint').value='0';el('cover-reference-endpoint').onchange();
 assert.equal(el('cover-reference-confirm').checked,false,'Changing endpoint revokes consent');
 el('cover-reference-confirm').checked=true;el('cover-reference-confirm').onchange();
 data.diagnostics.cover_details[0].reference_revision++;run('renderCoverTools()');assert.equal(el('cover-reference-confirm').checked,false);
 el('cover-reference-confirm').checked=true;el('cover-reference-confirm').onchange();
 context.apiOnline=false;run('renderCoverTools()');assert.equal(el('cover-reference').disabled,true);
 context.apiOnline=true;data.session='session-2';run('renderCoverTools()');
 assert.equal(el('cover-reference-confirm').checked,false,'Session change requires fresh consent');
 await Promise.resolve();await Promise.resolve();
 el('cover-select').value='20';el('cover-reference-confirm').checked=true;el('cover-reference-confirm').onchange();
 await el('cover-reference').onclick();assert.equal(requests.at(-1).url,'api/covers/reference');
 assert.equal(requests.at(-1).body.position,0);assert.equal(el('cover-reference-confirm').checked,false);
 assert.ok(requests.every(r=>!r.url.includes('/command')),'No motor commands in the calibration/reference assistant');
 const html=fs.readFileSync(path.join(web,'index.html'),'utf8');
 assert.ok(html.includes('href="api/support" download="d2ha-support.json"'),'Download is relative for Ingress');
 assert.ok(html.includes('script src="cover-tools.js"'));assert.ok(!html.includes('onclick='));
 console.log('Cover assistant passed: individual staging, consent, stale responses, session/endpoint changes, text-only names and no motor command.');
})().catch(error=>{console.error(error);process.exitCode=1;});
