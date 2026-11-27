(() => {
  'use strict';

  const colors = ['#ffe274', '#ff86bf', '#76eee5', '#cba3ff', '#ffffff'];
  const sky = document.querySelector('#party-confetti');
  const motionToggle = document.querySelector('#motion-toggle');
  const magicButton = document.querySelector('#magic-button');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let paused = reducedMotion.matches;
  let userPaused = false;

  // Capas decorativas ligeras: el movimiento se realiza en CSS.
  const decorations = document.createDocumentFragment();
  for (let i = 0; i < 26; i += 1) {
    const piece = document.createElement('span');
    piece.className = 'confetti-piece';
    piece.style.setProperty('--left', `${(i * 31 + 4) % 100}%`);
    piece.style.setProperty('--size', `${4 + (i % 4) * 1.5}px`);
    piece.style.setProperty('--color', colors[i % colors.length]);
    piece.style.setProperty('--duration', `${10 + (i % 5) * 1.8}s`);
    piece.style.setProperty('--delay', `${-(i % 13) * 1.2}s`);
    decorations.append(piece);
  }
  sky.append(decorations);

  function updateMotion() {
    paused = userPaused || reducedMotion.matches;
    document.body.classList.toggle('effects-paused', paused);
    motionToggle.setAttribute('aria-pressed', String(paused));
    motionToggle.setAttribute('aria-label', paused ? 'Activar las animaciones decorativas' : 'Pausar las animaciones decorativas');
    motionToggle.querySelector('.motion-label').textContent = paused ? 'Activar efectos' : 'Pausar efectos';
    motionToggle.querySelector('.motion-symbol').textContent = paused ? '▷' : 'Ⅱ';
    magicButton.disabled = paused;
    if (paused) document.querySelectorAll('.burst-piece').forEach(piece => piece.remove());
  }
  motionToggle.addEventListener('click', () => {
    userPaused = !userPaused;
    updateMotion();
  });
  reducedMotion.addEventListener('change', updateMotion);
  updateMotion();

  // El visitante puede lanzar una pequeña lluvia de confeti.
  magicButton.addEventListener('click', () => {
    if (paused) return;
    document.querySelectorAll('.burst-piece').forEach(piece => piece.remove());
    const bounds = magicButton.getBoundingClientRect();
    const originX = bounds.left + bounds.width / 2;
    const originY = bounds.top;
    const burst = document.createDocumentFragment();
    for (let i = 0; i < 42; i += 1) {
      const piece = document.createElement('span');
      piece.className = 'burst-piece';
      piece.setAttribute('aria-hidden', 'true');
      const angle = Math.PI + (i / 41) * Math.PI;
      const distance = 95 + (i % 7) * 28;
      piece.style.setProperty('--origin-x', `${originX}px`);
      piece.style.setProperty('--origin-y', `${originY}px`);
      piece.style.setProperty('--burst-x', `${Math.cos(angle) * distance}px`);
      piece.style.setProperty('--burst-y', `${Math.sin(angle) * distance + 65}px`);
      piece.style.setProperty('--burst-spin', `${(i % 2 ? -1 : 1) * (200 + i * 12)}deg`);
      piece.style.setProperty('--color', colors[i % colors.length]);
      piece.addEventListener('animationend', () => piece.remove(), { once: true });
      burst.append(piece);
    }
    document.body.append(burst);
    // Limpieza también cuando el navegador interrumpe una animación.
    window.setTimeout(() => document.querySelectorAll('.burst-piece').forEach(piece => piece.remove()), 1500);
  });

  // El contenido siempre permanece visible cuando se reducen los efectos.
  if ('IntersectionObserver' in window && !reducedMotion.matches) {
    const revealObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-revealed');
        revealObserver.unobserve(entry.target);
      });
    }, { threshold: 0.08 });
    document.querySelectorAll('.experience-card, .package-card, .section-heading, .center-heading, .reservation-form, .faq-heading').forEach((element, index) => {
      element.classList.add('reveal-ready');
      element.style.setProperty('--reveal-delay', `${(index % 3) * 75}ms`);
      revealObserver.observe(element);
    });
  }
})();
