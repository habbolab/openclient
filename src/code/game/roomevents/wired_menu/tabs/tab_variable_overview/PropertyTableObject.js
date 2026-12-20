var PropertyTableObject = class {
  constructor(identifier, value, localization, valueInspectable = false) {
    this._identifier = identifier;
    this._localization = localization;
    this._valueInspectable = valueInspectable;
    if (typeof value == "string") {
      this._value = value;
    } else {
      if (typeof value == "boolean") {
        this._value = this._localization.getLocalization(`wiredmenu.bool.${value ? "yes" : "no"}`);
      } else {
        if (typeof value == "number" && Number.isInteger(value)) {
          this._value = String(value);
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
