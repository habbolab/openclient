function isSafari() {
  let { userAgent: i } = DOMAdapter.get().getNavigator();
  return /^((?!chrome|android).)*safari/i.test(i);
}
var initIsSafari = __esm(() => {
  "use strict";

  initDOMAdapter();
  __name(isSafari, "isSafari");
});
