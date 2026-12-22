export async function onRequestPost({request,env}) {
  const {code,token}=await request.json(), roomCode=String(code||"").toUpperCase();
  const room=await env.DB.prepare("SELECT * FROM rooms WHERE code=?").bind(roomCode).first();
  if(!room)return json({error:"Extragerea nu există."},404);
  if(await sha256(String(token||""))!==room.admin_token_hash)return json({error:"Acces de administrator respins."},403);
  await env.DB.prepare("UPDATE rooms SET revealed=1 WHERE code=?").bind(roomCode).run();
  return json({ok:true});
}
async function sha256(s){const b=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(s));return Array.from(new Uint8Array(b),x=>x.toString(16).padStart(2,"0")).join("")}
function json(o,status=200){return new Response(JSON.stringify(o),{status,headers:{"Content-Type":"application/json","Cache-Control":"no-store"}})}
