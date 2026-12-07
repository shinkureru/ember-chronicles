import { awardExperience } from './progression';
import { ensureTownProgress,ensureConditions } from './townActions';
import { CARDS } from '../data/cards';
import { ATTACK_CARDS, attackStatus, getAttackDamage, MAX_ATTACK_DECK, makeInitialEnemy } from '../data/attacks';
import { rememberCombatDefeat } from '../data/npcDefeatMemory';
import { ITEMS, LOOT_POOLS, INITIAL_NPC_GEAR } from '../data/items';
import { calculateActionPreview, bagWeight, getVisibleActions, isSkillCompatible, retreatPreview, clamp } from './rules';
import { makeInitialState } from '../state/initial';
import { remainingSearches } from './lootLimits';
import {currentEnemyId,maySearchSource} from './encounterAccess';
import { getEquippedDefense, mitigateCounterDamage } from '../data/equipmentEffects';
import { applyArmorImpact,ARMOR_DAMAGE_STAGES,ARMOR_SLOT_NAMES,expirePerfectRepairs } from './armor';
import type { GameState, Outcome, LootDrop } from '../types';
import {getTaipeiClock} from './taipeiClock';
import {isShelterId,INTRO_STORY_PAGES,TUTORIAL_PLACEHOLDER_STEPS} from './onboarding';
import {isShelterFurnitureId,normalizeShelterOwned} from './shelterVisuals';
import {normalizeShelterBuildOrder,nextShelterBuildItem} from './shelterBuild';
import {applyHungerCost,HUNGER_DEFEAT_COST} from './hungerCosts';

export type {GameAction} from './actions';
import type {GameAction} from './actions';
import {resolveMarketAction} from './marketReducer';
import {resolveTownAction} from './townReducer';
import {resolveInventoryAction} from './inventoryReducer';
import {resolveGrowthAction} from './growthReducer';

