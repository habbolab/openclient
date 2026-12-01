var TableCell = class {
  static {
    __name(this, "TableCell");
  }
  static TYPE_TEXT = 0;
  static TYPE_LINK = 1;
  _type;
  _contents;
  _isInspectable;
  _isEditable;
  _textFieldValue;
  _linkClickCallback;
  _highlightOnChange;
  _tooltipText;
  _textColor;
  _extraBtn = null;
  _extraBtnCallback = null;
  constructor(e, t, r = false, a = false, s = null, o = null, d = false, c = null, f = 0) {
    this._type = e;
    this._contents = t;
    this._isEditable = r;
    this._isInspectable = a;
    this._linkClickCallback = o;
    if (s == null && (r || a)) {
      s = t;
    }
    this._textFieldValue = s;
    this._highlightOnChange = d;
    this._tooltipText = c;
    this._textColor = f;
  }
  get type() {
    return this._type;
  }
  get isEditable() {
    return this._isEditable;
  }
  get contents() {
    return this._contents;
  }
  get isInspectable() {
    return this._isInspectable;
  }
  get textFieldValue() {
    return this._textFieldValue;
  }
  get linkClickCallback() {
    return this._linkClickCallback;
  }
  get highlightOnChange() {
    return this._highlightOnChange;
  }
  get tooltipText() {
    return this._tooltipText;
  }
  get textColor() {
    return this._textColor;
  }
  setExtraBtn(e, t) {
    this._extraBtn = e;
    this._extraBtnCallback = t;
  }
  get extraBtn() {
    return this._extraBtn;
  }
  get extraBtnCallback() {
    return this._extraBtnCallback;
  }
};
