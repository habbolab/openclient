var colorMatrixOffsetIndices = [4, 9, 14, 19];
function normalizeColorMatrixOffsets(i) {
  let e = i.slice(0, 20);
  for (let t of colorMatrixOffsetIndices)
    if (t < e.length) {
      e[t] /= 255;
    }
  return e;
}
__name(normalizeColorMatrixOffsets, "normalizeColorMatrixOffsets");
