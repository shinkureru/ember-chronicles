import {describe,it,expect,vi,afterEach} from 'vitest';

describe('WebAudio first gesture warmup',()=>{
 afterEach(async()=>{
  try{(await import('../src/audio/sound')).disposeAudio()}catch{}
  vi.useRealTimers();vi.unstubAllGlobals();vi.resetModules();
 });
 async function setup(){
  vi.resetModules();vi.useFakeTimers();
  const fetcher=vi.fn(()=>Promise.resolve({ok:true,arrayBuffer:()=>Promise.resolve(new ArrayBuffer(2))}));
  const gain=()=>({value:0,setTargetAtTime:vi.fn(),setValueAtTime:vi.fn(),exponentialRampToValueAtTime:vi.fn()});
  const connect=vi.fn();
  class FakeContext{
   state='suspended';currentTime=0;sampleRate=8000;destination={};
   resume=vi.fn(async()=>{this.state='running'});
   close=vi.fn(async()=>{this.state='closed'});
   createDynamicsCompressor(){return {threshold:gain(),knee:gain(),ratio:gain(),attack:gain(),release:gain(),connect}}
   createGain(){return {gain:gain(),connect}}
   createOscillator(){return {type:'',frequency:gain(),connect,start:vi.fn(),stop:vi.fn()}}
   createBuffer(_channels:number,size:number){return {getChannelData:()=>new Float32Array(size)}}
   createBufferSource(){return {buffer:null,playbackRate:gain(),connect,start:vi.fn(),stop:vi.fn()}}
   createBiquadFilter(){return {type:'',frequency:gain(),connect}}
   decodeAudioData=vi.fn(async()=>({}));
  }
  let instance:FakeContext|undefined;
  const Constructor=vi.fn(function(){instance=new FakeContext();return instance});
  class FakeAudio{paused=false;volume=0;loop=false;preload='';play=vi.fn(async()=>{this.paused=false});pause=vi.fn(()=>{this.paused=true})}
  vi.stubGlobal('window',{dispatchEvent:vi.fn()});
  vi.stubGlobal('localStorage',{getItem:()=>null,setItem:vi.fn()});
  vi.stubGlobal('AudioContext',Constructor);
  vi.stubGlobal('Audio',FakeAudio);
  vi.stubGlobal('fetch',fetcher);
  const sound=await import('../src/audio/sound');
  return {sound,fetcher,Constructor,ctx:()=>instance!};
 }
 it('fetches the current cue immediately, staggers other foley and does not resume an already running graph',async()=>{
  const {sound,fetcher,Constructor,ctx}=await setup();
  sound.unlockAudio();sound.playCue('select');
  await vi.advanceTimersByTimeAsync(0);
  expect(Constructor).toHaveBeenCalledTimes(1);
  expect(ctx().resume).toHaveBeenCalledTimes(1);
  expect(fetcher).toHaveBeenCalledTimes(1);
  sound.unlockAudio();await vi.advanceTimersByTimeAsync(100);
  expect(ctx().resume).toHaveBeenCalledTimes(1);
  expect(fetcher).toHaveBeenCalledTimes(1);
  await vi.advanceTimersByTimeAsync(20);
  expect(fetcher.mock.calls.length).toBeGreaterThan(1);
  expect(fetcher.mock.calls.length).toBeLessThanOrEqual(4);
  await vi.advanceTimersByTimeAsync(800);
  expect(fetcher).toHaveBeenCalledTimes(17);
 });
 it('cancels future prefetch when muted or disposed, without creating a new graph',async()=>{
  const {sound,fetcher,Constructor}=await setup();
  sound.unlockAudio();await vi.advanceTimersByTimeAsync(0);
  sound.updateAudioSettings({muted:true});
  await vi.advanceTimersByTimeAsync(900);
  expect(fetcher).not.toHaveBeenCalled();
  sound.updateAudioSettings({muted:false});await vi.advanceTimersByTimeAsync(120);
  expect(fetcher.mock.calls.length).toBeGreaterThan(0);
  const count=fetcher.mock.calls.length;
  sound.disposeAudio();await vi.advanceTimersByTimeAsync(900);
  expect(fetcher).toHaveBeenCalledTimes(count);
  expect(Constructor).toHaveBeenCalledTimes(1);
 });
});
