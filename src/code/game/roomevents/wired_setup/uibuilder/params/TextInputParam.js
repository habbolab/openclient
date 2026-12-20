var TextInputParam = class TextInputParam {
  constructor(
    initialText = "",
    maxCharacters = 1e3,
    placeholder = null,
    width = -1,
    restrict = null,
    editable = true,
    tooltip = null,
    showCharacterLimit = true,
  ) {
    this._initialText = initialText;
    this._maxCharacters = maxCharacters;
    this._placeholder = placeholder;
    this._width = width;
    this._restrict = restrict;
    this._editable = editable;
    this._tooltip = tooltip;
    this._showCharacterLimit = showCharacterLimit;
  }
  static {
    __name(this, "TextInputParam");
  }
  static DEFAULT = new TextInputParam();
  get initialText() {
    return this._initialText;
  }
  get maxCharacters() {
    return this._maxCharacters;
  }
  get placeholder() {
    return this._placeholder;
  }
  get width() {
    return this._width;
  }
  get restrict() {
    return this._restrict;
  }
  get editable() {
    return this._editable;
  }
  get tooltip() {
    return this._tooltip;
  }
  get showCharacterLimit() {
    return this._showCharacterLimit;
  }
};
