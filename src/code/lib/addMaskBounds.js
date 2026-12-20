function addMaskBounds(mask, bounds, skipUpdateTransform) {
  let tempBounds = maskTempBounds;
  mask.measurable = true;
  getGlobalBounds(mask, skipUpdateTransform, tempBounds);
  bounds.addBoundsMask(tempBounds);
  mask.measurable = false;
}
var maskTempBounds;
var initAddMaskBounds = __esm(() => {
  "use strict";

  initBounds();
  initGetGlobalBounds();
  maskTempBounds = new Bounds();
  __name(addMaskBounds, "addMaskBounds");
});
