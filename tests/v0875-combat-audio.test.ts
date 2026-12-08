import {describe,it,expect,vi,afterEach} from 'vitest';
import {COMBAT_VOICES} from '../src/audio/combatVoices';
import {committedCombatCue,weaponCue} from '../src/features/chapter/combatSound';
import {impactSnapshot} from '../src/features/chapter/impactMotion';
import {makeInitialState} from '../src/game/state/initial';
import {ATTACK_CARDS} from '../src/game/data/attacks';

describe('v0.8.75 combat audio',()=>{
 afterEach(async()=>{try{(await import('../src/audio/sound')).disposeAudio()}catch{}vi.unstubAllGlobals();vi.resetModules()});
 it('covers eleven actual weapons with five distinct launch voices and seven bounded result/phase voices',()=>{
  expect(Object.keys(COMBAT_VOICES)).toHaveLength(12);
  expect(new Set(Object.values(ATTACK_CARDS).map(c=>weaponCue(c.requiredItemId))).size).toBe(5);
  expect(new Set(Object.values(COMBAT_VOICES).map(v=>v.frequency)).size).toBe(12);
  for(const v of Object.values(COMBAT_VOICES)){expect(v.seconds).toBeLessThanOrEqual(.22);expect(v.noiseSeconds).toBeLessThanOrEqual(.20);expect(v.volume+v.noiseVolume).toBeLessThan(1)}
 });
 it('classifies only committed damage, miss, new counter phases and player evade; no preview/reload/duplicate',()=>{
  const s=makeInitialState('journalist');s.mode='adventure';s.sceneId='confrontation';
  const a=impactSnapshot(s),waiting={...a,counterId:1,counterPhase:'waiting'};
  expect(committedCombatCue(a,{...waiting,enemyHP:a.enemyHP-7},true)).toBe('hit');
  expect(committedCombatCue(a,{...waiting,enemyHP:a.enemyHP-8},true)).toBe('heavy');
  expect(committedCombatCue(a,waiting,true)).toBe('miss');
  expect(committedCombatCue(a,waiting,false)).toBeNull();
  const windup={...waiting,counterPhase:'windup'},throwing={...waiting,counterPhase:'throwing'};
  expect(committedCombatCue(waiting,windup,false)).toBe('windup');
  expect(committedCombatCue(windup,throwing,false)).toBe('throw');
  expect(committedCombatCue(throwing,{...throwing,counterPhase:'hit',counterHit:true,playerHP:a.playerHP-1},false)).toBe('incoming');
  expect(committedCombatCue(throwing,{...throwing,counterPhase:'hit',counterHit:false},false)).toBe('evade');
  expect(committedCombatCue(windup,windup,false)).toBeNull();
  expect(committedCombatCue(a,{...waiting,attempt:a.attempt+1},true)).toBeNull();
  expect(committedCombatCue(a,{...a,scene:'loot',enemyHP:0},true)).toBe('heavy');
 });
 it('uses the existing running graph, one shared short noise buffer and no cue downloads; skips mute, hidden and suspended',async()=>{
  vi.resetModules();
  const starts=vi.fn(),buffers=vi.fn((_channels:number,size:number)=>({getChannelData:()=>new Float32Array(size)}));
  const param=()=>({value:0,setValueAtTime:vi.fn(),setTargetAtTime:vi.fn(),exponentialRampToValueAtTime:vi.fn()});
  const source=()=>({connect:vi.fn(),start:starts,stop:vi.fn()});
  const ctx={state:'running',sampleRate:8000,currentTime:0,destination:{},close:vi.fn(async()=>{}),
   createDynamicsCompressor:()=>({threshold:param(),knee:param(),ratio:param(),attack:param(),release:param(),connect:vi.fn()}),
   createGain:()=>({gain:param(),connect:vi.fn()}),createOscillator:()=>({...source(),frequency:param(),type:''}),
   createBuffer:buffers,createBufferSource:()=>({...source(),buffer:null}),createBiquadFilter:()=>({connect:vi.fn(),frequency:param(),type:''})};
  const Constructor=vi.fn(function(){return ctx}),fetcher=vi.fn();
  const doc={visibilityState:'visible'};
  vi.stubGlobal('window',{dispatchEvent:vi.fn()});vi.stubGlobal('document',doc);
  vi.stubGlobal('localStorage',{getItem:()=>null,setItem:vi.fn()});
  vi.stubGlobal('AudioContext',Constructor);vi.stubGlobal('fetch',fetcher);
  const audio=await import('../src/audio/sound');
  audio.playCombatCue('hit');expect(Constructor).not.toHaveBeenCalled();
  audio.playCue('impact');starts.mockClear();buffers.mockClear();
  audio.playCombatCue('heavy');audio.playCombatCue('evade');
  expect(starts).toHaveBeenCalledTimes(4);expect(buffers).toHaveBeenCalledTimes(1);expect(buffers).toHaveBeenCalledWith(1,2000,8000);
  expect(fetcher).not.toHaveBeenCalled();
  audio.updateAudioSettings({muted:true});audio.playCombatCue('hit');
  audio.updateAudioSettings({muted:false});doc.visibilityState='hidden';audio.playCombatCue('hit');
  doc.visibilityState='visible';ctx.state='suspended';audio.playCombatCue('hit');
  ctx.state='running';audio.updateAudioSettings({effects:0});audio.playCombatCue('hit');
  expect(starts).toHaveBeenCalledTimes(4);
 });
});
