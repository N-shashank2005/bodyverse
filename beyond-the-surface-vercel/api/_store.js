const U=process.env.UPSTASH_REDIS_REST_URL||process.env.KV_REST_API_URL,T=process.env.UPSTASH_REDIS_REST_TOKEN||process.env.KV_REST_API_TOKEN;
const mem=globalThis.__mem||(globalThis.__mem=new Map());
async function cmd(a){const r=await fetch(U,{method:'POST',headers:{Authorization:'Bearer '+T},body:JSON.stringify(a)});return(await r.json()).result}
exports.get=async k=>U?JSON.parse((await cmd(['GET',k]))||'null'):(mem.get(k)??null);
exports.set=async(k,v,ttl)=>U?cmd(ttl?['SET',k,JSON.stringify(v),'EX',ttl]:['SET',k,JSON.stringify(v)]):void mem.set(k,v);
exports.keys=async p=>U?cmd(['KEYS',p+'*']):[...mem.keys()].filter(k=>k.startsWith(p));
