// Pure orchestration contracts shared by the browser runner and native tests.
export const PROTOCOL=4;
export function environmentFailures(options,conditions){
  if(options.diagnostic)return [];
  const errors=[];
  if(options.confirmed!==true)errors.push('Confirm benchmark conditions');
  if(!Number.isFinite(options.refreshHz)||options.refreshHz<30||options.refreshHz>240)errors.push('Record actual display refresh rate');
  if(conditions?.power!=='AC')errors.push('Connect AC power (observed '+(conditions?.power??'UNKNOWN')+')');
  if(conditions?.lowPower!=='off')errors.push('Disable Low Power Mode (observed '+(conditions?.lowPower??'UNKNOWN')+')');
  return errors;
}
export function selectCohorts(configs,diagnostic){
  if(!diagnostic)return [...configs];
  const selected=configs.filter(c=>c.id===diagnostic);
  if(selected.length!==1)throw Error('Unknown diagnostic cohort: '+diagnostic);
  return selected;
}
export function targetLesson(state,expectedId){
  if(state.hidden||state.dialog||state.zone!=='FDE Academy'||state.screen!=='map')throw Error('Expected visible FDE Academy map');
  const open=state.levels.filter(x=>x.open&&!x.disabled&&x.visible);
  if(open.length!==1||!open[0].id||(expectedId&&open[0].id!==expectedId))throw Error('Expected one stable unlocked lesson row');
  return open[0].id;
}
export function measurementStatus(required,cohorts,errors,diagnostic){
  if(diagnostic)return 'DIAGNOSTIC_ONLY';
  return errors.length===0&&cohorts.length===required.length&&new Set(cohorts.map(c=>c.id)).size===required.length&&required.every(id=>cohorts.some(c=>c.id===id&&c.status==='MEASURED'))?'COMPLETE':'INCOMPLETE';
}
export async function runStep(journal,name,action,observe){
  const entry={name,at:new Date().toISOString(),status:'RUNNING'};journal.push(entry);
  try{const value=await action();entry.status='PASS';return value;}
  catch(error){entry.status='FAIL';entry.error=String(error?.message??error);try{entry.state=await observe();}catch(e){entry.observationError=String(e?.message??e);}throw error;}
}
