(function () {
  var d = document, WA = '5547984272624';
  var reduz = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var TEMAS = { ret: 'Retrato realista', pet: 'Retrato de pet', ani: 'Animais', rel: 'Fé e mitologia', fec: 'Fechamento', flo: 'Fineline e floral' };

  /* ---------- hero: artes em molduras sobre a mesa ----------
     A moldura grande roda o filme das peças prontas (legenda na borda de baixo).
     As menores trocam de arte, uma por vez, a cada 2,4 s. O nome ocupa a largura toda. */
  var hero = d.getElementById('inicio'), filme = d.getElementById('filme'), nome = d.getElementById('nome');
  var leg = d.getElementById('leg'), legT = d.getElementById('legT'), legL = d.getElementById('legL');
  var P = window.HERO.pecas, atual = 0;
  function pecaEm(t) { var k = 0; for (var i = 0; i < P.length; i++) if (t >= P[i].t) k = i; return k; }
  function trocar(k) {
    if (k === atual) return; atual = k;
    leg.classList.add('troca');
    setTimeout(function () { legT.textContent = P[k].titulo; legL.textContent = P[k].local; caber(); leg.classList.remove('troca'); }, 300);
  }
  /* legenda: nunca sai da moldura (diminui a letra se o título for longo) */
  function caber() {
    [legT, legL].forEach(function (el) {
      el.style.fontSize = '';
      var max = leg.clientWidth - 20, w = el.scrollWidth;
      if (w > max) el.style.fontSize = (parseFloat(getComputedStyle(el).fontSize) * max / w * .98) + 'px';
    });
  }
  if (reduz) { filme.removeAttribute('autoplay'); filme.pause(); }
  else filme.addEventListener('timeupdate', function () { trocar(pecaEm(filme.currentTime || 0)); });
  new IntersectionObserver(function (e) {
    if (reduz) return;
    if (e[0].isIntersecting) { var p = filme.play(); if (p && p.catch) p.catch(function () {}); } else filme.pause();
  }).observe(filme);

  /* nome: encaixa na largura (1 linha no PC, 2 no celular, "Medeiros" manda) */
  function encaixar() {
    var cs = getComputedStyle(nome), pad = parseFloat(cs.paddingLeft) + parseFloat(cs.paddingRight);
    var alvo = nome.clientWidth - pad, n2 = nome.querySelector('.n2'), duas = getComputedStyle(n2).display === 'block';
    nome.style.fontSize = '100px';
    var r1 = nome.querySelector('.n1').getBoundingClientRect(), r2 = n2.getBoundingClientRect();
    var w = duas ? Math.max(r1.width, r2.width) : r2.right - r1.left;
    var fs = Math.floor(100 * alvo / w * .995);
    nome.style.fontSize = fs + 'px';
    hero.style.setProperty('--nomeH', Math.ceil(nome.getBoundingClientRect().height) + 'px');
  }
  (d.fonts && d.fonts.ready ? d.fonts.ready : Promise.resolve()).then(encaixar);
  encaixar();
  var rt; addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(function () { encaixar(); caber(); }, 120); });
  (d.fonts && d.fonts.ready ? d.fonts.ready : Promise.resolve()).then(caber);

  /* molduras menores: troca de arte */
  var POOL = ['02', '12', '25', '13', '15', '20', '05', '07', '10', '16', '18', '23', '24', '28', '30', '33', '34', '35', '36', '42', '47'];
  var mols = [].slice.call(d.querySelectorAll('.mesa .mol:not(.m0)'));
  POOL.forEach(function (n) { var im = new Image(); im.src = 'img/p/' + n + '.webp'; });
  function emUso() { return mols.map(function (m) { var i = m.querySelector('img:last-child'); return i.getAttribute('src').slice(6, 8); }); }
  var prox = 6, ultima = -1;
  function trocaMol() {
    var vis = mols.filter(function (m) { return m.offsetParent !== null; }); if (!vis.length) return;
    var k; do { k = Math.floor(Math.random() * vis.length); } while (vis.length > 1 && k === ultima); ultima = k;
    var m = vis[k], box = m.querySelector('.m-foto'), uso = emUso(), n;
    do { n = POOL[prox % POOL.length]; prox++; } while (uso.indexOf(n) > -1);
    var o = OBRAS.filter(function (x) { return x.n === n; })[0];
    var im = d.createElement('img'); im.className = 'entra'; im.width = 720; im.height = 900;
    im.alt = (o ? o.titulo : 'Tatuagem') + ', tatuagem de Júnior Medeiros'; im.src = 'img/p/' + n + '.webp';
    box.appendChild(im);
    requestAnimationFrame(function () { requestAnimationFrame(function () { im.classList.add('on'); }); });
    setTimeout(function () { [].slice.call(box.querySelectorAll('img')).slice(0, -1).forEach(function (v) { v.remove(); }); }, 800);
  }
  if (!reduz) {
    var heroVis = true;
    new IntersectionObserver(function (e) { heroVis = e[0].isIntersecting; }).observe(hero);
    setTimeout(function () { setInterval(function () { if (heroVis && !d.hidden) trocaMol(); }, 2400); }, 2000);
  }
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
