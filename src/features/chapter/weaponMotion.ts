/** Presentation only. Existing flight origin, target and 510ms commit remain authoritative.
 * Profiles follow actual weapon item IDs, not damage or RNG. */
export const WEAPON_MOTION={
 pen:'thrust',metal_ruler:'thrust',screwdriver:'thrust',
 wrench:'swing',notebook:'swing',
 camera:'tumble',radio:'tumble',water:'tumble',
 flashlight:'guard',folding_tool:'guard',hook:'hook',
} as const;
export type WeaponMotion=typeof WEAPON_MOTION[keyof typeof WEAPON_MOTION];
type Point=readonly [progress:number,side:number,rotation:number,scale:number];
type Profile=readonly [Point,Point,Point,Point,Point];
const PROFILES:Record<WeaponMotion,Profile>={
 thrust:[[0,0,0,.64],[-.025,0,-8,.72],[.53,0,0,.96],[.91,0,0,1],[1,0,0,1]],
 swing:[[0,0,-32,.72],[.04,-.65,-58,.82],[.42,-1,28,1],[.88,-.3,72,1.12],[1,0,84,1]],
 tumble:[[0,0,0,.7],[.14,.7,70,.82],[.52,1,176,.96],[.88,.4,290,1.05],[1,0,360,1]],
 guard:[[0,0,-18,.72],[.12,.22,-32,.88],[.18,.22,-32,.88],[.84,0,12,1],[1,0,12,1]],
 hook:[[0,0,-20,.68],[.11,-.55,-45,.82],[.48,-1,26,1],[.92,-.52,75,1.04],[1,0,115,1]],
};
export function weaponMotion(kind:string,dx:number,dy:number){
 const profile:WeaponMotion=Object.hasOwn(WEAPON_MOTION,kind)?WEAPON_MOTION[kind as keyof typeof WEAPON_MOTION]:'thrust';
 const distance=Math.hypot(dx,dy);
 // Orthogonal bend relative to the measured screen-space attack path.
 const arc=Math.min(24,distance*.09),nx=distance?-dy/distance:0,ny=distance?dx/distance:0;
 const frames=PROFILES[profile].map(([progress,side,rotation,scale])=>({
  x:dx*progress+nx*arc*side,y:dy*progress+ny*arc*side,rotation,scale,
 }));
 return {profile,frames};
}
