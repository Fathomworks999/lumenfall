var $ = function(s){ return document.querySelector(s); };
var modal = $("#modal"), n1 = $("#n1"), n2 = $("#n2"), ok = "";

document.addEventListener("contextmenu", function(e){ e.preventDefault(); });
document.addEventListener("keydown", function(e){
  var k = e.key.toLowerCase();
  if (e.key === "F12" || (e.ctrlKey && e.shiftKey && ["i","j","c"].indexOf(k) > -1) || (e.ctrlKey && k === "u")) {
    e.preventDefault();
    alert("Inspect view is disabled on this preview build.");
  }
});

addEventListener("scroll", function(){ $("#nav").classList.toggle("solid", scrollY > 40); });
$("#burger").onclick = function(){ $("#links").classList.toggle("on"); };
document.querySelectorAll("#links a").forEach(function(a){ a.onclick = function(){ $("#links").classList.remove("on"); }; });

var io = new IntersectionObserver(function(es){
  es.forEach(function(e){ if (e.isIntersecting) e.target.classList.add("in"); });
}, {threshold:.15});
document.querySelectorAll(".reveal").forEach(function(el){ io.observe(el); });

var ba = $("#ba");
var setP = function(v){ ba.style.setProperty("--p", v + "%"); };
ba.querySelector("input").oninput = function(e){ setP(e.target.value); };
ba.addEventListener("pointermove", function(e){
  if (e.buttons === 1) {
    var r = ba.getBoundingClientRect();
    setP(Math.max(0, Math.min(100, (e.clientX - r.left) / r.width * 100)));
  }
});
setP(50);

$("#gal").onclick = function(e){
  if (e.target.tagName === "IMG") { $("#lbi").src = e.target.src; $("#lb").classList.add("on"); }
};
$("#lb").onclick = function(){ $("#lb").classList.remove("on"); };

function openModal(){
  modal.classList.add("on");
  $("#s1").hidden = false; $("#s2").hidden = true;
  $("#stepno").textContent = "01 / Demo access";
  n1.textContent = ""; n2.textContent = "";
  $("#pw").focus();
}
document.querySelectorAll("[data-open]").forEach(function(b){ b.onclick = openModal; });
$("#close").onclick = function(){ modal.classList.remove("on"); };
modal.onclick = function(e){ if (e.target === modal) modal.classList.remove("on"); };

function post(body){
  return fetch(modal.dataset.workerUrl, {
    method:"POST",
    headers:{"content-type":"application/json"},
    body: JSON.stringify(body)
  }).then(function(r){ return r.json().catch(function(){ return {}; }).then(function(d){ return {status:r.status, data:d}; }); });
}

$("#f1").onsubmit = function(e){
  e.preventDefault();
  n1.className = "note"; n1.textContent = "Checking..."; $("#b1").disabled = true;
  post({check:true, password:$("#pw").value}).then(function(res){
    $("#b1").disabled = false;
    if (res.status !== 200 || res.data.error === "wrong_pass") {
      n1.textContent = "That password isn't right. Check the message again.";
      n1.className = "note err"; $("#pw").select(); return;
    }
    ok = $("#pw").value; $("#pw").value = "";
    $("#s1").hidden = true; $("#s2").hidden = false;
    $("#stepno").textContent = "02 / Your details"; $("#usr").focus();
  });
};

$("#f2").onsubmit = function(e){
  e.preventDefault();
  var u = $("#usr").value.trim();
  if (!u) { n2.textContent = "Please enter a username."; n2.className = "note err"; return; }
  n2.className = "note"; n2.textContent = "Preparing your download..."; $("#b2").disabled = true;
  post({password:ok, inviter:$("#inv").value.trim(), user:u}).then(function(res){
    $("#b2").disabled = false;
    if (res.status !== 200 || !res.data.downloadUrl) {
      n2.textContent = "Temporarily unavailable. Try again in a minute.";
      n2.className = "note err"; return;
    }
    n2.textContent = "Your download starts now."; n2.className = "note ok";
    window.open(res.data.downloadUrl, "_blank");
  });
};