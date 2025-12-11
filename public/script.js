async function emitir(type){
  const res = await fetch('/api/emit', {
    method:'POST',
    headers:{'Content-Type':'application/json'},
    body: JSON.stringify({type})
  });
  const r = await res.json();
  document.getElementById('emitResult').innerText =
    r.error ? r.error : `Emitido: ${r.external_id}`;
  refreshQueue();
}
async function chamar(){
  const guiche = document.getElementById('guiche').value;
  const res = await fetch('/api/call', {
    method:'POST',
    headers:{'Content-Type':'application/json'},
    body: JSON.stringify({guiche})
  });
  const r = await res.json();
  document.getElementById('callResult').innerText =
    r.error ? r.error :
    r.message ? r.message :
    `Chamado: ${r.external_id} no guichê ${r.guiche}`;
  refreshQueue();
  refreshLast5();
}
async function refreshQueue(){
  const res = await fetch('/api/queue');
  const arr = await res.json();
  document.getElementById('fila').innerHTML =
    arr.map(x => `<li>${x.external_id} — ${x.type}</li>`).join('');
}
async function refreshLast5(){
  const res = await fetch('/api/last5');
  const arr = await res.json();
  document.getElementById('ultimas').innerHTML =
    arr.map(x => `<li>${x.external_id} — ${x.type}</li>`).join('');
}
async function getDaily(){
  const date = document.getElementById('reportDate').value;
  const res = await fetch('/api/reports/daily?date='+date);
  const r = await res.json();
  document.getElementById('reportOut').innerText =
    JSON.stringify(r, null, 2);
}
async function getMonthly(){
  const y = document.getElementById('repYear').value;
  const m = document.getElementById('repMonth').value;
  const res = await fetch(`/api/reports/monthly?year=${y}&month=${m}`);
  const r = await res.json();
  document.getElementById('reportOut').innerText =
    JSON.stringify(r, null, 2);
}
refreshQueue();
refreshLast5();