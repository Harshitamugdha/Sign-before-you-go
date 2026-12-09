// Canvas textures only use fonts that are already loaded, so wait for them first.
const FAMILIES = [
  "400 40px 'Caveat'",
  "400 40px 'Reenie Beanie'",
  "400 40px 'Nothing You Could Do'",
  "400 40px 'La Belle Aurore'",
  "italic 400 40px 'Playfair Display'",
  "400 40px 'Playfair Display'",
  "500 20px 'JetBrains Mono'",
  "400 16px 'Geist'",
];

let promise;
export const loadFonts = () => {
  if (!promise) {
    promise = Promise.race([
      Promise.all(FAMILIES.map((f) => document.fonts.load(f).catch(() => null))).then(() => document.fonts.ready),
      new Promise((r) => setTimeout(r, 4000)),
    ]);
  }
  return promise;
};
