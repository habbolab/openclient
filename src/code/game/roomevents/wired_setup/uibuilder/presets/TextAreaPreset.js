var TextAreaPreset = class extends WiredUIPreset {
  static {
    __name(this, "TextAreaPreset");
  }
  _container;
  _anchorWindow;
  _textField;
  _placeholder = null;
  _param;
  _fieldMargin = 0;
  _cachedText = null;
  _changeListeners = [];
  constructor(e, t, r) {
    super(e, t, r);
  }
  setupPreset(e, t = null) {
    this._container = this._presetManager.createLayout("growing_container_view");
    this._anchorWindow = this._presetWiredStyle.createTextInputView();
    this._textField = this._anchorWindow.findChildByName("field");
    this._fieldMargin = this._anchorWindow.width - this._textField.width;
    this._param = e;
    if (e.maxCharacters > 0) {
      this._textField.maxChars = e.maxCharacters;
    }
    this._textField.inputTextFilter = t;
    this._textField.text = this.sanitizeText(this._param.initialText);
    this._textField.multiline = true;
    this._textField.wordWrap = e.wordwrap;
    if (e.width >= 0) {
      this._anchorWindow.width = e.width + this._fieldMargin;
    }
    this._anchorWindow.height = e.height;
    if (e.maxLines >= 0) {
      this._textField.maxLines = e.maxLines;
    }
    this._textField.editable = e.editable;
    if (e.restrict != null) {
      this._textField.restrict = e.restrict;
    }
    if (e.tooltip != null) {
      this._textField.toolTipCaption = e.tooltip;
    }
    this._container.addChild(this._anchorWindow);
    if (e.placeholder != null) {
      this._placeholder = this._presetManager.createText(e.placeholder, new TextParam(TextParam.MODE_MULTILINE));
      this._placeholder.window.blend = 0.5;
      this._placeholder.window.tags.push("HALF_BLEND");
      this._placeholder.window.x = this._textField.x;
      this._placeholder.window.y = this._textField.y;
      this._container.addChild(this._placeholder.window);
    }
    this._textField.addEventListener(WindowEvent.WINDOW_EVENT_CHANGE, this.textHasChanged);
    this.textHasChanged();
  }
  textHasChanged = __name((...e) => {
    if (this._placeholder != null) {
      this._placeholder.visible = this._textField.length === 0;
    }
    this.updateWarn();
    let t = this.text;
    if (t !== this._cachedText) {
      this._cachedText = t;
      for (let r of this._changeListeners) r(t);
    }
  }, "textHasChanged");
  get text() {
    return this._textField.text
      .replace(
        /\n\r/g,
        `
`,
      )
      .replace(
        /\r/g,
        `
`,
      );
  }
  set text(e) {
    this._textField.text = this.sanitizeText(e).replace(/\n/g, "\r");
    this.textHasChanged();
  }
  reset() {
    this._textField.text = "";
    this.textHasChanged();
  }
  set selectable(e) {
    this._textField.selectable = !!e;
  }
  addChangeListener(e) {
    if (!this._changeListeners.includes(e)) {
      this._changeListeners.push(e);
    }
  }
  removeChangeListener(e) {
    let t = this._changeListeners.indexOf(e);
    if (t !== -1) {
      this._changeListeners.splice(t, 1);
    }
  }
  get currentLength() {
    return this._textField.length;
  }
  get maxCharacters() {
    return this._param.maxCharacters;
  }
  focus() {
    return this._textField.focus();
  }
  insertText(e) {
    let t = this.filterText(e);
    if (t.length === 0 && e.length > 0) return false;
    let r = this._textField.text;
    let a = this._textField.selectionBeginIndex;
    let s = this._textField.selectionEndIndex;
    if (
      (this._param.maxCharacters > 0 && r.length - (s - a) + t.length > this._param.maxCharacters) ||
      !this.trySetText(r.substring(0, a) + t + r.substring(s))
    )
      return false;
    let o = a + t.length;
    this._textField.setSelection(o, o);
    this._textField.focus();
    return true;
  }
  wrapSelection(e, t) {
    let r = this._textField.text;
    let a = this._textField.selectionBeginIndex;
    let s = this._textField.selectionEndIndex;
    if (
      a >= e.length &&
      s + t.length <= r.length &&
      r.substring(a - e.length, a) === e &&
      r.substring(s, s + t.length) === t
    ) {
      if (!this.trySetText(r.substring(0, a - e.length) + r.substring(a, s) + r.substring(s + t.length))) return false;
      let d = a - e.length;
      this._textField.setSelection(d, d + s - a);
      this._textField.focus();
      return true;
    }
    if (
      (this._param.maxCharacters > 0 && r.length + e.length + t.length > this._param.maxCharacters) ||
      !this.trySetText(r.substring(0, a) + e + r.substring(a, s) + t + r.substring(s))
    )
      return false;
    let o = a + e.length;
    this._textField.setSelection(o, o + s - a);
    this._textField.focus();
    return true;
  }
  sanitizeText(e) {
    if (this._textField.inputTextFilter == null) return e;
    let t = this.filterText(e);
    let r = this._param.maxCharacters;
    return r > 0 && t.length > r ? this.filterText(t.slice(0, r)) : t;
  }
  trySetText(e) {
    return this.filterText(e) !== e ? false : ((this._textField.text = e), this.textHasChanged(), true);
  }
  filterText(e) {
    return this._textField.inputTextFilter?.(e) ?? e;
  }
  shouldShowWarn() {
    let e = this._param.maxCharacters;
    if (e <= 10) return false;
    let t = Math.min(30, Math.max(6, Math.trunc(e / 5)));
    return this._textField.text.length > e - t;
  }
  updateWarn() {
    let e = this.charLimitWarnArea;
    if (e == null) return;
    let t = this.shouldShowWarn();
    e.visible = t;
    if (t) {
      let r = this.limitText;
      if (r != null) {
        r.text = `${this._textField.text.length}/${this._param.maxCharacters}`;
      }
    }
  }
  resizeToWidth(e) {
    super.resizeToWidth(e);
    let t = this._param.width >= 0 ? this._param.width + this._fieldMargin : e;
    this._anchorWindow.width = t;
    if (this._placeholder != null) {
      this._placeholder.resizeToWidth(t - this._fieldMargin);
    }
  }
  get window() {
    return this._container;
  }
  get childPresets() {
    return this._placeholder == null ? [] : [this._placeholder];
  }
  dispose() {
    if (!this.disposed) {
      this._textField.removeEventListener(WindowEvent.WINDOW_EVENT_CHANGE, this.textHasChanged);
      super.dispose();
      this._container.dispose();
      this._container = null;
      this._anchorWindow = null;
      this._textField = null;
      this._placeholder = null;
      this._param = null;
      this._cachedText = null;
      this._changeListeners.length = 0;
      this._changeListeners = null;
    }
  }
  get charLimitWarnArea() {
    return this._container.findChildByName("char_limit_warn");
  }
  get limitText() {
    return this._container.findChildByName("limit_text");
  }
};
