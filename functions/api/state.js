export async function onRequestGet({request,env}) {
  const code=new URL(request.url).searchParams.get("code")?.toUpperCase();
  if(!code)return json({error:"Lipsește codul."},400);
  const room=await env.DB.prepare("SELECT revealed FROM rooms WHERE code=?").bind(code).first();
  if(!room)return json({error:"Extragerea nu există."},404);
  const rows=await env.DB.prepare("SELECT name,result FROM participants WHERE room_code=? AND id NOT LIKE 'pool-%' ORDER BY joined_at").bind(code).all();
  return json({revealed:!!room.revealed,participants:rows.results.map(p=>({name:p.name,...(room.revealed?{winner:!!p.result}:{})}))});
}
function json(o,status=200){return new Response(JSON.stringify(o),{status,headers:{"Content-Type":"application/json","Cache-Control":"no-store"}})}
