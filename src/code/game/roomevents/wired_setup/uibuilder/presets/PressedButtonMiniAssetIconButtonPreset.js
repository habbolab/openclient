var PressedButtonMiniAssetIconButtonPreset = class extends MiniAssetIconButtonPreset {
  static {
    __name(this, "PressedButtonMiniAssetIconButtonPreset");
  }
  constructor(roomEvents, presetManager, presetWiredStyle) {
    super(roomEvents, presetManager, presetWiredStyle);
  }
  setupPreset(assetName, toolTipCaption, onClick) {
    super.setupPreset(assetName, toolTipCaption, onClick);
    this.clickArea.addEventListener(WindowMouseEvent.OUT, this.maybeCancelEvent);
    this.clickArea.addEventListener(WindowMouseEvent.UP, this.maybeCancelEvent);
    this.updateUI();
  }
  maybeCancelEvent = __name((...args) => {
    let mouseEvent = args[0];
    if (mouseEvent?.type === WindowMouseEvent.OUT && this.selected) {
      mouseEvent.preventWindowOperation();
    }
    if (mouseEvent?.type === WindowMouseEvent.UP) {
      this.iconClicked();
      mouseEvent.preventWindowOperation();
    }
  }, "maybeCancelEvent");
  updateUI() {
    this.clickArea.setStateFlag(WindowState.WINDOW_STATE_PRESSED, this.selected);
    this.clickArea.setStateFlag(WindowState.WINDOW_STATE_HOVERING, this._hovered);
    if (!this._hovered && !this.selected) {
      this.clickArea.color = 16777215;
      return;
    }
    let color = this.selectedColor;
    let lightenFactor = 1.38;
    if (this._hovered && !this.selected) {
      lightenFactor = 1.6;
    }
    color = RoomEventsUtil.lightenColor(color, lightenFactor);
    this.clickArea.color = color;
  }
};
