var TableColumn = class {
  static {
    __name(this, "TableColumn");
  }
  _id;
  _columnName;
  _widthFactor;
  _alignment;
  constructor(e, t, r, a = "center") {
    this._id = e;
    this._columnName = t;
    this._widthFactor = r;
    if (a === TextFieldAutoSize.LEFT) {
      a = TextFieldAutoSize.NONE;
    }
    this._alignment = a;
  }
  get id() {
    return this._id;
  }
  get columnName() {
    return this._columnName;
  }
  get widthFactor() {
    return this._widthFactor;
  }
  get alignment() {
    return this._alignment;
  }
};
