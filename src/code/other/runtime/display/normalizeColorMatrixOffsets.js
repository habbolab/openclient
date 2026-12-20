var colorMatrixOffsetIndices = [4, 9, 14, 19];
function normalizeColorMatrixOffsets(matrix) {
  let offsets = matrix.slice(0, 20);
  for (let offsetIndex of colorMatrixOffsetIndices)
    if (offsetIndex < offsets.length) {
      offsets[offsetIndex] /= 255;
    }
  return offsets;
}
__name(normalizeColorMatrixOffsets, "normalizeColorMatrixOffsets");
