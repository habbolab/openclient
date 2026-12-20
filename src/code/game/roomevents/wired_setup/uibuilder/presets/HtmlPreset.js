var HtmlPreset = class extends TextPreset {
  static {
    __name(this, "HtmlPreset");
  }
  _htmlTextParam;
  constructor(roomEvents, presetManager, presetWiredStyle) {
    super(roomEvents, presetManager, presetWiredStyle);
  }
  setupPreset(text, htmlTextParam) {
    super.setupPreset(text, htmlTextParam);
    this._htmlTextParam = htmlTextParam;
    this.window.selectable = this._htmlTextParam.selectable;
  }
  createView() {
    return this._presetWiredStyle.createHtmlView();
  }
  initializeMode(textParam) {
    super.initializeMode(textParam);
    this._window.multiline = false;
  }
  dispose() {
    if (!this.disposed) {
      super.dispose();
      this._htmlTextParam = null;
    }
  }
};
