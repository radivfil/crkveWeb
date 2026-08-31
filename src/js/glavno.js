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

/* ---------------------------------------------------------------------------
   Veliki prikaz fotografija iz galerije.
   Otvaranje: klik ili Enter na fotografiju. Kretanje: strelice na ekranu,
   tipke ← →, ili povlačenje prstom. Zatvaranje: X, Esc ili klik izvan slike.
   --------------------------------------------------------------------------- */
(function () {
  "use strict";
  var dijalog = document.getElementById("lightbox");
  var slika = document.getElementById("lb-slika");
  var opis = document.getElementById("lb-opis");
  var stavke = Array.prototype.slice.call(document.querySelectorAll(".galerija-stavka"));
  if (!dijalog || !slika || !stavke.length) return;

  var trenutna = 0;
  var pozivatelj = null;

  function prikazi(i) {
    trenutna = (i + stavke.length) % stavke.length;
    var stavka = stavke[trenutna];
    var unutarnja = stavka.querySelector("img");
    slika.src = stavka.dataset.veliki || unutarnja.src;
    slika.alt = stavka.dataset.opis || unutarnja.alt || "";
    opis.textContent = (stavka.dataset.opis || "") + " (" + (trenutna + 1) + "/" + stavke.length + ")";
  }

  function otvori(i, izvor) {
    pozivatelj = izvor || null;
    prikazi(i);
    if (typeof dijalog.showModal === "function") dijalog.showModal();
    else dijalog.setAttribute("open", "");
  }

  function zatvori() {
    if (typeof dijalog.close === "function") dijalog.close();
    else dijalog.removeAttribute("open");
  }

  stavke.forEach(function (stavka, i) {
    stavka.addEventListener("click", function () { otvori(i, stavka); });
  });

  // klik na gumbe u dijalogu i klik izvan slike
  dijalog.addEventListener("click", function (e) {
    var akcija = e.target.closest("[data-akcija]");
    if (akcija) {
      var sto = akcija.dataset.akcija;
      if (sto === "zatvori") zatvori();
      if (sto === "prethodna") prikazi(trenutna - 1);
      if (sto === "sljedeca") prikazi(trenutna + 1);
      return;
    }
    // klik bilo gdje osim na samu sliku zatvara
    if (!e.target.closest("#lb-slika")) zatvori();
  });

  // tipkovnica: strelice lijevo/desno (Esc dijalog rješava sam)
  dijalog.addEventListener("keydown", function (e) {
    if (e.key === "ArrowLeft") { e.preventDefault(); prikazi(trenutna - 1); }
    if (e.key === "ArrowRight") { e.preventDefault(); prikazi(trenutna + 1); }
  });

  // povlačenje prstom na mobitelu
  var pocetakX = null;
  dijalog.addEventListener("touchstart", function (e) {
    pocetakX = e.changedTouches[0].clientX;
  }, { passive: true });
  dijalog.addEventListener("touchend", function (e) {
    if (pocetakX === null) return;
    var pomak = e.changedTouches[0].clientX - pocetakX;
    if (Math.abs(pomak) > 45) prikazi(trenutna + (pomak < 0 ? 1 : -1));
    pocetakX = null;
  }, { passive: true });

  // vrati fokus na fotografiju s koje se krenulo
  dijalog.addEventListener("close", function () {
    if (pozivatelj) pozivatelj.focus();
  });
})();
