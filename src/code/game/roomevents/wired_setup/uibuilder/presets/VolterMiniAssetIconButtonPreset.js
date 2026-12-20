var VolterMiniAssetIconButtonPreset = class VolterMiniAssetIconButtonPreset extends MiniAssetIconButtonPreset {
  static {
    __name(this, "VolterMiniAssetIconButtonPreset");
  }
  static COLOR_INACTIVE = 2236962;
  static COLOR_YELLOW_HOVERED = 5527335;
  static COLOR_BLUE_HOVERED = 3356769;
  static COLOR_NEUTRAL_HOVERED = 16777215;
  constructor(roomEvents, presetManager, presetWiredStyle) {
    super(roomEvents, presetManager, presetWiredStyle);
  }
  setupPreset(assetName, toolTipCaption, onClick) {
    super.setupPreset(assetName, toolTipCaption, onClick);
  }
  get hoverColor() {
    return MiniAssetIconButtonPreset.YELLOW_ASSETS.indexOf(this._assetName) !== -1
      ? VolterMiniAssetIconButtonPreset.COLOR_YELLOW_HOVERED
      : MiniAssetIconButtonPreset.BLUE_ASSETS.indexOf(this._assetName) !== -1
        ? VolterMiniAssetIconButtonPreset.COLOR_BLUE_HOVERED
        : VolterMiniAssetIconButtonPreset.COLOR_NEUTRAL_HOVERED;
  }
  updateUI() {
    let color = VolterMiniAssetIconButtonPreset.COLOR_INACTIVE;
    if (this._hovered) {
      color = this.hoverColor;
    } else {
      if (this.selected) {
        color = this.selectedColor;
      }
    }
    color |= 4278190080;
    this.clickArea.color = color;
    this.marginLeftBg.color = color;
    this.marginRightBg.color = color;
  }
};
