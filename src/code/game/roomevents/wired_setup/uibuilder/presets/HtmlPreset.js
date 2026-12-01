var HtmlPreset = class extends TextPreset {
  static {
    __name(this, "HtmlPreset");
  }
  _htmlTextParam;
  constructor(e, t, r) {
    super(e, t, r);
  }
  setupPreset(e, t) {
    super.setupPreset(e, t);
    this._htmlTextParam = t;
    this.window.selectable = this._htmlTextParam.selectable;
  }
  createView() {
    return this._presetWiredStyle.createHtmlView();
  }
  initializeMode(e) {
    super.initializeMode(e);
    this._window.multiline = false;
  }
  dispose() {
    if (!this.disposed) {
      super.dispose();
      this._htmlTextParam = null;
    }
  }
};
