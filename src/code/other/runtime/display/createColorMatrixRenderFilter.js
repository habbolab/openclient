function createColorMatrixRenderFilter(i) {
  let e = new RenderColorMatrixFilter();
  e.matrix = normalizeColorMatrixOffsets(i);
  return e;
}
__name(createColorMatrixRenderFilter, "createColorMatrixRenderFilter");
