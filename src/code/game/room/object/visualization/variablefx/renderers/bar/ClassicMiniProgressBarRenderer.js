var ClassicMiniProgressBarRenderer = class ClassicMiniProgressBarRenderer extends ClassicProgressBarRenderer {
  static {
    __name(this, "ClassicMiniProgressBarRenderer");
  }
  static CLASSIC_MINI_BAR_ASSET_NAMES = {
    background: "variablefx_classic_mini_bar_background",
    bar: "variablefx_classic_mini_bar_fill",
    darkening: "variablefx_classic_mini_bar_darkening",
    lighting: "variablefx_classic_mini_bar_lighting",
    metallic: "variablefx_classic_mini_bar_metallic",
  };
  get assetNames() {
    return ClassicMiniProgressBarRenderer.CLASSIC_MINI_BAR_ASSET_NAMES;
  }
  get layerDescription() {
    return "classic mini progress bar";
  }
};
