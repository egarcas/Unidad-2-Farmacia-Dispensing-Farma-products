(() => {
  const status = document.getElementById('status');
  const voiceSelect = document.getElementById('voice');
  const buttons = [...document.querySelectorAll('button[data-english]')];
  const supported = 'speechSynthesis' in window;
  let current = null;
  let voices = [];
  const score = voice => (/natural|neural|online/i.test(voice.name) ? 100 : 0) + (/en-GB/i.test(voice.lang) ? 20 : 0) + (/en-US/i.test(voice.lang) ? 10 : 0);
  function updateVoices() {
    if (!supported) return;
    const previous = voiceSelect.value;
    voices = speechSynthesis.getVoices().filter(v => /^en(?:-|_)/i.test(v.lang)).sort((a,b) => score(b)-score(a));
    voiceSelect.replaceChildren();
    if (!voices.length) {
      voiceSelect.add(new Option('No hay voces inglesas disponibles', ''));
      return;
    }
    voices.forEach(v => voiceSelect.add(new Option(`${v.name} (${v.lang})`, v.voiceURI)));
    if (voices.some(v => v.voiceURI === previous)) voiceSelect.value = previous;
  }
  function reset() { buttons.forEach(b => b.setAttribute('aria-pressed','false')); current = null; }
  if (supported) { updateVoices(); speechSynthesis.addEventListener('voiceschanged', updateVoices); }
  else { voiceSelect.replaceChildren(new Option('Voz no disponible', '')); }
  document.getElementById('stop').addEventListener('click', () => {
    if (supported) speechSynthesis.cancel();
    reset(); status.textContent = 'Audio detenido.';
  });
  buttons.forEach(button => button.addEventListener('click', () => {
    if (!supported) { status.textContent = 'Este navegador no permite reproducir voz. Prueba en Chrome, Edge o Safari.'; return; }
    speechSynthesis.cancel(); reset();
    const voice = voices.find(v => v.voiceURI === voiceSelect.value);
    if (!voice) { status.textContent = 'No hay una voz inglesa disponible. Instala una voz inglesa en el dispositivo y vuelve a abrir la página.'; return; }
    const utterance = new SpeechSynthesisUtterance(button.dataset.english);
    utterance.voice = voice; utterance.lang = voice.lang;
    utterance.rate = Number(document.getElementById('speed').value);
    current = utterance;
    utterance.onend = () => { if (current === utterance) { reset(); status.textContent = ''; } };
    utterance.onerror = event => { if (current === utterance) { reset(); status.textContent = event.error === 'canceled' ? '' : 'No ha sido posible reproducir esta frase. Prueba otra voz.'; } };
    button.setAttribute('aria-pressed','true'); status.textContent = 'Reproduciendo…';
    speechSynthesis.speak(utterance);
  }));
})();
document.querySelectorAll('.unit-card').forEach(card => card.addEventListener('toggle', () => { if (card.open) document.querySelectorAll('.unit-card').forEach(other => { if (other !== card) other.open = false; }); }));
