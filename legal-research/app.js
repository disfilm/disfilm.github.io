(() => {
  const API = 'https://disfilm-research-lab.vercel.app/api/legal';
  const API_URL = `${API}/ask`;
  const CONVERSATION_URL = `${API}/conversation`;
  const STORAGE_KEY = 'disfilm-legal-chat-v2';
  const $ = selector => document.querySelector(selector);
  const form = $('#research-form'), question = $('#question'), counter = $('#counter'), submit = $('#submit');
  const status = $('#status'), messagesNode = $('#messages'), filesInput = $('#files'), pendingFilesNode = $('#pending-files');
  const newChatButton = $('#new-chat'), authPanel = $('#auth-panel'), workspace = $('#workspace');
  const authStatus = $('#auth-status'), portalList = $('#portal-list');
  let state = loadState(), pendingFiles = [], currentUser = null, currentConversationOwnerId = null, portalMode = 'conversations';
  const MAX_FILE = 2 * 1024 * 1024, MAX_TOTAL = 4 * 1024 * 1024;
  const ALLOWED = new Set(['pdf','docx','txt','md','csv','rtf','jpg','jpeg','png']);
  const IMAGE_MIME = {jpg:'image/jpeg',jpeg:'image/jpeg',png:'image/png'};

  function loadState() {
    try { const value = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}'); return { conversationId: typeof value.conversationId === 'string' ? value.conversationId : null, messages: Array.isArray(value.messages) ? value.messages : [], documents: Array.isArray(value.documents) ? value.documents : [] }; }
    catch { return { conversationId: null, messages: [], documents: [] }; }
  }
  function saveState() { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch { status.textContent = 'Yerel saklama alanı dolu; sunucu geçmişiniz korunuyor.'; } }
  function el(tag, className, text) { const node = document.createElement(tag); if (className) node.className = className; if (text !== undefined) node.textContent = text; return node; }
  async function api(path, options = {}) {
    const response = await fetch(`${API}${path}`, { credentials: 'include', cache: 'no-store', ...options, headers: { ...(options.headers || {}) } });
    const payload = await response.json().catch(() => ({}));
    if (!response.ok) throw Object.assign(new Error(payload.error || `HTTP ${response.status}`), { status: response.status, payload });
    return payload;
  }
  function roleName(message) {
    if (message.senderType === 'human_admin') return 'Gerçek kişi yanıtı · Admin';
    if (message.senderType === 'human_lawyer') return `Gerçek kişi yanıtı · Hukukçu${message.senderUsername ? ` (${message.senderUsername})` : ''}`;
    return message.role === 'user' ? 'Siz' : `Legal Research AI${message.model ? ` · ${message.model}` : ''}`;
  }
  function renderSources(items, target) {
    if (!items?.length) return;
    const section = el('div', 'message-sources'); section.append(el('strong', '', 'Araştırma kaynakları'));
    for (const source of items) {
      const item = el('div', `source ${source.tier || 'unverified'}`);
      item.append(el('span', 'source-tier', source.tier === 'primary' ? 'Birincil' : source.tier === 'secondary' ? 'İkincil' : 'Doğrulanmamış'));
      const link = document.createElement('a'); link.textContent = source.title || source.url || 'Kaynak';
      if (typeof source.url === 'string' && /^https:\/\//i.test(source.url)) { link.href = source.url; link.target = '_blank'; link.rel = 'noopener noreferrer'; }
      item.append(link); section.append(item);
    }
    target.append(section);
  }
  function renderMessages() {
    messagesNode.replaceChildren();
    if (!state.messages.length) {
      const welcome = el('div', 'welcome'); welcome.append(el('strong', '', 'Nasıl yardımcı olabilirim?')); welcome.append(el('p', '', 'Hukuki sorunuzu yazın. İsterseniz PDF, DOCX, TXT, MD, CSV, RTF veya JPG/JPEG/PNG görselleri de ekleyin.')); messagesNode.append(welcome); return;
    }
    for (const message of state.messages) {
      const human = message.senderType === 'human_admin' || message.senderType === 'human_lawyer';
      const row = el('article', `message ${message.role || 'assistant'} ${human ? 'human-message' : ''}`);
      row.append(el('div', 'message-role', roleName(message)));
      row.append(el('div', 'message-content', message.content || ''));
      if (human) row.append(el('p', 'human-notice', 'Bu yanıt yapay zekâ tarafından değil, yetkili bir gerçek kişi tarafından verilmiştir.'));
      if (message.role === 'assistant' && !human) {
        if (message.researchMethod) row.append(el('p', 'grounding-note', `Araştırma yöntemi: ${message.researchMethod}${message.tavilyKeySlot ? ` · Tavily anahtar yuvası ${message.tavilyKeySlot}` : ''}`));
        if (message.groundingUsed === false && !message.webSearchUsed && message.researchMethod !== 'tavily_web_search' && !(message.sources || []).length) row.append(el('p', 'grounding-note', 'Google Search grounding ve harici web araması kaynak döndürmedi; bu yanıt güncel web kaynaklarıyla doğrulanmış değildir.'));
        renderSources(message.sources, row);
      }
      messagesNode.append(row);
    }
    messagesNode.scrollTop = messagesNode.scrollHeight;
  }
  function renderPendingFiles() {
    pendingFilesNode.replaceChildren();
    for (const file of pendingFiles) {
      const item = el('div', 'pending-file', `${file.name} · ${(file.size / 1024 / 1024).toFixed(2)} MB`);
      const remove = el('button', 'remove-file', 'Kaldır'); remove.type = 'button'; remove.addEventListener('click', () => { pendingFiles = pendingFiles.filter(x => x !== file); renderPendingFiles(); }); item.append(remove); pendingFilesNode.append(item);
    }
    if (state.documents.length) {
      const saved = el('div', 'saved-documents'); saved.append(el('span', '', 'Bu sohbetteki belgeler:'));
      for (const doc of state.documents) saved.append(el('span', 'saved-document', doc.name));
      pendingFilesNode.append(saved);
    }
  }
  function setAuthMode(mode) {
    document.querySelectorAll('[data-auth-tab]').forEach(button => button.classList.toggle('active', button.dataset.authTab === mode));
    $('#login-form').hidden = mode !== 'login'; $('#register-form').hidden = mode !== 'register'; $('#admin-form').hidden = mode !== 'admin';
    $('#auth-status').textContent = '';
  }
  document.querySelectorAll('[data-auth-tab]').forEach(button => button.addEventListener('click', () => setAuthMode(button.dataset.authTab)));
  function showWorkspace(user) {
    currentUser = user; authPanel.hidden = true; workspace.hidden = false;
    const type = user.accountType === 'admin' ? 'Admin' : user.accountType === 'lawyer' ? `Hukukçu · ${user.lawyerStatus === 'active' ? 'Onaylı' : 'Onay bekliyor'}` : 'Genel kullanıcı';
    $('#account-label').textContent = `${user.username} · Hesap No: ${user.accountNumber}`;
    $('#account-meta').textContent = type;
    currentConversationOwnerId = state.conversationId ? null : user.userId;
    updateComposerPermissions();
    $('#admin-users-tab').hidden = user.accountType !== 'admin'; $('#admin-lawyers-tab').hidden = user.accountType !== 'admin';
    renderMessages(); renderPendingFiles();
    loadPortal('conversations');
    restoreFromD1();
  }
  function updateComposerPermissions() {
    const isHumanRole = currentUser && ['admin','lawyer'].includes(currentUser.accountType) && (currentUser.accountType === 'admin' || currentUser.lawyerStatus === 'active');
    const assignedOther = isHumanRole && state.conversationId && currentConversationOwnerId !== currentUser.userId;
    form.hidden = Boolean(assignedOther);
    $('#human-reply-form').hidden = !assignedOther;
  }
  async function claimLocalConversation(user = currentUser) {
    if (!state.conversationId || user?.accountType === 'admin') return true;
    try { await api('/portal/claim', { method: 'POST', headers: {'Content-Type':'application/json'}, body: JSON.stringify({ conversationId: state.conversationId }) }); return true; }
    catch (error) { if (error.status === 409 || error.status === 403) { status.textContent = 'Önceki tarayıcı sohbeti başka bir hesaba bağlı. Gizlilik için bu cihazdaki eski yerel sohbet bağlamı temizlendi.'; state = { conversationId: null, messages: [], documents: [] }; currentConversationOwnerId = currentUser?.userId || null; updateComposerPermissions(); saveState(); renderMessages(); renderPendingFiles(); return false; } throw error; }
  }
  $('#login-form').addEventListener('submit', async event => {
    event.preventDefault(); authStatus.textContent = 'Giriş yapılıyor…';
    try { const data = Object.fromEntries(new FormData(event.currentTarget)); const result = await api('/auth/login', { method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(data) }); await claimLocalConversation(result.user); showWorkspace(result.user); }
    catch (error) { authStatus.textContent = error.message; }
  });
  $('#register-form').addEventListener('submit', async event => {
    event.preventDefault(); authStatus.textContent = 'Hesap oluşturuluyor…';
    try { const data = Object.fromEntries(new FormData(event.currentTarget)); const result = await api('/auth/register', { method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(data) }); const successMessage = `${result.message} Hesap numaranız: ${result.user.accountNumber}`; setAuthMode('login'); authStatus.textContent = successMessage; $('#login-name').value = result.user.username; }
    catch (error) { authStatus.textContent = error.message; }
  });
  $('#admin-form').addEventListener('submit', async event => {
    event.preventDefault(); authStatus.textContent = 'Admin doğrulanıyor…';
    try { const key = $('#admin-key').value; const result = await api('/auth/admin-login', { method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({key}) }); $('#admin-key').value = ''; showWorkspace(result.user); }
    catch (error) { authStatus.textContent = error.message; }
  });
  $('#logout').addEventListener('click', async () => { try { await api('/auth/logout',{method:'POST'}); } catch {} currentUser = null; workspace.hidden = true; authPanel.hidden = false; setAuthMode('login'); });
  $('#change-password').addEventListener('click', async () => {
    if (currentUser?.accountType === 'admin') { status.textContent = 'Admin erişimi ADMIN_START_KEY ile yönetilir. Anahtarı Vercel Secret üzerinden değiştirin.'; return; }
    const oldPassword = prompt('Mevcut şifreniz:'); if (oldPassword === null) return;
    const newPassword = prompt('Yeni şifre (en az 10 karakter):'); if (newPassword === null) return;
    try { await api('/auth/change-password',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({oldPassword,newPassword})}); await api('/auth/logout',{method:'POST'}); currentUser=null; workspace.hidden=true; authPanel.hidden=false; status.textContent=''; authStatus.textContent='Şifre değiştirildi. Yeni şifrenizle tekrar giriş yapın.'; }
    catch(error){status.textContent=error.message;}
  });
  async function loadPortal(mode = portalMode) {
    portalMode = mode; document.querySelectorAll('[data-portal-tab]').forEach(button => button.classList.toggle('active', button.dataset.portalTab === mode)); portalList.replaceChildren();
    try {
      if (mode === 'conversations') {
        const data = await api('/portal/conversations');
        if (!data.conversations.length) { portalList.append(el('p','muted','Henüz kayıtlı sohbet yok.')); return; }
        for (const item of data.conversations) {
          const card = el('div','portal-item');
          const title = item.owner_username ? `${item.owner_username} · ${item.owner_account_number || ''}` : 'Sahibi henüz eşleştirilmemiş sohbet';
          card.append(el('strong','',title)); card.append(el('small','',`${item.conversation_id.slice(0,10)}… · ${item.message_count || 0} mesaj`));
          const open = el('button','mini-button','Sohbeti aç'); open.type='button'; open.addEventListener('click',()=>openConversation(item.conversation_id)); card.append(open);
          if (currentUser.accountType === 'general') { const remove=el('button','mini-button secondary','Sohbeti sil'); remove.type='button'; remove.addEventListener('click',()=>deleteConversation(item.conversation_id)); card.append(remove); }
          if (currentUser.accountType === 'admin') { const grant=el('button','mini-button secondary','Hukukçuya yetki ver'); grant.type='button'; grant.addEventListener('click',()=>grantAccess(item.conversation_id,true)); card.append(grant); const revoke=el('button','mini-button secondary','Hukukçu yetkisini kaldır'); revoke.type='button'; revoke.addEventListener('click',()=>grantAccess(item.conversation_id,false)); card.append(revoke); }
          portalList.append(card);
        }
      } else if (mode === 'files') {
        const data = await api('/portal/files');
        if (!data.files.length) { portalList.append(el('p','muted','Henüz kayıtlı belge yok.')); return; }
        for (const file of data.files) { const card=el('div','portal-item'); card.append(el('strong','',file.name)); card.append(el('small','',`${file.type || 'metin'} · ${file.conversation_id.slice(0,10)}…`)); const open=el('button','mini-button','Belge metnini görüntüle'); open.type='button'; open.addEventListener('click',()=>openFile(file.file_id)); card.append(open); portalList.append(card); }
      } else if (mode === 'lawyers') {
        const data = await api('/portal/lawyers');
        if (!data.lawyers.length) { portalList.append(el('p','muted','Hukukçu başvurusu yok.')); return; }
        for (const lawyer of data.lawyers) { const card=el('div','portal-item'); card.append(el('strong','',`${lawyer.username} · ${lawyer.account_number}`)); card.append(el('small','',`${lawyer.email || 'E-posta yok'} · ${lawyer.lawyer_status}`)); if(lawyer.lawyer_status!=='active'){const approve=el('button','mini-button','Hukukçuyu onayla');approve.type='button';approve.addEventListener('click',()=>setLawyerStatus(lawyer.user_id,'active'));card.append(approve);} if(lawyer.lawyer_status==='active'){const reject=el('button','mini-button secondary','Yetkiyi kaldır');reject.type='button';reject.addEventListener('click',()=>setLawyerStatus(lawyer.user_id,'rejected'));card.append(reject);} portalList.append(card); }
      } else if (mode === 'users') {
        const data = await api('/portal/users');
        if (!data.users.length) { portalList.append(el('p','muted','Kayıtlı kullanıcı yok.')); return; }
        for (const user of data.users) { const card=el('div','portal-item'); card.append(el('strong','',`${user.username} · ${user.account_number}`)); card.append(el('small','',`${user.account_type} · ${user.account_status}`)); const change=el('button','mini-button secondary',user.account_type==='lawyer'?'Genel kullanıcı yap':'Hukukçu yap'); change.type='button'; change.addEventListener('click',()=>setAccountType(user.user_id,user.account_type==='lawyer'?'general':'lawyer')); card.append(change); const suspend=el('button','mini-button secondary',user.account_status==='active'?'Askıya al':'Etkinleştir'); suspend.type='button'; suspend.addEventListener('click',()=>setAccountStatus(user.user_id,user.account_status==='active'?'suspended':'active')); card.append(suspend); portalList.append(card); }
      }
    } catch(error) { portalList.append(el('p','error-text',error.message)); }
  }
  document.querySelectorAll('[data-portal-tab]').forEach(button=>button.addEventListener('click',()=>loadPortal(button.dataset.portalTab)));
  async function openConversation(id) {
    try { const url = new URL(CONVERSATION_URL); url.searchParams.set('id',id); const response=await fetch(url,{credentials:'include',cache:'no-store'}); const payload=await response.json(); if(!response.ok) throw new Error(payload.error||`HTTP ${response.status}`); state={conversationId:id,messages:payload.messages||[],documents:payload.documents||[]}; saveState(); renderMessages(); renderPendingFiles(); status.textContent='Sohbet geçmişi açıldı. Devam edebilirsiniz.'; }
    catch(error){status.textContent=error.message;}
  }
  async function openFile(fileId) {
    try { const url=new URL(`${API}/portal/file`); url.searchParams.set('id',fileId); const data=await api(`/portal/file?id=${encodeURIComponent(fileId)}`); const file=data.file; const overlay=el('div','file-overlay'); const box=el('div','file-viewer'); const head=el('div','file-viewer-head'); head.append(el('strong','',file.name)); const close=el('button','secondary','Kapat'); close.type='button'; close.addEventListener('click',()=>overlay.remove()); head.append(close); box.append(head); box.append(el('pre','file-content',file.text||'Bu dosyadan görüntülenebilir metin çıkarılmamış.')); overlay.append(box); overlay.addEventListener('click',event=>{if(event.target===overlay)overlay.remove();}); document.body.append(overlay); }
    catch(error){status.textContent=error.message;}
  }
  async function deleteConversation(conversationId) {
    if (!confirm('Bu sohbeti ve ekli belge metinlerini kalıcı olarak silmek istiyor musunuz?')) return;
    try {
      const url = new URL(CONVERSATION_URL); url.searchParams.set('id', conversationId);
      const response = await fetch(url, { method: 'DELETE', credentials: 'include', cache: 'no-store' });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(payload.error || `HTTP ${response.status}`);
      if (state.conversationId === conversationId) { state = { conversationId: null, messages: [], documents: [] }; saveState(); renderMessages(); renderPendingFiles(); }
      status.textContent = 'Sohbet silindi.'; loadPortal('conversations');
    } catch (error) { status.textContent = error.message; }
  }
  async function grantAccess(conversationId, allow = true) {
    const accountNumber=prompt(allow ? 'Yetki verilecek, onaylı hukukçunun hesap numarası:' : 'Yetkisi kaldırılacak hukukçunun hesap numarası:'); if(!accountNumber)return;
    try{await api('/portal/grant',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({conversationId,lawyerAccountNumber:accountNumber,allow})});status.textContent=allow?'Hukukçuya sohbet erişimi verildi.':'Hukukçunun sohbet erişimi kaldırıldı.';}
    catch(error){status.textContent=error.message;}
  }
  async function setLawyerStatus(lawyerUserId,statusValue){try{await api('/portal/lawyer-status',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({lawyerUserId,status:statusValue})});loadPortal('lawyers');}catch(error){status.textContent=error.message;}}
  async function setAccountType(userId,accountType){try{await api('/portal/account-type',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({userId,accountType})});loadPortal('users');}catch(error){status.textContent=error.message;}}
  async function setAccountStatus(userId,accountStatus){try{await api('/portal/account-status',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({userId,accountStatus})});loadPortal('users');}catch(error){status.textContent=error.message;}}

  question.addEventListener('input',()=>{counter.textContent=`${question.value.length} / 6000`;});
  async function addFiles(fileList){for(const file of [...fileList]){const ext=file.name.split('.').pop().toLowerCase();if(!ALLOWED.has(ext)){status.textContent=`${file.name}: Bu dosya türü desteklenmiyor.`;continue;}if(file.size<=0||file.size>MAX_FILE){status.textContent=`${file.name}: Dosya boş olamaz ve tek dosya en fazla 2 MB olabilir.`;continue;}if(IMAGE_MIME[ext]){const bytes=new Uint8Array(await file.slice(0,8).arrayBuffer());const head=bytes;const tail=new Uint8Array(await file.slice(Math.max(0,file.size-12)).arrayBuffer());const isPng=head.length===8&&head.join(',')==='137,80,78,71,13,10,26,10'&&file.size>=45;const isJpeg=head.length>=3&&head[0]===255&&head[1]===216&&head[2]===255&&tail.length>=2&&tail[tail.length-2]===255&&tail[tail.length-1]===217;const actual=isPng?'image/png':isJpeg?'image/jpeg':'';if(actual!==IMAGE_MIME[ext]||file.type&&file.type!==actual){status.textContent=`${file.name}: Dosya uzantısı, MIME ve gerçek içerik uyuşmuyor.`;continue;}}const total=pendingFiles.reduce((sum,item)=>sum+item.size,0)+file.size;if(total>MAX_TOTAL){status.textContent='Toplam dosya boyutu 4 MB sınırını aşıyor.';continue;}if(state.documents.length+pendingFiles.length>=5){status.textContent='Bir sohbette en fazla 5 dosya tutulabilir.';continue;}if(!pendingFiles.some(item=>item.name===file.name&&item.size===file.size))pendingFiles.push(file);}renderPendingFiles();}
  filesInput.addEventListener('change',async()=>{await addFiles(filesInput.files);filesInput.value='';});
  const dropZone=$('#drop-zone');
  for(const type of ['dragenter','dragover'])dropZone.addEventListener(type,event=>{event.preventDefault();dropZone.classList.add('drag-active');});
  for(const type of ['dragleave','drop'])dropZone.addEventListener(type,event=>{event.preventDefault();dropZone.classList.remove('drag-active');});
  dropZone.addEventListener('drop',event=>addFiles(event.dataTransfer.files));
  dropZone.addEventListener('click',()=>filesInput.click());
  dropZone.addEventListener('keydown',event=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();filesInput.click();}});
  form.addEventListener('submit',async event=>{
    event.preventDefault();const text=question.value.trim();if(text.length<2){status.textContent='Lütfen bir hukuk sorusu yazın.';return;}
    const priorHistory=state.messages.slice(-12).filter(item=>item.senderType!=='human_admin'&&item.senderType!=='human_lawyer').map(({role,content,sources,model,keySlot,researchMethod,groundingUsed,webSearchUsed,tavilyKeySlot})=>({role,content,sources,model,keySlot,researchMethod,groundingUsed,webSearchUsed,tavilyKeySlot}));
    const optimistic={role:'user',content:text};state.messages.push(optimistic);renderMessages();submit.disabled=true;submit.textContent='Araştırılıyor…';status.textContent='Hukuki kaynaklar, sohbet geçmişi ve belgeler değerlendiriliyor.';
    const data=new FormData();data.append('question',text);if(state.conversationId)data.append('conversationId',state.conversationId);data.append('history',JSON.stringify(priorHistory));data.append('documents',JSON.stringify(state.documents));for(const file of pendingFiles)data.append('files',file,file.name);
    try{const response=await fetch(API_URL,{method:'POST',body:data,credentials:'include'});const payload=await response.json();if(!response.ok)throw new Error(payload.error||'Araştırma isteği başarısız.');state.conversationId=payload.conversationId||state.conversationId;state.documents=Array.isArray(payload.documents)?payload.documents:state.documents;state.messages.push({role:'assistant',content:payload.answer||'Yanıt bulunamadı.',sources:payload.sources||[],model:payload.model||'',keySlot:payload.keySlot??null,researchMethod:payload.researchMethod||'',groundingUsed:payload.groundingUsed,webSearchUsed:payload.webSearchUsed,tavilyKeySlot:payload.tavilyKeySlot});pendingFiles=[];renderPendingFiles();saveState();renderMessages();question.value='';counter.textContent='0 / 6000';status.textContent=payload.webSearchUsed?'Yanıt hazırlandı; Tavily web arama kaynakları eklendi.':payload.groundingUsed?'Yanıt hazırlandı; Google Search kaynakları eklendi.':'Yanıt hazırlandı; arama kaynağı dönmedi.';loadPortal(portalMode);}
    catch(error){if(state.messages.at(-1)===optimistic)state.messages.pop();renderMessages();saveState();status.textContent=error.message||'Bağlantı kurulamadı. Lütfen tekrar deneyin.';}
    finally{submit.disabled=false;submit.textContent='Gönder →';}
  });
  $('#human-reply-form').addEventListener('submit',async event=>{event.preventDefault();if(!state.conversationId)return status.textContent='Önce bir sohbet açın.';const content=$('#human-reply').value.trim();if(content.length<2)return;try{await api('/portal/reply',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({conversationId:state.conversationId,content})});$('#human-reply').value='';await restoreFromD1();status.textContent='Gerçek kişi yanıtı kullanıcıya kaydedildi.';}catch(error){status.textContent=error.message;}});
  newChatButton.addEventListener('click',()=>{state={conversationId:null,messages:[],documents:[]};currentConversationOwnerId=currentUser?.userId||null;updateComposerPermissions();pendingFiles=[];saveState();renderMessages();renderPendingFiles();status.textContent='Yeni sohbet hazır. Önceki sohbetiniz geçmişte korunuyor.';});
  async function restoreFromD1(){if(!state.conversationId)return;try{const url=new URL(CONVERSATION_URL);url.searchParams.set('id',state.conversationId);const response=await fetch(url,{headers:{Accept:'application/json'},credentials:'include',cache:'no-store'});const payload=await response.json();if(!response.ok){if(response.status===404||response.status===403)state.conversationId=null;throw new Error(payload.error||`HTTP ${response.status}`);}state.messages=Array.isArray(payload.messages)?payload.messages:state.messages;state.documents=Array.isArray(payload.documents)?payload.documents:state.documents;currentConversationOwnerId=payload.ownerUserId||null;updateComposerPermissions();saveState();renderMessages();renderPendingFiles();}catch(error){updateComposerPermissions();status.textContent=`Sohbet geçmişi yüklenemedi: ${error.message}`;saveState();}}
  async function init(){try{const data=await api('/auth/me');if(data.ok&&data.user){await claimLocalConversation(data.user);showWorkspace(data.user);}else{authPanel.hidden=false;workspace.hidden=true;}}catch{authPanel.hidden=false;workspace.hidden=true;}}
  init();
})();
