'use strict';
// Deliberately no motor-command endpoint: measurements are made by the user.
let coverConfiguration=null, coverLoadStarted=false, coverPreview=null, coverReferenceKey=null;
let coverConfigurationSession=null, coverEditGeneration=0;
function coverNumber(text){
 const raw=String(text).trim().replace(',','.');
 if(!/^(?:\d+(?:\.\d*)?|\.\d+)$/.test(raw))return null;
 const value=Number(raw);return Number.isFinite(value)&&value>=1&&value<=600?value:null;
}
async function coverApi(path,body){
 if(!apiOnline||!data?.draft_token)throw Error('cover_tools_unavailable');
 const response=await fetch(path,{method:'POST',headers:{'Content-Type':'application/json','X-Dovit-Token':data.draft_token},
  body:JSON.stringify(body),signal:AbortSignal.timeout(5000)});
 const result=await response.json();if(!response.ok)throw Error(result.error||'cover_tools_unavailable');return result;
}
function coverInvalidatePreview(){
 coverEditGeneration++;
 coverPreview=null;$('cover-review').hidden=true;$('cover-apply').disabled=true;$('cover-apply-confirm').checked=false;
}
async function loadCoverConfiguration(){
 coverLoadStarted=true;coverInvalidatePreview();
 const requestedSession=data?.session;
 try{
  const response=await fetch('api/devices',{cache:'no-store',signal:AbortSignal.timeout(5000)});
  if(!response.ok)throw Error('cover_tools_unavailable');
  const next=await response.json();if(next.disabled||!next.maps)throw Error('cover_tools_unavailable');
  if(requestedSession!==data?.session){coverLoadStarted=false;return;}
  coverConfiguration=next;
  coverConfigurationSession=requestedSession;
  const previous=$('cover-select').value, choices=[node('option','cover_choose')];choices[0].value='';
  for(const [id,info] of Object.entries(next.maps.shutters||{})){
   const option=node('option',info.name||id,undefined,true);option.value=id;choices.push(option);
  }
  $('cover-select').replaceChildren(...choices);$('cover-select').value=previous;
  setText($('cover-form-status'),next.pending?'cover_pending':'cover_measure_hint');
  renderCoverTools();
 }catch(error){coverConfiguration=null;setText($('cover-form-status'),error.message);}
}
function selectedCover(){return data?.diagnostics?.cover_details?.find(c=>c.id===$('cover-select').value);}
function renderCoverTools(){
 const facts=data?.diagnostics, summary=$('runtime-facts');if(!summary)return;
 summary.replaceChildren();
 if(facts){
  for(const [prefix,link] of [['Dovit',facts.dovit],['MQTT',facts.mqtt]]){
   summary.append(node('dt',prefix,undefined,true),node('dd',`${t('link_'+(link?.state||'unknown'))} · ${t('cover_reconnects')}: ${link?.reconnects??'—'}`,undefined,true));
   for(const [key,label] of [['last_connected','cover_last_connected'],['last_received','cover_last_received']])
    summary.append(node('dt',label),node('dd',link?.[key]?time(link[key]):t('cover_no_report'),undefined,true));
  }
  const alarm=facts.alarms;
  summary.append(node('dt','cover_alarm_sync'),node('dd',alarm?.configured?
   `${t(alarm.sync_requested?'cover_sync_requested':'cover_sync_not_requested')} · ${t('cover_missing')}: ${alarm.missing} · ${t(alarm.fresh?'cover_alarm_fresh':'cover_alarm_waiting')}`:t('cover_alarm_none'),undefined,true));
 }else summary.append(node('p','cover_no_diagnostics'));
 if(coverConfiguration&&coverConfigurationSession!==data?.session){
  coverConfiguration=null;coverLoadStarted=false;coverInvalidatePreview();
 }
 if(!coverLoadStarted&&apiOnline)loadCoverConfiguration();
 const cover=selectedCover();
 const key=apiOnline&&data?.connected&&cover?`${data.session}:${cover.id}:${cover.reference_revision}`:null;
 if(key!==coverReferenceKey){$('cover-reference-confirm').checked=false;coverReferenceKey=key;}
 const state=$('cover-current');state.replaceChildren();
 if(cover){
  state.append(node('p',cover.timed?'cover_mode_timed':'cover_mode_legacy'));
  state.append(node('p',cover.reference_valid?`${t('cover_estimate')}: ${cover.position}% · ${t('cover_source_'+cover.provenance)}`:
   `${t('cover_reference_needed')}${cover.stored_position===null||cover.stored_position===undefined?'':` · ${t('cover_stored')}: ${cover.stored_position}%`}`,undefined,true));
 }
 $('cover-reference').disabled=!(apiOnline&&cover?.can_reference&&$('cover-reference-confirm').checked);
 $('cover-check').disabled=!(apiOnline&&coverConfiguration&&!coverConfiguration.pending&&cover);
 $('cover-apply').disabled=!(apiOnline&&coverPreview&&$('cover-apply-confirm').checked&&!coverConfiguration?.pending);
}
function calibrationRequest(){
 const up=coverNumber($('cover-up').value),down=coverNumber($('cover-down').value);
 const enable=$('cover-enabled').checked;
 if(enable&&(up===null||down===null))throw Error('cover_calibration_time');
 return {operation:'calibrate_cover',revision:coverConfiguration?.revision,id:$('cover-select').value,enable,
  travel_time_up:up,travel_time_down:down,measured:$('cover-measured').checked,
  endpoint_confirmed:$('cover-measure-reference').checked,reference_position:Number($('cover-endpoint').value)};
}
if($('cover-tools')){
 $('cover-reload').onclick=loadCoverConfiguration;
 $('cover-select').onchange=()=>{
  coverInvalidatePreview();const info=coverConfiguration?.maps.shutters[$('cover-select').value]||{};
  $('cover-up').value=info.travel_time_up??info.travel_time??'';$('cover-down').value=info.travel_time_down??info.travel_time??'';
  $('cover-enabled').checked=true;$('cover-measured').checked=false;$('cover-measure-reference').checked=false;
  $('cover-reference-confirm').checked=false;renderCoverTools();
 };
 for(const id of ['cover-up','cover-down','cover-enabled','cover-measured','cover-measure-reference','cover-endpoint'])
  $(id).addEventListener('input',()=>{coverInvalidatePreview();renderCoverTools();});
 $('cover-reference-confirm').onchange=renderCoverTools;
 $('cover-reference-endpoint').onchange=()=>{$('cover-reference-confirm').checked=false;renderCoverTools();};
 $('cover-apply-confirm').onchange=renderCoverTools;
 $('cover-check').onclick=async()=>{
  coverInvalidatePreview();
  const generation=coverEditGeneration, requestedSession=data?.session;
  try{const request=calibrationRequest(),result=await coverApi('api/devices/validate',request);
   if(generation!==coverEditGeneration||requestedSession!==data?.session)return;
   if(result.identity_changed)throw Error('cover_calibration_invalid');
   coverPreview=request;const lines=[t('cover_review_identity'),t(request.enable?'cover_review_enabled':'cover_review_disabled')];
   if(request.enable)lines.push(`${t('cover_up')}: ${request.travel_time_up} s; ${t('cover_down')}: ${request.travel_time_down} s`);
   $('cover-review-text').textContent=lines.join('\n');$('cover-review').hidden=false;setText($('cover-form-status'),'cover_review_hint');
  }catch(error){if(generation===coverEditGeneration)setText($('cover-form-status'),error.message);}renderCoverTools();
 };
 $('cover-apply').onclick=async()=>{
  if(!coverPreview||!$('cover-apply-confirm').checked)return;
  $('cover-apply').disabled=true;
  try{await coverApi('api/devices/save',{...coverPreview,confirm:true});
   coverConfiguration.pending=true;coverInvalidatePreview();setText($('cover-form-status'),'cover_pending');
  }catch(error){coverInvalidatePreview();setText($('cover-form-status'),error.message);}renderCoverTools();
 };
 $('cover-reference').onclick=async()=>{
  const cover=selectedCover();if(!cover?.can_reference||!$('cover-reference-confirm').checked)return;
  $('cover-reference').disabled=true;
  try{await coverApi('api/covers/reference',{id:cover.id,position:Number($('cover-reference-endpoint').value),
   reference_revision:cover.reference_revision,confirm:true});setText($('cover-reference-status'),'cover_reference_saved');
  }catch(error){setText($('cover-reference-status'),error.message);}
  $('cover-reference-confirm').checked=false;renderCoverTools();
 };
}
