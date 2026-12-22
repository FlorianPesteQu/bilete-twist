export async function onRequestPost({request,env}) {
  try{
    const {code,name}=await request.json();
    const clean=String(name||"").trim().slice(0,40), roomCode=String(code||"").trim().toUpperCase();
    if(!clean)return json({error:"Introdu numele tău."},400);
    const room=await env.DB.prepare("SELECT * FROM rooms WHERE code=?").bind(roomCode).first();
    if(!room)return json({error:"Codul extragerii nu există."},404);
    if(room.revealed)return json({error:"Extragerea a fost deja dezvăluită."},400);
    const count=await env.DB.prepare("SELECT COUNT(*) AS n FROM participants WHERE room_code=?").bind(roomCode).first();
    if(count.n>=room.total_tickets)return json({error:"Toate biletele au fost ocupate."},400);
    const duplicate=await env.DB.prepare("SELECT id FROM participants WHERE room_code=? AND lower(name)=lower(?)").bind(roomCode,clean).first();
    if(duplicate)return json({error:"Acest nume este deja înscris."},400);
    const token=randomToken(),id=randomToken().slice(0,24);
    const ticket=await env.DB.prepare(
      "UPDATE tickets SET claimed_by=? WHERE id=(SELECT id FROM tickets WHERE room_code=? AND claimed_by IS NULL ORDER BY RANDOM() LIMIT 1) RETURNING result"
    ).bind(id,roomCode).first();
    if(!ticket)return json({error:"Nu mai există bilete disponibile."},400);
    await env.DB.prepare("INSERT INTO participants (id,room_code,name,result,participant_token_hash,joined_at) VALUES (?,?,?,?,?,?)")
      .bind(id,roomCode,clean,ticket.result,await sha256(token),new Date().toISOString()).run();
    return json({code:roomCode,name:clean,token});
  }catch(e){return json({error:"Nu am putut înregistra participarea."},500)}
}
function randomToken(){const a=new Uint8Array(32);crypto.getRandomValues(a);return Array.from(a,b=>b.toString(16).padStart(2,"0")).join("")}
async function sha256(s){const b=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(s));return Array.from(new Uint8Array(b),x=>x.toString(16).padStart(2,"0")).join("")}
function json(o,status=200){return new Response(JSON.stringify(o),{status,headers:{"Content-Type":"application/json","Cache-Control":"no-store"}})}
