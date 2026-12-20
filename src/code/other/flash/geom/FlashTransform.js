var FlashTransform = class {
  constructor(owner) {
    this._owner = owner;
  }
  static {
    __name(this, "Transform");
  }
  _colorTransform = new ColorTransform();
  _colorMatrixFilter = null;
  get colorTransform() {
    return this._colorTransform;
  }
  set colorTransform(e) {
    this._colorTransform = e ?? new ColorTransform();
    let pixiContainer = this._owner.getPixiContainer();
    let r = "tint" in pixiContainer;
    let a = Math.max(0, Math.min(1, this._colorTransform.alphaMultiplier + this._colorTransform.alphaOffset / 255));
    this._owner.alpha = a;
    if (r) {
      pixiContainer.tint =
        ((clampColorChannel(255 * this._colorTransform.redMultiplier) << 16) |
          (clampColorChannel(255 * this._colorTransform.greenMultiplier) << 8) |
          clampColorChannel(255 * this._colorTransform.blueMultiplier)) >>>
        0;
    }
    if (!(this.hasColorOffsets() || (!r && !this.hasIdentityColorMultipliers()))) {
      this._owner.setColorTransformFilter(null);
      return;
    }
    let colorMatrixFilter = this._colorMatrixFilter ?? (this._colorMatrixFilter = new ColorMatrixFilter());
    let d = colorMatrixFilter.matrix.slice();
    d[0] = r ? 1 : this._colorTransform.redMultiplier;
    d[1] = 0;
    d[2] = 0;
    d[3] = 0;
    d[4] = this._colorTransform.redOffset / 255;
    d[5] = 0;
    d[6] = r ? 1 : this._colorTransform.greenMultiplier;
    d[7] = 0;
    d[8] = 0;
    d[9] = this._colorTransform.greenOffset / 255;
    d[10] = 0;
    d[11] = 0;
    d[12] = r ? 1 : this._colorTransform.blueMultiplier;
    d[13] = 0;
    d[14] = this._colorTransform.blueOffset / 255;
    d[15] = 0;
    d[16] = 0;
    d[17] = 0;
    d[18] = 1;
    d[19] = 0;
    colorMatrixFilter.matrix = d;
    colorMatrixFilter.alpha = 1;
    this._owner.setColorTransformFilter(colorMatrixFilter);
  }
  hasColorOffsets() {
    return (
      this._colorTransform.redOffset !== 0 ||
      this._colorTransform.greenOffset !== 0 ||
      this._colorTransform.blueOffset !== 0
    );
  }
  hasIdentityColorMultipliers() {
    return (
      this._colorTransform.redMultiplier === 1 &&
      this._colorTransform.greenMultiplier === 1 &&
      this._colorTransform.blueMultiplier === 1
    );
  }
};
