const {WebSocketServer}=require('ws'),crypto=require('crypto');
const hash=k=>crypto.createHash('sha256').update(k).digest('hex');
// KEYS="Name:sha256,Name2:sha256" (set on the host; no raw keys stored)
const users=new Map((process.env.KEYS||'').split(',').filter(Boolean).map(p=>{const[n,h]=p.trim().split(':');return[h,n.replace(/[^\w ]/g,'').slice(0,16)]}));
const wss=new WebSocketServer({port:process.env.PORT||8787,maxPayload:100000});let id=0;
const live=()=>[...wss.clients].filter(c=>c.name&&c.readyState===1);
const roster=()=>{for(const c of live())c.send(JSON.stringify({type:'roster',list:live().filter(o=>o!==c).map(o=>({id:o.id,name:o.name}))}))};
wss.on('connection',c=>{if(wss.clients.size>40)return c.terminate();
  c.id=++id;c.next=0;const t=setTimeout(()=>c.name||c.terminate(),5000);
  c.on('error',()=>{});c.on('close',()=>{clearTimeout(t);roster()});
  c.on('message',d=>{let m;try{m=JSON.parse(d)}catch{return c.close(4000)}
    if(!c.name){const name=m?.type==='auth'&&typeof m.key==='string'&&users.get(hash(m.key));if(!name)return c.close(4001);
      for(const o of live())if(o.name===name)o.close(4000);c.name=name;return roster()}
    if(!['msg','visit','voice'].includes(m?.type)||Date.now()<c.next)return;c.next=Date.now()+(m.type==='voice'?8000:2000);
    if(m.type==='voice'&&!(typeof m.data==='string'&&m.data.length<90000&&/^[A-Za-z0-9+/=]+$/.test(m.data)))return;
    const o=live().find(o=>o.id===m.to);if(o)o.send(JSON.stringify({type:m.type,name:c.name,text:String(m.text||'').slice(0,80),data:m.type==='voice'?m.data:undefined}))})});
