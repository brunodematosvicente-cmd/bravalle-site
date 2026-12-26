/* Bravalle Engenharia & Consultoria — site.js (sem dependências) */

/* =========================================================================
   CONFIGURAÇÃO — preencha antes de publicar
   ========================================================================= */
var CONFIG = {
  EMAILJS: {
    SERVICE_ID: 'service_xzuoby9',        // ex.: 'service_xxxxxxx'
    SERVICE_CLIENTE: 'service_1lpydkj',   // e-mails ao cliente, enviados por contato@bravalle.com.br
    TEMPLATE_INTERNO: 'template_ylk0koc',  // ex.: 'template_pedido'   (e-mail interno da Bravalle)
    TEMPLATE_CLIENTE: 'template_zixrl78',  // ex.: 'template_cliente'  (confirmação para o cliente)
    PUBLIC_KEY: 'bpGJw0cwAChY8_2Cj'       // Account > General > Public Key
  },
  SUPABASE: {
    URL: 'https://ubmdhwpizqgdelvrnuxg.supabase.co',   // projeto Supabase dos pedidos
    KEY: 'sb_publishable_9A5usFLgNMfgiNyRqEFd2g_bZxscGM0' // chave pública (pode ficar no site)
  },
  CONTATO: {
    CREA: '',              // ex.: '5060000000'
    EMAIL: 'contato@bravalle.com.br',             // ex.: 'contato@bravalle.com.br'
    WHATSAPP: '',          // só dígitos com DDI, ex.: '5513900000000'
    LINKEDIN: 'https://www.linkedin.com/company/bravalle'           // ex.: 'https://www.linkedin.com/in/...'
  }
};

