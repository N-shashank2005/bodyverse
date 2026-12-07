// Server-side proxy so the API key never reaches the browser.
module.exports=async(req,res)=>{
  if(req.method!=='POST')return res.status(405).json({error:'POST only'});
  const prompt=req.body&&req.body.prompt;
  if(typeof prompt!=='string'||!prompt||prompt.length>6000)return res.status(400).json({error:'bad prompt'});
  if(!process.env.ANTHROPIC_API_KEY)return res.status(500).json({error:'ANTHROPIC_API_KEY not set'});
  try{
    const r=await fetch('https://api.anthropic.com/v1/messages',{method:'POST',headers:{'content-type':'application/json','x-api-key':process.env.ANTHROPIC_API_KEY,'anthropic-version':'2023-06-01'},
      body:JSON.stringify({model:process.env.CLAUDE_MODEL||'claude-sonnet-4-6',max_tokens:600,messages:[{role:'user',content:prompt}]})});
    const j=await r.json();
    if(!r.ok)return res.status(502).json({error:(j.error&&j.error.message)||'upstream error'});
    res.json({text:j.content.map(c=>c.text||'').join('')});
  }catch(e){res.status(502).json({error:'upstream unreachable'})}
};
