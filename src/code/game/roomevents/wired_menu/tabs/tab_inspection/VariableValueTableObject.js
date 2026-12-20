var VariableValueTableObject = class VariableValueTableObject {
  constructor(variable, value, canModify, highlightChanges, localization) {
    this._variable = variable;
    this._value = value;
    this._canModify = canModify;
    this._highlightChanges = highlightChanges;
    this._localization = localization;
  }
  static {
    __name(this, "VariableValueTableObject");
  }
  get identifier() {
    return this._variable.variableId;
  }
  get variable() {
    return this._variable;
  }
  get value() {
    return this._value;
  }
  get canModify() {
    return this._canModify;
  }
  isPropertyUpdated(e, t) {
    let r = t;
    return e === "variable"
      ? this._variable.variableName !== r.variable.variableName
      : e === "value"
        ? this._canModify !== r.canModify || this._variable.hasValue !== r.variable.hasValue
          ? true
          : this._variable.hasValue
            ? this._value !== r.value ||
              RoomEventsUtil.getConnectedText(this.variable, this._value) !==
                RoomEventsUtil.getConnectedText(r.variable, r.value)
            : false
        : false;
  }
  isUpdated(e) {
    return this.isPropertyUpdated("value", e) || this.isPropertyUpdated("variable", e);
  }
  getTableCell(e) {
    return e === "variable"
      ? new TableCell(TableCell.TYPE_TEXT, this._variable.variableName, false, true, this._variable.variableName)
      : e === "value"
        ? VariableValueTableObject.createVariableValueCell(
            this._variable,
            this._value,
            this._localization,
            this._highlightChanges,
            this._canModify,
          )
        : new TableCell(TableCell.TYPE_TEXT, "");
  }
  static createVariableValueCell(wiredVariable, t, userDefinedRoomEvents, a, s) {
    t |= 0;
    if (wiredVariable.hasValue) {
      if (t === 2147483647 || t === -2147483648)
        return new TableCell(
          TableCell.TYPE_TEXT,
          userDefinedRoomEvents.getLocalization("wiredmenu.inspection.flash_restriction.text"),
          false,
          false,
          null,
          null,
          false,
          userDefinedRoomEvents.getLocalization("wiredmenu.inspection.flash_restriction.desc"),
          16734003,
        );
      let d = RoomEventsUtil.getPackedVariableText(wiredVariable, t);
      return d != null
        ? new TableCell(
            TableCell.TYPE_TEXT,
            d,
            wiredVariable.canWriteValue && s,
            true,
            String(t),
            null,
            a,
            d +
              `
` +
              userDefinedRoomEvents.getLocalization("wiredmenu.inspection.packed_variable.desc"),
            10158534,
          )
        : ((d = RoomEventsUtil.variableValueWithString(wiredVariable, t)),
          new TableCell(TableCell.TYPE_TEXT, d, wiredVariable.canWriteValue && s, true, String(t), null, a));
    }
    return new TableCell(TableCell.TYPE_TEXT, "");
  }
};
