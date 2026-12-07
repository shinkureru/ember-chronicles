import {useEffect,useRef} from 'react';
import {useManagedAnimationFrame} from './usePageLifecycle';

/** Traps Tab inside the *actual* trading dialog, handles Escape, and returns
 * focus to the invoking item after the dialog closes. No document listeners
 * remain when the dialog is not mounted. */
export function useModalFocus<T extends HTMLElement>(open:boolean,onDismiss:()=>void){
 const dialogRef=useRef<T|null>(null);
 const dismissRef=useRef(onDismiss);
 const requestFrame=useManagedAnimationFrame();
 useEffect(()=>{dismissRef.current=onDismiss},[onDismiss]);
 useEffect(()=>{
  if(!open||typeof document==='undefined')return;
  const dialog=dialogRef.current;
  if(!dialog)return;
  const previous=document.activeElement instanceof HTMLElement?document.activeElement:null;
  const focusable=()=>{
   return Array.from(dialog.querySelectorAll<HTMLElement>(
    'button:not([disabled]),a[href],input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])'
   )).filter(node=>node.getClientRects().length>0);
  };
  const focusFrame=requestFrame(()=>{if(dialog.isConnected)(focusable()[0]??dialog).focus({preventScroll:true})});
  const keydown=(event:KeyboardEvent)=>{
   if(event.key==='Escape'){event.preventDefault();dismissRef.current();return}
   if(event.key!=='Tab')return;
   const items=focusable();
   if(items.length===0){event.preventDefault();dialog.focus();return}
   const first=items[0]!,last=items[items.length-1]!,current=document.activeElement;
   if(event.shiftKey&&(current===first||!dialog.contains(current))){
    event.preventDefault();last.focus();
   }else if(!event.shiftKey&&(current===last||!dialog.contains(current))){
    event.preventDefault();first.focus();
   }
  };
  document.addEventListener('keydown',keydown,true);
  return()=>{
   document.removeEventListener('keydown',keydown,true);
   cancelAnimationFrame(focusFrame); // Do not steal focus after a rapid close.
   if(previous?.isConnected)previous.focus({preventScroll:true});
  };
 },[open,requestFrame]);
 return dialogRef;
}
