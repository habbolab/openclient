function isSafari() {
  let { userAgent: navigator } = DOMAdapter.get().getNavigator();
  return /^((?!chrome|android).)*safari/i.test(navigator);
}
var initIsSafari = __esm(() => {
  "use strict";

  initDOMAdapter();
  __name(isSafari, "isSafari");
});
