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
  isPropertyUpdated(column, other) {
    let otherObject = other;
    return column === "variable"
      ? this._variable.variableName !== otherObject.variable.variableName
      : column === "value"
        ? this._canModify !== otherObject.canModify || this._variable.hasValue !== otherObject.variable.hasValue
          ? true
          : this._variable.hasValue
            ? this._value !== otherObject.value ||
              RoomEventsUtil.getConnectedText(this.variable, this._value) !==
                RoomEventsUtil.getConnectedText(otherObject.variable, otherObject.value)
            : false
        : false;
  }
  isUpdated(other) {
    return this.isPropertyUpdated("value", other) || this.isPropertyUpdated("variable", other);
  }
  getTableCell(column) {
    return column === "variable"
      ? new TableCell(TableCell.TYPE_TEXT, this._variable.variableName, false, true, this._variable.variableName)
      : column === "value"
        ? VariableValueTableObject.createVariableValueCell(
            this._variable,
            this._value,
            this._localization,
            this._highlightChanges,
            this._canModify,
          )
        : new TableCell(TableCell.TYPE_TEXT, "");
  }
  static createVariableValueCell(wiredVariable, value, userDefinedRoomEvents, highlightChanges, canModify) {
    value |= 0;
    if (wiredVariable.hasValue) {
      if (value === 2147483647 || value === -2147483648)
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
      let text = RoomEventsUtil.getPackedVariableText(wiredVariable, value);
      return text != null
        ? new TableCell(
            TableCell.TYPE_TEXT,
            text,
            wiredVariable.canWriteValue && canModify,
            true,
            String(value),
            null,
            highlightChanges,
            text +
              `
` +
              userDefinedRoomEvents.getLocalization("wiredmenu.inspection.packed_variable.desc"),
            10158534,
          )
        : ((text = RoomEventsUtil.variableValueWithString(wiredVariable, value)),
          new TableCell(
            TableCell.TYPE_TEXT,
            text,
            wiredVariable.canWriteValue && canModify,
            true,
            String(value),
            null,
            highlightChanges,
          ));
    }
    return new TableCell(TableCell.TYPE_TEXT, "");
  }
};
