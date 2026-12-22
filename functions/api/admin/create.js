export async function onRequestPost({request, env}) {
  try {
    const body = await request.json();
    const total = Number(body.total), winners = Number(body.winners);
    if (!env.ADMIN_PASSWORD || body.password !== env.ADMIN_PASSWORD) return json({error:"Parolă de administrator incorectă."},401);
    if (!Number.isInteger(total) || total < 1 || total > 200) return json({error:"Alege între 1 și 200 de bilete."},400);
    if (!Number.isInteger(winners) || winners < 0 || winners > total) return json({error:"Numărul de bilete câștigătoare trebuie să fie între 0 și numărul total."},400);
    const code = randomCode(6), token = randomToken(), now = new Date().toISOString();
    const outcomes = Array(total).fill(0);
    let placed=0;
    while(placed<winners){const i=randomInt(total);if(!outcomes[i]){outcomes[i]=1;placed++;}}
    const adminHash = await sha256(token);
    await env.DB.prepare("INSERT INTO rooms (code,total_tickets,winning_tickets,revealed,admin_token_hash,created_at) VALUES (?,?,?,?,?,?)")
      .bind(code,total,winners,0,adminHash,now).run();
    const statements = outcomes.map(result => env.DB.prepare(
      "INSERT INTO tickets (id,room_code,result,claimed_by) VALUES (?,?,?,NULL)"
    ).bind(randomToken().slice(0,24),code,result));
    if(statements.length) await env.DB.batch(statements);
    return json({code,token,total,winners});
  } catch(e) { return json({error:"Nu am putut crea extragerea. Verifică dacă baza de date este configurată."},500); }
}
function randomInt(max){const a=new Uint32Array(1);crypto.getRandomValues(a);return a[0]%max}
function randomCode(n){const chars="ABCDEFGHJKLMNPQRSTUVWXYZ23456789";return Array.from({length:n},()=>chars[randomInt(chars.length)]).join("")}
function randomToken(){const a=new Uint8Array(32);crypto.getRandomValues(a);return Array.from(a,b=>b.toString(16).padStart(2,"0")).join("")}
async function sha256(s){const b=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(s));return Array.from(new Uint8Array(b),x=>x.toString(16).padStart(2,"0")).join("")}
function json(o,status=200){return new Response(JSON.stringify(o),{status,headers:{"Content-Type":"application/json","Cache-Control":"no-store"}})}
