import {describe,it,expect} from 'vitest';
import {createElement} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {readFileSync} from 'node:fs';
import ImpactBurst,{impactRays} from '../src/features/chapter/ImpactBurst';
import EnemyCounterProjectile from '../src/features/chapter/EnemyCounterProjectile';
import AttackProjectile from '../src/features/chapter/AttackProjectile';
import {DAMAGE_FEEDBACK_MS} from '../src/features/chapter/combatFeedbackTiming';
const read=(p:string)=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
describe('v0.8.70 combat polish',()=>{
 it('uses a deterministic bounded burst with stronger heavy accents',()=>{
  for(const damage of [1,7,8,99]){
   const rays=impactRays(damage);
   expect(rays).toEqual(impactRays(damage));
   expect(rays).toHaveLength(damage>=8?8:5);
   expect(rays.every(r=>Math.hypot(r.x,r.y)<=39)).toBe(true);
   const html=renderToStaticMarkup(createElement(ImpactBurst,{damage}));
   expect(html).toContain('data-impact-weight="'+(damage>=8?'heavy':'normal')+'"');
   expect((html.match(/<i /g)??[])).toHaveLength(rays.length);
  }
 });
 it('keeps attack artwork and direction from real origin to target',()=>{
  const html=renderToStaticMarkup(createElement(AttackProjectile,{flight:{id:1,kind:'pen',x:150,y:300,targetX:150,targetY:100}}));
  expect(html).toContain('--attack-angle:-90deg');expect(html).toContain('--attack-dy:-200px');
  expect(html).toContain('combat-projectile__trail');expect(html).toContain('鋼筆');
 });
 it('never exposes hit or evade outcome before counter commit, including accessible labels',()=>{
  for(const hit of [true,false]){
   const strike={id:1,itemId:'radio',hit,damage:hit?8:0};
   const before=renderToStaticMarkup(createElement(EnemyCounterProjectile,{strike,committed:false}));
   expect(before).not.toContain('data-combat-result');expect(before).not.toContain('enemy-counter__impact');
   expect(before).not.toContain('造成 8 點傷害');expect(before).not.toContain('沒有擊中');
   const after=renderToStaticMarkup(createElement(EnemyCounterProjectile,{strike,committed:true}));
   expect(after).toContain('data-combat-result="'+(hit?'hit':'evade')+'"');
  }
 });
 it('preserves combat timing and keeps motion decorative with reduced-motion fallback',()=>{
  expect(DAMAGE_FEEDBACK_MS).toEqual({incoming:2750,outgoing:2400,lethalHitPause:2850,enemyFallHold:2650});
  const css=read('src/styles/_v0855-lifecycle-performance-glow.scss').split('/* v0.8.70')[1]!;
  expect(css).toContain('v0870-weapon-flight 510ms');expect(css).toContain('v0870-hit-ray 240ms');
  expect(css).toContain('prefers-reduced-motion:reduce');
  expect(read('src/features/chapter/ImpactBurst.tsx')).not.toMatch(/Math.random|setTimeout\(|dispatch\(/);
  expect(read('scripts/perf/combat-journey.mjs')).toContain('!polish.earlyResult');
 });
});
