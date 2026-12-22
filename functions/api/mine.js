export async function onRequestPost({request,env}) {
  const {code,token}=await request.json();
  const hash=await sha256(String(token||""));
  const room=await env.DB.prepare("SELECT revealed FROM rooms WHERE code=?").bind(String(code||"").toUpperCase()).first();
  if(!room)return json({error:"Extragerea nu există."},404);
  if(!room.revealed)return json({error:"Rezultatele nu au fost dezvăluite."},403);
  const p=await env.DB.prepare("SELECT result FROM participants WHERE room_code=? AND participant_token_hash=?").bind(String(code).toUpperCase(),hash).first();
  if(!p)return json({error:"Biletul nu a fost găsit."},404);
  return json({winner:!!p.result});
}
async function sha256(s){const b=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(s));return Array.from(new Uint8Array(b),x=>x.toString(16).padStart(2,"0")).join("")}
function json(o,status=200){return new Response(JSON.stringify(o),{status,headers:{"Content-Type":"application/json","Cache-Control":"no-store"}})}
