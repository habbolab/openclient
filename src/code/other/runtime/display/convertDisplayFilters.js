function convertDisplayFilters(i, e) {
  if (i.length === 0) return i;
  let t = [];
  for (let r of i) {
    let renderFilter = createRenderFilter(r, e);
    if (renderFilter != null) {
      t.push(renderFilter);
      continue;
    }
    if (isRenderFilter(r)) {
      t.push(r);
      continue;
    }
    destroyConvertedFilters(i, t);
    return i;
  }
  return t;
}
__name(convertDisplayFilters, "convertDisplayFilters");
