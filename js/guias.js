(function(){
  var campo=document.getElementById('busca'),res=document.getElementById('busca-res'),vazio=document.getElementById('vazio'),temas=document.getElementById('temas');
  if(!campo)return;
  function limpa(t){return t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim()}
  var secoes=[].slice.call(document.querySelectorAll('.cap-serie')).map(function(s){
    var titulo=limpa(s.querySelector('h2').textContent);
    return {el:s,kits:s.id==='kits',cards:[].slice.call(s.querySelectorAll('.cap-card')).map(function(c){return {el:c,txt:' '+titulo+' '+limpa([].map.call(c.querySelectorAll('.cap-card__cod,.cap-card__nome,.cap-card__resumo,li'),function(e){return e.textContent}).join(' '))}})}
  });
  var inicial=res.textContent;
  function filtra(){
    var termos=limpa(campo.value).split(' ').filter(Boolean),g=0,k=0;
    secoes.forEach(function(s){
      var n=0;
      s.cards.forEach(function(c){var ok=termos.every(function(t){return c.txt.indexOf(' '+t)>=0});c.el.hidden=!ok;if(ok)n++});
      s.el.hidden=!n;if(s.kits)k+=n;else g+=n;
    });
    vazio.hidden=g+k>0;temas.hidden=termos.length>0;document.body.classList.toggle('buscando',termos.length>0);
    res.textContent=termos.length?g+(g===1?' guia':' guias')+' e '+k+(k===1?' kit':' kits'):inicial;
  }
  campo.addEventListener('input',function(){
    filtra();
    var b=campo.closest('.cap-busca'),topo=b.offsetTop-document.querySelector('.topo').offsetHeight;
    if(window.scrollY>topo)window.scrollTo(0,topo);
  });
  if(campo.value)filtra();
})();