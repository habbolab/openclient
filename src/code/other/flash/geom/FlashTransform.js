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
  set colorTransform(value) {
    this._colorTransform = value ?? new ColorTransform();
    let pixiContainer = this._owner.getPixiContainer();
    let hasTint = "tint" in pixiContainer;
    let alpha = Math.max(0, Math.min(1, this._colorTransform.alphaMultiplier + this._colorTransform.alphaOffset / 255));
    this._owner.alpha = alpha;
    if (hasTint) {
      pixiContainer.tint =
        ((clampColorChannel(255 * this._colorTransform.redMultiplier) << 16) |
          (clampColorChannel(255 * this._colorTransform.greenMultiplier) << 8) |
          clampColorChannel(255 * this._colorTransform.blueMultiplier)) >>>
        0;
    }
    if (!(this.hasColorOffsets() || (!hasTint && !this.hasIdentityColorMultipliers()))) {
      this._owner.setColorTransformFilter(null);
      return;
    }
    let colorMatrixFilter = this._colorMatrixFilter ?? (this._colorMatrixFilter = new ColorMatrixFilter());
    let matrix = colorMatrixFilter.matrix.slice();
    matrix[0] = hasTint ? 1 : this._colorTransform.redMultiplier;
    matrix[1] = 0;
    matrix[2] = 0;
    matrix[3] = 0;
    matrix[4] = this._colorTransform.redOffset / 255;
    matrix[5] = 0;
    matrix[6] = hasTint ? 1 : this._colorTransform.greenMultiplier;
    matrix[7] = 0;
    matrix[8] = 0;
    matrix[9] = this._colorTransform.greenOffset / 255;
    matrix[10] = 0;
    matrix[11] = 0;
    matrix[12] = hasTint ? 1 : this._colorTransform.blueMultiplier;
    matrix[13] = 0;
    matrix[14] = this._colorTransform.blueOffset / 255;
    matrix[15] = 0;
    matrix[16] = 0;
    matrix[17] = 0;
    matrix[18] = 1;
    matrix[19] = 0;
    colorMatrixFilter.matrix = matrix;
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
