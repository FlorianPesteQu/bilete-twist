const $ = id => document.getElementById(id);
let pollTimer = null;
let current = null;

function show(section){
  ["home","admin","participant","room"].forEach(id=>$(id).classList.toggle("hidden",id!==section));
}
async function api(path, body){
  const res = await fetch(path,{method:body?"POST":"GET",headers:body?{"Content-Type":"application/json"}:{},body:body?JSON.stringify(body):undefined});
  const data = await res.json().catch(()=>({error:"Răspuns invalid de la server."}));
  if(!res.ok) throw new Error(data.error || "A apărut o eroare.");
  return data;
}
function setMsg(id,msg){$(id).textContent=msg||""}
function startPolling(){
  clearInterval(pollTimer);
  pollTimer=setInterval(refreshState,2500);
  refreshState();
}
async function refreshState(){
  if(!current)return;
  try{
    const state=await api(`/api/state?code=${encodeURIComponent(current.code)}`);
    $("joinedCount").textContent=state.participants.length;
    if(state.revealed){
      $("roomResults").className="results";
      $("roomResults").innerHTML=state.participants.map(p=>`<div class="result-card ${p.winner?"winner":""}"><b>${escapeHtml(p.name)}</b>${p.winner?"CÂȘTIGĂTOR":"Necâștigător"}</div>`).join("");
      if(current.adminToken)$("revealBtn").classList.add("hidden");
      if(current.participantToken){
        const mine=await api("/api/mine",{code:current.code,token:current.participantToken});
        $("personalResult").textContent=mine.winner?"AI CÂȘTIGAT!":"NU AI CÂȘTIGAT";
        $("personalResult").classList.remove("hidden");
        $("participantStatus").textContent="Toate biletele au fost dezvăluite.";
      }
    }else{
      $("roomResults").textContent="Rezultatele rămân ascunse până la dezvăluire.";
      if(current.adminToken)$("revealBtn").classList.remove("hidden");
    }
  }catch(e){setMsg("roomMsg",e.message)}
}
function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}

$("showAdmin").onclick=()=>show("admin");
$("backHome").onclick=()=>show("home");
$("joinBtn").onclick=async()=>{
  setMsg("joinMsg","");
  try{
    const data=await api("/api/join",{code:$("joinCode").value.trim().toUpperCase(),name:$("joinName").value.trim()});
    current={code:data.code,participantToken:data.token};
    $("welcome").textContent=`Salut, ${data.name}!`;
    $("roomCodeLabel").textContent=`Codul extragerii: ${data.code}`;
    show("participant");
    $("participantStatus").textContent="Biletul tău este înregistrat. Așteaptă dezvăluirea.";
    $("personalResult").classList.add("hidden");
    startPolling();
  }catch(e){setMsg("joinMsg",e.message)}
};
$("createBtn").onclick=async()=>{
  setMsg("adminMsg","");
  try{
    const data=await api("/api/admin/create",{password:$("adminPassword").value,total:Number($("total").value),winners:Number($("winners").value)});
    current={code:data.code,adminToken:data.token};
    $("roomAdmin").classList.remove("hidden");
    $("roomAdmin").innerHTML=`Extragerea a fost creată.<br><b>Cod:</b> ${escapeHtml(data.code)}<br><b>Link:</b> ${location.origin}<br><b>Locuri:</b> ${data.total}<br><b>Câștigătoare:</b> ${data.winners}<br><br>Trimite linkul și codul participanților. Păstrează parola de administrator secretă.`;
    $("roomCodeTitle").textContent=data.code;
    show("room");
    startPolling();
  }catch(e){setMsg("adminMsg",e.message)}
};
$("revealBtn").onclick=async()=>{
  if(!current?.adminToken)return;
  $("revealBtn").disabled=true;
  try{
    await api("/api/admin/reveal",{code:current.code,token:current.adminToken});
    setMsg("roomMsg","Biletele au fost dezvăluite.");
    await refreshState();
  }catch(e){setMsg("roomMsg",e.message)}
  $("revealBtn").disabled=false;
};
