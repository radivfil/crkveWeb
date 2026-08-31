# Župni web predložak

Predložak web stranice za katoličku župu: statična stranica (Eleventy) s
ugrađenim CMS-om (Decap) preko kojeg župnik sam mijenja sadržaj — bez znanja
koda, bez baze podataka, bez mjesečnog hostinga.

**Demo sadržaj:** izmišljena „Župa sv. Ivana Krstitelja, Demo Selo".
Sve fotografije su placeholderi s Unsplasha (besplatna licenca), sav tekst je
originalan. Ništa nije preuzeto s postojećih župnih stranica.

**Sekcije:** naslovna · raspored sv. misa · obavijesti · o župi · galerija ·
sakramenti · kontakt s kartom i IBAN-om · podnožje.

**Zašto ovaj stack:** stranica se servira kao čisti HTML — nema WordPressa koji
treba održavati i zakrpati, nema hakiranja, nema mjesečnog troška. GitHub Pages
je besplatan. Ukupno ~28 KB koda po stranici i jedan mali JS (izbornik).

---

## Brzi početak

```bash
npm install
npm start            # http://localhost:8080
```

Za uređivanje sadržaja lokalno, u drugom terminalu:

```bash
npm run cms          # pokreće lokalni CMS posrednik
```

pa otvori `http://localhost:8080/admin/`.

---

## 1. Kako prilagoditi predložak novoj župi

Sve što se mijenja po župi je na **dva mjesta**. Struktura komponenti se ne dira.

### a) Sadržaj — `src/_data/*.json`

| Datoteka | Što sadrži |
|---|---|
| `zupa.json` | naziv, mjesto, biskupija, pozdravni tekst, adresa, telefon, e-mail, uredovno vrijeme, IBAN, karta, društvene mreže |
| `raspored.json` | raspored sv. misa po danima + ispovijed, krštenja, vjenčanja |
| `ozupi.json` | zaštitnik, povijest, župnik (ime, služba, riječ, fotografija), župne zajednice |
| `galerija.json` | fotografije galerije |
| `slike.json` | naslovna fotografija i fotografija uz „O župi" |

Obavijesti su zasebne datoteke u `src/obavijesti/*.md` — jedna po obavijesti.

### b) Izgled — `src/css/stil.css`, blok `:root` na vrhu

```css
--boja-glavna:  #6E1F2A;   /* bordo — naslovi, gumbi, tamni odsjeci */
--boja-akcent:  #A8853B;   /* zlatna — natpisi, linije */
--boja-krem:    #F7F1E8;   /* naizmjenični odsjeci */
--font-naslov:  "Lora", Georgia, serif;
--font-tekst:   "Source Sans 3", -apple-system, sans-serif;
```

Promjena ta dva-tri retka mijenja cijelu paletu. Ako mijenjaš fontove, promijeni
i `<link>` na Google Fonts u `src/_includes/osnovni.njk`.

Sva mjesta koja se diraju po klijentu označena su komentarom **`PROMIJENI:`** —
pretraži repozitorij po toj riječi.

### c) Fotografije

Naslovna se postavlja **dvaput**: `hero` (široki kadar ~2:1, za računalo) i
`heroMobitel` (uspravniji kadar ~8:7, za mobitel). Na uskom ekranu široki kadar
odsiječe zvonik, pa se koristi drugi izrez iste fotografije preko `<picture>`.
Ako `heroMobitel` izostaviš, koristi se ista slika kao za računalo.


Placeholderi su vanjski Unsplash URL-ovi da demo odmah izgleda gotovo. Za pravu
župu zamijeni ih fotografijama župe (kroz CMS ili ručno u `src/slike/`).
Fotografija župnika namjerno je SVG silueta, ne fotografija stvarne osobe —
zamjenjuje se prvom pravom fotografijom.

---

## 2. Kako postaviti CMS pristup za klijenta

