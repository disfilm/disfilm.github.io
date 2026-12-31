(() => {
  const API_URL = 'https://disfilm-research-lab.vercel.app/api/legal/ask';
  const CONVERSATION_URL = 'https://disfilm-research-lab.vercel.app/api/legal/conversation';
  const STORAGE_KEY = 'disfilm-legal-chat-v2';
  const form = document.querySelector('#research-form');
  const question = document.querySelector('#question');
  const counter = document.querySelector('#counter');
  const submit = document.querySelector('#submit');
  const status = document.querySelector('#status');
  const messagesNode = document.querySelector('#messages');
  const filesInput = document.querySelector('#files');
  const pendingFilesNode = document.querySelector('#pending-files');
  const newChatButton = document.querySelector('#new-chat');
  const MAX_FILE = 2 * 1024 * 1024;
  const MAX_TOTAL = 4 * 1024 * 1024;
  const ALLOWED = new Set(['pdf', 'docx', 'txt', 'md', 'csv', 'rtf']);
  let state = loadState();
  let pendingFiles = [];

  function loadState() {
    try {
      const value = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
      return { conversationId: typeof value.conversationId === 'string' ? value.conversationId : null, messages: Array.isArray(value.messages) ? value.messages : [], documents: Array.isArray(value.documents) ? value.documents : [] };
    } catch { return { messages: [], documents: [] }; }
  }
  function saveState() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); }
    catch { status.textContent = 'Tarayıcı saklama alanı dolu. Eski sohbetleri temizleyin veya yeni sohbet başlatın.'; }
  }
  function element(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }
  function renderSources(items, target) {
    if (!items?.length) return;
    const section = element('div', 'message-sources');
    section.append(element('strong', '', 'Kaynaklar'));
    for (const source of items) {
      const item = element('div', `source ${source.tier || 'unverified'}`);
      item.append(element('span', 'source-tier', source.tier === 'primary' ? 'Birincil' : source.tier === 'secondary' ? 'İkincil' : 'Doğrulanmamış'));
      const link = document.createElement('a');
      link.textContent = source.title || source.label || source.url || 'Kaynak';
      if (typeof source.url === 'string' && source.url.startsWith('https://')) { link.href = source.url; link.target = '_blank'; link.rel = 'noopener noreferrer'; }
      else link.removeAttribute('href');
      item.append(link); section.append(item);
    }
    target.append(section);
  }
  function renderMessages() {
    messagesNode.replaceChildren();
    if (!state.messages.length) {
      const welcome = element('div', 'welcome');
      welcome.append(element('strong', '', 'Nasıl yardımcı olabilirim?'));
      welcome.append(element('p', '', 'Hukuki sorunuzu yazın. İsterseniz PDF, DOCX, TXT, MD, CSV veya RTF belgeleri de ekleyin.'));
      messagesNode.append(welcome); return;
    }
    for (const message of state.messages) {
      const row = element('article', `message ${message.role}`);
      row.append(element('div', 'message-role', message.role === 'user' ? 'Siz' : `Legal Research AI${message.model ? ` · ${message.model}` : ''}`));
      row.append(element('div', 'message-content', message.content || ''));
      if (message.role === 'assistant') {
        if (message.researchMethod) row.append(element('p', 'grounding-note', `Araştırma yöntemi: ${message.researchMethod}${message.keySlot ? ` · Anahtar yuvası ${message.keySlot}` : ''}`));
        if (message.groundingUsed === false) row.append(element('p', 'grounding-note', 'Bu yanıtta Google Search grounding kullanılamadı; kaynak bağlantıları doğrulanmış arama sonucu olarak sunulmamıştır.'));
        renderSources(message.sources, row);
      }
      messagesNode.append(row);
    }
    messagesNode.scrollTop = messagesNode.scrollHeight;
  }
  function renderPendingFiles() {
    pendingFilesNode.replaceChildren();
    for (const file of pendingFiles) {
      const item = element('div', 'pending-file', `${file.name} · ${(file.size / 1024 / 1024).toFixed(2)} MB`);
      const remove = element('button', 'remove-file', 'Kaldır');
      remove.type = 'button'; remove.addEventListener('click', () => { pendingFiles = pendingFiles.filter(x => x !== file); renderPendingFiles(); });
      item.append(remove); pendingFilesNode.append(item);
    }
    if (state.documents.length) {
      const saved = element('div', 'saved-documents');
      saved.append(element('span', '', 'Sohbetteki belgeler:'));
      for (const doc of state.documents) {
        const chip = element('span', 'saved-document', doc.name);
        const remove = element('button', 'remove-file', 'Sil');
        remove.type = 'button'; remove.addEventListener('click', () => { state.documents = state.documents.filter(x => x !== doc); saveState(); renderPendingFiles(); });
        chip.append(remove); saved.append(chip);
      }
      pendingFilesNode.append(saved);
    }
  }
  question.addEventListener('input', () => { counter.textContent = `${question.value.length} / 6000`; });
  filesInput.addEventListener('change', () => {
    const selected = [...filesInput.files];
    
    for (const file of selected) {
      const ext = file.name.split('.').pop().toLowerCase();
      if (!ALLOWED.has(ext)) { status.textContent = `${file.name}: Bu dosya türü desteklenmiyor.`; continue; }
      if (file.size > MAX_FILE) { status.textContent = `${file.name}: Tek dosya en fazla 2 MB olabilir.`; continue; }
      const total = pendingFiles.reduce((sum, item) => sum + item.size, 0) + file.size;
      if (total > MAX_TOTAL) { status.textContent = 'Toplam dosya boyutu 4 MB sınırını aşıyor.'; continue; }
      if (state.documents.length + pendingFiles.length >= 5) { status.textContent = 'Bir sohbette en fazla 5 belge tutulabilir.'; continue; }
      if (!pendingFiles.some(item => item.name === file.name && item.size === file.size)) pendingFiles.push(file);
    }
    filesInput.value = ''; renderPendingFiles();
  });

  form.addEventListener('submit', async event => {
    event.preventDefault();
    const text = question.value.trim();
    if (text.length < 2) { status.textContent = 'Lütfen bir hukuk sorusu yazın.'; return; }
    const priorHistory = state.messages.slice(-12).map(({ role, content, sources, model, keySlot, researchMethod, groundingUsed }) => ({ role, content, sources, model, keySlot, researchMethod, groundingUsed }));
    state.messages.push({ role: 'user', content: text });
    renderMessages();
    submit.disabled = true; submit.textContent = 'Araştırılıyor…';
    status.textContent = 'Hukuki bağlam, önceki mesajlar ve eklenen belgeler değerlendiriliyor.';
    const data = new FormData();
    data.append('question', text);
    if (state.conversationId) data.append('conversationId', state.conversationId);
    data.append('history', JSON.stringify(priorHistory));
    data.append('documents', JSON.stringify(state.documents));
    for (const file of pendingFiles) data.append('files', file, file.name);
    try {
      const response = await fetch(API_URL, { method: 'POST', body: data });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error || 'Araştırma isteği başarısız.');
      state.conversationId = payload.conversationId || state.conversationId;
      state.documents = Array.isArray(payload.documents) ? payload.documents : state.documents;
      state.messages.push({ role: 'assistant', content: payload.answer || 'Yanıt bulunamadı.', sources: payload.sources || [], model: payload.model || '', keySlot: payload.keySlot ?? null, researchMethod: payload.researchMethod || '', groundingUsed: payload.groundingUsed });
      pendingFiles = []; renderPendingFiles(); saveState(); renderMessages();
      question.value = ''; counter.textContent = '0 / 6000';
      status.textContent = payload.groundingUsed ? 'Yanıt hazırlandı; arama kaynakları eklendi.' : 'Yanıt hazırlandı; bu modelde Search grounding kullanılamadı.';
    } catch (error) {
      // Hata halinde form metnini koru; geçmişe başarısız kullanıcı mesajını ekleme.
      if (state.messages.at(-1)?.role === 'user' && state.messages.at(-1)?.content === text) state.messages.pop();
      renderMessages(); saveState(); status.textContent = error.message || 'Bağlantı kurulamadı. Lütfen tekrar deneyin.';
    } finally { submit.disabled = false; submit.textContent = 'Gönder →'; }
  });

  newChatButton.addEventListener('click', async () => {
    if (state.messages.length && !window.confirm('Bu sohbet ve ekli belge metinleri Cloudflare D1 belleğinden de silinsin mi?')) return;
    newChatButton.disabled = true;
    try {
      if (state.conversationId) {
        const url = new URL(CONVERSATION_URL); url.searchParams.set('id', state.conversationId);
        const response = await fetch(url, { method: 'DELETE', cache: 'no-store' });
        const payload = await response.json().catch(() => ({}));
        if (!response.ok && response.status !== 404) throw new Error(payload.error || `HTTP ${response.status}`);
      }
      state = { conversationId: null, messages: [], documents: [] }; pendingFiles = []; saveState(); renderMessages(); renderPendingFiles(); status.textContent = 'Sohbet ve D1 belleği temizlendi. Yeni sohbet hazır.';
    } catch (error) { status.textContent = `Sohbet D1 belleğinden silinemedi: ${error.message}. Mevcut sohbet korundu.`; }
    finally { newChatButton.disabled = false; }
  });
  async function restoreFromD1() {
    if (!state.conversationId) return;
    try {
      const url = new URL(CONVERSATION_URL); url.searchParams.set('id', state.conversationId);
      const response = await fetch(url, { headers: { Accept: 'application/json' }, cache: 'no-store' });
      const payload = await response.json();
      if (!response.ok) { if (response.status === 404) state.conversationId = null; throw new Error(payload.error || `HTTP ${response.status}`); }
      state.messages = Array.isArray(payload.messages) ? payload.messages : state.messages;
      state.documents = Array.isArray(payload.documents) ? payload.documents : state.documents;
      saveState(); renderMessages(); renderPendingFiles();
      status.textContent = 'Sohbet geçmişi Cloudflare D1 belleğinden yüklendi.';
    } catch (error) {
      if (error?.code === 'LEGAL_CONVERSATION_NOT_FOUND') state.conversationId = null;
      status.textContent = `D1 sohbet geçmişi yüklenemedi: ${error.message}. Yerel kopya korunuyor.`;
      saveState();
    }
  }
  renderMessages(); renderPendingFiles(); restoreFromD1();
})();
