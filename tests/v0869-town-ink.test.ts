import {describe,it,expect} from 'vitest';
import {readFileSync} from 'node:fs';
import {TOWN_INK_EXIT_MS,TOWN_INK_ARRIVAL_MS} from '../src/features/town/townInkTransition';
const read=(p:string)=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
describe('v0.8.69 town ink fade-through',()=>{
 it('keeps the visual budget bounded and removes the obsolete reveal and curtains from live routes',()=>{
  expect(TOWN_INK_EXIT_MS+TOWN_INK_ARRIVAL_MS).toBe(380);
  const overview=read('src/features/town/TownOverviewPage.tsx'),district=read('src/features/town/TownDistrictPage.tsx');
  expect(overview).not.toMatch(/getTownOverviewShiftRows|city-overview-reveal|city-overview-return-curtain/);
  expect(district).not.toContain('city-district-return-curtain');
  for(const src of [overview,district]){expect(src).toContain('town-ink-veil');expect(src).toContain('if(!effectsEnabled)finish()');expect(src).toContain('TOWN_INK_EXIT_MS')}
  expect(overview).toContain('requested.current');expect(district).toContain('returningRef.current');
 });
 it('uses one local compositor veil, not full-screen filters or split art movement',()=>{
  const css=read('src/styles/_v0855-lifecycle-performance-glow.scss').split('/* v0.8.69')[1]!.split('/* v0.8.70')[0]!;
  expect(css).toContain('v0869-ink-out 160ms');expect(css).toContain('v0869-ink-in 220ms');
  expect(css).toContain('pointer-events:none');expect(css).toContain('prefers-reduced-motion:reduce');
  expect(css).not.toMatch(/blur\(|clip-path:|backdrop-filter:|box-shadow:/);
 });
 it('keeps the existing service actions and geometry, adds real browser coverage',()=>{
  const district=read('src/features/town/TownDistrictPage.tsx');
  expect(district).toContain('useMeasuredStage<HTMLDivElement>(projectDistrictStage)');
  expect(district).toContain("dispatch({type:'TOWN_SERVICE',serviceId})");
  expect(read('scripts/perf/browser-smoke.mjs')).toContain('report.townInk=await townInkJourney');
 });
});
