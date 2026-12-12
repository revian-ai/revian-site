/* ============================================================
   Revian — a página é construída na hora, pelos agentes.

   Cursores com o nome e o rosto dos agentes (lidos de
   <template id="swarm-crew">; as formas são os <symbol id="m-…"> da
   página, as mesmas da criação de agentes do produto) montam cada
   parte da página quando ela entra na tela. Cada parte escolhe como
   quer ser revelada:

   Caixas  [data-sw-block="…"]
     frame   (padrão) o cursor arrasta a moldura do bloco, com a medida
             L × A ao vivo; ao soltar, o conteúdo chega em streaming.
     erase   o bloco nasce coberto por um quadro-negro e um apagador
             passa em ziguezague, revelando o que está por baixo.
     manual  só começa com RevianSwarm.reveal(el); o jeito vem de
             data-sw-how (frame ou erase).

   Texto   [data-sw-text="…"]
     (vazio) chega palavra a palavra, em rajadas, como uma resposta em
             streaming, com um ponto pulsando no fim.
     mark    um marcador passa linha a linha e as palavras aparecem
             atrás dele.

   Dentro de qualquer conteúdo em streaming, botões, etiquetas,
   avatares, ícones e [data-sw-atom] entram inteiros.

   Até começar, o elemento fica invisível (opacity: 0), sem mexer no
   layout. Não use clip-path para isso: o IntersectionObserver do Chrome
   trata um alvo totalmente recortado como fora da tela. O <head> marca
   <html class="swarm"> antes da primeira pintura e desiste em 3 s se
   este script não chegar. Sem a classe, com prefers-reduced-motion ou
   sem JS, a página aparece pronta. Ao terminar, cada elemento recebe
   .sw-done e dispara "sw:done".
   ============================================================ */
