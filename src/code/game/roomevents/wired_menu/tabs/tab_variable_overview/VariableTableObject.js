var VariableTableObject = class {
  constructor(e, t) {
    this._variable = e;
    this._roomEvents = t;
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
    let r = t.variable;
    return e === WiredMenuOverviewTab.LIST_COLUMN_NAME ? this._variable.variableName !== r.variableName : false;
  }
  isUpdated(e) {
    let t = e.variable;
    return this._variable.variableName !== t.variableName;
  }
  getTableCell(e) {
    return e === WiredMenuOverviewTab.LIST_COLUMN_NAME
      ? new TableCell(TableCell.TYPE_TEXT, this.variable.variableName)
      : new TableCell(TableCell.TYPE_TEXT, "");
  }
};
