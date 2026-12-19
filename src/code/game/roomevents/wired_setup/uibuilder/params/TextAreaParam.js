var TextAreaParam = class {
  constructor(e, t = -1, r = -1, a = -1, s = 1e3, o = "", d = null, c = null, f = true, l = false, b = null) {
    this._height = e;
    this._width = t;
    this._maxLines = r;
    this._rf9a04c04c18608 = a;
    this._rab9c27749a094c = s;
    this._r631838937343bb = o;
    this._placeholder = d;
    this._r40f7279292fe6c = c;
    this._editable = f;
    this._rb0fa014ba2b6ac = l;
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
  get _r662b5e7f1c1331() {
    return this._rf9a04c04c18608;
  }
  get maxCharacters() {
    return this._rab9c27749a094c;
  }
  get initialText() {
    return this._r631838937343bb;
  }
  get placeholder() {
    return this._placeholder;
  }
  get editable() {
    return this._editable;
  }
  get restrict() {
    return this._r40f7279292fe6c;
  }
  get wordwrap() {
    return this._rb0fa014ba2b6ac;
  }
  get tooltip() {
    return this._tooltip;
  }
};
