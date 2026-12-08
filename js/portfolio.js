/*
  LHUM 400 portfolio items.
  To update an item, change its "status" and/or "links" below. That's it.

  status: "done" | "progress"   (sets the badge color)
  statusText: what the badge says, in EN and PT
  links: list of { label: {en, pt}, href }   ("resume" as href = the resume PDF in the current language)
*/
window.PORTFOLIO_ITEMS = [
  {
    n: 1,
    title: { en: 'Personal Website + LinkedIn Profile', pt: 'Site pessoal + perfil no LinkedIn' },
    status: 'done',
    statusText: { en: 'Done', pt: 'Concluído' },
    links: [
      { label: { en: 'This site', pt: 'Este site' }, href: 'index.html' },
      { label: { en: 'LinkedIn', pt: 'LinkedIn' }, href: 'https://www.linkedin.com/in/gabriel-batista-8542b5272' }
    ]
  },
  {
    n: 2,
    title: { en: 'Resume with Cover Letter', pt: 'Currículo com carta de apresentação' },
    status: 'done',
    statusText: { en: 'Done', pt: 'Concluído' },
    note: {
      en: 'I write a new cover letter for each job I apply to, so there is no general one here.',
      pt: 'Eu escrevo uma carta de apresentação nova para cada vaga a que me candidato, por isso não há uma carta genérica aqui.'
    },
    links: [
      { label: { en: 'Resume (PDF)', pt: 'Currículo (PDF)' }, href: 'resume' }
    ]
  },
  {
    n: 4,
    title: {
      en: 'Five in Five, Part 1 (Who I Am) and Part 2 (Where I Am Heading)',
      pt: 'Five in Five, Parte 1 (Quem eu sou) e Parte 2 (Para onde estou indo)'
    },
    status: 'progress',
    statusText: { en: 'In progress', pt: 'Em andamento' },
    links: [
      { label: { en: 'Who I am', pt: 'Quem eu sou' }, href: 'index.html#about' },
      { label: { en: "Where I'm heading", pt: 'Para onde estou indo' }, href: 'index.html#heading' }
    ]
  },
  {
    n: 5,
    title: { en: 'Career Advancement Plan', pt: 'Plano de Avanço de Carreira' },
    status: 'done',
    statusText: { en: 'Done', pt: 'Concluído' },
    links: [
      { label: { en: 'Read the plan', pt: 'Ler o plano' }, href: 'career-plan.html' }
    ]
  },
  {
    n: 6,
    title: { en: 'Example of My Best Work', pt: 'Exemplo do meu melhor trabalho' },
    status: 'done',
    statusText: { en: 'Done', pt: 'Concluído' },
    note: {
      en: 'BluePrint: a plain-language guide to how the music industry works, which I design, write, and build. It also includes Hourglass, a music history map and timeline.',
      pt: 'BluePrint: um guia em linguagem simples sobre como funciona a indústria da música, que eu desenho, escrevo e construo. Inclui também o Hourglass, um mapa e uma linha do tempo da história da música.'
    },
    links: [
      { label: { en: 'Visit BluePrint', pt: 'Visitar o BluePrint' }, href: 'https://blueprint.gabi-828.workers.dev/' }
    ]
  }
];

(function () {
  'use strict';
  var list = document.getElementById('pf-list');
  if (!list) return;

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }

  function render() {
    var lang = (window.GB && window.GB.lang) || 'en';
    var t = (window.GB && window.GB.t) || function (k) { return k; };
    list.textContent = '';

    window.PORTFOLIO_ITEMS.forEach(function (item) {
      var li = el('li', 'pf-card');
      var top = el('div', 'pf-card__top');
      var num = el('span', 'pf-card__num', String(item.n).padStart(2, '0'));
      num.setAttribute('aria-hidden', 'true');
      top.appendChild(num);
      li.appendChild(top);

      var h = el('h2', null);
      h.appendChild(el('span', 'sr-only', t('pf.item') + ' ' + item.n + ': '));
      h.appendChild(document.createTextNode(item.title[lang]));
      li.appendChild(h);
      li.appendChild(el('p', 'badge badge--' + item.status, item.statusText[lang]));

      if (item.note) li.appendChild(el('p', 'pf-card__note', item.note[lang]));

      if (item.links && item.links.length) {
        var links = el('div', 'pf-card__links');
        item.links.forEach(function (l) {
          var href = l.href === 'resume' ? t('resume.href') : l.href;
          var a = el('a', 'btn btn--ghost btn--sm', l.label[lang]);
          a.href = href;
          if (/^https?:|\.pdf$/.test(href)) { a.target = '_blank'; a.rel = 'noopener'; }
          links.appendChild(a);
        });
        li.appendChild(links);
      }
      list.appendChild(li);
    });
  }

  render();
  document.addEventListener('langchange', render);
})();
