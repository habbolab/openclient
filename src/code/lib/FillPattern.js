function isFillPatternOptions(options) {
  return options.texture !== void 0;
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
    constructor(textureOrOptions, repetition) {
      this.uid = uid("fillPattern");
      this._tick = 0;
      this.transform = new Matrix();
      let options = isFillPatternOptions(textureOrOptions)
        ? textureOrOptions
        : { texture: textureOrOptions, repetition };
      this.texture = options.texture;
      this.textureSpace = options.textureSpace ?? "global";
      let repetition2 = options.repetition;
      if (repetition2) {
        this.texture.source.style.addressModeU = repetitionMap[repetition2].addressModeU;
        this.texture.source.style.addressModeV = repetitionMap[repetition2].addressModeV;
      }
    }
    setTransform(matrix) {
      if (matrix) {
        if (this.transform.equals(matrix)) return;
        this.transform.copyFrom(matrix);
      } else {
        if (this.transform.isIdentity()) return;
        this.transform.identity();
      }
      this._tick++;
    }
    get texture() {
      return this._texture;
    }
    set texture(texture) {
      if (this._texture !== texture) {
        this._texture = texture;
        this._tick++;
      }
    }
    get styleKey() {
      return `fill-pattern-${this.uid}-${this._tick}`;
    }
    destroy() {
      this.texture?.destroy(true);
      this.texture = null;
    }
  };
});
