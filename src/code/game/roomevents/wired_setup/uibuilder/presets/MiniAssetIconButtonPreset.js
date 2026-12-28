var MiniAssetIconButtonPreset = class MiniAssetIconButtonPreset extends WiredUIPreset {
  static {
    __name(this, "MiniAssetIconButtonPreset");
  }
  static YELLOW_ASSETS = ["furni_picks_1"];
  static BLUE_ASSETS = ["furni_picks_2"];
  static COLOR_BLUE_CLICKED = 4409728;
  static COLOR_YELLOW_CLICKED = 6975025;
  static COLOR_BLUE_CLICKED_DARK = 6319040;
  static COLOR_YELLOW_CLICKED_DARK = 10265657;
  _container;
  _selected = false;
  _hovered = false;
  _assetName = "";
  _onClick = null;
  constructor(roomEvents, presetManager, presetWiredStyle) {
    super(roomEvents, presetManager, presetWiredStyle);
  }
  setupPreset(assetName, toolTipCaption, onClick) {
    this._assetName = assetName;
    this._container = this._presetWiredStyle.createMiniButton();
    this._onClick = onClick;
    this.iconWrapper.assetUri = this.resolveAssetFullName(assetName);
    this.clickArea.addEventListener(WindowMouseEvent.OVER, this.onHoverStart);
    this.clickArea.addEventListener(WindowMouseEvent.OUT, this.onHoverEnd);
    this.clickArea.addEventListener(WindowMouseEvent.CLICK, this.iconClicked);
    this.clickArea.toolTipCaption = toolTipCaption;
    this.updateUI();
  }
  onHoverEnd = __name((...eventArgs) => {
    this._hovered = false;
    this.updateUI();
  }, "onHoverEnd");
  onHoverStart = __name((...eventArgs) => {
    this._hovered = true;
    this.updateUI();
  }, "onHoverStart");
  get selected() {
    return this._selected;
  }
  set selected(selected) {
    this._selected = selected;
    this.updateUI();
  }
  set assetName(assetName) {
    if (this._assetName !== assetName) {
      this._assetName = assetName;
      this.iconWrapper.assetUri = this.resolveAssetFullName(assetName);
      this.updateUI();
    }
  }
  get selectedColor() {
    let dark = IlluminaWiredStyle.palette(this._presetWiredStyle.name)?.dark;
    return MiniAssetIconButtonPreset.YELLOW_ASSETS.indexOf(this._assetName) !== -1
      ? dark
        ? MiniAssetIconButtonPreset.COLOR_YELLOW_CLICKED_DARK
        : MiniAssetIconButtonPreset.COLOR_YELLOW_CLICKED
      : MiniAssetIconButtonPreset.BLUE_ASSETS.indexOf(this._assetName) !== -1
        ? dark
          ? MiniAssetIconButtonPreset.COLOR_BLUE_CLICKED_DARK
          : MiniAssetIconButtonPreset.COLOR_BLUE_CLICKED
        : 16777215;
  }
  updateUI() {}
  iconClicked = __name((...eventArgs) => {
    if (this._onClick != null && !this._selected) {
      this._onClick();
    }
  }, "iconClicked");
  get window() {
    return this._container;
  }
  resizeToWidth(width) {
    super.resizeToWidth(width);
    this._container.width = width;
  }
  hasStaticWidth() {
    return true;
  }
  get staticWidth() {
    return this._container.width;
  }
  dispose() {
    if (!this.disposed) {
      super.dispose();
      this._container.dispose();
      this._container = null;
      this._assetName = null;
      this._onClick = null;
    }
  }
  get clickArea() {
    return this._container.findChildByName("mini_button_click");
  }
  get iconWrapper() {
    return this._container.findChildByName("mini_button_icon");
  }
  get marginLeftBg() {
    return this._container.findChildByName("margin_item_color_left");
  }
  get marginRightBg() {
    return this._container.findChildByName("margin_item_color_right");
  }
};
