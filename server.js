const {WebSocketServer}=require('ws');
const wss=new WebSocketServer({port:process.env.PORT||8787,maxPayload:1000});let id=0;
const roster=()=>{const list=[...wss.clients].filter(c=>c.name).map(c=>({id:c.id,name:c.name}));for(const c of wss.clients)c.send(JSON.stringify({type:'roster',you:c.id,list}))};
wss.on('connection',c=>{c.id=++id;c.last=0;c.on('error',()=>{});c.on('close',roster);
  c.on('message',d=>{let m;try{m=JSON.parse(d)}catch{return}
    if(m?.type==='hi'){c.name=String(m.name).slice(0,16);return roster()}
    if(!['msg','war','visit'].includes(m?.type)||Date.now()-c.last<2000)return;c.last=Date.now();
    for(const o of wss.clients)if(o.id===m.to)o.send(JSON.stringify({type:m.type,name:c.name,text:String(m.text||'').slice(0,80)}))})});
