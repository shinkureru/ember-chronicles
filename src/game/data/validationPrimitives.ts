export interface DataIssue {path:string;message:string}
export const hasKey=(object:object,key:string):boolean=>Object.hasOwn(object,key);
export const isNumber=(value:unknown,min=-Infinity,max=Infinity):value is number=>
 typeof value==='number'&&Number.isFinite(value)&&value>=min&&value<=max;
export const isRecord=(value:unknown):value is Record<string,unknown>=>
 value!==null&&typeof value==='object'&&!Array.isArray(value);
