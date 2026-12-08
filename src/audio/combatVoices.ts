/** Original procedural combat SFX. One short tone + filtered noise per cue.
 * No downloads, recordings, game RNG, or new sound engine. */
type Voice={frequency:number;seconds:number;volume:number;type:OscillatorType;glide:number;noiseSeconds:number;noiseVolume:number;cutoff:number;highpass:boolean};
export const COMBAT_VOICES={
 thrust:{frequency:773,seconds:.09,volume:.16,type:'triangle',glide:.38,noiseSeconds:.11,noiseVolume:.22,cutoff:1750,highpass:true},
 swing:{frequency:147,seconds:.16,volume:.22,type:'triangle',glide:.65,noiseSeconds:.19,noiseVolume:.27,cutoff:940,highpass:false},
 tumble:{frequency:267,seconds:.17,volume:.17,type:'triangle',glide:1.4,noiseSeconds:.13,noiseVolume:.21,cutoff:1300,highpass:false},
 guard:{frequency:473,seconds:.075,volume:.18,type:'triangle',glide:.57,noiseSeconds:.085,noiseVolume:.19,cutoff:2100,highpass:true},
 hook:{frequency:619,seconds:.13,volume:.16,type:'triangle',glide:.46,noiseSeconds:.14,noiseVolume:.22,cutoff:1420,highpass:true},
 hit:{frequency:113,seconds:.14,volume:.28,type:'triangle',glide:.56,noiseSeconds:.115,noiseVolume:.33,cutoff:780,highpass:false},
 heavy:{frequency:67,seconds:.22,volume:.36,type:'triangle',glide:.55,noiseSeconds:.20,noiseVolume:.39,cutoff:510,highpass:false},
 miss:{frequency:1031,seconds:.085,volume:.09,type:'sine',glide:.48,noiseSeconds:.095,noiseVolume:.15,cutoff:2200,highpass:true},
 windup:{frequency:157,seconds:.18,volume:.11,type:'triangle',glide:1.38,noiseSeconds:.12,noiseVolume:.11,cutoff:650,highpass:false},
 throw:{frequency:313,seconds:.11,volume:.17,type:'triangle',glide:.42,noiseSeconds:.15,noiseVolume:.23,cutoff:1250,highpass:true},
 incoming:{frequency:97,seconds:.21,volume:.29,type:'triangle',glide:.45,noiseSeconds:.18,noiseVolume:.32,cutoff:440,highpass:false},
 evade:{frequency:917,seconds:.075,volume:.10,type:'sine',glide:.53,noiseSeconds:.09,noiseVolume:.13,cutoff:1900,highpass:true},
} as const satisfies Record<string,Voice>;
export type CombatCue=keyof typeof COMBAT_VOICES;
