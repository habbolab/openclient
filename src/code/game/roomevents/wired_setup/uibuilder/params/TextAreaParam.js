var TextAreaParam = class {
  constructor(
    height,
    width = -1,
    maxLines = -1,
    maxCharactersPerLine = -1,
    maxCharacters = 1e3,
    initialText = "",
    placeholder = null,
    restrict = null,
    editable = true,
    wordwrap = false,
    tooltip = null,
  ) {
    this._height = height;
    this._width = width;
    this._maxLines = maxLines;
    this._maxCharactersPerLine = maxCharactersPerLine;
    this._maxCharacters = maxCharacters;
    this._initialText = initialText;
    this._placeholder = placeholder;
    this._restrict = restrict;
    this._editable = editable;
    this._wordwrap = wordwrap;
    this._tooltip = tooltip;
  }
  static {
    __name(this, "TextAreaParam");
  }
  get height() {
    return this._height;
  }
  get width() {
    return this._width;
  }
  get maxLines() {
    return this._maxLines;
  }
  get maxCharactersPerLine() {
    return this._maxCharactersPerLine;
  }
  get maxCharacters() {
    return this._maxCharacters;
  }
  get initialText() {
    return this._initialText;
  }
  get placeholder() {
    return this._placeholder;
  }
  get editable() {
    return this._editable;
  }
  get restrict() {
    return this._restrict;
  }
  get wordwrap() {
    return this._wordwrap;
  }
  get tooltip() {
    return this._tooltip;
  }
};
