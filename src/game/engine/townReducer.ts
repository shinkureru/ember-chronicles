import {CLINIC_SUPPLIES,clinicBuyBlock,clinicUnitPrice,clinicQuestBlock,ensureClinicProgress,getClinicQuest} from './clinic';
import {TOWN_QUESTS,townQuestReady} from '../data/town';
import {applyTownService,ensureTownProgress} from './townActions';
import {awardExperience} from './progression';
import {ITEMS} from '../data/items';
import {applyHungerCost,HUNGER_CLINIC_PURCHASE_COST,HUNGER_QUEST_HANDIN_COST} from './hungerCosts';
import type {GameState} from '../types';
import type {GameAction} from './actions';

type DomainAction=Extract<GameAction,{type:'TOWN_SERVICE'|'CLINIC_BUY_ITEM'|'CLINIC_ACCEPT_DAILY'|'CLINIC_COMPLETE_DAILY'|'TOWN_ACCEPT_QUEST'|'TOWN_COMPLETE_QUEST'|'REST_TOWN'}>;
/** Internal domain handler: s is the reducer-owned draft, state is the untouched input.
 * Rejected actions return state; successful changes or existing feedback-only paths return s.
 * Never call this from UI or mutate the original state. */
export function resolveTownAction(state:GameState,s:GameState,action:DomainAction):GameState{
  switch(action.type){
    case 'TOWN_SERVICE':{
       if(!applyTownService(s,action.serviceId,action.attribute,action.itemId))return state;
      awardExperience(s,`town:${action.serviceId}`,6);
      return s;
    }
    case 'CLINIC_BUY_ITEM':{
      if(clinicBuyBlock(s,action.itemId))return state;
      const item=CLINIC_SUPPLIES.find(x=>x.id===action.itemId)!;
      const price=clinicUnitPrice(s,item.id);
      ensureTownProgress(s);
      const clinic=ensureClinicProgress(s);
      const stockKey=`${s.world.day}:${item.id}`;
      s.economy.coins-=price;
      clinic.purchases[stockKey]=(clinic.purchases[stockKey]??0)+1;
      s.bag[item.id]=(s.bag[item.id]??0)+1;
      s.town!.visits.clinic=(s.town!.visits.clinic??0)+1;
      s.lastEvent=`我向診所購買了「${ITEMS[item.id]?.name}」，花費 ${price} 枚舊幣。`;
      awardExperience(s,`clinic:buy:${item.id}`,5);
      applyHungerCost(s,HUNGER_CLINIC_PURCHASE_COST);
      return s;
    }
    case 'CLINIC_ACCEPT_DAILY':{
      if(clinicQuestBlock(s,false))return state;
      ensureTownProgress(s);
      const clinic=ensureClinicProgress(s),q=getClinicQuest(s);
      clinic.acceptedDay=s.world.day;
      s.lastEvent=`我接下診所今日委託「${q.title}」。`;
      awardExperience(s,'clinic:accept-daily',4);
      return s;
    }
    case 'CLINIC_COMPLETE_DAILY':{
      if(clinicQuestBlock(s,true))return state;
      ensureTownProgress(s);
      const clinic=ensureClinicProgress(s),q=getClinicQuest(s);
      let remaining:number=q.quantity;
      for(const storage of [s.bag,s.warehouse]){
        const qty=Math.min(remaining,storage[q.id]??0);
        if(qty){storage[q.id]=(storage[q.id]??0)-qty;remaining-=qty;if(storage[q.id]===0)delete storage[q.id];}
      }
      if(remaining!==0)throw Error('clinic quest inventory mismatch');
      clinic.completedDay=s.world.day;
      clinic.favor=Math.min(30,clinic.favor+q.favor);
      s.economy.coins+=q.coins;
      s.town!.visits.clinic=(s.town!.visits.clinic??0)+1;
      s.lastEvent=`我完成「${q.title}」，取得 ${q.coins} 舊幣，診所好感 +${q.favor}；藥品折扣改善了。`;
      awardExperience(s,'clinic:complete-daily',14);
      applyHungerCost(s,HUNGER_QUEST_HANDIN_COST);
      return s;
    }
    case 'TOWN_ACCEPT_QUEST':{
      if(s.mode!=='home')return state;
      const quest=TOWN_QUESTS.find(q=>q.id===action.questId),town=ensureTownProgress(s);
      if(!quest||town.quests[quest.id])return state;
      town.quests[quest.id]='accepted';
      s.lastEvent=`我接下了「${quest.title}」。完成條件後，再回公告欄交付即可。`;
      s.log.push(`承接委託：${quest.title}`);
      awardExperience(s,`quest:accept:${quest.id}`,8);
      return s;
    }
    case 'TOWN_COMPLETE_QUEST':{
      if(s.mode!=='home')return state;
      const quest=TOWN_QUESTS.find(q=>q.id===action.questId),town=ensureTownProgress(s);
      if(!quest||town.quests[quest.id]!=='accepted'||!townQuestReady(s,quest))return state;
      if(quest.requirement.kind==='item'){
        const id=quest.requirement.itemId??'',qty=quest.requirement.quantity??1;
        let left=qty;
        for(const bucket of [s.bag,s.warehouse]){
          const n=Math.min(left,bucket[id]??0);bucket[id]=(bucket[id]??0)-n;
          if(bucket[id]===0)delete bucket[id];left-=n;
        }
        if(left!==0)throw Error('Quest inventory preview drift');
      }
      town.quests[quest.id]='completed';
      s.economy.coins+=quest.rewardCoins;
      s.player.attributes[quest.rewardAttribute]=Math.min(20,s.player.attributes[quest.rewardAttribute]+1);
      s.lastEvent=quest.ending+` 得到 ${quest.rewardCoins} 舊幣及一項永久屬性成長。`;
      s.log.push(`委託完成：「${quest.title}」。`);
      awardExperience(s,`quest:complete:${quest.id}`,22);
      applyHungerCost(s,HUNGER_QUEST_HANDIN_COST);
      return s;
    }
    case 'REST_TOWN':{
       if(!applyTownService(s,'rest_cot'))return state;
      awardExperience(s,'town:rest_cot',6);
      return s;
    }
  }
}