(function () {
  'use strict';
  var doc = document, root = doc.documentElement;
  root.classList.add('js');
  var TX = JSON.parse(doc.getElementById('textos').textContent);
  var K = TX.carrinho;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, c) { return (c || doc).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || doc).querySelectorAll(s)); };
  var clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };
  var sstep = function (a, b, v) { var t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  var fill = function (s, o) { return String(s).replace(/\{(\w+)\}/g, function (m, k) { return o[k] != null ? o[k] : m; }); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var isMobile = function () { return window.innerWidth <= 960; };
  var C = CONFIG.CONTATO;

  /* ---------------------------------------------------------- contatos */
  var waDigits = String(C.WHATSAPP || '').replace(/\D/g, '');
  function waFormat(d) {
    var n = d.replace(/^55/, '');
    if (n.length < 10) return d;
    return '(' + n.slice(0, 2) + ') ' + n.slice(2, n.length - 4) + '-' + n.slice(-4);
  }
  function waLink(msg) { return 'https://wa.me/' + waDigits + (msg ? '?text=' + encodeURIComponent(msg) : ''); }
  var cfgVals = { CREA: C.CREA, EMAIL: C.EMAIL, WHATSAPP: waDigits ? waFormat(waDigits) : '', LINKEDIN: C.LINKEDIN ? C.LINKEDIN.replace(/^https?:\/\/(www\.)?/, '') : '', ANO: String(new Date().getFullYear()) };
  $$('[data-cfg]').forEach(function (el) { el.textContent = cfgVals[el.getAttribute('data-cfg')] || ''; });
  $$('[data-requires]').forEach(function (el) { if (!cfgVals[el.getAttribute('data-requires')]) el.hidden = true; });
  $$('[data-contact]').forEach(function (a) {
    var t = a.getAttribute('data-contact');
    if (t === 'email' && C.EMAIL) a.href = 'mailto:' + C.EMAIL;
    if (t === 'whatsapp' && waDigits) { a.href = waLink(); a.target = '_blank'; a.rel = 'noopener'; }
    if (t === 'linkedin' && C.LINKEDIN) { a.href = C.LINKEDIN; a.target = '_blank'; a.rel = 'noopener'; }
  });
  $$('[data-wa]').forEach(function (a) { if (waDigits) { a.href = waLink(); a.hidden = false; } else { a.hidden = true; } });
  if (reduce) { var av = $('#aviso-movimento'); if (av) av.hidden = false; }

  /* ---------------------------------------------------------- topo / menu */
  var topo = $('#topo'), burger = $('.burger'), menu = $('#menu');
  function setMenu(open) {
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    burger.setAttribute('aria-label', burger.getAttribute(open ? 'data-label-close' : 'data-label-open'));
    menu.classList.toggle('is-open', open);
  }
  burger.addEventListener('click', function () { setMenu(burger.getAttribute('aria-expanded') !== 'true'); });
  menu.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
  doc.addEventListener('keydown', function (e) { if (e.key === 'Escape' && menu.classList.contains('is-open')) { setMenu(false); burger.focus(); } });

  /* ---------------------------------------------------------- revelação */
  $$('.sec .eyebrow, .sec .h2, .sec .lead, .prob, .svc, .setor, .ferr, .eng, .cta, .cart, .etapas').forEach(function (el) { el.classList.add('reveal'); });
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); } }); }, { rootMargin: '0px 0px -8% 0px' });
    $$('.reveal').forEach(function (el) { io.observe(el); });
  } else { $$('.reveal').forEach(function (el) { el.classList.add('is-in'); }); }

  /* =======================================================================
     FUNDO: rede de pontos (canvas 2D)
     ======================================================================= */
  var net = (function () {
    var cv = $('#bg-net'), ctx = cv.getContext('2d'), W, H, dpr, pts = [], mouse = { x: -9999, y: -9999, a: 0 };
    function init() {
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      W = window.innerWidth; H = window.innerHeight;
      cv.width = W * dpr; cv.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var n = Math.round(clamp(W * H / 15000, 28, isMobile() ? 42 : 100));
      pts = [];
      for (var i = 0; i < n; i++) pts.push({ x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - .5) * .22, vy: (Math.random() - .5) * .22, r: Math.random() * 1.4 + 1 });
    }
    function draw() {
      ctx.clearRect(0, 0, W, H);
      var L = isMobile() ? 110 : 140, L2 = L * L, i, j, p, q, dx, dy, d;
      for (i = 0; i < pts.length; i++) {
        p = pts[i];
        if (!reduce) {
          p.x += p.vx; p.y += p.vy;
          if (p.x < -20) p.x = W + 20; if (p.x > W + 20) p.x = -20;
          if (p.y < -20) p.y = H + 20; if (p.y > H + 20) p.y = -20;
          dx = mouse.x - p.x; dy = mouse.y - p.y; d = dx * dx + dy * dy;
          if (d < 32000) { var f = (1 - d / 32000) * .6 * mouse.a; p.x -= dx * f * .02; p.y -= dy * f * .02; }
        }
      }
      ctx.lineWidth = 1;
      for (i = 0; i < pts.length; i++) {
        p = pts[i];
        for (j = i + 1; j < pts.length; j++) {
          q = pts[j]; dx = p.x - q.x; dy = p.y - q.y; d = dx * dx + dy * dy;
          if (d < L2) { ctx.strokeStyle = 'rgba(61,139,255,' + (0.22 * (1 - d / L2)).toFixed(3) + ')'; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke(); }
        }
        dx = p.x - mouse.x; dy = p.y - mouse.y; d = dx * dx + dy * dy;
        if (d < 40000 && mouse.a > 0) { ctx.strokeStyle = 'rgba(10,100,245,' + (0.35 * (1 - d / 40000) * mouse.a).toFixed(3) + ')'; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(mouse.x, mouse.y); ctx.stroke(); }
      }
      ctx.fillStyle = 'rgba(10,100,245,.42)';
      for (i = 0; i < pts.length; i++) { p = pts[i]; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.2832); ctx.fill(); }
    }
    function pointer(x, y) { mouse.x = x; mouse.y = y; mouse.a = 1; }
    window.addEventListener('pointermove', function (e) { pointer(e.clientX, e.clientY); }, { passive: true });
    window.addEventListener('touchstart', function (e) { var t = e.touches[0]; if (t) pointer(t.clientX, t.clientY); }, { passive: true });
    doc.addEventListener('pointerleave', function () { mouse.a = 0; });
    init();
    return { init: init, draw: draw, mouse: mouse };
  })();

  /* =======================================================================
     ÍCONE BV EM 3D (WebGL puro)
     Geometria: marca/v3/_fonte/base.py, _icon_geometry(), VARIANT='C'
     ======================================================================= */
  var PIECES = [
    { c: 'navy', p: [[0, 0], [588, 0], [802.645, 214.645], [697.645, 319.645], [508, 130], [0, 130]] },
    { c: 'blue', p: [[130, 180], [487.289, 180], [797.289, 490], [587.289, 490], [407.289, 310], [260, 310]] },
    { c: 'navy', p: [[0, 180], [59.289, 180], [239.289, 360], [386.579, 360], [516.579, 490], [0, 490]] },
    { c: 'blue', p: [[1088, 0], [1358, 0], [868, 490], [733, 355]] }
  ];
  var ICON_W = 1358 / 490; // largura do ícone em unidades de altura

  var gl3d = (function () {
    var cv = $('#bv3d'), gl;
    try { gl = cv.getContext('webgl', { antialias: true, alpha: true, premultipliedAlpha: true }) || cv.getContext('experimental-webgl'); } catch (e) { gl = null; }
    if (!gl) { root.classList.add('no-webgl'); return null; }

    var DEPTH = 0.15, BEV = 0.02;
    function area(p) { var a = 0; for (var i = 0; i < p.length; i++) { var j = (i + 1) % p.length; a += p[i][0] * p[j][1] - p[j][0] * p[i][1]; } return a / 2; }
    function centroid(p) { var A = area(p), cx = 0, cy = 0; for (var i = 0; i < p.length; i++) { var j = (i + 1) % p.length, cr = p[i][0] * p[j][1] - p[j][0] * p[i][1]; cx += (p[i][0] + p[j][0]) * cr; cy += (p[i][1] + p[j][1]) * cr; } return [cx / (6 * A), cy / (6 * A)]; }
    function earclip(p) {
      var idx = p.map(function (_, i) { return i; }), tris = [], guard = 0;
      function cross(a, b, c) { return (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]); }
      function inside(pt, a, b, c) { return cross(a, b, pt) >= 0 && cross(b, c, pt) >= 0 && cross(c, a, pt) >= 0; }
      while (idx.length > 3 && guard++ < 200) {
        for (var k = 0; k < idx.length; k++) {
          var i0 = idx[(k + idx.length - 1) % idx.length], i1 = idx[k], i2 = idx[(k + 1) % idx.length];
          var a = p[i0], b = p[i1], c = p[i2];
          if (cross(a, b, c) <= 1e-9) continue;
          var ok = true;
          for (var m = 0; m < idx.length; m++) { var q = idx[m]; if (q === i0 || q === i1 || q === i2) continue; if (inside(p[q], a, b, c)) { ok = false; break; } }
          if (!ok) continue;
          tris.push([i0, i1, i2]); idx.splice(k, 1); break;
        }
      }
      tris.push([idx[0], idx[1], idx[2]]);
      return tris;
    }
    function inset(p, b) {
      var n = p.length, out = [];
      for (var i = 0; i < n; i++) {
        var a = p[(i + n - 1) % n], c = p[i], d = p[(i + 1) % n];
        var e1 = [c[0] - a[0], c[1] - a[1]], e2 = [d[0] - c[0], d[1] - c[1]];
        var l1 = Math.hypot(e1[0], e1[1]), l2 = Math.hypot(e2[0], e2[1]);
        var n1 = [-e1[1] / l1, e1[0] / l1], n2 = [-e2[1] / l2, e2[0] / l2];
        var k = b / (1 + n1[0] * n2[0] + n1[1] * n2[1]);
        out.push([c[0] + (n1[0] + n2[0]) * k, c[1] + (n1[1] + n2[1]) * k]);
      }
      return out;
    }
    // monta as peças
    var meshes = PIECES.map(function (pc) {
      var xs = pc.p.map(function (q) { return q[0]; }), ys = pc.p.map(function (q) { return q[1]; });
      var minx = Math.min.apply(0, xs), maxx = Math.max.apply(0, xs), miny = Math.min.apply(0, ys), maxy = Math.max.apply(0, ys);
      var pts = pc.p.map(function (q) { return [(q[0] - 679) / 490, -(q[1] - 245) / 490]; });
      if (area(pts) < 0) pts.reverse();
      var cen = centroid(pts);
      var loc = pts.map(function (q) { return [q[0] - cen[0], q[1] - cen[1]]; });
      var uvOf = function (q) { var X = (q[0] + cen[0]) * 490 + 679, Y = -(q[1] + cen[1]) * 490 + 245; return [(X - minx) / (maxx - minx), (Y - miny) / (maxy - miny)]; };
      var ins = inset(loc, BEV), n = loc.length;
      var z0 = DEPTH / 2, z1 = DEPTH / 2 - BEV, z2 = -DEPTH / 2 + BEV, z3 = -DEPTH / 2;
      var V = [];
      function vtx(q, z, nx, ny, nz, face) { var uv = uvOf(q); V.push(q[0], q[1], z, nx, ny, nz, uv[0], uv[1], face); }
      earclip(ins).forEach(function (t) { t.forEach(function (i) { vtx(ins[i], z0, 0, 0, 1, 0); }); });
      earclip(ins).forEach(function (t) { [t[0], t[2], t[1]].forEach(function (i) { vtx(ins[i], z3, 0, 0, -1, 3); }); });
      for (var i = 0; i < n; i++) {
        var j = (i + 1) % n, e = [loc[j][0] - loc[i][0], loc[j][1] - loc[i][1]], l = Math.hypot(e[0], e[1]);
        var on = [e[1] / l, -e[0] / l];
        var s2 = Math.SQRT1_2;
        // chanfro frontal
        vtx(ins[i], z0, on[0] * s2, on[1] * s2, s2, 1); vtx(loc[i], z1, on[0] * s2, on[1] * s2, s2, 1); vtx(loc[j], z1, on[0] * s2, on[1] * s2, s2, 1);
        vtx(ins[i], z0, on[0] * s2, on[1] * s2, s2, 1); vtx(loc[j], z1, on[0] * s2, on[1] * s2, s2, 1); vtx(ins[j], z0, on[0] * s2, on[1] * s2, s2, 1);
        // lateral
        vtx(loc[i], z1, on[0], on[1], 0, 2); vtx(loc[i], z2, on[0], on[1], 0, 2); vtx(loc[j], z2, on[0], on[1], 0, 2);
        vtx(loc[i], z1, on[0], on[1], 0, 2); vtx(loc[j], z2, on[0], on[1], 0, 2); vtx(loc[j], z1, on[0], on[1], 0, 2);
        // chanfro traseiro
        vtx(loc[i], z2, on[0] * s2, on[1] * s2, -s2, 2); vtx(ins[i], z3, on[0] * s2, on[1] * s2, -s2, 2); vtx(ins[j], z3, on[0] * s2, on[1] * s2, -s2, 2);
        vtx(loc[i], z2, on[0] * s2, on[1] * s2, -s2, 2); vtx(ins[j], z3, on[0] * s2, on[1] * s2, -s2, 2); vtx(loc[j], z2, on[0] * s2, on[1] * s2, -s2, 2);
      }
      var buf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(V), gl.STATIC_DRAW);
      return { buf: buf, count: V.length / 9, c: pc.c, cen: cen };
    });

    var vs = 'attribute vec3 aP;attribute vec3 aN;attribute vec2 aU;attribute float aF;uniform mat4 uPr,uMo;varying vec3 vN,vW;varying vec2 vU;varying float vF;' +
      'void main(){vec4 w=uMo*vec4(aP,1.);vW=w.xyz;vN=normalize(mat3(uMo)*aN);vU=aU;vF=aF;gl_Position=uPr*w;}';
    var fs = 'precision mediump float;varying vec3 vN,vW;varying vec2 vU;varying float vF;uniform vec3 c0,c1,c2,c3;uniform vec3 uSt;uniform float uSheen;uniform vec3 uEye;uniform vec2 uCen;uniform float uSc;' +
      'vec3 grad(float t){if(t<uSt.x)return mix(c0,c1,t/uSt.x);if(t<uSt.y)return mix(c1,c2,(t-uSt.x)/(uSt.y-uSt.x));return mix(c2,c3,clamp((t-uSt.y)/(1.-uSt.y),0.,1.));}' +
      'void main(){vec3 N=normalize(vN);if(!gl_FrontFacing)N=-N;vec3 V=normalize(uEye-vW);vec3 L=normalize(vec3(-.55,.75,.9));vec3 H=normalize(L+V);' +
      'float t=clamp((.35*vU.x+vU.y)/1.1225,0.,1.);vec3 base=grad(t);float dif=max(dot(N,L),0.);float sp;vec3 col;' +
      'if(vF<.5){col=base*(.82+.28*dif);sp=pow(max(dot(N,H),0.),50.)*.35;' +
      'float d=((vW.x-uCen.x)+(vW.y-uCen.y)*.7)/uSc;float b=exp(-pow((d-uSheen)/.16,2.))*.16+exp(-pow((d-uSheen+.55)/.06,2.))*.08;col+=vec3(b);}' +
      'else if(vF<1.5){col=mix(base,vec3(1.),.72)*(.8+.3*dif);sp=pow(max(dot(N,H),0.),24.)*.6;}' +
      'else if(vF<2.5){col=c3*(.55+.35*dif)+vec3(.02,.04,.1);sp=pow(max(dot(N,H),0.),30.)*.35;}' +
      'else{col=c3*.6;sp=0.;}' +
      'float fr=pow(1.-max(dot(N,V),0.),3.);col+=vec3(1.)*fr*.18+vec3(sp);gl_FragColor=vec4(col,1.);}';
    function sh(t, s) { var o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; }
    var pr = gl.createProgram();
    gl.attachShader(pr, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(pr); gl.useProgram(pr);
    var A = { P: gl.getAttribLocation(pr, 'aP'), N: gl.getAttribLocation(pr, 'aN'), U: gl.getAttribLocation(pr, 'aU'), F: gl.getAttribLocation(pr, 'aF') };
    var U = {}; ['uPr', 'uMo', 'c0', 'c1', 'c2', 'c3', 'uSt', 'uSheen', 'uEye', 'uCen', 'uSc'].forEach(function (n) { U[n] = gl.getUniformLocation(pr, n); });
    var hex = function (h) { return [parseInt(h.substr(1, 2), 16) / 255, parseInt(h.substr(3, 2), 16) / 255, parseInt(h.substr(5, 2), 16) / 255]; };
    var PAL = { navy: { c: ['#22377a', '#142560', '#0B1A4A', '#071135'].map(hex), st: [.35, .7] }, blue: { c: ['#4d95ff', '#1f74ff', '#0A64F5', '#0750C8'].map(hex), st: [.35, .75] } };
    // No topo escuro, as peças azul-marinho viram brancas (versão negativa do logo); no conteúdo claro, voltam ao marinho
    var BRANCO = { c: ['#ffffff', '#f3f6fc', '#dfe7f5', '#aebcd6'].map(hex), st: [.35, .7] };
    function escuro() { var h = (document.getElementById('inicio') || {}).offsetHeight || window.innerHeight; var y = window.scrollY || 0; return Math.max(0, Math.min(1, 1 - (y - h * .35) / (h * .4))); }
    function mixPal(a, b, k) { return { c: a.c.map(function (c, i) { return [c[0] + (b.c[i][0] - c[0]) * k, c[1] + (b.c[i][1] - c[1]) * k, c[2] + (b.c[i][2] - c[2]) * k]; }), st: a.st }; }
    gl.enable(gl.DEPTH_TEST); gl.clearColor(0, 0, 0, 0);

    // matrizes (coluna principal)
    function mul(a, b) { var o = new Float32Array(16); for (var c = 0; c < 4; c++) for (var r = 0; r < 4; r++) { var s = 0; for (var k = 0; k < 4; k++) s += a[k * 4 + r] * b[c * 4 + k]; o[c * 4 + r] = s; } return o; }
    function T(x, y, z) { return new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1]); }
    function S(s) { return new Float32Array([s, 0, 0, 0, 0, s, 0, 0, 0, 0, s, 0, 0, 0, 0, 1]); }
    function RX(a) { var c = Math.cos(a), s = Math.sin(a); return new Float32Array([1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, 0, 0, 0, 1]); }
    function RY(a) { var c = Math.cos(a), s = Math.sin(a); return new Float32Array([c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, 0, 0, 0, 1]); }
    function RZ(a) { var c = Math.cos(a), s = Math.sin(a); return new Float32Array([c, s, 0, 0, -s, c, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]); }
    var FOV = 30 * Math.PI / 180, CAMZ = 12, W = 1, H = 1, dpr = 1, PROJ;
    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, isMobile() ? 1.5 : 2);
      W = window.innerWidth; H = window.innerHeight;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      gl.viewport(0, 0, cv.width, cv.height);
      var f = 1 / Math.tan(FOV / 2), asp = W / H, n = 1, fa = 40;
      var P = new Float32Array([f / asp, 0, 0, 0, 0, f, 0, 0, 0, 0, (fa + n) / (n - fa), -1, 0, 0, 2 * fa * n / (n - fa), 0]);
      PROJ = mul(P, T(0, 0, -CAMZ));
    }
    resize();
    // estado: [cx,cy,size(px), rx,ry,rz, sheen, (dx,dy,dz,rx,ry,rz)*4]
    function render(st) {
      var upp = 2 * CAMZ * Math.tan(FOV / 2) / H; // unidades de mundo por pixel
      var gx = (st[0] - W / 2) * upp, gy = -(st[1] - H / 2) * upp, gs = st[2] * upp;
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      if (gs <= 0.0001) return;
      var G = mul(mul(mul(mul(T(gx, gy, 0), RY(st[4])), RX(st[3])), RZ(st[5])), S(gs));
      gl.uniformMatrix4fv(U.uPr, false, PROJ);
      gl.uniform3f(U.uEye, 0, 0, CAMZ);
      gl.uniform2f(U.uCen, gx, gy); gl.uniform1f(U.uSc, gs * ICON_W);
      gl.uniform1f(U.uSheen, st[6]);
      var kEsc = escuro();
      meshes.forEach(function (m, i) {
        var o = 7 + i * 6;
        var M = mul(mul(mul(mul(G, T(m.cen[0] + st[o], m.cen[1] + st[o + 1], st[o + 2])), RY(st[o + 4])), RX(st[o + 3])), RZ(st[o + 5]));
        gl.uniformMatrix4fv(U.uMo, false, M);
        var p = m.c === 'navy' ? mixPal(PAL.navy, BRANCO, kEsc) : PAL[m.c]; gl.uniform3fv(U.c0, p.c[0]); gl.uniform3fv(U.c1, p.c[1]); gl.uniform3fv(U.c2, p.c[2]); gl.uniform3fv(U.c3, p.c[3]); gl.uniform3f(U.uSt, p.st[0], p.st[1], 0);
        gl.bindBuffer(gl.ARRAY_BUFFER, m.buf);
        gl.enableVertexAttribArray(A.P); gl.vertexAttribPointer(A.P, 3, gl.FLOAT, false, 36, 0);
        gl.enableVertexAttribArray(A.N); gl.vertexAttribPointer(A.N, 3, gl.FLOAT, false, 36, 12);
        gl.enableVertexAttribArray(A.U); gl.vertexAttribPointer(A.U, 2, gl.FLOAT, false, 36, 24);
        gl.enableVertexAttribArray(A.F); gl.vertexAttribPointer(A.F, 1, gl.FLOAT, false, 36, 32);
        gl.drawArrays(gl.TRIANGLES, 0, m.count);
      });
    }
    return { render: render, resize: resize, cen: meshes.map(function (m) { return m.cen; }), canvas: cv };
  })();

  /* =======================================================================
     CENAS: pose do ícone por seção, guiada pela rolagem
     ======================================================================= */
  var N = 31, cur = new Float32Array(N), tgt = new Float32Array(N);
  var CEN = gl3d ? gl3d.cen : [[0, 0], [0, 0], [0, 0], [0, 0]];
  var TAU = Math.PI * 2;
  function blankPieces() { return [[0, 0, 0, 0, 0, 0], [0, 0, 0, 0, 0, 0], [0, 0, 0, 0, 0, 0], [0, 0, 0, 0, 0, 0]]; }
  function place(k, X, Y, Z) { return [X - CEN[k][0], Y - CEN[k][1], Z || 0]; }
  function radial(k, amt, z) { var c = CEN[k], l = Math.hypot(c[0], c[1]) || 1; return [c[0] / l * amt, c[1] / l * amt, z]; }

  // 10 arranjos para os 10 serviços
  var SVC_POSES = [
    function () { return { r: [.28, .62, 0], p: [[0, 0, .05, 0, 0, 0], [0, 0, .12, 0, 0, 0], [0, 0, .05, 0, 0, 0], [0, 0, .12, 0, 0, 0]] }; },
    function () { return { r: [.42, .95, 0], p: [0, 1, 2, 3].map(function (k) { return [0, 0, (k - 1.5) * .42, 0, 0, 0]; }) }; },
    function () { return { r: [.1, -.35, 0], s: .8, p: [0, 1, 2, 3].map(function (k) { var q = place(k, 0, (1.5 - k) * .5); return [q[0], q[1], 0, 0, 0, 0]; }) }; },
    function () { return { r: [.2, -.5, .05], p: [0, 1, 2, 3].map(function (k) { var q = radial(k, .42, (k % 2 ? .3 : -.2)); return [q[0], q[1], q[2], .3 * (k - 1.5), .25, (k % 2 ? -.25 : .25)]; }) }; },
    function () { return { r: [.35, .2, -.1], s: .62, p: [0, 1, 2, 3].map(function (k) { var q = place(k, (k - 1.5) * 1.45, 0); return [q[0], q[1], 0, 0, 0, 0]; }) }; },
    function () { return { r: [.18, .45, 0], p: [[-.05, .04, 0, 0, 0, 0], [-.05, 0, 0, 0, 0, 0], [-.05, -.04, 0, 0, 0, 0], [.35, .3, .45, -.4, -.6, .35]] }; },
    function () { return { r: [.2, .1, 0], s: .85, p: [0, 1, 2, 3].map(function (k) { var q = place(k, (k - 1.5) * .55, 0, (k - 1.5) * .1); return [q[0], q[1], q[2], 0, 1.15, 0]; }) }; },
    function () { return { r: [.25, -.3, 0], s: .7, p: [0, 1, 2, 3].map(function (k) { var q = place(k, (k % 2 ? .95 : -.95), (k < 2 ? .5 : -.5)); return [q[0], q[1], 0, 0, 0, 0]; }) }; },
    function () { return { r: [.62, -.62, 0], p: [0, 1, 2, 3].map(function (k) { return [(k - 1.5) * .12, (1.5 - k) * .12, (k - 1.5) * .3, 0, 0, 0]; }) }; },
    function () { return { r: [.05, -.12, 0], p: blankPieces() }; }
  ];

  var state = { scene: 'hero', p: 0, svc: 0, mx: 0, my: 0, bump: 0 };
  function pose(scene, p, t) {
    var r = [0, 0, 0], s = 1, pcs = blankPieces(), fitW = ICON_W, op = 1, i;
    var sway = reduce ? 0 : 1;
    switch (scene) {
      case 'hero':
        r = [.12 + Math.sin(t * .5) * .04 * sway, -.38 + Math.sin(t * .33) * .14 * sway, 0];
        for (i = 0; i < 4; i++) pcs[i][2] = Math.sin(t * 1.1 + i * 1.7) * .025 * sway + p * (i - 1.5) * .3;
        break;
      case 'problemas': {
        var ex = sstep(0, .45, p) * .8 + .25;
        r = [.3, -.6 + p * 1.1, 0]; s = .9;
        for (i = 0; i < 4; i++) { var q = radial(i, .38 * ex, (i - 1.5) * .28 * ex); pcs[i] = [q[0], q[1], q[2], (i % 2 ? .25 : -.2) * ex, (i - 1.5) * .25 * ex, (i % 2 ? -.18 : .18) * ex]; }
        break; }
      case 'servicos': {
        var P = SVC_POSES[state.svc % 10](); r = P.r.slice(); s = P.s || 1; pcs = P.p;
        r[1] += Math.sin(t * .4) * .08 * sway;
        break; }
      case 'setores':
        r = [.18, -.3 + p * TAU, 0];
        for (i = 0; i < 4; i++) pcs[i][2] = Math.sin(p * Math.PI) * (i - 1.5) * .18;
        break;
      case 'processo': {
        fitW = 6.8; var seq = [2, 1, 0, 3], res = sstep(.78, .95, p);
        r = [.08 * (1 - res), -.1 * (1 - res), 0];
        for (var j = 0; j < 4; j++) {
          var k = seq[j], a = clamp(p * 5 - j, 0, 1), on = sstep(0, 1, a);
          var q2 = place(k, (j - 1.5) * 1.62, 0, 0);
          var lift = Math.sin(on * Math.PI) * .35;
          pcs[k] = [q2[0] * (1 - res), q2[1] * (1 - res) + lift * (1 - res), lift, on * TAU * (1 - res), 0, 0];
        }
        s = .82 + res * .45;
        break; }
      case 'ferramentas':
        r = [.22, -.75 + p * .7, .04]; s = 1.25 + sstep(0, .6, p) * .35;
        for (i = 0; i < 4; i++) pcs[i][2] = (i - 1.5) * .08;
        break;
      case 'responsavel':
        r = [.1, .42 - p * .7, 0];
        for (i = 0; i < 4; i++) pcs[i][2] = i * .05;
        break;
      case 'cta': {
        var asm = 1 - sstep(0, .5, p);
        r = [.15 + asm * .3, -.25 + asm * 1.3 + Math.sin(t * .4) * .06 * sway, 0];
        for (i = 0; i < 4; i++) { var q3 = radial(i, .7 * asm, (i - 1.5) * .5 * asm); pcs[i] = [q3[0], q3[1], q3[2], asm * (i - 1.5) * .5, 0, asm * (i % 2 ? .4 : -.4)]; }
        break; }
      case 'carrinho':
        r = [.15, -.3 + Math.sin(t * .6) * .18 * sway, 0];
        for (i = 0; i < 4; i++) pcs[i][2] = state.bump * (i - 1.5) * .35;
        break;
      case 'rodape':
      case 'vitrine':
      case 'cena':
        op = 0; break;
    }
    r[1] += state.mx * .18 * sway; r[0] += state.my * .1 * sway;
    return { r: r, s: s, pcs: pcs, fitW: fitW, op: op };
  }

  var scenes = $$('[data-scene]'), navLinks = $$('.menu a'), svcCards = $$('.svc');
  var legCount = $('[data-svc-count]'), legName = $('[data-svc-name]'), steps = $$('.etapa');
  var progBar = $('.topo__progresso');
  var activeId = '';

  function readScroll() {
    var vh = window.innerHeight, mark = vh * .55, act = scenes[0];
    for (var i = 0; i < scenes.length; i++) if (scenes[i].getBoundingClientRect().top <= mark) act = scenes[i];
    var r = act.getBoundingClientRect(), sc = act.getAttribute('data-scene'), p;
    if (sc === 'processo' && !isMobile()) p = clamp(-r.top / Math.max(1, r.height - vh), 0, 1);
    else if (sc === 'hero') p = clamp(-r.top / r.height, 0, 1);
    else p = clamp((mark - r.top) / Math.max(1, r.height), 0, 1);
    state.scene = sc; state.p = p; state.el = act;
    // serviço ativo
    if (sc === 'servicos') {
      var best = 0, bd = 1e9;
      svcCards.forEach(function (c, k) { var b = c.getBoundingClientRect(), d = Math.abs(b.top + b.height / 2 - vh / 2); if (d < bd) { bd = d; best = k; } });
      if (best !== state.svc || !svcCards[best].classList.contains('is-active')) {
        state.svc = best;
        svcCards.forEach(function (c, k) { c.classList.toggle('is-active', k === best); });
        if (legCount) legCount.textContent = (best < 9 ? '0' : '') + (best + 1);
        if (legName) legName.textContent = TX.servicos.linhas[best].nome;
      }
    }
    if (sc === 'processo' || isMobile()) {
      var pp = sc === 'processo' ? p : 0;
      steps.forEach(function (s, k) { var f = clamp(pp * 5.2 - k, 0, 1); s.style.setProperty('--f', f.toFixed(3)); s.classList.toggle('is-on', isMobile() || pp * 5.2 >= k); });
    }
    // menu / topo
    var id = act.id || '';
    if (id !== activeId) { activeId = id; navLinks.forEach(function (a) { a.setAttribute('aria-current', a.getAttribute('href') === '#' + id ? 'true' : 'false'); }); }
    topo.classList.toggle('is-solid', window.scrollY > 8);
    var max = doc.documentElement.scrollHeight - vh;
    progBar.style.setProperty('--p', max > 0 ? (window.scrollY / max).toFixed(4) : 0);
  }

  function computeTarget(t) {
    var sc = state.scene, P = pose(sc, state.p, t), W = window.innerWidth, H = window.innerHeight;
    var box = state.el && state.el.querySelector('.stage__box'), rect = null, op = P.op, mob = isMobile();
    if (box && box.offsetParent !== null) { rect = box.getBoundingClientRect(); if (reduce) rect = { left: rect.left, top: rect.top + window.scrollY, width: rect.width, height: rect.height }; }
    var cx, cy, size;
    if (rect && rect.width > 0) {
      cx = rect.left + rect.width / 2; cy = rect.top + rect.height / 2;
      size = Math.min(rect.width / P.fitW, rect.height) * (sc === 'carrinho' ? .74 : .86);
    } else {
      // celular: marca d'água animada atrás do conteúdo
      cx = W * .5; cy = H * .56; size = Math.min(W / ICON_W, H * .3) * .95; op = sc === 'rodape' ? 0 : .08;
    }
    if (mob && rect && sc !== 'hero' && sc !== 'carrinho') op = .08;
    tgt[0] = cx; tgt[1] = cy; tgt[2] = size * P.s;
    tgt[3] = P.r[0]; tgt[4] = P.r[1]; tgt[5] = P.r[2];
    tgt[6] = reduce ? .35 : ((t * .12) % 1.8) - .4;
    for (var i = 0; i < 4; i++) for (var j = 0; j < 6; j++) tgt[7 + i * 6 + j] = P.pcs[i][j];
    return op;
  }

  var last = 0, curOp = -1, first = true;
  function frame(now) {
    var t = now / 1000, dt = Math.min(.05, last ? t - last : .016); last = t;
    state.bump *= Math.exp(-dt * 3);
    readScroll();
    net.draw();
    if (gl3d) {
      var op = computeTarget(t);
      if (first) { // entrada: peças afastadas que se remontam
        cur.set(tgt);
        for (var i = 0; i < 4; i++) { var q = radial(i, .9, (i - 1.5) * .9); cur[7 + i * 6] = q[0]; cur[8 + i * 6] = q[1]; cur[9 + i * 6] = q[2]; cur[10 + i * 6] = (i - 1.5) * 1.2; cur[12 + i * 6] = (i % 2 ? 1 : -1) * .8; }
        cur[4] = -1.6; first = false;
      }
      var kPos = 1 - Math.exp(-dt * 9), kPose = 1 - Math.exp(-dt * 4.2);
      for (var n = 0; n < N; n++) { var k = n < 3 ? kPos : kPose; if (n === 6) k = 1; cur[n] += (tgt[n] - cur[n]) * k; }
      if (op !== curOp) { gl3d.canvas.style.opacity = op; curOp = op; }
      gl3d.render(cur);
    }
    if (!reduce) requestAnimationFrame(frame);
  }
  function staticRender() { last = 0; first = false; readScroll(); state.scene = 'hero'; state.el = scenes[0]; net.draw(); if (gl3d) { computeTarget(0); cur.set(tgt); gl3d.render(cur); } }

  window.addEventListener('pointermove', function (e) { state.mx = (e.clientX / window.innerWidth - .5); state.my = (e.clientY / window.innerHeight - .5); }, { passive: true });
  window.addEventListener('resize', function () { net.init(); if (gl3d) gl3d.resize(); if (reduce) staticRender(); });
  if (reduce) { staticRender(); window.addEventListener('scroll', readScroll, { passive: true }); }
  else requestAnimationFrame(frame);

  /* =======================================================================
     CARRINHO DE ORÇAMENTO
     ======================================================================= */
  var STORE = 'bravalle-orcamento-v1';
  var SVC = {}; TX.servicos.linhas.forEach(function (s, i) { SVC[s.id] = { nome: s.nome, i: i }; });
  var cart = { itens: [], dados: {}, passo: 0 };
  try { var sv = JSON.parse(localStorage.getItem(STORE) || 'null'); if (sv && Array.isArray(sv.itens)) { cart.itens = sv.itens.filter(function (x) { return SVC[x.id]; }); cart.dados = sv.dados || {}; cart.passo = clamp(sv.passo | 0, 0, 3); } } catch (e) { /* armazenamento indisponível */ }
  function save() { try { localStorage.setItem(STORE, JSON.stringify(cart)); } catch (e) { /* só conveniência */ } }

  var elCart = $('[data-cart]'), panels = $$('[data-panel]', elCart), stepLis = $$('[data-cstep]', elCart);
  var form = $('form[data-panel="2"]', elCart), toastEl = $('[data-toast]'), toastT;
  var MOD = {}; K.modalidade.opcoes.forEach(function (o) { MOD[o.id] = o; });
  var touched = false, okData = null;

  function toast(msg) { toastEl.textContent = msg; toastEl.classList.add('is-on'); clearTimeout(toastT); toastT = setTimeout(function () { toastEl.classList.remove('is-on'); }, 2400); }
  function countTxt(n) { return n === 0 ? K.contador.zero : n === 1 ? K.contador.um : fill(K.contador.varios, { N: n }); }
  function mesesTxt(n) { return n + ' ' + (Number(n) === 1 ? K.modalidade.meses_sufixo.um : K.modalidade.meses_sufixo.varios); }
  function has(id) { return cart.itens.some(function (x) { return x.id === id; }); }

  function add(id) { if (!has(id)) { cart.itens.push({ id: id, modalidade: '', meses: '' }); state.bump = 1; toast(TX.servicos.botao_adicionado.replace(' ✓', '') + ': ' + SVC[id].nome); var b = $('.btn--cart'); b.classList.remove('bump'); void b.offsetWidth; b.classList.add('bump'); } if (okData) { okData = null; cart.passo = 0; } save(); render(); }
  function remove(id) { cart.itens = cart.itens.filter(function (x) { return x.id !== id; }); if (!cart.itens.length) cart.passo = 0; save(); render(); }

  $$('[data-add]').forEach(function (b) {
    b.addEventListener('click', function () { var id = b.getAttribute('data-add'); if (has(id)) remove(id); else add(id); });
  });

  function renderItens() {
    $('[data-itens]', elCart).innerHTML = cart.itens.map(function (x) {
      var s = SVC[x.id];
      return '<li><span><span class="n">' + (s.i < 9 ? '0' : '') + (s.i + 1) + '</span>' + esc(s.nome) + '</span><button type="button" class="link link--muted" data-rm="' + x.id + '" aria-label="' + esc(fill(K.servicos.remover_aria, { SERVICO: s.nome })) + '">' + esc(K.servicos.remover) + '</button></li>';
    }).join('');
  }
  function renderMods() {
    var box = $('[data-modalidades]', elCart);
    box.innerHTML = cart.itens.map(function (x, n) {
      var s = SVC[x.id];
      var ops = K.modalidade.opcoes.map(function (o) {
        return '<label class="op"><input type="radio" name="mod-' + n + '" value="' + o.id + '"' + (x.modalidade === o.id ? ' checked' : '') + ' data-mod="' + n + '"><strong>' + esc(o.rotulo) + '</strong><span>' + esc(o.descricao) + '</span></label>';
      }).join('');
      var meses = x.modalidade === 'contrato' ? '<div class="meses"><label for="m-' + n + '">' + esc(K.modalidade.meses_rotulo) + '</label><input id="m-' + n + '" type="number" inputmode="numeric" min="1" max="60" step="1" placeholder="' + esc(K.modalidade.meses_placeholder) + '" value="' + esc(x.meses) + '" data-meses="' + n + '" aria-describedby="mh-' + n + ' me-' + n + '"><p class="ajuda" id="mh-' + n + '">' + esc(K.modalidade.meses_ajuda) + '</p></div>' : '';
      return '<fieldset class="mod" data-modbox="' + n + '"><legend>' + esc(s.nome) + '</legend><div class="mod__ops" role="radiogroup">' + ops + '</div>' + meses + '<p class="field__erro" id="me-' + n + '" role="alert"></p></fieldset>';
    }).join('');
  }
  function dl(rows) { return '<dl>' + rows.map(function (r) { return '<dt>' + esc(r[0]) + '</dt><dd>' + esc(r[1]) + '</dd>'; }).join('') + '</dl>'; }
  function dadosRows() {
    var d = cart.dados, cp = K.campos, ni = TX.emails.interno.nao_informado;
    return [[cp.nome.rotulo, d.nome], [cp.email.rotulo, d.email], [cp.empresa.rotulo, d.empresa], [cp.setor.rotulo, d.setor], [cp.whatsapp.rotulo, d.whatsapp || ni], [cp.cidade_uf.rotulo, d.cidade_uf || ni], [cp.prazo.rotulo, d.prazo || ni], [cp.descricao.rotulo, d.descricao]];
  }
  function modTxt(x) { return MOD[x.modalidade] ? MOD[x.modalidade].rotulo + (x.modalidade === 'contrato' ? ' · ' + mesesTxt(x.meses) : '') : ''; }
  function renderRev() {
    var R = K.revisao, ed = function (p) { return '<button type="button" class="link" data-goto="' + p + '">' + esc(K.botoes.editar) + '</button>'; };
    $('[data-revisao]', elCart).innerHTML = '<div class="rev">' +
      '<div class="rev__bloco"><h4>' + esc(R.rotulo_servicos) + '</h4>' + ed(0) + '<ul>' + cart.itens.map(function (x) { return '<li>' + esc(SVC[x.id].nome) + '</li>'; }).join('') + '</ul></div>' +
      '<div class="rev__bloco"><h4>' + esc(R.rotulo_modalidade) + '</h4>' + ed(1) + '<ul>' + cart.itens.map(function (x) { return '<li>' + esc(SVC[x.id].nome) + '<span>' + esc(modTxt(x)) + '</span></li>'; }).join('') + '</ul></div>' +
      '<div class="rev__bloco"><h4>' + esc(R.rotulo_dados) + '</h4>' + ed(2) + dl(dadosRows()) + '</div></div>';
  }
  function fillForm() { $$('input,select,textarea', form).forEach(function (f) { if (cart.dados[f.name] != null) f.value = cart.dados[f.name]; }); }

  function render() {
    var n = cart.itens.length;
    $$('[data-cart-label]').forEach(function (el) { el.textContent = fill(K.botoes.abrir, { N: n }); });
    $$('[data-cart-n]').forEach(function (el) { el.textContent = n; });
    $('.btn--cart').setAttribute('aria-label', fill(K.botoes.abrir, { N: n }));
    $('.btn--cart').classList.toggle('has-items', n > 0);
    var cc = $('[data-cart-count]'); cc.textContent = countTxt(n); cc.classList.toggle('has-items', n > 0);
    $$('[data-add]').forEach(function (b) {
      var on = has(b.getAttribute('data-add'));
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
      $('.btn__txt', b).textContent = on ? TX.servicos.botao_adicionado : TX.servicos.botao_adicionar;
      b.closest('.svc').classList.toggle('in-cart', on);
    });
    var show = okData ? 'ok' : (n === 0 ? 'vazio' : String(cart.passo));
    panels.forEach(function (p) { p.hidden = p.getAttribute('data-panel') !== show; });
    stepLis.forEach(function (li, i) { li.classList.toggle('is-current', !okData && n > 0 && i === cart.passo); li.classList.toggle('is-done', okData ? true : n > 0 && i < cart.passo); if (i === cart.passo && !okData) li.setAttribute('aria-current', 'step'); else li.removeAttribute('aria-current'); });
    $('.cart__etapas', elCart).hidden = !!okData;
    if (show === '0') renderItens();
    if (show === '1') renderMods();
    if (show === '2') fillForm();
    if (show === '3') renderRev();
  }

  function go(p, focus) {
    cart.passo = p; save(); render();
    if (focus !== false) {
      var pn = $('[data-panel="' + p + '"]', elCart), h = pn && $('h3', pn);
      if (h) { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); }
      var top = elCart.getBoundingClientRect().top;
      if (top < 80 || top > window.innerHeight * .6) window.scrollTo({ top: window.scrollY + top - 100, behavior: reduce ? 'auto' : 'smooth' });
    }
  }

  // validações
  function setErr(id, msg) {
    var f = $('[data-field="' + id + '"]', form), e = $('#e-' + id);
    if (e) e.textContent = msg || '';
    if (f) f.classList.toggle('is-invalid', !!msg);
    var inp = $('#f-' + id); if (inp) inp.setAttribute('aria-invalid', msg ? 'true' : 'false');
  }
  function validaCampo(id) {
    var v = (cart.dados[id] || '').trim(), E = K.erros, m = '';
    if (id === 'nome') m = !v ? E.obrigatorio : (v.split(/\s+/).filter(function (w) { return w.length > 1; }).length < 2 ? E.nome_curto : '');
    if (id === 'email') m = !v ? E.obrigatorio : (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? E.email_invalido : '');
    if (id === 'empresa') m = !v ? E.obrigatorio : '';
    if (id === 'setor') m = !v ? E.setor_vazio : '';
    if (id === 'descricao') m = !v ? E.obrigatorio : (v.length < 20 ? E.descricao_curta : '');
    if (id === 'whatsapp' && v) { var d = v.replace(/\D/g, ''); m = (d.length < 10 || d.length > 11) ? E.whatsapp_invalido : ''; }
    setErr(id, m); return !m;
  }
  var CAMPOS = ['nome', 'email', 'empresa', 'setor', 'whatsapp', 'cidade_uf', 'prazo', 'descricao'];
  function validaForm() { var first = null; CAMPOS.forEach(function (id) { if (!validaCampo(id) && !first) first = id; }); if (first) $('#f-' + first).focus(); return !first; }
  function validaMods() {
    var ok = true, first = null;
    cart.itens.forEach(function (x, n) {
      var m = '';
      if (!MOD[x.modalidade]) m = fill(K.erros.sem_modalidade, { SERVICO: SVC[x.id].nome });
      else if (x.modalidade === 'contrato') { var v = String(x.meses).trim(); if (!/^\d+$/.test(v) || +v < 1 || +v > 60) m = K.erros.meses_invalido; }
      var e = $('#me-' + n); if (e) e.textContent = m;
      var mi = $('#m-' + n); if (mi) mi.classList.toggle('is-invalid', !!m && x.modalidade === 'contrato');
      if (m) { ok = false; if (first == null) first = n; }
    });
    if (first != null) { var el = $('#m-' + first) && cart.itens[first].modalidade === 'contrato' ? $('#m-' + first) : $('[data-modbox="' + first + '"] input'); if (el) el.focus(); }
    return ok;
  }

  function maskTel(v) {
    var d = v.replace(/\D/g, '').slice(0, 11);
    if (d.length <= 2) return d.length ? '(' + d : '';
    if (d.length <= 6) return '(' + d.slice(0, 2) + ') ' + d.slice(2);
    if (d.length <= 10) return '(' + d.slice(0, 2) + ') ' + d.slice(2, 6) + '-' + d.slice(6);
    return '(' + d.slice(0, 2) + ') ' + d.slice(2, 7) + '-' + d.slice(7);
  }
  form.addEventListener('input', function (e) {
    var f = e.target; if (!f.name) return;
    if (f.name === 'whatsapp') f.value = maskTel(f.value);
    cart.dados[f.name] = f.value; save();
    if (touched || f.closest('.is-invalid')) validaCampo(f.name);
  });
  form.addEventListener('change', function (e) { var f = e.target; if (f.name) { cart.dados[f.name] = f.value; save(); if (touched) validaCampo(f.name); } });
  form.addEventListener('focusout', function (e) { var f = e.target; if (f.name && f.value) validaCampo(f.name); });
  form.addEventListener('submit', function (e) { e.preventDefault(); touched = true; if (validaForm()) go(3); });

  elCart.addEventListener('change', function (e) {
    var t = e.target;
    if (t.hasAttribute('data-mod')) { var n = +t.getAttribute('data-mod'); cart.itens[n].modalidade = t.value; save(); renderMods(); var mi = $('#m-' + n); if (mi) mi.focus(); else { var r = $('[data-modbox="' + n + '"] input[value="' + t.value + '"]'); if (r) r.focus(); } }
  });
  elCart.addEventListener('input', function (e) {
    var t = e.target;
    if (t.hasAttribute('data-meses')) { var n = +t.getAttribute('data-meses'); cart.itens[n].meses = t.value; save(); }
  });
  elCart.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    if (b.hasAttribute('data-rm')) { remove(b.getAttribute('data-rm')); var nx = $('[data-rm]', elCart) || $('[data-panel="vazio"] .btn'); if (nx) nx.focus(); }
    else if (b.hasAttribute('data-next') && b.type !== 'submit') {
      if (cart.passo === 0) { var er = $('[data-erro="servicos"]'); er.textContent = cart.itens.length ? '' : K.erros.sem_servico; if (cart.itens.length) go(1); }
      else if (cart.passo === 1) { if (validaMods()) go(2); }
    }
    else if (b.hasAttribute('data-prev')) go(Math.max(0, cart.passo - 1));
    else if (b.hasAttribute('data-goto')) go(+b.getAttribute('data-goto'));
    else if (b.hasAttribute('data-limpar')) { b.hidden = true; $('.limpar__conf', elCart).hidden = false; $('[data-limpar-nao]', elCart).focus(); }
    else if (b.hasAttribute('data-limpar-nao')) { $('.limpar__conf', elCart).hidden = true; var l = $('[data-limpar]', elCart); l.hidden = false; l.focus(); }
    else if (b.hasAttribute('data-limpar-sim')) { cart.itens = []; cart.passo = 0; save(); $('.limpar__conf', elCart).hidden = true; $('[data-limpar]', elCart).hidden = false; render(); }
    else if (b.hasAttribute('data-enviar')) enviar(b);
    else if (b.hasAttribute('data-copiar')) copiar();
    else if (b.hasAttribute('data-fechar')) { okData = null; cart.passo = 0; render(); $('#inicio').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' }); }
  });

  /* ---------------------------------------------------------- envio */
  function numeroPedido() {
    var ano = new Date().getFullYear(), key = 'bravalle-pedidos-' + ano, n = 0;
    try { n = (parseInt(localStorage.getItem(key), 10) || 0) + 1; localStorage.setItem(key, String(n)); } catch (e) { n = Math.floor(Math.random() * 900) + 100; }
    return 'BRV-' + ano + '-' + String(n).padStart(3, '0');
  }
  function dataHora(d) { var p = function (x) { return String(x).padStart(2, '0'); }; return p(d.getDate()) + '/' + p(d.getMonth() + 1) + '/' + d.getFullYear() + ' ' + p(d.getHours()) + ':' + p(d.getMinutes()); }
  function textoPedido(num, dh) {
    var d = cart.dados, R = TX.emails.interno.rotulos_cliente, ni = TX.emails.interno.nao_informado;
    var l = [K.titulo + ' nº ' + num, dh, ''];
    l.push(TX.emails.interno.tabela_titulo + ':');
    cart.itens.forEach(function (x) { l.push('• ' + SVC[x.id].nome + ' – ' + modTxt(x)); });
    l.push('');
    [['nome', d.nome], ['email', d.email], ['empresa', d.empresa], ['setor', d.setor], ['whatsapp', d.whatsapp || ni], ['cidade_uf', d.cidade_uf || ni], ['prazo', d.prazo || ni]].forEach(function (r) { l.push(R[r[0]] + ': ' + r[1]); });
    l.push('', R.descricao + ':', d.descricao);
    return l.join('\n');
  }
  function params(num, dh) {
    var d = cart.dados, ni = TX.emails.interno.nao_informado, nsa = TX.emails.interno.meses_nao_se_aplica;
    var td = 'style="padding:10px 12px;border-bottom:1px solid #D9E0EA;font-family:Arial,Helvetica,sans-serif;font-size:14px;color:#0B1A4A;"';
    var rowsI = cart.itens.map(function (x) {
      return '<tr><td ' + td + '><strong>' + esc(SVC[x.id].nome) + '</strong></td><td ' + td + '>' + esc(MOD[x.modalidade].rotulo) + '</td><td ' + td + ' align="center">' + (x.modalidade === 'contrato' ? esc(x.meses) : nsa) + '</td><td ' + td + '>&nbsp;</td><td ' + td + '>&nbsp;</td><td ' + td + '>&nbsp;</td></tr>';
    }).join('');
    var rowsC = cart.itens.map(function (x) {
      return '<tr><td ' + td + '><strong>' + esc(SVC[x.id].nome) + '</strong></td><td ' + td + '>' + esc(MOD[x.modalidade].rotulo) + '</td><td ' + td + ' align="center">' + (x.modalidade === 'contrato' ? esc(x.meses) : nsa) + '</td></tr>';
    }).join('');
    var base = location.href.replace(/[#?].*$/, '').replace(/[^/]*$/, '');
    return {
      numero: num, data_hora: dh, nome: d.nome, email: d.email, empresa: d.empresa, setor: d.setor,
      whatsapp: d.whatsapp || ni, cidade_uf: d.cidade_uf || ni, prazo: d.prazo || ni, descricao: d.descricao,
      servicos_html: rowsI, servicos_cliente_html: rowsC, servicos_texto: cart.itens.map(function (x) { return SVC[x.id].nome + ' – ' + modTxt(x); }).join('\n'),
      qtd_servicos: String(cart.itens.length), reply_to: d.email, to_email: d.email,
      assunto_interno: fill(TX.emails.interno.assunto, { NUMERO: num, EMPRESA: d.empresa }),
      assunto_cliente: fill(TX.emails.cliente.assunto, { NUMERO: num }),
      responder_url: 'mailto:' + encodeURIComponent(d.email) + '?subject=' + encodeURIComponent('Re: ' + fill(TX.emails.interno.assunto, { NUMERO: num, EMPRESA: d.empresa })),
      logo_url: base + 'assets/logo-email.png', site_url: base,
      crea: C.CREA, email_empresa: C.EMAIL, whatsapp_empresa: cfgVals.WHATSAPP
    };
  }
  function emailjs(template, p) {
    var E = CONFIG.EMAILJS, cliente = template === E.TEMPLATE_CLIENTE;
    if (cliente) p = Object.assign({}, p, { r: '1', logo_url: p.logo_url.replace('logo-email.png', 'logo-email-branco.png') });
    return fetch('https://api.emailjs.com/api/v1.0/email/send', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ service_id: cliente ? E.SERVICE_CLIENTE : E.SERVICE_ID, template_id: template, user_id: E.PUBLIC_KEY, template_params: p })
    }).then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r; });
  }
  var configurado = function () { var E = CONFIG.EMAILJS; return !!(E.SERVICE_ID && E.TEMPLATE_INTERNO && E.PUBLIC_KEY); };
  var sbConfigurado = function () { var S = CONFIG.SUPABASE; return !!(S && S.URL && S.KEY); };
  // grava o pedido no banco e devolve o número oficial (BRV-AAAA-NNN)
  function salvarPedido() {
    var S = CONFIG.SUPABASE, d = cart.dados;
    var itens = cart.itens.map(function (x) {
      return { id: x.id, servico: SVC[x.id].nome, modalidade: x.modalidade, modalidade_rotulo: MOD[x.modalidade].rotulo, meses: x.modalidade === 'contrato' ? +x.meses : null };
    });
    var corpo = { p: { nome: d.nome, email: d.email, empresa: d.empresa, setor: d.setor, whatsapp: d.whatsapp || '', cidade_uf: d.cidade_uf || '', prazo: d.prazo || '', descricao: d.descricao, itens: itens } };
    return fetch(S.URL.replace(/\/$/, '') + '/rest/v1/rpc/bv_criar_pedido', {
      method: 'POST', headers: { 'Content-Type': 'application/json', apikey: S.KEY },
      body: JSON.stringify(corpo)
    }).then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
      .then(function (num) { if (typeof num !== 'string' || !/^BRV-\d{4}-\d+$/.test(num)) throw new Error('resposta'); return num; });
  }

  function enviar(btn) {
    var erro = $('[data-erro="envio"]'); erro.textContent = '';
    if (!cart.itens.length) { go(0); return; }
    if (!validaModsSilencioso()) { go(1); validaMods(); return; }
    if (!CAMPOS.every(function (id) { return validaCampo(id); })) { go(2); validaForm(); return; }
    var dh = dataHora(new Date());
    var lbl = btn.innerHTML; btn.classList.add('is-busy'); btn.textContent = K.botoes.enviando; btn.setAttribute('aria-busy', 'true');
    var done = function (enviado) {
      var num = btn._num || numeroPedido(); btn._num = null;
      okData = { numero: num, email: cart.dados.email, enviado: enviado, texto: textoPedido(num, dh) };
      btn.innerHTML = lbl; btn.classList.remove('is-busy'); btn.removeAttribute('aria-busy');
      cart.itens = []; cart.passo = 0; save(); mostrarOk();
    };
    if (!configurado() && !sbConfigurado()) { setTimeout(function () { done(false); }, 500); return; }
    if (!navigator.onLine) { falha(K.erros.sem_conexao); return; }
    var salvo = false;
    // 1) grava no banco (número oficial); 2) envia os e-mails. Basta um dos dois dar certo.
    var etapaBanco = (sbConfigurado() && !btn._salvo)
      ? salvarPedido().then(function (n) { btn._num = n; btn._salvo = true; salvo = true; }).catch(function () { return null; })
      : Promise.resolve(btn._salvo ? (salvo = true) : null);
    etapaBanco.then(function () {
      var num = btn._num || (btn._num = numeroPedido()), p = params(num, dh);
      if (!configurado()) { if (salvo) return true; throw new Error('sem envio'); }
      return emailjs(CONFIG.EMAILJS.TEMPLATE_INTERNO, p)
        .then(function () { return CONFIG.EMAILJS.TEMPLATE_CLIENTE ? emailjs(CONFIG.EMAILJS.TEMPLATE_CLIENTE, p).catch(function () { return null; }) : null; })
        .then(function () { return true; })
        .catch(function (e) { if (salvo) return true; throw e; });
    })
      .then(function () { btn._salvo = false; done(true); })
      .catch(function () { falha(navigator.onLine ? K.erros.envio_falhou : K.erros.sem_conexao); });
    function falha(msg) {
      btn.innerHTML = lbl; btn.classList.remove('is-busy'); btn.removeAttribute('aria-busy');
      erro.innerHTML = esc(msg) + (waDigits ? ' <a class="link" href="' + esc(waLink(textoPedido(btn._num || '', dh))) + '" target="_blank" rel="noopener">' + esc(K.confirmacao.botao_whatsapp) + '</a>' : ' <a class="link" href="mailto:' + esc(C.EMAIL) + '">' + esc(C.EMAIL) + '</a>');
      btn.childNodes[0].textContent = K.botoes.tentar_novamente;
    }
  }
  function validaModsSilencioso() { return cart.itens.every(function (x) { return MOD[x.modalidade] && (x.modalidade !== 'contrato' || (/^\d+$/.test(String(x.meses)) && +x.meses >= 1 && +x.meses <= 60)); }); }

  function mostrarOk() {
    var o = okData, Cf = K.confirmacao, pn = $('[data-panel="ok"]', elCart);
    render();
    if (o.enviado) {
      $('[data-ok-titulo]', pn).textContent = Cf.titulo;
      $('[data-ok-texto]', pn).innerHTML = esc(fill(Cf.texto, { NUMERO: '\u0000', EMAIL_CLIENTE: o.email })).replace('\u0000', '<span class="ok__num">' + esc(o.numero) + '</span>') + ' ' + esc(Cf.copia);
      $('[data-ok-resumo]', pn).textContent = o.texto;
      $('[data-ok-acoes]', pn).innerHTML = (waDigits ? '<a class="btn btn--primary" href="' + esc(waLink()) + '" target="_blank" rel="noopener">' + esc(Cf.botao_whatsapp) + '</a>' : '') + '<button type="button" class="btn btn--line" data-fechar>' + esc(Cf.botao_fechar) + '</button>';
    } else {
      // envio por e-mail ainda não configurado: não afirmamos que o pedido foi recebido
      $('[data-ok-titulo]', pn).textContent = 'Pedido pronto para envio';
      $('[data-ok-texto]', pn).innerHTML = 'Seu pedido nº <span class="ok__num">' + esc(o.numero) + '</span> está montado. Envie pelo WhatsApp ou copie o pedido e mande para o nosso e-mail. Responderemos em até 2 dias úteis.';
      $('[data-ok-resumo]', pn).textContent = o.texto;
      $('[data-ok-acoes]', pn).innerHTML = '<a class="btn btn--primary" href="' + esc(waLink(o.texto)) + '" target="_blank" rel="noopener">' + svgWa() + 'Enviar pelo WhatsApp</a><button type="button" class="btn btn--line" data-copiar>Copiar pedido</button><button type="button" class="link link--muted" data-fechar>' + esc(Cf.botao_fechar) + '</button>';
    }
    pn.focus({ preventScroll: true });
    var top = elCart.getBoundingClientRect().top;
    if (top < 80 || top > window.innerHeight * .5) window.scrollTo({ top: window.scrollY + top - 100, behavior: reduce ? 'auto' : 'smooth' });
  }
  function svgWa() { return '<svg class="ico" viewBox="0 0 20 20" aria-hidden="true"><path d="M4 16l1-3.2A6.6 6.6 0 1 1 7.6 15L4 16z"/><path d="M8 8.2c.3 1.6 1.9 3.3 3.6 3.7l.9-.9 1.3.6-.3 1.3c-2.8.2-6-2.9-5.8-5.8l1.3-.3.6 1.3z"/></svg>'; }
  function copiar() {
    var txt = okData ? okData.texto : '';
    var ok = function () { toast('Pedido copiado'); };
    var fb = function () { var ta = doc.createElement('textarea'); ta.value = txt; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0'; doc.body.appendChild(ta); ta.select(); try { doc.execCommand('copy'); ok(); } catch (e) { /* sem suporte */ } doc.body.removeChild(ta); };
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(txt).then(ok, fb); else fb();
  }

  render();
})();

