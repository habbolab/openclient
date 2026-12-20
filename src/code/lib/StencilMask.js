var StencilMask;
var initStencilMask = __esm(() => {
  "use strict";

  initExtensions();
  initContainer();
  initAddMaskBounds();
  initAddMaskLocalBounds();
  StencilMask = class {
    static {
      __name(this, "StencilMask");
    }
    constructor(options) {
      this.priority = 0;
      this.pipe = "stencilMask";
      if (options?.mask) {
        this.init(options.mask);
      }
    }
    init(mask) {
      this.mask = mask;
      this.mask.includeInBuild = false;
      this.mask.measurable = false;
    }
    reset() {
      if (this.mask !== null) {
        this.mask.measurable = true;
        this.mask.includeInBuild = true;
        this.mask = null;
      }
    }
    addBounds(bounds, skipUpdateTransform) {
      addMaskBounds(this.mask, bounds, skipUpdateTransform);
    }
    addLocalBounds(bounds, localRoot) {
      addMaskLocalBounds(this.mask, bounds, localRoot);
    }
    containsPoint(point, hitTestFn) {
      let mask = this.mask;
      return hitTestFn(mask, point);
    }
    destroy() {
      this.reset();
    }
    static test(mask) {
      return mask instanceof Container;
    }
  };
  StencilMask.extension = ExtensionType.MaskEffect;
});
