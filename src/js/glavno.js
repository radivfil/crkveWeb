/* Jedini JS na stranici: otvaranje izbornika na mobitelu.
   Sve ostalo je čisti HTML/CSS — zato se stranica učitava gotovo trenutačno. */
(function () {
  "use strict";
  var gumb = document.getElementById("izbornik-gumb");
  var izbornik = document.getElementById("izbornik");
  if (!gumb || !izbornik) return;

  gumb.addEventListener("click", function () {
    var otvoren = izbornik.classList.toggle("otvoren");
    gumb.setAttribute("aria-expanded", String(otvoren));
  });

  // klik na stavku zatvara izbornik
  izbornik.addEventListener("click", function (e) {
    if (e.target.tagName === "A") {
      izbornik.classList.remove("otvoren");
      gumb.setAttribute("aria-expanded", "false");
    }
  });

  // Esc zatvara
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && izbornik.classList.contains("otvoren")) {
      izbornik.classList.remove("otvoren");
      gumb.setAttribute("aria-expanded", "false");
      gumb.focus();
    }
  });
})();
