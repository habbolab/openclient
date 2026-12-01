var PropertyTableObject = class {
  constructor(e, t, r, a = false) {
    this._identifier = e;
    this._localization = r;
    this._valueInspectable = a;
    if (typeof t == "string") {
      this._value = t;
    } else {
      if (typeof t == "boolean") {
        this._value = this._localization.getLocalization(`wiredmenu.bool.${t ? "yes" : "no"}`);
      } else {
        if (typeof t == "number" && Number.isInteger(t)) {
          this._value = String(t);
        } else {
          this._value = "";
        }
      }
    }
  }
  static {
    __name(this, "PropertyTableObject");
  }
  _value;
  get identifier() {
    return this._identifier;
  }
  get value() {
    return this._value;
  }
  isPropertyUpdated(e, t) {
    let r = t;
    return e === WiredMenuOverviewTab.PROPERTIES_COLUMN_VALUE ? this._value !== r.value : false;
  }
  isUpdated(e) {
    let t = e;
    return this._value !== t.value;
  }
  getTableCell(e) {
    return e === WiredMenuOverviewTab.PROPERTIES_COLUMN_PROPERTY
      ? new TableCell(
          TableCell.TYPE_TEXT,
          this._localization.getLocalization(`wiredmenu.variable_overview.properties.${this._identifier}`),
        )
      : e === WiredMenuOverviewTab.PROPERTIES_COLUMN_VALUE
        ? new TableCell(TableCell.TYPE_TEXT, this._value, false, this._valueInspectable)
        : new TableCell(TableCell.TYPE_TEXT, "");
  }
};
