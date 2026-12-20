var TextTableObject = class {
  constructor(value, text) {
    this._value = value;
    this._text = text;
  }
  static {
    __name(this, "TextTableObject");
  }
  get identifier() {
    return this._value;
  }
  get text() {
    return this._text;
  }
  isPropertyUpdated(column, other) {
    let otherObject = other;
    return column === WiredMenuOverviewTab.TEXTS_COLUMN_TEXT ? this._text !== otherObject.text : false;
  }
  isUpdated(other) {
    let otherObject = other;
    return this._text !== otherObject.text;
  }
  getTableCell(column) {
    return column === WiredMenuOverviewTab.TEXTS_COLUMN_VALUE
      ? new TableCell(TableCell.TYPE_TEXT, this._value, false, true)
      : column === WiredMenuOverviewTab.TEXTS_COLUMN_TEXT
        ? new TableCell(TableCell.TYPE_TEXT, this.text, false, true)
        : new TableCell(TableCell.TYPE_TEXT, "");
  }
};
