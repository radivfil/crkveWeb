// Cache busting: uz CSS i JS se u adresu dodaje kratki otisak sadržaja
// (npr. /css/stil.css?v=3f9a1c22). Kad se datoteka promijeni, promijeni se i
// otisak, pa preglednik povuče novu verziju umjesto stare iz predmemorije.
// Kad se ne promijeni, otisak ostaje isti i predmemorija i dalje radi posao.
const fs = require("fs");
const crypto = require("crypto");

function otisak(putanja) {
  try {
    return crypto.createHash("sha1").update(fs.readFileSync(putanja)).digest("hex").slice(0, 8);
  } catch {
    return "1"; // ako datoteke nema, ne ruši build
  }
}

module.exports = () => ({
  css: otisak("src/css/stil.css"),
  js: otisak("src/js/glavno.js"),
});
