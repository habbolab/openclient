var VariableFxBarSliceUtils = class {
  static {
    __name(this, "VariableFxBarSliceUtils");
  }
  static resolveBackgroundSliceLeftWidth(e) {
    return Math.max(0, (e.fillX | 0) + (e.sliceLeftWidth | 0));
  }
  static resolveBackgroundSliceRightWidth(e) {
    let t = (e.width | 0) - (e.fillX | 0) - (e.fillWidth | 0);
    return Math.max(0, t + (e.sliceRightWidth | 0));
  }
};
