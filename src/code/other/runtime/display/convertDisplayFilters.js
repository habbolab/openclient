function convertDisplayFilters(filters, e) {
  if (filters.length === 0) return filters;
  let convertedFilters = [];
  for (let filter of filters) {
    let renderFilter = createRenderFilter(filter, e);
    if (renderFilter != null) {
      convertedFilters.push(renderFilter);
      continue;
    }
    if (isRenderFilter(filter)) {
      convertedFilters.push(filter);
      continue;
    }
    destroyConvertedFilters(filters, convertedFilters);
    return filters;
  }
  return convertedFilters;
}
__name(convertDisplayFilters, "convertDisplayFilters");
