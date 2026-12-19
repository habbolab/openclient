var AbstractSectionPreset = class extends WiredUIPreset {
  static {
    __name(this, "AbstractSectionPreset");
  }
  _section = null;
  constructor(e, t, r) {
    super(e, t, r);
  }
  setupPreset(...e) {}
  initializeSection(e, t, r = null) {
    this._section = this._presetManager.createSection(e, t, r);
  }
  get window() {
    return this._section.window;
  }
  set sectionTitle(e) {
    this._section.titleText = e;
  }
  resizeToWidth(e) {
    super.resizeToWidth(e);
    this._section.resizeToWidth(e);
  }
  set splitterVisible(e) {
    this._section.splitterVisible = e;
  }
  set headerVisible(e) {
    this._section.headerVisible = !!e;
  }
  get childPresets() {
    return [this._section];
  }
  dispose() {
    if (!this.disposed) {
      super.dispose();
      this._section = null;
    }
  }
};
