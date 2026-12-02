(function () {
  var d = document, WA = '5547984272624';
  var reduz = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var TEMAS = { ret: 'Retrato realista', pet: 'Retrato de pet', ani: 'Animais', rel: 'Fé e mitologia', fec: 'Fechamento', flo: 'Fineline e floral' };

  /* ---------- hero: o filme das peças prontas, com a legenda de cada uma ---------- */
  var hero = d.getElementById('inicio'), filme = d.getElementById('filme');
  var leg = d.getElementById('leg'), legT = d.getElementById('legT'), legL = d.getElementById('legL'), barra = d.getElementById('barra');
  var P = window.HERO.pecas, DUR = window.HERO.dur, atual = 0;
  function pecaEm(t) { var k = 0; for (var i = 0; i < P.length; i++) if (t >= P[i].t) k = i; return k; }
  function trocar(k) {
    if (k === atual) return; atual = k;
    leg.classList.add('troca');
    setTimeout(function () { legT.textContent = P[k].titulo; legL.textContent = P[k].local; leg.classList.remove('troca'); }, 300);
  }
  function quadro() {
    var t = filme.currentTime || 0, k = pecaEm(t);
    trocar(k);
    var ini = P[k].t, fim = k + 1 < P.length ? P[k + 1].t : DUR;
    barra.style.transform = 'scaleX(' + Math.min(1, Math.max(0, (t - ini) / (fim - ini))).toFixed(3) + ')';
    requestAnimationFrame(quadro);
  }
  if (reduz) { filme.removeAttribute('autoplay'); filme.pause(); }
  else requestAnimationFrame(quadro);
  new IntersectionObserver(function (e) {
    if (reduz) return;
    if (e[0].isIntersecting) { var p = filme.play(); if (p && p.catch) p.catch(function () {}); } else filme.pause();
  }).observe(filme);
  requestAnimationFrame(function () { setTimeout(function () { hero.classList.add('pronto'); }, 30); });

  /* ---------- topo e gaveta ---------- */
  var topo = d.getElementById('topo'), gav = d.getElementById('gaveta'), burger = d.getElementById('burger');
  function rolar() { topo.classList.toggle('solido', scrollY > 30); }
  addEventListener('scroll', rolar, { passive: true }); rolar();
  function gaveta(a) { gav.hidden = !a; burger.setAttribute('aria-expanded', a); burger.setAttribute('aria-label', a ? 'Fechar menu' : 'Abrir menu'); d.body.style.overflow = a ? 'hidden' : ''; }
  burger.addEventListener('click', function () { gaveta(gav.hidden); });
  gav.addEventListener('click', function (e) { if (e.target.closest('a')) gaveta(false); });

  /* ---------- entrada ao rolar ---------- */
  var io = new IntersectionObserver(function (es) {
    var meio = innerWidth / 2;
    es.forEach(function (e) {
      if (!e.isIntersecting) return;
      var r = e.boundingClientRect, dist = Math.abs(r.left + r.width / 2 - meio) / meio;
      e.target.style.transitionDelay = Math.round(Math.min(1, dist) * 220) + 'ms';
      e.target.classList.add('vis'); io.unobserve(e.target);
    });
  }, { rootMargin: '0px 0px -6% 0px' });
  function observar() { d.querySelectorAll('.rev:not(.vis),.item:not(.vis)').forEach(function (el) { io.observe(el); }); }

  /* ---------- vídeos do processo: tocam só quando aparecem ---------- */
  var vio = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      var v = e.target;
      if (e.isIntersecting) {
        if (!v.src) { v.src = v.dataset.src; v.muted = true; }
        if (!reduz) { var p = v.play(); if (p && p.catch) p.catch(function () {}); }
      } else if (v.src) v.pause();
    });
  }, { rootMargin: '120px 0px' });
  d.querySelectorAll('.filmes video').forEach(function (v) { vio.observe(v); });

  /* ---------- portfólio ---------- */
  var grade = d.getElementById('grade'), mais = d.getElementById('mais'), filtro = 'todos';
  var passoN = matchMedia('(max-width:640px)').matches ? 12 : 24, limite = passoN;
  OBRAS.forEach(function (p, i) {
    var f = d.createElement('figure'); f.className = 'item'; f.tabIndex = 0; f.dataset.i = i;
    f.setAttribute('role', 'button'); f.setAttribute('aria-label', 'Ampliar: ' + p.titulo);
    f.innerHTML = '<div class="fr"><img src="img/p/' + p.n + '.webp" alt="' + p.titulo + ', tatuagem de Júnior Medeiros" width="720" height="900"></div>';
    grade.appendChild(f);
  });
  var itens = [].slice.call(grade.children);
  function visiveis() { return itens.filter(function (el) { return filtro === 'todos' || OBRAS[el.dataset.i].t === filtro; }); }
  function aplicar() {
    var v = visiveis();
    itens.forEach(function (el) { el.classList.add('sai'); });
    v.forEach(function (el, k) { if (k < limite) el.classList.remove('sai'); });
    mais.hidden = v.length <= limite;
    observar();
  }
  aplicar();
  mais.addEventListener('click', function () { limite += passoN; aplicar(); });
  d.querySelector('.filtros').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    d.querySelectorAll('.filtros button').forEach(function (x) { x.classList.toggle('on', x === b); });
    filtro = b.dataset.f; limite = passoN; aplicar();
  });

  /* lightbox */
  var lb = d.getElementById('lb'), lbImg = d.getElementById('lbImg'), lbCap = d.getElementById('lbCap'), at = 0, lista = [];
  function abrirLb(i) { lista = visiveis().map(function (el) { return +el.dataset.i; }); at = Math.max(0, lista.indexOf(i)); mostrar(); lb.hidden = false; d.body.style.overflow = 'hidden'; }
  function mostrar() { var p = OBRAS[lista[at]]; lbImg.src = 'img/g/' + p.n + '.webp'; lbImg.alt = p.titulo + ', tatuagem de Júnior Medeiros'; lbCap.textContent = p.titulo; }
  function passo(n) { at = (at + n + lista.length) % lista.length; mostrar(); }
  function fechar() { lb.hidden = true; d.body.style.overflow = ''; }
  grade.addEventListener('click', function (e) { var f = e.target.closest('.item'); if (f) abrirLb(+f.dataset.i); });
  grade.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { var f = e.target.closest('.item'); if (f) { e.preventDefault(); abrirLb(+f.dataset.i); } } });
  d.getElementById('lbX').onclick = fechar;
  d.getElementById('lbP').onclick = function () { passo(-1); };
  d.getElementById('lbS').onclick = function () { passo(1); };
  lb.addEventListener('click', function (e) { if (e.target === lb) fechar(); });
  addEventListener('keydown', function (e) {
    if (lb.hidden) return;
    if (e.key === 'Escape') fechar(); if (e.key === 'ArrowLeft') passo(-1); if (e.key === 'ArrowRight') passo(1);
  });
  var tx = null;
  lb.addEventListener('touchstart', function (e) { tx = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener('touchend', function (e) { if (tx === null) return; var dx = e.changedTouches[0].clientX - tx; if (Math.abs(dx) > 45) passo(dx < 0 ? 1 : -1); tx = null; });

  /* "Quero uma assim": preenche a ideia e leva ao formulário */
  var form = d.getElementById('form'), erro = d.getElementById('erro'), ideia = d.getElementById('ideia');
  d.getElementById('lbQuero').addEventListener('click', function () {
    var p = OBRAS[lista[at]];
    ideia.value = 'Quero uma tatuagem parecida com "' + p.titulo + '", que vi no seu portfólio. ';
    var r = form.querySelector('input[name=estilo][value="' + TEMAS[p.t] + '"]'); if (r) r.checked = true;
    fechar();
    form.scrollIntoView({ behavior: reduz ? 'auto' : 'smooth', block: 'start' });
    setTimeout(function () { form.nome.focus({ preventScroll: true }); }, 700);
  });

  /* ---------- pedido pelo WhatsApp ---------- */
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var f = new FormData(form), nome = (f.get('nome') || '').trim();
    if (!nome) { erro.hidden = false; form.nome.focus(); return; }
    erro.hidden = true;
    var l = ['Olá, Júnior! Sou *' + nome + '* e quero um orçamento.', '',
      '*Tema:* ' + f.get('estilo'),
      '*Reforma ou cobertura:* ' + f.get('cob'),
      '*Local:* ' + ((f.get('local') || '').trim() || 'a definir'),
      '*Tamanho:* ' + f.get('tamanho'),
      '*Disponibilidade:* ' + f.get('quando')];
    var txt = (f.get('ideia') || '').trim();
    if (txt) l.push('', '*Ideia:* ' + txt);
    l.push('', '(pedido enviado pelo site)');
    window.open('https://wa.me/' + WA + '?text=' + encodeURIComponent(l.join('\n')), '_blank', 'noopener');
  });
})();
