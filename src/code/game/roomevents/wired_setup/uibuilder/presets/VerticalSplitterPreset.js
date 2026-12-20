var VerticalSplitterPreset = class VerticalSplitterPreset extends WiredUIPreset {
  static {
    __name(this, "VerticalSplitterPreset");
  }
  static SPLITTER_WIDTH = 1;
  _window;
  _height = 0;
  constructor(roomEvents, presetManager, presetWiredStyle) {
    super(roomEvents, presetManager, presetWiredStyle);
  }
  setupPreset(height) {
    this._height = height;
    this._window = this._presetManager.createLayout("container_view");
    this._window.width = VerticalSplitterPreset.SPLITTER_WIDTH;
    this._window.height = this._height;
    this._window.background = true;
    this._window.color = this._presetWiredStyle.verticalSplitterColor;
  }
  get window() {
    return this._window;
  }
  hasStaticWidth() {
    return true;
  }
  get staticWidth() {
    return VerticalSplitterPreset.SPLITTER_WIDTH;
  }
  resizeToWidth(width) {
    super.resizeToWidth(width);
    this._window.width = VerticalSplitterPreset.SPLITTER_WIDTH;
    this._window.height = this._height;
  }
  dispose() {
    if (!this.disposed) {
      super.dispose();
      this._window.dispose();
      this._window = null;
    }
  }
};
