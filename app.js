(() => {
  'use strict';

  const whatsappNumber = '59178935960';
  const plans = Object.freeze({
    hora: { name: 'Show de 1 hora', price: 300, duration: '1 hora' },
    pequeno: { name: 'Show pequeño (familiar)', price: 800, duration: '2 horas con 30 minutos' },
    completo: { name: 'Show completo', price: 1300, duration: 'Toda la fiesta' },
    especial: { name: 'Show especial', price: 1800, duration: 'Toda la fiesta' }
  });
  const photos = [
    { id: 12, category: 'personajes', caption: 'Cumpleaños con Champirulo y sus personajes', position: 'center' },
    { id: 2, category: 'equipo', caption: 'El equipo de las sonrisas', position: 'center' },
    { id: 8, category: 'personajes', caption: 'La fantasía se suma a la fiesta', position: 'center' },
    { id: 6, category: 'pintacaritas', caption: 'Un poquito de color y mucha imaginación', position: 'center' },
    { id: 14, category: 'personajes', caption: 'Cada temática tiene su magia', position: 'center 30%' },
    { id: 21, category: 'equipo', caption: 'Champirulo, listo para celebrar', position: 'center 30%' },
    { id: 1, category: 'equipo', caption: '¡Que empiece el show!', position: 'center' },
    { id: 4, category: 'equipo', caption: 'Momentos para compartir en familia', position: 'center' },
    { id: 5, category: 'equipo', caption: 'Baile y alegría en el escenario', position: 'center' },
    { id: 7, category: 'personajes', caption: 'Historias que se vuelven fiesta', position: 'center' },
    { id: 9, category: 'equipo', caption: 'Una pose con toda la energía', position: 'center' },
    { id: 10, category: 'personajes', caption: 'Una fiesta con mucho color', position: 'center' },
    { id: 11, category: 'pintacaritas', caption: 'Pequeños detalles, grandes sonrisas', position: 'center' },
    { id: 13, category: 'personajes', caption: 'Recuerdos junto a los personajes', position: 'center' },
    { id: 15, category: 'personajes', caption: 'Personajes que llenan el escenario', position: 'center 35%' },
    { id: 16, category: 'personajes', caption: 'Todos invitados a la diversión', position: 'center' },
    { id: 18, category: 'equipo', caption: 'Risas detrás de cada celebración', position: 'center 35%' },
    { id: 19, category: 'equipo', caption: 'El equipo se suma a tu temática', position: 'center 35%' },
    { id: 20, category: 'personajes', caption: 'Un show para imaginar', position: 'center 35%' },
    { id: 3, category: 'equipo', caption: '¡Somos el equipo de Champirulo!', position: 'center' },
    { id: 22, category: 'equipo', caption: 'Un collage de momentos felices', position: 'center' }
  ];

  const nav = document.querySelector('#navigation');
  const menuToggle = document.querySelector('.menu-toggle');
  function closeMenu() {
    nav.classList.remove('is-open');
    menuToggle.setAttribute('aria-expanded', 'false');
    menuToggle.setAttribute('aria-label', 'Abrir menú');
  }
  menuToggle.addEventListener('click', () => {
    const open = menuToggle.getAttribute('aria-expanded') !== 'true';
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
    nav.classList.toggle('is-open', open);
  });
  nav.querySelectorAll('a').forEach(link => link.addEventListener('click', closeMenu));
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menuToggle.getAttribute('aria-expanded') === 'true') {
      closeMenu();
      menuToggle.focus();
    }
  });
  document.addEventListener('click', event => {
    if (!event.target.closest('.header')) closeMenu();
  });
  window.matchMedia('(min-width: 721px)').addEventListener('change', closeMenu);

  const gallery = document.querySelector('#gallery-grid');
  const galleryStatus = document.querySelector('#gallery-status');
  const moreButton = document.querySelector('#gallery-more');
  let activeFilter = 'todos';
  let visibleCount = 6;
  let currentPhotos = photos;
  let selectedPhoto = 0;
  let lightboxOpener = null;
  const photoPath = (photo, small = false) => `assets/show-${String(photo.id).padStart(2, '0')}${small ? '-small' : ''}.webp`;

  function renderGallery() {
    currentPhotos = activeFilter === 'todos' ? photos : photos.filter(photo => photo.category === activeFilter);
    const visible = currentPhotos.slice(0, visibleCount);
    gallery.replaceChildren();
    visible.forEach((photo, index) => {
      const button = document.createElement('button');
      button.className = 'gallery-item';
      button.type = 'button';
      button.setAttribute('aria-label', `Ampliar fotografía: ${photo.caption}`);
      const img = document.createElement('img');
      img.src = photoPath(photo, true);
      img.alt = photo.caption;
      img.width = 720;
      img.height = 514;
      img.loading = 'lazy';
      img.decoding = 'async';
      img.style.objectPosition = photo.position;
      const caption = document.createElement('span');
      caption.className = 'gallery-caption';
      caption.textContent = photo.caption;
      const zoom = document.createElement('span');
      zoom.className = 'gallery-zoom';
      zoom.setAttribute('aria-hidden', 'true');
      zoom.textContent = '+';
      button.append(img, caption, zoom);
      button.addEventListener('click', () => openLightbox(index, button));
      gallery.append(button);
    });
    moreButton.hidden = visibleCount >= currentPhotos.length;
    galleryStatus.textContent = `${visible.length} de ${currentPhotos.length} fotografías.`;
  }

  document.querySelectorAll('.filter-button').forEach(button => {
    button.addEventListener('click', () => {
      activeFilter = button.dataset.filter;
      visibleCount = 6;
      document.querySelectorAll('.filter-button').forEach(item => {
        const active = item === button;
        item.classList.toggle('active', active);
        item.setAttribute('aria-pressed', String(active));
      });
      renderGallery();
    });
  });
  moreButton.addEventListener('click', () => {
    const firstNewIndex = Math.min(visibleCount, currentPhotos.length - 1);
    visibleCount += 6;
    renderGallery();
    gallery.children[firstNewIndex]?.focus({ preventScroll: true });
  });

  const lightbox = document.querySelector('#lightbox');
  const lightboxImage = document.querySelector('#lightbox-image');
  function updateLightbox() {
    const photo = currentPhotos[selectedPhoto];
    lightboxImage.src = photoPath(photo);
    lightboxImage.alt = photo.caption;
    document.querySelector('#lightbox-caption').textContent = photo.caption;
    document.querySelector('#lightbox-counter').textContent = `${selectedPhoto + 1} / ${currentPhotos.length}`;
  }
  function openLightbox(index, opener) {
    selectedPhoto = index;
    lightboxOpener = opener;
    updateLightbox();
    lightbox.showModal();
    document.body.classList.add('modal-open');
  }
  function changePhoto(direction) {
    selectedPhoto = (selectedPhoto + direction + currentPhotos.length) % currentPhotos.length;
    updateLightbox();
  }
  document.querySelector('.lightbox-close').addEventListener('click', () => lightbox.close());
  document.querySelector('.lightbox-prev').addEventListener('click', () => changePhoto(-1));
  document.querySelector('.lightbox-next').addEventListener('click', () => changePhoto(1));
  lightbox.addEventListener('keydown', event => {
    if (event.key === 'ArrowRight') { event.preventDefault(); changePhoto(1); }
    if (event.key === 'ArrowLeft') { event.preventDefault(); changePhoto(-1); }
  });
  lightbox.addEventListener('click', event => {
    if (event.target === lightbox) lightbox.close();
  });
  lightbox.addEventListener('close', () => {
    document.body.classList.remove('modal-open');
    lightboxOpener?.focus({ preventScroll: true });
  });
  renderGallery();

  const form = document.querySelector('#reservation-form');
  const planSelect = document.querySelector('#plan');
  const summary = document.querySelector('#selected-plan span');
  const dateInput = document.querySelector('#date');
  const formNote = document.querySelector('#form-note');
  function localToday() {
    const parts = new Intl.DateTimeFormat('en-US', { timeZone: 'America/La_Paz', year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(new Date());
    const getPart = type => parts.find(part => part.type === type).value;
    return `${getPart('year')}-${getPart('month')}-${getPart('day')}`;
  }
  dateInput.min = localToday();
  function updatePlan() {
    const plan = plans[planSelect.value];
    summary.textContent = plan ? `${plan.name} · ${plan.price} Bs · ${plan.duration}` : 'Encontraremos el show para tu celebración.';
  }
  planSelect.addEventListener('change', updatePlan);
  document.querySelectorAll('.package-select').forEach(link => {
    link.addEventListener('click', () => {
      planSelect.value = link.dataset.plan;
      updatePlan();
    });
  });
  document.querySelector('#name').addEventListener('input', event => event.target.setCustomValidity(''));
  function prettyDate(value) {
    const [year, month, day] = value.split('-');
    return `${day}/${month}/${year}`;
  }
  form.addEventListener('submit', event => {
    event.preventDefault();
    dateInput.min = localToday();
    const nameInput = document.querySelector('#name');
    nameInput.setCustomValidity(nameInput.value.trim() ? '' : 'Escribe tu nombre para preparar la consulta.');
    if (!form.reportValidity()) return;
    const data = new FormData(form);
    const plan = plans[data.get('plan')];
    const message = [`Hola, Champirulo. Soy ${data.get('name').trim()} y quisiera consultar por un show infantil.`];
    message.push(plan ? `Paquete: ${plan.name} (${plan.price} Bs).\nDuración: ${plan.duration}.` : 'Me gustaría que me orienten para elegir un paquete.');
    if (data.get('date')) message.push(`Fecha: ${prettyDate(data.get('date'))}.`);
    if (data.get('place').trim()) message.push(`Lugar: ${data.get('place').trim()}.`);
    if (data.get('details').trim()) message.push(`Detalles: ${data.get('details').trim()}`);
    message.push('¿Tienen disponibilidad? Quisiera coordinar los detalles de la reserva.');
    const url = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message.join('\n\n'))}`;
    window.open(url, '_blank', 'noopener,noreferrer');
    formNote.replaceChildren(document.createTextNode('Tu consulta está preparada. Si WhatsApp no se abrió, '));
    const fallback = document.createElement('a');
    fallback.href = url;
    fallback.target = '_blank';
    fallback.rel = 'noopener noreferrer';
    fallback.textContent = 'abre tu mensaje aquí';
    formNote.append(fallback, document.createTextNode('. La reserva se confirma al coordinar con Champirulo.'));
  });
  document.querySelector('#year').textContent = new Intl.DateTimeFormat('es-BO', { timeZone: 'America/La_Paz', year: 'numeric' }).format(new Date());
})();
