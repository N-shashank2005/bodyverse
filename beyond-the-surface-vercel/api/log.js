const store=require('./_store');
const num=(v,a,b)=>Math.min(b,Math.max(a,Number(v)||0));
module.exports=async(req,res)=>{
  const uid=String((req.method==='GET'?req.query.uid:req.body&&req.body.uid)||'');
  if(!/^[a-z0-9-]{8,40}$/.test(uid))return res.status(400).json({error:'bad uid'});
  if(req.method==='POST'){
    const{date,inputs={},vitality,scores={}}=req.body;
    if(!/^\d{4}-\d{2}-\d{2}$/.test(date||''))return res.status(400).json({error:'bad date'});
    const clean={date,inputs:{sleep:num(inputs.sleep,0,14),water:num(inputs.water,0,8),move:num(inputs.move,0,400),food:num(inputs.food,0,10),stress:num(inputs.stress,0,10)},vitality:num(vitality,0,100),scores:{}};
    for(const k of['nervous','cardio','respiratory','digestive','muscular','skeletal'])clean.scores[k]=num(scores[k],0,100);
    await store.set(`log:${uid}:${date}`,clean,60*60*24*400);
    return res.json({ok:true});
  }
  if(req.method==='GET'){
    const keys=(await store.keys(`log:${uid}:`)).sort().reverse().slice(0,30);
    const logs=(await Promise.all(keys.map(k=>store.get(k)))).filter(Boolean);
    return res.json({logs});
  }
  res.status(405).end();
};
