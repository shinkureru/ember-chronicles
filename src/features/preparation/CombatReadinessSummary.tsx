import {getCombatReadiness} from '../../game/engine/combatReadiness';
import {ITEMS} from '../../game/data/items';
import type {GameState} from '../../game/types';

/** No timers, animation, extra state or dispatch. Reused in two existing scroll regions. */
export default function CombatReadinessSummary({state:s}:{state:GameState}){
 const info=getCombatReadiness(s);
 return <section className="combat-readiness-v0878" aria-label="戰鬥生存預覽" data-combat-readiness>
  <header><strong>戰鬥生存預覽</strong><span>HP {s.player.health}/{s.player.maxHealth} · {s.mode==='home'?'進關預估':'目前'}防禦 {info.defense}</span></header>
  <p>原始受擊 → 減傷後：{info.hits.map(h=>h.raw+'→'+h.damage).join(' · ')} HP</p>
  <p>背包回血用品 <b>{info.healingCount} 件</b>{info.healing.length>0?'（'+info.healing.map(h=>(ITEMS[h.id]?.name??h.id)+' ×'+h.qty).join('、')+'）':'；可先到診所／黑市準備'}</p>
  <small>示例非下次傷害預測；防禦減傷有上限，實際依敵意、耐久與反擊結果。反擊結束後才能補給。</small>
  {info.risk&&<small className="combat-readiness-v0878__risk">目前生命可能無法承受上述部分受擊，先補給或調整裝備。</small>}
 </section>;
}
