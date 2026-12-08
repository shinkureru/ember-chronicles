import {describe,it,expect} from 'vitest';
import {createElement} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {readFileSync} from 'node:fs';
import EnemyPresence from '../src/features/chapter/EnemyPresence';
import {enemyReaction,enemyPose,ENEMY_REACTION_MS} from '../src/features/chapter/enemyMotion';
const read=(p:string)=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
describe('v0.8.74 committed actor poses',()=>{
 it('distinguishes normal, heavy, failed attack and no new committed attack without guessing RNG',()=>{
  expect(enemyReaction(28,21,true,'waiting')).toBe('normal');
  expect(enemyReaction(28,20,true,'waiting')).toBe('heavy');
  expect(enemyReaction(28,28,true,'waiting')).toBe('evade');
  expect(enemyReaction(28,28,false,'waiting')).toBeNull();
  expect(enemyReaction(28,28,true,null)).toBeNull();
  expect(enemyReaction(28,28,true,'throwing')).toBeNull();
  expect(enemyReaction(1,0,true,null)).toBeNull();
  expect(enemyReaction(1,5,true,'waiting')).toBeNull();
  expect(Math.max(...Object.values(ENEMY_REACTION_MS))).toBeLessThan(500);
 });
 it('counter phases override local recoil; fallen is final; phase completion returns idle',()=>{
  expect(enemyPose(20,'waiting','heavy')).toBe('heavy');
  expect(enemyPose(20,'windup','heavy')).toBe('windup');
  expect(enemyPose(20,'throwing','heavy')).toBe('throwing');
  expect(enemyPose(20,'hit','evade')).toBe('recover');
  expect(enemyPose(20,null,null)).toBe('idle');
  expect(enemyPose(0,'throwing','heavy')).toBe('fallen');
 });
 it('keeps original SVG, stable combat target, counter phase and static death on SSR',()=>{
  for(const [health,counterPhase,pose] of [[28,null,'idle'],[21,'windup','windup'],[21,'throwing','throwing'],[21,'hit','recover'],[0,null,'fallen']] as const){
   const html=renderToStaticMarkup(createElement(EnemyPresence,{health,maxHealth:28,name:'阿忠',counterPhase}));
   expect(html).toContain('data-combat-target="true"');
   expect(html).toContain('data-enemy-pose="'+pose+'"');
   expect(html).toContain('viewBox="0 0 220 310"');
  }
  const css=read('src/styles/_v0855-lifecycle-performance-glow.scss').split('/* v0.8.74')[1]!;
  expect(css).toContain('v0874-fall 1700ms');expect(css).toContain('prefers-reduced-motion:reduce');
  expect(css).toContain('data-enemy-effects="false"');expect(css).not.toMatch(/filter:brightness|Math.random|blur\(/);
  const chapter=read('src/features/chapter/ChapterPage.tsx');
  expect(chapter).toContain('attackCommit={attackCommit}');expect(chapter).toContain("counterPhase={s.enemyCounter?.phase??null}");
  expect(read('scripts/perf/combat-edge-journey.mjs')).toContain("audit.poses[pose]===(reduced?'none':animations[pose])");
  expect(read('scripts/perf/browser-smoke.mjs')).toContain("edge(1,'journalist','pen_thrust',10,null,'miss')");
 });
});
