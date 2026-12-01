function isFillPatternOptions(i) {
  return i.texture !== void 0;
}
var repetitionMap;
var FillPattern;
var initFillPattern = __esm(() => {
  "use strict";

  initMatrix();
  initUid();
  __name(isFillPatternOptions, "isFillPatternOptions");
  repetitionMap = {
    repeat: { addressModeU: "repeat", addressModeV: "repeat" },
    "repeat-x": { addressModeU: "repeat", addressModeV: "clamp-to-edge" },
    "repeat-y": { addressModeU: "clamp-to-edge", addressModeV: "repeat" },
    "no-repeat": { addressModeU: "clamp-to-edge", addressModeV: "clamp-to-edge" },
  };
  FillPattern = class {
    static {
      __name(this, "FillPattern");
    }
    constructor(e, t) {
      this.uid = uid("fillPattern");
      this._tick = 0;
      this.transform = new Matrix();
      let r = isFillPatternOptions(e) ? e : { texture: e, repetition: t };
      this.texture = r.texture;
      this.textureSpace = r.textureSpace ?? "global";
      let a = r.repetition;
      if (a) {
        this.texture.source.style.addressModeU = repetitionMap[a].addressModeU;
        this.texture.source.style.addressModeV = repetitionMap[a].addressModeV;
      }
    }
    setTransform(e) {
      if (e) {
        if (this.transform.equals(e)) return;
        this.transform.copyFrom(e);
      } else {
        if (this.transform.isIdentity()) return;
        this.transform.identity();
      }
      this._tick++;
    }
    get texture() {
      return this._texture;
    }
    set texture(e) {
      if (this._texture !== e) {
        this._texture = e;
        this._tick++;
      }
    }
    get styleKey() {
      return `fill-pattern-${this.uid}-${this._tick}`;
    }
    destroy() {
      this.texture.destroy(true);
      this.texture = null;
    }
  };
});
