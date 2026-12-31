/* se o aplicativo não abrir em 25 segundos, mostra o motivo em vez de ficar parado */
(function(){
  var erros = [];
  function anota(m){ if(m && erros.length < 4 && erros.indexOf(m) < 0) erros.push(String(m).slice(0,160)); }
  window.addEventListener("error", function(e){ anota(e.message || (e.target && (e.target.src || e.target.href) ? "não carregou: " + (e.target.src || e.target.href) : "")); }, true);
  window.addEventListener("unhandledrejection", function(e){ anota(e.reason && (e.reason.code || e.reason.message) || ""); });
  var caixa = null;
  function mostra(motivo){
    if(caixa) caixa.remove();
    var ios = (navigator.userAgent.match(/OS (\d+)_(\d+)/) || []), d = document.createElement("div");
    d.style.cssText = "overflow-wrap:anywhere;position:fixed;left:14px;right:14px;bottom:24px;z-index:9999;background:#fff;color:#1b1b1b;border-radius:16px;padding:18px;font:15px/1.45 -apple-system,system-ui,sans-serif;box-shadow:0 8px 30px rgba(0,0,0,.4)";
    var b = document.createElement("b"); b.textContent = motivo ? "Não consegui abrir agora." : "O aplicativo está demorando para abrir."; d.appendChild(b);
    var p = document.createElement("div"); p.style.margin = "6px 0 12px";
    p.textContent = motivo ? motivo : ios[1] && (+ios[1] < 15 || (+ios[1] === 15 && +ios[2] < 4)) ? "Este aparelho usa o iOS " + ios[1] + "." + ios[2] + ". Atualize para o iOS 15.4 ou mais novo em Ajustes, Geral, Atualização de Software."
      : "Confira a internet e tente de novo. Se continuar, mande um print desta tela. " + (erros.length ? "Detalhe: " + erros.join(" | ") : "Sem detalhe.") + " Etapa " + window.etapaAbertura + ".";
    d.appendChild(p);
    var r = document.createElement("button"); r.textContent = "Tentar de novo"; r.style.cssText = "border:0;border-radius:10px;background:#17543F;color:#fff;font:600 15px system-ui,sans-serif;padding:12px 18px"; r.onclick = function(){ location.reload(); }; d.appendChild(r);
    document.body.appendChild(d); caixa = d;
    var naSplash = !!document.getElementById("splash");
    var t = setInterval(function(){ if(naSplash && !(document.getElementById("splash"))){ d.remove(); clearInterval(t); } }, 1000);
  }
  window.motivoAbertura = mostra;
  window.fechaMotivo = function(){ if(caixa){ caixa.remove(); caixa = null; } };
  window.etapaAbertura = "A";
  setTimeout(function(){ if(document.getElementById("splash") && !caixa) mostra(""); }, 25000);
})();
