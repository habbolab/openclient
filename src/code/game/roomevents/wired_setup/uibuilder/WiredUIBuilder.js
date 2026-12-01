var WiredUIBuilder = class {
  constructor(e, t, r, a, s = false) {
    this._presetManager = e;
    this.onClosed = t;
    this._holderKey = r;
    this._code = a;
    this._resizeEnabled = s;
    this._collectedElements = [];
  }
  static {
    __name(this, "WiredUIBuilder");
  }
  _collectedElements;
  _frame = null;
  _initialWidth = 0;
  addElements(...e) {
    for (let t of e) this._collectedElements.push(t);
  }
  get frame() {
    return this._frame;
  }
  get inputSourceClaimOwners() {
    let e = [];
    for (let t of this._collectedElements ?? []) t.collectInputSourceClaimOwners(e);
    return e;
  }
  get formValidationSources() {
    let e = [];
    for (let t of this._collectedElements ?? []) t.collectFormValidationSources(e);
    return e;
  }
  build(e = 1, t = false) {
    let r = null;
    if (t) {
      r = new ListScrollParams(false, 0, Capabilities.screenResolutionY / 1.8, true, true);
    }
    this._frame = this._presetManager.createFramePreset(
      this._collectedElements,
      this.onClosed,
      this._holderKey,
      this._code,
      this._resizeEnabled,
      true,
      r,
    );
    this._collectedElements = null;
    this._initialWidth = this._frame.window.width;
    this._frame.resizeToWidth(this._initialWidth * e);
  }
  get initialWidth() {
    return this._initialWidth;
  }
};
