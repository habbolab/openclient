function destroyConvertedFilters(sourceFilters, convertedFilters) {
  for (let convertedFilter of convertedFilters)
    if (convertedFilter instanceof FilterExport && !sourceFilters.includes(convertedFilter)) {
      convertedFilter.destroy();
    }
}
__name(destroyConvertedFilters, "destroyConvertedFilters");
