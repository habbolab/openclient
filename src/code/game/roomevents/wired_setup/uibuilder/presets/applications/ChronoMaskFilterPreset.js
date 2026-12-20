var ChronoMaskFilterPreset = class extends WiredUIPreset {
  static {
    __name(this, "ChronoMaskFilterPreset");
  }
  _checkboxGroup;
  constructor(roomEvents, presetManager, presetWiredStyle) {
    super(roomEvents, presetManager, presetWiredStyle);
  }
  setupPreset(labels, columns = 1) {
    let options = [];
    for (let i = 0; i < labels.length; i += 1) options.push(new CheckboxOptionParam(labels[i], i));
    this._checkboxGroup = this._presetManager.createCheckboxGroup(options, null, columns);
  }
  get mask() {
    return this._checkboxGroup.mask;
  }
  set mask(mask) {
    this._checkboxGroup.mask = mask;
  }
  resizeToWidth(width) {
    super.resizeToWidth(width);
    this._checkboxGroup.resizeToWidth(width);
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
