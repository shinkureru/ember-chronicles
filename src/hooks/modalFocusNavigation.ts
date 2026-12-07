/** Pure keyboard navigation decision, suitable for fake-timer/Node unit tests.
 * currentIndex = -1 means focus escaped the modal or is on its root.
 * null means browser-native Tab order should continue within the dialog. */
export function resolveModalTabWrap(length:number,currentIndex:number,reverse:boolean):number|null{
 if(length<=0)return null;
 if(reverse&&(currentIndex<=0))return length-1;
 if(!reverse&&(currentIndex<0||currentIndex>=length-1))return 0;
 return null;
}
