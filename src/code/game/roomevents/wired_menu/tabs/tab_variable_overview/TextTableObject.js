var TextTableObject = class {
  constructor(e, t) {
    this._value = e;
    this._text = t;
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
  isPropertyUpdated(e, t) {
    let r = t;
    return e === WiredMenuOverviewTab.TEXTS_COLUMN_TEXT ? this._text !== r.text : false;
  }
  isUpdated(e) {
    let t = e;
    return this._text !== t.text;
  }
  getTableCell(e) {
    return e === WiredMenuOverviewTab.TEXTS_COLUMN_VALUE
      ? new TableCell(TableCell.TYPE_TEXT, this._value, false, true)
      : e === WiredMenuOverviewTab.TEXTS_COLUMN_TEXT
        ? new TableCell(TableCell.TYPE_TEXT, this.text, false, true)
        : new TableCell(TableCell.TYPE_TEXT, "");
  }
};
