var TextInputPreset = class extends WiredUIPreset {
  static {
    __name(this, "TextInputPreset");
  }
  _container;
  _anchorWindow;
  _textField;
  _placeholder = null;
  _param;
  _cachedText = "";
  _onChange = null;
  _fieldMargin = 0;
  constructor(userDefinedRoomEvents, presetManager, wiredStyle) {
    super(userDefinedRoomEvents, presetManager, wiredStyle);
  }
  setupPreset(param) {
    this._container = this._presetManager.createLayout("growing_container_view");
    this._anchorWindow = this._presetWiredStyle.createTextInputView();
    this._textField = this._anchorWindow.findChildByName("field");
    this._fieldMargin = this._anchorWindow.width - this._textField.width;
    this._param = param;
    if (param.maxCharacters > 0) {
      this._textField.maxChars = param.maxCharacters;
    }
    this._textField.text = this._param.initialText;
    if (param.width >= 0) {
      this._anchorWindow.width = param.width + this._fieldMargin;
    }
    this._textField.editable = param.editable;
    if (param.restrict != null) {
      this._textField.restrict = param.restrict;
    }
    if (param.tooltip != null) {
      this._textField.toolTipCaption = param.tooltip;
    }
    this._container.addChild(this._anchorWindow);
    if (param.placeholder != null) {
      this._placeholder = this._presetManager.createText(param.placeholder, new TextParam(TextParam.MODE_OVERFLOW));
      this._placeholder.window.blend = 0.5;
      this._placeholder.window.tags.push("HALF_BLEND");
      this._container.addChild(this._placeholder.window);
      this._placeholder.window.x = this._textField.x;
      this._placeholder.window.y = this._textField.y;
    }
    this._textField.addEventListener(WindowEvent.WINDOW_EVENT_CHANGE, this.textHasChanged);
    this.textHasChanged();
  }
  textHasChanged = __name((...args) => {
    if (this._placeholder != null) {
      this._placeholder.window.visible = this._textField.text.length === 0;
    }
    if (this._textField.text !== this._cachedText) {
      if (this._onChange != null) for (let listener of this._onChange) listener(this._textField.text);
      this._cachedText = this._textField.text;
    }
    this.updateWarn();
  }, "textHasChanged");
  get text() {
    return this._textField.text;
  }
  set text(text) {
    this._textField.text = text;
    this.textHasChanged();
  }
  resizeToWidth(width) {
    super.resizeToWidth(width);
    let anchorWidth = this._param.width >= 0 ? this._param.width + this._fieldMargin : width;
    this._anchorWindow.width = anchorWidth;
    if (this._placeholder != null) {
      this._placeholder.resizeToWidth(anchorWidth - this._fieldMargin);
    }
  }
  get window() {
    return this._container;
  }
  hasStaticWidth() {
    return this._param.width >= 0;
  }
  get staticWidth() {
    return this._param.width + this._fieldMargin;
  }
  get childPresets() {
    return this._placeholder == null ? [] : [this._placeholder];
  }
  addListener(callback) {
    if (this._onChange == null) {
      this._onChange = [];
      this._cachedText = this._textField.text;
    }
    this._onChange.push(callback);
  }
  shouldShowWarn() {
    if (!this._param.showCharacterLimit) return false;
    let maxCharacters = this._param.maxCharacters;
    if (maxCharacters <= 10) return false;
    let warnMargin = Math.min(30, Math.max(6, Math.trunc(maxCharacters / 5)));
    return this._textField.text.length > maxCharacters - warnMargin;
  }
  updateWarn() {
    if (this.charLimitWarnArea == null) return;
    let show = this.shouldShowWarn();
    this.charLimitWarnArea.visible = show;
    if (show) {
      this.limitText.text = `${this._textField.text.length}/${this._param.maxCharacters}`;
    }
  }
  addEventListener(type, callback) {
    this._textField.addEventListener(type, callback);
  }
  removeEventListener(type, callback) {
    this._textField.removeEventListener(type, callback);
  }
  dispose() {
    if (!this.disposed) {
      super.dispose();
      this._container.dispose();
      this._container = null;
      this._anchorWindow = null;
      this._placeholder = null;
      this._param = null;
      this._onChange = null;
    }
  }
  get charLimitWarnArea() {
    return this._container.findChildByName("char_limit_warn");
  }
  get limitText() {
    return this._container.findChildByName("limit_text");
  }
};
