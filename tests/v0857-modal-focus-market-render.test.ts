import {CURRENT_RELEASE} from './releaseContract';
import {describe,expect,it} from 'vitest';
import {readFileSync} from 'node:fs';
import {resolveModalTabWrap} from '../src/hooks/modalFocusNavigation';
import {makeInitialState} from '../src/game/state/initial';
import {gameReducer} from '../src/game/engine/resolve';
import {MARKET_VISUAL_TEST_OFFERS} from '../src/features/market/marketVisualTestOffers';

const read=(path:string)=>readFileSync(new URL('../'+path,import.meta.url),'utf8');

describe('v0.8.57 — focus lifecycle and market re-render optimization',()=>{
 it('wraps first/last or escaped Tab focus without hijacking native interior tab order',()=>{
  expect(resolveModalTabWrap(3,0,true)).toBe(2);
  expect(resolveModalTabWrap(3,2,false)).toBe(0);
  expect(resolveModalTabWrap(3,-1,true)).toBe(2);
  expect(resolveModalTabWrap(3,-1,false)).toBe(0);
  expect(resolveModalTabWrap(3,1,false)).toBeNull();
  expect(resolveModalTabWrap(3,1,true)).toBeNull();
  expect(resolveModalTabWrap(0,-1,true)).toBeNull();
  expect(resolveModalTabWrap(0,-1,false)).toBeNull();
  expect(resolveModalTabWrap(1,0,true)).toBe(0);
  expect(resolveModalTabWrap(1,0,false)).toBe(0);
 });
 it('closes with latest prop callback without reinstalling capture listener, cancels pending RAF, restores focus',()=>{
  const hook=read('src/hooks/useModalFocus.ts');
  for(const token of [
   'const dismissRef=useRef(onDismiss)',
   'dismissRef.current=onDismiss',
   'resolveModalTabWrap(items.length,currentIndex,event.shiftKey)',
   "document.addEventListener('keydown',keydown,true)",
   "document.removeEventListener('keydown',keydown,true)",
   "if(event.key==='Escape')",
   'cancelAnimationFrame(focusFrame)',
   'if(previous?.isConnected)previous.focus({preventScroll:true})',
   '},[open,requestFrame])',
  ])expect(hook).toContain(token);
  expect(hook).not.toContain('[open,onDismiss,requestFrame]');
  expect(read('src/hooks/usePageLifecycle.ts')).toContain('cancelAnimationFrame(id)');
 });
 it('protects all seven standalone mission and town dialogs with actual ARIA modal refs',()=>{
  const paths=[
   'src/features/chapter/FieldBagDialog.tsx',
   'src/features/chapter/RetreatDialog.tsx',
   'src/features/settings/GameSettingsDialog.tsx',
   'src/features/town/TownFacilityDialog.tsx',
   'src/features/town/ClinicDialog.tsx',
   'src/features/town/InnRestDialog.tsx',
   'src/features/town/WorkshopDialog.tsx',
  ];
  for(const path of paths){
   const source=read(path);
   expect(source).toMatch(/useModalFocus<(HTMLElement|HTMLDivElement)>\(true,onClose\)/);
   expect(source).toContain('ref={dialogRef} tabIndex={-1}');
   expect(source).toContain('aria-modal="true"');
   expect(source).not.toContain("document.addEventListener('keydown'");
   expect(source).not.toContain("window.addEventListener('keydown'");
  }
  const portalPaths=paths.filter(x=>!x.includes('GameSettingsDialog')&&!x.includes('RetreatDialog'));
  for(const path of portalPaths)expect(read(path)).toContain('createPortal(');
  expect(read('src/features/town/TownFacilityDialog.tsx')).toContain('公告欄委託');
  expect(read('src/features/chapter/FieldBagDialog.tsx')).toContain('dispatch(a)');
 });
 it('keeps four inline chapter hooks unconditional and traps real non-portal panels',()=>{
  const c=read('src/features/chapter/ChapterPage.tsx');
  for(const k of [
   'useModalFocus<HTMLElement>(confirmLootExit',
   'useModalFocus<HTMLDivElement>(showHand&&!!chosenId',
   'useModalFocus<HTMLElement>(skillPrompt',
   'useModalFocus<HTMLDivElement>(showStory',
   'ref={lootDialogRef} tabIndex={-1}',
   'ref={skillDialogRef} tabIndex={-1}',
   'ref={promptDialogRef} tabIndex={-1}',
   'ref={storyDialogRef} tabIndex={-1}',
  ])expect(c).toContain(k);
  expect(c.indexOf('const lootDialogRef=')).toBeLessThan(c.indexOf("if(!s.profession)return"));
  expect(c).toContain("dispatch({type:'CHOOSE',choiceId:");
  expect(c).toContain('showBag&&<FieldBagDialog');
  expect(c).toContain('showRetreat&&<RetreatDialog');
 });
 it('memoizes actual market stock inputs rather than rerendering catalog on unrelated world time sync',()=>{
  const c=read('src/features/market/BlackMarketPage.tsx');
  expect(c).toContain('const offers=useMemo<Offer[]>(()=>');
  expect(c).toContain('const currentBagWeight=useMemo(()=>bagWeight(s.bag),[s.bag])');
  expect(c).toContain('const equipped=useMemo(()=>Object.values(s.equipment),[s.equipment])');
  expect(c).not.toContain('},[mode,vendor.id,s])');
  for(const token of ['s.mode','s.ownedCards','s.bag','s.warehouse','s.equipment',
   's.attackDeck','s.protectedItems','s.economy.coins','s.economy.marketStock','currentBagWeight'])
   expect(c.slice(c.indexOf('},[mode,vendor.id,'),c.indexOf('},[mode,vendor.id,')+220)).toContain(token);
  expect(c).toContain('const selected=useMemo(()=>offers.find');
  expect(c).toContain('getScheduledVendor(s.world.minute)');
  expect(c).toContain('MARKET_VISUAL_TEST_OFFERS');
  expect(c).toContain('getVendorStockKey(vendor.id,item.id)');
  expect(MARKET_VISUAL_TEST_OFFERS).toHaveLength(2);
  expect(MARKET_VISUAL_TEST_OFFERS.every(x=>!x.canTrade)).toBe(true);
 });
 it('keeps market preload recovery key-bound and loading action stable',()=>{
  const c=read('src/features/market/useMarketSceneLoad.ts');
  for(const token of ['const key=sceneAssets.join',
   'let active=true,settled=false','img.decode().then(completeOne)',
   "setSnapshot({key,status:'error'})",'window.setTimeout(fail,15_000)',
   'active=false','img.onload=null;img.onerror=null','window.clearTimeout(timeout)',
   'const retry=useCallback(()=>','},[key])',
   'setAttempt(i=>i+1)',
   "snapshot.key===key?snapshot.status:'loading'"])
   expect(c).toContain(token);
  const screen=read('src/features/market/MarketLoadingScreen.tsx');
  expect(screen).toContain('const MarketLoadingScreen=memo(function MarketLoadingScreen');
  expect(screen).toContain('export default MarketLoadingScreen;');
  expect(screen).toContain('onClick={onRetry}');
  expect(screen).toContain("role={status==='error'?'alert':'status'}");
 });
 it('preserves game rules, restored two chapters, art and storage contract',()=>{
  const s=makeInitialState('journalist');
  expect(s.economy.coins).toBe(9999);
  expect(s.chapterProgress.unlocked).toBe(1);
  expect(gameReducer(s,{type:'SELECT_STAGE',stageId:2})).toBe(s);
  expect(read('src/game/state/storage.ts')).toContain('ember-chronicles-prototype-v1');
  expect(read('src/features/chapter/ChapterPage.tsx')).toContain('useScheduledTimeouts()');
  expect(read('src/styles/main.scss').trimEnd()).toMatch(/@import "v0855-lifecycle-performance-glow";$/);
  expect(JSON.parse(read('package.json')).version).toBe(CURRENT_RELEASE);
  expect(JSON.parse(read('package-lock.json')).packages[''].version).toBe(CURRENT_RELEASE);
 });
});
