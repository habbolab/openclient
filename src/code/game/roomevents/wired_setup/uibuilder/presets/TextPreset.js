var TextPreset = class extends WiredUIPreset {
  static {
    __name(this, "TextPreset");
  }
  _settings;
  _window;
  constructor(e, t, r) {
    super(e, t, r);
  }
  setupPreset(e, t) {
    this._settings = t;
    this._window = this.createView();
    if (this._settings.fontSize !== -1) {
      this._window.fontSize = this._settings.fontSize;
    }
    if (this._settings.textColor !== TextParam.NO_COLOR_OVERRIDE) {
      this._window.textColor = this._settings.textColor;
    }
    this._window.text = e;
    this.initializeMode(t);
  }
  initializeMode(e) {
    if (e.mode === TextParam.MODE_MULTILINE) {
      this._window.multiline = true;
      this._window.wordWrap = true;
      this._window.maxLines = e.maxLines;
      if (e.alignment != null) {
        this._window.autoSize = e.alignment;
      }
    }
    if (e.mode === TextParam.MODE_OVERFLOW) {
      this._window.overflowReplace = "...";
      this._window.autoSize = TextFieldAutoSize.NONE;
    }
  }
  createView() {
    let e = this._presetWiredStyle.createTextView(this._settings.bold);
    e.underline = this._settings.underline;
    return e;
  }
  get text() {
    return this._window.text;
  }
  set text(e) {
    this._window.text = e;
  }
  hasStaticWidth() {
    return this.canStretch;
  }
  get staticWidth() {
    if (this.canStretch) return this._window.width;
    throw new Error("Non stretching text has no static width");
  }
  get window() {
    return this._window;
  }
  resizeToWidth(e) {
    super.resizeToWidth(e);
    if (!this.canStretch) {
      this._window.width = e;
    }
  }
  get canStretch() {
    return this._settings.mode === TextParam.MODE_STRETCH;
  }
  get width() {
    return this._window.width;
  }
  set width(e) {
    if (this._settings.mode === TextParam.MODE_STRETCH) {
      this._window.autoSize = TextFieldAutoSize.NONE;
    }
    this._window.width = e;
  }
  get fontSize() {
    return this._window.fontSize;
  }
  dispose() {
    if (!this.disposed) {
      super.dispose();
      this._window.dispose();
      this._window = null;
      this._settings = null;
    }
  }
};
