var ColorMask;
var initColorMask = __esm(() => {
  "use strict";

  initExtensions();
  ColorMask = class {
    static {
      __name(this, "ColorMask");
    }
    constructor(e) {
      this.priority = 0;
      this.pipe = "colorMask";
      if (e?.mask) {
        this.init(e.mask);
      }
    }
    init(mask) {
      this.mask = mask;
    }
    destroy() {}
    static test(e) {
      return typeof e == "number";
    }
  };
  ColorMask.extension = ExtensionType.MaskEffect;
});
