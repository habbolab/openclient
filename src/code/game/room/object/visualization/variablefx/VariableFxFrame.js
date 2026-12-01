var VariableFxFrame = class {
  static {
    __name(this, "VariableFxFrame");
  }
  bitmapData = null;
  nativeTexture = null;
  updateId = 0;
  width = 0;
  height = 0;
  anchorX = 0;
  anchorY = 0;
  disposeBitmap() {
    if (this.bitmapData != null) {
      this.bitmapData.dispose();
    }
    this.bitmapData = null;
    this.nativeTexture = null;
    this.width = 0;
    this.height = 0;
  }
};