/* Parallax suave nas faixas de fotos */
(function(){try{
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var imgs=[].slice.call(document.querySelectorAll('.faixa__img'));if(!imgs.length)return;
  var tick=false;function upd(){tick=false;var vh=innerHeight;imgs.forEach(function(im){var r=im.parentNode.getBoundingClientRect();if(r.bottom<0||r.top>vh)return;var p=(r.top+r.height/2-vh/2)/vh;im.style.transform='scale(1.12) translateY('+(p*-40).toFixed(1)+'px)';});}
  addEventListener('scroll',function(){if(!tick){tick=true;requestAnimationFrame(upd);}},{passive:true});upd();
}catch(e){}})();

/* altura do fundo escuro = altura da abertura */
(function(){function f(){var h=document.getElementById('inicio');if(h)document.body.style.setProperty('--hero-h',h.offsetHeight+'px');}addEventListener('resize',f);addEventListener('load',f);f();})();

/* Janelas institucionais (rodapé) */
(function(){try{
  function abrir(id){var d=document.getElementById(id);if(!d)return;if(d.showModal){if(!d.open)d.showModal();}else d.setAttribute('open','');}
  document.addEventListener('click',function(e){var a=e.target.closest('[data-dlg]');if(a){e.preventDefault();abrir(a.getAttribute('data-dlg'));try{history.replaceState(null,'','#'+a.getAttribute('href').slice(1));}catch(_){}}
    var x=e.target.closest('[data-dlg-close]');if(x){var d=x.closest('dialog');d&&d.close();}
    if(e.target.tagName==='DIALOG'){e.target.close();}});
  document.querySelectorAll('dialog.dlg').forEach(function(d){d.addEventListener('close',function(){try{if(location.hash)history.replaceState(null,'',location.pathname+location.search);}catch(_){}})});
  var mapa={'#valores':'dlg-valores','#privacidade':'dlg-privacidade','#termos':'dlg-termos','#cookies':'dlg-cookies','#qualidade':'dlg-qualidade'};
  if(mapa[location.hash])abrir(mapa[location.hash]);
  document.querySelectorAll('.dlg [data-cfg="EMAIL"]').forEach(function(s){if(!s.textContent.trim())s.textContent='e-mail informado no rodapé';});
}catch(e){}})();

