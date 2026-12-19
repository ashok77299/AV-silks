export const brandName = "AV Silks";

export function getShortName(name) {
  const words = name.trim().split(/\s+/);
  const first = words[0];

  if (!first) throw new Error("Brand name required");

  if (/^[A-Z]{2,4}$/.test(first)) return first;

  const segmenter = new Intl.Segmenter(undefined, {
    granularity: "grapheme"
  });

  const letters = word =>
    Array.from(segmenter.segment(word), x => x.segment);

  return (
    words.length === 1
      ? letters(first).slice(0, 2).join("")
      : words.map(w => letters(w)[0]).join("")
  ).toUpperCase();
}

export const shortName = getShortName(brandName);
