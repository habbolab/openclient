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
    constructor(e) {
      this.priority = 0;
      this.pipe = "stencilMask";
      if (e?.mask) {
        this.init(e.mask);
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
    addBounds(e, t) {
      addMaskBounds(this.mask, e, t);
    }
    addLocalBounds(e, t) {
      addMaskLocalBounds(this.mask, e, t);
    }
    containsPoint(e, t) {
      let mask = this.mask;
      return t(mask, e);
    }
    destroy() {
      this.reset();
    }
    static test(e) {
      return e instanceof Container;
    }
  };
  StencilMask.extension = ExtensionType.MaskEffect;
});
