var TextAreaParam = class {
  constructor(e, t = -1, r = -1, a = -1, s = 1e3, o = "", d = null, c = null, f = true, l = false, b = null) {
    this._height = e;
    this._width = t;
    this._maxLines = r;
    this._maxCharactersPerLine = a;
    this._maxCharacters = s;
    this._initialText = o;
    this._placeholder = d;
    this._restrict = c;
    this._editable = f;
    this._wordwrap = l;
    this._tooltip = b;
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
