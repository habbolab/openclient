var AssetButtonPreset = class extends WiredUIPreset {
  static {
    __name(this, "AssetButtonPreset");
  }
  _container;
  _onClick = null;
  _selected = false;
  _hovered = false;
  _pressed = false;
  constructor(userDefinedRoomEvents, presetManager, wiredStyle) {
    super(userDefinedRoomEvents, presetManager, wiredStyle);
  }
  setupPreset(assetName, tooltip, onClick) {
    this._onClick = onClick;
    this._container = this._presetWiredStyle.createAssetButton();
    this.staticBitmap.assetUri = this.resolveAssetFullName(assetName);
    this._container.toolTipCaption = tooltip;
    this._container.addEventListener(WindowMouseEvent.CLICK, this.onButtonClicked);
    this._container.addEventListener(WindowMouseEvent.OVER, this.onOver);
    this._container.addEventListener(WindowMouseEvent.OUT, this.onOut);
    this._container.addEventListener(WindowMouseEvent.OUT, this.maybeCancelEvent);
    this._container.addEventListener(WindowMouseEvent.UP, this.maybeCancelEvent);
    this._container.addEventListener(WindowMouseEvent.DOWN, this.onDown);
  }
  buttonClicked() {
    this._onClick?.();
  }
  set assetName(assetName) {
    this.staticBitmap.assetUri = this.resolveAssetFullName(assetName);
  }
  get window() {
    return this._container;
  }
  resizeToWidth(width) {
    super.resizeToWidth(width);
  }
  onOut = __name((...args) => {
    if (this._container.isEnabled()) {
      this._hovered = false;
      this.updateVisuals();
    }
  }, "onOut");
  onOver = __name((...args) => {
    if (this._container.isEnabled()) {
      this._hovered = true;
      this.updateVisuals();
    }
  }, "onOver");
  onButtonClicked = __name((...args) => {
    this._onClick?.();
  }, "onButtonClicked");
  maybeCancelEvent = __name((...args) => {
    let event = args[0];
    if (event?.type === WindowMouseEvent.OUT && this._selected) {
      event.preventWindowOperation();
    }
    if (event?.type === WindowMouseEvent.UP) {
      this._pressed = false;
      if (this._selected) {
        this.buttonClicked();
        event.preventWindowOperation();
      }
    }
  }, "maybeCancelEvent");
  onDown = __name((...args) => {
    this._pressed = false;
  }, "onDown");
  updateVisuals() {
    if (this._presetWiredStyle.isVolter) {
      this._container.setStateFlag(WindowState.WINDOW_STATE_PRESSED, this._pressed);
      this._container.setStateFlag(WindowState.WINDOW_STATE_HOVERING, this._hovered || this._selected);
    } else {
      this._container.setStateFlag(WindowState.WINDOW_STATE_PRESSED, this._selected);
      this._container.setStateFlag(WindowState.WINDOW_STATE_HOVERING, this._hovered);
    }
  }
  get selected() {
    return this._selected;
  }
  set selected(selected) {
    this._selected = selected;
    this.updateVisuals();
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
      this._onClick = null;
    }
  }
  get staticBitmap() {
    return this._container.findChildByName("asset");
  }
};
