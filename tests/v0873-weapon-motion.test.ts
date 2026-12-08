import {describe,it,expect} from 'vitest';
import {createElement} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {readFileSync} from 'node:fs';
import {ATTACK_CARDS} from '../src/game/data/attacks';
import {WEAPON_MOTION,weaponMotion} from '../src/features/chapter/weaponMotion';
import AttackProjectile from '../src/features/chapter/AttackProjectile';
const read=(p:string)=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
describe('v0.8.73 weapon motion profiles',()=>{
 it('covers every actual weapon without altering the card catalog',()=>{
  expect(Object.keys(ATTACK_CARDS)).toHaveLength(11);
  for(const card of Object.values(ATTACK_CARDS)){
   expect(Object.hasOwn(WEAPON_MOTION,card.requiredItemId)).toBe(true);
   const html=renderToStaticMarkup(createElement(AttackProjectile,{flight:{id:1,kind:card.requiredItemId,x:150,y:300,targetX:150,targetY:100}}));
   expect(html).toContain('data-weapon-motion="'+weaponMotion(card.requiredItemId,0,-200).profile+'"');
   expect(html).toContain('--wm-y4:-200px');
  }
  expect(new Set(Object.values(WEAPON_MOTION)).size).toBe(5);
 });
 it('uses distinct deterministic intermediate trajectories, bounded lateral arcs and exact endpoints',()=>{
  for(const [dx,dy] of [[0,-200],[120,-500],[-30,60],[0,0]] as const){
   const profiles=['pen','wrench','camera','flashlight','hook'].map(id=>weaponMotion(id,dx,dy));
   expect(new Set(profiles.map(p=>JSON.stringify(p.frames))).size).toBe(5);
   for(const p of profiles){
    expect(p.frames).toHaveLength(5);
    expect(p.frames[0]?.x).toBeCloseTo(0);expect(p.frames[0]?.y).toBeCloseTo(0);
    expect(p.frames[4]?.x).toBeCloseTo(dx);expect(p.frames[4]?.y).toBeCloseTo(dy);
    for(const frame of p.frames){
     expect(Object.values(frame).every(Number.isFinite)).toBe(true);
     const lateral=Math.hypot(dx,dy)?Math.abs(frame.x*dy-frame.y*dx)/Math.hypot(dx,dy):0;
     expect(lateral).toBeLessThanOrEqual(24.00001);
    }
   }
  }
  expect(weaponMotion('unknown',1,2)).toEqual(weaponMotion('pen',1,2));
  expect(weaponMotion('constructor',1,2)).toEqual(weaponMotion('pen',1,2));
 });
 it('preserves CSS flight time and reduced motion, verifies five actual browser profiles and fresh document readiness',()=>{
  const css=read('src/styles/_v0855-lifecycle-performance-glow.scss').split('/* v0.8.73')[1]!;
  expect(css).toContain('v0873-weapon-flight 510ms');
  expect(css).toContain('prefers-reduced-motion:reduce');
  expect(css).not.toMatch(/Math.random|blur\(|filter:drop-shadow/);
  const edge=read('scripts/perf/combat-edge-journey.mjs');
  expect(edge).toContain("performance.timeOrigin!==");expect(edge).toContain("fixture mismatch");
  expect(edge).toContain("audit.profile===profile");expect(edge).toContain("audit.duration==='0.51s'");
  for(const card of ['camera_swing','flashlight_strike','hook_snap'])expect(read('scripts/perf/browser-smoke.mjs')).toContain(card);
 });
});
