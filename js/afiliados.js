(function(){
  document.addEventListener('click',function(e){
    var b=e.target.closest('[data-copiar]');if(!b)return;
    var p=document.getElementById(b.getAttribute('data-copiar')),t=p.textContent;
    function ok(){b.textContent='Texto copiado';setTimeout(function(){b.textContent='Copiar texto'},2000)}
    function sel(){var r=document.createRange();r.selectNodeContents(p);var s=getSelection();s.removeAllRanges();s.addRange(r);if(document.execCommand('copy'))ok();else b.textContent='Selecione e copie'}
    if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(t).then(ok,sel);else sel();
  });
  var ir=document.getElementById('ir');
  ir.addEventListener('change',function(){var k=document.getElementById(ir.value);if(k)k.scrollIntoView()});
})();