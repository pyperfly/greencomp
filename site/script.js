// Grünpflege Schank – Entwurf 1: Aufklappen, Karussell, Dialoge, Bildansicht
(() => {
  // Sections: Zusatztext + Bilder per Plus/Minus auf-/zuklappen
  document.querySelectorAll('.toggle').forEach(btn => {
    const panel = document.getElementById(btn.getAttribute('aria-controls'));
    btn.addEventListener('click', () => {
      const open = btn.getAttribute('aria-expanded') !== 'true';
      btn.setAttribute('aria-expanded', String(open));
      panel.hidden = !open;
      btn.setAttribute('aria-label', open ? btn.dataset.open : btn.dataset.closed);
    });
  });

  // Karussell mit Überblenden
  document.querySelectorAll('.carousel').forEach(car => {
    const track = car.querySelector('.track');
    const slides = [...track.children];
    const dots = car.querySelector('.dots');
    slides.forEach(() => dots.appendChild(document.createElement('span')));
    let cur = 0;
    const show = i => {
      cur = (i + slides.length) % slides.length;
      slides.forEach((s, n) => { s.classList.toggle('on', n === cur); s.setAttribute('aria-hidden', String(n !== cur)); });
      [...dots.children].forEach((d, n) => d.classList.toggle('on', n === cur));
    };
    car.querySelector('.prev').addEventListener('click', () => show(cur - 1));
    car.querySelector('.next').addEventListener('click', () => show(cur + 1));
    track.addEventListener('keydown', e => {
      if (e.key === 'ArrowRight') { e.preventDefault(); show(cur + 1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); show(cur - 1); }
    });
    // Wischen auf dem Handy
    let x0 = null;
    track.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; }, { passive: true });
    track.addEventListener('touchend', e => {
      if (x0 === null) return;
      const dx = e.changedTouches[0].clientX - x0; x0 = null;
      if (Math.abs(dx) > 40) show(cur + (dx < 0 ? 1 : -1));
    }, { passive: true });
    show(0);
    // automatisch weiter, Pause bei Hover/Fokus, aus bei reduzierter Bewegung
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      let paused = false;
      ['mouseenter', 'focusin'].forEach(ev => car.addEventListener(ev, () => paused = true));
      ['mouseleave', 'focusout'].forEach(ev => car.addEventListener(ev, () => paused = false));
      setInterval(() => { if (!paused && !document.hidden) show(cur + 1); }, 6000);
    }
  });

  // Impressum / Datenschutz
  document.querySelectorAll('[data-dialog]').forEach(btn =>
    btn.addEventListener('click', () => document.getElementById(btn.dataset.dialog).showModal()));

  // Bildansicht (Lightbox)
  const lb = document.getElementById('lightbox');
  const lbImg = lb.querySelector('img');
  document.querySelectorAll('.tile').forEach(a => a.addEventListener('click', e => {
    e.preventDefault();
    const img = a.querySelector('img');
    lbImg.src = a.dataset.full;
    lbImg.alt = img.alt;
    lb.showModal();
  }));

  // Klick auf den Hintergrund schließt Dialoge
  document.querySelectorAll('dialog').forEach(d => d.addEventListener('click', e => {
    if (e.target === d) d.close();
  }));
})();