/* Mapa: anima as conexões quando aparece na tela */
(function(){try{var m=document.getElementById('atendimento');if(!m)return;
  if(!('IntersectionObserver' in window)){m.classList.add('is-on');return;}
  var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){m.classList.add('is-on');io.disconnect();}})},{threshold:.3});io.observe(m);
}catch(e){}})();

/* Vitrine de serviços: carrossel com cor própria por linha */
(function () { try {
  var sec = document.getElementById('servicos'); if (!sec || !sec.classList.contains('vit')) return;
  var slides = [].slice.call(sec.querySelectorAll('.svc')), artes = [].slice.call(sec.querySelectorAll('.vit__arte')),
      ths = [].slice.call(sec.querySelectorAll('.vit__th')), word = sec.querySelector('.vit__word'), wspan = word.querySelector('span'),
      num = sec.querySelector('[data-vit-n]'), palco = sec.querySelector('.vit__palco'), box = sec.querySelector('.vit__artes');
  var WORDS = ['FERROVIA','ATIVOS','PCM','PLANO','CAPEX','PROJETO','INSPEÇÃO','ORÇAMENTO','DADOS','CONSULTORIA','OBRAS'];
  var THEMES = [['#0B1A4A','#163a96'],['#0a2540','#0f5a7a'],['#0d1b3e','#2a3f9e'],['#101a3a','#1d4fb8'],['#0b2233','#14627a'],
                ['#0a1f5c','#0A64F5'],['#121a33','#33507a'],['#0e1a44','#25439a'],['#08203f','#0b6aa6'],['#0B1A4A','#2b3b8f'],['#0a1c4f','#1557c0']];
  var cur = 0, wt, st;
  function go(i, foco) {
    i = (i + slides.length) % slides.length; if (i === cur && !foco) return; cur = i;
    slides.forEach(function (s, k) { s.classList.remove('is-active'); s.setAttribute('aria-hidden', k === i ? 'false' : 'true'); });
    artes.forEach(function (a) { a.classList.remove('is-active'); });
    clearTimeout(st); st = setTimeout(function () { slides[i].classList.add('is-active'); artes[i].classList.add('is-active'); }, 170);
    ths.forEach(function (t, k) { t.classList.toggle('is-active', k === i); t.setAttribute('aria-current', k === i ? 'true' : 'false'); });
    var th = ths[i]; if (th) { var r = th.parentNode; r.scrollTo({ left: th.offsetLeft - r.clientWidth / 2 + th.clientWidth / 2, behavior: 'smooth' }); }
    sec.style.setProperty('--b1', THEMES[i][0]); sec.style.setProperty('--b2', THEMES[i][1]);
    num.textContent = (i < 9 ? '0' : '') + (i + 1);
    word.classList.add('is-out'); clearTimeout(wt); wt = setTimeout(function () { wspan.textContent = WORDS[i]; word.classList.remove('is-out'); }, 260);
  }
  slides.forEach(function (s, k) { s.setAttribute('aria-hidden', k ? 'true' : 'false'); });
  ths.forEach(function (t) { t.addEventListener('click', function () { go(+t.getAttribute('data-go')); }); });
  [].forEach.call(sec.querySelectorAll('[data-dir]'), function (b) { b.addEventListener('click', function () { go(cur + (+b.getAttribute('data-dir'))); }); });
  palco.addEventListener('keydown', function (e) { if (e.key === 'ArrowRight') { go(cur + 1); e.preventDefault(); } if (e.key === 'ArrowLeft') { go(cur - 1); e.preventDefault(); } });
  // arrastar / deslizar
  var x0 = null, y0 = 0;
  palco.addEventListener('pointerdown', function (e) { if (e.target.closest('button,a')) return; x0 = e.clientX; y0 = e.clientY; });
  window.addEventListener('pointerup', function (e) { if (x0 === null) return; var dx = e.clientX - x0, dy = e.clientY - y0; x0 = null; if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) go(cur + (dx < 0 ? 1 : -1)); });
  // leve paralaxe com o mouse
  palco.addEventListener('pointermove', function (e) { var r = palco.getBoundingClientRect(); box.style.setProperty('--mx', ((e.clientX - r.left) / r.width - .5).toFixed(3)); box.style.setProperty('--my', ((e.clientY - r.top) / r.height - .5).toFixed(3)); });
  // links do rodapé (#svc-...) abrem a linha certa
  function fromHash() { var h = location.hash; if (h.indexOf('#svc-') !== 0) return; var el = document.getElementById(h.slice(1)); if (!el) return; var k = slides.indexOf(el); if (k < 0) return; go(k, true); sec.scrollIntoView({ behavior: 'smooth' }); }
  document.addEventListener('click', function (e) { var a = e.target.closest('a[href^="#svc-"]'); if (!a) return; e.preventDefault(); history.replaceState(null, '', a.getAttribute('href')); fromHash(); });
  window.addEventListener('hashchange', fromHash); fromHash();
} catch (e) {} })();