Župnik ide na `tvoja-domena.hr/admin/`, prijavi se GitHub računom i uređuje
sadržaj kroz formu. Iza kulisa CMS radi commit u repozitorij, a GitHub Actions
ponovno izgradi stranicu — objava traje oko minutu.

Za to treba **OAuth posrednik** (GitHub ne dopušta prijavu izravno sa statične
stranice). Najjednostavnije besplatno rješenje je Cloudflare Worker:

1. Na GitHubu: **Settings → Developer settings → OAuth Apps → New OAuth App**
   - Homepage URL: `https://tvoja-domena.hr`
   - Authorization callback URL: `https://<ime-workera>.workers.dev/callback`
   - zabilježi **Client ID** i **Client Secret**
2. Postavi gotov Decap OAuth posrednik na Cloudflare Workers
   (`decap-cms-github-oauth-provider` ili ekvivalent) i upiši mu Client ID/Secret
   kao varijable okoline.
3. U `src/admin/config.yml` upiši:
   ```yaml
   backend:
     name: github
     repo: tvoj-korisnik/ime-repozitorija
     branch: main
     base_url: https://<ime-workera>.workers.dev
   ```
4. Pozovi župnika kao **collaboratora** na repozitorij (Settings → Collaborators).
   Bez toga se može prijaviti, ali ne može spremiti promjene.

**Za demo/prezentaciju ne treba ništa od ovoga** — `npm run cms` daje puni CMS
lokalno, pa župniku možeš uživo pokazati kako se dodaje obavijest.

---

## 3. Kako objaviti na GitHub Pages s vlastitom domenom

```bash
git init && git add -A && git commit -m "Prva verzija"
git branch -M main
git remote add origin https://github.com/KORISNIK/REPO.git
git push -u origin main
```

Zatim u repozitoriju: **Settings → Pages → Source: GitHub Actions**.
Workflow (`.github/workflows/deploy.yml`) je već uključen — svaki push na `main`
gradi i objavljuje stranicu.

**Vlastita domena:**

1. Kod registrara domene dodaj zapise:
   - `A` → `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`
   - `CNAME` za `www` → `KORISNIK.github.io`
2. U **Settings → Pages → Custom domain** upiši domenu i uključi
   **Enforce HTTPS** (certifikat je besplatan).
3. Dodaj datoteku `src/CNAME` sa samo jednim retkom — `zupa-primjer.hr` — i u
   `eleventy.config.js` je propusti kroz `addPassthroughCopy`, da se ne izgubi
   pri svakoj objavi.

**Bez vlastite domene** stranica živi na `KORISNIK.github.io/REPO/`. U tom
slučaju u `eleventy.config.js` postavi `pathPrefix: "/REPO/"`.

---

## Struktura

```
src/
  _data/            podaci koje uređuje CMS (JSON)
  _includes/        predlošci: osnovni.njk (okvir), obavijest.njk (članak)
  obavijesti/       obavijesti, jedna .md datoteka po objavi
  admin/            Decap CMS (index.html + config.yml)
  css/stil.css      SVE varijable dizajna na vrhu datoteke
  js/glavno.js      jedini JS — izbornik na mobitelu
  slike/            lokalne slike i CMS upload
eleventy.config.js  build (filtri za datum, kolekcija obavijesti)
```

## Pristupačnost i brzina

Kontrast teksta zadovoljava WCAG AA, tekst je 17 px, sve slike imaju `alt`,
`width`/`height` (bez skakanja rasporeda) i `loading="lazy"` osim naslovne.
Tablice imaju `<caption>` i `scope`, izbornik radi tipkovnicom, postoji
„Preskoči na sadržaj" poveznica i poštuje se `prefers-reduced-motion`.

## Licenca

Kod: MIT — slobodno koristi kao osnovu za klijentske stranice.
Placeholder fotografije: [Unsplash licenca](https://unsplash.com/license).
