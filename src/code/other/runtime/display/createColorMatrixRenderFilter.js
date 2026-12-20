function createColorMatrixRenderFilter(matrix) {
  let renderColorMatrixFilter = new RenderColorMatrixFilter();
  renderColorMatrixFilter.matrix = normalizeColorMatrixOffsets(matrix);
  return renderColorMatrixFilter;
}
__name(createColorMatrixRenderFilter, "createColorMatrixRenderFilter");
