// CI-only Web Audio instrumentation. Observe real oscillator starts, never replace
// sound output, add runtime debug events, or infer acoustic output from a screenshot.
const signatures={773:'thrust',147:'swing',267:'tumble',473:'guard',619:'hook',113:'hit',67:'heavy',1031:'miss',157:'windup',313:'throw',97:'incoming',917:'evade'};
export async function installCombatAudioProbe(cdp){
 await cdp.eval(`(()=>{
  const signatures=${JSON.stringify(signatures)},p=window.__combatAudio={events:[],contexts:[]};
  const proto=AudioContext.prototype,original=proto.createOscillator;
  proto.createOscillator=function(...args){
   if(!p.contexts.includes(this))p.contexts.push(this);
   const osc=original.apply(this,args),param=osc.frequency;
   let frequency=null;
   const set=param.setValueAtTime.bind(param),start=osc.start.bind(osc);
   param.setValueAtTime=function(value,time){frequency=value;return set(value,time)};
   osc.start=function(when=0){
    const result=start(when),cue=signatures[frequency];
    if(cue)p.events.push({cue,at:performance.now(),state:osc.context.state,
     scheduleMs:Math.max(0,(when-osc.context.currentTime)*1000),
     enemyHP:Number(document.querySelector('.enemy-hud__track')?.getAttribute('aria-valuenow')),
     status:document.querySelector('.enemy-counter__status')?.textContent??''});
    return result;
   };
   return osc;
  };
  p.restore=()=>{proto.createOscillator=original};
 })()`);
}
export async function collectCombatAudio(cdp){
 return cdp.eval('(()=>{const p=window.__combatAudio;p.restore();delete window.__combatAudio;return p.events})()');
}
export function validateCombatAudio(events,{profile,damage,kind,counter,enemyHP,muted}){
 const expected=muted?[]:[profile,damage===0?'miss':damage>=8?'heavy':'hit',...(kind==='win'?[]:['windup','throw',counter==='hit'?'incoming':'evade'])];
 const fail=msg=>{throw Error('COMBAT AUDIO '+msg+' '+JSON.stringify(events))};
 if(JSON.stringify(events.map(e=>e.cue))!==JSON.stringify(expected))fail('cue order '+expected.join(','));
 if(muted)return;
 if(events.some(e=>e.state!=='running'||e.scheduleMs>25))fail('audio graph or schedule');
 const [swing,impact,windup,throwing,result]=events;
 if(impact.at-swing.at<450||impact.at-swing.at>1500||impact.enemyHP!==enemyHP-damage)fail('impact synchronization');
 if(kind!=='win'){
  if(!windup.status.includes('對方正準備出手')||!throwing.status.includes('敵方投擲中')||!result.status.includes('反擊結算中'))fail('counter phase synchronization');
  if(!(windup.at>impact.at&&throwing.at>windup.at&&result.at>throwing.at))fail('counter timestamps');
 }
}
