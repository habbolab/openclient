var TextPreset = class extends WiredUIPreset {
  static {
    __name(this, "TextPreset");
  }
  _settings;
  _window;
  constructor(roomEvents, presetManager, presetWiredStyle) {
    super(roomEvents, presetManager, presetWiredStyle);
  }
  setupPreset(text, settings) {
    this._settings = settings;
    this._window = this.createView();
    if (this._settings.fontSize !== -1) {
      this._window.fontSize = this._settings.fontSize;
    }
    if (this._settings.textColor !== TextParam.NO_COLOR_OVERRIDE) {
      this._window.textColor = this._settings.textColor;
    }
    this._window.text = text;
    this.initializeMode(settings);
  }
  initializeMode(textParam) {
    if (textParam.mode === TextParam.MODE_MULTILINE) {
      this._window.multiline = true;
      this._window.wordWrap = true;
      this._window.maxLines = textParam.maxLines;
      if (textParam.alignment != null) {
        this._window.autoSize = textParam.alignment;
      }
    }
    if (textParam.mode === TextParam.MODE_OVERFLOW) {
      this._window.overflowReplace = "...";
      this._window.autoSize = TextFieldAutoSize.NONE;
    }
  }
  createView() {
    let textView = this._presetWiredStyle.createTextView(this._settings.bold);
    textView.underline = this._settings.underline;
    return textView;
  }
  get text() {
    return this._window.text;
  }
  set text(text) {
    this._window.text = text;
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
  resizeToWidth(width) {
    super.resizeToWidth(width);
    if (!this.canStretch) {
      this._window.width = width;
    }
  }
  get canStretch() {
    return this._settings.mode === TextParam.MODE_STRETCH;
  }
  get width() {
    return this._window.width;
  }
  set width(width) {
    if (this._settings.mode === TextParam.MODE_STRETCH) {
      this._window.autoSize = TextFieldAutoSize.NONE;
    }
    this._window.width = width;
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
