var AbstractSectionPreset = class extends WiredUIPreset {
  static {
    __name(this, "AbstractSectionPreset");
  }
  _section = null;
  constructor(userDefinedRoomEvents, presetManager, wiredStyle) {
    super(userDefinedRoomEvents, presetManager, wiredStyle);
  }
  setupPreset(...args) {}
  initializeSection(title, wiredUIPreset, sectionParam = null) {
    this._section = this._presetManager.createSection(title, wiredUIPreset, sectionParam);
  }
  get window() {
    return this._section.window;
  }
  set sectionTitle(title) {
    this._section.titleText = title;
  }
  resizeToWidth(width) {
    super.resizeToWidth(width);
    this._section.resizeToWidth(width);
  }
  set splitterVisible(visible) {
    this._section.splitterVisible = visible;
  }
  set headerVisible(visible) {
    this._section.headerVisible = !!visible;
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
