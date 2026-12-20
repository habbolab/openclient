function createColorMatrixRenderFilter(i) {
  let renderColorMatrixFilter = new RenderColorMatrixFilter();
  renderColorMatrixFilter.matrix = normalizeColorMatrixOffsets(i);
  return renderColorMatrixFilter;
}
__name(createColorMatrixRenderFilter, "createColorMatrixRenderFilter");
