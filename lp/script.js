/* Revian /lp/: cabeçalho, menu e os painéis vivos da página. */
(function () {
  'use strict';
  var root = document.documentElement;
  // ?static mostra tudo pronto, sem animar: útil para capturas e impressão.
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches || /[?&]static\b/.test(location.search);
  function $(s, c) { return (c || document).querySelector(s); }
  function $$(s, c) { return [].slice.call((c || document).querySelectorAll(s)); }
  function fmt(n) { return Math.round(n).toLocaleString('pt-BR'); }

  // Conta de `from` até `to`; devolve uma função que cancela.
  function count(el, from, to, dur) {
    if (reduced) { el.textContent = fmt(to); return function () {}; }
    var t0 = performance.now(), off = false;
    (function frame(now) {
      if (off) return;
      var t = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - t, 4);
      el.textContent = fmt(from + (to - from) * e);
      if (t < 1) requestAnimationFrame(frame);
    })(t0);
    return function () { off = true; };
  }

  /* ── Cabeçalho e menu ───────────────────────────────────── */
  var header = $('[data-header]');
  var stuck = null;
  function onScroll() {
    var now = window.scrollY > 12;
    if (now === stuck) return;
    stuck = now;
    header.classList.toggle('is-stuck', now);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  var toggle = $('[data-nav-toggle]');
  function setNav(open) {
    root.classList.toggle('nav-open', open);
    toggle.setAttribute('aria-expanded', String(open));
  }
  toggle.addEventListener('click', function () { setNav(!root.classList.contains('nav-open')); });
  $$('[data-nav] a').forEach(function (a) { a.addEventListener('click', function () { setNav(false); }); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && root.classList.contains('nav-open')) { setNav(false); toggle.focus(); }
  });

  /* ── Quando começar ─────────────────────────────────────── */
  // Espera o bloco terminar de ser construído (sw:done) e avisa quando
  // entra ou sai da tela, para as ilustrações não rodarem fora de vista.
  function stage(el, onReady, onVisible) {
    var ready = false, visible = false, started = false;
    function check() {
      if (ready && visible && !started) { started = true; onReady(); }
    }
    new IntersectionObserver(function (entries) {
      visible = entries[entries.length - 1].isIntersecting;
      if (onVisible) onVisible(visible);
      check();
    }, { threshold: 0.2 }).observe(el);

    var host = el.closest('[data-sw-block], [data-sw-text]');
    function go() { ready = true; check(); }
    if (root.classList.contains('swarm') && host && !host.classList.contains('sw-done')) {
      host.addEventListener('sw:done', go, { once: true });
      setTimeout(function () { if (!root.classList.contains('swarm')) go(); }, 3400);
    } else go();
  }

  /* ── Visão geral: perfis de compra ──────────────────────── */
  // Textos dos perfis como aparecem no produto.
  var PROFILES = {
    champions: ['Vêm sempre, gastam bem e compraram recentemente.', 'Agradecer a confiança, ouvir a experiência e ajudar a organizar a próxima visita. Atendimento recente pede acompanhamento.', 'Uma abordagem e uma retomada após 7 dias; depois, pausar por 30 dias.', 'Desconto automático ou tratar quem acabou de comparecer como cliente perdido.'],
    loyal: ['Vêm sempre e compraram recentemente.', 'Reconhecer a relação com a clínica, perguntar sobre a experiência e facilitar o agendamento.', 'Uma abordagem e uma retomada após 7 dias; depois, pausar por 30 dias.', 'Desconto indiscriminado ou convite duplicado a quem já tem agendamento.'],
    promising: ['Já voltaram mais de uma vez e compraram recentemente; podem virar frequentes.', 'Ouvir a experiência e ajudar a planejar a próxima visita conforme a necessidade atual.', 'Uma abordagem e uma retomada após 7 dias; depois, pausar por 30 dias.', 'Pressionar por procedimentos ou sugerir necessidade clínica pela classificação.'],
    one_time_recent: ['Uma compra no último ano, feita recentemente.', 'Acompanhar a experiência quando houver realização confirmada; se houver somente compra, esclarecer os próximos passos.', 'Uma abordagem e uma retomada após 5 dias; depois, pausar por 30 dias.', 'Chamar de primeira compra da vida: o histórico tem cobertura limitada.'],
    middle: ['Faz um tempo que não compram; ainda é fácil trazer de volta.', 'Perguntar sobre a experiência quando houver atendimento confirmado e oferecer apoio para planejar uma visita.', 'Uma abordagem e uma retomada após 7 dias; depois, pausar por 30 dias.', 'Usar rótulos de análise na conversa com a pessoa.'],
    high_value_at_risk: ['Estão entre os que mais gastaram, mas faz bastante tempo que não compram.', 'Contato individual; perguntar como a pessoa está e entender o interesse atual. Conferir atendimentos recentes antes de falar em afastamento.', 'Uma abordagem e uma retomada após 5 dias; depois, pausar por 30 dias.', 'Mencionar o valor gasto ou presumir insatisfação e abandono de tratamento.'],
    repeat_at_risk: ['Compraram várias vezes, mas faz bastante tempo que não compram.', 'Contato curto, reconhecendo a relação. Perguntar se há alguma dificuldade ou dúvida em que a equipe possa ajudar.', 'Uma abordagem e uma retomada após 5 dias; depois, pausar por 30 dias.', 'Inferir perda definitiva do cliente apenas pela recência de compra.'],
    one_time_old: ['Uma compra no último ano, já faz bastante tempo.', 'Retomar a conversa e oferecer ajuda. Se responder, perguntar o que faria sentido para uma próxima visita.', 'Uma abordagem e uma retomada após 7 dias; depois, pausar por 60 dias.', 'Sequências longas, urgência fictícia ou presumir abandono de tratamento.'],
    no_purchases: ['Cadastrados sem compra nos últimos 12 meses; podem ter comprado antes.', 'Conferir relacionamento, atendimentos e autorização de contato. Ausência de compra na janela não prova que seja novo cliente.', 'Pequeno piloto após revisar o cadastro; uma retomada em 7 dias e pausa de 60 dias sem resposta.', 'Abordar toda a base de uma vez ou chamar essas pessoas de clientes perdidos.']
  };
  (function () {
    var box = $('[data-overview]');
    if (!box) return;
    var tiles = $$('.tm', box), side = $('.ov-side', box);
    var out = { name: $('[data-ov-name]', box), desc: $('[data-ov-desc]', box), action: $('[data-ov-action]', box), cadence: $('[data-ov-cadence]', box), avoid: $('[data-ov-avoid]', box) };
    var TOUR = ['champions', 'middle', 'one_time_recent', 'repeat_at_risk', 'promising', 'high_value_at_risk'];
    var at = TOUR.length - 1, touched = false, visible = false, timer = 0;

    function select(id) {
      var p = PROFILES[id];
      if (!p) return;
      tiles.forEach(function (t) {
        var on = t.getAttribute('data-id') === id;
        t.classList.toggle('is-on', on);
        t.setAttribute('aria-pressed', String(on));
        if (on) out.name.textContent = $('b', t).textContent;
      });
      out.desc.textContent = p[0];
      out.action.textContent = p[1];
      out.cadence.textContent = p[2];
      out.avoid.textContent = p[3];
      side.classList.remove('is-swap');
      void side.offsetWidth;
      side.classList.add('is-swap');
    }
    tiles.forEach(function (t) {
      t.addEventListener('click', function () {
        touched = true;
        clearInterval(timer);
        select(t.getAttribute('data-id'));
      });
    });
    $$('[data-ov-mode]', box).forEach(function (b) {
      b.addEventListener('click', function () {
        var mode = b.getAttribute('data-ov-mode');
        $$('[data-ov-mode]', box).forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
        tiles.forEach(function (t) { $('span', t).textContent = t.getAttribute('data-' + mode); });
      });
    });
    if (reduced) return;
    stage(box, function () {
      timer = setInterval(function () {
        if (touched || !visible) return;
        at = (at + 1) % TOUR.length;
        select(TOUR[at]);
      }, 4200);
    }, function (v) { visible = v; });
  })();

  /* ── Mapa de perfis: cada ponto é um cliente ────────────── */
  (function () {
    var box = $('[data-rfm]');
    if (!box) return;
    var grid = $('[data-rfm-grid]', box), layer = $('[data-rfm-dots]', box), side = $('[data-rfm-side]', box);
    var regions = {}, tone = {};
    $$('.rg', grid).forEach(function (b) {
      var id = b.getAttribute('data-id');
      regions[id] = b;
      tone[id] = (b.className.match(/rfm-[a-z]+/) || [''])[0];
    });
    var tabs = $$('[data-rfm-tab]', box), rows = $$('[data-rfm-facts] li', box), out = $('[data-rfm-out]', box);
    var cell = { r: $('[data-rfm-r]', box), f: $('[data-rfm-f]', box), m: $('[data-rfm-m]', box) };
    var text = { name: $('[data-rfm-name]', box), desc: $('[data-rfm-desc]', box), action: $('[data-rfm-action]', box), cadence: $('[data-rfm-cadence]', box), avoid: $('[data-rfm-avoid]', box) };
    var CLIENTS = [
      { who: 'MC', id: 'champions', r: 'Última compra há 12 dias.', f: '6 compras no último ano.', m: 'R$ 4.200 no último ano, após descontos.' },
      { who: 'PM', id: 'one_time_recent', r: 'Última compra há 9 dias.', f: '1 compra no último ano.', m: 'R$ 220 no último ano, após descontos.' },
      { who: 'CD', id: 'high_value_at_risk', r: 'Última compra há 7 meses.', f: '5 compras no último ano.', m: 'R$ 3.900 no último ano, após descontos.' },
      { who: 'JP', id: 'middle', r: 'Última compra há 4 meses.', f: '2 compras no último ano.', m: 'R$ 540 no último ano, após descontos.' }
    ];
    var COUNT = { no_purchases: 13, one_time_old: 8, middle: 11, loyal: 6, one_time_recent: 6, champions: 5, promising: 6, high_value_at_risk: 4, repeat_at_risk: 8 };
    // para onde um cliente costuma ir quando o tempo passa ou quando volta a comprar
    var NEXT = {
      champions: ['middle', 'loyal'], loyal: ['middle', 'champions'], promising: ['middle', 'loyal'],
      one_time_recent: ['middle', 'promising'], middle: ['promising', 'repeat_at_risk', 'one_time_old', 'loyal'],
      high_value_at_risk: ['champions', 'no_purchases'], repeat_at_risk: ['loyal', 'no_purchases'],
      one_time_old: ['one_time_recent', 'no_purchases'], no_purchases: ['one_time_recent']
    };
    var dots = [], stars = [], plain = [], seed = 11;
    var run = 0, at = 0, current = 'champions', touched = false, placed = false, mapSeen = false, sideSeen = false;
    function rand() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
    function firstSentence(s) { var end = s.indexOf('. '); return end < 0 ? s : s.slice(0, end + 1); }

    // lugar dentro do perfil: o candidato mais longe dos pontos que já estão lá
    function spot(d, pick) {
      var best = -1, n, k, o, near, fx, fy, dist;
      for (n = 0; n < 12; n++) {
        fx = pick(); fy = pick(); near = 9;
        for (k = 0; k < dots.length; k++) {
          o = dots[k];
          if (o === d || o.id !== d.id) continue;
          dist = Math.abs(o.fx - fx) + Math.abs(o.fy - fy);
          if (dist < near) near = dist;
        }
        if (near > best) { best = near; d.fx = fx; d.fy = fy; }
      }
    }
    function dot(id, who) {
      var d = { el: document.createElement('i'), id: id, fx: 0.5, fy: 0.5, star: !!who, focus: false };
      if (who) d.el.textContent = who;
      spot(d, rand);
      layer.appendChild(d.el);
      dots.push(d);
      return d;
    }
    CLIENTS.forEach(function (c) { stars.push(dot(c.id, c.who)); });
    Object.keys(COUNT).forEach(function (id) { for (var n = 0; n < COUNT[id]; n++) plain.push(dot(id)); });

    function put(d, raw) {
      var g = grid.getBoundingClientRect(), el = regions[d.id], r = el.getBoundingClientRect();
      var pad = d.star ? 17 : 9;
      var top = $('b', el).getBoundingClientRect().bottom - r.top + pad;
      var x = raw ? g.width / 2 : r.left - g.left + pad + d.fx * Math.max(1, r.width - pad * 2);
      var y = raw ? g.height / 2 : r.top - g.top + top + d.fy * Math.max(1, r.height - top - pad);
      d.el.style.setProperty('--x', x.toFixed(1) + 'px');
      d.el.style.setProperty('--y', y.toFixed(1) + 'px');
      d.el.className = 'cd ' + (raw ? 'is-raw' : tone[d.id]) + (d.star ? ' is-star' : '') + (d.focus ? ' is-focus' : '');
    }
    function layout() { dots.forEach(function (d) { put(d, !placed); }); }

    function fill(id) {
      var p = PROFILES[id];
      text.name.textContent = $('b', regions[id]).textContent;
      text.desc.textContent = p[0];
      text.action.textContent = firstSentence(p[1]);
      text.cadence.textContent = p[2];
      text.avoid.textContent = p[3];
    }
    function mark(id) {
      Object.keys(regions).forEach(function (k) {
        regions[k].classList.toggle('is-on', k === id);
        regions[k].setAttribute('aria-pressed', String(k === id));
      });
    }
    function panel(id) {
      current = id;
      out.className = 'reader-out ' + tone[id] + ' is-in';
      fill(id);
      mark(id);
    }
    function focus(star) { stars.forEach(function (d) { d.focus = d === star; put(d, !placed); }); }
    // o cartão do perfil guarda a altura do maior texto, para a página não pular a cada cliente
    function reserve() {
      if (side.classList.contains('is-profile')) return;
      var max = 0;
      out.style.minHeight = '';
      CLIENTS.forEach(function (c) { fill(c.id); max = Math.max(max, out.offsetHeight); });
      fill(current);
      out.style.minHeight = max + 'px';
    }
    function client(n, instant) {
      var id = ++run, c = CLIENTS[n];
      at = n;
      side.classList.remove('is-profile');
      tabs.forEach(function (t, k) { t.setAttribute('aria-selected', String(k === n)); });
      cell.r.textContent = c.r; cell.f.textContent = c.f; cell.m.textContent = c.m;
      focus(stars[n]);
      if (instant) { rows.forEach(function (li) { li.classList.add('is-done'); }); panel(c.id); return; }
      rows.forEach(function (li) { li.classList.remove('is-done'); });
      out.classList.remove('is-in');
      mark(null);
      rows.forEach(function (li, k) {
        setTimeout(function () { if (id === run) li.classList.add('is-done'); }, 400 + k * 560);
      });
      setTimeout(function () { if (id === run) panel(c.id); }, 400 + rows.length * 560);
    }
    function profile(id) {
      run++;
      tabs.forEach(function (t) { t.setAttribute('aria-selected', 'false'); });
      side.classList.add('is-profile');
      focus(null);
      panel(id);
    }
    tabs.forEach(function (t, n) { t.addEventListener('click', function () { touched = true; client(n, reduced); }); });
    Object.keys(regions).forEach(function (id) {
      regions[id].addEventListener('click', function () { touched = true; profile(id); });
    });
    var again = 0;
    function relayout() {
      clearTimeout(again);
      again = setTimeout(function () { layout(); reserve(); }, 150);
    }
    if (window.ResizeObserver) new ResizeObserver(relayout).observe(grid);
    else window.addEventListener('resize', relayout);

    if (reduced) { placed = true; layout(); client(0, true); reserve(); return; }
    rows.forEach(function (li) { li.classList.remove('is-done'); });
    out.classList.remove('is-in');
    mark(null);
    layout();
    reserve();
    stage(grid, function () {
      // os clientes saem do meio do mapa e vão cada um para o seu perfil
      placed = true;
      dots.forEach(function (d, n) { setTimeout(function () { put(d, false); }, 150 + n * 18); });
      setInterval(function () {
        if (!mapSeen) return;
        var d = plain[Math.floor(Math.random() * plain.length)], to = NEXT[d.id];
        d.id = to[Math.floor(Math.random() * to.length)];
        spot(d, Math.random);
        put(d, false);
      }, 1700);
    }, function (v) { mapSeen = v; });
    stage(side, function () {
      setTimeout(function () { if (!touched) client(0); }, 500);
      setInterval(function () {
        if (!touched && sideSeen) client((at + 1) % CLIENTS.length);
      }, 6400);
    }, function (v) { sideSeen = v; });
  })();

  /* ── Criar agente: forma e cor ──────────────────────────── */
  (function () {
    var box = $('[data-maker]');
    if (!box) return;
    var shapes = $$('[data-shape]', box), colors = $$('[data-color]', box);
    var faces = [$('[data-maker-face] .mascot', box), $('[data-team-face] .mascot')];
    var steps = $$('[data-maker-steps] li', box);
    var shape = 'capsula', color = '#5086F5';
    function paint() {
      var sym = document.getElementById('m-' + shape);
      faces.forEach(function (svg) {
        if (!svg || !sym) return;
        svg.innerHTML = sym.innerHTML;
        svg.style.color = color;
      });
      box.style.setProperty('--pick', color);
      shapes.forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-shape') === shape)); });
      colors.forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-color') === color)); });
    }
    shapes.forEach(function (b) { b.addEventListener('click', function () { shape = b.getAttribute('data-shape'); paint(); }); });
    colors.forEach(function (b) { b.addEventListener('click', function () { color = b.getAttribute('data-color'); paint(); }); });
    paint();
    if (reduced) return;
    steps.forEach(function (li) { li.classList.remove('is-done'); });
    stage(box, function () {
      steps.forEach(function (li, k) {
        setTimeout(function () { li.classList.add('is-done'); }, 500 + k * 700);
      });
    });
  })();

  /* ── Prazos de retorno ──────────────────────────────────── */
  $$('[data-proc]').forEach(function (box) {
    if (reduced) { box.classList.add('is-live'); return; }
    stage(box, function () { box.classList.add('is-live'); });
  });

  /* ── Segmentação montada bloco a bloco ──────────────────── */
  (function () {
    var box = $('[data-seg]');
    if (!box) return;
    var text = $('[data-seg-text]', box), nodes = $$('.seg-node', box);
    var note = $('[data-seg-note]', box), exportLabel = $('[data-seg-export] span', box);
    var full = text.textContent, noteText = note.textContent, run = 0;
    text.setAttribute('aria-label', full);

    var channels = $('.channels', box);
    $('[data-seg-campaign]', box).addEventListener('click', function () {
      channels.classList.add('is-on');
      note.textContent = 'Escolha o canal: WhatsApp, SMS, e-mail ou push.';
      setTimeout(function () { channels.classList.remove('is-on'); note.textContent = noteText; }, 3600);
    });
    $('[data-seg-export]', box).addEventListener('click', function () {
      exportLabel.textContent = 'Lista exportada';
      setTimeout(function () { exportLabel.textContent = 'Exportar lista'; note.textContent = noteText; }, 2600);
    });

    function play() {
      var id = ++run, n = 0, prev = 0;
      function later(fn, ms) { setTimeout(function () { if (id === run) fn(); }, ms); }
      box.classList.remove('is-done');
      box.classList.add('is-running');
      nodes.forEach(function (li) { li.classList.remove('is-in'); });
      text.textContent = '';
      (function type() {
        if (id !== run) return;
        text.textContent = full.slice(0, ++n);
        if (n < full.length) setTimeout(type, 22 + Math.random() * 38);
        else later(function () { step(0); }, 450);
      })();
      function step(i) {
        if (i >= nodes.length) {
          box.classList.remove('is-running');
          box.classList.add('is-done');
          return;
        }
        var li = nodes[i], to = +li.getAttribute('data-n');
        li.classList.add('is-in');
        count($('[data-seg-n]', li), i ? prev : 0, to, 620);
        prev = to;
        later(function () { step(i + 1); }, 700);
      }
    }

    $('[data-seg-btn]', box).addEventListener('click', play);
    if (reduced) return;
    box.classList.remove('is-done');
    nodes.forEach(function (li) { li.classList.remove('is-in'); });
    text.textContent = '';
    stage(box, play);
  })();

  /* ── Ficha: mensagem sugerida ───────────────────────────── */
  (function () {
    var box = $('[data-ficha]');
    if (!box) return;
    var text = $('[data-ficha-text]', box), btn = $('[data-ficha-copy]', box), label = $('span', btn);
    var full = text.textContent;
    btn.addEventListener('click', function () {
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(full).catch(function () {});
      label.textContent = 'Copiada';
      setTimeout(function () { label.textContent = 'Copiar mensagem'; }, 1800);
    });
    if (reduced) return;
    text.style.minHeight = text.offsetHeight + 'px';
    text.textContent = '';
    stage(box, function () {
      var words = full.split(' '), w = 0;
      (function tick() {
        text.textContent = words.slice(0, ++w).join(' ');
        if (w < words.length) setTimeout(tick, 40 + Math.random() * 50);
      })();
    });
  })();

  /* ── Painel das conversas ───────────────────────────────── */
  (function () {
    var box = $('[data-dash]');
    if (!box) return;
    var DATA = {
      today: { k: { in: 286, out: 279, book: 34, sale: 15 }, topics: [88, 61, 79, 30, 14], lift: 0.86 },
      week: { k: { in: 1842, out: 1796, book: 214, sale: 97 }, topics: [92, 74, 66, 38, 21], lift: 1 },
      month: { k: { in: 7615, out: 7402, book: 861, sale: 388 }, topics: [85, 80, 58, 44, 26], lift: 0.93 }
    };
    // Ritmo por hora: a clínica abre das 8h às 19h, mas a conversa não para.
    var RHYTHM = [10, 6, 4, 3, 3, 5, 12, 24, 48, 70, 86, 92, 74, 66, 80, 88, 78, 64, 52, 44, 40, 34, 26, 16];
    var bars = $('[data-dash-bars]', box), topics = $$('[data-dash-topics] i', box);
    var kpis = $$('[data-dash-k]', box), tabs = $$('[data-dash-tab]', box);
    var shown = { in: 0, out: 0, book: 0, sale: 0 }, stops = [];
    RHYTHM.forEach(function (v, h) {
      var b = document.createElement('i');
      b.style.setProperty('--i', h);
      if (h < 8 || h >= 19) b.className = 'is-off';
      bars.appendChild(b);
    });

    function set(period) {
      var d = DATA[period];
      stops.forEach(function (stop) { stop(); });
      stops = kpis.map(function (el) {
        var key = el.getAttribute('data-dash-k'), from = shown[key];
        shown[key] = d.k[key];
        return count(el, from, d.k[key], 900);
      });
      $$('i', bars).forEach(function (b, h) {
        var wobble = 0.9 + ((h * 7 + period.length * 3) % 5) / 25;
        b.style.setProperty('--h', Math.min(1, RHYTHM[h] / 100 * d.lift * wobble).toFixed(3));
      });
      topics.forEach(function (bar, n) { bar.style.setProperty('--w', (d.topics[n] / 100).toFixed(2)); });
      tabs.forEach(function (t) { t.setAttribute('aria-selected', String(t.getAttribute('data-dash-tab') === period)); });
    }
    tabs.forEach(function (t) {
      t.addEventListener('click', function () { set(t.getAttribute('data-dash-tab')); });
    });
    if (reduced) { box.classList.add('is-live'); set('week'); return; }
    kpis.forEach(function (el) { el.textContent = '0'; });
    stage(box, function () { box.classList.add('is-live'); set('week'); });
  })();

  /* ── Perguntas: uma conversa com o agente de cada assunto ─ */
  (function () {
    var box = $('[data-chatfaq]');
    if (!box) return;
    var items = $$('.cf-list li', box), pane = $('[data-cf-pane]', box);
    var face = $('[data-cf-face]', box), name = $('[data-cf-name]', box), role = $('[data-cf-role]', box);
    var q = $('[data-cf-q]', box), a = $('[data-cf-a]', box), thread = $('.cf-thread', box);
    var small = window.matchMedia('(max-width: 860px)');
    var run = 0, current = -1;

    function place(li) {
      // no celular a conversa abre logo abaixo da pergunta escolhida
      if (small.matches) li.appendChild(pane);
      else if (pane.parentNode !== box) box.appendChild(pane);
    }
    function show(n, instant) {
      var id = ++run, li = items[n];
      var answer = $('.cf-answer', li).textContent, sym = document.getElementById('m-' + li.getAttribute('data-shape'));
      current = n;
      items.forEach(function (x, k) { $('button', x).setAttribute('aria-selected', String(k === n)); });
      place(li);
      if (sym) face.innerHTML = sym.innerHTML;
      face.style.color = li.getAttribute('data-color');
      name.textContent = li.getAttribute('data-name');
      role.textContent = li.getAttribute('data-role');
      $$('.typing', thread).forEach(function (t) { t.remove(); });
      q.textContent = $('b', li).textContent;
      q.classList.remove('is-in');
      a.classList.remove('is-in');
      if (instant) { a.textContent = answer; return; }
      a.textContent = '';
      void q.offsetWidth;
      q.classList.add('is-in');
      var typing = document.createElement('p');
      typing.className = 'msg out typing is-in';
      typing.innerHTML = '<i></i><i></i><i></i>';
      setTimeout(function () { if (id === run) thread.insertBefore(typing, a); }, 350);
      setTimeout(function () {
        if (id !== run) return;
        typing.remove();
        var words = answer.split(' '), w = 0;
        a.classList.add('is-in');
        (function tick() {
          if (id !== run) return;
          a.textContent = words.slice(0, ++w).join(' ');
          if (w < words.length) setTimeout(tick, 22 + Math.random() * 30);
        })();
      }, 1150);
    }
    items.forEach(function (li, n) {
      $('button', li).addEventListener('click', function () { show(n, reduced); });
    });
    small.addEventListener('change', function () { if (current >= 0) place(items[current]); });
    if (reduced) { show(0, true); return; }
    stage(box, function () { show(0); });
  })();

  /* ── Sistemas: o nome Revian nasce do ponto verde do V ──── */
  // O ponto turquesa no vértice do V vibra e solta ondas. Cada onda acende as
  // partículas por onde passa, até o nome inteiro aparecer; depois a vibração
  // continua correndo pelo nome.
  (function () {
    var core = $('[data-wordmark]');
    if (!core) return;
    var canvas = $('canvas', core), img = $('img', core);
    if (reduced || !canvas.getContext) return;
    var ctx = canvas.getContext('2d');
    var MIST = '255,255,255', TURQ = '94,186,178';
    var word = [], field = [], origin = { x: 0, y: 0 }, far = 1, pitch = 2.4;
    var W = 0, H = 0, t0 = 0, raf = 0, visible = false, ready = false, shown = false;

    function build() {
      var box = core.getBoundingClientRect();
      var dpr = Math.min(2, window.devicePixelRatio || 1);
      W = box.width; H = box.height;
      if (!W || !H) return false;
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      // o nome é amostrado numa grade fina de partículas a partir do próprio logo
      var lw = W * 0.7, lh = lw * 292 / 1040, lx = (W - lw) / 2, ly = (H - lh) / 2;
      var scale = 2, off = document.createElement('canvas');
      off.width = Math.ceil(lw * scale); off.height = Math.ceil(lh * scale);
      var o = off.getContext('2d'), data;
      try {
        o.drawImage(img, 0, 0, off.width, off.height);
        data = o.getImageData(0, 0, off.width, off.height).data;
      } catch (err) { return false; }
      pitch = W < 340 ? 2.1 : 2.4;
      origin = { x: lx + lw * 481.5 / 1040, y: ly + lh * 231.8 / 292 }; // o ponto verde do V
      word = []; field = []; far = 1;
      var row = 0;
      for (var y = pitch / 2; y < H; y += pitch, row++) {
        for (var x = pitch / 2; x < W; x += pitch) {
          var ix = Math.round((x - lx) * scale), iy = Math.round((y - ly) * scale), k = (iy * off.width + ix) * 4;
          var inside = ix >= 0 && iy >= 0 && ix < off.width && iy < off.height && data[k + 3] > 120;
          var dx = x - origin.x, dy = y - origin.y, d = Math.sqrt(dx * dx + dy * dy) || 0.001;
          if (inside) {
            word.push({ x: x, y: y, d: d, ux: dx / d, uy: dy / d, c: data[k + 1] > data[k] + 40 ? TURQ : MIST });
            if (d > far) far = d;
          } else if (row % 2 === 0 && Math.round(x / pitch) % 2 === 0) {
            field.push({ x: x, y: y, d: d }); // campo mais ralo que o nome
          }
        }
      }
      return word.length > 80;
    }

    function frame(now) {
      raf = 0;
      if (!visible) return;
      var t = (now - t0) / 1000, speed = far / 2.6;
      var front = Math.max(0, t - 1.2) * speed; // o ponto vibra sozinho antes da primeira onda
      var wave = t * 62, size = pitch * 0.7, i, p, a, s, push, edge;
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = 'rgb(' + MIST + ')';
      for (i = 0; i < field.length; i++) {
        p = field[i];
        if (p.d > front + 20) continue;
        a = Math.sin((p.d - wave) / 7);
        if (a <= 0.2) continue;
        ctx.globalAlpha = 0.04 + a * a * 0.16;
        ctx.fillRect(p.x - 0.5, p.y - 0.5, 1, 1);
      }
      for (i = 0; i < word.length; i++) {
        p = word[i];
        if (p.d > front) continue;
        edge = Math.exp(-(front - p.d) / 11);            // frente da onda: a partícula chega com força
        push = Math.sin((p.d - wave) / 7) * (0.55 + edge * 1.6); // vibração radial que corre pelo nome
        s = size * (1 + edge * 0.9);
        ctx.globalAlpha = 1;
        ctx.fillStyle = 'rgb(' + p.c + ')';
        ctx.fillRect(p.x + p.ux * push - s / 2, p.y + p.uy * push - s / 2, s, s);
      }
      // o ponto de origem: vibra no lugar e solta anéis
      var jx = Math.sin(t * 41) * 0.7, jy = Math.cos(t * 37) * 0.7, beat = 1 + 0.3 * Math.sin(t * 6.4);
      ctx.globalAlpha = 1;
      ctx.fillStyle = 'rgb(' + TURQ + ')';
      ctx.beginPath();
      ctx.arc(origin.x + jx, origin.y + jy, 3.1 * beat, 0, 6.2832);
      ctx.fill();
      ctx.lineWidth = 1;
      for (i = 0; i < 3; i++) {
        var ring = (t * 0.6 + i / 3) % 1;
        ctx.strokeStyle = 'rgba(' + TURQ + ',' + (0.6 * (1 - ring)).toFixed(3) + ')';
        ctx.beginPath();
        ctx.arc(origin.x, origin.y, 4 + ring * 34, 0, 6.2832);
        ctx.stroke();
      }
      raf = requestAnimationFrame(frame);
    }
    function start() {
      if (!ready || !visible || !shown) return;
      t0 = performance.now();
      if (!raf) raf = requestAnimationFrame(frame);
    }
    function init() {
      ready = build();
      if (!ready) return;
      core.classList.add('is-live');
      start();
    }
    if (img.complete && img.naturalWidth) init();
    else img.addEventListener('load', init, { once: true });
    stage(core, function () { shown = true; start(); }, function (v) {
      visible = v;
      if (v) start(); // recomeça toda vez que volta para a tela
    });
    var again = 0;
    window.addEventListener('resize', function () {
      clearTimeout(again);
      again = setTimeout(function () { if (ready) { ready = build(); start(); } }, 180);
    });
  })();

  /* ── Controle: assumir e devolver a conversa ────────────── */
  (function () {
    var box = $('[data-control]');
    if (!box) return;
    var btn = $('[data-control-btn]', box), title = $('[data-control-title]', box), sub = $('[data-control-sub]', box);
    btn.addEventListener('click', function () {
      var paused = box.classList.toggle('is-paused');
      btn.setAttribute('aria-pressed', String(paused));
      btn.textContent = paused ? 'Devolver à Revian' : 'Assumir conversa';
      title.textContent = paused ? 'A equipe está atendendo' : 'A Revian está atendendo';
      sub.textContent = paused ? 'Respostas automáticas em pausa' : 'Respostas automáticas ativas';
    });
  })();
})();
