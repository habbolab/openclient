var PressedButtonMiniAssetIconButtonPreset = class extends MiniAssetIconButtonPreset {
  static {
    __name(this, "PressedButtonMiniAssetIconButtonPreset");
  }
  constructor(e, t, r) {
    super(e, t, r);
  }
  setupPreset(e, t, r) {
    super.setupPreset(e, t, r);
    this.clickArea.addEventListener(WindowMouseEvent.OUT, this.maybeCancelEvent);
    this.clickArea.addEventListener(WindowMouseEvent.UP, this.maybeCancelEvent);
    this.updateUI();
  }
  maybeCancelEvent = __name((...e) => {
    let t = e[0];
    if (t?.type === WindowMouseEvent.OUT && this.selected) {
      t.preventWindowOperation();
    }
    if (t?.type === WindowMouseEvent.UP) {
      this.iconClicked();
      t.preventWindowOperation();
    }
  }, "maybeCancelEvent");
  updateUI() {
    this.clickArea.setStateFlag(WindowState.WINDOW_STATE_PRESSED, this.selected);
    this.clickArea.setStateFlag(WindowState.WINDOW_STATE_HOVERING, this._hovered);
    if (!this._hovered && !this.selected) {
      this.clickArea.color = 16777215;
      return;
    }
    let e = this.selectedColor;
    let t = 1.38;
    if (this._hovered && !this.selected) {
      t = 1.6;
    }
    e = RoomEventsUtil.lightenColor(e, t);
    this.clickArea.color = e;
  }
};
