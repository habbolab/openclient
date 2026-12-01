var initFilters = __esm(() => {
  "use strict";

  initExtensions();
  initCanvasFilterSystem();
  initFilterPipe();
  initFilterSystem();
  extensions.add(FilterSystem, CanvasFilterSystem);
  extensions.add(FilterPipe);
});
