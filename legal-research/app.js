(() => {
  const API_URL = 'https://disfilm-research-lab.vercel.app/api/legal/ask';
  const form = document.querySelector('#research-form');
  const question = document.querySelector('#question');
  const counter = document.querySelector('#counter');
  const submit = document.querySelector('#submit');
  const status = document.querySelector('#status');
  const result = document.querySelector('#result');
  const answer = document.querySelector('#answer');
  const sources = document.querySelector('#sources');
  const disclaimer = document.querySelector('#disclaimer');

  question.addEventListener('input', () => { counter.textContent = `${question.value.length} / 6000`; });

  function renderAnswer(text) {
    answer.textContent = text || 'Yanıt bulunamadı.';
    answer.style.whiteSpace = 'pre-wrap';
  }

  function renderSources(items) {
    sources.replaceChildren();
    if (!items?.length) {
      const p = document.createElement('p'); p.textContent = 'Grounding kaynak bağlantısı döndürülmedi; kaynak doğrulaması yapılamadı.'; sources.append(p); return;
    }
    for (const source of items) {
      const article = document.createElement('article'); article.className = `source ${source.tier || 'unverified'}`;
      const heading = document.createElement('strong'); heading.textContent = source.label || source.title || 'Kaynak';
      const tier = document.createElement('span'); tier.className = 'tier';
      tier.textContent = source.tier === 'primary' ? 'Birincil kaynak' : source.tier === 'secondary' ? 'İkincil kaynak' : 'Doğrulanmamış';
      if (typeof source.url === 'string' && source.url.startsWith('https://')) {
        const link = document.createElement('a'); link.href = source.url; link.target = '_blank'; link.rel = 'noopener noreferrer'; link.textContent = source.title || source.url;
        article.append(heading, tier, link);
      } else { article.append(heading, tier); } sources.append(article);
    }
  }

  form.addEventListener('submit', async event => {
    event.preventDefault();
    const text = question.value.trim();
    if (text.length < 12) { status.textContent = 'Lütfen daha açıklayıcı bir hukuk sorusu yazın.'; return; }
    submit.disabled = true; submit.textContent = 'Araştırılıyor…'; status.textContent = 'Resmî kaynaklar ve açık yayınlar taranıyor.'; result.hidden = true;
    try {
      const response = await fetch(API_URL, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ question: text }) });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error || 'Araştırma isteği başarısız.');
      renderAnswer(payload.answer); renderSources(payload.sources); disclaimer.textContent = payload.disclaimer || '';
      result.hidden = false; status.textContent = 'Araştırma tamamlandı.';
    } catch (error) {
      status.textContent = error.message || 'Bağlantı kurulamadı. Lütfen tekrar deneyin.';
    } finally { submit.disabled = false; submit.textContent = 'Araştırmayı başlat →'; }
  });
})();
