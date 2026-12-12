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

  // Avisa quando uma parte do bloco aparece na tela (o motor marca a parte com
  // "on"), sem esperar o bloco inteiro terminar.
  function appears(el, fn) {
    var host = el.closest('[data-sw-block]'), mo;
    function ok() { return !root.classList.contains('swarm') || !host || el.classList.contains('on') || host.classList.contains('sw-done'); }
    if (ok() || !window.MutationObserver) { fn(); return; }
    mo = new MutationObserver(function () { if (ok()) { mo.disconnect(); fn(); } });
    [el, host, root].forEach(function (n) { mo.observe(n, { attributes: true, attributeFilter: ['class'] }); });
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

  /* ── A história de um cliente, mês a mês ────────────────── */
  (function () {
    var box = $('[data-story]');
    if (!box) return;
    var MONTHS = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];
    // at: mês (0 = janeiro) em que o momento acontece; buys: meses com compra
    var CLIENTS = [
      { buys: [0, 2, 3, 4, 5], steps: [
        { at: 0, id: 'one_time_recent', tag: 'Primeira compra', what: 'Marina faz a primeira compra na clínica.', r: 'hoje', f: '1', m: 'R$ 220' },
        { at: 2, id: 'promising', tag: 'Voltou', what: 'Ela volta e compra de novo.', r: 'hoje', f: '2', m: 'R$ 610' },
        { at: 4, id: 'loyal', tag: 'Todo mês', what: 'Passa a vir todo mês.', r: 'hoje', f: '4', m: 'R$ 1.380' },
        { at: 5, id: 'champions', tag: 'Pacote', what: 'Fecha um pacote e vira uma das clientes que mais compram.', r: 'hoje', f: '5', m: 'R$ 4.200' },
        { at: 8, id: 'middle', tag: '3 meses fora', what: 'Três meses sem aparecer.', r: 'há 3 meses', f: '5', m: 'R$ 4.200' },
        { at: 11, id: 'high_value_at_risk', tag: '6 meses fora', what: 'Seis meses sem comprar.', r: 'há 6 meses', f: '5', m: 'R$ 4.200' }
      ] },
      { buys: [0], steps: [
        { at: 0, id: 'one_time_recent', tag: 'Uma compra', what: 'Paulo compra pela primeira vez.', r: 'hoje', f: '1', m: 'R$ 220' },
        { at: 6, id: 'one_time_old', tag: '6 meses depois', what: 'Seis meses e ele não voltou.', r: 'há 6 meses', f: '1', m: 'R$ 220' },
        { at: 13, id: 'no_purchases', tag: 'Mais de um ano', what: 'Mais de um ano sem comprar.', r: 'há 13 meses', f: '0', m: 'R$ 0' }
      ] },
      { buys: [0, 1, 2, 3], steps: [
        { at: 3, id: 'loyal', tag: 'Todo mês', what: 'Carla vem todo mês desde janeiro.', r: 'hoje', f: '4', m: 'R$ 780' },
        { at: 6, id: 'middle', tag: '3 meses fora', what: 'Três meses sem vir.', r: 'há 3 meses', f: '4', m: 'R$ 780' },
        { at: 10, id: 'repeat_at_risk', tag: '7 meses fora', what: 'Sete meses sem comprar.', r: 'há 7 meses', f: '4', m: 'R$ 780' }
      ] }
    ];
    var cells = $$('.cal-m', box), tabs = $$('[data-story-tab]', box), stepsEl = $('[data-story-steps]', box);
    var body = $('[data-story-body]', box), out = $('[data-story-out]', box), chips = $$('.pchip', box);
    var el = {
      when: $('[data-story-when]', box), what: $('[data-story-what]', box),
      r: $('[data-story-r]', box), f: $('[data-story-f]', box), m: $('[data-story-m]', box),
      name: $('[data-story-name]', box), desc: $('[data-story-desc]', box), action: $('[data-story-action]', box)
    };
    var tone = {}, label = {};
    chips.forEach(function (ch) {
      var id = ch.getAttribute('data-id');
      tone[id] = (ch.className.match(/rfm-[a-z]+/) || [''])[0];
      label[id] = ch.textContent.trim();
    });
    var c = -1, s = 0, touched = false, visible = false, hold = 0;
    function firstSentence(t) { var end = t.indexOf('. '); return end < 0 ? t : t.slice(0, end + 1); }

    function stepper() {
      while (stepsEl.firstChild) stepsEl.removeChild(stepsEl.firstChild);
      CLIENTS[c].steps.forEach(function (st, k) {
        var b = document.createElement('button'), n = document.createElement('b');
        b.type = 'button';
        b.setAttribute('data-step', k);
        n.textContent = k + 1;
        b.appendChild(n);
        b.appendChild(document.createTextNode(st.tag));
        stepsEl.appendChild(b);
      });
    }
    function show(nc, ns, animate) {
      var fresh = nc !== c;
      c = nc; s = ns;
      var cl = CLIENTS[c], st = cl.steps[s], p = PROFILES[st.id];
      if (fresh) stepper();
      tabs.forEach(function (t, k) { t.setAttribute('aria-selected', String(k === c)); });
      $$('button', stepsEl).forEach(function (b, k) {
        if (k === s) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current');
      });
      // cada mês fica com a cor do perfil em que o cliente estava
      cells.forEach(function (cell, m) {
        var id = '', k;
        if (m <= st.at) for (k = 0; k <= s; k++) if (cl.steps[k].at <= m) id = cl.steps[k].id;
        cell.className = 'cal-m' + (id ? ' ' + tone[id] : '') +
          (m <= st.at && cl.buys.indexOf(m) > -1 ? ' is-buy' : '') + (m === st.at ? ' is-now' : '');
      });
      el.when.textContent = MONTHS[st.at % 12] + (st.at > 11 ? ' do ano seguinte' : '');
      el.what.textContent = st.what;
      ['r', 'f', 'm'].forEach(function (k) {
        var node = el[k], tile = node.parentNode, changed = node.textContent !== st[k];
        node.textContent = st[k];
        tile.classList.remove('is-new');
        if (animate && changed) { void tile.offsetWidth; tile.classList.add('is-new'); }
      });
      out.className = 'reader-out ' + tone[st.id] + ' is-in';
      el.name.textContent = label[st.id];
      el.desc.textContent = p[0];
      el.action.textContent = firstSentence(p[1]);
      chips.forEach(function (ch) {
        var on = ch.getAttribute('data-id') === st.id;
        ch.classList.toggle('is-on', on);
        ch.setAttribute('aria-pressed', String(on));
      });
      if (animate) { body.classList.remove('is-swap'); void body.offsetWidth; body.classList.add('is-swap'); }
    }
    // guarda a altura do maior momento, para a página não pular quando o texto muda
    function reserve() {
      var kc = c, ks = s, hb = 0, hs = 0;
      body.style.minHeight = ''; stepsEl.style.minHeight = '';
      CLIENTS.forEach(function (cl, i) {
        cl.steps.forEach(function (st, k) {
          show(i, k, false);
          hb = Math.max(hb, body.offsetHeight); hs = Math.max(hs, stepsEl.offsetHeight);
        });
      });
      show(kc, ks, false);
      body.style.minHeight = hb + 'px'; stepsEl.style.minHeight = hs + 'px';
    }

    tabs.forEach(function (t, k) { t.addEventListener('click', function () { touched = true; show(k, 0, true); }); });
    stepsEl.addEventListener('click', function (e) {
      var b = e.target.closest('button');
      if (!b) return;
      touched = true;
      show(c, +b.getAttribute('data-step'), true);
    });
    chips.forEach(function (ch) {
      ch.addEventListener('click', function () {
        var id = ch.getAttribute('data-id'), order = [c, (c + 1) % 3, (c + 2) % 3], i, k;
        touched = true;
        for (i = 0; i < order.length; i++) for (k = 0; k < CLIENTS[order[i]].steps.length; k++) {
          if (CLIENTS[order[i]].steps[k].id === id) { show(order[i], k, true); return; }
        }
      });
    });
    var width = 0, again = 0;
    if (window.ResizeObserver) new ResizeObserver(function (entries) {
      var w = Math.round(entries[0].contentRect.width);
      if (w === width) return;
      width = w;
      clearTimeout(again);
      again = setTimeout(reserve, 150);
    }).observe(box);

    if (reduced) { show(0, CLIENTS[0].steps.length - 1, false); reserve(); return; }
    show(0, 0, false);
    reserve();
    stage(box, function () {
      setInterval(function () {
        if (touched || !visible) return;
        if (s < CLIENTS[c].steps.length - 1) { hold = 0; show(c, s + 1, true); }
        else if (++hold > 1) { hold = 0; show((c + 1) % CLIENTS.length, 0, true); }
      }, 3400);
    }, function (v) { visible = v; });
  })();

  /* ── Conectar, analisar, agir: um passo de cada vez ─────── */
  (function () {
    var box = $('[data-flow]');
    if (!box) return;
    var steps = $$('.flow-step', box), text = $('[data-flow-text]', box), name = $('[data-flow-name]', box);
    var faces = $$('.flow-faces .avatar', box), NAMES = ['Marina', 'Carla', 'Paulo', 'Júlia'];
    if (reduced) return;
    var full = text.textContent, ready = [], at = 0, busy = false, seen = false, who = 0;
    steps.forEach(function (st) {
      st.classList.remove('is-live', 'is-done');
      var n = $('[data-flow-n]', st);
      if (n) n.textContent = '0';
    });
    text.style.minHeight = text.offsetHeight + 'px';
    text.textContent = '';

    function type(done) {
      var words = full.split(' '), w = 0;
      (function tick() {
        text.textContent = words.slice(0, ++w).join(' ');
        if (w < words.length) setTimeout(tick, 40 + Math.random() * 50); else done();
      })();
    }
    // depois de pronto, a mesma mensagem passa de cliente em cliente
    function rotate() {
      setInterval(function () {
        if (!seen) return;
        who = (who + 1) % NAMES.length;
        name.textContent = NAMES[who];
        name.classList.remove('is-pop'); void name.offsetWidth; name.classList.add('is-pop');
        faces.forEach(function (f, k) { f.classList.toggle('is-on', k === who); });
      }, 2400);
    }
    function next() {
      if (busy || at >= steps.length || !ready[at]) return;
      busy = true;
      var k = at, st = steps[k], n = $('[data-flow-n]', st);
      function done() { st.classList.add('is-done'); busy = false; at++; next(); }
      st.classList.add('is-live');
      if (n) count(n, 0, +n.getAttribute('data-flow-n'), 1600);
      if (k === 2) setTimeout(function () { type(function () { setTimeout(done, 400); rotate(); }); }, 450);
      else setTimeout(done, 2300);
    }
    steps.forEach(function (st, k) {
      stage(st, function () { ready[k] = true; next(); }, k === 2 ? function (v) { seen = v; } : null);
    });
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
    // o campo abre vazio, já no tamanho final, e a mensagem começa a ser escrita em seguida
    text.style.minHeight = text.offsetHeight + 'px';
    text.textContent = '';
    appears($('.ficha-msg', box), function () {
      var words = full.split(' '), w = 0;
      setTimeout(function tick() {
        text.textContent = words.slice(0, ++w).join(' ');
        if (w < words.length) setTimeout(tick, 40 + Math.random() * 50);
      }, 160);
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
    var INK = '8,14,19', TURQ = '94,186,178';
    var word = [], field = [], origin = { x: 0, y: 0 }, far = 1, pitch = 2.4;
    var W = 0, H = 0, t0 = 0, raf = 0, visible = false, ready = false, shown = false;

    function build() {
      var box = core.getBoundingClientRect();
      var dpr = Math.max(2, Math.min(3, window.devicePixelRatio || 1)); // nunca abaixo de 2x: partículas finas ficam nítidas
      W = box.width; H = box.height;
      if (!W || !H) return false;
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      // O logo é desenhado com um pixel por partícula: o alfa de cada pixel diz
      // quanto da partícula está dentro da letra, e as bordas saem lisas.
      pitch = W < 340 ? 1.15 : 1.3;
      var lw = W * 0.7, lh = lw * 292 / 1040, lx = (W - lw) / 2, ly = (H - lh) / 2;
      var cols = Math.round(lw / pitch), rows = Math.round(lh / pitch), off = document.createElement('canvas');
      off.width = cols; off.height = rows;
      var o = off.getContext('2d'), data;
      try {
        o.drawImage(img, 0, 0, cols, rows);
        data = o.getImageData(0, 0, cols, rows).data;
      } catch (err) { return false; }
      var px = lw / cols, py = lh / rows, sparse = Math.max(2, Math.round(4.8 / pitch));
      origin = { x: lx + lw * 481.5 / 1040, y: ly + lh * 231.8 / 292 }; // o ponto verde do V
      word = []; field = []; far = 1;
      var c0 = -Math.ceil(lx / px), c1 = cols + Math.ceil(lx / px), r0 = -Math.ceil(ly / py), r1 = rows + Math.ceil(ly / py);
      for (var r = r0; r < r1; r++) {
        for (var c = c0; c < c1; c++) {
          var x = lx + (c + 0.5) * px, y = ly + (r + 0.5) * py, k = (r * cols + c) * 4;
          var cover = c >= 0 && r >= 0 && c < cols && r < rows ? data[k + 3] / 255 : 0;
          var dx = x - origin.x, dy = y - origin.y, d = Math.sqrt(dx * dx + dy * dy) || 0.001;
          if (cover > 0.06) {
            word.push({ x: x, y: y, d: d, ux: dx / d, uy: dy / d, a: cover, c: data[k + 1] > data[k] + 40 ? TURQ : INK });
            if (d > far) far = d;
          } else if (r % sparse === 0 && c % sparse === 0) {
            field.push({ x: x, y: y, d: d }); // campo bem mais ralo que o nome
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
      var wave = t * 62, size = pitch * 0.96, i, p, a, s, push, edge, ink = '';
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = 'rgb(' + INK + ')';
      for (i = 0; i < field.length; i++) {
        p = field[i];
        if (p.d > front + 20) continue;
        a = Math.sin((p.d - wave) / 7);
        if (a <= 0.2) continue;
        ctx.globalAlpha = 0.08 + a * a * 0.3;
        ctx.fillRect(p.x - 0.5, p.y - 0.5, 1, 1);
      }
      for (i = 0; i < word.length; i++) {
        p = word[i];
        if (p.d > front) continue;
        edge = Math.exp(-(front - p.d) / 11);            // frente da onda: a partícula chega com força
        push = Math.sin((p.d - wave) / 7) * (0.55 + edge * 1.6); // vibração radial que corre pelo nome
        s = size * (1 + edge * 0.9);
        ctx.globalAlpha = p.a;
        if (p.c !== ink) { ink = p.c; ctx.fillStyle = 'rgb(' + ink + ')'; }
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
