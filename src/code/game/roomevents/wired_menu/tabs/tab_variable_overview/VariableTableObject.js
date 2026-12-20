var VariableTableObject = class {
  constructor(variable, roomEvents) {
    this._variable = variable;
    this._roomEvents = roomEvents;
  }
  static {
    __name(this, "VariableTableObject");
  }
  get identifier() {
    return this._variable.variableId;
  }
  get variable() {
    return this._variable;
  }
  isPropertyUpdated(column, other) {
    let variable = other.variable;
    return column === WiredMenuOverviewTab.LIST_COLUMN_NAME
      ? this._variable.variableName !== variable.variableName
      : false;
  }
  isUpdated(other) {
    let variable = other.variable;
    return this._variable.variableName !== variable.variableName;
  }
  getTableCell(column) {
    return column === WiredMenuOverviewTab.LIST_COLUMN_NAME
      ? new TableCell(TableCell.TYPE_TEXT, this.variable.variableName)
      : new TableCell(TableCell.TYPE_TEXT, "");
  }
};
