var AlphaMask;
var initAlphaMask = __esm(() => {
  "use strict";

  initExtensions();
  initSprite();
  initAddMaskBounds();
  initAddMaskLocalBounds();
  AlphaMask = class {
    static {
      __name(this, "AlphaMask");
    }
    constructor(e) {
      this.priority = 0;
      this.inverse = false;
      this.channel = "red";
      this.pipe = "alphaMask";
      if (e?.mask) {
        this.init(e.mask);
      }
    }
    init(mask) {
      this.mask = mask;
      this.renderMaskToTexture = !(mask instanceof Sprite);
      this.mask.renderable = this.renderMaskToTexture;
      this.mask.includeInBuild = !this.renderMaskToTexture;
      this.mask.measurable = false;
    }
    reset() {
      if (this.mask !== null) {
        this.mask.measurable = true;
        this.mask = null;
      }
    }
    addBounds(e, t) {
      if (!this.inverse) {
        addMaskBounds(this.mask, e, t);
      }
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
      return e instanceof Sprite;
    }
  };
  AlphaMask.extension = ExtensionType.MaskEffect;
});
