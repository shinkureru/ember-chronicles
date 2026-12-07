import {useState} from 'react';
import {useGame} from '../../app/GameContext';
import {validateGameCatalog} from '../../game/data/validateCatalog';
import {diagnoseSave} from '../../game/state/saveDiagnostics';
import type {DataIssue} from '../../game/data/validationPrimitives';
import type {ProfessionId,SceneId} from '../../game/types';
import {createSandbox,stepSandbox,replaySandbox,sandboxActions,SANDBOX_LIMIT,SANDBOX_SCENES,type Sandbox} from './sandbox';
import {useDevFrameMonitor} from './useDevFrameMonitor';

function IssueList({issues}:{issues:DataIssue[]|null}){
 if(issues===null)return <p>尚未執行。</p>;
 return issues.length?<ul>{issues.map((i,n)=><li key={n}><code>{i.path}</code>：{i.message}</li>)}</ul>:<p role="status">未發現涵蓋範圍內的異常。</p>;
}
function DevelopmentTools(){
 const {state}=useGame();
 const [catalog,setCatalog]=useState<DataIssue[]|null>(null),[save,setSave]=useState<DataIssue[]|null>(null);
 const [seed,setSeed]=useState('123456789'),[stage,setStage]=useState<1|2>(1),[scene,setScene]=useState<SceneId>('confrontation'),[profession,setProfession]=useState<ProfessionId>('journalist');
 const [session,setSession]=useState<Sandbox|null>(null),[replay,setReplay]=useState<string|null>(null);
 const [enabled,setEnabled]=useState(false);
 const metrics=useDevFrameMonitor(enabled);
 const valid=/^\d+$/.test(seed)&&Number(seed)<=4294967295;
 return <div className="page-stack" data-dev-tools="ember-dev-sandbox-v0864">
  <section className="page-heading"><span className="eyebrow">DEVELOPMENT ONLY</span><h1>開發者診斷</h1><p>本機開發專用。下方測試沙盒與玩家存檔完全分離。</p></section>
  <section className="surface-card"><h3>目前玩家（唯讀）</h3><pre className="debug-json">{JSON.stringify({mode:state.mode,stage:state.stageId,scene:state.sceneId,profession:state.profession,player:state.player,coins:state.economy.coins,rngSeed:state.rngSeed,progress:state.chapterProgress},null,2)}</pre></section>
  <section className="surface-card"><h3>資料健康檢查</h3><button type="button" data-dev-catalog onClick={()=>setCatalog(validateGameCatalog())}>檢查遊戲資料</button><IssueList issues={catalog}/>
   <button type="button" data-dev-save onClick={()=>setSave(diagnoseSave(state))}>診斷目前已載入的狀態</button><IssueList issues={save}/><p>不讀取或修復原始損毀存檔；不寫入任何資料。</p></section>
  <section className="surface-card"><h3>獨立戰鬥／場景沙盒</h3><p>固定台北 2026/12/07 12:00。選場景是測試捷徑，不代表已完成前置劇情。</p>
   <label>RNG Seed <input aria-label="RNG Seed" inputMode="numeric" value={seed} onChange={e=>setSeed(e.target.value)}/></label>
   <label>職業 <select aria-label="沙盒職業" value={profession} onChange={e=>setProfession(e.target.value as ProfessionId)}><option value="journalist">調查記者</option><option value="courier">外送騎士</option><option value="infiltrator">滲透者</option></select></label>
   <label>關卡 <select aria-label="沙盒關卡" value={stage} onChange={e=>setStage(Number(e.target.value) as 1|2)}><option value={1}>第一關</option><option value={2}>第二關</option></select></label>
   <label>場景 <select aria-label="沙盒場景" value={scene} onChange={e=>setScene(e.target.value as SceneId)}>{SANDBOX_SCENES.map(id=><option key={id} value={id}>{id}</option>)}</select></label>
   <button type="button" data-dev-start disabled={!valid} onClick={()=>{setSession(createSandbox({seed:Number(seed),stage,scene,profession}));setReplay(null)}}>建立測試沙盒</button>
   {!valid&&<p role="alert">Seed 必須為 0 至 4294967295 的整數。</p>}
   {session&&<div data-dev-session><pre className="debug-json" data-dev-state>{JSON.stringify({config:session.config,mode:session.state.mode,scene:session.state.sceneId,HP:session.state.player.health,stamina:session.state.player.stamina,enemy:session.state.enemy,seed:session.state.rngSeed,outcome:session.state.outcome,event:session.state.lastEvent},null,2)}</pre>
    {sandboxActions(session.state).map(({label,action},i)=><button type="button" key={i} data-dev-step={action.type} disabled={session.history.length>=SANDBOX_LIMIT} onClick={()=>{setSession(old=>old?stepSandbox(old,action):old);setReplay(null)}}>{label}</button>)}
    <p>紀錄 {session.history.length}/{SANDBOX_LIMIT}；反擊動畫分段以手動步進測試。</p>
    <button type="button" data-dev-replay onClick={()=>{const next=replaySandbox(session);setReplay(JSON.stringify(next)===JSON.stringify(session)?'重播一致':'重播不一致')}}>重播並比對</button>
    <button type="button" onClick={()=>{setSession(null);setReplay(null)}}>丟棄沙盒</button>
    {replay&&<p role="status" data-dev-replay-result>{replay}</p>}
    <pre className="debug-json">{JSON.stringify(session.history,null,2)}</pre>
   </div>}
  </section>
  <section className="surface-card"><h3>影格效能監測</h3><label><input data-dev-monitor type="checkbox" checked={enabled} onChange={e=>setEnabled(e.target.checked)}/> 啟用 FPS／Long Task 監測</label>
   <p>僅量測目前面板所在頁面；每秒更新、背景暫停。非 GPU 或全站 profiler。</p>
   {metrics?<div data-dev-metrics>FPS {metrics.fps} · p95 {metrics.p95Ms}ms · max {metrics.maxMs}ms · Long Task {metrics.longTasks===null?'不支援':metrics.longTasks}（{metrics.maxLongTaskMs??'—'}ms）</div>:<p>{enabled?'等待可見頁面樣本':'監測已停止'}</p>}
  </section>
 </div>;
}
export default function DevPage(){return import.meta.env.DEV?<DevelopmentTools/>:null}
