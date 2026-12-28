const $ = (id) => document.getElementById(id);
const state = { busy: false };
const esc = (value) => String(value ?? '').replace(/[&<>"']/g, (c) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const validUrl = (value) => { try { const u = new URL(value); return ['https:','http:'].includes(u.protocol) ? u.href : null; } catch { return null; } };
const showStatus = (message, kind='') => { $('statusPanel').hidden = false; $('status').className = `status ${kind}`; $('status').textContent = message; };
const fmt = (value) => value === null || value === undefined || value === '' ? '<span class="missing">Bulunamadı</span>' : Array.isArray(value) ? esc(value.join(', ')) : typeof value === 'object' ? esc(JSON.stringify(value)) : esc(value);
function renderMovie(data) {
  const m = data.movie || {};
  const poster = validUrl(m.poster);
  const fields = [
    ['Orijinal ad',m.originalTitle],['Yapım yılı',m.year],['IMDb puanı',m.rating],['IMDb oy sayısı',m.voteCount],
    ['Açıklama',m.description],['Ülkeler',m.countries],['Türler',m.genres]
  ];
  $('movie').innerHTML = `<div class="movie">${poster ? `<img class="poster" src="${esc(poster)}" alt="Film posteri" loading="lazy">` : '<div class="poster"></div>'}<div><h3>${fmt(m.title)}</h3><p>${esc(m.imdbId || '')}</p><div class="kv">${fields.map(([k,v])=>`<div class="field"><small>${esc(k)}</small><strong>${fmt(v)}</strong></div>`).join('')}</div></div></div>`;
}
function renderSources(data) {
  $('sources').innerHTML = (data.sources || []).map(s=>`<div class="field" style="margin:8px 0"><strong>${esc(s.name)}</strong> · ${esc(s.status)}<div class="muted">${esc(s.message || '')}</div>${s.pages ? s.pages.map(p=>`<div><a href="${esc(validUrl(p.url)||'#')}" target="_blank" rel="noopener">${esc(p.kind)} · ${esc(p.status)}</a></div>`).join('') : ''}</div>`).join('') || '<p>Kaynak bilgisi yok.</p>';
  const fields = data.fields || {};
  $('provenance').innerHTML = `<h3>Alan bazında kaynak izi</h3><div class="kv">${Object.entries(fields).map(([k,v])=>`<div class="field"><small>${esc(k)} · ${esc(v.verificationStatus)}</small><strong>${fmt(v.value)}</strong><div class="muted">${esc(v.source || 'Kaynak yok')} · ${esc(v.sourceUrl || '')}</div>${(v.candidates||[]).length>1?`<details><summary>Diğer kaynak değerleri</summary>${v.candidates.map(c=>`<p>${esc(c.source)}: ${fmt(c.value)}</p>`).join('')}</details>`:''}</div>`).join('')}</div>`;
}
function renderStills(data) {
  const m=data.movie||{}, stills=Array.isArray(m.stills)?m.stills:[];
  const poster=validUrl(m.poster);
  const usable=stills.filter(s=>validUrl(s.url)&&(!poster||validUrl(s.url)!==poster));
  $('stills').innerHTML = usable.length ? `<div class="still-grid">${usable.map(s=>`<div><a href="${esc(validUrl(s.url))}" target="_blank" rel="noopener"><img src="${esc(validUrl(s.url))}" alt="${esc(s.alt||'Film sahnesi')}" loading="lazy"></a><small>${esc(s.source||'IMDb')} · ${esc(s.type||'still')}</small></div>`).join('')}</div>` : '<p class="missing">Doğrulanmış sahne görseli bulunamadı. Poster sahne görseli olarak kullanılmadı.</p>';
}
function renderGuide(data) {
  const pg=data.movie?.parentGuide;
  if(!pg){$('parentGuide').innerHTML='<p class="missing">Aile rehberi verisi bulunamadı.</p>';return;}
  const cats=Array.isArray(pg.categories)?pg.categories:[];
  $('parentGuide').innerHTML=`<p><strong>Genel yaş sınıflandırması:</strong> ${fmt(pg.rating)}</p>${cats.map(c=>`<div class="guide-category"><strong>${esc(c.name)}</strong> · ${fmt(c.severity)}<h4>Açıklamalar</h4>${(c.description||[]).map(t=>`<div class="guide-item">${esc(t)}</div>`).join('')||'<p class="missing">Bulunamadı</p>'}<h4>Spoiler içeren açıklamalar</h4>${(c.spoiler||[]).map(t=>`<div class="guide-item spoiler"><span class="tag">SPOILER</span><div>${esc(t)}</div></div>`).join('')||'<p class="missing">Ayrı spoiler kaydı bulunamadı</p>'}</div>`).join('')}`;
}
function renderLimitations(data) {
  const missing=data.missingFields||[], limits=data.limitations||[], conflicts=data.conflicts||[];
  $('limitations').innerHTML=`<p><strong>Eksik alanlar:</strong> ${missing.length?missing.map(esc).join(', '):'Yok'}</p>${conflicts.length?`<h3>Kaynak çelişkileri</h3><pre>${esc(JSON.stringify(conflicts,null,2))}</pre>`:''}<ul>${limits.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`;
}
$('runResearch').addEventListener('click', async () => {
  if(state.busy)return;
  const imdbId=$('imdbId').value.trim();
  if(!/^tt\d{7,10}$/.test(imdbId)){showStatus('Geçerli bir IMDb ID girin (ör. tt0133093).','error');return;}
  const rawBase=$('backendUrl').value.trim();
  const backend=validUrl(rawBase);
  if(!backend){showStatus('Bağımsız backend adresini https:// ile girin.','error');return;}
  state.busy=true;$('runResearch').disabled=true;$('results').hidden=true;
  showStatus(`${imdbId} için kaynaklar hazırlanıyor…`);
  try{
    const endpoint=new URL('/api/research',backend);endpoint.searchParams.set('imdbId',imdbId);
    const response=await fetch(endpoint,{method:'GET',headers:{'Accept':'application/json'},cache:'no-store'});
    const data=await response.json();
    if(!response.ok && !data.sources){throw new Error(data.error||`HTTP ${response.status}`);}
    $('results').hidden=false;renderMovie(data);renderSources(data);renderStills(data);renderGuide(data);renderLimitations(data);$('raw').textContent=JSON.stringify(data,null,2);
    showStatus(data.ok?'Araştırma tamamlandı. Eksik ve çelişkili alanlar ayrıca işaretlendi.':(data.error||'Kaynaklardan veri alınamadı.'),data.ok?'ok':'error');
  }catch(error){showStatus(`Araştırma hatası: ${error.message}`,'error');}
  finally{state.busy=false;$('runResearch').disabled=false;}
});
