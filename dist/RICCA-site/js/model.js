/* Страницы модели, проекта и HoReCa (tools/model-pages.mjs, tools/project-pages.mjs, horeca.html).
   Без JS всё видно: фото листаются, раскрывашки открываются, форма открывает WhatsApp. Скрипт добавляет:
   — счётчик фото в карусели первого экрана;
   — адреса фото для слайдов галереи, кроме первого (data-src → src): без JS те же фото отдаёт <noscript>;
   — форму «Написать нам» → сообщение в WhatsApp с названием модели и адресом страницы;
   — раскрывашку «Написать нам» по ссылке #write;
   — «живые» кнопки: касание ставит .is-tap на 450 мс, чтобы короткое нажатие на телефоне успело показать движение (css/model.css). */
(() => {
  const gal = document.querySelector('[data-gal]'), out = document.querySelector('[data-gal-i]');
  if (gal && out) gal.addEventListener('scroll', () => { out.textContent = Math.round(gal.scrollLeft / Math.max(1, gal.firstElementChild.offsetWidth)) + 1; }, { passive: true });

  /* Слайды галереи, кроме первого, приходят с data-src (tools/model-pages.mjs): на телефоне их не видно, пока не листнёшь,
     и качаться вместе с главным фото они не должны. Адреса подставляем после загрузки страницы или при первом касании,
     прокрутке или фокусе в галерее — что раньше. На широком экране галерея стоит столбцом и видна сразу — там не ждём. */
  const late = gal ? [...gal.querySelectorAll('img[data-src]')] : [];
  if (late.length) {
    const fill = () => late.splice(0).forEach((im) => {
      if (im.dataset.srcset) im.srcset = im.dataset.srcset;
      im.src = im.dataset.src;
      im.removeAttribute('data-srcset'); im.removeAttribute('data-src');
    });
    if (document.readyState === 'complete' || window.matchMedia('(min-width: 960px)').matches) fill();
    else {
      window.addEventListener('load', fill, { once: true });
      ['pointerdown', 'touchstart', 'wheel', 'scroll', 'keydown', 'focusin'].forEach((ev) => gal.addEventListener(ev, fill, { once: true, passive: true }));
    }
  }

  const f = document.querySelector('[data-wa-form]');
  if (f) f.addEventListener('submit', (e) => {
    e.preventDefault();
    const v = (n) => (f.elements[n] && f.elements[n].value.trim()) || '';
    const t = [`Здравствуйте! Интересует ${f.dataset.model}.`, v('note') && `Пожелания: ${v('note')}`, v('name') && `Имя: ${v('name')}`, v('city') && `Город: ${v('city')}`, location.href.split('#')[0]].filter(Boolean).join('\n');
    window.open(`https://wa.me/77079550808?text=${encodeURIComponent(t)}`, '_blank', 'noopener');
  });

  const ask = document.querySelector('.mp-ask details');
  const openAsk = () => { if (ask) ask.open = true; };
  document.querySelectorAll('a[href="#write"]').forEach((a) => a.addEventListener('click', openAsk));
  if (location.hash === '#write') openAsk();

  document.addEventListener('pointerdown', (e) => {
    const b = e.target.closest && e.target.closest('.mp-btn, .mp-link a, .mp-dl a, .mp-acc summary');
    if (!b) return;
    b.classList.add('is-tap');
    clearTimeout(b._tap);
    b._tap = setTimeout(() => b.classList.remove('is-tap'), 450);
  }, { passive: true });
})();
