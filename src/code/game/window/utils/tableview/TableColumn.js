var TableColumn = class {
  static {
    __name(this, "TableColumn");
  }
  _id;
  _columnName;
  _widthFactor;
  _alignment;
  constructor(id, columnName, widthFactor, alignment = "center") {
    this._id = id;
    this._columnName = columnName;
    this._widthFactor = widthFactor;
    if (alignment === TextFieldAutoSize.LEFT) {
      alignment = TextFieldAutoSize.NONE;
    }
    this._alignment = alignment;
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
