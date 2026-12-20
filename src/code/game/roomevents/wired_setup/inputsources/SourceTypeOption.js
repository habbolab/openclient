var SourceTypeOption = class {
  constructor(picker, container, option) {
    this._picker = picker;
    this._container = container;
    this._option = option;
    this._container.addEventListener(WindowMouseEvent.CLICK, this.onClick);
    this._container.addEventListener(WindowMouseEvent.OVER, this.onOver);
    this._container.addEventListener(WindowMouseEvent.OUT, this.onOut);
    let roomEvents = this._picker.roomEvents;
    let typeNameForSource = WiredInputSourcePicker.getTypeNameForSource(this._option);
    this._container.toolTipCaption = roomEvents.localization.getLocalization(
      `wiredfurni.params.sourcetype.${typeNameForSource}`,
    );
    this.bitmapContainer.bitmap = roomEvents.getButtonImage(`icon_source_${typeNameForSource}`);
    this.updateColoring();
  }
  static {
    __name(this, "SourceTypeOption");
  }
  _active = false;
  _hovered = false;
  _disabled = false;
  get option() {
    return this._option;
  }
  get container() {
    return this._container;
  }
  activate() {
    this._active = true;
    this.updateColoring();
  }
  deactivate() {
    this._active = false;
    this.updateColoring();
  }
  backgroundColor() {
    if (!this._active && !this._hovered) return 2236962;
    let e = WiredInputSourcePicker.getColorForSourceType(this._option);
    let t = this._disabled ? 0.5 : this._hovered ? 0.86 : 1;
    if (t !== 1) {
      let r = ((e >> 16) & 255) * t;
      let a = ((e >> 8) & 255) * t;
      let s = (e & 255) * t;
      e = (r << 16) + (a << 8) + s;
    }
    return e;
  }
  set disabled(disabled) {
    if (disabled) {
      this._container.disable();
    } else {
      this._container.enable();
    }
    let t = disabled ? 0.5 : 1;
    this.elements.blend = t;
    this.bitmapContainer.blend = t;
    this._disabled = disabled;
    this.updateColoring();
  }
  dispose() {
    this._container?.dispose();
    this._container = null;
  }
  onOut = __name((e) => {
    if (!(this._disabled || !this._container.isEnabled())) {
      this._hovered = false;
      this.updateColoring();
    }
  }, "onOut");
  onOver = __name((e) => {
    if (!(this._disabled || !this._container.isEnabled())) {
      this._hovered = true;
      this.updateColoring();
    }
  }, "onOver");
  onClick = __name((e) => {
    this._picker.onClick(this);
  }, "onClick");
  updateColoring() {
    this.elements.color = 4278190080 | this.backgroundColor();
    this._picker.colorHasUpdated(this);
  }
  get bitmapContainer() {
    return this._container.findChildByName("type_icon_bitmap");
  }
  get elements() {
    return this._container.findChildByName("source_elements");
  }
};