(function () {
  'use strict';
  var root = document.documentElement;
  if (!root.classList.contains('swarm')) return;

  var hosts = [].slice.call(document.querySelectorAll('[data-swarm]'));
  if (!hosts.length) { root.classList.remove('swarm'); return; }
  window.__swarm = true;

  var SMALL = window.matchMedia('(max-width: 700px)').matches;
  var SPEED = SMALL ? 1.3 : 1.1; // ritmo geral; tudo abaixo está em ms "de 1x"
  var MAX_CURSORS = SMALL ? 2 : 3;
  var ATOM = '[data-sw-atom], .btn, .chip, .tag, .avatar, .msg, .slot-cell, svg, img, button';
  var MARK = '<svg viewBox="0 0 240 240" aria-hidden="true"><path transform="translate(56 41)" fill="currentColor" d="M-32 15 L-1 -2 L64 112 L129 -2 L160 15 L86 144 Q78 159 64 159 Q51 159 42 144 Z"/></svg>';
  // O ponto ativo de cada ferramenta fica na origem do SVG (0, 0).
  var TOOLS = {
    arrow: '<path d="M0 0l13.5 6.2-5.7 1.9-2.3 5.5z"/>',
    pen: '<path d="M0 0l5.8 1.6 10.200 10.200-4.200 4.200L1.600 5.800z"/><path class="sw-tip" d="M0 0l1.600 5.800 4.200-4.200z"/>',
    eraser: '<rect x="-9" y="-6" width="26" height="16" rx="3.500"/><path class="sw-band" d="M-9 4.500h26"/>'
  };

  var CREW = [];
  var tpl = document.getElementById('swarm-crew');
  if (tpl && tpl.content) {
    [].forEach.call(tpl.content.querySelectorAll('[data-name]'), function (el) {
      CREW.push({ name: el.getAttribute('data-name'), color: el.getAttribute('data-color'), ink: el.getAttribute('data-ink') || '#172126', shape: el.getAttribute('data-shape'), lightOnly: el.hasAttribute('data-light-only') });
    });
  }
  if (!CREW.length) CREW = [{ name: 'Revian', color: '#2A6F69', ink: '#FFFFFF' }];
  var crewAt = 0;

  function ms(n) { return n / SPEED; }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function easeInOut(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  function easeOut(t) { return 1 - Math.pow(1 - t, 4); }
  function fire(el, name) { el.dispatchEvent(new CustomEvent(name, { bubbles: true })); }
  function px(n) { return n.toFixed(1) + 'px'; }
  function make(cls, html) {
    var d = document.createElement('div');
    d.className = cls;
    if (html) d.innerHTML = html;
    return d;
  }
  function drop(node, after) {
    setTimeout(function () { if (node.parentNode) node.parentNode.removeChild(node); }, after || 0);
  }

  function tween(dur, step, done) {
    var handle = { off: false };
    var t0 = performance.now();
    function frame(now) {
      if (handle.off) return;
      var t = clamp((now - t0) / dur, 0, 1);
      step(t);
      if (t < 1) requestAnimationFrame(frame);
      else if (done) done();
    }
    requestAnimationFrame(frame);
    return handle;
  }

  /* ── Texto em streaming ─────────────────────────────────── */

  function tokenize(el) {
    var tokens = [];
    (function walk(node) {
      // Num contêiner flex ou grid cada filho vira um item: o trecho de texto entra
      // inteiro num só elemento, como o item anônimo que ele já era, e não palavra
      // por palavra (o gap do contêiner abriria espaço entre as palavras).
      var boxed = /flex|grid/.test(getComputedStyle(node).display);
      [].slice.call(node.childNodes).forEach(function (k) {
        if (k.nodeType === 3) {
          if (!k.nodeValue.trim()) return;
          var frag = document.createDocumentFragment();
          (boxed ? [k.nodeValue] : k.nodeValue.split(/(\s+)/)).forEach(function (part) {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
            // Elemento próprio, não <span>: regras da página como ".x span { … }"
            // pegariam as palavras e mudariam cor, tamanho ou margem só durante a escrita.
            var s = document.createElement('sw-w');
            s.className = 'sw-w';
            s.textContent = part;
            frag.appendChild(s);
            tokens.push(s);
          });
          node.replaceChild(frag, k);
        } else if (k.nodeType === 1) {
          var tag = k.tagName;
          if (tag === 'BR' || tag === 'TEMPLATE' || tag === 'SCRIPT' || tag === 'STYLE') return;
          if (!k.getClientRects().length) return; // fora do layout (fechado, oculto)
          if (k.matches(ATOM)) { k.classList.add('sw-a'); tokens.push(k); }
          else walk(k);
        }
      });
    })(el);
    return tokens;
  }

  // As palavras ficam embrulhadas depois de escritas, e nada mais muda dentro do
  // texto enquanto ele é escrito: qualquer elemento, classe ou pseudo-elemento a
  // mais faz o navegador recalcular as quebras de linha (text-wrap: pretty e
  // balance) e o parágrafo "pula". Só a visibilidade de cada palavra muda.
  function untoken(el, tokens) {
    tokens.forEach(function (t) {
      if (!t.classList.contains('sw-w')) t.classList.remove('sw-a', 'on');
    });
  }

  function stream(el, done) {
    var tokens = tokenize(el);
    var n = tokens.length;
    if (!n) { if (done) done(); return; }
    var TICK = 42;
    var total = ms(clamp(n * 36, 300, 1800));
    var per = Math.max(0.6, n / (total / TICK));
    var i = 0, acc = 0;
    // O ponto pulsante de "escrevendo" fica na camada dos cursores, fora do texto,
    // e é levado até o fim da última palavra escrita.
    var sec = sectionOf(el), dot = null;
    function tip(word) {
      var rects = word.getClientRects(), r = rects[rects.length - 1];
      if (!sec || !r) return;
      var a = sec.el.getBoundingClientRect(), css = getComputedStyle(word), em = parseFloat(css.fontSize) || 16;
      if (!dot) dot = under(sec, make('sw-dot'));
      dot.style.width = dot.style.height = px(em * 0.42);
      dot.style.color = css.getPropertyValue('--accent-ink') || '';
      at(dot, r.right - a.left + em * 0.22, r.bottom - a.top - em * 0.54);
    }

    function step() {
      if (i > 0 && i < n - 1 && Math.random() < 0.14) { setTimeout(burst, TICK * 2.4); return; }
      burst();
    }
    function burst() {
      acc += per * (0.45 + Math.random() * 1.1);
      var k = Math.floor(acc), last = null;
      acc -= k;
      while (k-- > 0 && i < n) { last = tokens[i++]; last.classList.add('on'); }
      if (last && last.classList.contains('sw-w')) tip(last);
      if (i < n) setTimeout(step, TICK);
      else setTimeout(function () {
        if (dot) drop(dot);
        untoken(el, tokens);
        if (done) done();
      }, 480);
    }
    step();
  }

  function finish(el) {
    el.classList.add('sw-done');
    fire(el, 'sw:done');
  }

  /* ── Seções e cursores ──────────────────────────────────── */

  var sections = hosts.map(function (el) {
    return { el: el, layer: null, cursors: [], blocks: [], texts: [], textBusy: false };
  });
  function sectionOf(el) {
    var host = el.closest('[data-swarm]');
    for (var i = 0; i < sections.length; i++) if (sections[i].el === host) return sections[i];
    return null;
  }
  function layerOf(sec) {
    if (!sec.layer) {
      sec.layer = make('sw-layer');
      sec.layer.setAttribute('aria-hidden', 'true');
      sec.el.appendChild(sec.layer);
    }
    return sec.layer;
  }
  function under(sec, node) { // abaixo dos cursores
    var layer = layerOf(sec);
    layer.insertBefore(node, layer.firstChild);
    return node;
  }
  function rel(sec, el) {
    var a = sec.el.getBoundingClientRect(), b = el.getBoundingClientRect();
    return { x: b.left - a.left, y: b.top - a.top, w: b.width, h: b.height, sw: a.width, sh: a.height };
  }
  function at(node, x, y) { node.style.transform = 'translate3d(' + px(x) + ',' + px(y) + ',0)'; }
  function place(cur, x, y) {
    cur.x = x; cur.y = y;
    at(cur.el, x, y);
    // A etiqueta com o nome vira para a esquerda quando não cabe à direita,
    // para a borda da seção nunca cortar o nome do agente.
    var w = cur.sec.w || (cur.sec.w = cur.sec.el.clientWidth);
    if (!cur.lw) cur.lw = cur.label.offsetWidth || 96;
    var flip = x <= w && x + cur.lw + 30 > w;
    if (flip !== cur.flip) { cur.flip = flip; cur.el.classList.toggle('is-flip', flip); }
  }
  function tool(cur, name) {
    if (cur.tool === name) return;
    cur.tool = name;
    cur.glyph.innerHTML = TOOLS[name] || TOOLS.arrow;
    cur.el.setAttribute('data-tool', name);
  }
  function edgeX(sec, x) {
    var w = sec.el.getBoundingClientRect().width;
    return x < w / 2 ? -140 : w + 40;
  }

  function newCursor(sec, r) {
    // Em seção escura, só entram os agentes de cor clara (data-light-only fica de fora).
    var dark = sec.el.classList.contains('is-dark') || !!sec.el.querySelector('.cta');
    var pool = CREW.filter(function (c) { return !(dark && c.lightOnly); });
    if (!pool.length) pool = CREW;
    var crew = pool[crewAt++ % pool.length];
    var el = make('sw-cur',
      '<svg viewBox="-10 -8 30 30" style="color:' + crew.color + '"></svg>' +
      '<span class="sw-name" style="background:' + crew.color + ';color:' + crew.ink + '">' +
      (crew.shape ? '<svg class="sw-face" viewBox="0 0 100 100" aria-hidden="true"><use href="#m-' + crew.shape + '"/></svg>' : MARK) +
      crew.name + '</span>');
    layerOf(sec).appendChild(el);
    var cur = { el: el, glyph: el.firstChild, label: el.lastChild, sec: sec, crew: crew, x: 0, y: 0, lw: 0, flip: false, busy: false, anim: null, idle: 0, tool: '' };
    tool(cur, 'arrow');
    var fromRight = sec.cursors.length % 2 === 0;
    place(cur, fromRight ? r.sw + 40 : -140, clamp(r.y + r.h * (0.3 + Math.random() * 0.5), 0, r.sh));
    sec.cursors.push(cur);
    return cur;
  }

  function acquire(sec, r, force) {
    var best = null, bestD = Infinity;
    sec.cursors.forEach(function (c) {
      if (c.busy) return;
      var d = Math.abs(c.x - r.x) + Math.abs(c.y - r.y);
      if (d < bestD) { best = c; bestD = d; }
    });
    var room = force || sec.cursors.length < MAX_CURSORS;
    // prefere abrir um cursor novo a atravessar a seção inteira
    if (room && (!best || bestD > 900)) best = newCursor(sec, r);
    if (!best) return null;
    best.busy = true;
    clearTimeout(best.idle);
    if (best.anim) best.anim.off = true;
    return best;
  }

  function release(sec, cur) {
    cur.busy = false;
    tool(cur, 'arrow');
    if (sec.blocks.length) { pump(sec); return; }
    cur.idle = setTimeout(function () {
      if (cur.busy) return;
      travel(cur, edgeX(sec, cur.x), cur.y + 40 + Math.random() * 60, null);
    }, ms(700));
  }

  function travel(cur, x, y, done) {
    var x0 = cur.x, y0 = cur.y, dx = x - x0, dy = y - y0;
    var dist = Math.sqrt(dx * dx + dy * dy);
    if (dist < 2) { place(cur, x, y); if (done) done(); return; }
    var bow = Math.min(60, dist * 0.09) * (dx > 0 ? -1 : 1); // leve arco, mão humana
    cur.anim = tween(ms(clamp(dist * 0.8, 240, 780)), function (t) {
      var e = easeInOut(t), arc = Math.sin(Math.PI * e) * bow;
      place(cur, x0 + dx * e - (dy / dist) * arc, y0 + dy * e + (dx / dist) * arc);
    }, done);
  }

  function tint(node, cur) {
    node.style.setProperty('--c', cur.crew.color);
    node.style.setProperty('--ink', cur.crew.ink);
    return node;
  }
  function settle(sec, cur, el) {
    stream(el, function () { finish(el); });
    setTimeout(function () { release(sec, cur); }, ms(140));
  }

  /* ── Jeitos de construir um bloco ───────────────────────── */

  var HOW = {};

  // Moldura arrastada, com a medida ao vivo.
  HOW.frame = function (sec, el, cur) {
    var r = rel(sec, el);
    travel(cur, r.x, r.y, function () {
      r = rel(sec, el);
      var frame = under(sec, tint(make('sw-frame', '<i></i><span class="sw-size"></span>'), cur));
      at(frame, r.x, r.y);
      var size = frame.lastChild;
      var diag = Math.sqrt(r.w * r.w + r.h * r.h);
      cur.anim = tween(ms(clamp(diag * 0.6, 380, 980)), function (t) {
        var e = easeOut(t), w = r.w * e, h = r.h * e;
        frame.style.width = px(w);
        frame.style.height = px(h);
        size.textContent = Math.round(w) + ' × ' + Math.round(h);
        place(cur, r.x + w, r.y + h);
      }, function () {
        el.classList.add('sw-on');
        frame.classList.add('is-drop');
        drop(frame, 520);
        settle(sec, cur, el);
      });
    });
  };

  // Quadro-negro apagado em ziguezague.
  HOW.erase = function (sec, el, cur) {
    var r = rel(sec, el);
    var rows = clamp(Math.round(r.h / 86), 3, 9);
    var board = tint(make('sw-board'), cur);
    at(board, r.x, r.y);
    board.style.width = px(r.w);
    board.style.height = px(r.h);
    var radius = window.getComputedStyle(el).borderRadius;
    if (radius && radius !== '0px') board.style.borderRadius = radius;
    var bands = [];
    for (var i = 0; i < rows; i++) {
      var b = document.createElement('i');
      b.style.top = (i * 100 / rows) + '%';
      b.style.height = 'calc(' + (100 / rows) + '% + 1px)';
      board.appendChild(b);
      bands.push(b);
    }
    under(sec, board);
    tool(cur, 'eraser');
    travel(cur, r.x, r.y + r.h / rows / 2, function () {
      board.classList.add('is-in');
      setTimeout(function () {
        el.classList.add('sw-on'); // já coberto pelo quadro
        var row = 0;
        var sweep = ms(clamp(r.w * 0.55, 200, 520));
        (function next() {
          if (row >= rows) {
            drop(board);
            finish(el);
            release(sec, cur);
            return;
          }
          var band = bands[row], ltr = row % 2 === 0;
          var y = r.y + (row + 0.5) * r.h / rows;
          cur.anim = tween(sweep, function (t) {
            var e = easeInOut(t), p = (e * 100).toFixed(2) + '%';
            band.style.clipPath = ltr ? 'inset(0 0 0 ' + p + ')' : 'inset(0 ' + p + ' 0 0)';
            place(cur, r.x + r.w * (ltr ? e : 1 - e), y + Math.sin(e * Math.PI * 5) * 5);
          }, function () { row++; next(); });
        })();
      }, ms(280));
    });
  };

  // Marcador de texto, linha a linha.
  function mark(sec, el, cur, done) {
    el.classList.add('sw-on');
    var tokens = tokenize(el);
    var base = sec.el.getBoundingClientRect();
    var lines = [];
    tokens.forEach(function (t) {
      var b = t.getBoundingClientRect();
      var line = lines[lines.length - 1];
      if (!line || Math.abs(line.top - b.top) > b.height * 0.5) {
        line = { top: b.top, left: b.left, right: b.right, bottom: b.bottom, words: [] };
        lines.push(line);
      }
      line.left = Math.min(line.left, b.left);
      line.right = Math.max(line.right, b.right);
      line.bottom = Math.max(line.bottom, b.bottom);
      line.words.push({ el: t, right: b.right, on: false });
    });
    if (!lines.length) { untoken(el, tokens); done(); return; }
    tool(cur, 'pen');
    var bars = [], n = 0;
    (function next() {
      if (n >= lines.length) {
        bars.forEach(function (b) { b.classList.add('is-drop'); drop(b, 600); });
        setTimeout(function () { untoken(el, tokens); done(); }, 260);
        return;
      }
      var line = lines[n++];
      var x = line.left - base.left - 6, y = line.top - base.top;
      var w = line.right - line.left + 12, h = line.bottom - line.top;
      var bar = under(sec, tint(make('sw-mark'), cur));
      at(bar, x, y + h * 0.08);
      bar.style.height = px(h * 0.9);
      bars.push(bar);
      travel(cur, x, y + h * 0.6, function () {
        cur.anim = tween(ms(clamp(w * 0.9, 220, 640)), function (t) {
          var e = easeInOut(t), front = line.left - 6 + w * e;
          bar.style.width = px(w * e);
          place(cur, x + w * e, y + h * 0.6);
          line.words.forEach(function (word) {
            if (!word.on && word.right <= front + 4) { word.on = true; word.el.classList.add('on'); }
          });
        }, function () {
          line.words.forEach(function (word) { word.el.classList.add('on'); });
          next();
        });
      });
    })();
  }

  /* ── Filas ──────────────────────────────────────────────── */

  function how(el) {
    var v = el.getAttribute('data-sw-how') || el.getAttribute('data-sw-block');
    return HOW[v] ? v : 'frame';
  }

  function pump(sec) {
    while (sec.blocks.length) {
      var el = sec.blocks[0];
      var cur = acquire(sec, rel(sec, el));
      if (!cur) return;
      sec.blocks.shift();
      try { HOW[how(el)](sec, el, cur); }
      catch (err) { el.classList.add('sw-on'); finish(el); release(sec, cur); }
    }
  }

  function nextText(sec) {
    if (sec.textBusy) return;
    var el = sec.texts.shift();
    if (!el) return;
    sec.textBusy = true;
    function done() {
      finish(el);
      sec.textBusy = false;
      nextText(sec);
    }
    if (el.getAttribute('data-sw-text') === 'mark') {
      var cur = acquire(sec, rel(sec, el), true);
      try { mark(sec, el, cur, function () { release(sec, cur); done(); }); }
      catch (err) { el.classList.add('sw-on'); release(sec, cur); done(); }
      return;
    }
    el.classList.add('sw-on');
    stream(el, done);
    // data-sw-text="with": começa junto com o texto anterior, sem esperar a vez
    while (sec.texts.length && sec.texts[0].getAttribute('data-sw-text') === 'with') together(sec.texts.shift());
  }
  function together(el) {
    el.classList.add('sw-on');
    stream(el, function () { finish(el); });
  }

  function enter(el) {
    if (el.__sw) return;
    el.__sw = true;
    var sec = sectionOf(el);
    if (!sec) { el.classList.add('sw-on'); finish(el); return; }
    if (el.hasAttribute('data-sw-block')) { sec.blocks.push(el); pump(sec); }
    else { sec.texts.push(el); nextText(sec); }
  }

  try {
    var io = new IntersectionObserver(function (entries) {
      entries
        .filter(function (e) { return e.isIntersecting; })
        .map(function (e) { return e.target; })
        .sort(function (a, b) { return a.compareDocumentPosition(b) & 4 ? -1 : 1; })
        .forEach(function (el) { io.unobserve(el); enter(el); });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.01 });

    [].forEach.call(document.querySelectorAll('[data-sw-block], [data-sw-text]'), function (el) {
      if (el.getAttribute('data-sw-block') === 'manual') return;
      if (!el.closest('[data-swarm]')) { el.classList.add('sw-on', 'sw-done'); return; }
      io.observe(el);
    });

    window.addEventListener('resize', function () {
      sections.forEach(function (sec) { sec.w = 0; });
    });

    window.RevianSwarm = { reveal: enter };
  } catch (err) {
    root.classList.remove('swarm');
    window.__swarm = false;
  }
})();
