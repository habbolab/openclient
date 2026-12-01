var VolterMiniAssetIconButtonPreset = class VolterMiniAssetIconButtonPreset extends MiniAssetIconButtonPreset {
  static {
    __name(this, "VolterMiniAssetIconButtonPreset");
  }
  static COLOR_INACTIVE = 2236962;
  static COLOR_YELLOW_HOVERED = 5527335;
  static COLOR_BLUE_HOVERED = 3356769;
  static COLOR_NEUTRAL_HOVERED = 16777215;
  constructor(e, t, r) {
    super(e, t, r);
  }
  setupPreset(e, t, r) {
    super.setupPreset(e, t, r);
  }
  get hoverColor() {
    return MiniAssetIconButtonPreset.YELLOW_ASSETS.indexOf(this._assetName) !== -1
      ? VolterMiniAssetIconButtonPreset.COLOR_YELLOW_HOVERED
      : MiniAssetIconButtonPreset.BLUE_ASSETS.indexOf(this._assetName) !== -1
        ? VolterMiniAssetIconButtonPreset.COLOR_BLUE_HOVERED
        : VolterMiniAssetIconButtonPreset.COLOR_NEUTRAL_HOVERED;
  }
  updateUI() {
    let e = VolterMiniAssetIconButtonPreset.COLOR_INACTIVE;
    if (this._hovered) {
      e = this.hoverColor;
    } else {
      if (this.selected) {
        e = this.selectedColor;
      }
    }
    e |= 4278190080;
    this.clickArea.color = e;
    this.marginLeftBg.color = e;
    this.marginRightBg.color = e;
  }
};