const activeNpc=(s:GameState)=>s.stageId===2?(s.alleyNpc??s.npc):s.npc;
const nextRand=(state:GameState)=>{
  state.rngSeed=(Math.imul(1664525,state.rngSeed)+1013904223)>>>0;
  return state.rngSeed/4294967296;
};
const drawCards=(s:GameState,count:number)=>{
  for(let i=0;i<count;i++){
    if(s.drawPile.length===0){
      if(s.discardPile.length===0)break;
      s.drawPile=[...s.discardPile];s.discardPile=[];
    }
    const next=s.drawPile.shift();if(next)s.hand.push(next);
  }
};
const addLoot=(s:GameState,source:string):LootDrop|null=>{
  if(!maySearchSource(s,source)||remainingSearches(s,source)<=0){s.lastEvent='這裡已經沒有可搜查的東西了。';return null;}
  if(source==='npcGear'){
    const available=INITIAL_NPC_GEAR.filter(id=>!s.npc.stolenGear.includes(id));
    if(available.length===0){s.searchedSources.push('npcGear');s.lastEvent='對方身上的可取裝備已經沒有剩下的了。';return null;}
    const id=available[0]!;
    if(bagWeight(s.bag)+ITEMS[id]!.weight>15){s.lastEvent=`背包太重了，無法帶走「${ITEMS[id]!.name}」。`;return null;}
    s.npc.stolenGear.push(id);
    s.lootSearches[source]=(s.lootSearches[source]??0)+1;
    if(remainingSearches(s,source)===0&&!s.searchedSources.includes(source))s.searchedSources.push(source);
    s.bag[id]=(s.bag[id]??0)+1;
    s.lastEvent=`我取下了「${ITEMS[id]!.name}」。這東西有點重量。`;
    return {itemId:id,quantity:1,source};
  }
  const pool=LOOT_POOLS[source]??[];
  if(pool.length===0)return null;
  // 18% of successful finite searches yield a small amount of old currency.
  // Currency is not a backpack item and cannot be farmed after the source is exhausted.
  if(nextRand(s)<.18){
    const coins=2+Math.floor(nextRand(s)*4);
    s.economy.coins+=coins;
    s.lootSearches[source]=(s.lootSearches[source]??0)+1;
    if(remainingSearches(s,source)===0&&!s.searchedSources.includes(source))s.searchedSources.push(source);
    s.lastEvent=`我從現場找到 ${coins} 枚舊幣。這些零錢至少夠換一點補給。`;
    s.log.push(`搜查 ${source}：獲得 ${coins} 舊幣`);
    return null;
  }
  const itemId=pool[Math.floor(nextRand(s)*pool.length)]!;
  const def=ITEMS[itemId]!;
  if(bagWeight(s.bag)+def.weight>15){s.lastEvent=`我看到「${def.name}」，但背包快裝不下了。得先整理物品。`;return null;}
  if(def.type==='card'){
    const cardId=itemId==='card_question'?'question':itemId==='card_route'?'route':itemId==='card_pen'?'pen_thrust':'wrench_hit';
    if(!s.ownedCards[cardId])s.ownedCards[cardId]={copies:0,level:1};
    s.ownedCards[cardId]!.copies+=1;
    s.lastEvent=`竟然找到「${(CARDS[cardId]??ATTACK_CARDS[cardId])!.name}」的重複卡！已放入卡牌收藏庫。`;
  }else{
    s.bag[itemId]=(s.bag[itemId]??0)+1;
    s.lastEvent=`我仔細翻找，找到「${def.name}」。`;
  }
  s.lootSearches[source]=(s.lootSearches[source]??0)+1;
  if(remainingSearches(s,source)===0&&!s.searchedSources.includes(source))s.searchedSources.push(source);
  return {itemId,quantity:1,source};
};
const resolveOutcome=(s:GameState,outcome:Outcome)=>{
  s.outcome=outcome;s.mode='result';
  const npc=activeNpc(s),isAlley=s.stageId===2;
  if(outcome==='defeat'){
    s.player.health=1;
    applyHungerCost(s,HUNGER_DEFEAT_COST);
    ensureConditions(s).wounds=Math.max(1,s.conditions?.wounds??0);
    npc.remembers=Array.from(new Set([...npc.remembers,isAlley?'alley_defeat':'defeated_player']));
    npc.adaptations.talk=Math.min(12,(npc.adaptations.talk??0)+3);
    const clueNo=(npc.playerDefeats??0)+1;
    npc.playerDefeats=clueNo;
    const fragments=[
      '我終於注意到，管理員每次接近對講機前都會先看向側門。',
      '管理員對「失蹤員工」的名字反應異常，他似乎知道更多內情。',
      '我想起牆上的排班表：夜班的巡邏時間其實很規律。',
      '管理員真正害怕的似乎不是陌生人，而是出貨紀錄被查出問題。',
      '我逐漸摸清對方說話時避開的敏感話題。',
    ];
    const alleyFragments=[
      '巷口的守望者始終盯著排水溝。他大概怕有人從那個方向靠近。',
      '那名目擊者說的車號有個數字和倉庫紀錄對不上。',
      '我發現舊電話亭後面的鐵梯可以躲過第一輪巡邏。',
      '守望者聽到公寓兩個字，表情明顯變了。',
      '牆上的拖行痕跡被人故意遮住，這更能確定目擊者沒有說完。',
    ];
    const clue=(isAlley?alleyFragments:fragments)[(clueNo-1)%(isAlley?alleyFragments:fragments).length]!+`（第 ${clueNo} 次失敗反思）`;
    s.clues.push(clue);
    s.insightByEnemy??={};
    s.insightByEnemy[currentEnemyId(s)]=6; // Only the defeated opponent grants this one-time bonus
    s.lastEvent=`我失敗了，但想明白了一件事：${clue} 下一次首次關鍵判定額外 +6 個百分點。`;
  }else if(outcome==='retreat'){
    npc.remembers=Array.from(new Set([...npc.remembers,isAlley?'alley_retreat':'player_retreat']));
    s.insightByEnemy??={};
    s.insightByEnemy[currentEnemyId(s)]=Math.max(s.insightByEnemy[currentEnemyId(s)]??0,2);
    s.lastEvent='我先撤退了。雖然沒弄清全部情況，至少記住了一點動線。下次首次關鍵判定可獲得 +2 個百分點；多次撤退無法疊加這項加成。';
  }else{
    const mission=s.stageId===2?2:1;
    awardExperience(s,`mission:win:${mission}`,24);
    if(!s.chapterProgress.completed.includes(mission))s.chapterProgress.completed.push(mission);
    s.chapterProgress.completed.sort((a,b)=>a-b);
    s.chapterProgress.unlocked=Math.max(s.chapterProgress.unlocked,Math.min(12,mission+1));
    npc.remembers=Array.from(new Set([...npc.remembers,isAlley?'alley_victory':'player_victory']));
    if(isAlley){
      const clue='後巷目擊者留下的線索指向一棟無人接聽的公寓，以及凌晨出入的深色廂型車。';
      if(!s.clues.includes(clue))s.clues.push(clue);
      s.lastEvent='我離開了那條暗巷，取得了通往第三關「無人接聽」的新線索。目擊者現在知道我會再回來。';
    }else s.lastEvent='我成功離開了倉庫。這次找到的物資都還在，應該回去整理一下。';
  }
  s.log.push(`${outcome==='victory'?'任務成功':outcome==='defeat'?'戰敗':'主動撤退'}：第 ${s.attempt} 次挑戰。`);
};
export const gameReducer=(state:GameState,action:GameAction):GameState=>{
  if(action.type==='RESET')return makeInitialState();
  if(action.type==='SELECT_PROFESSION'){
    // Preserve the one-time chosen shelter when the existing profession screen finishes.
    if(state.mode!=='home'||state.profession!==null||state.onboarding.phase!=='complete')return state;
    return {...makeInitialState(action.profession),onboarding:state.onboarding,
      shelterOwned:normalizeShelterOwned(state.shelterOwned),
      shelterBuildOrder:normalizeShelterBuildOrder(state.shelterBuildOrder)};
  }
  if(action.type==='SHELTER_DEMO_SET_ORDER'||action.type==='SHELTER_DEMO_ADD_NEXT'||
     action.type==='SHELTER_DEMO_TOGGLE'||action.type==='SHELTER_DEMO_SET_OWNED'){
    // Prototype sandbox may show the warehouse even if the player chose an apartment/bunker.
    // Never mutate during missions or unfinished onboarding; never alter selected shelter.
    if(state.mode!=='home'||state.onboarding.phase!=='complete'||!state.onboarding.shelter)return state;
    const owned=normalizeShelterOwned(state.shelterOwned);
    const order=normalizeShelterBuildOrder(state.shelterBuildOrder);
    if(action.type==='SHELTER_DEMO_SET_ORDER'){
      const nextOrder=normalizeShelterBuildOrder(action.order);
      return nextOrder.every((id,i)=>id===order[i])?state:{...state,shelterBuildOrder:nextOrder};
    }
    if(action.type==='SHELTER_DEMO_ADD_NEXT'){
      const id=nextShelterBuildItem(owned,order);
      return id?{...state,shelterOwned:normalizeShelterOwned([...owned,id]),shelterBuildOrder:order}:state;
    }
    if(action.type==='SHELTER_DEMO_TOGGLE'){
      if(!isShelterFurnitureId(action.furnitureId))return state;
      const next=owned.includes(action.furnitureId)
       ?owned.filter(id=>id!==action.furnitureId)
       :normalizeShelterOwned([...owned,action.furnitureId]);
      return {...state,shelterOwned:next,shelterBuildOrder:order};
    }
    const nextOwned=normalizeShelterOwned(action.owned);
    const nextOrder=action.order===undefined?order:normalizeShelterBuildOrder(action.order);
    if(nextOwned.length===owned.length&&nextOwned.every((id,i)=>id===owned[i])&&
       nextOrder.every((id,i)=>id===order[i]))return state;
    return {...state,shelterOwned:nextOwned,shelterBuildOrder:nextOrder};
  }
  if(action.type==='ONBOARDING_STORY_NEXT'){
    if(state.onboarding.phase!=='story')return state;
    const next=state.onboarding.storyPage+1;
    return {...state,onboarding:next>=INTRO_STORY_PAGES.length
      ? {...state.onboarding,phase:'tutorial',storyPage:INTRO_STORY_PAGES.length-1,tutorialStep:0}
      : {...state.onboarding,storyPage:next}};
  }
  if(action.type==='ONBOARDING_STORY_SKIP'){
    if(state.onboarding.phase!=='story')return state;
    return {...state,onboarding:{...state.onboarding,phase:'tutorial',tutorialStep:0}};
  }
  if(action.type==='ONBOARDING_TUTORIAL_NEXT'){
    if(state.onboarding.phase!=='tutorial'||state.onboarding.tutorialStep>=TUTORIAL_PLACEHOLDER_STEPS.length-1)return state;
    return {...state,onboarding:{...state.onboarding,tutorialStep:state.onboarding.tutorialStep+1}};
  }
  if(action.type==='ONBOARDING_TUTORIAL_DEFEAT'){
    // Fictional/scripted tutorial outcome; absolutely no real HP, hunger, XP, attempt or NPC mutation.
    if(state.onboarding.phase!=='tutorial'||state.onboarding.tutorialStep!==TUTORIAL_PLACEHOLDER_STEPS.length-1)return state;
    return {...state,onboarding:{...state.onboarding,phase:'shelter'}};
  }
  if(action.type==='ONBOARDING_SELECT_SHELTER'){
    if(state.onboarding.phase!=='shelter'||!isShelterId(action.shelterId))return state;
    return {...state,onboarding:{...state.onboarding,phase:'complete',shelter:action.shelterId}};
  }
  if(action.type==='WORLD_CLOCK_SYNC'){
   const now=getTaipeiClock(action.nowMs??Date.now());
   if(state.world.day===now.day&&state.world.minute===now.minute&&state.world.clockBasis==='taipei-realtime')return state;
   return {...state,world:{...state.world,...now,clockBasis:'taipei-realtime'}};
  }
  const s:GameState=structuredClone(state);
  switch(action.type){
    case 'SELECT_STAGE':{
      if(s.mode!=='home'||action.stageId>s.chapterProgress.unlocked)return state;
      s.stageId=action.stageId;
      return s;
    }
    case 'ENEMY_COUNTER_WINDUP':{
      if(s.mode!=='adventure'||s.enemyCounter?.phase!=='waiting')return state;
      s.enemyCounter.phase='windup';
      return s;
    }
    case 'ENEMY_COUNTER_THROW':{
      if(s.mode!=='adventure'||s.enemyCounter?.phase!=='windup')return state;
      s.enemyCounter.phase='throwing';
      s.enemyStrike={id:s.enemyCounter.id,itemId:s.enemyCounter.itemId,
        damage:s.enemyCounter.hit?Math.min(s.enemyCounter.damage,Math.max(0,s.player.health)):0,hit:s.enemyCounter.hit};
      return s;
    }
    case 'ENEMY_COUNTER_HIT':{
      if(s.mode!=='adventure'||s.enemyCounter?.phase!=='throwing')return state;
      s.enemyCounter.phase='hit';
      const {itemId,damage,hit}=s.enemyCounter;
      if(hit){
        const lost=Math.max(0,Math.min(s.player.health,damage));
        s.player.health=clamp(s.player.health-damage,0,s.player.maxHealth);
        let armorText='';
        if(lost>0){
          const conditions=ensureConditions(s);
          conditions.wounds=Math.min(6,conditions.wounds+1);
          ensureTownProgress(s);
          const part=applyArmorImpact(s,()=>nextRand(s));
          if(part)armorText=` ${ARMOR_SLOT_NAMES[part.slot]}的「${ITEMS[part.itemId]?.name??part.itemId}」受擊 ${part.hits}/10${part.changedStage?`，${ARMOR_DAMAGE_STAGES[part.stage]}`:''}。`;
        }
        s.lastEvent=`對方把「${ITEMS[itemId]?.name??'工具'}」扔向我。我被擊中，生命 -${lost}！${armorText}`;
        // Keep HIT state visible long enough for full-screen damage shake, even if lethal.
        // Defeat resolves after the final impact phase.
      }else s.lastEvent='對方扔來的物品擦身而過，我閃開了。';
      return s;
    }
    case 'ENEMY_COUNTER_FINISH':{
      if(s.mode!=='adventure'||s.enemyCounter?.phase!=='hit')return state;
      const fatal=s.player.health<=0;
      s.enemyCounter=null;s.enemyStrike=null;
      if(fatal)resolveOutcome(s,'defeat');
      return s;
    }
    case 'START_ATTEMPT':{
      if(!s.profession||s.mode==='adventure')return state;
      // Re-use the player's previous loadout: selected weapons remain with the player
      // or are re-withdrawn from storage if available and under the weight limit.
      for(const cardId of s.attackDeck){
        const itemId=ATTACK_CARDS[cardId]?.requiredItemId,def=itemId?ITEMS[itemId]:undefined;
        if(!def||(s.bag[itemId!]??0)>0||(s.warehouse[itemId!]??0)<=0)continue;
        if(bagWeight(s.bag)+def.weight>15)continue;
        s.warehouse[itemId!]=(s.warehouse[itemId!]??0)-1;if(s.warehouse[itemId!]===0)delete s.warehouse[itemId!];
        s.bag[itemId!]=(s.bag[itemId!]??0)+1;
      }
      s.attempt+=1;
      expirePerfectRepairs(s);
      if(s.stageId===2){if(!s.alleyNpc)s.alleyNpc={hostility:18,trust:12,met:0,adaptations:{},remembers:[],stolenGear:[]};s.alleyNpc.met+=1;}
      else s.npc.met+=1;
      s.mode='adventure';s.sceneId='gate';
      s.flags=[];s.searchedSources=[];s.lootSearches={};s.outcome=null;s.lastLoot=null;s.lastEvent=null;s.enemy=makeInitialEnemy(s.stageId??1);s.enemyStrike=null;s.enemyCounter=null;
      s.hand=[];s.discardPile=[];s.drawPile=[...s.activeDeck];
      drawCards(s,3);
      s.player.resource=clamp(s.player.resource+2,0,s.player.maxResource);
      s.log.push(`第 ${s.stageId===2?'二':'一'} 關、第 ${s.stageId===2?s.alleyNpc?.met:s.npc.met} 次進入${s.stageId===2?'後巷':'倉庫'}。`);
      return s;
    }
    case 'PREPARE_ATTACK_CARD':{
      if(s.mode!=='home')return state;
      const card=ATTACK_CARDS[action.cardId];
      if(!card||!s.ownedCards[card.id])return state;
      if(s.attackDeck.includes(card.id)){
        s.attackDeck=s.attackDeck.filter(id=>id!==card.id);
        s.lastEvent=`我先把「${card.name}」從這次準備的攻擊牌組移除。`;
        return s;
      }
      if(s.attackDeck.length>=MAX_ATTACK_DECK){
        s.lastEvent='最多只能準備五張攻擊型主動牌。';return s;
      }
      s.attackDeck.push(card.id);
      const status=attackStatus(s,card.id);
      if(!status.inBag&&status.inWarehouse){
        const item=ITEMS[card.requiredItemId]!;
        if(bagWeight(s.bag)+item.weight<=15){
          s.warehouse[item.id]=(s.warehouse[item.id]??0)-1;
          if(s.warehouse[item.id]===0)delete s.warehouse[item.id];
          s.bag[item.id]=(s.bag[item.id]??0)+1;
          s.lastEvent=`我把「${item.name}」放進了背包，準備使用「${card.name}」。`;
        }else s.lastEvent=`已加入「${card.name}」，但背包負重不足，無法帶上「${item.name}」。這張卡目前無效。`;
      }else if(status.inBag)s.lastEvent=`「${card.name}」已準備好，背包裡有對應的「${ITEMS[card.requiredItemId]!.name}」。`;
      else s.lastEvent=`已加入「${card.name}」，但缺少「${ITEMS[card.requiredItemId]!.name}」。進關卡若找到它，這張卡就能使用。`;
      return s;
    }
    case 'CHOOSE':{
      if(s.mode!=='adventure'||s.enemyCounter||s.sceneId==='confrontation'&&s.enemy.health<=0)return state;
      s.enemyStrike=null;
      const npc=activeNpc(s);
      const choice=getVisibleActions(s).find(c=>c.id===action.choiceId);
      if(!choice)return state;
      if(choice.attackCardId&&(!s.attackDeck.includes(choice.attackCardId)||!attackStatus(s,choice.attackCardId).inBag))return state;
      const card=action.skillId?CARDS[action.skillId]:undefined;
      const skill=card&&isSkillCompatible(choice,card)&&s.hand.includes(card.id)&&s.player.resource>=card.resourceCost?card:undefined;
      const preview=calculateActionPreview(s,choice,skill?.id??null);
      applyHungerCost(s,preview.hungerCost);
      s.player.stamina=preview.projectedStamina;
      s.player.courage=preview.projectedCourage;
      s.player.resource=clamp(s.player.resource-preview.resourceCost,0,s.player.maxResource);
      s.lastLoot=null;
      if(skill){
        s.hand=s.hand.filter(id=>id!==skill.id);
        s.discardPile.push(skill.id);
        drawCards(s,1);
      }
      const isSuccess=preview.chance===100 || nextRand(s)*100<preview.chance;
      awardExperience(s,`action:${s.stageId??1}:${choice.id}`,isSuccess?5:2);
      if(preview.chance<100&&(s.insightByEnemy?.[currentEnemyId(s)]??0)>0){
        s.insightByEnemy![currentEnemyId(s)]=0;
      }
      const suffix=skill?`（附加「${skill.name}」）`:'';
      s.log.push(`${choice.title}${suffix}：${isSuccess?'成功':'失敗'}，判定成功率 ${preview.chance}%`);
      const hostility=isSuccess?(choice.npcHostilitySuccess??0):(choice.npcHostilityFailure??0);
      npc.hostility=clamp(npc.hostility+hostility,0,100);
      const flags=isSuccess?choice.flagsOnSuccess:choice.flagsOnFailure;
      if(flags)s.flags=Array.from(new Set([...s.flags,...flags]));
      if(s.flags.includes('bluff_exposed'))npc.remembers=Array.from(new Set([...npc.remembers,'bluff_exposed']));
      if(s.flags.includes('caught_sneaking'))npc.remembers=Array.from(new Set([...npc.remembers,'caught_sneaking']));
      if(s.flags.includes('alley_spotted'))npc.remembers=Array.from(new Set([...npc.remembers,'alley_spotted']));
      if(choice.tags.includes('talk')&&!isSuccess)npc.adaptations.talk=Math.min(12,(npc.adaptations.talk??0)+2);
      if(s.profession==='journalist'&&choice.tags.includes('observe')&&isSuccess)s.player.resource=Math.min(s.player.maxResource,s.player.resource+1);
      if(s.profession==='courier'&&choice.tags.includes('run')&&isSuccess)s.player.resource=Math.min(s.player.maxResource,s.player.resource+1);
      if(s.profession==='infiltrator'&&choice.tags.includes('sneak')&&isSuccess)s.player.resource=Math.min(s.player.maxResource,s.player.resource+1);
      if(choice.attackCardId){
        if(!s.flags.includes('attacked_enemy'))s.flags.push('attacked_enemy');
        const cardName=ATTACK_CARDS[choice.attackCardId]?.name??choice.title;
        if(isSuccess){
          const damage=getAttackDamage(s,choice.attackCardId);
          s.enemy.health=clamp(s.enemy.health-damage,0,s.enemy.maxHealth);
          s.lastEvent=`我用「${cardName}」命中對方，造成 ${damage} 點傷害；對方剩下 ${s.enemy.health}/${s.enemy.maxHealth} 生命。`;
          if(s.enemy.health===0){
            rememberCombatDefeat(s,choice.attackCardId);
            s.flags=Array.from(new Set([...s.flags,'won_by_combat']));
            s.sceneId='loot';
            s.lastEvent+=' 對方倒在地上，終於失去抵抗能力。';
            return s;
          }
        }else s.lastEvent=`「${cardName}」失手了。我必須準備承受他的反擊。`;

        // One explicit enemy turn after an attempted weapon attack while the guard remains standing.
        // Items are drawn from his still-held gear; no infinite spam or inventory deletion.
        const available=(s.stageId===2?['wire_piece','flashlight','batteries']:['radio','flashlight','keyring']).filter(id=>!npc.stolenGear.includes(id));
        const itemId=available[Math.floor(nextRand(s)*available.length)]??'keyring';
        const hit=!isSuccess||nextRand(s)<.68;
        const rawDamage=itemId==='flashlight'?8:itemId==='radio'||itemId==='wire_piece'?6:4;
        const damage=hit?mitigateCounterDamage(rawDamage+Math.floor(npc.hostility/40),getEquippedDefense(s)):0;
        // Store the rolled attack once, then play it in distinct timed phases.
        // Health is only deducted at the on-screen impact; the player cannot bypass the queued counter.
        s.enemyCounter={id:s.attempt*1000+s.log.length,itemId,damage,hit,phase:'waiting'};
        s.lastEvent+=' 對方正準備反擊，我得提防他接下來的動作。';
        return s;
      }
      if(!isSuccess&&s.sceneId==='confrontation'&&!choice.attackCardId&&choice.tags.includes('talk')&&choice.successScene==='loot'){
        // One failed negotiation transitions into combat. The enemy gets their regular
        // wind-up/counter animation, not an instant "mission failed" popup.
        s.flags=Array.from(new Set([...s.flags,'negotiation_rejected']));
        const itemId=s.stageId===2?'wire_piece':'radio';
        const rawDamage=itemId==='radio'?6:5;
        s.enemyCounter={id:s.attempt*1000+s.log.length,itemId,damage:mitigateCounterDamage(rawDamage+Math.floor(npc.hostility/40),getEquippedDefense(s)),hit:true,phase:'waiting'};
        s.lastEvent='交涉失敗。對方再也不肯聽我的解釋，已經準備動手。我要想辦法防禦或反擊。';
        return s;
      }
      if(isSuccess&&choice.lootSource){
        s.lastLoot=addLoot(s,choice.lootSource);
        // 裝備屬於同一個 NPC 的持久資產，取完前可以繼續拿
        if(choice.lootSource==='npcGear'&&INITIAL_NPC_GEAR.every(id=>npc.stolenGear.includes(id))&&!s.searchedSources.includes('npcGear'))s.searchedSources.push('npcGear');
      }else{
        s.lastEvent=isSuccess?'我完成了這個行動。接下來該怎麼辦？':'事情沒有照我想的發展。我得面對新的局面。';
      }
      const outcome=isSuccess?choice.successOutcome:choice.failureOutcome;
      const nextScene=isSuccess?choice.successScene:choice.failureScene;
      if(outcome)resolveOutcome(s,outcome);
      else if(nextScene)s.sceneId=nextScene;
      // 有效關卡中的部分觀察行為恢復些許專屬資源，且不重複給予相同地點的情報
      if(isSuccess&&(choice.id==='gate_observe'||choice.id==='alley_gate_scan'))s.lastEvent='我看清楚了側門與巡邏路線。這或許能幫助下一步行動。';
      return s;
    }
    case 'RETREAT':{
      if(s.mode!=='adventure'||s.enemyCounter)return state;
      const preview=retreatPreview(s);
      applyHungerCost(s,preview.hungerCost);
      s.player.stamina=clamp(s.player.stamina-preview.staminaCost,0,s.player.maxStamina);
      s.player.courage=clamp(s.player.courage-preview.courageLoss,0,100);
      const passed=nextRand(s)*100<preview.chance;
      s.log.push(`嘗試撤退（${preview.chance}%）：${passed?'成功':'失敗'}`);
      if(passed){resolveOutcome(s,'retreat');}
      else {const npc=activeNpc(s);npc.hostility=clamp(npc.hostility+8,0,100);resolveOutcome(s,'defeat');}
      return s;
    }
    case 'RETURN_HUB':{
      if(s.mode!=='result')return state;
      const entries=Object.entries(s.bag);
      const protectedSet=new Set(s.protectedItems);
      // Weapons from the prepared attack deck count as part of the player's loadout.
      for(const cardId of s.attackDeck){
        const itemId=ATTACK_CARDS[cardId]?.requiredItemId;if(itemId)protectedSet.add(itemId);
      }
      for(const [id,qty] of entries){
        if(protectedSet.has(id)||!ITEMS[id])continue;
        const maxQty=Math.floor((s.warehouseCapacity-bagWeight(s.warehouse)+1e-8)/ITEMS[id]!.weight);
        const moved=Math.min(qty,Math.max(0,maxQty));
        if(moved>0){s.warehouse[id]=(s.warehouse[id]??0)+moved;s.bag[id]=qty-moved;if(s.bag[id]===0)delete s.bag[id];}
      }
      // Returning to the hub is not free healing. The player must use the inn,
      // supplies or clinic. Keep the one-HP defeat state until treatment.
      s.mode='home';s.lastEvent=bagWeight(s.bag)>0?'已自動整理戰利品；部分物品因保護設定或倉庫容量，仍保留在背包中。':'戰利品已自動入倉，常用裝備會保留在身上。';
      return s;
    }
    case 'MARKET_BUY_ITEM':
    case 'MARKET_SELL_ITEM':
    case 'MARKET_SELL':
    case 'MARKET_BUY':
      return resolveMarketAction(state,s,action);
    case 'TOWN_SERVICE':
    case 'CLINIC_BUY_ITEM':
    case 'CLINIC_ACCEPT_DAILY':
    case 'CLINIC_COMPLETE_DAILY':
    case 'TOWN_ACCEPT_QUEST':
    case 'TOWN_COMPLETE_QUEST':
    case 'REST_TOWN':
      return resolveTownAction(state,s,action);
    case 'ALLOCATE_POINT':
    case 'UPGRADE_CARD':
      return resolveGrowthAction(state,s,action);
    case 'EQUIP_ITEM':
    case 'UNEQUIP_ITEM':
    case 'PROTECT_ITEM':
    case 'DEPOSIT_ITEM':
    case 'WITHDRAW_ITEM':
    case 'USE_ITEM':
      return resolveInventoryAction(state,s,action);
    case 'DEBUG':{
      if(!import.meta.env.DEV)return state;
      if(action.patch.kind==='resource')s.player.resource=clamp(action.patch.value,0,s.player.maxResource);
      else if(action.patch.kind==='health')s.player.health=clamp(action.patch.value,1,s.player.maxHealth);
      else if(action.patch.kind==='stamina')s.player.stamina=clamp(action.patch.value,0,s.player.maxStamina);
      else s.player.courage=clamp(action.patch.value,0,100);
      return s;
    }
    default:return state;
  }
};
