var VariableFxBarSliceUtils = class {
  static {
    __name(this, "VariableFxBarSliceUtils");
  }
  static resolveBackgroundSliceLeftWidth(layout) {
    return Math.max(0, (layout.fillX | 0) + (layout.sliceLeftWidth | 0));
  }
  static resolveBackgroundSliceRightWidth(layout) {
    let rightGap = (layout.width | 0) - (layout.fillX | 0) - (layout.fillWidth | 0);
    return Math.max(0, rightGap + (layout.sliceRightWidth | 0));
  }
};
