var TextInputParam = class TextInputParam {
  constructor(e = "", t = 1e3, r = null, a = -1, s = null, o = true, d = null, c = true) {
    this._r631838937343bb = e;
    this._rab9c27749a094c = t;
    this._placeholder = r;
    this._width = a;
    this._r40f7279292fe6c = s;
    this._editable = o;
    this._tooltip = d;
    this._re2d5a552529a8b = c;
  }
  static {
    __name(this, "TextInputParam");
  }
  static DEFAULT = new TextInputParam();
  get initialText() {
    return this._r631838937343bb;
  }
  get maxCharacters() {
    return this._rab9c27749a094c;
  }
  get placeholder() {
    return this._placeholder;
  }
  get width() {
    return this._width;
  }
  get restrict() {
    return this._r40f7279292fe6c;
  }
  get editable() {
    return this._editable;
  }
  get tooltip() {
    return this._tooltip;
  }
  get showCharacterLimit() {
    return this._re2d5a552529a8b;
  }
};
