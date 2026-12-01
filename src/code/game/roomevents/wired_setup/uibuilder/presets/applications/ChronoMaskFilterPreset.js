var ChronoMaskFilterPreset = class extends WiredUIPreset {
  static {
    __name(this, "ChronoMaskFilterPreset");
  }
  _checkboxGroup;
  constructor(e, t, r) {
    super(e, t, r);
  }
  setupPreset(e, t = 1) {
    let r = [];
    for (let a = 0; a < e.length; a += 1) r.push(new CheckboxOptionParam(e[a], a));
    this._checkboxGroup = this._presetManager.createCheckboxGroup(r, null, t);
  }
  get mask() {
    return this._checkboxGroup.mask;
  }
  set mask(e) {
    this._checkboxGroup.mask = e;
  }
  resizeToWidth(e) {
    super.resizeToWidth(e);
    this._checkboxGroup.resizeToWidth(e);
  }
  get window() {
    return this._checkboxGroup.window;
  }
  get childPresets() {
    return [this._checkboxGroup];
  }
  dispose() {
    if (!this.disposed) {
      super.dispose();
      this._checkboxGroup = null;
    }
  }
};
