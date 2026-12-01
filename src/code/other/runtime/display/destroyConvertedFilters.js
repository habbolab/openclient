function destroyConvertedFilters(i, e) {
  for (let t of e)
    if (t instanceof FilterExport && !i.includes(t)) {
      t.destroy();
    }
}
__name(destroyConvertedFilters, "destroyConvertedFilters");
