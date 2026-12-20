var WiredUIBuilder = class {
  constructor(presetManager, onClosed, holderKey, code, resizeEnabled = false) {
    this._presetManager = presetManager;
    this.onClosed = onClosed;
    this._holderKey = holderKey;
    this._code = code;
    this._resizeEnabled = resizeEnabled;
    this._collectedElements = [];
  }
  static {
    __name(this, "WiredUIBuilder");
  }
  _collectedElements;
  _frame = null;
  _initialWidth = 0;
  addElements(...elements) {
    for (let element of elements) this._collectedElements.push(element);
  }
  get frame() {
    return this._frame;
  }
  get inputSourceClaimOwners() {
    let owners = [];
    for (let element of this._collectedElements ?? []) element.collectInputSourceClaimOwners(owners);
    return owners;
  }
  get formValidationSources() {
    let sources = [];
    for (let element of this._collectedElements ?? []) element.collectFormValidationSources(sources);
    return sources;
  }
  build(widthFactor = 1, scrollable = false) {
    let listScrollParams = null;
    if (scrollable) {
      listScrollParams = new ListScrollParams(false, 0, Capabilities.screenResolutionY / 1.8, true, true);
    }
    this._frame = this._presetManager.createFramePreset(
      this._collectedElements,
      this.onClosed,
      this._holderKey,
      this._code,
      this._resizeEnabled,
      true,
      listScrollParams,
    );
    this._collectedElements = null;
    this._initialWidth = this._frame.window.width;
    this._frame.resizeToWidth(this._initialWidth * widthFactor);
  }
  get initialWidth() {
    return this._initialWidth;
  }
};
