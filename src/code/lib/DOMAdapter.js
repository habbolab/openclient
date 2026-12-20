var currentAdapter;
var DOMAdapter;
var initDOMAdapter = __esm(() => {
  "use strict";

  initBrowserAdapter();
  currentAdapter = BrowserAdapter;
  DOMAdapter = {
    get() {
      return currentAdapter;
    },
    set(adapter) {
      currentAdapter = adapter;
    },
  };
});
