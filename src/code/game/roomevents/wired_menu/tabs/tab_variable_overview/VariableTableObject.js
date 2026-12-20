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
  isPropertyUpdated(e, t) {
    let variable = t.variable;
    return e === WiredMenuOverviewTab.LIST_COLUMN_NAME ? this._variable.variableName !== variable.variableName : false;
  }
  isUpdated(e) {
    let variable = e.variable;
    return this._variable.variableName !== variable.variableName;
  }
  getTableCell(e) {
    return e === WiredMenuOverviewTab.LIST_COLUMN_NAME
      ? new TableCell(TableCell.TYPE_TEXT, this.variable.variableName)
      : new TableCell(TableCell.TYPE_TEXT, "");
  }
};
