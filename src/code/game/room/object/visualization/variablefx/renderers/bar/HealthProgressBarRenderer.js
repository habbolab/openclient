var HealthProgressBarRenderer = class HealthProgressBarRenderer extends ClassicProgressBarRenderer {
  static {
    __name(this, "HealthProgressBarRenderer");
  }
  static HEALTH_BAR_ASSET_NAMES = {
    background: "variablefx_health_bar_background",
    bar: "variablefx_health_bar_fill",
    darkening: "variablefx_health_bar_darkening",
    lighting: "variablefx_health_bar_lighting",
    metallic: null,
  };
  static HEALTH_BAR_OVERLAY_SLICE = { leftWidth: 1, rightWidth: 1 };
  get assetNames() {
    return HealthProgressBarRenderer.HEALTH_BAR_ASSET_NAMES;
  }
  get layerDescription() {
    return "health progress bar";
  }
  get overlaySlice() {
    return HealthProgressBarRenderer.HEALTH_BAR_OVERLAY_SLICE;
  }
  get barEndWidthPx() {
    return 1;
  }
  get barEndMinimumFillWidthPx() {
    return 1;
  }
  get barBodyIncludesEndWidth() {
    return false;
  }
  get barEndSourceRightPaddingPx() {
    return 0;
  }
  get barEndBaseSourceRightPaddingPx() {
    return 1;
  }
  get usesSeparateBarEndOverlaySource() {
    return true;
  }
  resolveFrameWidth(width) {
    switch (width) {
      case VariableFxWidth.SMALL:
        return 32;
      case VariableFxWidth.LARGE:
        return 64;
      default:
        return 48;
    }
  }
};
