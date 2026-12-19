var TextInputParam = class TextInputParam {
  constructor(e = "", t = 1e3, r = null, a = -1, s = null, o = true, d = null, c = true) {
    this._initialText = e;
    this._maxCharacters = t;
    this._placeholder = r;
    this._width = a;
    this._restrict = s;
    this._editable = o;
    this._tooltip = d;
    this._showCharacterLimit = c;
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
