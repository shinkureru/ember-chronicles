import {describe,it,expect} from 'vitest';
import {readFileSync} from 'node:fs';
import {summarizeTrace} from '../scripts/perf/market-input-trace.mjs';
const mark=(name:string,ts:number)=>({name,ts,pid:1,tid:2,ph:'R'});
const event=(name:string,ts:number,dur:number,tid=2)=>({name,ts,dur,pid:1,tid,ph:'X'});
const thread={name:'thread_name',pid:1,tid:2,args:{name:'CrRendererMain'}};
describe('market trusted input diagnostics',()=>{
 it('clips intervals to the trace window and unions nested script events without counting unrelated threads',()=>{
  const summary=summarizeTrace([thread,mark('ember-perf-input-start',1000),mark('ember-perf-input-end',11000),
   event('FunctionCall',0,5000),event('EventDispatch',2000,6000),event('RunMicrotasks',3000,2000),
   event('Layout',9000,4000),event('Paint',4000,1000),event('Paint',3000,8000,9)]);
  expect(summary.windowMs).toBe(10);
  expect(summary.rendererMainMs).toEqual({script:7,style:0,layout:2,paint:1,composite:0});
 });
 it('rejects missing marks or non-renderer thread rather than reporting fake zero time',()=>{
  expect(()=>summarizeTrace([])).toThrow('Missing trace window');
  expect(()=>summarizeTrace([mark('ember-perf-input-start',1000),mark('ember-perf-input-end',11000)])).toThrow('renderer main thread');
 });
 it('keeps two independent cold/warm audio and muted samples, trusted input and raw traces',()=>{
  const read=(p:string)=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
  const source=read('scripts/perf/market-input-trace.mjs');
  for(const token of ['Input.dispatchMouseEvent','mousePressed','mouseReleased','Page.reload','i<=2','[false,true]','Tracing.start','Tracing.end','userActivation.hasBeenActive','aria-pressed','perf-market-'])expect(source).toContain(token);
  expect(read('scripts/perf/browser-smoke.mjs')).toContain('report.marketDiagnostics=await marketDiagnostics');
 });
});
