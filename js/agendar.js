/* Bravalle Engenharia & Consultoria — agendar.js
   Formulário "Solicitar agendamento". Usa o CONFIG do site.js e o mesmo
   caminho dos pedidos de orçamento: grava no banco e envia os e-mails. */
(function () {
  'use strict';
  var f = document.querySelector('[data-agenda]');
  if (!f) return;

  var $ = function (s) { return f.querySelector(s); };
  var campo = function (n) { return f.elements[n]; };
  var valor = function (n) { return String(campo(n).value || '').trim(); };
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var p2 = function (n) { return String(n).padStart(2, '0'); };
  var iso = function (d) { return d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate()); };
  var br = function (s) { return s.split('-').reverse().join('/'); };

  var erro = $('[data-agenda-erro]'), ok = $('[data-agenda-ok]'), btn = $('button[type="submit"]');
  var boxLocal = $('.agenda__local'), rotulo = btn.innerHTML, enviando = false;
  var salvo = null; // { chave, numero }: evita gravar duas vezes se só o e-mail falhar

  function amanha() { var d = new Date(); d.setDate(d.getDate() + 1); return iso(d); }
  campo('data').min = amanha();
  campo('nome').maxLength = campo('empresa').maxLength = 120; campo('local').maxLength = 80;
  campo('email').maxLength = 160; campo('whatsapp').maxLength = 20; campo('assunto').maxLength = 1500;

  function presencial() { return /^Visita/.test(valor('tipo')); }
  function ajustaLocal() { boxLocal.hidden = !presencial(); campo('local').required = presencial(); }
  Array.prototype.forEach.call(f.querySelectorAll('[name="tipo"]'), function (r) { r.addEventListener('change', ajustaLocal); });
  ajustaLocal();

  function marca(n, msg) {
    var el = campo(n);
    if (msg) { el.setAttribute('aria-invalid', 'true'); erro.textContent = msg; el.focus(); }
    else el.removeAttribute('aria-invalid');
    return !msg;
  }
  function valida() {
    erro.textContent = '';
    ['nome', 'empresa', 'email', 'data', 'local', 'assunto'].forEach(function (n) { marca(n, ''); });
    if (valor('nome').length < 2) return marca('nome', 'Informe o seu nome.');
    if (valor('empresa').length < 2) return marca('empresa', 'Informe o nome da empresa.');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(valor('email'))) return marca('email', 'Confira o e-mail informado.');
    if (!valor('data')) return marca('data', 'Escolha a data preferida.');
    if (valor('data') < amanha()) return marca('data', 'Escolha uma data a partir de amanhã.');
    if (presencial() && valor('local').length < 3) return marca('local', 'Informe a cidade e o estado da visita.');
    if (valor('assunto').length < 10) return marca('assunto', 'Conte um pouco mais sobre o assunto (mínimo de 10 letras).');
    return true;
  }

  function ler() {
    var quando = br(valor('data')) + ' (' + valor('periodo').toLowerCase() + ')';
    return {
      nome: valor('nome'), empresa: valor('empresa'), email: valor('email'), whatsapp: valor('whatsapp'),
      tipo: valor('tipo'), quando: quando, local: presencial() ? valor('local') : '',
      descricao: 'PEDIDO DE REUNIÃO\nFormato: ' + valor('tipo') + '\nData preferida: ' + quando +
        (presencial() ? '\nLocal: ' + valor('local') : '') + '\nAssunto: ' + valor('assunto')
    };
  }

  function post(url, headers, corpo) {
    headers['Content-Type'] = 'application/json';
    return fetch(url, { method: 'POST', headers: headers, body: JSON.stringify(corpo) })
      .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r; });
  }
  function gravar(d) {
    var S = CONFIG.SUPABASE;
    return post(S.URL.replace(/\/$/, '') + '/rest/v1/rpc/bv_criar_pedido', { apikey: S.KEY }, {
      p: {
        nome: d.nome, email: d.email, empresa: d.empresa, setor: 'Agendamento', whatsapp: d.whatsapp,
        cidade_uf: d.local, prazo: d.quando, descricao: d.descricao,
        itens: [{ id: 'agendamento', servico: 'Reunião inicial (30 min)', modalidade: 'agendamento', modalidade_rotulo: d.tipo, meses: null }]
      }
    }).then(function (r) { return r.json(); })
      .then(function (n) { if (typeof n !== 'string' || !/^BRV-\d{4}-\d+$/.test(n)) throw new Error('resposta'); return n; });
  }
  function email(modelo, d, numero) {
    var E = CONFIG.EMAILJS, C = CONFIG.CONTATO, a = new Date(), base = location.origin + '/', cliente = modelo === E.TEMPLATE_CLIENTE;
    var td = '<td style="padding:10px 12px;border-bottom:1px solid #D9E0EA;font-family:Arial,Helvetica,sans-serif;font-size:14px;color:#0B1A4A;">';
    var linha = td + '<strong>Reunião inicial (30 min)</strong></td>' + td + esc(d.tipo) + '</td>' + td + '–</td>';
    var vazio = td + '&nbsp;</td>', assunto = 'Pedido de reunião ' + numero + ' – ' + d.empresa;
    return post('https://api.emailjs.com/api/v1.0/email/send', {}, {
      service_id: cliente ? E.SERVICE_CLIENTE : E.SERVICE_ID, template_id: modelo, user_id: E.PUBLIC_KEY,
      template_params: {
        r: cliente ? '1' : '', numero: numero, data_hora: br(iso(a)) + ' ' + p2(a.getHours()) + ':' + p2(a.getMinutes()),
        nome: d.nome, email: d.email, empresa: d.empresa, setor: 'Agendamento',
        whatsapp: d.whatsapp || 'Não informado', cidade_uf: d.local || 'Não informado', prazo: d.quando, descricao: d.descricao,
        servicos_html: '<tr>' + linha + vazio + vazio + vazio + '</tr>', servicos_cliente_html: '<tr>' + linha + '</tr>',
        servicos_texto: 'Reunião inicial (30 min) – ' + d.tipo, qtd_servicos: '1', reply_to: d.email, to_email: d.email,
        assunto_interno: assunto, assunto_cliente: 'Recebemos seu pedido de reunião ' + numero + ' | Bravalle',
        responder_url: 'mailto:' + encodeURIComponent(d.email) + '?subject=' + encodeURIComponent('Re: ' + assunto),
        logo_url: base + (cliente ? 'assets/logo-email-branco.png' : 'assets/logo-email.png'), site_url: base, crea: C.CREA, email_empresa: C.EMAIL, whatsapp_empresa: C.WHATSAPP
      }
    });
  }

  function ocupado(sim) {
    enviando = sim; btn.disabled = sim;
    if (sim) { btn.textContent = 'Enviando...'; btn.setAttribute('aria-busy', 'true'); }
    else { btn.innerHTML = rotulo; btn.removeAttribute('aria-busy'); }
  }
  function sucesso(numero, confirmou) {
    ok.querySelector('strong').textContent = numero ? 'Solicitação recebida: ' + numero + '.' : 'Solicitação recebida.';
    ok.querySelector('span').textContent = confirmou
      ? 'Enviamos uma confirmação para o seu e-mail. Em breve retornamos com a data e o horário.'
      : 'Em breve retornamos por e-mail com a data e o horário.';
    ok.hidden = false; f.reset(); ajustaLocal(); salvo = null;
  }

  f.addEventListener('submit', function (e) {
    e.preventDefault(); // os dados nunca vão para o endereço da página
    if (enviando) return;
    ok.hidden = true;
    if (valor('site_url')) return; // campo invisível: só robô preenche
    if (!valida()) return;
    var d = ler(), chave = JSON.stringify(d);
    if (salvo && salvo.chave !== chave) salvo = null;
    ocupado(true);

    (salvo ? Promise.resolve(salvo.numero) : gravar(d).then(function (n) { salvo = { chave: chave, numero: n }; return n; }).catch(function () { return null; }))
      .then(function (numero) {
        return email(CONFIG.EMAILJS.TEMPLATE_INTERNO, d, numero || 'sem número')
          .then(function () { return true; }, function () { return false; })
          .then(function (avisou) {
            // sem aviso por e-mail e sem registro no banco, o pedido não chegou
            if (!avisou && !numero) throw new Error('nada foi entregue');
            return email(CONFIG.EMAILJS.TEMPLATE_CLIENTE, d, numero || 'em registro')
              .then(function () { return true; }, function () { return false; });
          })
          .then(function (confirmou) { ocupado(false); sucesso(numero, confirmou); });
      })
      .catch(function () {
        ocupado(false);
        erro.innerHTML = (navigator.onLine ? 'Não foi possível enviar agora. ' : 'Você está sem conexão. ') +
          'Tente de novo ou escreva para <a class="link" href="mailto:' + esc(CONFIG.CONTATO.EMAIL) + '?subject=' +
          encodeURIComponent('Pedido de reunião') + '&body=' + encodeURIComponent(d.descricao) + '">' + esc(CONFIG.CONTATO.EMAIL) + '</a>.';
      });
  });
})();
