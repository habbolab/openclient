function addMaskBounds(i, e, t) {
  let r = maskTempBounds;
  i.measurable = true;
  getGlobalBounds(i, t, r);
  e.addBoundsMask(r);
  i.measurable = false;
}
var maskTempBounds;
var initAddMaskBounds = __esm(() => {
  "use strict";

  initBounds();
  initGetGlobalBounds();
  maskTempBounds = new Bounds();
  __name(addMaskBounds, "addMaskBounds");
});
