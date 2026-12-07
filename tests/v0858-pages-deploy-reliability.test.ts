import {CURRENT_RELEASE} from './releaseContract';
import {describe,it,expect} from 'vitest';
import {readFileSync} from 'node:fs';

const read=(p:string)=>readFileSync(new URL('../'+p,import.meta.url),'utf8');

describe('GitHub Pages deployment reliability after v0.8.58',()=>{
 const yaml=read('.github/workflows/deploy.yml');
 const validate=read('.github/workflows/validate-pr.yml');
 it('splits Pages upload and deploy into separate jobs so rerunning only deploy cannot create a duplicate artifact',()=>{
  expect(yaml).toContain('  build:\n    runs-on: ubuntu-latest');
  expect(yaml).toContain('  deploy:\n    needs: build');
  const build=yaml.slice(yaml.indexOf('  build:'),yaml.indexOf('  deploy:'));
  const deploy=yaml.slice(yaml.indexOf('  deploy:'));
  expect(build).toContain('actions/upload-pages-artifact@v3');
  expect(build).not.toContain('actions/deploy-pages@v4');
  expect(deploy).toContain('actions/deploy-pages@v4');
  expect(deploy).not.toContain('actions/upload-pages-artifact');
  expect(yaml).toContain('cancel-in-progress: false');
 });
 it('checks artifact indexing and stops duplicate artifact deploys before GitHub Pages receives an ambiguous upload',()=>{
  expect(yaml).toContain('actions: read');
  expect(yaml).toContain('gh api');
  expect(yaml).toContain('(.expired | not)');
  expect(yaml).toContain('if [ "$count" = "1" ]; then');
  expect(yaml).toContain('if [ "$count" -gt 1 ] 2>/dev/null; then');
  expect(yaml).toContain('sleep 2');
  expect(yaml).toContain('exit 1');
  expect(yaml).toContain('name: github-pages');
 });
 it('runs actual Chromium speed smoke on both PRs and published main builds, preserving JSON metrics',()=>{
  expect(validate).toContain('run: npm run perf:smoke');
  expect(yaml).toContain('run: npm run perf:smoke');
  expect(yaml).toContain('name: performance-main');
  for(const workflow of [yaml,validate]){
   expect(workflow).toMatch(/path:\s*\|\s*\n\s+perf-report\.json\s*\n\s+perf-market-\*\.json/);
  }
  const perf=read('scripts/perf/browser-smoke.mjs');
  for(const k of ['PerformanceObserver','requestAnimationFrame(tick)','iphone-market-gold-reselect',
   'iphone-district-open','desktop-mission-scene','maxFrameMs'])
   expect(perf).toContain(k);
 });
 it('keeps game engine and persisted save format untouched',()=>{
  expect(read('src/game/state/storage.ts')).toContain("ember-chronicles-prototype-v1");
  expect(JSON.parse(read('package.json')).version).toBe(CURRENT_RELEASE);
 });
});
