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
  constructor(userDefinedRoomEvents, presetManager, wiredStyle) {
    super(userDefinedRoomEvents, presetManager, wiredStyle);
  }
  setupPreset(param, inputTextFilter = null) {
    this._container = this._presetManager.createLayout("growing_container_view");
    this._anchorWindow = this._presetWiredStyle.createTextInputView();
    this._textField = this._anchorWindow.findChildByName("field");
    this._fieldMargin = this._anchorWindow.width - this._textField.width;
    this._param = param;
    if (param.maxCharacters > 0) {
      this._textField.maxChars = param.maxCharacters;
    }
    this._textField.inputTextFilter = inputTextFilter;
    this._textField.text = this.sanitizeText(this._param.initialText);
    this._textField.multiline = true;
    this._textField.wordWrap = param.wordwrap;
    if (param.width >= 0) {
      this._anchorWindow.width = param.width + this._fieldMargin;
    }
    this._anchorWindow.height = param.height;
    if (param.maxLines >= 0) {
      this._textField.maxLines = param.maxLines;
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
      this._placeholder = this._presetManager.createText(param.placeholder, new TextParam(TextParam.MODE_MULTILINE));
      this._placeholder.window.blend = 0.5;
      this._placeholder.window.tags.push("HALF_BLEND");
      this._placeholder.window.x = this._textField.x;
      this._placeholder.window.y = this._textField.y;
      this._container.addChild(this._placeholder.window);
    }
    this._textField.addEventListener(WindowEvent.WINDOW_EVENT_CHANGE, this.textHasChanged);
    this.textHasChanged();
  }
  textHasChanged = __name((...args) => {
    if (this._placeholder != null) {
      this._placeholder.visible = this._textField.length === 0;
    }
    this.updateWarn();
    let text = this.text;
    if (text !== this._cachedText) {
      this._cachedText = text;
      for (let listener of this._changeListeners) listener(text);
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
  set text(text) {
    this._textField.text = this.sanitizeText(text).replace(/\n/g, "\r");
    this.textHasChanged();
  }
  reset() {
    this._textField.text = "";
    this.textHasChanged();
  }
  set selectable(selectable) {
    this._textField.selectable = !!selectable;
  }
  addChangeListener(callback) {
    if (!this._changeListeners.includes(callback)) {
      this._changeListeners.push(callback);
    }
  }
  removeChangeListener(callback) {
    let index = this._changeListeners.indexOf(callback);
    if (index !== -1) {
      this._changeListeners.splice(index, 1);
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
  insertText(textToInsert) {
    let filteredText = this.filterText(textToInsert);
    if (filteredText.length === 0 && textToInsert.length > 0) return false;
    let text = this._textField.text;
    let selectionBeginIndex = this._textField.selectionBeginIndex;
    let selectionEndIndex = this._textField.selectionEndIndex;
    if (
      (this._param.maxCharacters > 0 &&
        text.length - (selectionEndIndex - selectionBeginIndex) + filteredText.length > this._param.maxCharacters) ||
      !this.trySetText(text.substring(0, selectionBeginIndex) + filteredText + text.substring(selectionEndIndex))
    )
      return false;
    let caretIndex = selectionBeginIndex + filteredText.length;
    this._textField.setSelection(caretIndex, caretIndex);
    this._textField.focus();
    return true;
  }
  wrapSelection(prefix, suffix) {
    let text = this._textField.text;
    let selectionBeginIndex = this._textField.selectionBeginIndex;
    let selectionEndIndex = this._textField.selectionEndIndex;
    if (
      selectionBeginIndex >= prefix.length &&
      selectionEndIndex + suffix.length <= text.length &&
      text.substring(selectionBeginIndex - prefix.length, selectionBeginIndex) === prefix &&
      text.substring(selectionEndIndex, selectionEndIndex + suffix.length) === suffix
    ) {
      if (
        !this.trySetText(
          text.substring(0, selectionBeginIndex - prefix.length) +
            text.substring(selectionBeginIndex, selectionEndIndex) +
            text.substring(selectionEndIndex + suffix.length),
        )
      )
        return false;
      let start = selectionBeginIndex - prefix.length;
      this._textField.setSelection(start, start + selectionEndIndex - selectionBeginIndex);
      this._textField.focus();
      return true;
    }
    if (
      (this._param.maxCharacters > 0 && text.length + prefix.length + suffix.length > this._param.maxCharacters) ||
      !this.trySetText(
        text.substring(0, selectionBeginIndex) +
          prefix +
          text.substring(selectionBeginIndex, selectionEndIndex) +
          suffix +
          text.substring(selectionEndIndex),
      )
    )
      return false;
    let start = selectionBeginIndex + prefix.length;
    this._textField.setSelection(start, start + selectionEndIndex - selectionBeginIndex);
    this._textField.focus();
    return true;
  }
  sanitizeText(text) {
    if (this._textField.inputTextFilter == null) return text;
    let filteredText = this.filterText(text);
    let maxCharacters = this._param.maxCharacters;
    return maxCharacters > 0 && filteredText.length > maxCharacters
      ? this.filterText(filteredText.slice(0, maxCharacters))
      : filteredText;
  }
  trySetText(text) {
    return this.filterText(text) !== text ? false : ((this._textField.text = text), this.textHasChanged(), true);
  }
  filterText(text) {
    return this._textField.inputTextFilter?.(text) ?? text;
  }
  shouldShowWarn() {
    let maxCharacters = this._param.maxCharacters;
    if (maxCharacters <= 10) return false;
    let warnMargin = Math.min(30, Math.max(6, Math.trunc(maxCharacters / 5)));
    return this._textField.text.length > maxCharacters - warnMargin;
  }
  updateWarn() {
    let charLimitWarnArea = this.charLimitWarnArea;
    if (charLimitWarnArea == null) return;
    let show = this.shouldShowWarn();
    charLimitWarnArea.visible = show;
    if (show) {
      let limitText = this.limitText;
      if (limitText != null) {
        limitText.text = `${this._textField.text.length}/${this._param.maxCharacters}`;
      }
    }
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
