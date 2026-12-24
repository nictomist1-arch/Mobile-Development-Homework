export type Task={id:string,text:string,done:boolean}; export type Filter=0|1|2;
let serial=0;
function id(){return Date.now().toString(36)+'-'+ (++serial).toString(36)+'-'+Math.random().toString(36).slice(2,7)}
export function seed():Task[]{return [{id:'seed-bread',text:'Купить хлеб',done:false},{id:'seed-lab',text:'Сделать лабу',done:false}]}
export function add(tasks:Task[],text:string):Task[]|null{const clean=text.trim().replace(/[\r\n\t]/g,' ');if(!clean||clean.length>240||tasks.length>=1000)return null;return [...tasks,{id:id(),text:clean,done:false}]}
export function toggle(tasks:Task[],id:string){return tasks.map(t=>t.id===id?{...t,done:!t.done}:t)}
export function remove(tasks:Task[],id:string){return tasks.filter(t=>t.id!==id)}
export function filtered(tasks:Task[],filter:Filter){return tasks.filter(t=>filter===0||(filter===1?!t.done:t.done))}
export function encode(tasks:Task[]){return JSON.stringify({v:1,tasks})}
export function decode(raw:string):Task[]|null{try{const p=JSON.parse(raw);if(!p||p.v!==1||!Array.isArray(p.tasks)||p.tasks.length>1000)return null;const ids=new Set<string>();for(const t of p.tasks){if(!t||typeof t.id!=='string'||!t.id||ids.has(t.id)||typeof t.text!=='string'||!t.text.trim()||t.text.length>240||typeof t.done!=='boolean')return null;ids.add(t.id)}return p.tasks}catch{return null}}
