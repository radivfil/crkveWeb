// Eleventy konfiguracija. Ovdje rijetko treba išta mijenjati za novog klijenta —
// sve što se mijenja po župi je u src/_data/*.json i src/css/stil.css.
module.exports = function (eleventyConfig) {
  // statičke datoteke idu 1:1 u _site
  eleventyConfig.addPassthroughCopy({ "src/css": "css" });
  eleventyConfig.addPassthroughCopy({ "src/js": "js" });
  eleventyConfig.addPassthroughCopy({ "src/admin": "admin" });
  eleventyConfig.addPassthroughCopy({ "src/slike": "slike" });
  eleventyConfig.addPassthroughCopy({ "src/favicon.svg": "favicon.svg" });

  // hrvatski datum: 4. rujna 2026.
  eleventyConfig.addFilter("datumHr", (vrijednost) => {
    const d = vrijednost instanceof Date ? vrijednost : new Date(vrijednost);
    if (Number.isNaN(d.getTime())) return "";
    return new Intl.DateTimeFormat("hr-HR", {
      day: "numeric", month: "long", year: "numeric", timeZone: "UTC",
    }).format(d);
  });

  // strojno čitljiv datum za <time datetime="...">
  eleventyConfig.addFilter("datumIso", (vrijednost) => {
    const d = vrijednost instanceof Date ? vrijednost : new Date(vrijednost);
    return Number.isNaN(d.getTime()) ? "" : d.toISOString().slice(0, 10);
  });

  // skraćivanje teksta za kartice
  eleventyConfig.addFilter("skrati", (tekst, duljina = 160) => {
    const t = String(tekst || "").replace(/\s+/g, " ").trim();
    return t.length <= duljina ? t : t.slice(0, duljina).replace(/\s\S*$/, "") + "…";
  });

  // obavijesti, najnovije prvo
  eleventyConfig.addCollection("obavijesti", (api) =>
    api.getFilteredByGlob("src/obavijesti/*.md").sort((a, b) => b.date - a.date)
  );

  return {
    dir: { input: "src", output: "_site", includes: "_includes", data: "_data" },
    markdownTemplateEngine: "njk",
    htmlTemplateEngine: "njk",
    // PROMIJENI: ako stranica NIJE na korijenu domene (npr. GitHub Pages
    // projektna stranica korisnik.github.io/repo), stavi "/repo/" ovdje.
    pathPrefix: "/",
  };
};
