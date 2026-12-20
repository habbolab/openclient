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
  constructor(
    type,
    contents,
    isEditable = false,
    isInspectable = false,
    textFieldValue = null,
    linkClickCallback = null,
    highlightOnChange = false,
    tooltipText = null,
    textColor = 0,
  ) {
    this._type = type;
    this._contents = contents;
    this._isEditable = isEditable;
    this._isInspectable = isInspectable;
    this._linkClickCallback = linkClickCallback;
    if (textFieldValue == null && (isEditable || isInspectable)) {
      textFieldValue = contents;
    }
    this._textFieldValue = textFieldValue;
    this._highlightOnChange = highlightOnChange;
    this._tooltipText = tooltipText;
    this._textColor = textColor;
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
  setExtraBtn(extraBtn, extraBtnCallback) {
    this._extraBtn = extraBtn;
    this._extraBtnCallback = extraBtnCallback;
  }
  get extraBtn() {
    return this._extraBtn;
  }
  get extraBtnCallback() {
    return this._extraBtnCallback;
  }
};
