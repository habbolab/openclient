var NewSourceTypeOption = class {
  constructor(picker, container, option) {
    this._picker = picker;
    this._container = container;
    this._option = option;
    this._container.addEventListener(WindowMouseEvent.CLICK, this.onClick);
    this._container.addEventListener(WindowMouseEvent.OVER, this.onOver);
    this._container.addEventListener(WindowMouseEvent.OUT, this.onOut);
    this._container.addEventListener(WindowMouseEvent.OUT, this.maybeCancelEvent);
    this._container.addEventListener(WindowMouseEvent.UP, this.maybeCancelEvent);
    let roomEvents = this._picker.roomEvents;
    let typeNameForSource = WiredInputSourcePicker.getTypeNameForSource(this._option);
    this._container.toolTipCaption = roomEvents.localization.getLocalization(
      `wiredfurni.params.sourcetype.${typeNameForSource}`,
    );
    this.typeImage.assetUri = `wired_styles_illumina_icon_source_${typeNameForSource}`;
    this.typeImage.y = (this._container.height + 1) / 2 - (this.typeImage.height + 1) / 2;
    this.updateVisuals();
  }
  static {
    __name(this, "NewSourceTypeOption");
  }
  _active = false;
  _hovered = false;
  get option() {
    return this._option;
  }
  get container() {
    return this._container;
  }
  get active() {
    return this._active;
  }
  get hovered() {
    return this._hovered;
  }
  get color() {
    return this._container.color;
  }
  activate() {
    this._active = true;
    this.updateVisuals();
  }
  deactivate() {
    this._active = false;
    this.updateVisuals();
  }
  dispose() {
    this._container?.dispose();
    this._container = null;
  }
  updateVisuals() {
    let container = this._container;
    container.setStateFlag(WindowState.WINDOW_STATE_PRESSED, this._active);
    container.setStateFlag(WindowState.WINDOW_STATE_HOVERING, this._hovered);
    if (!this._active && !this._hovered) {
      this._container.color = 16777215;
      this._picker.updateColorings();
      return;
    }
    let colorForSourceType = WiredInputSourcePicker.getColorForSourceType(this._option);
    let r = 1.26;
    if (this._hovered && !this._active) {
      r = 1.55;
    }
    this._container.color = RoomEventsUtil.lightenColor(colorForSourceType, r);
    this._picker.updateColorings();
  }
  onOut = __name((e) => {
    if (this._container.isEnabled()) {
      this._hovered = false;
      this.updateVisuals();
    }
  }, "onOut");
  maybeCancelEvent = __name((e) => {
    if (e.type === WindowMouseEvent.OUT && this._active) {
      e.preventWindowOperation();
    }
    if (e.type === WindowMouseEvent.UP) {
      this.onClick(null);
      e.preventWindowOperation();
    }
  }, "maybeCancelEvent");
  onOver = __name((e) => {
    if (this._container.isEnabled()) {
      this._hovered = true;
      this.updateVisuals();
    }
  }, "onOver");
  onClick = __name((e) => {
    this._picker.onClick(this);
  }, "onClick");
  get typeImage() {
    return this._container.findChildByName("type_image");
  }
};
