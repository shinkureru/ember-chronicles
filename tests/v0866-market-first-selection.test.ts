import {describe,it,expect} from 'vitest';
import {readFileSync} from 'node:fs';
import {createElement} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import GoldRaritySparks from '../src/components/ui/GoldRaritySparks';
const read=(p:string)=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
describe('v0.8.66 cold market selection cost and fail-closed diagnostics',()=>{
 it('retains the same original star fields and memoizes the decoration',()=>{
  expect(GoldRaritySparks.$$typeof).toBe(Symbol.for('react.memo'));
  const gold=renderToStaticMarkup(createElement(GoldRaritySparks,{rarity:'gold'}));
  expect((gold.match(/class="market-gold-bloom"/g)??[])).toHaveLength(5);
  expect((gold.match(/class="market-gold-spark market-gold-spark--/g)??[])).toHaveLength(8);
  const page=read('src/features/market/BlackMarketPage.tsx');
  expect(page).toContain('{offer.previewRarity&&<GoldRaritySparks rarity={offer.previewRarity}/>}');
  expect(page).not.toContain('offer.previewRarity&&selected&&<GoldRaritySparks');
 });
 it('hides/pauses unselected preview fields and uses both original colored SVGs without CSS masks or filters',()=>{
  const css=read('src/styles/_v0855-lifecycle-performance-glow.scss').split('/* v0.8.66 first-selection cost:')[1]!;
  expect(css).toContain(':not(.is-selected) .market-gold-sparks');
  expect(css).toContain('visibility:hidden');
  expect(css).toContain('animation-play-state:paused!important');
  expect(css).toContain('mask-image:none;filter:none');
  expect(css).toContain('v0853-gold-sparkle-a.svg');
  expect(css).toContain('v0853-gold-sparkle-b.svg');
 });
 it('keeps the failed cold sample, gathers remaining diagnostics and still fails the job',()=>{
  const s=read('scripts/perf/browser-smoke.mjs');
  expect(s).toContain('repeatedGold?100:350');
  expect(s).toContain('repeatedGold?120:400');
  expect(s).toContain('budgetFailures.push(error.message)');
  expect(s).toContain('report.samples.push(error.metrics)');
  expect(s.indexOf('if(budgetFailures.length)throw')).toBeGreaterThan(s.indexOf('report.combatJourney='));
 });
});
