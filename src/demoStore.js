import {useEffect,useState} from 'react';
const key='xinyuan-v04-invitations-v1';
function valid(x){return x&&Array.isArray(x.appointments)&&Array.isArray(x.invitations)}
export function useDemoStore(initial){
 const[data,setData]=useState(()=>{try{const x=JSON.parse(localStorage.getItem(key));if(valid(x))return x}catch{}return{appointments:initial,invitations:[]}});
 useEffect(()=>{localStorage.setItem(key,JSON.stringify(data))},[data]);
 useEffect(()=>{const listener=e=>{if(e.key!==key||!e.newValue)return;try{const x=JSON.parse(e.newValue);if(valid(x))setData(x)}catch{}};window.addEventListener('storage',listener);return()=>window.removeEventListener('storage',listener)},[]);
 const setAppointments=fn=>setData(x=>({...x,appointments:typeof fn==='function'?fn(x.appointments):fn}));
 const setInvitations=fn=>setData(x=>({...x,invitations:typeof fn==='function'?fn(x.invitations):fn}));
 return [data.appointments,setAppointments,data.invitations,setInvitations];
}
