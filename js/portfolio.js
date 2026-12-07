/*
  LHUM 400 portfolio items.
  To update an item, change its "status" and/or "links" below. That's it.

  status: "done" | "progress" | "replaced"   (sets the badge color)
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
    status: 'progress',
    statusText: { en: 'Resume done · cover letter in progress', pt: 'Currículo pronto · carta de apresentação em andamento' },
    links: [
      { label: { en: 'Resume (PDF)', pt: 'Currículo (PDF)' }, href: 'resume' }
    ]
  },
  {
    n: 3,
    title: { en: 'Informational Interview', pt: 'Entrevista informacional' },
    status: 'replaced',
    statusText: { en: 'Replaced', pt: 'Substituído' },
    note: {
      en: 'Doing both the website and LinkedIn in Item 1 lets me drop one item.',
      pt: 'Fazer o site e o LinkedIn no Item 1 me permite retirar um item.'
    },
    links: []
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
    title: { en: 'Career Advancement Plan or Strengths Assessment', pt: 'Plano de Avanço de Carreira ou Avaliação de Pontos Fortes' },
    status: 'progress',
    statusText: { en: 'In progress', pt: 'Em andamento' },
    links: []
  },
  {
    n: 6,
    title: { en: 'Example of My Best Work', pt: 'Exemplo do meu melhor trabalho' },
    status: 'progress',
    statusText: { en: 'In progress', pt: 'Em andamento' },
    links: [
      { label: { en: 'Selected work', pt: 'Trabalhos em destaque' }, href: 'index.html#work' }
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
      top.appendChild(el('span', 'badge badge--' + item.status, item.statusText[lang]));
      li.appendChild(top);

      var h = el('h2', null);
      h.appendChild(el('span', 'sr-only', t('pf.item') + ' ' + item.n + ': '));
      h.appendChild(document.createTextNode(item.title[lang]));
      li.appendChild(h);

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
