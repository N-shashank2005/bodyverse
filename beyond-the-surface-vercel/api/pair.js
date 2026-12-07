const store=require('./_store');
const num=(v,a,b)=>typeof v==='number'&&isFinite(v)?Math.min(b,Math.max(a,v)):undefined;
module.exports=async(req,res)=>{
  if(req.method==='GET'){
    const code=String(req.query.code||'');if(!/^[A-Z0-9]{6}$/.test(code))return res.status(400).json({error:'bad code'});
    return res.json((await store.get('pair:'+code))||{t:0});
  }
  if(req.method!=='POST')return res.status(405).end();
  const b=req.body||{};
  if(b.action==='new'){
    const A='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';let code='';for(let i=0;i<6;i++)code+=A[Math.floor(Math.random()*A.length)];
    await store.set('pair:'+code,{t:0},3600);return res.json({code});
  }
  const code=String(b.code||'');if(!/^[A-Z0-9]{6}$/.test(code))return res.status(400).json({error:'bad code'});
  if(!(await store.get('pair:'+code)))return res.status(404).json({error:'unknown code'});
  const d=b.data||{},data={sleep:num(d.sleep,0,14),water:num(d.water,0,8),move:num(d.move,0,400),food:num(d.food,0,10),stress:num(d.stress,0,10),hr:num(d.hr,30,220)};
  await store.set('pair:'+code,{t:Date.now(),data},3600);res.json({ok:true});
};
